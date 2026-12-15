// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using FakeItEasy;
using Newtonsoft.Json.Linq;
using Squidex.CLI.Commands.Implementation;
using Squidex.CLI.Commands.Implementation.FileSystem;
using Squidex.CLI.Commands.Implementation.Sync;
using Squidex.CLI.Commands.Implementation.Sync.App;
using Squidex.CLI.Commands.Implementation.Sync.Assets;
using Squidex.CLI.Commands.Implementation.Sync.Contents;
using Squidex.CLI.Commands.Implementation.Sync.Rules;
using Squidex.CLI.Commands.Implementation.Sync.Schemas;
using Squidex.CLI.Commands.Implementation.Sync.Workflows;
using Squidex.CLI.Configuration;
using Squidex.ClientLibrary;
using Xunit;

namespace Squidex.CLI.Sync;

public sealed class SynchronizerTests : IDisposable
{
    private const string Empty = "{ 'items': [], '_links': {} }";
    private readonly DirectoryInfo folder = Directory.CreateTempSubdirectory("squidex-sync");
    private readonly ILogger log = A.Fake<ILogger>();
    private readonly StubServer server = new StubServer();
    private readonly Session session;

    public SynchronizerTests()
    {
        var options = new SquidexOptions
        {
            AppName = "my-app",
            ClientId = "my-app:default",
            ClientSecret = "secret",
            ClientProvider = server,
            Url = "https://squidex.test",
        };

        session = new Session(folder, new SquidexClient(options));

        server.Setup("clients", Empty);
        server.Setup("languages", Empty);
        server.Setup("roles", Empty);
        server.Setup("rules", Empty);
        server.Setup("schemas", Empty);
    }

    public void Dispose()
    {
        folder.Delete(true);
    }

    [Fact]
    public async Task Should_export_client_by_id()
    {
        server.Setup("clients", "{ 'items': [{ 'id': 'mobile', 'name': 'Mobile App', 'role': 'Reader', '_links': {} }], '_links': {} }");
        server.Setup("assets/scripts", "{ '_links': {} }");

        await ExportAsync(new AppSynchronizer(log));

        Assert.Equal("Mobile App", ReadJson("app.json").SelectToken("clients.mobile.name")?.ToString());
    }

    [Fact]
    public async Task Should_sync_all_asset_scripts()
    {
        server.Setup("assets/scripts", "{ 'query': 'script1', 'queryPre': 'script2', '_links': {} }");

        await ExportAsync(new AppSynchronizer(log));
        await ImportAsync(new AppSynchronizer(log));

        Assert.Equal(["PUT assets/scripts {\"query\":\"script1\",\"queryPre\":\"script2\"}"], server.Changes);
    }

    [Theory]
    [InlineData(false, 0)]
    [InlineData(true, 1)]
    public async Task Should_only_update_current_client_if_configured(bool update, int expectedChanges)
    {
        var clients = "{ 'items': [{ 'id': 'default', 'name': 'default', 'role': 'Owner', '_links': {} }], '_links': {} }";

        server.Setup("clients", clients);
        server.Setup("clients/default", clients);

        WriteFile("app.json", "{ 'clients': { 'default': { 'role': 'Reader' } }, 'roles': {}, 'languages': {}, 'contributors': {} }");

        await ImportAsync(new AppSynchronizer(log), new SyncOptions { UpdateCurrentClient = update });

        Assert.Equal(expectedChanges, server.Changes.Count);
    }

    [Fact]
    public async Task Should_create_roles_before_clients_and_delete_roles_afterwards()
    {
        var roles = "{ 'items': [{ 'name': 'old', '_links': {} }, { 'name': 'new', '_links': {} }], '_links': {} }";

        server.Setup("roles", "{ 'items': [{ 'name': 'old', '_links': {} }], '_links': {} }");
        server.Setup("roles/new", roles);
        server.Setup("roles/old", roles);
        server.Setup("clients", "{ 'items': [{ 'id': 'mobile', 'role': 'old', '_links': {} }], '_links': {} }");
        server.Setup("clients/mobile", Empty);

        WriteFile("app.json", "{ 'clients': { 'mobile': { 'role': 'new' } }, 'roles': { 'new': { 'permissions': [] } }, 'languages': {}, 'contributors': {} }");

        await ImportAsync(new AppSynchronizer(log), new SyncOptions { Delete = true });

        Assert.Equal(["POST roles", "PUT clients/mobile", "DELETE roles/old"], server.Changes.Select(WithoutBody));
    }

