// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.Utils;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppPartitions
{
    public static async Task ExportAsync(AppModel model, ISession session, ILogger log)
    {
        await log.DoSafeAsync("Exporting partitions", async () =>
        {
            var partitions = await session.Client.Apps.GetPartitionsAsync();

            model.Partitions = partitions.Items.ToDictionary(x => x.Key, x => x.ToModel());
        });
    }

    public static async Task ImportAsync(AppModel model, SyncOptions options, ISession session, ILogger log)
    {
        // Older exports do not contain partitions, therefore keep the existing partitions.
        if (model.Partitions == null)
        {
            return;
        }

        var current = await session.Client.Apps.GetPartitionsAsync();

        if (options.Delete)
        {
            foreach (var partition in current.Items)
            {
                if (model.Partitions.Keys.Contains(partition.Key, StringComparer.OrdinalIgnoreCase))
                {
                    continue;
                }

                await log.DoSafeAsync($"Partition '{partition.Key}' deleting", async () =>
                {
                    await session.Client.Apps.DeletePartitionAsync(partition.Key);
                });
            }
        }

        foreach (var (key, partition) in model.Partitions)
        {
            if (Find(current, key) != null)
            {
                continue;
            }

            await log.DoSafeAsync($"Partition '{key}' creating", async () =>
            {
                var request = new AddAppPartitionDto { Key = key, Name = partition.Name };

                current = await session.Client.Apps.PostPartitionAsync(request);
            });
        }

        foreach (var (key, partition) in model.Partitions)
        {
            var existing = Find(current, key);
            if (existing == null || partition.JsonEquals(existing))
            {
                continue;
            }

            await log.DoSafeAsync($"Partition '{key}' updating", async () =>
            {
                await session.Client.Apps.PutPartitionAsync(existing.Key, partition);
            });
        }
    }

    private static AppPartitionDto? Find(AppPartitionsDto partitions, string key)
    {
        return partitions.Items.Find(x => string.Equals(x.Key, key, StringComparison.OrdinalIgnoreCase));
    }
}
