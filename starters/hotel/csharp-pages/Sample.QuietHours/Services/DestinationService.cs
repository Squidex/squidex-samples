using Sample.QuietHours.Models;

namespace Sample.QuietHours.Services;

public sealed class DestinationService(GraphQlService graphQl)
{
    // The tree has three levels: continents, countries and places. One query returns the levels above and below a destination.
    private const string DestinationQuery = $$"""
        query DestinationBySlug($filter: String!, $preview: Boolean!) {
            items: queryDestinationsContents(filter: $filter, top: 1) {
                editToken @include(if: $preview)
                flatData {
                    name slug summary
                    photo { id }
                    parent { id flatData { name slug parent { id flatData { name slug } } } }
                }
                referencingHotelsContents { ...HotelCard }
                referencingPostsContents { ...PostCard }
                referencingDestinationsContents(orderby: "data/slug/iv") {
                    ...ChildDestination
                    referencingDestinationsContents(orderby: "data/slug/iv") { ...ChildDestination }
                }
            }
        }
        fragment ChildDestination on Destinations {
            flatData { name slug }
            referencingHotelsContents { ...HotelCard }
            referencingPostsContents { ...PostCard }
        }
        fragment PostCard on Posts {
            id
            editToken @include(if: $preview)
            flatData { title slug summary category published cover { id } }
        }
        {{GraphQlService.HotelCard}}
        """;

    public async Task<DestinationDetails?> GetDestinationAsync(string slug, CancellationToken ct)
    {
        var source = await graphQl.QueryAsync<GraphDestination>(DestinationQuery, slug, ct);
        if (source == null)
        {
            return null;
        }

        var data = source.FlatData;
        var parent = data.Parent?.FirstOrDefault()?.FlatData;
        var children = source.ReferencingDestinationsContents ?? [];

        // The hotels and posts of the lower levels also belong to a destination.
        GraphDestination[] levels = [source, .. children, .. children.SelectMany(x => x.ReferencingDestinationsContents ?? [])];

        return new DestinationDetails(
            source.EditToken,
            data.Name,
            data.Summary,
            data.Photo?.FirstOrDefault()?.Id,
            new[] { parent?.Parent?.FirstOrDefault()?.FlatData, parent }.OfType<GraphDestinationData>().Select(ToLink).ToList(),
            children.Select(x => ToLink(x.FlatData)).ToList(),
            levels.SelectMany(x => x.ReferencingHotelsContents ?? []).Select(GraphQlService.ToCard).ToList(),
            levels.SelectMany(x => x.ReferencingPostsContents ?? []).Select(ToCard).OrderByDescending(x => x.Published).ToList()
        );
    }

    private static DestinationLink ToLink(GraphDestinationData data)
    {
        return new DestinationLink(data.Name, data.Slug);
    }

    private static PostCard ToCard(GraphContent<GraphPostCard> post)
    {
        var data = post.FlatData;

        return new PostCard(
            post.Id,
            post.EditToken,
            data.Title,
            data.Slug,
            data.Summary,
            data.Category,
            data.Cover?.FirstOrDefault()?.Id,
            data.Published
        );
    }
}
