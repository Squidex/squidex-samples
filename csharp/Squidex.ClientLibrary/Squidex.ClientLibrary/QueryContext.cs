// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.Text;
using Squidex.ClientLibrary.Utils;

namespace Squidex.ClientLibrary;

/// <summary>
/// The context object to add additonal headers to the request and
/// change the behavior of the API when querying content items.
/// </summary>
/// <remarks>
/// This class is immutable and creates a new instance when using any method.
/// </remarks>
public sealed class QueryContext
{
    private const string Wildcard = "*";

    /// <summary>
    /// The default behavior.
    /// </summary>
    public static readonly QueryContext Default = new QueryContext();

    /// <summary>
    /// Gets the asset fields where the ID should be converted to URLs.
    /// </summary>
    /// <value>
    /// The asset fields where the ID should be converted to URLs.
    /// </value>
    public IEnumerable<string> AssetUrlsToResolve { get; private set; }

    /// <summary>
    /// Gets the languages to deliver.
    /// </summary>
    /// <value>
    /// The languages to deliver.
    /// </value>
    public IEnumerable<string> Languages { get; private set; }

    /// <summary>
    /// Gets the dimension values to resolve custom partitions.
    /// </summary>
    /// <value>
    /// The dimension values to resolve custom partitions.
    /// </value>
    public IReadOnlyDictionary<string, string> Partitions { get; private set; }

    /// <summary>
    /// Gets the content fields.
    /// </summary>
    /// <value>
    /// The content fields.
    /// </value>
    public IEnumerable<string> Fields { get; private set; }

    /// <summary>
    /// Gets a value indicating whether content items will be flatten.
    /// </summary>
    /// <value>
    ///   <c>true</c> if content items will be flatten; otherwise, <c>false</c>.
    /// </value>
    public bool IsFlatten { get; private set; }

    /// <summary>
    /// Gets a value indicating whether unpublished content items will be returned.
    /// </summary>
    /// <value>
    ///   <c>true</c> if unpublished content items will be returned; otherwise, <c>false</c>.
    /// </value>
    public bool IsUnpublished { get; private set; }

    /// <summary>
    /// Gets a value indicating whether scripting will be skipped.
    /// </summary>
    /// <value>
    ///   <c>true</c> if scripting will be skipped; otherwise, <c>false</c>.
    /// </value>
    public bool IsNotScripting { get; private set; }

    /// <summary>
    /// Gets a value indicating whether the Content CDN will not be used.
    /// </summary>
    /// <value>
    ///   <c>true</c> if the Content CDN will not be used; otherwise, <c>false</c>.
    /// </value>
    public bool IsNotUsingCDN { get; private set; }

    /// <summary>
    /// Gets a value indicating whether the total number of results should not be returned.
    /// </summary>
    /// <value>
    ///   <c>true</c> if the total number of results should not be returned; otherwise, <c>false</c>.
    /// </value>
    public bool IsNotQueryingTotal { get; private set; }

    /// <summary>
    /// Gets a value indicating whether the total number of results should not be returned for slow queries.
    /// </summary>
    /// <value>
    ///   <c>true</c> if the total number of results should not be returned for slow queries; otherwise, <c>false</c>.
    /// </value>
    public bool IsNotQueryingSlowTotal { get; private set; }

    /// <summary>
    /// Gets a value indicating whether fallback handling for undefined field languages will be turned off.
    /// </summary>
    /// <value>
    ///   <c>true</c> if fallback handling for undefined field languages will be turned off; otherwise, <c>false</c>.
    /// </value>
    public bool IsIgnoreFallback { get; private set; }

    /// <summary>
    /// Gets a delegate that is called once per request so that you can add custom headers.
    /// </summary>
    /// <value>
    /// The request handler.
    /// </value>
    public Action<HttpRequestMessage>? CustomHeaderHandler { get; private set; }

