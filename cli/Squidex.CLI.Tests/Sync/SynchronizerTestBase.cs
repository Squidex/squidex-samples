// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using FakeItEasy;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Squidex.CLI.Commands.Implementation;
using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.CLI.Commands.Implementation.Sync;
using Squidex.CLI.Configuration;
using Squidex.ClientLibrary;
using WireMock;
using WireMock.RequestBuilders;
using WireMock.ResponseBuilders;
using WireMock.Server;
using Xunit;

namespace Squidex.CLI.Sync;

public abstract class SynchronizerTestBase : IDisposable
{
    private const string ApiPrefix = "/api/apps/my-app";
    private readonly Dictionary<string, Guid> mappings = [];
    private readonly WireMockServer server = WireMockServer.Start();
    private readonly DirectoryInfo folder = Directory.CreateTempSubdirectory("squidex-sync");

    protected ILogger Log { get; } = A.Fake<ILogger>();

    protected ISession Session { get; set; }

    protected SynchronizerTestBase()
    {
        var options = new SquidexOptions
        {
            AppName = "my-app",
            ClientId = "my-app:default",
            ClientSecret = "secret",
            Url = server.Url!,
        };

        Session = new Session(folder, new SquidexClient(options));

        Setup("/identity-server/connect/token", new { access_token = "token" });
        Setup(string.Empty, new { });
        Setup("assets/scripts", new { });
        Setup("clients", Items());
        Setup("languages", Items());
        Setup("partitions", Items());
        Setup("roles", Items());
        Setup("rules", Items());
        Setup("schemas", Items());
        Setup("settings", new { patterns = Array.Empty<object>(), editors = Array.Empty<object>() });
    }

    public void Dispose()
    {
        server.Dispose();

        folder.Delete(true);

        GC.SuppressFinalize(this);
    }

    protected static object Items(params object[] items)
    {
        return new { items };
    }

    protected void Setup(string path, object response)
    {
        Setup(path, _ => response);
    }

    protected void Setup(string path, Func<IRequestMessage, object> response)
    {
        var fullPath = GetFullPath(path);

        // Use the same ID per path to replace previous mappings.
        if (!mappings.TryGetValue(fullPath, out var id))
        {
            id = Guid.NewGuid();
            mappings[fullPath] = id;
        }

        server
            .Given(Request.Create().WithPath(fullPath, $"{fullPath}/"))
            .WithGuid(id)
            .RespondWith(Response.Create().WithHeader("Content-Type", "application/json").WithBody(x => ToResponse(response(x))));
    }

    protected void SetupNoContent(string path, Action<IRequestMessage>? callback = null)
    {
        server
            .Given(Request.Create().WithPath(GetFullPath(path)).UsingMethod("DELETE", "POST"))
            .AtPriority(-1)
            .RespondWith(Response.Create().WithCallback(request =>
            {
                callback?.Invoke(request);

                return new ResponseMessage { StatusCode = 204 };
            }));
    }

    protected List<(string Request, JObject? Body)> GetChanges()
    {
        var result = new List<(string Request, JObject? Body)>();

        foreach (var request in server.LogEntries.Select(x => x.RequestMessage!))
        {
            if (request.Method == "GET" || request.Path.StartsWith("/identity-server", StringComparison.Ordinal))
            {
                continue;
            }

            var path = request.Path.Replace($"{ApiPrefix}/", string.Empty, StringComparison.Ordinal).TrimEnd('/');
            var body = request.Body?.StartsWith('{') == true ? JObject.Parse(request.Body) : null;

            result.Add(($"{request.Method} {path}", body));
        }

        return result;
    }

    protected JObject GetChange(string request)
    {
        return GetChanges().Single(x => x.Request == request).Body!;
    }

    protected async Task ExportAsync(ISynchronizer synchronizer, SyncOptions? options = null)
    {
        using (var fs = await FileSystems.CreateAsync(folder.FullName))
        {
            await synchronizer.ExportAsync(new SyncService(fs, Session), options ?? new SyncOptions(), Session);
        }
    }

    protected async Task ImportAsync(ISynchronizer synchronizer, SyncOptions? options = null)
    {
        using (var fs = await FileSystems.CreateAsync(folder.FullName))
        {
            await synchronizer.ImportAsync(new SyncService(fs, Session), options ?? new SyncOptions(), Session);
        }
    }

    protected void WriteApp(object? clients = null, object? roles = null, object? contributors = null)
    {
        WriteJson("app.json", new
        {
            clients = clients ?? new { },
            contributors = contributors ?? new { },
            languages = new { },
            roles = roles ?? new { },
        });
    }

    protected void WriteJson(string path, object value)
    {
        WriteFile(path, JToken.FromObject(value).ToString());
    }

    protected void WriteFile(string path, string content)
    {
        var file = new FileInfo(Path.Combine(folder.FullName, path));

        file.Directory!.Create();

        File.WriteAllText(file.FullName, content);
    }

    protected JObject ReadJson(string path)
    {
        var json = File.ReadAllText(Path.Combine(folder.FullName, path));

        // Use UTC to be independent from the local time zone.
        return JsonConvert.DeserializeObject<JObject>(json, new JsonSerializerSettings { DateTimeZoneHandling = DateTimeZoneHandling.Utc })!;
    }

    protected static void AssertJson(object expected, JToken? actual)
    {
        var json = JToken.FromObject(expected);

        Assert.True(JToken.DeepEquals(json, actual), $"Expected: {json}\nActual: {actual}");
    }

    private static string ToResponse(object value)
    {
        var json = JToken.FromObject(value);

        // The links are required for all resources.
        if (json is JObject resource)
        {
            resource["_links"] = new JObject();

            foreach (var child in resource.SelectTokens("$['items','path'][*]").OfType<JObject>())
            {
                child["_links"] = new JObject();
            }
        }

        return json.ToString();
    }

    private static string GetFullPath(string path)
    {
        if (path.StartsWith('/'))
        {
            return path;
        }

        return $"{ApiPrefix}/{path}".TrimEnd('/');
    }
}
