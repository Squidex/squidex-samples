// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public sealed class AppSynchronizer(ILogger log) : ISynchronizer
{
    private const string Ref = "__json/app";

    public string Name => "App";

    public string Description => "Synchronize all app settings: label, description, clients, contributors, roles, languages, partitions, UI settings and asset scripts. But not: workflows and the app image.";

    public Task CleanupAsync(IFileSystem fs)
    {
        return Task.CompletedTask;
    }

    public async Task ExportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var model = new AppModel
        {
            Contributors = [],
        };

        await AppGeneral.ExportAsync(model, session, log);
        await AppContributors.ExportAsync(model, options, session, log);
        await AppClients.ExportAsync(model, session, log);
        await AppLanguages.ExportAsync(model, session, log);
        await AppPartitions.ExportAsync(model, session, log);
        await AppRoles.ExportAsync(model, session, log);

        await log.DoSafeAsync("Exporting asset scripts", async () =>
        {
            var assetScripts = await session.Client.Apps.GetAssetScriptsAsync();

            model.AssetScripts = assetScripts.ToModel();
        });

        await sync.WriteWithSchema(new FilePath("app.json"), model, Ref);
    }

    public Task DescribeAsync(ISyncService sync, MarkdownWriter writer)
    {
        var appFile = sync.FileSystem.GetFile(new FilePath("app.json"));
        if (!appFile.Exists)
        {
            return Task.CompletedTask;
        }

        var model = sync.Read<AppModel>(appFile, log);
        if (model.Clients.Count > 0)
        {
            var rows = model.Clients.Select(x => new object?[] { x.Key, x.Value.Name, x.Value.Role }).OrderBy(x => x[0]).ToArray();

            writer.H3("Clients");
            writer.Paragraph($"{rows.Length} client(s).");
            writer.Table(["Name", "Label", "Role"], rows);
        }

        if (model.Roles.Count > 0)
        {
            var rows = model.Roles.Select(x => new object[] { x.Key, x.Value.Permissions.Count }).OrderBy(x => x[0]).ToArray();

            writer.H3("Roles");
            writer.Paragraph($"{rows.Length} role(s).");
            writer.Table(["Name", "Permissions"], rows);
        }

        if (model.Contributors.Count > 0)
        {
            var rows = model.Contributors.Select(x => new object[] { x.Key, x.Value.Role }).OrderBy(x => x[0]).ToArray();

            writer.H3("Contributors");
            writer.Paragraph($"{rows.Length} contributor(s).");
            writer.Table(["Id", "Role"], rows);
        }

        if (model.Languages.Count > 0)
        {
            var rows = model.Languages.Select(x => new object[] { x.Key, x.Value.IsMaster == true ? "y" : "n" }).OrderBy(x => x[0]).ToArray();

            writer.H3("Languages");
            writer.Paragraph($"{rows.Length} language(s).");
            writer.Table(["Code", "Master"], rows);
        }

        if (model.Partitions?.Count > 0)
        {
            var rows = model.Partitions.Select(x => new object[] { x.Key, string.Join(", ", x.Value.Dimensions?.Select(y => y.Key) ?? []) }).OrderBy(x => x[0]).ToArray();

            writer.H3("Partitions");
            writer.Paragraph($"{rows.Length} partition(s).");
            writer.Table(["Key", "Dimensions"], rows);
        }

        return Task.CompletedTask;
    }

    public async Task ImportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        var appFile = sync.FileSystem.GetFile(new FilePath("app.json"));
        if (!appFile.Exists)
        {
            log.WriteLine("App settings synchronization skipped: {0} does not exist", appFile.FullName);
            return;
        }

        var model = sync.Read<AppModel>(appFile, log);

        await AppGeneral.ImportAsync(model, session, log);

        // Clients and contributors can only be assigned to existing roles and only unused roles can be deleted.
        await AppRoles.ImportAsync(model, session, log);
        await AppClients.ImportAsync(model, options, session, log);
        await AppContributors.ImportAsync(model, session, log);
        await AppRoles.DeleteAsync(model, options, session, log);
        await AppLanguages.ImportAsync(model, options, session, log);
        await AppPartitions.ImportAsync(model, options, session, log);
        await SynchronizeAssetScriptsAsync(model, session);
    }

    private async Task SynchronizeAssetScriptsAsync(AppModel model, ISession session)
    {
        if (model.AssetScripts == null)
        {
            return;
        }

        await log.DoSafeAsync("Asset scripts updating", async () =>
        {
            var request = model.AssetScripts?.ToUpdate() ?? new UpdateAssetScriptsDto();

            await session.Client.Apps.PutAssetScriptsAsync(request);
        });
    }

    public async Task GenerateSchemaAsync(ISyncService sync)
    {
        await sync.WriteJsonSchemaAsync<AppModel>(new FilePath("app.json"));

        var sample = new AppModel
        {
            Roles = new Dictionary<string, AppRoleModel>
            {
                ["custom"] = new AppRoleModel
                {
                    Permissions =
                    [
                        "schemas.*",
                    ],
                },
            },
            Clients = new Dictionary<string, AppClientModel>
            {
                ["test"] = new AppClientModel
                {
                    Role = "Owner",
                },
            },
            Languages = new Dictionary<string, UpdateLanguageDto>
            {
                ["en"] = new UpdateLanguageDto
                {
                    IsMaster = true,
                },
            },
            Contributors = new Dictionary<string, AppContributorModel>
            {
                ["sebastian@squidex.io"] = new AppContributorModel
                {
                    Role = "Owner",
                },
            },
            Partitions = new Dictionary<string, UpdateAppPartitionDto>
            {
                ["region"] = new UpdateAppPartitionDto
                {
                    Dimensions =
                    [
                        new AppPartitionDimensionDto
                        {
                            Key = "country",
                            Values =
                            [
                                new AppPartitionValueDto { Key = "us", IsMaster = true },
                                new AppPartitionValueDto { Key = "de", Fallback = ["us"] },
                            ],
                        },
                    ],
                },
            },
            Settings = new UpdateAppSettingsDto(),
            AssetScripts = new AssetScriptsModel(),
        };

        await sync.WriteWithSchema(new FilePath("__app.json"), sample, Ref);
    }
}
