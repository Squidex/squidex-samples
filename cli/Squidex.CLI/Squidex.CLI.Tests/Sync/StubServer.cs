// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.Net;
using System.Text;
using Squidex.ClientLibrary.Configuration;

namespace Squidex.CLI.Sync;

public sealed class StubServer : HttpMessageHandler, IHttpClientProvider
{
    private readonly Dictionary<string, string> responses = [];
    private readonly List<string> requests = [];

    public IReadOnlyList<string> Changes
    {
        get => requests.Where(x => !x.StartsWith("GET ", StringComparison.Ordinal)).ToList();
    }

    public StubServer Setup(string path, string json)
    {
        responses[path] = json;
        return this;
    }

    public HttpClient Get()
    {
        return new HttpClient(this, false) { BaseAddress = new Uri("https://squidex.test/") };
    }

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        var path = request.RequestUri!.AbsolutePath.Replace("/api/apps/my-app/", string.Empty, StringComparison.Ordinal).Trim('/');
        var body = string.Empty;

        if (request.Content is not null and not MultipartFormDataContent)
        {
            body = await request.Content.ReadAsStringAsync(cancellationToken);
        }

        lock (requests)
        {
            requests.Add($"{request.Method} {path} {body}".Trim());
        }

        var found = responses.TryGetValue(path, out var json);

        return new HttpResponseMessage(found ? HttpStatusCode.OK : HttpStatusCode.NotFound)
        {
            Content = new StringContent(json ?? "{}", Encoding.UTF8, "application/json"),
            RequestMessage = request,
        };
    }
}
