// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using FakeItEasy;
using Newtonsoft.Json.Linq;
using Squidex.CLI.Commands.Implementation.Sync;
using Squidex.CLI.Commands.Implementation.Sync.App;
using Squidex.CLI.Commands.Implementation.Sync.Assets;
using Squidex.CLI.Commands.Implementation.Sync.Contents;
using Squidex.CLI.Commands.Implementation.Sync.Rules;
using Squidex.CLI.Commands.Implementation.Sync.Schemas;
using Squidex.CLI.Commands.Implementation.Sync.Workflows;
using Squidex.ClientLibrary;
using Xunit;

namespace Squidex.CLI.Sync;

public sealed class SynchronizerTests : SynchronizerTestBase
{
    [Fact]
    public async Task Should_export_client_by_id()
    {
        Setup("clients", Items(new { id = "mobile", name = "Mobile App", role = "Reader" }));

        await ExportAsync(new AppSynchronizer(Log));

        Assert.Equal("Mobile App", ReadJson("app.json").SelectToken("clients.mobile.name")?.ToString());
    }

    [Fact]
    public async Task Should_sync_all_asset_scripts()
    {
        var scripts = new { query = "script1", queryPre = "script2" };

        Setup("assets/scripts", scripts);

        await ExportAsync(new AppSynchronizer(Log));
        await ImportAsync(new AppSynchronizer(Log));

        AssertJson(scripts, GetChange("PUT assets/scripts"));
    }

    [Theory]
    [InlineData(false, 0)]
    [InlineData(true, 1)]
    public async Task Should_only_update_current_client_if_configured(bool update, int expectedChanges)
    {
        var clients = Items(new { id = "default", name = "default", role = "Owner" });

        Setup("clients", clients);
        Setup("clients/default", clients);

        WriteApp(clients: new { @default = new { role = "Reader" } });

        await ImportAsync(new AppSynchronizer(Log), new SyncOptions { UpdateCurrentClient = update });

        Assert.Equal(expectedChanges, GetChanges().Count);
    }

    [Fact]
    public async Task Should_create_roles_before_clients_and_delete_roles_afterwards()
    {
        Setup("roles", Items(new { name = "old" }));
        Setup("roles/new", Items());
        Setup("roles/old", Items());
        Setup("clients", Items(new { id = "mobile", role = "old" }));
        Setup("clients/mobile", Items());

        WriteApp(
            clients: new { mobile = new { role = "new" } },
            roles: new { @new = new { permissions = Array.Empty<string>() } });

        await ImportAsync(new AppSynchronizer(Log), new SyncOptions { Delete = true });

        Assert.Equal(["POST roles", "PUT clients/mobile", "DELETE roles/old"], GetChanges().Select(x => x.Request));
    }

    [Fact]
    public async Task Should_only_delete_workflows_that_are_not_in_folder()
    {
        Setup("workflows", Items(
            new { id = "1", name = "keep", steps = new { }, schemaIds = Array.Empty<string>() },
            new { id = "2", name = "obsolete", steps = new { }, schemaIds = Array.Empty<string>() }));
        Setup("workflows/1", Items());
        Setup("workflows/2", Items());

        WriteJson("workflows/workflow0.json", new
        {
            name = "keep",
            initial = "Draft",
            schemaIds = Array.Empty<string>(),
            steps = new { Draft = new { } },
        });

        await ImportAsync(new WorkflowsSynchronizer(Log), new SyncOptions { Delete = true });

        Assert.Equal(["DELETE workflows/2", "PUT workflows/1"], GetChanges().Select(x => x.Request));
    }

    [Fact]
    public async Task Should_sync_rule_with_flow()
    {
        var flow = new
        {
            initialStepId = "a",
            steps = new
            {
                a = new { step = new { stepType = "Script", script = "x" }, nextStepId = "b" },
                b = new { step = new { stepType = "Custom", MyValue = 42 } },
            },
        };

        var rule = new
        {
            id = "1",
            name = "my-rule",
            isEnabled = true,
            trigger = new { triggerType = "Manual" },
            flow,
        };

        Setup("rules", Items(rule));
        Setup("rules/1", rule);

        await ExportAsync(new RulesSynchronizer(Log));
        await ImportAsync(new RulesSynchronizer(Log));

        var request = Assert.Single(GetChanges()).Body!;

        AssertJson(flow, request["flow"]);
    }

