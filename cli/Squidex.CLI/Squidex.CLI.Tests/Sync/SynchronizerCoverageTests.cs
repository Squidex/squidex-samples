// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using FakeItEasy;
using Squidex.CLI.Commands.Implementation.Sync;
using Squidex.CLI.Commands.Implementation.Sync.App;
using Squidex.CLI.Commands.Implementation.Sync.Assets;
using Squidex.CLI.Commands.Implementation.Sync.Contents;
using Squidex.CLI.Commands.Implementation.Sync.Schemas;
using Squidex.ClientLibrary;
using WireMock;
using Xunit;

namespace Squidex.CLI.Sync;

public sealed class SynchronizerCoverageTests : SynchronizerTestBase
{
    private const string ContentUrl = "/api/content/my-app/blog";
    private static readonly DateTime DateFuture = new DateTime(2100, 1, 1, 0, 0, 0, DateTimeKind.Utc);
    private static readonly DateTime DatePast = new DateTime(2000, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    [Fact]
    public async Task Should_sync_label_settings_and_client_limits()
    {
        var general = new { label = "My App", description = "My Description" };

        var settings = new
        {
            patterns = new[] { new { name = "p", regex = ".*" } },
            editors = new[] { new { name = "e", url = "u" } },
            hideScheduler = true,
            hideDateTimeModeButton = false,
        };

        Setup(string.Empty, general);
        Setup("settings", settings);
        Setup("clients", Items(new { id = "mobile", name = "m", role = "Reader", allowAnonymous = true, apiCallsLimit = 5, apiTrafficLimit = 6 }));

        await ExportAsync(new AppSynchronizer(Log));

        Setup("clients", Items(new { id = "mobile", name = "m", role = "Reader" }));
        Setup("clients/mobile", Items());

        await ImportAsync(new AppSynchronizer(Log));

        AssertJson(general, GetChange("PUT /api/apps/my-app"));
        AssertJson(settings, GetChange("PUT settings"));
        AssertJson(new { name = "m", role = "Reader", allowAnonymous = true, apiCallsLimit = 5, apiTrafficLimit = 6 }, GetChange("PUT clients/mobile"));
    }

    [Fact]
    public async Task Should_not_change_new_settings_if_folder_is_from_older_version()
    {
        WriteApp();

        await ImportAsync(new AppSynchronizer(Log), new SyncOptions { Delete = true });

        Assert.Empty(GetChanges());
    }

    [Fact]
    public async Task Should_sync_partitions()
    {
        var country = new
        {
            key = "country",
            isLanguage = false,
            values = new[]
            {
                new { key = "us", fallback = Array.Empty<string>(), isMaster = true },
                new { key = "de", fallback = new[] { "us" }, isMaster = false },
            },
        };

        Setup("partitions", Items(new { key = "region", name = "Region", dimensions = new[] { country } }));

        await ExportAsync(new AppSynchronizer(Log));

        var partitionsOld = Items(new { key = "old", dimensions = Array.Empty<object>() });
        var partitionsNew = Items(new { key = "region", name = "Region", dimensions = Array.Empty<object>() });

        Setup("partitions", x => x.Method == "POST" ? partitionsNew : partitionsOld);
        Setup("partitions/old", Items());
        Setup("partitions/region", Items());

        await ImportAsync(new AppSynchronizer(Log), new SyncOptions { Delete = true });

        Assert.Equal(["DELETE partitions/old", "POST partitions", "PUT partitions/region"], GetChanges().Select(x => x.Request).Where(x => x.Contains("partitions", StringComparison.Ordinal)));
        AssertJson(new[] { country }, GetChange("PUT partitions/region")["dimensions"]);
    }

    [Theory]
    [InlineData(false, 0)]
    [InlineData(true, 1)]
    public async Task Should_only_export_contributors_if_configured(bool export, int expected)
    {
        Setup("contributors", Items(new { contributorId = "1", contributorEmail = "me@squidex.io", role = "Owner" }));

        await ExportAsync(new AppSynchronizer(Log), new SyncOptions { ExportContributors = export });

        Assert.Equal(expected, ReadJson("app.json")["contributors"]!.Count());
    }

    [Fact]
    public async Task Should_only_assign_changed_contributors()
    {
        Setup("contributors", Items(new { contributorId = "1", contributorEmail = "me@squidex.io", role = "Owner" }));

        WriteApp(contributors: new Dictionary<string, object>
        {
            ["ME@squidex.io"] = new { role = "Owner" },
            ["you@squidex.io"] = new { role = "Reader" },
        });

        await ImportAsync(new AppSynchronizer(Log));

        Assert.Equal("you@squidex.io", Assert.Single(GetChanges()).Body!["contributorId"]?.ToString());
    }

    [Fact]
    public async Task Should_sync_indexes_and_wait_for_jobs()
    {
        SetupSchema();

        var reference = string.Empty;
        var requests = 0;

        void SetReference(IRequestMessage request)
        {
            reference = request.GetParameter("reference")![0];
        }

        Setup("schemas/blog/indexes", Items(new { name = "custom_old", fields = new[] { new { name = "created", order = "Ascending" } } }));
        SetupNoContent("schemas/blog/indexes", SetReference);
        SetupNoContent("schemas/blog/indexes/custom_old", SetReference);

        Setup("jobs", _ =>
        {
            requests++;

            // Each job needs two requests to complete.
            var status = requests % 2 == 0 ? "Completed" : "Started";

            return Items(new { id = "1", reference, status, log = Array.Empty<object>() });
        });

        var model = new SchemaModel
        {
            Name = "blog",
            Indexes = [new CreateIndexDto { Fields = [new IndexFieldDto { Name = "data.title.iv", Order = SortOrder.Descending }] }],
        };

        await new SchemaIndexes(Session, Log) { PollingInterval = TimeSpan.FromMilliseconds(1) }.ImportAsync(model, true);

        Assert.Equal(["POST schemas/blog/indexes", "DELETE schemas/blog/indexes/custom_old"], GetChanges().Select(x => x.Request));
        Assert.Equal(4, requests);

        A.CallTo(() => Log.StepFailed(A<string>._)).MustNotHaveHappened();
    }

    [Fact]
    public async Task Should_export_schema_with_indexes()
    {
        SetupSchema();

        var fields = new[] { new { name = "created", order = "Ascending" } };

        Setup("schemas/blog/indexes", Items(new { name = "custom_1", fields }));

        await ExportAsync(new SchemasSynchronizer(Log));

        AssertJson(new[] { new { fields } }, ReadJson("schemas/blog.json")["indexes"]);
    }

    [Fact]
    public async Task Should_still_export_schema_if_indexes_are_not_available()
    {
        SetupSchema();

        await ExportAsync(new SchemasSynchronizer(Log));

        Assert.Null(ReadJson("schemas/blog.json")["indexes"]);
    }

    [Fact]
    public async Task Should_export_drafts_and_schedules()
    {
        SetupSchema();

        var contentPublished = new
        {
            id = "1",
            status = "Published",
            data = new { title = new { iv = "old" } },
        };

        var contentDraft = new
        {
            id = "1",
            status = "Published",
            newStatus = "Review",
            scheduleJob = new { id = "2", status = "Published", dueTime = DateFuture },
            data = new { title = new { iv = "new" } },
        };

        Setup(ContentUrl, request =>
        {
            var isDraft = request.Headers!.ContainsKey("X-Unpublished");

            return new { total = 1, items = new object[] { isDraft ? contentDraft : contentPublished } };
        });

        await ExportAsync(new ContentsSynchronizer(Log));

        var content = ReadJson("contents/blog/0.json")["contents"]![0]!;

        Assert.Equal("Published", content["status"]?.ToString());
        AssertJson(contentPublished.data, content["data"]);
        AssertJson(new { status = "Review", contentDraft.data }, content["draft"]);
        AssertJson(new { status = "Published", dueTime = DateFuture }, content["schedule"]);
    }

    [Fact]
    public async Task Should_import_drafts_and_schedules()
    {
        SetupSchema();

        Setup($"{ContentUrl}/bulk", new[]
        {
            new { jobIndex = 0, contentId = "1" },
            new { jobIndex = 1, contentId = "2" },
        });
        Setup($"{ContentUrl}/1/draft", new { id = "1", data = new { } });

        var content1 = new
        {
            id = "1",
            schema = "blog",
            status = "Published",
            data = new { title = new { iv = "old" } },
            draft = new { status = "Review", data = new { title = new { iv = "new" } } },
            schedule = new { status = "Published", dueTime = DateFuture },
        };

        var content2 = new
        {
            id = "2",
            schema = "blog",
            status = "Draft",
            data = new { title = new { iv = "x" } },
            schedule = new { status = "Published", dueTime = DatePast },
        };

        WriteJson("contents/blog/0.json", new { contents = new object[] { content1, content2 } });

        await ImportAsync(new ContentsSynchronizer(Log));

        var changes = GetChanges();

        Assert.Equal([$"POST {ContentUrl}/bulk", $"POST {ContentUrl}/1/draft", $"POST {ContentUrl}/bulk", $"POST {ContentUrl}/bulk"], changes.Select(x => x.Request));

        var published = changes[0].Body!;
        AssertJson(content1.data, published.SelectToken("jobs[0].data"));

        var draft = Assert.Single(changes[2].Body!["jobs"]!);
        AssertJson(content1.draft.data, draft["data"]);
        Assert.Equal("Review", draft["status"]?.ToString());

        var schedule = Assert.Single(changes[3].Body!["jobs"]!);
        Assert.Equal("1", schedule["id"]?.ToString());
        Assert.Equal("ChangeStatus", schedule["type"]?.ToString());
        AssertJson(DateFuture, schedule["dueTime"]);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Should_only_delete_contents_if_configured(bool delete)
    {
        SetupSchema();

        Setup(ContentUrl, new
        {
            total = 2,
            items = new[]
            {
                new { id = "1", data = new { } },
                new { id = "old", data = new { } },
            },
        });
        Setup($"{ContentUrl}/bulk", new[] { new { jobIndex = 0, contentId = "1" } });

        WriteJson("contents/blog/0.json", new
        {
            contents = new[] { new { id = "1", schema = "blog", status = "Draft", data = new { } } },
        });

        await ImportAsync(new ContentsSynchronizer(Log), new SyncOptions { Delete = true, DeleteContents = delete });

        var deleted = GetChanges().SelectMany(x => x.Body!["jobs"]!).Where(x => x["type"]?.ToString() == "Delete").Select(x => x["id"]?.ToString());

        Assert.Equal(delete ? ["old"] : [], deleted);
    }

    [Fact]
    public async Task Should_not_filter_fields_with_custom_partitions()
    {
        SetupSchema();

        Setup($"{ContentUrl}/bulk", new[] { new { jobIndex = 0, contentId = "1" } });

        var price = new { us = 1, de = 2 };

        WriteJson("contents/blog/0.json", new
        {
            contents = new[] { new { id = "1", schema = "blog", data = new { text = new { en = 1, de = 2 }, price } } },
        });

        await ImportAsync(new ContentsSynchronizer(Log), new SyncOptions { Languages = ["en"] });

        AssertJson(new { text = new { en = 1 }, price }, Assert.Single(GetChanges()).Body!.SelectToken("jobs[0].data"));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Should_only_delete_assets_and_empty_folders_if_configured(bool delete)
    {
        Setup("assets", request =>
        {
            var parentId = request.GetParameter("parentId")?[0];
            if (parentId is "empty" or "keep")
            {
                return Items();
            }

            return new { total = 2, items = new[] { new { id = "1" }, new { id = "old" } } };
        });

        Setup("assets/folders", request =>
        {
            var path = Array.Empty<object>();

            if (request.GetParameter("parentId")?[0] != Guid.Empty.ToString())
            {
                return new { items = Array.Empty<object>(), path };
            }

            var items = new[]
            {
                new { id = "keep", folderName = "keep" },
                new { id = "empty", folderName = "empty" },
                new { id = "used", folderName = "used" },
            };

            return new { items, path };
        });

        Setup("assets/1", new { id = "1" });
        Setup("assets/bulk", new[] { new { jobIndex = 0, id = "1" } });
        SetupNoContent("assets/folders/empty");
        SetupNoContent("assets/old");

        WriteJson("assetFolders/assetFolders.json", new { paths = new[] { "keep" } });
        WriteFile("assets/files/1.blob", "1");
        WriteJson("assets/0.json", new { assets = new[] { new { id = "1", mimeType = "text/plain", fileName = "1.txt" } } });

        await ImportAsync(new AssetsSynchronizer(Log), new SyncOptions { Delete = true, DeleteAssets = delete });

        Assert.Equal(delete ? ["DELETE assets/old", "DELETE assets/folders/empty"] : [], GetChanges().Select(x => x.Request).Where(x => x.StartsWith("DELETE", StringComparison.Ordinal)));

        A.CallTo(() => Log.StepFailed(A<string>._)).MustNotHaveHappened();
    }

    private void SetupSchema()
    {
        var schema = new
        {
            id = "id1",
            name = "blog",
            type = "Default",
            isPublished = true,
            fields = new[]
            {
                new { name = "text", partitioning = "language", properties = new { fieldType = "String" } },
                new { name = "price", partitioning = "region", properties = new { fieldType = "Number" } },
            },
        };

        Setup("schemas", Items(schema));
        Setup("schemas/blog", schema);
    }
}
