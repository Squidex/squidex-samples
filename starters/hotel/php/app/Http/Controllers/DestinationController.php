<?php

namespace App\Http\Controllers;

use App\Content\ContentService;
use App\Content\GraphQlService;
use Illuminate\Http\Response;

class DestinationController extends Controller
{
    public function __construct(private readonly ContentService $contents, private readonly GraphQlService $graphQl) {}

    public function destinations(): Response
    {
        return $this->page('destinations', __('destinations.title'), __('destinations.intro'), data: [
            'destinations' => $this->getTree($this->contents->getDestinations()),
        ]);
    }

    public function destination(string $locale, string $slug): Response
    {
        $destination = $this->graphQl->getDestination($slug) ?? abort(404);

        $links = ['destinations' => __('destinations.title')];
        foreach ($destination->path as $parent) {
            $links["destinations/$parent->slug"] = $parent->name;
        }

        return $this->page('destination', $destination->name, $destination->summary, $destination->photo, [
            'destination' => $destination,
            'links' => $links,
        ]);
    }

    /** @return object[] The destinations below the parent with their own children. */
    private function getTree(array $destinations, ?string $parentId = null): array
    {
        $children = array_filter($destinations, fn ($x) => $x->parentId === $parentId);

        foreach ($children as $child) {
            $child->children = $this->getTree($destinations, $child->id);
        }

        return $children;
    }
}
