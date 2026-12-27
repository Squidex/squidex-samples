<?php

namespace App\Providers;

use App\Content\ContentService;
use App\Site;
use Illuminate\Support\Facades\View;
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

    public function boot(): void
    {
        View::composer('*', fn ($view) => $view->with('site', app(Site::class)));

        View::composer('layout', fn ($view) => $view->with([
            'menu' => app(ContentService::class)->getMenu(),
            'settings' => app(ContentService::class)->getSettings(),
            // Browsers load the styles again, when they have been changed.
            'styleVersion' => hash_file('xxh3', public_path('css/site.css')),
        ]));
    }
}
