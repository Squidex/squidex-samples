// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.Net;
using Squidex.ClientLibrary.Configuration;
using Squidex.ClientLibrary.Utils;

namespace Squidex.ClientLibrary.Tests;

public class AuthenticatingHttpMessageHandlerTests
{
    [Fact]
    public async Task Should_replace_token_when_request_is_unauthorized()
    {
        var innerHandler = new RejectFirstTokenHandler();

        var options = new SquidexOptions
        {
            AppName = "my-app",
            ClientId = "id",
            ClientSecret = "secret",
            Authenticator = new CachingAuthenticator(new CountingAuthenticator()),
        };

        using var httpClient = new HttpClient(new AuthenticatingHttpMessageHandler(options) { InnerHandler = innerHandler });

        var response = await httpClient.GetAsync("https://squidex.example/api/apps");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(["Bearer token-1", "Bearer token-2"], innerHandler.Authorizations);
    }

    private sealed class CountingAuthenticator : IAuthenticator
    {
        private int count;

        public bool ShouldIntercept(HttpRequestMessage request)
        {
            return true;
        }

        public Task RemoveTokenAsync(string appName, AuthToken token, CancellationToken ct)
        {
            return Task.CompletedTask;
        }

        public Task<AuthToken> GetAuthTokenAsync(string appName, CancellationToken ct)
        {
            return Task.FromResult<AuthToken>(new BearerAuthToken($"token-{++count}"));
        }
    }

    private sealed class RejectFirstTokenHandler : HttpMessageHandler
    {
        public List<string> Authorizations { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            var authorization = string.Join(", ", request.Headers.NonValidated["Authorization"]);

            Authorizations.Add(authorization);

            var statusCode = authorization == "Bearer token-2" ? HttpStatusCode.OK : HttpStatusCode.Unauthorized;

            return Task.FromResult(new HttpResponseMessage(statusCode));
        }
    }
}
