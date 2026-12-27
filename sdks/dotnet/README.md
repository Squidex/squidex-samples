# Squidex .NET SDK

> [!NOTE]
> **[Squidex/sdk-dotnet](https://github.com/Squidex/sdk-dotnet) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/dotnet](https://github.com/Squidex/squidex-samples/tree/master/sdks/dotnet). Please open issues and pull requests there.

[![NuGet](https://img.shields.io/nuget/v/Squidex.ClientLibrary)](https://www.nuget.org/packages/Squidex.ClientLibrary)

The official .NET SDK for [Squidex](https://squidex.io), the open source headless CMS. Supports .NET Standard 2.0, .NET 8 and .NET 10.

## Installation

```bash
dotnet add package Squidex.ClientLibrary
```

For ASP.NET Core there is also a package that registers the client in the service collection with `AddSquidexClient`:

```bash
dotnet add package Squidex.ClientLibrary.ServiceExtensions
```

## Usage

Create a client in the settings of your app and use its ID and secret:

```csharp
using Squidex.ClientLibrary;

var client = new SquidexClient(new SquidexOptions
{
    AppName = "my-app",
    ClientId = "my-app:default",
    ClientSecret = "client-secret",
    // Url = "https://your.squidex-deployment"
});

var posts = await client.DynamicContents("blog").GetAsync();

foreach (var post in posts.Items)
{
    Console.WriteLine(post.Id);
}
```

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

## Handling errors

The SDK throws a `SquidexException` when the API returns an error:

```csharp
try
{
    await client.Schemas.GetSchemaAsync("blog");
}
catch (SquidexException ex)
{
    Console.WriteLine($"{ex.StatusCode}: {ex.Message}");
}
```

## Documentation

* [.NET SDK](https://docs.squidex.io/02-documentation/software-development-kits/net-standard)
* [API reference](https://cloud.squidex.io/api/docs)

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
