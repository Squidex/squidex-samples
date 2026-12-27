// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Assets;

public sealed class AssetsSynchronizer(ILogger log) : ISynchronizer
{
    private const string Ref = "../__json/assets";

    public int Order => -1000;

    public string Name => "Assets";

    public string Description => "Synchronizes all assets and creates asset folders if they do not exist yet.";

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
        var downloadPipeline = new DownloadPipeline(session, log, sync.FileSystem)
        {
            FilePathProvider = asset => asset.Id.GetBlobPath(),
        };

        try
        {
            var assets = new List<AssetModel>();
            var assetBatch = 0;

            async Task SaveAsync()
            {
                var model = new AssetsModel
                {
                    Assets = assets,
                };

                await log.DoSafeAsync($"Exporting Assets ({assetBatch})", async () =>
                {
                    await sync.WriteWithSchema(new FilePath("assets", $"{assetBatch}.json"), model, Ref);
                });
            }

            await session.Client.Assets.GetAllAsync(async asset =>
            {
                if (asset.LastModified < options.MaxAgeDate)
                {
                    return;
                }

                var model = asset.ToModel();

                model.FolderPath = await sync.Folders.GetPathAsync(asset.ParentId);

                assets.Add(model);

                if (assets.Count > 50)
                {
                    await SaveAsync();

                    assets.Clear();
                    assetBatch++;
                }

                await downloadPipeline.DownloadAsync(asset);
            });

            if (assets.Count > 0)
            {
                await SaveAsync();
            }
        }
        finally
        {
            await downloadPipeline.CompleteAsync();
        }
    }

    public Task DescribeAsync(ISyncService sync, MarkdownWriter writer)
    {
        var models =
            GetFiles(sync.FileSystem)
                .Select(x => (x, sync.Read<AssetsModel>(x, log)));

        writer.Paragraph($"{models.SelectMany(x => x.Item2.Assets).Count()} asset(s).");

        return Task.CompletedTask;
    }

    public async Task ImportAsync(ISyncService sync, SyncOptions options, ISession session)
    {
        if (options.SkipAssets)
        {
            log.WriteLine("Assets synchronization skipped.");
            return;
        }

        var models =
            GetFiles(sync.FileSystem)
                .Select(x => (x, sync.Read<AssetsModel>(x, log)));

        var batchIndex = 0;

        var assetIds = new HashSet<string>();
        var assetPaths = new HashSet<string?>();

        foreach (var (_, model) in models)
        {
            if (model?.Assets?.Count > 0)
            {
                assetIds.UnionWith(model.Assets.Select(x => x.Id));
                assetPaths.UnionWith(model.Assets.Select(x => x.FolderPath));

                var uploader = new UploadPipeline(session, log, sync.FileSystem)
                {
                    FilePathProvider = asset => asset.Id.GetBlobPath(),
                };

                try
                {
                    foreach (var asset in model.Assets)
                    {
                        await uploader.UploadAsync(asset);
                    }
                }
                finally
                {
                    await uploader.CompleteAsync();
                }

                // The other requests depend on the uploaded assets.
                if (options.Emulate)
                {
                    continue;
                }

                // Use separate batches to not cause issues with older Squidex version.
                var annotateBatch = new BulkUpdateAssetsDto
                {
                    Jobs = [],
                };

                foreach (var asset in model.Assets)
                {
                    annotateBatch.Jobs.Add(asset.ToAnnotate());
                }

                await ExecuteBatchAsync(session, batchIndex, model, annotateBatch, "Annotating");

                var moveBatch = new BulkUpdateAssetsDto
                {
                    Jobs = [],
                };

                foreach (var asset in model.Assets)
                {
                    var parentId = await sync.Folders.GetIdAsync(asset.FolderPath);

                    moveBatch.Jobs.Add(asset.ToMove(parentId));
                }

                await ExecuteBatchAsync(session, batchIndex, model, moveBatch, "Moving");
            }

            batchIndex++;
        }

        // Do not delete everything if the assets have not been exported.
        if (options.DeleteAssets && assetIds.Count > 0)
        {
            var cleaner = new AssetsCleaner(session, log);

            await cleaner.DeleteAssetsAsync(assetIds);
            await cleaner.DeleteFoldersAsync(sync, assetPaths);
        }
    }

    private async Task ExecuteBatchAsync(ISession session, int batchIndex, AssetsModel model, BulkUpdateAssetsDto request, string name)
    {
        var index = 0;
        var results = await session.Client.Assets.BulkUpdateAssetsAsync(request);

        foreach (var asset in model.Assets)
        {
            var result = results.FirstOrDefault(x => x.JobIndex == index);

            log.StepStart($"{name} #{batchIndex}/{index}");

            if (result?.Error != null)
            {
                log.StepFailed(result.Error.ToString());
            }
            else if (result?.Id != null)
            {
                log.StepSuccess();
            }
            else
            {
                log.StepSkipped("Unknown Reason");
            }

            index++;
        }
    }

    private static IEnumerable<IFile> GetFiles(IFileSystem fs)
    {
        foreach (var file in fs.GetFiles(new FilePath("assets"), ".json"))
        {
            if (!file.Name.StartsWith("__", StringComparison.OrdinalIgnoreCase))
            {
                yield return file;
            }
        }
    }

    public async Task GenerateSchemaAsync(ISyncService sync)
    {
        await sync.WriteJsonSchemaAsync<AssetsModel>(new FilePath("assets.json"));

        var sample = new AssetsModel
        {
            Assets =
            [
                new AssetModel
                {
                    Id = Guid.NewGuid().ToString(),
                    FileName = "my.file.txt",
                    FileHash = "<Optional Hash>",
                    MimeType = "plain/text",
                },
            ],
        };

        await sync.WriteWithSchema(new FilePath("assets", "__asset.json"), sample, Ref);
    }
}
