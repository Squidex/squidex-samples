using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Controllers;

public sealed class ContentController(GraphQlService graphQl) : Controller
{
    [HttpGet("/{locale}/{slug?}")]
    [OutputCache(PolicyName = "Website", Tags = ["hotels", "offers", "pages", "posts", "settings"])]
    public async Task<IActionResult> Index(string locale, string? slug)
    {
        // The start page has its own address.
        if (slug == "home")
        {
            return Redirect($"/{locale}");
        }

        var page = await graphQl.GetPageAsync(slug ?? "home", HttpContext.RequestAborted);

        return page != null ? View(page) : NotFound();
    }
}
