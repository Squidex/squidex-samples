// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using Squidex.CLI.Commands.Implementation.Utils;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public static class AppClients
{
    public static async Task ExportAsync(AppModel model, ISession session, ILogger log)
    {
        await log.DoSafeAsync("Exporting clients", async () =>
        {
            var clients = await session.Client.Apps.GetClientsAsync();

            model.Clients = [];

            foreach (var client in clients.Items)
            {
                model.Clients[client.Id] = client.ToModel();
            }
        });
    }

    public static async Task ImportAsync(AppModel model, SyncOptions options, ISession session, ILogger log)
    {
        var current = await session.Client.Apps.GetClientsAsync();

        if (options.Delete)
        {
            foreach (var client in current.Items)
            {
                if (model.Clients.ContainsKey(client.Id) || IsCurrentClient(session, client.Id))
                {
                    continue;
                }

                await log.DoSafeAsync($"Client '{client.Id}' deleting", async () =>
                {
                    await session.Client.Apps.DeleteClientAsync(client.Id);
                });
            }
        }

        foreach (var (clientId, _) in model.Clients)
        {
            var existing = current.Items.Find(x => x.Id == clientId);
            if (existing != null)
            {
                continue;
            }

            await log.DoSafeAsync($"Client '{clientId}' creating", async () =>
            {
                var request = new CreateClientDto { Id = clientId };

                current = await session.Client.Apps.PostClientAsync(request);
            });
        }

        foreach (var (clientId, client) in model.Clients)
        {
            var existing = current.Items.Find(x => x.Id == clientId);
            if (existing == null || client.JsonEquals(existing))
            {
                continue;
            }

            if (!options.UpdateCurrentClient && IsCurrentClient(session, clientId))
            {
                continue;
            }

            await log.DoSafeAsync($"Client '{clientId}' updating", async () =>
            {
                var request = client.ToUpdate();

                await session.Client.Apps.PutClientAsync(clientId, request);
            });
        }
    }

    private static bool IsCurrentClient(ISession session, string clientId)
    {
        return session.ClientId.Equals($"{session.App}:{clientId}", StringComparison.Ordinal);
    }
}
