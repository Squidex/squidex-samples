namespace Sample.QuietHours.Models;

public sealed record HotelCard(
    string Id,
    string? EditToken,
    string Name,
    string Slug,
    string Place,
    string Summary,
    string? Photo,
    decimal PriceFrom
);

public sealed record PostCard(
    string Id,
    string? EditToken,
    string Title,
    string Slug,
    string Summary,
    string Category,
    string? Cover,
    DateTimeOffset Published
);

public sealed record PostDetails(PostCard Post, GraphAuthor? Author, List<Section> Body, List<PostCard> Related);

public sealed record PageDetails(string? EditToken, string Title, string? Description, List<Section> Sections);

public sealed record MenuItem(string Title, string Slug);

public abstract record Section;

public sealed record GallerySection(List<string> Images, string? Caption) : Section;

public sealed record HeroSection(string Title, string? Text, string? Image, string? LinkText, string? LinkUrl) : Section
{
    // The first section of a page contains the title of the page.
    public bool IsFirst { get; init; }
}

public sealed record HotelListSection(string? Title, List<HotelCard> Hotels) : Section;

public sealed record LatestPostsSection(string? Title, List<PostCard> Posts) : Section;

public sealed record PhotoNotesSection(string? Title, string? Image, PhotoNote[] Notes, List<HotelCard> Hotels) : Section;

public sealed record QuoteSection(string Text, string? Source) : Section;

public sealed record TextSection(string Html, List<HotelCard> Hotels) : Section;

public sealed record TextPart(string? Html, HotelCard? Hotel);
