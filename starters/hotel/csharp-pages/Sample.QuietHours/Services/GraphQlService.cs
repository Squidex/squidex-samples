using Sample.QuietHours.Models;
using Squidex.ClientLibrary;

namespace Sample.QuietHours.Services;

// GraphQL returns a page or post with all hotels and authors in one request.
public sealed class GraphQlService(ISquidexClient client, ContentService contentService, HotelService hotelService, Website website)
{
    // The aliases are required, because the field "text" has another type in the other components.
    private const string Sections = """
        __typename
        ... on GalleryComponent { caption images { id } }
        ... on HotelListComponent { title hotels { ...HotelCard } }
        ... on PhotoNotesComponent { title photo }
        ... on QuoteComponent { quote: text source }
        ... on TextComponent { content: text { text contents { ...HotelCard } } }
        """;

    public const string HotelCard = """
        fragment HotelCard on Hotels {
            id
            editToken @include(if: $preview)
            flatData { name slug place summary priceFrom photos { id } }
        }
        """;

    private const string PostQuery = $$"""
        query PostBySlug($filter: String!, $preview: Boolean!) {
            items: queryPostsContents(filter: $filter, top: 1) {
                id
                editToken @include(if: $preview)
                flatData {
                    title summary category published
                    cover { id }
                    author { id flatData { name role } }
                    body { {{Sections}} }
                }
            }
        }
        {{HotelCard}}
        """;

    private const string PageQuery = $$"""
        query PageBySlug($filter: String!, $preview: Boolean!) {
            items: queryPagesContents(filter: $filter, top: 1) {
                id
                editToken @include(if: $preview)
                flatData {
                    title description
                    sections {
                        {{Sections}}
                        ... on HeroComponent { title intro: text image { id } linkText linkUrl }
                        ... on LatestPostsComponent { title count }
                        ... on OfferListComponent { title }
                    }
                }
            }
        }
        {{HotelCard}}
        """;

    public async Task<PostDetails?> GetPostAsync(string slug, CancellationToken ct)
    {
        var source = await QueryAsync<GraphContent<GraphPost>>(PostQuery, slug, ct);
        if (source == null)
        {
            return null;
        }

        var data = source.FlatData;
        var post = new PostCard(
            source.Id,
            source.EditToken,
            data.Title,
            slug,
            data.Summary,
            data.Category,
            data.Cover?.FirstOrDefault()?.Id,
            data.Published
        );

        var related = await contentService.GetPostsAsync(ct, category: data.Category, exclude: source.Id, take: 2);

        return new PostDetails(post, data.Author?.FirstOrDefault()?.FlatData, await ToSectionsAsync(data.Body, ct), related.Items);
    }

    public async Task<PageDetails?> GetPageAsync(string slug, CancellationToken ct)
    {
        var source = await QueryAsync<GraphContent<GraphPage>>(PageQuery, slug, ct);
        if (source == null)
        {
            return null;
        }

        var data = source.FlatData;

        return new PageDetails(source.EditToken, data.Title, data.Description, await ToSectionsAsync(data.Sections, ct));
    }

    public async Task<T?> QueryAsync<T>(string query, string slug, CancellationToken ct)
        where T : class
    {
        // Double the quotes, because the slug comes from the address.
        var filter = $"data/slug/iv eq '{slug.Replace("'", "''")}'";

        var context = QueryContext.Default.WithLanguages(website.Locale);
        if (website.IsPreview)
        {
            context = context.Unpublished();
        }

        var request = new { query, variables = new { filter, preview = website.IsPreview } };
        var response = await client.SharedDynamicContents.GraphQlAsync<GraphResult<T>>(request, context, ct);

        return response.Items?.FirstOrDefault();
    }

    private async Task<List<Section>> ToSectionsAsync(GraphSection[]? sources, CancellationToken ct)
    {
        var sections = new List<Section>();

        foreach (var source in sources ?? [])
        {
            var section = await ToSectionAsync(source, sections.Count == 0, ct);
            if (section != null)
            {
                sections.Add(section);
            }
        }

        return sections;
    }

    private async Task<Section?> ToSectionAsync(GraphSection source, bool isFirst, CancellationToken ct)
    {
        switch (source.TypeName)
        {
            case "GalleryComponent":
                return new GallerySection(source.Images?.Select(x => x.Id).ToList() ?? [], source.Caption);
            case "HeroComponent":
                var image = source.Image?.FirstOrDefault()?.Id;

                return new HeroSection(source.Title ?? string.Empty, source.Intro, image, source.LinkText, source.LinkUrl)
                {
                    IsFirst = isFirst,
                };
            case "HotelListComponent":
                return new HotelListSection(source.Title, ToCards(source.Hotels));
            case "LatestPostsComponent":
                var posts = await contentService.GetPostsAsync(ct, take: source.Count ?? 3);

                return new LatestPostsSection(source.Title, posts.Items);
            case "OfferListComponent":
                var offers = await hotelService.GetOffersAsync(ct);
                var offerHotels = await contentService.GetHotelsAsync(offers.SelectMany(x => x.Data.Hotels ?? []), ct);

                return new OfferListSection(source.Title, offers, offerHotels);
            case "PhotoNotesComponent":
                var notes = source.Photo?.Notes ?? [];

                // References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
                var hotels = await contentService.GetHotelsAsync(notes.Select(x => x.Hotel?.Id).OfType<string>(), ct);

                return new PhotoNotesSection(source.Title, source.Photo?.Image, notes, hotels);
            case "QuoteComponent":
                return new QuoteSection(source.Quote ?? string.Empty, source.Source);
            case "TextComponent":
                return new TextSection(source.Content?.Text ?? string.Empty, ToCards(source.Content?.Contents));
            default:
                // The schema can get new components before the website supports them.
                return null;
        }
    }

    private static List<HotelCard> ToCards(GraphContent<GraphHotel>[]? hotels)
    {
        return hotels?.Select(ToCard).ToList() ?? [];
    }

    public static HotelCard ToCard(GraphContent<GraphHotel> hotel)
    {
        var data = hotel.FlatData;

        return new HotelCard(
            hotel.Id,
            hotel.EditToken,
            data.Name,
            data.Slug,
            data.Place,
            data.Summary,
            data.Photos?.FirstOrDefault()?.Id,
            data.PriceFrom
        );
    }
}
