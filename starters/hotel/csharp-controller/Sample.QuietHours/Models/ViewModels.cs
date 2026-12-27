namespace Sample.QuietHours.Models;

public sealed record HotelsModel(List<Amenity> Amenities, string? Amenity, int? MaxPrice, List<HotelCard> Hotels)
{
    public static readonly int[] Prices = [175, 200, 250];
}

public sealed record HotelModel(HotelDetails Details, BookingForm Booking, ReviewForm Review);

public sealed record RoomModel(RoomDetails Details, BookingForm Booking);

public sealed record JournalModel(string? Category, string? Search, int PageNumber, bool HasOlder, List<PostCard> Posts);
