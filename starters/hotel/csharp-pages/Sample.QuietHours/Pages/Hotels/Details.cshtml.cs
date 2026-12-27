using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Hotels;

[IgnoreAntiforgeryToken]
[OutputCache(PolicyName = "Website", Tags = ["hotels", "pages"])]
public sealed class HotelModel(BookingService bookingService, ContentService contentService) : PageModel
{
    public Hotel Hotel { get; private set; } = null!;

    public BookingForm Form { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string slug, bool sent)
    {
        return await ShowAsync(slug, new BookingForm(new Booking(), [], sent));
    }

    public async Task<IActionResult> OnPostAsync(string slug, [FromForm] Booking booking)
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
        if (hotel == null)
        {
            return NotFound();
        }

        Hotel = hotel;
        Form = form;
        return Page();
    }
}
