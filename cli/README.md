# Squidex CLI

[![NuGet](https://img.shields.io/nuget/v/Squidex.CLI)](https://www.nuget.org/packages/Squidex.CLI)

The command line tool `sq` for [Squidex](https://squidex.io), the open source headless CMS. Use it to copy apps, keep schemas in Git, import and export content and create backups.

## Installation

With the [.NET 10 SDK](https://dotnet.microsoft.com/download):

```bash
dotnet tool install --global Squidex.CLI
```

Update it with `dotnet tool update --global Squidex.CLI`.

Without .NET: Download the file for your system from the [releases](https://github.com/Squidex/squidex-samples/releases?q=cli), extract it and add the folder to your `PATH`.

| File                           | System                               |
| ------------------------------ | ------------------------------------ |
| `win-x64.zip`, `win-x86.zip`   | Windows                              |
| `linux-x64.zip`                | Linux                                |
| `osx-arm64.zip`, `osx-x64.zip` | macOS with Apple or Intel processor  |
| `dotnet.zip`                   | All systems with the .NET 10 runtime |

## Connect your app

Open **Settings** > **Clients** in your app and copy the ID and the secret of a client. The client needs the role **Owner** to synchronize all settings.

```bash
sq config add my-app my-app:default CLIENT_SECRET --use
```

Add `--url https://your.squidex-deployment` if you host Squidex yourself.

You can add many apps. `sq config list` shows them and `sq config use my-app` selects one. Most commands also have the option `--app` to use another app once.

> [!IMPORTANT]
> The secrets are stored as plain text in the folder `.sqcli` in your user folder. Set the environment variable `SQCLI_FOLDER` to an existing folder to use another place, for example on a build server.

## Start with a template

Import one of the [templates](https://github.com/Squidex/templates) into a new, empty app:

```bash
sq sync in "https://github.com/Squidex/templates.git/?folder=sample-quiet-hours"
```

Then run the matching [starter](https://github.com/Squidex/squidex-samples/tree/master/starters), for example the hotel website with Next.js.

## Keep your app in Git

Export the app to a folder with JSON files:

```bash
sq sync out ./my-app
```

Change the files or commit them, and import them into the same or another app:

```bash
sq sync in ./my-app --app my-app-staging
```

Nothing is deleted by default:

| Option              | Deletes what is not in the folder        |
| ------------------- | ---------------------------------------- |
| `--delete`          | Settings, schemas and rules              |
| `--delete-contents` | Contents. Only use it with full exports. |
| `--delete-assets`   | Assets. Only use it with full exports.   |

Add `--emulate` to see what an import would do, without changing anything on the server:

```bash
sq sync in ./my-app --app my-app-staging --emulate
```

Each planned change is listed as `skipped: Emulated`. New entities are only listed as created. Most existing entities are listed as updated, even if they have not changed. With `--delete` and `--delete-assets`, roles and folders that are still in use are not listed, even if the import would make them unused.

Choose parts of your app with `-t`, for example `sq sync out ./my-app -t schemas -t workflows`. `sq sync targets` lists all parts.

## Import and export content

```bash
sq contents export blog --fields "id,title=data.title,text=data.text.en" --output blog.csv
sq contents import blog blog.csv --fields "title,text.en=text" --key title
```

- The export uses `<COLUMN>=<PATH>`, the import `<FIELD>=<COLUMN>`.
- Fields without language do not need the suffix `.iv`.
- `--key` updates contents with the same value instead of creating them again.
- Add `--format JSON` to use JSON instead of CSV.
- The separator for CSV files is `;`. Change it with `--delimiter`.

## All commands

| Command                    | Purpose                                              |
| -------------------------- | ---------------------------------------------------- |
| `sq config`                | Add, select and remove apps                          |
| `sq sync`                  | Export and import complete apps                      |
| `sq schemas`               | List, export and import single schemas               |
| `sq contents`              | Export, import and generate contents                 |
| `sq assets`                | Export and import files                              |
| `sq backup`                | Create and download a backup                         |
| `sq indexes`               | List, create and drop database indexes               |
| `sq apps`                  | List, create and delete apps                         |
| `sq ai generate-contents`  | Create a schema and contents with OpenAI             |
| `sq log analyze`           | Analyze request logs of your own Squidex             |
| `sq openlib`, `sq twitter` | Examples to import books and to connect to Twitter   |
| `sq info`                  | Show the version and the folder of the configuration |

Add `--help` to see the commands and options, for example `sq sync in --help`.

## Documentation

- [Automation Tools (CLI)](https://docs.squidex.io/02-documentation/developer-guides/automation-tools)

## Contributing

The code is in the folder [`cli`](https://github.com/Squidex/squidex-samples/tree/master/cli). Requires the .NET 10 SDK.

```bash
dotnet run --project Squidex.CLI -- --help
dotnet test
```

New versions are released with a tag like `cli-v13.14`.

`Squidex.CLI.Core` contains the synchronization and is also available as [NuGet package](https://www.nuget.org/packages/Squidex.CLI.Core).

## License

MIT