    [Fact]
    public async Task Should_only_delete_workflows_that_are_not_in_folder()
    {
        server.Setup("workflows", "{ 'items': [{ 'id': '1', 'name': 'keep', 'steps': {}, 'schemaIds': [], '_links': {} }, { 'id': '2', 'name': 'obsolete', 'steps': {}, 'schemaIds': [], '_links': {} }], '_links': {} }");
        server.Setup("workflows/1", Empty);
        server.Setup("workflows/2", Empty);

        WriteFile("workflows/workflow0.json", "{ 'name': 'keep', 'steps': { 'Draft': {} }, 'schemaIds': [], 'initial': 'Draft' }");

        await ImportAsync(new WorkflowsSynchronizer(log), new SyncOptions { Delete = true });

        Assert.Equal(["DELETE workflows/2", "PUT workflows/1"], server.Changes.Select(WithoutBody));
    }

    [Fact]
    public async Task Should_sync_rule_with_flow()
    {
        var flow = "{ 'initialStepId': 'a', 'steps': { 'a': { 'step': { 'stepType': 'Script', 'script': 'x' }, 'nextStepId': 'b' }, 'b': { 'step': { 'stepType': 'Custom', 'MyValue': 42 } } } }";
        var rule = $"{{ 'id': '1', 'name': 'my-rule', 'isEnabled': true, 'trigger': {{ 'triggerType': 'Manual' }}, 'flow': {flow}, '_links': {{}} }}";

        server.Setup("rules", $"{{ 'items': [{rule}], '_links': {{}} }}");
        server.Setup("rules/1", rule);

        await ExportAsync(new RulesSynchronizer(log));
        await ImportAsync(new RulesSynchronizer(log));

        var request = ParseBody(Assert.Single(server.Changes));

        Assert.True(JToken.DeepEquals(JObject.Parse(flow), request["flow"]));
    }

    [Fact]
    public async Task Should_still_import_rule_with_action()
    {
        server.Setup("rules", "{ 'items': [{ 'id': '1', 'name': 'my-rule', 'isEnabled': true, '_links': {} }], '_links': {} }");
        server.Setup("rules/1", "{ 'id': '1', 'name': 'my-rule', 'isEnabled': true, '_links': {} }");

        WriteFile("rules/rule0.json", "{ 'name': 'my-rule', 'isEnabled': true, 'trigger': { 'triggerType': 'Manual' }, 'action': { 'actionType': 'Script', 'script': 'x' } }");

        await ImportAsync(new RulesSynchronizer(log));

        var request = ParseBody(Assert.Single(server.Changes));

        Assert.Equal("Script", request.SelectToken("action.actionType")?.ToString());
    }

    [Fact]
    public async Task Should_import_asset_annotations_and_log_each_result()
    {
        SetupAssets();

        await ImportAsync(new AssetsSynchronizer(log));

        var annotate = ParseBody(server.Changes.First(x => x.StartsWith("POST assets/bulk", StringComparison.Ordinal)));

        Assert.Equal("my-slug", annotate.SelectToken("jobs[0].slug")?.ToString());
        Assert.Equal("my-tag", annotate.SelectToken("jobs[0].tags[0]")?.ToString());
        Assert.Equal("my-value", annotate.SelectToken("jobs[0].metadata.key")?.ToString());
        Assert.True(annotate.SelectToken("jobs[0].isProtected")?.Value<bool>());

        A.CallTo(() => log.StepSkipped(A<string>._)).MustNotHaveHappened();
        A.CallTo(() => log.StepFailed(A<string>._)).MustNotHaveHappened();
    }

