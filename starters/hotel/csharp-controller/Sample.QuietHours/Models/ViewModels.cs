namespace Sample.QuietHours.Models;

public sealed record HotelsModel(string? Amenity, int? MaxPrice, List<HotelCard> Hotels)
{
    public static readonly int[] Prices = [175, 200, 250];
}

public sealed record HotelModel(Hotel Hotel, BookingForm Form);

public sealed record JournalModel(string? Category, string? Search, int PageNumber, bool HasOlder, List<PostCard> Posts);
