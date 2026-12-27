### Install the SDK

The SDK is available on [Packagist](https://packagist.org/packages/squidex/squidex). You can install it with:

```
composer require squidex/squidex
```

### Create a client

```php
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

require_once __DIR__ . '/vendor/autoload.php';

$config = new Configuration();
$config->setAppName('<APP_NAME>');
$config->setClientId('<CLIENT_ID>');
$config->setClientSecret('<CLIENT_SECRET>');
$config->setHost('<URL>');

$client = new SquidexClient($config);
```

The URL is optional if you are using Squidex Cloud.
