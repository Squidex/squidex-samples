using Microsoft.AspNetCore.Mvc;

namespace Sample.Profile.Controllers;

public sealed class HomeController(ProfileService profileService) : Controller
{
    public async Task<IActionResult> Index()
    {
        var profile = await profileService.GetProfileAsync(HttpContext.RequestAborted);

        return View(profile);
    }
}
