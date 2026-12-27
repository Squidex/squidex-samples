namespace Sample.QuietHours;

public sealed class WebsiteOptions
{
    public string Url { get; set; } = "http://localhost:3000";

    public string PreviewSecret { get; set; } = string.Empty;

    public string RevalidateSecret { get; set; } = string.Empty;
}
