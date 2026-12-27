namespace Sample.Profile.Models;

public sealed record TimelineModel(IEnumerable<TimelineItem> Items, int Count);

public sealed record TimelineItem(string Title, string Text, string[]? Logo, DateTimeOffset From, DateTimeOffset? To);
