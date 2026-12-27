# Squidex SDKs

| Folder       | Tag                  | Version in                     | Published to  | Mirror                                                 |
| ------------ | -------------------- | ------------------------------ | ------------- | ------------------------------------------------------ |
| `dotnet`     | `dotnet-sdk-v1.2.3`  | `dotnet/Directory.Build.props` | NuGet         | [sdk-dotnet](https://github.com/Squidex/sdk-dotnet)    |
| `typescript` | `typescript-v1.2.3`  | `typescript/package.json`      | npm           | [sdk-node](https://github.com/Squidex/sdk-node)        |
| `php`        | `php-v1.2.3`         | `php/VERSION`                  | Packagist     | [sdk-php](https://github.com/Squidex/sdk-php)          |
| `java`       | `java-v1.2.3`        | `java/build.gradle`            | Maven Central | [sdk-java](https://github.com/Squidex/sdk-java)        |
| `python`     | `python-v1.2.3`      | `python/pyproject.toml`        | PyPI          | [sdk-python](https://github.com/Squidex/sdk-python)    |
| `go`         | `go-v1.2.3`          | `go/VERSION`                   | pkg.go.dev    | [sdk-go](https://github.com/Squidex/sdk-go)            |

The other folders are not SDKs:

| Folder        | Content                                                                                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `__generator` | Reads the API from a Squidex server and generates the .NET SDK                                                                               |
| `__scripts`   | Scripts for generation, versions, releases and mirrors                                                                                       |
| `__spec`      | Public OpenAPI document and the instructions in the Squidex UI, mirrored to [sdk-specs](https://github.com/Squidex/sdk-specs) after a merge |

## Versions

Every SDK has its own version. Run the commands in this folder with Node.js 24 or newer:

```
node __scripts/src/version.ts
node __scripts/src/version.ts php minor
node __scripts/src/version.ts java 2.0.0
```

## Release one SDK

1. Fix the problem and increase the version of this SDK.
2. After the merge, run the workflow **Release SDKs** with this SDK, or push its tag, for example `php-v1.3.0`.

Turn off `dry_run` to publish. Without it, the workflow only runs the tests.

## Release all SDKs after an API change

The SDKs are generated on your computer and released before Squidex, because the API tests in Squidex need the new endpoints. You need .NET, Node.js and Docker.

1. Start your local Squidex with the new endpoints.
2. Generate all SDKs. This also updates the OpenAPI documents in `__spec` and `__generator`:

   ```
   node __scripts/src/generate.ts
   ```

3. Increase the version of each SDK that has changed. The versions are independent:

   ```
   node __scripts/src/version.ts dotnet minor
   node __scripts/src/version.ts typescript minor
   ```

4. Push the changes and run the workflow **Release SDKs** with `all`. SDKs without a new version are skipped. You can also select another branch than `master`.
5. Update the SDK in Squidex and extend the API tests.

The workflow tests the SDKs against the last released version of Squidex, so these tests cannot cover the new endpoints.

You can repeat a failed release. Packages that have already been published are skipped.

### Other options

```
node __scripts/src/generate.ts --url http://localhost:5000
node __scripts/src/generate.ts php java
```

The default address is `https://localhost:5001`. If you pass names without `dotnet`, the server is not needed and the existing OpenAPI document is used.

## Test

```
docker compose -f __scripts/docker-compose.yml up -d
```

This starts Squidex at `http://localhost:8080`. Set `CONFIG__SERVER__URL=http://localhost:8080` and `CONFIG__FILES__URL=http://files` and run the tests of the SDK, for example with `npm test`.

The Python tests also run without a local Python, in the network of the proxy:

```
docker run --rm --network container:squidex-sdks-squidex_proxy1-1 -e CONFIG__SERVER__URL=http://localhost:8080 -v ./python:/sdk -w /sdk python:3.13 sh -c "pip install -q -e .[dev] && mypy && pytest"
```

The same for Go:

```
docker run --rm --network container:squidex-sdks-squidex_proxy1-1 -e CONFIG__SERVER__URL=http://localhost:8080 -v ./go:/sdk -w /sdk golang:1.25 sh -c "go vet ./... && go test ./..."
```

## Mirrors

The mirror repositories are read-only copies. Each release replaces their content and creates a tag with the plain version, for example `1.3.0`. Packagist reads the PHP versions from these tags. The tags for Go start with a `v`, for example `v1.3.0`, because Go only accepts this format.

Go expects a new module path for each major version from 2 on. Before you release such a version, add it to the path in `go/go.mod` and the documentation, for example `github.com/squidex/sdk-go/v2`.

To update only the README of a mirror without a release, run this command with your own GitHub login:

```
node __scripts/src/mirror.ts php --readme
```

The mirror of the specification has no versions. The workflow **Mirror specification** updates it when `__spec` changes on `master`. Do not rename `sdks.json`, because the Squidex frontend loads it from there.

## Setup

| Setting                                | Purpose                                                                                                          |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Secret `MIRROR_TOKEN`                  | Fine-grained token with write access to contents and workflows of the seven mirrors                                |
| Secret `NUGET_USER`                    | NuGet user for trusted publishing with the workflow `sdk.yml`                                                    |
| Trusted publisher on npm               | Repository `Squidex/squidex-samples`, workflow `sdk.yml`                                                         |
| Trusted publisher on PyPI              | Project `squidex`, repository `Squidex/squidex-samples`, workflow `sdk.yml`, no environment                      |
| Secrets `MAVEN_*`, `SIGNING_*`         | `MAVEN_USERNAME`, `MAVEN_PASSWORD`, `SIGNING_PRIVATE_KEY`, `SIGNING_PASSWORD`                                    |
