using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Controllers;

[Route("/{locale}/hotels")]
public sealed class HotelsController(BookingService bookingService, ContentService contentService, Website website) : Controller
{
    [HttpGet]
    [OutputCache(PolicyName = "Website", Tags = ["hotels", "pages"])]
    public async Task<IActionResult> Index(string? amenity, string? maxPrice)
    {
        // Ignore unknown values, because they come from the address.
        var amenityKey = website.Texts.Contains($"amenities.{amenity}") ? amenity : null;
        var price = HotelsModel.Prices.Cast<int?>().FirstOrDefault(x => x.ToString() == maxPrice);

        var hotels = await contentService.GetHotelsAsync(amenityKey, price, HttpContext.RequestAborted);

        return View(new HotelsModel(amenityKey, price, hotels));
    }

    [HttpGet("{slug}")]
    [OutputCache(PolicyName = "Website", Tags = ["hotels", "pages"])]
    public async Task<IActionResult> Details(string slug, bool sent)
    {
        return await ShowAsync(slug, new BookingForm(new Booking(), [], sent));
    }

    [HttpPost("{slug}")]
    public async Task<IActionResult> Details(string slug, [FromForm] Booking booking)
    {
        var errors = booking.Validate();
        if (errors.Count > 0)
        {
            return await ShowAsync(slug, new BookingForm(booking, errors));
        }

        var hotel = await contentService.GetHotelAsync(slug, HttpContext.RequestAborted);
        if (hotel == null)
        {
            return NotFound();
        }

        var isSent = await bookingService.RequestAsync(hotel.Id, booking, HttpContext.RequestAborted);
        if (!isSent)
        {
            return await ShowAsync(slug, new BookingForm(booking, [], HasFailed: true));
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return Redirect($"{Request.Path.ToUriComponent()}?sent=true#booking");
    }

    private async Task<IActionResult> ShowAsync(string slug, BookingForm form)
    {
        var hotel = await contentService.GetHotelAsync(slug, HttpContext.RequestAborted);

        return hotel != null ? View("Details", new HotelModel(hotel, form)) : NotFound();
    }
}
