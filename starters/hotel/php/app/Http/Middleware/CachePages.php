<?php

namespace App\Http\Middleware;

use App\Preview;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/** Stores the response until one of the schemas has been changed. */
class CachePages
{
    // Load changes at least once per minute, or earlier when Squidex calls /api/revalidate.
    private const SECONDS = 60;

    public static function remove(string $schema): void
    {
        Cache::forever("version:$schema", Str::uuid()->toString());
    }

    public function handle(Request $request, Closure $next, string ...$schemas): Response
    {
        // Drafts must never be stored in the cache or replaced by cached pages.
        if (Preview::isActive($request)) {
            $response = $next($request);
            $response->headers->set('Cache-Control', 'no-store');

            return $response;
        }

        // A changed content creates a new version, so that older pages are not found anymore.
        $versions = array_map(fn ($schema) => Cache::get("version:$schema"), $schemas);
        $key = 'page:'.hash('sha256', json_encode([$versions, $request->getRequestUri()]));

        $page = Cache::get($key);
        if ($page) {
            return response($page['content'])->header('Content-Type', $page['type']);
        }

        $response = $next($request);

        if ($response->getStatusCode() === 200) {
            $page = ['content' => $response->getContent(), 'type' => $response->headers->get('Content-Type')];

            Cache::put($key, $page, self::SECONDS);
        }

        return $response;
    }
}
