// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppContributors
{
    public static async Task ExportAsync(AppModel model, SyncOptions options, ISession session, ILogger log)
    {
        // Importing contributors sends invitations, therefore they are only exported on request.
        if (!options.ExportContributors)
        {
            return;
        }

        await log.DoSafeAsync("Exporting contributors", async () =>
        {
            var contributors = await session.Client.Apps.GetContributorsAsync();

            foreach (var contributor in contributors.Items)
            {
                // The ID is only valid for the same installation.
                var key = contributor.ContributorEmail;
                if (string.IsNullOrWhiteSpace(key))
                {
                    key = contributor.ContributorId;
                }

                model.Contributors[key] = new AppContributorModel { Role = contributor.Role };
            }
        });
    }

    public static async Task ImportAsync(AppModel model, ISession session, ILogger log)
    {
        if (model.Contributors.Count == 0)
        {
            return;
        }

        var current = await session.Client.Apps.GetContributorsAsync();

        foreach (var (key, value) in model.Contributors)
        {
            var existing = current.Items.Find(x => IsContributor(x, key));
            if (existing?.Role == value.Role)
            {
                continue;
            }

            await log.DoSafeAsync($"Contributor '{key}' assigning", async () =>
            {
                var request = new AssignContributorDto { ContributorId = key, Role = value.Role, Invite = true };

                await session.Client.Apps.PostContributorAsync(request);
            });
        }
    }

    private static bool IsContributor(ContributorDto contributor, string key)
    {
        if (string.Equals(contributor.ContributorId, key, StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return string.Equals(contributor.ContributorEmail, key, StringComparison.OrdinalIgnoreCase);
    }
}
