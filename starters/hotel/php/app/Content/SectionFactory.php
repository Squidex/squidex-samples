<?php

namespace App\Content;

use App\Data\Hotel;
use App\Site;

/** Converts the components of pages and posts to the models of the views in "sections". */
class SectionFactory
{
    private const DEFAULT_POSTS_COUNT = 3;

    public function __construct(
        private readonly ContentService $contents,
        private readonly RichText $richText,
        private readonly Site $site,
    ) {}

    /** @return object[] */
    public function create(?array $sources): array
    {
        // The schema can get new components before the website supports them.
        return array_values(array_filter(array_map($this->toSection(...), $sources ?? [])));
    }

    private function toSection(object $source): ?object
    {
        $section = match ($source->__typename) {
            'GalleryComponent' => [
                'type' => 'gallery',
                'caption' => $source->caption,
                'images' => array_column($source->images ?? [], 'id'),
            ],
            'HeroComponent' => [
                'type' => 'hero',
                'title' => $source->title,
                'text' => $source->intro,
                'image' => $source->image[0]->id ?? null,
                'linkText' => $source->linkText,
                'linkUrl' => $this->getLocalLink($source->linkUrl),
            ],
            'HotelListComponent' => [
                'type' => 'hotel-list',
                'title' => $source->title,
                'hotels' => $this->toHotels($source->hotels),
            ],
            'LatestPostsComponent' => [
                'type' => 'latest-posts',
                'title' => $source->title,
                'posts' => $this->contents->getPosts($source->count ?: self::DEFAULT_POSTS_COUNT)[0],
            ],
            'OfferListComponent' => $this->toOfferList($source),
            'PhotoNotesComponent' => $this->toPhotoNotes($source),
            'QuoteComponent' => [
                'type' => 'quote',
                'text' => $source->quote,
                'source' => $source->source,
            ],
            'TextComponent' => [
                'type' => 'text',
                'parts' => $this->richText->getParts($source->content->text ?? '', $this->toHotels($source->content->contents ?? [])),
            ],
            default => null,
        };

        return $section ? (object) $section : null;
    }

    /** The list is hidden, when there are no offers. */
    private function toOfferList(object $source): ?array
    {
        $offers = $this->contents->getOffers();
        $hotels = $this->contents->getHotelsById(array_values(array_unique(array_merge(...array_column($offers, 'hotelIds')))));

        foreach ($offers as $offer) {
            $offer->hotels = array_filter($hotels, fn ($x) => in_array($x->id, $offer->hotelIds, true));
        }

        return $offers ? ['type' => 'offer-list', 'title' => $source->title, 'offers' => $offers] : null;
    }

    /** The structure of the photo is defined by public/editor/photo-notes.html. */
    private function toPhotoNotes(object $source): array
    {
        $image = $source->photo->image ?? '';
        $notes = $source->photo->notes ?? [];

        // References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
        $ids = array_values(array_unique(array_filter(array_map(fn ($x) => $x->hotel->id ?? null, $notes))));
        $hotels = array_column($this->contents->getHotelsById($ids), null, 'id');

        return [
            'type' => 'photo-notes',
            'title' => $source->title,
            'image' => $image,
            'anchor' => 'note-'.substr($image, 0, 8),
            'notes' => array_map(fn ($x) => (object) [
                'x' => $x->x ?? 0,
                'y' => $x->y ?? 0,
                'title' => $x->title ?? '',
                'text' => $x->text ?? '',
                'hotel' => $hotels[$x->hotel->id ?? ''] ?? null,
            ], $notes),
        ];
    }

    /** @return Hotel[] */
    private function toHotels(?array $sources): array
    {
        return array_map(Hotel::fromGraphQl(...), $sources ?? []);
    }

    private function getLocalLink(?string $url): ?string
    {
        return str_starts_with($url ?? '', '/') ? "/{$this->site->locale}$url" : $url;
    }
}