    [Fact]
    public async Task Should_still_import_rule_with_action()
    {
        var rule = new { id = "1", name = "my-rule", isEnabled = true };

        Setup("rules", Items(rule));
        Setup("rules/1", rule);

        WriteJson("rules/rule0.json", new
        {
            name = "my-rule",
            isEnabled = true,
            trigger = new { triggerType = "Manual" },
            action = new { actionType = "Script", script = "x" },
        });

        await ImportAsync(new RulesSynchronizer(Log));

        var request = Assert.Single(GetChanges()).Body!;

        Assert.Equal("Script", request.SelectToken("action.actionType")?.ToString());
    }

    [Fact]
    public async Task Should_import_asset_annotations_and_log_each_result()
    {
        SetupAssets();

        await ImportAsync(new AssetsSynchronizer(Log));

        var annotate = GetChanges().First(x => x.Request == "POST assets/bulk").Body!;

        Assert.Equal("my-slug", annotate.SelectToken("jobs[0].slug")?.ToString());
        Assert.Equal("my-tag", annotate.SelectToken("jobs[0].tags[0]")?.ToString());
        Assert.Equal("my-value", annotate.SelectToken("jobs[0].metadata.key")?.ToString());
        Assert.True(annotate.SelectToken("jobs[0].isProtected")?.Value<bool>());

        A.CallTo(() => Log.StepSkipped(A<string>._)).MustNotHaveHappened();
        A.CallTo(() => Log.StepFailed(A<string>._)).MustNotHaveHappened();
    }

    [Fact]
    public async Task Should_not_import_assets_if_skipped()
    {
        SetupAssets();

        await ImportAsync(new AssetsSynchronizer(Log), new SyncOptions { SkipAssets = true });

        Assert.Empty(GetChanges());
    }

    [Theory]
    [InlineData(null, "iv,en,de")]
    [InlineData("", "iv,en,de")]
    [InlineData("en", "iv,en")]
    public void Should_filter_content_languages(string? languages, string expected)
    {
        var field = JObject.FromObject(new { iv = 1, en = 2, de = 3 });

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
        Setup("assets/folders", new
        {
            items = Array.Empty<object>(),
            path = new[] { new { id = "folder1", folderName = "images" } },
        });

        var properties = new RichTextFieldPropertiesDto { FolderId = "folder1", SchemaIds = ["id1"] };

        var schema = new SynchronizeSchemaDto
        {
            Fields = [new UpsertSchemaFieldDto { Name = "text", Properties = properties }],
        };

        await schema.MapReferencesAsync(new Dictionary<string, string> { ["id1"] = "blog" });
        await schema.MapFoldersAsync(new AssetFolderTree(Session.Client.Assets), true);

        Assert.Equal(["blog"], properties.SchemaIds);
        Assert.Equal("images", properties.FolderId);
    }

    private void SetupAssets()
    {
        Setup("assets/1", new { id = "1" });
        Setup("assets/2", new { id = "2" });
        Setup("assets/bulk", new[]
        {
            new { jobIndex = 0, id = "1" },
            new { jobIndex = 1, id = "2" },
        });

        var asset1 = new
        {
            id = "1",
            fileName = "1.txt",
            isProtected = true,
            metadata = new { key = "my-value" },
            mimeType = "text/plain",
            slug = "my-slug",
            tags = new[] { "my-tag" },
        };

        var asset2 = new { id = "2", fileName = "2.txt", mimeType = "text/plain" };

        WriteFile("assets/files/1.blob", "1");
        WriteFile("assets/files/2.blob", "2");
        WriteJson("assets/0.json", new { assets = new object[] { asset1, asset2 } });
    }
}
