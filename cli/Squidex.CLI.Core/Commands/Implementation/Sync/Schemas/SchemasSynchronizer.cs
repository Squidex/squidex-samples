// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.CLI.Commands.Implementation.Utils;
using Squidex.ClientLibrary;

#pragma warning disable CS0618 // Type or member is obsolete

namespace Squidex.CLI.Commands.Implementation.Sync.Schemas;

public sealed class SchemasSynchronizer(ILogger log) : ISynchronizer
{
    private const string Ref = "../__json/schema";

    public int Order => -1000;

    public string Name => "Schemas";

    public string Description => "Synchronizes all schemas, but not the content.";

    public Task CleanupAsync(IFileSystem fs)
    {
        foreach (var file in GetSchemaFiles(fs))
        {
            file.Delete();
        }

        return Task.CompletedTask;
    }

    public Task DescribeAsync(ISyncService sync, MarkdownWriter writer)
    {
        var models =
            GetSchemaFiles(sync.FileSystem)
                .Select(x => sync.Read<SchemaModel>(x, log))
                .ToList();

        writer.Paragraph($"{models.Count} schema(s).");

        if (models.Count > 0)
        {
            var rows = models.Select(x => new object[] { x.Name, x.SchemaType.ToString(), x.Schema.Fields.Count }).OrderBy(x => x[0]).ToArray();

            writer.Table(["Schema", "Type", "Fields"], rows);
        }

        return Task.CompletedTask;
    }

    public async Task ExportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var current = await session.Client.Schemas.GetSchemasAsync();
        var schemaMap = current.Items.ToDictionary(x => x.Id, x => x.Name);
        var schemaIndexes = new SchemaIndexes(session, log);

        foreach (var schema in current.Items.OrderBy(x => x.Name))
        {
            SchemaModel? model = null;

            await log.DoSafeAsync($"Exporting '{schema.Name}'", async () =>
            {
                var details = await session.Client.Schemas.GetSchemaAsync(schema.Name);

                model = new SchemaModel
                {
                    Name = schema.Name,
                    Schema = sync.Convert<SynchronizeSchemaDto>(details),
                    SchemaType = details.Type,
                    IsSingleton = details.IsSingleton,
                };

                await model.Schema.MapReferencesAsync(schemaMap);
                await model.Schema.MapFoldersAsync(sync.Folders, true);
            });

            if (model == null)
            {
                continue;
            }

            await schemaIndexes.ExportAsync(model);

            await log.DoSafeAsync($"Writing '{schema.Name}'", async () =>
            {
                await sync.WriteWithSchema(new FilePath($"schemas", $"{schema.Name}.json"), model, Ref);
            });
        }
    }

    public async Task ImportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var createModels =
            GetSchemaFiles(sync.FileSystem)
                .Select(x => sync.Read<SchemaCreateModel>(x, log))
                .ToList();

        if (!createModels.HasDistinctNames(x => x.Name))
        {
            log.WriteLine("ERROR: Can only sync schemas when all target schemas have distinct names.");
            return;
        }

        var current = await session.Client.Schemas.GetSchemasAsync();

        var schemasByName = current.Items.ToDictionary(x => x.Name);

        if (options.Delete)
        {
            foreach (var name in current.Items.Select(x => x.Name))
            {
                if (createModels.TrueForAll(x => x.Name != name))
                {
                    await log.DoSafeAsync($"Schema {name} deleting", async () =>
                    {
                        await session.Client.Schemas.DeleteSchemaAsync(name);
                    });
                }
            }
        }

        foreach (var model in createModels)
        {
            if (schemasByName.ContainsKey(model.Name))
            {
                continue;
            }

            await log.DoSafeAsync($"Schema {model.Name} creating", async () =>
            {
                var created = await session.Client.Schemas.PostSchemaAsync(model.ToCreate());

                schemasByName[model.Name] = created;
            });
        }

        var schemaMap = schemasByName.ToDictionary(x => x.Key, x => x.Value.Id);

        var models =
            GetSchemaFiles(sync.FileSystem)
                .Select(x => sync.Read<SchemaModel>(x, log))
                .Where(x => schemasByName.ContainsKey(x.Name))
                .ToList();

        foreach (var model in models)
        {
            await model.Schema.MapReferencesAsync(schemaMap);

            model.Schema.NoFieldDeletion |= !options.Delete;
            model.Schema.NoFieldRecreation |= !options.Recreate;

            var version = schemasByName[model.Name].Version;

            await log.DoVersionedAsync($"Schema {model.Name} updating", version, async () =>
            {
                await model.Schema.MapFoldersAsync(sync.Folders, false);

                var result = await session.Client.Schemas.PutSchemaSyncAsync(model.Name, model.Schema);

                return result.Version;
            });
        }

        var indexes = new SchemaIndexes(session, log);

        foreach (var model in models)
        {
            await indexes.ImportAsync(model, options.Delete);
        }
    }

    private static IEnumerable<IFile> GetSchemaFiles(IFileSystem fs)
    {
        foreach (var file in fs.GetFiles(new FilePath("schemas"), ".json"))
        {
            if (!file.Name.StartsWith("__", StringComparison.OrdinalIgnoreCase))
            {
                yield return file;
            }
        }
    }

    public async Task GenerateSchemaAsync(ISyncService sync)
    {
        await sync.WriteJsonSchemaAsync<SchemaModel>(new FilePath("schema.json"));

        var sample = new SchemaModel
        {
            Name = "my-schema",
            Schema = new SynchronizeSchemaDto
            {
                Properties = new SchemaPropertiesDto
                {
                    Label = "My Schema",
                },
                Fields =
                [
                    new UpsertSchemaFieldDto
                    {
                        Name = "my-string",
                        Properties = new StringFieldPropertiesDto
                        {
                            IsRequired = true,
                        },
                        Partitioning = "invariant",
                    },
                ],
                IsPublished = true,
            },
        };

        await sync.WriteWithSchema(new FilePath("schemas", "__schema.json"), sample, Ref);
    }
}
