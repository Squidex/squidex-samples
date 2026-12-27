// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Contents;

public sealed class ContentsImporter(ISyncService sync, SyncOptions options, ISession session, ILogger log)
{
    private readonly Dictionary<string, HashSet<string>> idsBySchema = [];
    private readonly Dictionary<string, IReadOnlySet<string>> fieldsBySchema = [];

    public async Task ImportAsync(IEnumerable<(IFile File, ContentsModel Model)> models)
    {
        var schemas = await session.Client.Schemas.GetSchemasAsync();
        var schemaMap = schemas.Items.ToDictionary(x => x.Name, x => x.Id);

        var mapper = new Extensions.Mapper(session.Url, session.App, options.Languages);

        var batchIndex = 0;

        foreach (var (file, model) in models)
        {
            if (model?.Contents?.Count > 0)
            {
                var schemaName = model.Contents[0].Schema;

                mapper.Map(model, await GetPartitionedFieldsAsync(schemaName));

                var client = session.Client.DynamicContents(schemaName);

                var request = new BulkUpdate
                {
                    OptimizeValidation = true,
                    DoNotScript = true,
                    DoNotValidate = false,
                    DoNotValidateWorkflow = true,
                    Jobs = [.. model.Contents.Select(x => x.ToUpsert(schemas, schemaMap, options.ContentAction))],
                };

                var results = options.Emulate ? [] : await client.BulkUpdateAsync(request);

                await HandleResultsAsync(file, model, client, results, batchIndex);
            }

            batchIndex++;
        }

        if (options.DeleteContents)
        {
            await DeleteContentsAsync(schemas);
        }
    }

    private async Task HandleResultsAsync(IFile file, ContentsModel model, IContentsClient<DynamicContent, DynamicData> client, List<BulkResult> results, int batchIndex)
    {
        var contentIdAssigned = false;
        var contentIndex = 0;
        var contentsImported = new List<(string Id, ContentModel Model)>();

        foreach (var content in model.Contents)
        {
            if (!idsBySchema.TryGetValue(content.Schema, out var ids))
            {
                ids = [];
                idsBySchema[content.Schema] = ids;
            }

            // Also keep the contents that could not be imported.
            if (!string.IsNullOrWhiteSpace(content.Id))
            {
                ids.Add(content.Id);
            }

            var result = results.Find(x => x.JobIndex == contentIndex);

            log.StepStart($"Upserting #{batchIndex}/{contentIndex}");

            if (result?.Error != null)
            {
                log.StepFailed(result.Error.ToString());
            }
            else if (result?.ContentId != null)
            {
                if (string.IsNullOrWhiteSpace(content.Id))
                {
                    content.Id = result.ContentId;
                    contentIdAssigned = true;
                }

                ids.Add(result.ContentId);
                contentsImported.Add((result.ContentId, content));

                log.StepSuccess();
            }
            else
            {
                log.StepSkipped(options.Emulate ? "Emulated" : "Unknown Reason");
            }

            contentIndex++;
        }

        if (contentIdAssigned)
        {
            await log.DoSafeAsync($"Saving {file.Name}", async () =>
            {
                await sync.WriteWithSchema(file, model, ContentsSynchronizer.Ref);
            });
        }

        var versions = new ContentVersions(client, log);

        // The other actions do not change the status, therefore it is not guaranteed that a draft can be created.
        if (options.ContentAction is ContentAction.Upsert or ContentAction.UpsertPatch or ContentAction.Create)
        {
            await versions.ImportDraftsAsync(contentsImported, options.ContentAction == ContentAction.UpsertPatch);
        }

        await versions.ImportSchedulesAsync(contentsImported);
    }

    private async Task<IReadOnlySet<string>?> GetPartitionedFieldsAsync(string schemaName)
    {
        if (options.Emulate || options.Languages is not { Length: > 0 })
        {
            return null;
        }

        if (!fieldsBySchema.TryGetValue(schemaName, out var fields))
        {
            var schema = await session.Client.Schemas.GetSchemaAsync(schemaName);

            fields = schema.Fields.Where(x => IsCustomPartitioning(x.Partitioning)).Select(x => x.Name).ToHashSet();
            fieldsBySchema[schemaName] = fields;
        }

        return fields;
    }

    private static bool IsCustomPartitioning(string? partitioning)
    {
        if (string.IsNullOrWhiteSpace(partitioning))
        {
            return false;
        }

        return !partitioning.Equals("invariant", StringComparison.OrdinalIgnoreCase) && !partitioning.Equals("language", StringComparison.OrdinalIgnoreCase);
    }

    private async Task DeleteContentsAsync(SchemasDto schemas)
    {
        // Schemas without contents in the folder are ignored, because they might not have been exported.
        foreach (var (schemaName, ids) in idsBySchema)
        {
            var schema = schemas.Items.Find(x => x.Name == schemaName);
#pragma warning disable CS0618 // Type or member is obsolete
            if (schema == null || schema.IsSingleton || schema.Type == SchemaType.Singleton)
#pragma warning restore CS0618 // Type or member is obsolete
            {
                continue;
            }

            await new ContentVersions(session.Client.DynamicContents(schemaName), log, options.Emulate).DeleteOthersAsync(ids);
        }
    }
}
