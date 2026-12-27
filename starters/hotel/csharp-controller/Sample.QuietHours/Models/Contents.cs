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

    public string[]? Amenities { get; set; }

    public Location? Location { get; set; }

    public Room[]? Rooms { get; set; }
}

public sealed record Location(double Latitude, double Longitude);

public sealed record Room(string NameEn, string? NameDe, decimal? Size, int Guests, decimal Price);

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
