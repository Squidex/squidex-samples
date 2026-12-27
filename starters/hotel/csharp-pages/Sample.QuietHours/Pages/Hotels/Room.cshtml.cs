using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Hotels;

[IgnoreAntiforgeryToken]
[OutputCache(PolicyName = "Website", Tags = ["hotels", "pages", "rooms", "settings"])]
public sealed class RoomModel(BookingService bookingService, ContentService contentService, HotelService hotelService, Website website)
    : PageModel
{
    public RoomDetails Details { get; private set; } = null!;

    public BookingForm Booking { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string slug, string room, bool sent)
    {
        return await ShowAsync(slug, room, BookingForm.Empty(sent));
    }

    public async Task<IActionResult> OnPostAsync(string slug, string room, [FromForm] Booking booking)
    {
        var errors = booking.Validate();
        if (errors.Count > 0)
        {
            return await ShowAsync(slug, room, new BookingForm(booking, errors));
        }

        var details = await hotelService.GetRoomAsync(slug, room, HttpContext.RequestAborted);
        if (details == null)
        {
            return NotFound();
        }

        var isSent = await bookingService.RequestAsync(details.Hotel.Id, details.Room.Id, booking, HttpContext.RequestAborted);
        if (!isSent)
        {
            return await ShowAsync(slug, room, new BookingForm(booking, [], HasFailed: true));
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return Redirect($"{Request.Path.ToUriComponent()}?sent=true#booking");
    }

    private async Task<IActionResult> ShowAsync(string slug, string room, BookingForm booking)
    {
        var details = await hotelService.GetRoomAsync(slug, room, HttpContext.RequestAborted);
        if (details == null)
        {
            // The preview button in Squidex only knows the ID of the hotel.
            var hotels = await contentService.GetHotelsAsync([slug], HttpContext.RequestAborted);

            return hotels.Count > 0
                ? Redirect($"/{website.Locale}/hotels/{hotels[0].Slug}/rooms/{Uri.EscapeDataString(room)}")
                : NotFound();
        }

        Details = details;
        Booking = booking;
        return Page();
    }
}
