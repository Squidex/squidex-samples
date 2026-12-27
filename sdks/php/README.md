# Squidex PHP SDK

> [!NOTE]
> **[Squidex/sdk-php](https://github.com/Squidex/sdk-php) is a read-only mirror.** The SDK is developed in the main repository [Squidex/squidex-samples](https://github.com/Squidex/squidex-samples), in the folder [sdks/php](https://github.com/Squidex/squidex-samples/tree/master/sdks/php). Please open issues and pull requests there.

[![Packagist](https://img.shields.io/packagist/v/squidex/squidex)](https://packagist.org/packages/squidex/squidex)

The official PHP SDK for [Squidex](https://squidex.io), the open source headless CMS. Requires PHP 7.4 or newer.

## Installation

```bash
composer require squidex/squidex
```

## Usage

Create a client in the settings of your app and use its ID and secret:

```php
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

require_once __DIR__ . '/vendor/autoload.php';

$config = new Configuration();
$config->setAppName('my-app');
$config->setClientId('my-app:default');
$config->setClientSecret('client-secret');
// $config->setHost('https://your.squidex-deployment');

$client = new SquidexClient($config);

$posts = $client->contents()->getContents('blog');

foreach ($posts->getItems() as $post) {
    echo $post->getId() . PHP_EOL;
}
```

The default URL is `https://cloud.squidex.io`. Set the URL if you host Squidex yourself.

GraphQL returns contents with their references in one request:

```php
$result = $client->contents()->postGraphQL(
    body: [
        'query' => 'query($top: Int!) { queryBlogContents(top: $top) { id flatData { title } } }',
        'variables' => ['top' => 5],
    ],
    languages: 'en',
);

foreach ($result->data->queryBlogContents as $post) {
    echo $post->flatData->title . PHP_EOL;
}
```

Errors in the query do not throw an exception. They are returned as `errors`. Use `unpublished: true` to get drafts.

## Handling errors

The SDK throws an `ApiException` when the API returns an error:

```php
use Squidex\Client\ApiException;

try {
    $client->schemas()->getSchema('blog');
} catch (ApiException $e) {
    echo $e->getCode() . ': ' . $e->getMessage() . PHP_EOL;
}
```

## Documentation

* [PHP SDK](https://docs.squidex.io/02-documentation/software-development-kits/php)
* [API reference](https://cloud.squidex.io/api/docs)

## Changes in 2.0

* Many methods to query contents have the new parameter `partitions`. Check calls that pass the parameters after `languages` by position.
* The methods `comments` and `notifications` have been removed, because Squidex does not have these endpoints anymore.
* The method `TeamsApi` has been renamed to `teams`.

## Contributing

Most of the code is generated from the [OpenAPI specification](https://github.com/Squidex/sdk-specs) of Squidex. Read [how the SDKs are generated, tested and released](https://github.com/Squidex/squidex-samples/tree/master/sdks#readme) and open your pull request in [squidex-samples](https://github.com/Squidex/squidex-samples).

## License

[MIT](LICENSE)
