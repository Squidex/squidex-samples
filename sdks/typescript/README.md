# Squidex TypeScript SDK

> [!NOTE]
> **[Squidex/sdk-node](https://github.com/Squidex/sdk-node) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/typescript](https://github.com/Squidex/squidex-samples/tree/master/sdks/typescript). Please open issues and pull requests there.

[![npm](https://img.shields.io/npm/v/@squidex/squidex)](https://www.npmjs.com/package/@squidex/squidex)

The official TypeScript SDK for [Squidex](https://squidex.io), the open source headless CMS. Works in Node.js and in the browser and requires TypeScript 4.5 or newer.

## Installation

```bash
npm install @squidex/squidex
```

## Usage

Create a client in the settings of your app and use its ID and secret:

```typescript
import { SquidexClient } from '@squidex/squidex';

const client = new SquidexClient({
    appName: 'my-app',
    clientId: 'my-app:default',
    clientSecret: 'client-secret',
    // url: 'https://your.squidex-deployment',
});

const posts = await client.contents.getContents('blog');

for (const post of posts.items) {
    console.log(post.id);
}
```

In ESM projects, enable [esModuleInterop](https://www.typescriptlang.org/tsconfig#esModuleInterop) in your `tsconfig.json`, because the SDK is published as CommonJS.

The access token is kept in memory. Use the `tokenStore` option with `new StorageTokenStore()` to keep it in the local storage of the browser.

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

GraphQL returns contents with their references in one request:

```typescript
const result = await client.contents.postGraphQL({
    body: {
        query: 'query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }',
        variables: { top: 5 },
    },
    languages: 'en',
});

for (const post of result.data.queryBlogContents) {
    console.log(post.flatData.title);
}
```

Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished: true` to get drafts.

## Handling errors

The SDK throws a `SquidexError` when the API returns an error:

```typescript
import { SquidexError, SquidexNotFoundError } from '@squidex/squidex';

try {
    await client.schemas.getSchema('blog');
} catch (error) {
    if (error instanceof SquidexNotFoundError) {
        console.log('The schema does not exist.');
    } else if (error instanceof SquidexError) {
        console.log(error.statusCode, error.message);
    }
}
```

| Status code | Error                         |
| ----------- | ----------------------------- |
| 400         | `SquidexBadRequestError`      |
| 401         | `SquidexUnauthorizedError`    |
| 403         | `SquidexForbiddenError`       |
| 404         | `SquidexNotFoundError`        |
| 409         | `SquidexConflictError`        |
| 413         | `SquidexContentTooLargeError` |
| 500         | `SquidexInternalServerError`  |

## Documentation

* [TypeScript SDK](https://docs.squidex.io/02-documentation/software-development-kits/typescript)
* [API reference](https://cloud.squidex.io/api/docs)

## Changes in 2.0

Version 1.x was generated with Fern. Since version 2.0 the SDK is generated with the [OpenAPI Generator](https://openapi-generator.tech), therefore some method signatures are different.

## Custom templates

The folder `templates` contains changed templates of the OpenAPI Generator:

* `apis.mustache`: Uses `x-method-name` and `x-header-name` for the names of methods and headers.
* `models.mustache`: Has no rules for tslint and eslint.
* `modelGeneric.mustache`: Has methods to test for derived types with discriminators.
* `modelEnum.mustache`: Has an underscore for the unused variable `ignoreDiscriminator`.
* `runtime.mustache`: Forwards exceptions without changing them.

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
