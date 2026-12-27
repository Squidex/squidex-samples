using System.Globalization;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Extensions.Options;
using Squidex.ClientLibrary.ServiceExtensions;

namespace Sample.QuietHours.Services;

// Provides the settings of the current request for views and services.
public sealed class Website
{
    private readonly SquidexServiceOptions squidexOptions;
    private readonly WebsiteOptions websiteOptions;

    public bool IsPreview { get; }

    public string Locale { get; }

    public string OtherLocale => Locale == "en" ? "de" : "en";

    // The path without language, for example "/hotels".
    public string Path { get; }

    public string SquidexUrl => squidexOptions.Url.TrimEnd('/');

    public Texts Texts { get; }

    public Website(
        IHttpContextAccessor accessor,
        IOptions<SquidexServiceOptions> squidexOptions,
        IOptions<WebsiteOptions> websiteOptions,
        Preview preview
    )
    {
        this.squidexOptions = squidexOptions.Value;
        this.websiteOptions = websiteOptions.Value;

        var context = accessor.HttpContext!;

        // The path is different when the page for the status 404 is rendered.
        var pathOriginal = context.Features.Get<IStatusCodeReExecuteFeature>()?.OriginalPath;
        var path = pathOriginal ?? context.Request.Path.Value ?? "/";

        Locale = FindLocale(path) ?? "en";
        IsPreview = preview.IsEnabled(context);
        Path = path.Length > 3 ? path[3..] : string.Empty;
        Texts = Texts.Get(Locale);
    }

    public static string? FindLocale(string path)
    {
        return Texts.Locales.FirstOrDefault(x => path == $"/{x}" || path.StartsWith($"/{x}/", StringComparison.Ordinal));
    }

    public string GetUrl(string path, string? locale = null)
    {
        return $"{websiteOptions.Url.TrimEnd('/')}/{locale ?? Locale}{path}";
    }

    public string GetImageUrl(string id, string query)
    {
        return $"{SquidexUrl}/api/assets/{squidexOptions.AppName}/{id}?{query}&auto=true";
    }

    public string FormatDate(DateTimeOffset value)
    {
        return value.UtcDateTime.ToString(Locale == "de" ? "d. MMMM yyyy" : "MMMM d, yyyy", CultureInfo.GetCultureInfo(Locale));
    }

    public string FormatRating(double value)
    {
        return value.ToString("N1", CultureInfo.GetCultureInfo(Locale));
    }

    public string FormatPrice(decimal value)
    {
        var number = value.ToString("N0", CultureInfo.GetCultureInfo(Locale));

        return Locale == "de" ? $"{number}\u00a0€" : $"€{number}";
    }
}
