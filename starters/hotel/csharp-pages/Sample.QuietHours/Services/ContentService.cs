using Sample.QuietHours.Models;
using Squidex.ClientLibrary;

namespace Sample.QuietHours.Services;

public sealed class ContentService(ISquidexClient client, Website website)
{
    public const int PostsPerPage = 4;

    private QueryContext Context
    {
        get
        {
            // Flatten returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
            var context = QueryContext.Default.Flatten().WithLanguages(website.Locale);

            return website.IsPreview ? context.Unpublished() : context;
        }
    }

    public async Task<List<HotelCard>> GetHotelsAsync(string? amenityId, int? maxPrice, CancellationToken ct)
    {
        var and = new List<object>();

        if (amenityId != null)
        {
            and.Add(Filter("data.amenities.iv", "eq", amenityId));
        }

        if (maxPrice != null)
        {
            and.Add(Filter("data.priceFrom.iv", "le", maxPrice));
        }

        var query = new { filter = new { and }, sort = new[] { new { path = "data.name.iv", order = "ascending" } } };

        return ToCards(await QueryAsync<Hotel, HotelData>("hotels", query, ct));
    }

    public async Task<List<HotelCard>> GetHotelsAsync(IEnumerable<string> ids, CancellationToken ct)
    {
        var query = new ContentQuery { Ids = ids.ToHashSet() };
        if (query.Ids.Count == 0)
        {
            return [];
        }

        return ToCards(await client.Contents<Hotel, HotelData>("hotels").GetAsync(query, Context, ct));
    }

    public async Task<Hotel?> GetHotelAsync(string slug, CancellationToken ct)
    {
        var query = new { filter = new { and = new[] { Filter("data.slug.iv", "eq", slug) } }, take = 1 };
        var hotels = await QueryAsync<Hotel, HotelData>("hotels", query, ct);

        return hotels.Items.FirstOrDefault();
    }

    public async Task<(List<PostCard> Items, long Total)> GetPostsAsync(
        CancellationToken ct,
        string? category = null,
        string? exclude = null,
        string? search = null,
        int page = 1,
        int take = PostsPerPage
    )
    {
        var and = new List<object>();

        if (category != null)
        {
            and.Add(Filter("data.category.iv", "eq", category));
        }

        if (exclude != null)
        {
            and.Add(Filter("id", "ne", exclude));
        }

        var query = new
        {
            filter = new { and },
            fullText = search,
            sort = new[] { new { path = "data.published.iv", order = "descending" } },
            skip = (page - 1) * take,
            take,
        };

        var posts = await QueryAsync<PostSummary, PostSummaryData>("posts", query, ct);

        return (posts.Items.Select(ToCard).ToList(), posts.Total);
    }

    public async Task<List<Destination>> GetDestinationsAsync(CancellationToken ct)
    {
        var query = new { sort = new[] { new { path = "data.slug.iv", order = "ascending" } } };

        return (await QueryAsync<Destination, DestinationData>("destinations", query, ct)).Items;
    }

    // The schema is a singleton, so there is always exactly one content.
    public async Task<SettingsData> GetSettingsAsync(CancellationToken ct)
    {
        var settings = await QueryAsync<Settings, SettingsData>("settings", new { take = 1 }, ct);

        return settings.Items[0].Data;
    }

    public Task<List<MenuItem>> GetMenuAsync(CancellationToken ct)
    {
        return GetPagesAsync(new { filter = new { and = new[] { Filter("data.showInMenu.iv", "eq", true) } } }, ct);
    }

    public Task<List<MenuItem>> GetPagesAsync(CancellationToken ct)
    {
        return GetPagesAsync(new { sort = new[] { new { path = "data.slug.iv", order = "ascending" } } }, ct);
    }

    private async Task<List<MenuItem>> GetPagesAsync(object query, CancellationToken ct)
    {
        var pages = await QueryAsync<PageSummary, PageSummaryData>("pages", query, ct);

        return pages.Items.Select(x => new MenuItem(x.Data.Title, x.Data.Slug)).ToList();
    }

    public Task<ContentsResult<TEntity, TData>> QueryAsync<TEntity, TData>(string schema, object query, CancellationToken ct)
        where TEntity : Content<TData>
        where TData : class, new()
    {
        return client.Contents<TEntity, TData>(schema).GetAsync(new ContentQuery { JsonQuery = query }, Context, ct);
    }

    public static object Filter(string path, string op, object value)
    {
        return new
        {
            path,
            op,
            value,
        };
    }

    private List<HotelCard> ToCards(ContentsResult<Hotel, HotelData> hotels)
    {
        return hotels.Items.Select(ToCard).ToList();
    }

    private HotelCard ToCard(Hotel hotel)
    {
        var data = hotel.Data;

        return new HotelCard(
            hotel.Id,
            website.IsPreview ? hotel.EditToken : null,
            data.Name,
            data.Slug,
            data.Place,
            data.Summary,
            data.Photos?.FirstOrDefault(),
            data.PriceFrom
        );
    }

    private PostCard ToCard(PostSummary post)
    {
        var data = post.Data;

        return new PostCard(
            post.Id,
            website.IsPreview ? post.EditToken : null,
            data.Title,
            data.Slug,
            data.Summary,
            data.Category,
            data.Cover?.FirstOrDefault(),
            data.Published
        );
    }
}
