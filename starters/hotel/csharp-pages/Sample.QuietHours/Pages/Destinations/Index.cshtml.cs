using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Destinations;

[OutputCache(PolicyName = "Website", Tags = ["destinations", "pages", "settings"])]
public sealed class DestinationsModel(ContentService contentService) : PageModel
{
    public List<Destination> Destinations { get; private set; } = [];

    public async Task OnGetAsync()
    {
        Destinations = await contentService.GetDestinationsAsync(HttpContext.RequestAborted);
    }
}
