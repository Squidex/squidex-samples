using System.Security.Cryptography;
using Microsoft.AspNetCore.DataProtection;

namespace Sample.QuietHours.Services;

public sealed class Preview(IDataProtectionProvider protection)
{
    private const string CookieName = "preview";
    private readonly IDataProtector protector = protection.CreateProtector("preview");

    public bool IsEnabled(HttpContext context)
    {
        if (!context.Request.Cookies.TryGetValue(CookieName, out var cookie))
        {
            return false;
        }

        try
        {
            // The cookie is encrypted, so that nobody can create it without the secret.
            return protector.Unprotect(cookie) == CookieName;
        }
        catch (CryptographicException)
        {
            return false;
        }
    }

    public void Enable(HttpContext context)
    {
        var options = new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = context.Request.IsHttps,
        };

        context.Response.Cookies.Append(CookieName, protector.Protect(CookieName), options);
    }

    public void Disable(HttpContext context)
    {
        context.Response.Cookies.Delete(CookieName);
    }
}
