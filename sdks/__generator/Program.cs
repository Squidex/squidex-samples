// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using NSwag;
using NSwag.CodeGeneration.CSharp;

namespace CodeGeneration;

public static class Program
{
    public static async Task Main(string[] args)
    {
        var serverUrl = args.FirstOrDefault("https://localhost:5001").TrimEnd('/');

        // The templates are loaded from the working directory as well.
        var sdksFolder = Path.GetFullPath("..");

        var document = await OpenApiDocument.FromUrlAsync($"{serverUrl}/api/swagger/v1/swagger.json");

        // This version is public, the other version contains extensions for the templates.
        await File.WriteAllTextAsync(Path.Combine(sdksFolder, "__spec/openapi.json"), document.ToJson().UseCloudUrl(serverUrl));

        SchemaCleaner.AddGraphQlLanguages(document);
        SchemaCleaner.AddExtensions(document);
        SchemaCleaner.AddDeprecations(document);

        await File.WriteAllTextAsync(Path.Combine(sdksFolder, "__generator/openapi.json"), document.ToJson().UseCloudUrl(serverUrl));

        SchemaCleaner.RemoveUnusedSchemas(document);
        SchemaCleaner.RemoveEnrichedEvent(document);

        await File.WriteAllTextAsync(Path.Combine(sdksFolder, "dotnet/Squidex.ClientLibrary/Generated.cs"), GenerateCode(document));
    }

    private static string GenerateCode(OpenApiDocument document)
    {
        var generatorSettings = new CSharpClientGeneratorSettings();
        generatorSettings.CSharpGeneratorSettings.TemplateDirectory = Directory.GetCurrentDirectory();
        generatorSettings.CSharpGeneratorSettings.ArrayBaseType = "System.Collections.Generic.List";
        generatorSettings.CSharpGeneratorSettings.ArrayInstanceType = "System.Collections.Generic.List";
        generatorSettings.CSharpGeneratorSettings.ArrayType = "System.Collections.Generic.List";
        generatorSettings.CSharpGeneratorSettings.DictionaryBaseType = "System.Collections.Generic.Dictionary";
        generatorSettings.CSharpGeneratorSettings.DictionaryInstanceType = "System.Collections.Generic.Dictionary";
        generatorSettings.CSharpGeneratorSettings.DictionaryType = "System.Collections.Generic.Dictionary";
        generatorSettings.CSharpGeneratorSettings.ExcludedTypeNames = ["JsonInheritanceConverter"];
        generatorSettings.CSharpGeneratorSettings.Namespace = "Squidex.ClientLibrary";
        generatorSettings.CSharpGeneratorSettings.PropertyNameGenerator = new CustomPropertyNameGenerator();
        generatorSettings.CSharpGeneratorSettings.PropertySetterAccessModifier = string.Empty;
        generatorSettings.CSharpGeneratorSettings.RequiredPropertiesMustBeDefined = false;
        generatorSettings.CSharpGeneratorSettings.ValueGenerator = new CustomValueGenerator(generatorSettings.CSharpGeneratorSettings);
        generatorSettings.ExceptionClass = "SquidexException";
        generatorSettings.GenerateClientInterfaces = true;
        generatorSettings.GenerateOptionalParameters = true;
        generatorSettings.InjectHttpClient = false;
        generatorSettings.OperationNameGenerator = new CustomTagNameGenerator();
        generatorSettings.UseBaseUrl = false;

        var sourceCode =
            new CSharpClientGenerator(document, generatorSettings)
                .GenerateFile().UseFixedVersion(); // Use a static version to keep the changes low.

        return sourceCode;
    }
}
