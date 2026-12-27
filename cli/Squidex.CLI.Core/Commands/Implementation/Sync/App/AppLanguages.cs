// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.Utils;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppLanguages
{
    public static async Task ExportAsync(AppModel model, ISession session, ILogger log)
    {
        await log.DoSafeAsync("Exporting languages", async () =>
        {
            var languages = await session.Client.Apps.GetLanguagesAsync();

            model.Languages = [];

            foreach (var language in languages.Items)
            {
                model.Languages[language.Iso2Code] = language.ToModel();
            }
        });
    }

    public static async Task ImportAsync(AppModel model, SyncOptions options, ISession session, ILogger log)
    {
        var current = await session.Client.Apps.GetLanguagesAsync();

        if (options.Delete)
        {
            foreach (var language in current.Items)
            {
                if (model.Languages.ContainsKey(language.Iso2Code))
                {
                    continue;
                }

                await log.DoSafeAsync($"Language '{language.Iso2Code}' deleting", async () =>
                {
                    await session.Client.Apps.DeleteLanguageAsync(language.Iso2Code);
                });
            }
        }

        foreach (var (isoCode, _) in model.Languages)
        {
            var existing = current.Items.Find(x => x.Iso2Code == isoCode);
            if (existing != null)
            {
                continue;
            }

            await log.DoSafeAsync($"Language '{isoCode}' creating", async () =>
            {
                var request = new AddLanguageDto { Language = isoCode };

                current = await session.Client.Apps.PostLanguageAsync(request);
            });
        }

        foreach (var (isoCode, language) in model.Languages)
        {
            var existing = current.Items.Find(x => x.Iso2Code == isoCode);
            if (existing == null || language.JsonEquals(existing))
            {
                continue;
            }

            await log.DoSafeAsync($"Language '{isoCode}' updating", async () =>
            {
                await session.Client.Apps.PutLanguageAsync(isoCode, language);
            });
        }
    }
}
