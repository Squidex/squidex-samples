// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Newtonsoft.Json.Linq;
using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Contents;

public sealed class ContentsSynchronizer(ILogger log) : ISynchronizer
{
    public const string Ref = "../__json/contents";

    public string Name => "Contents";

    public string Description => "Synchronizes all content items of published schemas, including drafts and scheduled status changes.";

    public Task CleanupAsync(IFileSystem fs)
    {
        foreach (var file in GetFiles(fs))
        {
            file.Delete();
        }

        return Task.CompletedTask;
    }

    public async Task ExportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var schemas = await session.Client.Schemas.GetSchemasAsync();
        var schemaMap = schemas.Items.ToDictionary(x => x.Id, x => x.Name);

        var context =
            QueryContext.Default
                .Unpublished()
                .WithHeaderHandler(request =>
                {
                    request.Headers.TryAddWithoutValidation("X-NoDefaults", "1");
                })
                .IgnoreFallback();

        foreach (var schema in schemas.Items)
        {
            if (!schema.IsPublished)
            {
                log.ProcessSkipped($"Exporting {schema.Name}.", "Not published.");
                continue;
            }

            var client = session.Client.DynamicContents(schema.Name);

            var contents = new List<ContentModel>();
            var contentBatch = 0;

            var versions = new ContentVersions(client, log);

            Task SaveAsync()
            {
                var model = new ContentsModel
                {
                    Contents = contents,
                    SourceApp = session.App,
                    SourceUrl = session.Url,
                };

                return log.DoSafeAsync($"Exporting {schema.Name} ({contentBatch})", async () =>
                {
                    await versions.ResolvePublishedAsync(contents, schemaMap, context);

                    await sync.WriteWithSchema(new FilePath("contents", schema.Name, $"{contentBatch}.json"), model, Ref);
                });
            }

            async Task HandleContentAsync(DynamicContent content)
            {
                if (content.LastModified < options.MaxAgeDate)
                {
                    return;
                }

                // Convert schema IDs to schema names.
                content.MapComponents(schemaMap);

                contents.Add(content.ToModel(schema.Name));

                if (contents.Count > 50)
                {
                    await SaveAsync();

                    contents.Clear();
                    contentBatch++;
                }
            }

            if (options.StreamContents)
            {
                await client.StreamAllAsync(HandleContentAsync, context: context);
            }
            else
            {
                await client.GetAllAsync(HandleContentAsync, context: context);
            }

            if (contents.Count > 0)
            {
                await SaveAsync();
            }
        }
    }

    public Task DescribeAsync(ISyncService sync, MarkdownWriter writer)
    {
        var models =
            GetFiles(sync.FileSystem)
                .Select(x => (x, sync.Read<ContentsModel>(x, log)));

        writer.Paragraph($"{models.SelectMany(x => x.Item2.Contents).Count()} content(s).");

        var rows =
            models
                .SelectMany(x => x.Item2.Contents).GroupBy(x => x.Schema)
                .Select(x => new object[] { x.Key, x.Count() }).OrderBy(x => x[0])
                .ToArray();

        if (rows.Length > 0)
        {
            writer.Table(["Schema", "Counts"], rows);
        }

        return Task.CompletedTask;
    }

    public async Task ImportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var models =
            GetFiles(sync.FileSystem)
                .Select(x => (x, sync.Read<ContentsModel>(x, log)));

        await new ContentsImporter(sync, options, session, log).ImportAsync(models);
    }

    private static IEnumerable<IFile> GetFiles(IFileSystem fs)
    {
        foreach (var file in fs.GetFiles(new FilePath("contents"), ".json"))
        {
            if (!file.Name.StartsWith("__", StringComparison.OrdinalIgnoreCase))
            {
                yield return file;
            }
        }
    }

    public async Task GenerateSchemaAsync(ISyncService sync)
    {
        await sync.WriteJsonSchemaAsync<ContentsModel>(new FilePath("contents.json"));

        var sample = new ContentsModel
        {
            Contents =
            [
                new ContentModel
                {
                    Schema = "my-schema",
                    Data = new DynamicData
                    {
                        ["id"] = new JObject
                        {
                            ["iv"] = 1,
                        },
                        ["text"] = new JObject
                        {
                            ["iv"] = "Hello Squidex",
                        },
                    },
                    Status = "Published",
                },
            ],
        };

        await sync.WriteWithSchema(new FilePath("contents", "__contents.json"), sample, Ref);
    }
}
