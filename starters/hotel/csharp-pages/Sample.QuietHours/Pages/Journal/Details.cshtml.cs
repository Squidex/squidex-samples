using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Journal;

[OutputCache(PolicyName = "Website", Tags = ["authors", "hotels", "pages", "posts", "settings"])]
public sealed class PostModel(GraphQlService graphQl) : PageModel
{
    public PostDetails Details { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string slug)
    {
        var details = await graphQl.GetPostAsync(slug, HttpContext.RequestAborted);
        if (details == null)
        {
            return NotFound();
        }

        Details = details;
        return Page();
    }
}
