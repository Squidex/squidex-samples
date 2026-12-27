using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Controllers;

[Route("/{locale}/journal")]
public sealed class JournalController(ContentService contentService, GraphQlService graphQl, Website website) : Controller
{
    private const int MaxPage = 10_000;
    private const int MaxSearchLength = 100;

    [HttpGet]
    [OutputCache(PolicyName = "Website", Tags = ["pages", "posts", "settings"])]
    public async Task<IActionResult> Index(string? category, string? search, string? page)
    {
        // Ignore unknown values, because they come from the address.
        var categoryKey = website.Texts.Contains($"categories.{category}") ? category : null;
        var searchText = string.IsNullOrWhiteSpace(search) ? null : new string(search.Trim().Take(MaxSearchLength).ToArray());
        var pageNumber = int.TryParse(page, out var number) ? Math.Clamp(number, 1, MaxPage) : 1;

        var (posts, total) = await contentService.GetPostsAsync(
            HttpContext.RequestAborted,
            category: categoryKey,
            search: searchText,
            page: pageNumber
        );

        return View(new JournalModel(categoryKey, searchText, pageNumber, pageNumber * ContentService.PostsPerPage < total, posts));
    }

    [HttpGet("{slug}")]
    [OutputCache(PolicyName = "Website", Tags = ["authors", "hotels", "pages", "posts", "settings"])]
    public async Task<IActionResult> Details(string slug)
    {
        var post = await graphQl.GetPostAsync(slug, HttpContext.RequestAborted);

        return post != null ? View(post) : NotFound();
    }
}
