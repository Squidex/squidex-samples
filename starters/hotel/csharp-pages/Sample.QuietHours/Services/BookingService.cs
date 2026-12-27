using Sample.QuietHours.Models;
using Squidex.ClientLibrary;

namespace Sample.QuietHours.Services;

public sealed class BookingService(ISquidexClient client, Website website, ILogger<BookingService> log)
{
    public async Task<bool> RequestAsync(string hotelId, string? roomId, Booking booking, CancellationToken ct)
    {
        // Pretend that everything is fine, so that bots do not try again.
        if (!string.IsNullOrEmpty(booking.Website))
        {
            return true;
        }

        var message = booking.Message ?? string.Empty;

        var data = new DynamicData
        {
            ["name"] = Invariant(booking.Name!.Trim()),
            ["email"] = Invariant(booking.Email!.Trim()),
            ["hotel"] = Invariant(new[] { hotelId }),
            ["room"] = Invariant(roomId != null ? new[] { roomId } : []),
            ["arrival"] = Invariant($"{booking.Arrival}T00:00:00Z"),
            ["departure"] = Invariant($"{booking.Departure}T00:00:00Z"),
            ["guests"] = Invariant(int.Parse(booking.Guests!)),
            ["message"] = Invariant(message.Length > 2000 ? message[..2000] : message),
            // The rule in Squidex answers in this language.
            ["language"] = Invariant(website.Locale),
        };

        try
        {
            await client.DynamicContents("booking-requests").CreateAsync(data, ct: ct);
            return true;
        }
        catch (Exception ex) when (ex is SquidexException or HttpRequestException)
        {
            log.LogError(ex, "Failed to create the booking request.");
            return false;
        }
    }

    private static Newtonsoft.Json.Linq.JObject Invariant(object value)
    {
        return Newtonsoft.Json.Linq.JObject.FromObject(new { iv = value });
    }
}
