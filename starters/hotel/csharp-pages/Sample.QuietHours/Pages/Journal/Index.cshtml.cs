using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.OutputCaching;
using Sample.QuietHours.Models;
using Sample.QuietHours.Services;

namespace Sample.QuietHours.Pages.Journal;

[OutputCache(PolicyName = "Website", Tags = ["pages", "posts", "settings"])]
public sealed class JournalModel(ContentService contentService, Website website) : PageModel
{
    private const int MaxPage = 10_000;
    private const int MaxSearchLength = 100;

    public string? Category { get; private set; }

    public string? Search { get; private set; }

    public int PageNumber { get; private set; }

    public bool HasOlder { get; private set; }

    public List<PostCard> Posts { get; private set; } = [];

    public async Task OnGetAsync(string? category, string? search, [FromQuery(Name = "page")] string? pageNumber)
    {
        // Ignore unknown values, because they come from the address.
        Category = website.Texts.Contains($"categories.{category}") ? category : null;
        Search = string.IsNullOrWhiteSpace(search) ? null : new string(search.Trim().Take(MaxSearchLength).ToArray());
        PageNumber = int.TryParse(pageNumber, out var number) ? Math.Clamp(number, 1, MaxPage) : 1;

        var (posts, total) = await contentService.GetPostsAsync(
            HttpContext.RequestAborted,
            category: Category,
            search: Search,
            page: PageNumber
        );

        Posts = posts;
        HasOlder = PageNumber * ContentService.PostsPerPage < total;
    }
}
