// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppRoles
{
    public static async Task ExportAsync(AppModel model, ISession session, ILogger log)
    {
        await log.DoSafeAsync("Exporting Roles", async () =>
        {
            var roles = await session.Client.Apps.GetRolesAsync();

            model.Roles = [];

            foreach (var role in roles.Items.Where(x => !x.IsDefaultRole))
            {
                model.Roles[role.Name] = role.ToModel();
            }
        });
    }

    public static async Task ImportAsync(AppModel model, ISession session, ILogger log)
    {
        var current = await session.Client.Apps.GetRolesAsync();

        foreach (var (roleName, _) in model.Roles)
        {
            var existing = current.Items.Find(x => x.Name == roleName);
            if (existing != null)
            {
                continue;
            }

            await log.DoSafeAsync($"Role '{roleName}' creating", async () =>
            {
                var request = new AddRoleDto { Name = roleName };

                current = await session.Client.Apps.PostRoleAsync(request);
            });
        }

        foreach (var (roleName, role) in model.Roles)
        {
            var existing = current.Items.Find(x => x.Name == roleName);
            if (existing == null || existing.IsDefaultRole)
            {
                continue;
            }

            await log.DoSafeAsync($"Role '{roleName}' updating", async () =>
            {
                var request = role.ToUpdate();

                await session.Client.Apps.PutRoleAsync(roleName, request);
            });
        }
    }

    public static async Task DeleteAsync(AppModel model, SyncOptions options, ISession session, ILogger log)
    {
        if (!options.Delete)
        {
            return;
        }

        var current = await session.Client.Apps.GetRolesAsync();

        foreach (var role in current.Items)
        {
            if (model.Roles.ContainsKey(role.Name) || role.IsDefaultRole)
            {
                continue;
            }

            if (role.NumClients > 0 || role.NumContributors > 0)
            {
                continue;
            }

            await log.DoSafeAsync($"Role '{role.Name}' deleting", async () =>
            {
                await session.Client.Apps.DeleteRoleAsync(role.Name);
            });
        }
    }
}
