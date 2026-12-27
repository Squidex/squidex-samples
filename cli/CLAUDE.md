# Squidex CLI

The `sq` command line tool, published with `cli-*` tags. The rules in the `CLAUDE.md` of the root folder apply as well.

- `Squidex.CLI/` — commands and argument definitions (`Commands/App_*.cs`).
- `Squidex.CLI.Core/` — implementation, also published as package.
- `Squidex.CLI.Tests/` — tests.

The CLI references the .NET SDK in `../sdks/dotnet` as project, so SDK changes can break the CLI. Increase the version in `Directory.Build.props` when the CLI changes.

```bash
dotnet test Squidex.CLI.slnx
```

## Sync

- Each sync target implements `ISynchronizer` in `Squidex.CLI.Core/Commands/Implementation/Sync` and is registered in `Squidex.CLI/Program.cs`.
- When the SDK gets new settings or properties for apps, schemas, rules, workflows, assets or contents, check whether the sync models need them as well. The models are mapped by property name, so missing properties are lost without an error.
- References to other entities are exported as names or paths, not as IDs, because IDs are different in the target app.
- `Order` defines the order of the targets. A target must run after the targets it depends on.
