using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages;

[OutputCache(PolicyName = "Website", Tags = ["hotels", "offers", "pages", "posts", "settings"])]
public sealed class ContentModel(GraphQlService graphQl) : PageModel
{
    public PageDetails Details { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string? slug)
    {
        // The start page has its own address.
        if (slug == "home")
        {
            return Redirect($"/{RouteData.Values["locale"]}");
        }

        var details = await graphQl.GetPageAsync(slug ?? "home", HttpContext.RequestAborted);
        if (details == null)
        {
            return NotFound();
        }

        Details = details;
        return Page();
    }
}
