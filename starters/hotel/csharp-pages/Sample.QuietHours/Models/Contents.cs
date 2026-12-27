using Squidex.ClientLibrary;

namespace Sample.QuietHours.Models;

public sealed class Hotel : Content<HotelData>;

public sealed class HotelData
{
    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string Place { get; set; } = string.Empty;

    public string Summary { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string[]? Photos { get; set; }

    public decimal PriceFrom { get; set; }

    // The IDs of the contents.
    public string[]? Amenities { get; set; }

    public string[]? Destination { get; set; }

    public Location? Location { get; set; }
}

public sealed record Location(double Latitude, double Longitude);

public sealed class Room : Content<RoomData>;

public sealed class RoomData
{
    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string[]? Hotel { get; set; }

    public string? Description { get; set; }

    public string[]? Photos { get; set; }

    public decimal? Size { get; set; }

    public int Guests { get; set; }

    public decimal Price { get; set; }
}

public sealed class Amenity : Content<AmenityData>;

public sealed class AmenityData
{
    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;
}

public sealed class Destination : Content<DestinationData>;

public sealed class DestinationData
{
    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string? Summary { get; set; }

    public string[]? Parent { get; set; }
}

public sealed class Offer : Content<OfferData>;

public sealed class OfferData
{
    public string Title { get; set; } = string.Empty;

    public string? Text { get; set; }

    public decimal Discount { get; set; }

    public DateTimeOffset? ValidTo { get; set; }

    public string[]? Hotels { get; set; }
}

public sealed class Review : Content<ReviewData>;

public sealed class ReviewData
{
    public string Name { get; set; } = string.Empty;

    public int Rating { get; set; }

    public string Text { get; set; } = string.Empty;
}

public sealed class Settings : Content<SettingsData>;

public sealed class SettingsData
{
    public string Name { get; set; } = string.Empty;

    public string[]? Logo { get; set; }

    public string? Footer { get; set; }

    public string? Email { get; set; }

    public string? Phone { get; set; }

    public string? Address { get; set; }

    public SettingsLink[]? Links { get; set; }
}

public sealed record SettingsLink(string Label, string Url);

public sealed class PostSummary : Content<PostSummaryData>;

public sealed class PostSummaryData
{
    public string Title { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string Summary { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string[]? Cover { get; set; }

    public DateTimeOffset Published { get; set; }
}

public sealed class PageSummary : Content<PageSummaryData>;

public sealed class PageSummaryData
{
    public string Title { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;
}

// The structure is defined by wwwroot/editor/photo-notes.html.
public sealed record PhotoData(string? Image, PhotoNote[]? Notes);

public sealed record PhotoNote(double X, double Y, string Title, string? Text, PhotoNoteHotel? Hotel);

public sealed record PhotoNoteHotel(string Id);
