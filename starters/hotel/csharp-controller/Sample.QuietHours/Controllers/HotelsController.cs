using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Controllers;

[Route("/{locale}/hotels")]
public sealed class HotelsController(
    BookingService bookingService,
    ContentService contentService,
    HotelService hotelService,
    ReviewService reviewService
) : Controller
{
    [HttpGet]
    [OutputCache(PolicyName = "Website", Tags = ["amenities", "hotels", "pages", "settings"])]
    public async Task<IActionResult> Index(string? amenity, string? maxPrice)
    {
        var amenities = await hotelService.GetAmenitiesAsync(HttpContext.RequestAborted);

        // The address contains the slug, but hotels reference the ID of the amenity.
        var amenityFound = amenities.Find(x => x.Data.Slug == amenity);
        var price = HotelsModel.Prices.Cast<int?>().FirstOrDefault(x => x.ToString() == maxPrice);

        var hotels = await contentService.GetHotelsAsync(amenityFound?.Id, price, HttpContext.RequestAborted);

        return View(new HotelsModel(amenities, amenityFound?.Data.Slug, price, hotels));
    }

    [HttpGet("{slug}")]
    [OutputCache(PolicyName = "Website", Tags = ["amenities", "destinations", "hotels", "offers", "pages", "reviews", "rooms", "settings"])]
    public async Task<IActionResult> Details(string slug, bool sent, bool reviewed)
    {
        return await ShowAsync(slug, BookingForm.Empty(sent), ReviewForm.Empty(reviewed));
    }

    // Both forms are sent to the address of the page.
    [HttpPost("{slug}")]
    public Task<IActionResult> Details(string slug, [FromQuery] string? form, [FromForm] Booking booking, [FromForm] NewReview review)
    {
        return form == "review" ? SendReviewAsync(slug, review) : RequestBookingAsync(slug, booking);
    }

    private async Task<IActionResult> RequestBookingAsync(string slug, Booking booking)
    {
        var errors = booking.Validate();
        if (errors.Count > 0)
        {
            return await ShowAsync(slug, new BookingForm(booking, errors), ReviewForm.Empty());
        }

        var hotel = await contentService.GetHotelAsync(slug, HttpContext.RequestAborted);
        if (hotel == null)
        {
            return NotFound();
        }

        var isSent = await bookingService.RequestAsync(hotel.Id, null, booking, HttpContext.RequestAborted);
        if (!isSent)
        {
            return await ShowAsync(slug, new BookingForm(booking, [], HasFailed: true), ReviewForm.Empty());
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return Redirect($"{Request.Path.ToUriComponent()}?sent=true#booking");
    }

    private async Task<IActionResult> SendReviewAsync(string slug, NewReview review)
    {
        var errors = review.Validate();
        if (errors.Count > 0)
        {
            return await ShowAsync(slug, BookingForm.Empty(), new ReviewForm(review, errors));
        }

        var hotel = await contentService.GetHotelAsync(slug, HttpContext.RequestAborted);
        if (hotel == null)
        {
            return NotFound();
        }

        var isSent = await reviewService.SendAsync(hotel.Id, review, HttpContext.RequestAborted);
        if (!isSent)
        {
            return await ShowAsync(slug, BookingForm.Empty(), new ReviewForm(review, [], HasFailed: true));
        }

        return Redirect($"{Request.Path.ToUriComponent()}?reviewed=true#reviews");
    }

    private async Task<IActionResult> ShowAsync(string slug, BookingForm booking, ReviewForm review)
    {
        var details = await hotelService.GetHotelAsync(slug, HttpContext.RequestAborted);

        return details != null ? View("Details", new HotelModel(details, booking, review)) : NotFound();
    }
}
