using Microsoft.AspNetCore.Razor.TagHelpers;
using Microsoft.Extensions.Options;
using Squidex.ClientLibrary.ServiceExtensions;

namespace Sample.Profile.TagHelpers;

[HtmlTargetElement("photo", TagStructure = TagStructure.WithoutEndTag)]
public sealed class PhotoTagHelper(IOptions<SquidexServiceOptions> options) : TagHelper
{
    public string[]? Ids { get; set; }

    public string? Class { get; set; }

    public int Height { get; set; }

    public string Mode { get; set; } = "Crop";

    public int Width { get; set; }

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.TagName = "img";
        output.Attributes.SetAttribute("class", $"object-cover {Class}");
        output.Attributes.SetAttribute("height", Height);
        output.Attributes.SetAttribute("width", Width);

        var id = Ids?.FirstOrDefault();
        if (id == null)
        {
            output.Attributes.SetAttribute("src", "/images/placeholder.jpg");
            return;
        }

        output.Attributes.SetAttribute("src", BuildUrl(id, 1));
        output.Attributes.SetAttribute("srcset", $"{BuildUrl(id, 1)}, {BuildUrl(id, 2)} 2x");
    }

    private string BuildUrl(string id, int scale)
    {
        var app = options.Value;

        return $"{app.Url.TrimEnd('/')}/api/assets/{app.AppName}/{id}?width={Width * scale}&height={Height * scale}&mode={Mode}&auto=true";
    }
}
