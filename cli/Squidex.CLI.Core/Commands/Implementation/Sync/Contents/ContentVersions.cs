// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Contents;

public sealed class ContentVersions(IContentsClient<DynamicContent, DynamicData> client, ILogger log, bool emulate = false)
{
    public async Task ResolvePublishedAsync(List<ContentModel> contents, Dictionary<string, string> schemaMap, QueryContext context)
    {
        var drafts = contents.Where(x => x.Draft != null).ToList();
        if (drafts.Count == 0)
        {
            return;
        }

        // The contents have been queried with the draft data, therefore query the published data as well.
        var query = new ContentQuery { Ids = [.. drafts.Select(x => x.Id!)] };

        var published = await client.GetAsync(query, context.Unpublished(false));

        foreach (var content in drafts)
        {
            var item = published.Items.Find(x => x.Id == content.Id);
            if (item == null)
            {
                // The content has been changed in the meantime. Use the draft only, so that it does not get published.
                content.Status = content.Draft!.Status;
                content.Draft = null;
                continue;
            }

            item.MapComponents(schemaMap);

            content.Data = item.Data;
        }
    }

    public async Task ImportDraftsAsync(List<(string Id, ContentModel Model)> contents, bool patch)
    {
        var jobs = new List<BulkUpdateJob>();

        foreach (var (id, model) in contents)
        {
            if (model.Draft == null)
            {
                continue;
            }

            await log.DoSafeAsync($"Creating draft for {id}", async () =>
            {
                await client.CreateDraftAsync(id);

                jobs.Add(new BulkUpdateJob
                {
                    Id = id,
                    Data = model.Draft.Data,
                    Patch = patch,
                    Status = model.Draft.Status!,
                    Type = BulkUpdateType.Upsert,
                });
            });
        }

        await ExecuteAsync(jobs, "Updating draft for");
    }

    public async Task ImportSchedulesAsync(List<(string Id, ContentModel Model)> contents)
    {
        var jobs = new List<BulkUpdateJob>();

        foreach (var (id, model) in contents)
        {
            if (model.Schedule == null)
            {
                continue;
            }

            // The server would change the status immediately.
            if (model.Schedule.DueTime <= DateTimeOffset.UtcNow)
            {
                log.ProcessSkipped($"Scheduling {id}", "Due time is in the past.");
                continue;
            }

            jobs.Add(new BulkUpdateJob
            {
                Id = id,
                DueTime = model.Schedule.DueTime.UtcDateTime,
                Status = model.Schedule.Status,
                Type = BulkUpdateType.ChangeStatus,
            });
        }

        await ExecuteAsync(jobs, "Scheduling");
    }

    public async Task DeleteOthersAsync(HashSet<string> idsToKeep)
    {
        var jobs = new List<BulkUpdateJob>();

        await client.GetAllAsync(content =>
        {
            if (!idsToKeep.Contains(content.Id))
            {
                jobs.Add(new BulkUpdateJob { Id = content.Id, Type = BulkUpdateType.Delete });
            }

            return Task.CompletedTask;
        }, context: QueryContext.Default.Unpublished());

        foreach (var batch in jobs.Chunk(50))
        {
            await ExecuteAsync([.. batch], "Deleting");
        }
    }

    private async Task ExecuteAsync(List<BulkUpdateJob> jobs, string name)
    {
        if (jobs.Count == 0)
        {
            return;
        }

        var request = new BulkUpdate
        {
            OptimizeValidation = true,
            DoNotScript = true,
            DoNotValidate = false,
            DoNotValidateWorkflow = true,
            Jobs = jobs,
        };

        var results = emulate ? [] : await client.BulkUpdateAsync(request);

        for (var i = 0; i < jobs.Count; i++)
        {
            var result = results.Find(x => x.JobIndex == i);

            log.StepStart($"{name} {jobs[i].Id}");

            if (result?.Error != null)
            {
                log.StepFailed(result.Error.ToString());
            }
            else if (result?.ContentId != null)
            {
                log.StepSuccess();
            }
            else
            {
                log.StepSkipped(emulate ? "Emulated" : "Unknown Reason");
            }
        }
    }
}
