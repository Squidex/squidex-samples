// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using NJsonSchema;
using NSwag;
using Squidex.Text;

namespace CodeGeneration;

internal static class SchemaCleaner
{
    private static readonly HashSet<string> PathParametersToRemove = ["app", "more"];

    public static void AddDeprecations(OpenApiDocument document)
    {
        foreach (var (name, scheme) in document.Components.Schemas)
        {
            if (scheme.IsDeprecated)
            {
                continue;
            }

            if (scheme.AllOf != null && scheme.AllOf.Count > 0)
            {
                foreach (var allOf in scheme.AllOf)
                {
                    if (!string.IsNullOrWhiteSpace(allOf.DeprecatedMessage))
                    {
                        Console.WriteLine($"Add Deprecation to: {name}");
                        scheme.DeprecatedMessage = allOf.DeprecatedMessage;
                        scheme.IsDeprecated = true;
                        break;
                    }
                }
            }
        }
    }

    public static void AddExtensions(OpenApiDocument document)
    {
        document.Security = null;
        document.Components.SecuritySchemes.Clear();

        static void AddExtensions(OpenApiOperation operation)
        {
            operation.ExtensionData ??= new Dictionary<string, object?>();
            operation.ExtensionData["x-method-name"] = operation.OperationId.Split('_').Last().ToCamelCase();

            foreach (var parameter in operation.Parameters.ToList())
            {
                if (parameter.Kind == OpenApiParameterKind.Path && PathParametersToRemove.Contains(parameter.Name))
                {
                    operation.Parameters.Remove(parameter);
                }

                if (parameter.Kind == OpenApiParameterKind.Header)
                {
                    const string Prefix = "X-";

                    var name = parameter.Name;

                    parameter.ExtensionData ??= new Dictionary<string, object?>();
                    parameter.ExtensionData["x-header-name"] = name;

                    if (name.StartsWith(Prefix, StringComparison.Ordinal))
                    {
                        name = name[Prefix.Length..];
                    }

                    parameter.Name = name.ToCamelCase();
                }

                operation.Security = null;
            }
        }

        foreach (var description in document.Operations)
        {
            description.Path = CleanupPath(description.Path);

            AddExtensions(description.Operation);
        }

        foreach (var (path, item) in document.Paths.ToList())
        {
            string newPath = CleanupPath(path);

            document.Paths.Remove(path);
            document.Paths[newPath] = item;
        }

        document.ExtensionData ??= new Dictionary<string, object?>();

        static string CleanupPath(string path)
        {
            path = path.Replace("{app}", "$app$");
            path = path.Replace("{more}", string.Empty);

            return path;
        }
    }

    // Squidex supports this header, but the specification does not contain it.
    public static void AddGraphQlLanguages(OpenApiDocument document)
    {
        foreach (var description in document.Operations)
        {
            if (!description.Path.Contains("/graphql", StringComparison.Ordinal))
            {
                continue;
            }

            // At the end, so that existing calls with positional arguments still work.
            description.Operation.Parameters.Add(new OpenApiParameter
            {
                Description = "The list of languages to resolve (comma-separated).",
                Kind = OpenApiParameterKind.Header,
                Name = "X-Languages",
                Position = description.Operation.Parameters.Count + 1,
                Schema = new JsonSchema { Type = JsonObjectType.String },
            });
        }
    }

    public static void RemoveUnusedSchemas(OpenApiDocument document)
    {
        var usedRefs = new Dictionary<JsonSchema, int>();

        void AddSchema(JsonSchema schema)
        {
            HandleSchema(schema, schema =>
            {
                usedRefs[schema] = usedRefs.GetValueOrDefault(schema) + 1;
            });
        }

        void RemoveSchema(JsonSchema schema)
        {
            HandleSchema(schema, schema =>
            {
                usedRefs[schema] = usedRefs.GetValueOrDefault(schema) - 1;

                if (usedRefs[schema] <= 0)
                {
                    var key = document.Definitions.FirstOrDefault(x => x.Value == schema).Key;

                    if (!string.IsNullOrWhiteSpace(key))
                    {
                        Console.WriteLine($"Remove: {key}");
                        document.Definitions.Remove(key);
                    }
                }
            });
        }

        foreach (var description in document.Operations.ToList())
        {
            HandleOperation(description.Operation, AddSchema);
        }

        foreach (var (path, item) in document.Paths.ToList())
        {
            if (path.StartsWith("/api/content", StringComparison.OrdinalIgnoreCase))
            {
                document.Paths.Remove(path);

                foreach (var operation in item.Values)
                {
                    HandleOperation(operation, RemoveSchema);
                }
            }
        }
    }

    private static void HandleOperation(OpenApiOperation operation, Action<JsonSchema> handler)
    {
        foreach (var parameter in operation.Parameters)
        {
            handler(parameter);
            handler(parameter.Schema);
        }

        foreach (var response in operation.Responses)
        {
            handler(response.Value.Schema);
        }
    }

    private static void HandleSchema(JsonSchema schema, Action<JsonSchema> handler)
    {
        if (schema == null)
        {
            return;
        }

        handler(schema);

        if (schema.Item != null)
        {
            HandleSchema(schema.Item, handler);
        }

        if (schema.Reference != null)
        {
            HandleSchema(schema.Reference, handler);
        }

        foreach (var oneOf in schema.OneOf)
        {
            HandleSchema(oneOf, handler);
        }

        foreach (var allOf in schema.AllOf)
        {
            HandleSchema(allOf, handler);
        }

        foreach (var property in schema.Properties)
        {
            HandleSchema(property.Value, handler);
        }
    }

    public static void RemoveEnrichedEvent(OpenApiDocument document)
    {
        foreach (var (name, _) in document.Components.Schemas.ToList())
        {
            if (name.StartsWith("Enriched", StringComparison.OrdinalIgnoreCase))
            {
                Console.WriteLine($"Remove: {name}");
                document.Components.Schemas.Remove(name);
            }
        }
    }
}
