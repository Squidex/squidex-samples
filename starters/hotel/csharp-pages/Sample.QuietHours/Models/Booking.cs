using System.Globalization;
using System.Net.Mail;

namespace Sample.QuietHours.Models;

public sealed class Booking
{
    public string? Name { get; set; }

    public string? Email { get; set; }

    public string? Arrival { get; set; }

    public string? Departure { get; set; }

    public string? Guests { get; set; } = "2";

    public string? Message { get; set; }

    // People do not see this field, so only bots fill it.
    public string? Website { get; set; }

    public HashSet<string> Validate()
    {
        var errors = new HashSet<string>();

        if (string.IsNullOrWhiteSpace(Name) || Name.Length > 100)
        {
            errors.Add("name");
        }

        if (!MailAddress.TryCreate(Email, out var address) || address.Address != Email?.Trim() || !address.Host.Contains('.'))
        {
            errors.Add("email");
        }

        var hasArrival = TryParseDate(Arrival, out var arrival);
        if (!hasArrival || arrival < DateOnly.FromDateTime(DateTime.UtcNow))
        {
            errors.Add("arrival");
        }

        if (!TryParseDate(Departure, out var departure) || (hasArrival && departure <= arrival))
        {
            errors.Add("departure");
        }

        if (!int.TryParse(Guests, NumberStyles.None, CultureInfo.InvariantCulture, out var guests) || guests is < 1 or > 8)
        {
            errors.Add("guests");
        }

        return errors;
    }

    private static bool TryParseDate(string? value, out DateOnly date)
    {
        return DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date);
    }
}

public sealed record BookingForm(Booking Booking, HashSet<string> Errors, bool IsSent = false, bool HasFailed = false)
{
    public static BookingForm Empty(bool isSent = false)
    {
        return new BookingForm(new Booking(), [], isSent);
    }
}
