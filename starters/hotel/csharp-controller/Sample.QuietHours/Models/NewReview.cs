using System.Text.RegularExpressions;

namespace Sample.QuietHours.Models;

public sealed partial class NewReview
{
    public string? Name { get; set; }

    public string? Rating { get; set; }

    public string? Text { get; set; }

    // People do not see this field, so only bots fill it.
    public string? Website { get; set; }

    public HashSet<string> Validate()
    {
        var errors = new HashSet<string>();

        if (string.IsNullOrWhiteSpace(Name) || Name.Trim().Length > 100)
        {
            errors.Add("name");
        }

        if (Rating is not ("1" or "2" or "3" or "4" or "5"))
        {
            errors.Add("rating");
        }

        var text = Text?.Trim() ?? string.Empty;
        if (text.Length is < 10 or > 1000 || Link().IsMatch(text))
        {
            errors.Add("text");
        }

        return errors;
    }

    // The same rule is part of the script in Squidex.
    [GeneratedRegex(@"https?:|www\.", RegexOptions.IgnoreCase)]
    private static partial Regex Link();
}

public sealed record ReviewForm(NewReview Review, HashSet<string> Errors, bool IsSent = false, bool HasFailed = false)
{
    public bool IsOpen => IsSent || HasFailed || Errors.Count > 0;

    public static ReviewForm Empty(bool isSent = false)
    {
        return new ReviewForm(new NewReview(), [], isSent);
    }
}
