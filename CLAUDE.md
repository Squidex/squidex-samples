# Squidex Samples

SDKs, CLI, starters, custom editors and samples for the Squidex Headless CMS. The server lives in a separate repository (`Squidex/squidex`).

## Structure

- `cli/` — the `sq` command line tool. See `cli/CLAUDE.md`.
- `sdks/` — all SDKs. See `sdks/README.md` for generation, versions and releases and `sdks/CLAUDE.md` for the checklist for new SDKs.
  - `dotnet/`, `typescript/`, `php/`, `java/`, `python/`, `go/` — the SDKs. Each has its own version and is copied to a read-only mirror repository with each release.
  - `__generator/` — generates the OpenAPI documents and the .NET SDK from a running server.
  - `__scripts/` — TypeScript scripts for generation, versions, releases and mirrors. See `sdks/__scripts/CLAUDE.md`.
  - `__spec/` — the public OpenAPI document and `sdks.json`, which the Squidex frontend loads from the mirror `sdk-specs`. Do not change the structure of this file.
- `starters/` — complete projects that can be used as a starting point. Each starter has one folder per framework.
  - `compose/` exists only for React and `editor/` only for Angular, React and Vue. Do not add versions for other frameworks.
  - All Node projects use ESLint and Prettier (`npm run lint`, `npm run format`), all C# projects use CSharpier (`dotnet csharpier format .`).
  - Go projects use `gofmt`, Java projects Spotless (`./mvnw spotless:apply`), PHP projects Pint (`vendor/bin/pint`) and Python projects Ruff (`ruff format .`, `ruff check .`).
  - All versions of a starter have the same look and pass the same tests in `_tests/`. The underscore shows that the folder is not a starter.
- `samples/` — small, independent samples with their own dependencies.
- `old/` — old samples that are not maintained anymore. Do not change or extend them.
- `editors/` — custom editors, deployed to GitHub Pages on every push to `master`. `markdown/` and `richtext/` are Vite projects, the other editors are plain HTML files. Do not rename files, because users have these URLs in their schemas.

## SDKs

- Never edit generated code by hand: `dotnet/Squidex.ClientLibrary/Generated.cs`, `typescript/src/generated`, `php/lib`, `java/src/main`, `python/squidex` (except `client.py`), `go/api_*.go` and `go/model_*.go`, except the files listed in `.openapi-generator-ignore` and the handwritten clients.
- Change the templates (`__generator/*.liquid` or `templates/` of the SDK) or the generator classes to change the generated code.
- In the .NET SDK, the content clients (`ContentsClient`, `ContentsSharedClient`) and `ExtendableRulesClient` are written by hand.
- Increase the version only for the SDKs that have changed: `node sdks/__scripts/src/version.ts php minor`.
- Never commit to the mirror repositories (`sdk-dotnet`, `sdk-node`, `sdk-php`, `sdk-java`, `sdk-python`, `sdk-go`, `sdk-specs`). They are overwritten with each release.
- The CLI references the .NET SDK as project. Build the CLI after each change of the .NET SDK.

## Tests

```bash
dotnet test sdks/dotnet/Squidex.ClientLibrary.slnx
```

```bash
dotnet test cli/Squidex.CLI.slnx
```

- Use xUnit assertions (`Assert.Equal`, `Assert.True`, `Assert.Single`, `Assert.Empty`, ...) for simple properties and values.
- In Verify snapshot tests, verify one result per `Verify`/`VerifyJson` call. Do not combine several results into one snapshot.
- Prefer scrubbing (`ScrubInlineGuids`, `AddScrubber`, ...) over ignoring members (`IgnoreMember`) for values that change between runs or environments. Only ignore members if they cannot be scrubbed.
- Use anonymous objects instead of JSON strings for test data and assertions. Use dictionaries for keys that are not valid C# names.
- In test classes, put helper methods after all tests.

## Best Practices

- Code style is enforced by StyleCop (`stylecop.json` in each solution folder) and `.editorconfig` — follow the surrounding file's conventions.
- Do write precise short comments and only when needed.
- Do not comment classes or members (methods, properties, fields, constants). Put comments only inside their bodies or above local variables, never above the member declaration.
- Exception: the public API of the SDK (`Squidex.ClientLibrary` and `Squidex.ClientLibrary.ServiceExtensions`) keeps its XML comments, because they are part of the NuGet package.
- Do not write conditions that span multiple lines. Split them into multiple `if` statements (e.g. early returns) instead.
- Try to keep files under 300 lines. Split larger classes by responsibility. This does not apply to tests and generated code.
- Do not put a blank line between a variable assignment and an `if` statement that checks this variable.
- Use the same prefix for related variables, e.g. `postsAll` and `postsTaken` instead of `allPosts` and `taken`.
- Use primary constructors whenever possible.
- Avoid `internal` and `InternalsVisibleTo`. Make types and members `public` or `private` instead. This does not apply to the SDK, because everything public is part of the NuGet API, and to generated code.

## Maintaining this file

- When the user states a new general coding guideline, confirm it with the user and then add it to this file automatically.
