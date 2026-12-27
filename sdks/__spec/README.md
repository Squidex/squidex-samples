# Squidex SDK Specification

> [!NOTE]
> **[Squidex/sdk-specs](https://github.com/Squidex/sdk-specs) is a read-only mirror.** The specification is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/__spec](https://github.com/Squidex/squidex-samples/tree/master/sdks/__spec). Please open issues and pull requests there.

* `openapi.json`: The OpenAPI specification of the [Squidex](https://squidex.io) API. The SDKs are generated from it.
* `sdks.json` and `instructions`: The SDKs and how to use them, as shown in the Squidex UI.

## SDKs

| SDK        | Package                                                                   | Mirror                                              |
| ---------- | ------------------------------------------------------------------------- | --------------------------------------------------- |
| .NET       | [NuGet](https://www.nuget.org/packages/Squidex.ClientLibrary)             | [sdk-dotnet](https://github.com/Squidex/sdk-dotnet) |
| TypeScript | [npm](https://www.npmjs.com/package/@squidex/squidex)                     | [sdk-node](https://github.com/Squidex/sdk-node)     |
| PHP        | [Packagist](https://packagist.org/packages/squidex/squidex)               | [sdk-php](https://github.com/Squidex/sdk-php)       |
| Java       | [Maven Central](https://central.sonatype.com/artifact/io.squidex/squidex) | [sdk-java](https://github.com/Squidex/sdk-java)     |
| Python     | [PyPI](https://pypi.org/project/squidex/)                                 | [sdk-python](https://github.com/Squidex/sdk-python) |
| Go         | [pkg.go.dev](https://pkg.go.dev/github.com/squidex/sdk-go)                | [sdk-go](https://github.com/Squidex/sdk-go)         |

## Contributing

Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).
