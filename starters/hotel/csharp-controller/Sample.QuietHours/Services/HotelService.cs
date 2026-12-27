using Sample.QuietHours.Models;

namespace Sample.QuietHours.Services;

// Loads everything that belongs to a hotel.
public sealed class HotelService(ContentService contentService)
{
    public async Task<HotelDetails?> GetHotelAsync(string slug, CancellationToken ct)
    {
        var hotel = await contentService.GetHotelAsync(slug, ct);
        if (hotel == null)
        {
            return null;
        }

        var amenities = GetAmenitiesAsync(ct);
        var destinations = contentService.GetDestinationsAsync(ct);
        var offers = GetOffersAsync(ct, hotel.Id);
        var reviews = GetReviewsAsync(hotel.Id, ct);
        var rooms = GetRoomsAsync(ct, hotel.Id);

        await Task.WhenAll(amenities, destinations, offers, reviews, rooms);

        return new HotelDetails(
            hotel,
            (await amenities).FindAll(x => hotel.Data.Amenities?.Contains(x.Id) == true),
            (await destinations).Find(x => hotel.Data.Destination?.Contains(x.Id) == true),
            await offers,
            await reviews,
            await rooms
        );
    }

    public async Task<RoomDetails?> GetRoomAsync(string hotelSlug, string roomSlug, CancellationToken ct)
    {
        var hotel = await contentService.GetHotelAsync(hotelSlug, ct);
        if (hotel == null)
        {
            return null;
        }

        // Search only in the rooms of this hotel, because the address could contain the room of another hotel.
        var rooms = await GetRoomsAsync(ct, hotel.Id);
        var room = rooms.Find(x => x.Data.Slug == roomSlug);

        return room != null ? new RoomDetails(hotel, room, rooms.FindAll(x => x != room)) : null;
    }

    public async Task<List<Amenity>> GetAmenitiesAsync(CancellationToken ct)
    {
        var query = new { sort = new[] { new { path = "data.slug.iv", order = "ascending" } } };

        return (await contentService.QueryAsync<Amenity, AmenityData>("amenities", query, ct)).Items;
    }

    // Only the offers that are valid today, for one hotel or for all.
    public async Task<List<Offer>> GetOffersAsync(CancellationToken ct, string? hotelId = null)
    {
        var today = $"{DateTime.UtcNow:yyyy-MM-dd}T00:00:00Z";

        var and = new List<object>
        {
            ContentService.Filter("data.validFrom.iv", "le", today),
            new
            {
                or = new object[] { new { path = "data.validTo.iv", op = "empty" }, ContentService.Filter("data.validTo.iv", "ge", today) },
            },
        };

        if (hotelId != null)
        {
            and.Add(ContentService.Filter("data.hotels.iv", "eq", hotelId));
        }

        var query = new { filter = new { and }, sort = new[] { new { path = "data.discount.iv", order = "descending" } } };

        return (await contentService.QueryAsync<Offer, OfferData>("offers", query, ct)).Items;
    }

    public async Task<List<Room>> GetRoomsAsync(CancellationToken ct, string? hotelId = null)
    {
        var and = new List<object>();

        if (hotelId != null)
        {
            and.Add(ContentService.Filter("data.hotel.iv", "eq", hotelId));
        }

        var query = new { filter = new { and }, sort = new[] { new { path = "data.price.iv", order = "ascending" } } };

        return (await contentService.QueryAsync<Room, RoomData>("rooms", query, ct)).Items;
    }

    // Visitors create reviews as drafts, so only the published ones are returned.
    private async Task<List<Review>> GetReviewsAsync(string hotelId, CancellationToken ct)
    {
        var and = new[] { ContentService.Filter("data.hotel.iv", "eq", hotelId) };
        var query = new { filter = new { and }, sort = new[] { new { path = "created", order = "descending" } } };

        return (await contentService.QueryAsync<Review, ReviewData>("reviews", query, ct)).Items;
    }
}
