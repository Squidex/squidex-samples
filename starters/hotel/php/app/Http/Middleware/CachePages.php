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

    // The file store never deletes expired pages, so every new query string would add a file.
    private const SLOTS = 1000;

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
        $hash = hash('sha256', json_encode([$versions, $request->getRequestUri()]));

        // Each address has a fixed slot and replaces the page of another address in the same slot.
        $key = 'page:'.(hexdec(substr($hash, 0, 8)) % self::SLOTS);

        $page = Cache::get($key);
        if ($page && $page['hash'] === $hash) {
            return response($page['content'])->header('Content-Type', $page['type']);
        }

        $response = $next($request);

        if ($response->getStatusCode() === 200) {
            $page = ['hash' => $hash, 'content' => $response->getContent(), 'type' => $response->headers->get('Content-Type')];

            Cache::put($key, $page, self::SECONDS);
        }

        return $response;
    }
}
