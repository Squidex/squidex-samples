// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.Sync.AssetFolders;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.Assets;

public sealed class AssetsCleaner(ISession session, ILogger log)
{
    public async Task DeleteAssetsAsync(HashSet<string> idsToKeep)
    {
        var ids = new List<string>();

        await session.Client.Assets.GetAllAsync(asset =>
        {
            if (!idsToKeep.Contains(asset.Id))
            {
                ids.Add(asset.Id);
            }

            return Task.CompletedTask;
        });

        foreach (var id in ids)
        {
            await log.DoSafeAsync($"Asset '{id}' deleting", async () =>
            {
                await session.Client.Assets.DeleteAssetAsync(id);
            });
        }
    }

    public async Task DeleteFoldersAsync(ISyncService sync, IEnumerable<string?> assetPaths)
    {
        var files = AssetFoldersSynchronizer.GetFiles(sync.FileSystem).ToList();
        if (files.Count == 0)
        {
            return;
        }

        var paths = files.SelectMany(x => sync.Read<AssetFoldersModel>(x, log).Paths).Concat(assetPaths.OfType<string>()).ToHashSet();

        await DeleteFoldersAsync(AssetFolderNode.RootId, string.Empty, paths);
    }

    private async Task<bool> DeleteFoldersAsync(string parentId, string parentPath, HashSet<string> paths)
    {
        var folders = await session.Client.Assets.GetAssetFoldersAsync(parentId);
        var foldersKept = false;

        foreach (var folder in folders.Items)
        {
            var path = parentPath.Length > 0 ? $"{parentPath}/{folder.FolderName}" : folder.FolderName;

            var childrenKept = await DeleteFoldersAsync(folder.Id, path, paths);
            if (childrenKept || paths.Contains(path) || await HasAssetsAsync(folder.Id))
            {
                foldersKept = true;
                continue;
            }

            await log.DoSafeAsync($"Asset folder '{path}' deleting", async () =>
            {
                await session.Client.Assets.DeleteAssetFolderAsync(folder.Id);
            });
        }

        return foldersKept;
    }

    private async Task<bool> HasAssetsAsync(string folderId)
    {
        // The server deletes the assets of a folder as well, therefore only delete empty folders.
        var assets = await session.Client.Assets.GetAssetsAsync(new AssetQuery { ParentId = folderId, Top = 1 });

        return assets.Items.Count > 0;
    }
}
