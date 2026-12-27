using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Destinations;

[OutputCache(PolicyName = "Website", Tags = ["destinations", "hotels", "pages", "posts", "settings"])]
public sealed class DestinationModel(DestinationService destinationService) : PageModel
{
    public DestinationDetails Details { get; private set; } = null!;

    public async Task<IActionResult> OnGetAsync(string slug)
    {
        var details = await destinationService.GetDestinationAsync(slug, HttpContext.RequestAborted);
        if (details == null)
        {
            return NotFound();
        }

        Details = details;
        return Page();
    }
}
