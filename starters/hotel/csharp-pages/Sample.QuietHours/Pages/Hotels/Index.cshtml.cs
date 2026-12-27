using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Hotels;

[OutputCache(PolicyName = "Website", Tags = ["amenities", "hotels", "pages", "settings"])]
public sealed class HotelsModel(ContentService contentService, HotelService hotelService) : PageModel
{
    public static readonly int[] Prices = [175, 200, 250];

    public List<Amenity> Amenities { get; private set; } = [];

    public string? Amenity { get; private set; }

    public int? MaxPrice { get; private set; }

    public List<HotelCard> Hotels { get; private set; } = [];

    public async Task OnGetAsync(string? amenity, string? maxPrice)
    {
        Amenities = await hotelService.GetAmenitiesAsync(HttpContext.RequestAborted);

        // The address contains the slug, but hotels reference the ID of the amenity.
        var amenityFound = Amenities.Find(x => x.Data.Slug == amenity);

        // Ignore unknown values, because they come from the address.
        Amenity = amenityFound?.Data.Slug;
        MaxPrice = Prices.Cast<int?>().FirstOrDefault(x => x.ToString() == maxPrice);

        Hotels = await contentService.GetHotelsAsync(amenityFound?.Id, MaxPrice, HttpContext.RequestAborted);
    }
}
