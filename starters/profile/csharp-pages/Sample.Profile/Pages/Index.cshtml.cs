using Microsoft.AspNetCore.Mvc.RazorPages;
using Sample.Profile.Models;

namespace Sample.Profile.Pages;

public sealed class IndexModel(ProfileService profileService) : PageModel
{
    public ProfileModel Profile { get; private set; } = null!;

    public async Task OnGetAsync()
    {
        Profile = await profileService.GetProfileAsync(HttpContext.RequestAborted);
    }
}
