// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using FakeItEasy;
using Squidex.CLI.Commands.Implementation;
using Squidex.CLI.Commands.Implementation.Sync;
using Squidex.CLI.Commands.Implementation.Sync.App;
using Squidex.CLI.Commands.Implementation.Sync.AssetFolders;
using Squidex.CLI.Commands.Implementation.Sync.Assets;
using Squidex.CLI.Commands.Implementation.Sync.Contents;
using Squidex.CLI.Commands.Implementation.Sync.Rules;
using Squidex.CLI.Commands.Implementation.Sync.Schemas;
using Squidex.CLI.Commands.Implementation.Sync.Workflows;
using Squidex.CLI.Configuration;
using Xunit;

namespace Squidex.CLI.Sync;

public sealed class SynchronizerEmulateTests : SynchronizerTestBase
{
    private readonly List<string> steps = [];

    public SynchronizerEmulateTests()
    {
        // Use the same session as the command to also test the request for the access token.
        var configuration = new ConfigurationService(A.Fake<IConfigurationStore>());

        configuration.Upsert("my-app", new ConfiguredApp
        {
            ClientId = Session.ClientId,
            ClientSecret = Session.ClientSecret,
            Name = Session.App,
            ServiceUrl = Session.Url,
        });

        var workingDirectory = Session.WorkingDirectory;

        Session = new Session(workingDirectory, configuration.StartSession("my-app", true).Client);

        A.CallTo(() => Log.StepStart(A<string>._))
            .Invokes((string process) => steps.Add(process));

        A.CallTo(() => Log.StepSkipped(A<string>._))
            .Invokes((string reason) => steps[^1] += $": {reason}");

        Setup("assets/folders", new { items = Array.Empty<object>(), path = Array.Empty<object>() });
        Setup("contributors", Items());
        Setup("workflows", Items());
    }

    [Theory]
    [InlineData(null)]
    [InlineData("en")]
    public async Task Should_list_all_changes_for_empty_app(string? language)
    {
        WriteFolder();

        await ImportAllAsync(new SyncOptions { Languages = language != null ? [language] : [] });

        Assert.Equal(
        [
            "Importing folders: Emulated",
            $"Uploading {Path.Combine("assets", "files", "1.blob")}: Emulated",
            "Schema blog creating: Emulated",
            "Label and description updating: Emulated",
            "Role 'writer' creating: Emulated",
            "Client 'mobile' creating: Emulated",
            "Contributor 'me@squidex.io' assigning: Emulated",
            "Language 'de' creating: Emulated",
            "Upserting #0/0: Emulated",
            "Upserting #0/1: Emulated",
            "Rule 'my-rule' creating: Emulated",
            "Workflow 'my-workflow' creating: Emulated",
        ], steps);
        AssertNothingChanged();

        A.CallTo(() => Log.WriteLine(A<string>.That.Contains("not found"))).MustNotHaveHappened();
    }

