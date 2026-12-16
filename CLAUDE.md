# Squidex Samples

.NET client SDK, CLI, custom editors and samples for the Squidex Headless CMS. The server lives in a separate repository (`Squidex/squidex`).

## Structure

- `csharp/Squidex.ClientLibrary/` — the .NET SDK, published to NuGet with `dotnet-sdk-*` tags.
  - `Squidex.ClientLibrary/` — the client. `Generated.cs` contains the management API, the content clients (`ContentsClient`, `ContentsSharedClient`) and `ExtendableRulesClient` are written by hand.
  - `Squidex.ClientLibrary.ServiceExtensions/` — integration into the ASP.NET Core service collection.
  - `CodeGeneration/` — generates `Generated.cs` from the OpenAPI document of a running server.
- `cli/Squidex.CLI/` — the `sq` command line tool, published with `cli-*` tags. References the SDK as project, so SDK changes can break the CLI.
  - `Squidex.CLI/` — commands and argument definitions (`Commands/App_*.cs`).
  - `Squidex.CLI.Core/` — implementation, also published as package.
- `editors/` — custom editors, deployed to GitHub Pages on every push to `master`. `markdown/` and `richtext/` are Vite projects, the other editors are plain HTML files.
- `csharp/Sample.*`, `csharp/Integration.Localize`, `jscript/`, `node/` — independent samples with their own dependencies.

## SDK

- Never edit `Generated.cs` by hand. Start the Squidex backend at `https://localhost:5001`, set `SDKS_ROOT_FOLDER` to the parent folder of this repository and run the `CodeGeneration` project from its own folder. It also writes the OpenAPI document to the other SDK repositories, if they exist next to this one.
- Change the templates (`*.liquid`) or the generator classes in `CodeGeneration/` to change the generated code.
- Increase the version in `csharp/Squidex.ClientLibrary/Directory.Build.props` when the SDK changes.
- Build the CLI after each SDK update.

## CLI Sync

- Each sync target implements `ISynchronizer` in `Squidex.CLI.Core/Commands/Implementation/Sync` and is registered in `Squidex.CLI/Program.cs`.
- When the SDK gets new settings or properties for apps, schemas, rules, workflows, assets or contents, check whether the sync models need them as well. The models are mapped by property name, so missing properties are lost without an error.
- References to other entities are exported as names or paths, not as IDs, because IDs are different in the target app.
- `Order` defines the order of the targets. A target must run after the targets it depends on.

## Tests

```bash
dotnet test csharp/Squidex.ClientLibrary/Squidex.ClientLibrary.slnx
```

```bash
dotnet test cli/Squidex.CLI/Squidex.CLI.slnx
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
