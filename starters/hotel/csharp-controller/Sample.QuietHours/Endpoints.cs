using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using System.Xml.Linq;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.Extensions.Options;
using Sample.QuietHours.Services;

namespace Sample.QuietHours;

// Everything that does not return a page.
public static class Endpoints
{
    public static void MapWebsite(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/preview", StartPreview);
        app.MapGet("/api/preview/exit", ExitPreview);
        app.MapGet("/api/preview/live", GetChanges);
        app.MapPost("/api/revalidate", RevalidateAsync);
        app.MapGet("/editor/squidex.js", (Website website) => Results.Redirect($"{website.SquidexUrl}/scripts/editor-sdk.js"));
        app.MapGet("/sitemap.xml", GetSitemapAsync).WithMetadata(Cache("destinations", "hotels", "pages", "posts", "rooms"));
        app.MapGet("/{locale}/journal/rss.xml", GetFeedAsync).WithMetadata(Cache("posts"));
    }

    // Squidex opens this address when an editor clicks the preview button.
    private static IResult StartPreview(
        string? secret,
        string? path,
        HttpContext context,
        Preview preview,
        IOptions<WebsiteOptions> options
    )
    {
        if (!IsEqual(secret, options.Value.PreviewSecret))
        {
            return Results.Text("The preview secret is wrong.", statusCode: StatusCodes.Status401Unauthorized);
        }

        preview.Enable(context);

        return Results.Redirect(ToLocalPath(path));
    }

    private static IResult ExitPreview(string? path, HttpContext context, Preview preview)
    {
        preview.Disable(context);

        return Results.Redirect(ToLocalPath(path));
    }

    private static IResult GetChanges(HttpContext context, Preview preview, ChangesService changes, CancellationToken ct)
    {
        if (!preview.IsEnabled(context))
        {
            return Results.Text("Only available in the preview.", statusCode: StatusCodes.Status401Unauthorized);
        }

        return Results.ServerSentEvents(changes.SubscribeAsync(ct));
    }

    // Called by the rule "Update website" in Squidex when a content has been changed.
    private static async Task<IResult> RevalidateAsync(
        HttpRequest request,
        IOutputCacheStore cache,
        IOptions<WebsiteOptions> options,
        CancellationToken ct
    )
    {
        using var reader = new StreamReader(request.Body, Encoding.UTF8);

        var body = await reader.ReadToEndAsync(ct);
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(body + options.Value.RevalidateSecret));

        if (!IsEqual(request.Headers["X-Signature"], Convert.ToBase64String(hash)))
        {
            return Results.Text("The signature is wrong.", statusCode: StatusCodes.Status401Unauthorized);
        }

        var schema = JsonNode.Parse(body)?["schema"]?.GetValue<string>() ?? string.Empty;

        await cache.EvictByTagAsync(schema, ct);

        return Results.Ok(new { revalidated = schema });
    }

    private static async Task<IResult> GetFeedAsync(string locale, ContentService contentService, Website website, CancellationToken ct)
    {
        var posts = await contentService.GetPostsAsync(ct, take: 20);

        var items = posts.Items.Select(post => new XElement(
            "item",
            new XElement("title", post.Title),
            new XElement("link", website.GetUrl($"/journal/{post.Slug}")),
            new XElement("guid", website.GetUrl($"/journal/{post.Slug}")),
            new XElement("pubDate", post.Published.ToString("R", CultureInfo.InvariantCulture)),
            new XElement("description", post.Summary)
        ));

        var channel = new XElement(
            "channel",
            new XElement("title", $"Quiet Hours – {website.Texts["journal.title"]}"),
            new XElement("link", website.GetUrl("/journal")),
            new XElement("description", website.Texts["journal.intro"]),
            new XElement("language", website.Locale),
            items
        );

        return Xml(new XElement("rss", new XAttribute("version", "2.0"), channel), "application/rss+xml");
    }

    private static async Task<IResult> GetSitemapAsync(
        ContentService contentService,
        HotelService hotelService,
        Website website,
        CancellationToken ct
    )
    {
        var destinations = await contentService.GetDestinationsAsync(ct);
        var hotels = await contentService.GetHotelsAsync(null, null, ct);
        var pages = await contentService.GetPagesAsync(ct);
        var posts = await contentService.GetPostsAsync(ct, take: 200);
        var rooms = await hotelService.GetRoomsAsync(ct);

        // The slugs are the same for all languages.
        string[] paths =
        [
            "/destinations",
            "/hotels",
            "/journal",
            .. pages.Select(x => x.Slug == "home" ? string.Empty : $"/{x.Slug}"),
            .. destinations.Select(x => $"/destinations/{x.Data.Slug}"),
            .. hotels.Select(x => $"/hotels/{x.Slug}"),
            .. hotels.SelectMany(hotel =>
                rooms.Where(x => x.Data.Hotel?.Contains(hotel.Id) == true).Select(x => $"/hotels/{hotel.Slug}/rooms/{x.Data.Slug}")
            ),
            .. posts.Items.Select(x => $"/journal/{x.Slug}"),
        ];

        XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";

        var urls = paths.SelectMany(path => Texts.Locales.Select(locale => website.GetUrl(path, locale)));

        return Xml(new XElement(ns + "urlset", urls.Select(x => new XElement(ns + "url", new XElement(ns + "loc", x)))), "application/xml");
    }

    private static IResult Xml(XElement root, string contentType)
    {
        return Results.Text($"<?xml version=\"1.0\" encoding=\"utf-8\"?>\n{root}", contentType, Encoding.UTF8);
    }

    private static OutputCacheAttribute Cache(params string[] tags)
    {
        return new OutputCacheAttribute { PolicyName = "Website", Tags = tags };
    }

    private static bool IsEqual(string? actual, string expected)
    {
        return CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(actual ?? string.Empty), Encoding.UTF8.GetBytes(expected));
    }

    // Only redirect to our own pages. The URL class also handles variants such as "//host" and "/\host".
    private static string ToLocalPath(string? path)
    {
        var baseUrl = new Uri("http://local");

        if (!Uri.TryCreate(baseUrl, path, out var url) || url.GetLeftPart(UriPartial.Authority) != "http://local")
        {
            return "/";
        }

        // Paths like "/.//host" are normalized to "//host", which is another website.
        return url.PathAndQuery.StartsWith("//", StringComparison.Ordinal) ? "/" : url.PathAndQuery;
    }
}
