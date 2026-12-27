// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Schemas;

public sealed class SchemaIndexes(ISession session, ILogger log)
{
    public TimeSpan PollingInterval { get; init; } = TimeSpan.FromSeconds(1);

    public TimeSpan Timeout { get; init; } = TimeSpan.FromMinutes(10);

    public async Task ExportAsync(SchemaModel model)
    {
        // Components have no contents and therefore no indexes.
        if (model.SchemaType == SchemaType.Component)
        {
            return;
        }

        await log.DoSafeAsync($"Exporting indexes of '{model.Name}'", async () =>
        {
            var indexes = await session.Client.Schemas.GetIndexesAsync(model.Name);

            model.Indexes = [.. indexes.Items.Select(x => new CreateIndexDto { Fields = x.Fields })];
        });
    }

    public async Task ImportAsync(SchemaModel model, bool delete)
    {
        // Older exports do not contain indexes, therefore keep the existing indexes.
        if (model.Indexes == null)
        {
            return;
        }

        if (model.Indexes.Count == 0 && !delete)
        {
            return;
        }

        var currentIndexes = new List<IndexDto>();
        var currentLoaded = false;

        await log.DoSafeAsync($"Schema {model.Name} loading indexes", async () =>
        {
            var indexes = await session.Client.Schemas.GetIndexesAsync(model.Name);

            currentIndexes = indexes.Items;
            currentLoaded = true;
        });

        if (!currentLoaded)
        {
            return;
        }

        var keysCurrent = currentIndexes.Select(x => BuildKey(x.Fields)).ToHashSet();
        var keysModel = model.Indexes.Select(x => BuildKey(x.Fields)).ToHashSet();

        foreach (var index in model.Indexes)
        {
            var key = BuildKey(index.Fields);
            if (!keysCurrent.Add(key))
            {
                continue;
            }

            await log.DoSafeAsync($"Schema {model.Name} creating index '{key}'", async () =>
            {
                await RunJobAsync(reference => session.Client.Schemas.PostIndexAsync(model.Name, index, reference));
            });
        }

        if (!delete)
        {
            return;
        }

        foreach (var index in currentIndexes.Where(x => !keysModel.Contains(BuildKey(x.Fields))))
        {
            await log.DoSafeAsync($"Schema {model.Name} deleting index '{index.Name}'", async () =>
            {
                await RunJobAsync(reference => session.Client.Schemas.DeleteIndexAsync(model.Name, index.Name, reference));
            });
        }
    }

    private async Task RunJobAsync(Func<string, Task> start)
    {
        var reference = Guid.NewGuid().ToString();

        await start(reference);

        // The server only runs one job per app, therefore wait until the job is completed.
        using var cts = new CancellationTokenSource(Timeout);

        while (!cts.IsCancellationRequested)
        {
            var jobs = await session.Client.Jobs.GetJobsAsync(default);
            var job = jobs.Items.Find(x => x.Reference == reference);

            switch (job?.Status)
            {
                case JobStatus.Completed:
                    return;
                case JobStatus.Failed:
                case JobStatus.Cancelled:
                    throw new CLIException($"Job has status '{job.Status}': {job.Log.LastOrDefault()?.Message}");
            }

            await Task.Delay(PollingInterval);
        }

        throw new CLIException("Job has not been completed in time.");
    }

    private static string BuildKey(IEnumerable<IndexFieldDto> fields)
    {
        return string.Join(", ", fields.Select(x => $"{x.Name} {x.Order}"));
    }
}
