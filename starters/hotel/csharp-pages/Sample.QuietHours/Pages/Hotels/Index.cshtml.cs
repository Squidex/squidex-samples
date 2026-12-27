using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Hotels;

[OutputCache(PolicyName = "Website", Tags = ["hotels", "pages"])]
public sealed class HotelsModel(ContentService contentService, Website website) : PageModel
{
    public static readonly int[] Prices = [175, 200, 250];

    public string? Amenity { get; private set; }

    public int? MaxPrice { get; private set; }

    public List<HotelCard> Hotels { get; private set; } = [];

    public async Task OnGetAsync(string? amenity, string? maxPrice)
    {
        // Ignore unknown values, because they come from the address.
        Amenity = website.Texts.Contains($"amenities.{amenity}") ? amenity : null;
        MaxPrice = Prices.Cast<int?>().FirstOrDefault(x => x.ToString() == maxPrice);

        Hotels = await contentService.GetHotelsAsync(Amenity, MaxPrice, HttpContext.RequestAborted);
    }
}
