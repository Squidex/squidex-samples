using System.Text.Json;

namespace Sample.QuietHours.Services;

public sealed class Texts
{
    private static readonly Dictionary<string, Texts> All = new[] { "en", "de" }.ToDictionary(x => x, x => new Texts(x));
    private readonly Dictionary<string, string> values;

    public static IEnumerable<string> Locales => All.Keys;

    public string this[string key] => values[key];

    private Texts(string locale)
    {
        using var stream = typeof(Texts).Assembly.GetManifestResourceStream($"{locale}.json")!;

        values = JsonSerializer.Deserialize<Dictionary<string, string>>(stream)!;
    }

    public static Texts Get(string locale)
    {
        return All[locale];
    }

    public IEnumerable<(string Key, string Text)> GetGroup(string name)
    {
        return values.Where(x => x.Key.StartsWith($"{name}.", StringComparison.Ordinal)).Select(x => (x.Key[(name.Length + 1)..], x.Value));
    }

    public bool Contains(string key)
    {
        return values.ContainsKey(key);
    }
}
