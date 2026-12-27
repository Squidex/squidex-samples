using Sample.QuietHours.Services;

namespace Sample.QuietHours;

// Adds the language of the browser to addresses without language.
public sealed class LocaleMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? "/";

        if (Website.FindLocale(path) != null || path.StartsWith("/api/", StringComparison.Ordinal) || path.Contains('.'))
        {
            await next(context);
            return;
        }

        var accepted = context.Request.Headers.AcceptLanguage.ToString();
        var locale = accepted.StartsWith("de", StringComparison.OrdinalIgnoreCase) ? "de" : "en";

        context.Response.Redirect(
            $"/{locale}{(path == "/" ? string.Empty : context.Request.Path.ToUriComponent())}{context.Request.QueryString}"
        );
    }
}