    [Fact]
    public async Task Should_not_import_assets_if_skipped()
    {
        SetupAssets();

        await ImportAsync(new AssetsSynchronizer(log), new SyncOptions { SkipAssets = true });

        Assert.Empty(server.Changes);
    }

    [Theory]
    [InlineData(null, "iv,en,de")]
    [InlineData("", "iv,en,de")]
    [InlineData("en", "iv,en")]
    public void Should_filter_content_languages(string? languages, string expected)
    {
        var field = JObject.Parse("{ 'iv': 1, 'en': 2, 'de': 3 }");

        var model = new ContentsModel
        {
            Contents = [new ContentModel { Schema = "my-schema", Data = new DynamicData { ["field"] = field } }],
        };

        var filter = languages?.Split(',', StringSplitOptions.RemoveEmptyEntries);

        new Commands.Implementation.Sync.Contents.Extensions.Mapper("https://squidex.test", "my-app", filter).Map(model);

        Assert.Equal(expected, string.Join(',', field.Properties().Select(x => x.Name)));
    }

    [Fact]
    public async Task Should_map_references_and_folders_of_rich_text_fields()
    {
        server.Setup("assets/folders", "{ 'items': [], 'path': [{ 'id': 'folder1', 'folderName': 'images', '_links': {} }], '_links': {} }");

        var properties = new RichTextFieldPropertiesDto { FolderId = "folder1", SchemaIds = ["id1"] };

        var schema = new SynchronizeSchemaDto
        {
            Fields = [new UpsertSchemaFieldDto { Name = "text", Properties = properties }],
        };

        await schema.MapReferencesAsync(new Dictionary<string, string> { ["id1"] = "blog" });
        await schema.MapFoldersAsync(new AssetFolderTree(session.Client.Assets), true);

        Assert.Equal(["blog"], properties.SchemaIds);
        Assert.Equal("images", properties.FolderId);
    }

    private void SetupAssets()
    {
        server.Setup("assets/1", "{ 'id': '1', '_links': {} }");
        server.Setup("assets/2", "{ 'id': '2', '_links': {} }");
        server.Setup("assets/bulk", "[{ 'jobIndex': 0, 'id': '1' }, { 'jobIndex': 1, 'id': '2' }]");

        WriteFile("assets/files/1.blob", "1");
        WriteFile("assets/files/2.blob", "2");
        WriteFile("assets/0.json", "{ 'assets': [{ 'id': '1', 'mimeType': 'text/plain', 'fileName': '1.txt', 'slug': 'my-slug', 'tags': ['my-tag'], 'metadata': { 'key': 'my-value' }, 'isProtected': true }, { 'id': '2', 'mimeType': 'text/plain', 'fileName': '2.txt' }] }");
    }

    private async Task ExportAsync(ISynchronizer synchronizer)
    {
        using (var fs = await FileSystems.CreateAsync(folder.FullName))
        {
            await synchronizer.ExportAsync(new SyncService(fs, session), new SyncOptions(), session);
        }
    }

    private async Task ImportAsync(ISynchronizer synchronizer, SyncOptions? options = null)
    {
        using (var fs = await FileSystems.CreateAsync(folder.FullName))
        {
            await synchronizer.ImportAsync(new SyncService(fs, session), options ?? new SyncOptions(), session);
        }
    }

    private void WriteFile(string path, string content)
    {
        var file = new FileInfo(Path.Combine(folder.FullName, path));

        file.Directory!.Create();

        File.WriteAllText(file.FullName, content.Replace('\'', '"'));
    }

    private JObject ReadJson(string path)
    {
        return JObject.Parse(File.ReadAllText(Path.Combine(folder.FullName, path)));
    }

    private static JObject ParseBody(string request)
    {
        return JObject.Parse(request[request.IndexOf('{', StringComparison.Ordinal)..]);
    }

    private static string WithoutBody(string request)
    {
        return string.Join(' ', request.Split(' ').Take(2));
    }
}
