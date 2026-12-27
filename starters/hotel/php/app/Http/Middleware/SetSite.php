<?php

namespace App\Http\Middleware;

use App\Preview;
use App\Site;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetSite
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->segment(1);
        $path = '';

        if (in_array($locale, Site::LOCALES, true)) {
            $path = rtrim(substr($request->getPathInfo(), strlen("/$locale")), '/');
        } else {
            $locale = 'en';
        }

        app()->instance(Site::class, new Site($locale, $path, Preview::isActive($request)));
        app()->setLocale($locale);

        return $next($request);
    }
}
