using Microsoft.AspNetCore.Razor.TagHelpers;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.TagHelpers;

[HtmlTargetElement("photo", TagStructure = TagStructure.WithoutEndTag)]
public sealed class PhotoTagHelper(Website website) : TagHelper
{
    public string? Id { get; set; }

    public string? Class { get; set; }

    public bool Eager { get; set; }

    public override void Process(TagHelperContext context, TagHelperOutput output)
    {
        output.TagMode = TagMode.StartTagAndEndTag;

        if (string.IsNullOrEmpty(Id))
        {
            output.TagName = "div";
            output.Attributes.Clear();
            output.Attributes.SetAttribute("class", $"bg-base-200 {Class}");
            return;
        }

        var urls = new[] { 400, 800, 1600 }.Select(x => $"{website.GetImageUrl(Id, $"width={x}&mode=Max")} {x}w");

        output.TagName = "img";
        output.TagMode = TagMode.SelfClosing;
        output.Attributes.SetAttribute("srcset", string.Join(", ", urls));
        output.Attributes.SetAttribute("src", website.GetImageUrl(Id, "width=800&mode=Max"));
        output.Attributes.SetAttribute("loading", Eager ? "eager" : "lazy");
        output.Attributes.SetAttribute("class", $"w-full object-cover {Class}");
    }
}
