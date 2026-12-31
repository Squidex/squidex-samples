// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.Net;
using Squidex.ClientLibrary.Configuration;

namespace Squidex.ClientLibrary.Tests;

public class UrlEscapingTests
{
    [Fact]
    public async Task Should_escape_ids_when_querying_shared_contents()
    {
        var (sut, handler) = CreateClient();

        await sut.SharedDynamicContents.GetAsync(["a&b", "c#d"]);

        var url = Assert.Single(handler.Urls);
        Assert.Equal("https://squidex.example/api/content/my-app/?ids=a%26b%2Cc%23d", url);
    }

    [Fact]
    public async Task Should_escape_id_when_deleting_rule()
    {
        var (sut, handler) = CreateClient();

        await sut.ExtendableRules.DeleteRuleAsync("a/b?c");

        var url = Assert.Single(handler.Urls);
        Assert.Equal("https://squidex.example/api/apps/my-app/rules/a%2Fb%3Fc/", url);
    }

    private static (SquidexClient Client, RecordingHandler Handler) CreateClient()
    {
        var handler = new RecordingHandler();

        var options = new SquidexOptions
        {
            AppName = "my-app",
            ClientId = "id",
            ClientSecret = "secret",
            Url = "https://squidex.example",
        };

        options.ClientProvider = new ClientProvider(options, handler);

        return (new SquidexClient(options), handler);
    }

    private sealed class ClientProvider(SquidexOptions options, RecordingHandler handler) : StaticHttpClientProvider(options)
    {
        protected override HttpMessageHandler CreateMessageHandler(SquidexOptions options)
        {
            return handler;
        }
    }

    private sealed class RecordingHandler : HttpMessageHandler
    {
        public List<string> Urls { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Urls.Add(request.RequestUri!.AbsoluteUri);

            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent("{}"),
            });
        }
    }
}
