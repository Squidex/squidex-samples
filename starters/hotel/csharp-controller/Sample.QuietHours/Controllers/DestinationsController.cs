using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Controllers;

[Route("/{locale}/destinations")]
public sealed class DestinationsController(ContentService contentService, DestinationService destinationService) : Controller
{
    [HttpGet]
    [OutputCache(PolicyName = "Website", Tags = ["destinations", "pages", "settings"])]
    public async Task<IActionResult> Index()
    {
        return View(await contentService.GetDestinationsAsync(HttpContext.RequestAborted));
    }

    [HttpGet("{slug}")]
    [OutputCache(PolicyName = "Website", Tags = ["destinations", "hotels", "pages", "posts", "settings"])]
    public async Task<IActionResult> Details(string slug)
    {
        var destination = await destinationService.GetDestinationAsync(slug, HttpContext.RequestAborted);

        return destination != null ? View(destination) : NotFound();
    }
}
