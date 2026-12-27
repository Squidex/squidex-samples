<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Squidex\Client\Configuration;
use Squidex\Client\SquidexClient;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(SquidexClient::class, function () {
            $config = new Configuration;
            $config->setAppName(config('squidex.app_name'));
            $config->setClientId(config('squidex.client_id'));
            $config->setClientSecret(config('squidex.client_secret'));
            $config->setHost(config('squidex.url'));

            return new SquidexClient($config);
        });
    }
}
