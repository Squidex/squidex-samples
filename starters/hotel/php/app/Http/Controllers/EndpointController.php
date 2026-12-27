<?php

namespace App\Http\Controllers;

use App\Content\ContentService;
use App\Http\Middleware\CachePages;
use App\Site;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class EndpointController
{
    public function __construct(private readonly ContentService $contents, private readonly Site $site) {}

    /** Called by the rule "Update website" in Squidex when a content has been changed. */
    public function revalidate(Request $request): JsonResponse
    {
        $signature = base64_encode(hash('sha256', $request->getContent().config('website.revalidate_secret'), binary: true));

        abort_unless(hash_equals($signature, $request->header('X-Signature', '')), 401);

        $schema = json_decode($request->getContent(), flags: JSON_THROW_ON_ERROR)->schema;
        CachePages::remove($schema);

        return response()->json(['revalidated' => $schema]);
    }

    public function editorSdk(): RedirectResponse
    {
        return redirect($this->site->squidexUrl.'/scripts/editor-sdk.js');
    }

    public function feed(): Response
    {
        [$posts] = $this->contents->getPosts(take: 20);

        return response()->view('feed', ['posts' => $posts])->header('Content-Type', 'application/rss+xml; charset=utf-8');
    }

    public function sitemap(): Response
    {
        [$posts] = $this->contents->getPosts(take: 200);

        $hotelSlugs = array_column($this->contents->getHotels(), 'slug', 'id');
        $rooms = array_filter($this->contents->getRooms(), fn ($x) => isset($hotelSlugs[$x->hotelId]));

        // The slugs are the same for all languages.
        $paths = [
            '/destinations',
            '/hotels',
            '/journal',
            ...array_map(fn ($x) => $x->slug === 'home' ? '' : "/$x->slug", $this->contents->getPages()),
            ...array_map(fn ($x) => "/destinations/$x->slug", $this->contents->getDestinations()),
            ...array_map(fn ($x) => "/hotels/$x", array_values($hotelSlugs)),
            ...array_map(fn ($x) => "/hotels/{$hotelSlugs[$x->hotelId]}/rooms/$x->slug", array_values($rooms)),
            ...array_map(fn ($x) => "/journal/$x->slug", $posts),
        ];

        return response()->view('sitemap', ['paths' => $paths])->header('Content-Type', 'application/xml; charset=utf-8');
    }
}
