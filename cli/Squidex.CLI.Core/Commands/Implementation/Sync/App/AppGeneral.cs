// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppGeneral
{
    public static async Task ExportAsync(AppModel model, ISession session, ILogger log)
    {
        await log.DoSafeAsync("Exporting label and description", async () =>
        {
            var app = await session.Client.Apps.GetAppAsync();

            model.Label = app.Label;
            model.Description = app.Description;
        });

        await log.DoSafeAsync("Exporting settings", async () =>
        {
            var settings = await session.Client.Apps.GetSettingsAsync();

            model.Settings = settings.ToModel();
        });
    }

    public static async Task ImportAsync(AppModel model, ISession session, ILogger log)
    {
        // Older exports do not contain these properties, therefore keep the existing values.
        if (model.Label != null || model.Description != null)
        {
            await log.DoSafeAsync("Label and description updating", async () =>
            {
                var request = new UpdateAppDto { Label = model.Label, Description = model.Description };

                await session.Client.Apps.PutAppAsync(request);
            });
        }

        if (model.Settings != null)
        {
            await log.DoSafeAsync("Settings updating", async () =>
            {
                await session.Client.Apps.PutSettingsAsync(model.Settings);
            });
        }
    }
}
