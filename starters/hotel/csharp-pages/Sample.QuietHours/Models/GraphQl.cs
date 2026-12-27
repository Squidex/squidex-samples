using Newtonsoft.Json;

namespace Sample.QuietHours.Models;

public sealed record GraphResult<T>(T[]? Items);

public sealed record GraphContent<T>(string Id, string? EditToken, T FlatData);

public sealed record GraphAsset(string Id);

public sealed record GraphAuthor(string? Name, string? Role);

public sealed record GraphPage(string Title, string? Description, GraphSection[]? Sections);

public sealed record GraphPost(
    string Title,
    string Summary,
    string Category,
    DateTimeOffset Published,
    GraphAsset[]? Cover,
    GraphContent<GraphAuthor>[]? Author,
    GraphSection[]? Body
);

public sealed record GraphPostCard(
    string Title,
    string Slug,
    string Summary,
    string Category,
    DateTimeOffset Published,
    GraphAsset[]? Cover
);

public sealed record GraphDestination(
    string? EditToken,
    GraphDestinationData FlatData,
    GraphContent<GraphHotel>[]? ReferencingHotelsContents,
    GraphContent<GraphPostCard>[]? ReferencingPostsContents,
    GraphDestination[]? ReferencingDestinationsContents
);

public sealed record GraphDestinationData(
    string Name,
    string Slug,
    string? Summary,
    GraphAsset[]? Photo,
    GraphContent<GraphDestinationData>[]? Parent
);

public sealed record GraphHotel(string Name, string Slug, string Place, string Summary, decimal PriceFrom, GraphAsset[]? Photos);

public sealed record GraphText(string? Text, GraphContent<GraphHotel>[]? Contents);

// Contains the fields of all components. The type name defines which of them are used.
public sealed record GraphSection(
    [property: JsonProperty("__typename")] string TypeName,
    string? Title,
    string? Caption,
    string? Intro,
    string? LinkText,
    string? LinkUrl,
    string? Quote,
    string? Source,
    int? Count,
    GraphAsset[]? Image,
    GraphAsset[]? Images,
    GraphContent<GraphHotel>[]? Hotels,
    GraphText? Content,
    PhotoData? Photo
);
