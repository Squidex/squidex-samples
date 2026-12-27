# SDKs

Read `README.md` to see how the SDKs are generated, tested, released and mirrored. The rules for generated code are in the `CLAUDE.md` of the root folder.

## Checklist for a new SDK

Use the newest SDK as a template (`go/`, `python/`) and search for its name in the repository to find all places. Replace `<name>` with the name of the folder.

### 1. Generate the code

- [ ] Create `<name>/openapi-config.yml`, `<name>/templates` with the changed templates only, and `<name>/.openapi-generator-ignore` for all files that are written by hand.
- [ ] Add the generator with a fixed version to `GENERATORS` in `__scripts/src/generate.ts`. Prefer templates and only change the generated code in this script, if there is no other way.
- [ ] Generate the SDK twice. The second run must not change anything.

### 2. Check the features

- [ ] One client with the app name, the client ID, the client secret, an optional URL (default `https://cloud.squidex.io`) and custom headers. It replaces `$app$` in the paths.
- [ ] The token is cached, requested only once by concurrent requests, renewed before it expires and renewed once after a response with status 401.
- [ ] The five base types with a discriminator (`FieldPropertiesDto`, `RuleTriggerDto`, `FlowStepDto`, `RuleActionDto`, `EnrichedEventDto`) have one type per subtype and the discriminator is set automatically.
- [ ] Unknown subtypes and unknown properties from newer servers do not cause errors.
- [ ] `null` is kept in the localized default values, and `false` and `0` are sent to the server.
- [ ] Errors contain the status code and the body.
- [ ] Optional headers are sent with the name from `x-header-name`, for example `X-Flatten`, `X-Languages` and `X-Unpublished`.
- [ ] GraphQL queries work with variables, drafts and a language.
- [ ] Files can be uploaded and downloaded.

### 3. Add the tests

- [ ] Test each feature above. Use the same environment variables as the other SDKs (`CONFIG__SERVER__URL`, `CONFIG__WAIT`, ...).
- [ ] Run the tests with `__scripts/docker-compose.yml`, not only with your local Squidex.
- [ ] Install the package in an empty project and compile the examples from the README and the documentation.

### 4. Add the SDK to the scripts and workflows

- [ ] `__scripts/src/sdks.ts`: tag, mirror and version file. Set `mirrorTagPrefix`, if the package manager needs another format than `1.2.3`.
- [ ] `.github/workflows/sdk-test.yml`: matrix, setup and tests.
- [ ] `.github/workflows/sdk.yml`: options, tags and publishing. It must be possible to repeat a failed release.
- [ ] `.github/workflows/claude-daily-review.yml` and `.github/claude/settings-daily-review.json`: name, setup, test commands and permissions.
- [ ] Run `npm run lint` and `npm test` in `__scripts` and a dry run of the mirror: `node __scripts/src/mirror.ts <name> --dry-run`.

### 5. Write the documentation

- [ ] `<name>/README.md` with the note about the mirror, a badge, installation, usage, field types and errors, and `<name>/LICENSE`.
- [ ] `README.md` (SDKs, tests and number of mirrors), `../README.md`, `../CLAUDE.md` and `__spec/README.md`.
- [ ] `__spec/instructions/<name>.md` and `<name>.svg`, and the same content in `__spec/sdks.json`. The placeholders are `<APP_NAME>`, `<CLIENT_ID>`, `<CLIENT_SECRET>` and `<URL>`.
- [ ] Repository [squidex-docs2](https://github.com/Squidex/squidex-docs2): a new page in `docs/02-documentation/software-development-kits`, the table and the texts in the `README.md` of this folder, `docs/README.md` and `sidebars.js`.

### 6. Prepare the release

These steps need the permissions of a maintainer. Ask before you do them.

- [ ] Create the public repository `Squidex/sdk-<name>`. Do this before the changes are merged, because a release of all SDKs reads the tags of every mirror.
- [ ] Set the description `<Language> SDK for Squidex. Read-only mirror of Squidex/squidex-samples, folder sdks/<name>.`, use the link to this folder as website and turn off issues, wiki, projects and discussions.
- [ ] Give the token `MIRROR_TOKEN` access to the new repository.
- [ ] Set up the package registry, for example with a trusted publisher, and add it to the setup table in `README.md`.

### 7. Release

- [ ] Run the workflow **Release SDKs** with the new SDK, first with `dry_run`, then without.
- [ ] Install the published package and check the page of the package registry.
- [ ] Push the documentation after the release, because it links to the package.
- [ ] Check the instructions in the connect dialog of Squidex. They are visible as soon as `__spec` is pushed to `master`.
- [ ] Add a version of the starters for the new SDK, see `../starters`.
