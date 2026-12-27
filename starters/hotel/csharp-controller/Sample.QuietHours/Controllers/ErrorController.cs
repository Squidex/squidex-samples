using Microsoft.AspNetCore.Mvc;

namespace Sample.QuietHours.Controllers;

public sealed class ErrorController : Controller
{
    [Route("/not-found")]
    public IActionResult Index()
    {
        return View();
    }
}