    [Fact]
    public async Task Should_list_updates_and_deletions_for_existing_app()
    {
        var schemas = new[]
        {
            new { id = "id1", name = "blog", type = "Default", version = 1 },
            new { id = "id2", name = "old", type = "Default", version = 1 },
        };

        Setup("assets", new { total = 2, items = new[] { new { id = "1" }, new { id = "old" } } });
        Setup("assets/folders", request =>
        {
            var isRoot = request.GetParameter("parentId")?[0] == Guid.Empty.ToString();

            return new { items = isRoot ? new[] { new { id = "old", folderName = "old" } } : [], path = Array.Empty<object>() };
        });
        Setup("clients", Items(new { id = "mobile", role = "old" }));
        Setup("languages", Items(new { iso2Code = "de" }, new { iso2Code = "it" }));
        Setup("roles", Items(new { name = "writer" }, new { name = "old", numClients = 1 }, new { name = "unused" }));
        Setup("rules", Items(new { id = "1", name = "my-rule", isEnabled = true }, new { id = "2", name = "old", isEnabled = true }));
        Setup("schemas", Items(schemas));
        Setup("schemas/blog/indexes", Items(new { name = "custom_old", fields = new[] { new { name = "created", order = "Ascending" } } }));
        Setup("workflows", Items(
            new { id = "1", name = "my-workflow", steps = new { }, schemaIds = Array.Empty<string>() },
            new { id = "2", name = "old", steps = new { }, schemaIds = Array.Empty<string>() }));
        Setup("/api/content/my-app/blog", new { total = 2, items = new[] { new { id = "1", data = new { } }, new { id = "old", data = new { } } } });

        WriteFolder();

        await ImportAllAsync(new SyncOptions { Delete = true, DeleteAssets = true, DeleteContents = true });

        Assert.Equal(
        [
            "Importing folders: Emulated",
            $"Uploading {Path.Combine("assets", "files", "1.blob")}: Emulated",
            "Asset 'old' deleting: Emulated",
            "Schema old deleting: Emulated",
            "Schema blog updating: Emulated",
            "Schema blog loading indexes",
            "Schema blog creating index 'data.title.iv Ascending': Emulated",
            "Schema blog deleting index 'custom_old': Emulated",
            "Label and description updating: Emulated",
            "Role 'writer' updating: Emulated",
            "Client 'mobile' updating: Emulated",
            "Contributor 'me@squidex.io' assigning: Emulated",
            "Role 'unused' deleting: Emulated",
            "Language 'it' deleting: Emulated",
            "Language 'de' updating: Emulated",
            "Upserting #0/0: Emulated",
            "Upserting #0/1: Emulated",
            "Deleting old: Emulated",
            "Rule 'old' deleting: Emulated",
            "Rule 'my-rule' updating: Emulated",
            "Workflow 'old' deleting: Emulated",
            "Workflow 'my-workflow' updating: Emulated",
        ], steps);
        AssertNothingChanged();
    }

    private async Task ImportAllAsync(SyncOptions options)
    {
        var synchronizers = new ISynchronizer[]
        {
            new AppSynchronizer(Log),
            new AssetFoldersSynchronizer(Log),
            new AssetsSynchronizer(Log),
            new ContentsSynchronizer(Log),
            new RulesSynchronizer(Log),
            new SchemasSynchronizer(Log),
            new WorkflowsSynchronizer(Log),
        };

        options.Emulate = true;

        await new Synchronizer(synchronizers, Log).ImportAsync(Session.WorkingDirectory.FullName, options, Session);
    }

    private void AssertNothingChanged()
    {
        Assert.Empty(GetChanges());
        Assert.Null(ReadJson("contents/blog/0.json").SelectToken("contents[1].id"));

        A.CallTo(() => Log.StepFailed(A<string>._)).MustNotHaveHappened();
    }

    private void WriteFolder()
    {
        var data = new { title = new { iv = "x" } };

        WriteJson("app.json", new
        {
            label = "My App",
            clients = new { mobile = new { role = "writer" } },
            contributors = new Dictionary<string, object> { ["me@squidex.io"] = new { role = "writer" } },
            languages = new { de = new { } },
            roles = new { writer = new { permissions = Array.Empty<string>() } },
        });

        WriteJson("assetFolders/assetFolders.json", new { paths = new[] { "images", "images/small" } });

        WriteFile("assets/files/1.blob", "1");
        WriteJson("assets/0.json", new
        {
            assets = new[] { new { id = "1", fileName = "1.txt", folderPath = "documents", mimeType = "text/plain" } },
        });

        WriteJson("contents/blog/0.json", new
        {
            contents = new object[]
            {
                new { id = "1", schema = "blog", status = "Published", data, draft = new { status = "Draft", data } },
                new { schema = "blog", status = "Draft", data, schedule = new { status = "Published", dueTime = new DateTime(2100, 1, 1, 0, 0, 0, DateTimeKind.Utc) } },
            },
        });

        WriteJson("rules/rule0.json", new
        {
            name = "my-rule",
            isEnabled = true,
            trigger = new { triggerType = "ContentChanged", schemas = new[] { new { schemaId = "blog" } } },
            action = new { actionType = "Script", script = "x" },
        });

        WriteJson("schemas/blog.json", new
        {
            name = "blog",
            schemaType = "Default",
            schema = new
            {
                fields = new[] { new { name = "video", partitioning = "invariant", properties = new { fieldType = "Assets", folderId = "videos" } } },
            },
            indexes = new[] { new { fields = new[] { new { name = "data.title.iv", order = "Ascending" } } } },
        });

        WriteJson("workflows/workflow0.json", new
        {
            name = "my-workflow",
            initial = "Draft",
            schemaIds = new[] { "blog" },
            steps = new { Draft = new { } },
        });
    }
}
