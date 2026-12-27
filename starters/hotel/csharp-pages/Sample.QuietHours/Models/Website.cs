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

// Contains the content of the hotel page.
public sealed record HotelDetails(
    Hotel Hotel,
    List<Amenity> Amenities,
    Destination? Destination,
    List<Offer> Offers,
    List<Review> Reviews,
    List<Room> Rooms
);

public sealed record RoomDetails(Hotel Hotel, Room Room, List<Room> Others);

public sealed record DestinationDetails(
    string? EditToken,
    string Name,
    string? Summary,
    string? Photo,
    // From the continent down to the parent of this destination.
    List<DestinationLink> Path,
    List<DestinationLink> Children,
    List<HotelCard> Hotels,
    List<PostCard> Posts
);

public sealed record DestinationLink(string Name, string Slug);

public sealed record DestinationTree(string ParentId, List<Destination> Destinations);

public sealed record RoomTable(string HotelSlug, List<Room> Rooms);

public sealed record Stars(int Value, string? Label = null);

public sealed record ReviewList(List<Review> Reviews, ReviewForm Form);

public sealed record Breadcrumb(string Name, string Url);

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

// The hotels are only used in the list for all hotels.
public sealed record OfferListSection(string? Title, List<Offer> Offers, List<HotelCard> Hotels) : Section;

public sealed record PhotoNotesSection(string? Title, string? Image, PhotoNote[] Notes, List<HotelCard> Hotels) : Section;

public sealed record QuoteSection(string Text, string? Source) : Section;

public sealed record TextSection(string Html, List<HotelCard> Hotels) : Section;

public sealed record TextPart(string? Html, HotelCard? Hotel);
