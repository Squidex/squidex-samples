using System.Net.ServerSentEvents;
using System.Net.WebSockets;
using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Options;
using Squidex.ClientLibrary.ServiceExtensions;

namespace Sample.QuietHours.Services;

// Forwards changes from Squidex to the browser, so that the client secret stays on the server.
public sealed class ChangesService(IOptions<SquidexServiceOptions> options)
{
    private static readonly TimeSpan PingInterval = TimeSpan.FromSeconds(25);

    // Returns an event for every content that has been changed in Squidex, also for drafts.
    public async IAsyncEnumerable<SseItem<string>> SubscribeAsync([EnumeratorCancellation] CancellationToken ct)
    {
        yield return new SseItem<string>(string.Empty, "connected");

        using var socket = await ConnectAsync(ct);

        await SendAsync(socket, new { type = "connection_init" }, ct);

        var receiving = ReceiveAsync(socket, ct);

        while (true)
        {
            if (await Task.WhenAny(receiving, Task.Delay(PingInterval, ct)) != receiving)
            {
                ct.ThrowIfCancellationRequested();

                // Proxies close connections without traffic.
                yield return new SseItem<string>(string.Empty, "ping");
                continue;
            }

            var message = await receiving;

            switch (message)
            {
                case "connection_ack":
                    var payload = new { query = "subscription { contentChanges { id } }" };

                    await SendAsync(
                        socket,
                        new
                        {
                            id = "1",
                            type = "subscribe",
                            payload,
                        },
                        ct
                    );
                    break;
                case "ping":
                    await SendAsync(socket, new { type = "pong" }, ct);
                    break;
                case "next":
                    yield return new SseItem<string>("changed");
                    break;
                case null or "complete" or "error":
                    // The browser connects again and we use a new token.
                    yield break;
            }

            receiving = ReceiveAsync(socket, ct);
        }
    }

    private async Task<ClientWebSocket> ConnectAsync(CancellationToken ct)
    {
        var squidex = options.Value;

        var token = await squidex.Authenticator.GetAuthTokenAsync(squidex.AppName, ct);
        var (headerName, headerValue) = token.SerializeAsHeader();

        var socket = new ClientWebSocket();

        socket.Options.AddSubProtocol("graphql-transport-ws");
        socket.Options.SetRequestHeader(headerName, headerValue);

        var url = $"{squidex.Url.TrimEnd('/').Replace("http", "ws")}/api/content/{squidex.AppName}/graphql";

        await socket.ConnectAsync(new Uri(url), ct);

        return socket;
    }

    private static Task SendAsync(ClientWebSocket socket, object message, CancellationToken ct)
    {
        return socket.SendAsync(JsonSerializer.SerializeToUtf8Bytes(message), WebSocketMessageType.Text, true, ct);
    }

    private static async Task<string?> ReceiveAsync(ClientWebSocket socket, CancellationToken ct)
    {
        using var stream = new MemoryStream();

        var buffer = new byte[4096];

        while (true)
        {
            var result = await socket.ReceiveAsync(buffer, ct);
            if (result.MessageType == WebSocketMessageType.Close)
            {
                return null;
            }

            stream.Write(buffer, 0, result.Count);

            if (result.EndOfMessage)
            {
                return JsonNode.Parse(stream.ToArray())?["type"]?.GetValue<string>();
            }
        }
    }
}
