<?php

use App\Http\Controllers\PageController;
use App\Http\Middleware\CachePages;
use App\Http\Middleware\SetSite;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php')
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(SetSite::class);

        // The website has no login, therefore it does not need sessions and CSRF tokens and all pages can be cached.
        $middleware->group('web', []);

        $middleware->alias(['cached' => CachePages::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(fn (NotFoundHttpException $exception) => app(PageController::class)->notFound());
    })
    ->create();
