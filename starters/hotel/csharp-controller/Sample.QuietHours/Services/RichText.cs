using System.Text.RegularExpressions;
using AngleSharp.Dom;
using AngleSharp.Html.Parser;
using Ganss.Xss;
using Sample.QuietHours.Models;

namespace Sample.QuietHours.Services;

public sealed partial class RichText(Website website)
{
    private static readonly HtmlSanitizer Sanitizer = CreateSanitizer();

    // Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card.
    public List<TextPart> GetParts(string html, List<HotelCard> hotels)
    {
        var body = new HtmlParser().ParseDocument(html).Body!;

        ReplaceLinks(body, hotels);

        var parts = new List<TextPart>();
        var text = body.Owner!.CreateElement("div");

        void AddText()
        {
            var clean = Sanitizer.Sanitize(text.InnerHtml);

            if (!string.IsNullOrWhiteSpace(clean))
            {
                parts.Add(new TextPart(clean, null));
            }

            text = body.Owner!.CreateElement("div");
        }

        foreach (var node in body.ChildNodes.ToList())
        {
            var hotel = FindSingleHotel(node, hotels);

            if (hotel != null)
            {
                AddText();
                parts.Add(new TextPart(null, hotel));
            }
            else
            {
                text.AppendChild(node);
            }
        }

        AddText();

        return parts;
    }

    private void ReplaceLinks(IElement body, List<HotelCard> hotels)
    {
        foreach (var link in body.QuerySelectorAll("a").ToList())
        {
            var match = ContentLink().Match(link.GetAttribute("href") ?? string.Empty);
            if (!match.Success)
            {
                continue;
            }

            var hotel = hotels.Find(x => x.Id == match.Groups["id"].Value);

            if (hotel != null)
            {
                link.SetAttribute("href", GetUrl(hotel));
            }
            else
            {
                // Keep only the text if the hotel is not published.
                link.Replace(link.ChildNodes.ToArray());
            }
        }
    }

    private HotelCard? FindSingleHotel(INode node, List<HotelCard> hotels)
    {
        if (node is not IElement { LocalName: "p", Children: [{ LocalName: "a" } link] } paragraph)
        {
            return null;
        }

        if (paragraph.TextContent.Trim() != link.TextContent.Trim())
        {
            return null;
        }

        return hotels.Find(x => GetUrl(x) == link.GetAttribute("href"));
    }

    private string GetUrl(HotelCard hotel)
    {
        return $"/{website.Locale}/hotels/{hotel.Slug}";
    }

    private static HtmlSanitizer CreateSanitizer()
    {
        var sanitizer = new HtmlSanitizer();

        sanitizer.AllowedAttributes.Remove("style");
        sanitizer.AllowedSchemes.Add("mailto");
        sanitizer.AllowedTags.ExceptWith(["button", "form", "input", "select", "textarea"]);

        return sanitizer;
    }

    // Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
    [GeneratedRegex(@"(?:^contents?:|/api/content/[^/]+/[^/]+/)(?<id>[\w-]+)/?$")]
    private static partial Regex ContentLink();
}
