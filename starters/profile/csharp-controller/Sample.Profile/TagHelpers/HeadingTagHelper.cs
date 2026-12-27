using Microsoft.AspNetCore.Razor.TagHelpers;

namespace Sample.Profile.TagHelpers;

[HtmlTargetElement("heading")]
public sealed class HeadingTagHelper : TagHelper
{
    public string Title { get; set; } = string.Empty;

    public string? Class { get; set; }

    public override async Task ProcessAsync(TagHelperContext context, TagHelperOutput output)
    {
        output.TagName = "div";
        output.TagMode = TagMode.StartTagAndEndTag;
        output.Attributes.SetAttribute(
            "class",
            $"relative pt-[100px] text-center before:absolute before:top-0 before:left-1/2 before:h-[71px] before:w-0.5 before:-translate-x-1/2 before:origin-top before:bg-accent before:scroll-line {Class}"
        );

        output.PreContent.AppendHtml("<h2 class=\"scroll-rise font-display text-[31px]/9 uppercase\">").Append(Title).AppendHtml("</h2>");

        var link = await output.GetChildContentAsync();
        if (link.IsEmptyOrWhiteSpace)
        {
            return;
        }

        output.PreContent.AppendHtml(
            "<div class=\"mt-5 flex items-center justify-center font-title text-[15px]/8 text-accent md:absolute md:right-0 md:bottom-0.5 md:mt-0\">"
        );
        output.PostContent.AppendHtml("</div>");
    }
}
