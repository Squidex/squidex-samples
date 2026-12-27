using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Hotels;

[IgnoreAntiforgeryToken]
[OutputCache(PolicyName = "Website", Tags = ["amenities", "destinations", "hotels", "offers", "pages", "reviews", "rooms", "settings"])]
public sealed class HotelModel(
    BookingService bookingService,
    ContentService contentService,
    HotelService hotelService,
    ReviewService reviewService
) : PageModel
{
    public HotelDetails Details { get; private set; } = null!;

    public BookingForm Booking { get; private set; } = null!;

    public ReviewForm Review { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string slug, bool sent, bool reviewed)
    {
        return await ShowAsync(slug, BookingForm.Empty(sent), ReviewForm.Empty(reviewed));
    }

    public async Task<IActionResult> OnPostAsync(string slug, [FromForm] Booking booking)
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

    public async Task<IActionResult> OnPostReviewAsync(string slug, [FromForm] NewReview review)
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
        if (details == null)
        {
            return NotFound();
        }

        Details = details;
        Booking = booking;
        Review = review;
        return Page();
    }
}
