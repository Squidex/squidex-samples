using Microsoft.AspNetCore.OutputCaching;

namespace Sample.QuietHours.Services;

// Drafts must never be stored in the cache or replaced by cached pages.
public sealed class PreviewPolicy : IOutputCachePolicy
{
    public ValueTask CacheRequestAsync(OutputCacheContext context, CancellationToken cancellation)
    {
        var preview = context.HttpContext.RequestServices.GetRequiredService<Preview>();

        if (preview.IsEnabled(context.HttpContext))
        {
            context.EnableOutputCaching = false;
            context.AllowCacheLookup = false;
            context.AllowCacheStorage = false;
        }

        return ValueTask.CompletedTask;
    }

    public ValueTask ServeFromCacheAsync(OutputCacheContext context, CancellationToken cancellation)
    {
        return ValueTask.CompletedTask;
    }

    public ValueTask ServeResponseAsync(OutputCacheContext context, CancellationToken cancellation)
    {
        return ValueTask.CompletedTask;
    }
}