    private QueryContext()
    {
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether content items will be flatten.
    /// </summary>
    /// <param name="flatten">if set to <c>true</c> content items will be flatten.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext Flatten(bool flatten = true)
    {
        return Clone(c => c.IsFlatten = flatten);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether unpublished content items will be deliverd.
    /// </summary>
    /// <param name="unpublished">if set to <c>true</c> unpublished content items will be returned.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext Unpublished(bool unpublished = true)
    {
        return Clone(c => c.IsUnpublished = unpublished);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines the custom header handler.
    /// </summary>
    /// <param name="handler">The custom header handler.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithHeaderHandler(Action<HttpRequestMessage>? handler)
    {
        return Clone(c => c.CustomHeaderHandler = handler);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether the Content CDN will not be used.
    /// </summary>
    /// <param name="value">if set to <c>true</c> the Content CDN will not be used.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithoutCDN(bool value = true)
    {
        return Clone(c => c.IsNotUsingCDN = value);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether scripting will be skipped.
    /// </summary>
    /// <param name="value">if set to <c>true</c> scripting will be skipped.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithoutScripting(bool value = true)
    {
        return Clone(c => c.IsNotScripting = value);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether the total number of results should not be returned.
    /// </summary>
    /// <param name="value">if set to <c>true</c> the total number of results should not be returned.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithoutTotal(bool value = true)
    {
        return Clone(c => c.IsNotQueryingTotal = value);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines whether the total number of results should not be returned for slow queries.
    /// </summary>
    /// <param name="value">if set to <c>true</c> the total number of results should not be returned for slow queries.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithoutSlowTotal(bool value = true)
    {
        return Clone(c => c.IsNotQueryingSlowTotal = value);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines which asset fields should be resolved.
    /// </summary>
    /// <param name="urls">The asset fields to resolve.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext ResolveAssetUrls(params string[] urls)
    {
        Guard.NotNull(urls, nameof(urls));

        return Clone(c => c.AssetUrlsToResolve = urls);
    }

    /// <summary>
    /// Creates a new copy of the context object with the language objects to deliver.
    /// </summary>
    /// <param name="languages">The languages to deliver.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithLanguages(params string[] languages)
    {
        Guard.NotNull(languages, nameof(languages));

        return Clone(c => c.Languages = languages);
    }

    /// <summary>
    /// Creates a new copy of the context object with the dimension values to resolve custom partitions.
    /// </summary>
    /// <param name="partitions">The values by dimension key, e.g. <c>market</c> to <c>ch</c>.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithPartitions(IReadOnlyDictionary<string, string> partitions)
    {
        Guard.NotNull(partitions, nameof(partitions));

        return Clone(c => c.Partitions = partitions);
    }

    /// <summary>
    /// Creates a new copy of the context object with the value of a single dimension to resolve custom partitions.
    /// </summary>
    /// <param name="key">The key of the dimension, e.g. <c>market</c>.</param>
    /// <param name="value">The value of the dimension, e.g. <c>ch</c>.</param>
    /// <param name="replace">If set to <c>true</c>, the values of all other dimensions are removed.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithPartition(string key, string value, bool replace = false)
    {
        Guard.NotNullOrEmpty(key, nameof(key));
        Guard.NotNullOrEmpty(value, nameof(value));

        var partitions = new Dictionary<string, string>();

        if (!replace && Partitions != null)
        {
            foreach (var partition in Partitions)
            {
                partitions[partition.Key] = partition.Value;
            }
        }

        // The wildcard is the same as a dimension without a value.
        if (IsWildcard(value))
        {
            partitions.Remove(key);
        }
        else
        {
            partitions[key] = value;
        }

        return Clone(c => c.Partitions = partitions);
    }

    /// <summary>
    /// Creates a new copy of the context object with the content fields.
    /// </summary>
    /// <param name="fields">The content fields.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext WithFields(params string[] fields)
    {
        Guard.NotNull(fields, nameof(fields));

        return Clone(c => c.Fields = fields);
    }

    /// <summary>
    /// Creates a new copy of the context object and defines fallback handling for undefined field languages will be turned off.
    /// </summary>
    /// <param name="value">if set to <c>true</c> fallback handling for undefined field languages will be turned off.</param>
    /// <returns>
    /// The new query context.
    /// </returns>
    public QueryContext IgnoreFallback(bool value = true)
    {
        return Clone(c => c.IsIgnoreFallback = value);
    }

    internal void AddToRequest(HttpRequestMessage request)
    {
        Guard.NotNull(request, nameof(request));

        var headers = request.Headers;

        if (IsFlatten)
        {
            headers.TryAddWithoutValidation("X-Flatten", "true");
        }

        if (IsUnpublished)
        {
            headers.TryAddWithoutValidation("X-Unpublished", "true");
        }

        if (IsNotQueryingTotal)
        {
            headers.TryAddWithoutValidation("X-NoTotal", "true");
        }

        if (IsNotQueryingSlowTotal)
        {
            headers.TryAddWithoutValidation("X-NoSlowTotal", "true");
        }

        if (IsNotScripting)
        {
            headers.TryAddWithoutValidation("X-NoScripting", "true");
        }

        if (Languages != null)
        {
            var languages = string.Join(", ", Languages.Where(x => !string.IsNullOrWhiteSpace(x)));

            if (!string.IsNullOrWhiteSpace(languages))
            {
                headers.TryAddWithoutValidation("X-Languages", languages);
            }
        }

        if (Partitions != null)
        {
            var partitions = new StringBuilder();

            foreach (var partition in Partitions)
            {
                if (string.IsNullOrWhiteSpace(partition.Key) || IsWildcard(partition.Value))
                {
                    continue;
                }

                if (partitions.Length > 0)
                {
                    partitions.Append(',');
                }

                partitions.Append(partition.Key);
                partitions.Append('=');
                partitions.Append(partition.Value);
            }

            // Without any dimension value only the wildcards are resolved.
            if (partitions.Length == 0)
            {
                partitions.Append(Wildcard);
            }

            headers.TryAddWithoutValidation("X-Partitions", partitions.ToString());
        }

        if (Fields != null)
        {
            var fields = string.Join(", ", Fields.Where(x => !string.IsNullOrWhiteSpace(x)));

            if (!string.IsNullOrWhiteSpace(fields))
            {
                headers.TryAddWithoutValidation("X-Fields", fields);
            }
        }

        if (AssetUrlsToResolve != null)
        {
            var assetFields = string.Join(", ", AssetUrlsToResolve.Where(x => !string.IsNullOrWhiteSpace(x)));

            if (!string.IsNullOrWhiteSpace(assetFields))
            {
                headers.TryAddWithoutValidation("X-Resolve-Urls", assetFields);
            }
        }

        if (IsIgnoreFallback)
        {
            headers.TryAddWithoutValidation("X-NoResolveLanguages", "1");
        }

        CustomHeaderHandler?.Invoke(request);
    }

    private QueryContext Clone(Action<QueryContext> updater)
    {
        var result = (QueryContext)MemberwiseClone();

        updater(result);

        return result;
    }

    private static bool IsWildcard(string? value)
    {
        return string.IsNullOrWhiteSpace(value) || value!.Trim() == Wildcard;
    }
}
