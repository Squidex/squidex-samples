using Newtonsoft.Json.Linq;
using Sample.QuietHours.Models;
using Squidex.ClientLibrary;

namespace Sample.QuietHours.Services;

public sealed class ReviewService(ISquidexClient client, ILogger<ReviewService> log)
{
    public async Task<bool> SendAsync(string hotelId, NewReview review, CancellationToken ct)
    {
        // Pretend that everything is fine, so that bots do not try again.
        if (!string.IsNullOrEmpty(review.Website))
        {
            return true;
        }

        var data = new DynamicData
        {
            ["name"] = Invariant(review.Name!.Trim()),
            ["hotel"] = Invariant(new[] { hotelId }),
            ["rating"] = Invariant(int.Parse(review.Rating!)),
            ["text"] = Invariant(review.Text!.Trim()),
        };

        try
        {
            // The review is a draft until an editor publishes it.
            await client.DynamicContents("reviews").CreateAsync(data, ct: ct);
            return true;
        }
        catch (Exception ex) when (ex is SquidexException or HttpRequestException)
        {
            log.LogError(ex, "Failed to create the review.");
            return false;
        }
    }

    private static JObject Invariant(object value)
    {
        return JObject.FromObject(new { iv = value });
    }
}
