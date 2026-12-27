<?php

namespace App\Content;

use App\Data\Hotel;
use App\Data\Post;
use App\Site;
use Squidex\Client\Model\ContentDto;
use Squidex\Client\Model\ContentsDto;
use Squidex\Client\Model\QueryDto;
use Squidex\Client\SquidexClient;

class ContentService
{
    public function __construct(private readonly SquidexClient $client, private readonly Site $site) {}

    /** @return Hotel[] */
    public function getHotels(string $amenity = '', int $maxPrice = 0): array
    {
        $filters = [];

        if ($amenity) {
            $filters[] = ['path' => 'data.amenities.iv', 'op' => 'eq', 'value' => $amenity];
        }

        if ($maxPrice) {
            $filters[] = ['path' => 'data.priceFrom.iv', 'op' => 'le', 'value' => $maxPrice];
        }

        return $this->queryHotels([
            'q' => ['filter' => ['and' => $filters], 'sort' => [['path' => 'data.name.iv', 'order' => 'ascending']]],
        ]);
    }

    /**
     * @param  string[]  $ids
     * @return Hotel[]
     */
    public function getHotelsById(array $ids): array
    {
        return $ids ? $this->queryHotels(['ids' => $ids]) : [];
    }

    public function getHotel(string $slug): ?Hotel
    {
        $hotels = $this->queryHotels([
            'q' => ['filter' => ['path' => 'data.slug.iv', 'op' => 'eq', 'value' => $slug], 'take' => 1],
        ]);

        return $hotels[0] ?? null;
    }

    /** @return array{Post[], int} The posts of the page and the total number of posts. */
    public function getPosts(int $take, int $page = 1, string $category = '', string $exclude = '', string $search = ''): array
    {
        $filters = [];

        if ($category) {
            $filters[] = ['path' => 'data.category.iv', 'op' => 'eq', 'value' => $category];
        }

        if ($exclude) {
            $filters[] = ['path' => 'id', 'op' => 'ne', 'value' => $exclude];
        }

        $query = [
            'filter' => ['and' => $filters],
            'sort' => [['path' => 'data.published.iv', 'order' => 'descending']],
            'skip' => ($page - 1) * $take,
            'take' => $take,
        ];

        if ($search) {
            $query['fullText'] = $search;
        }

        $contents = $this->query('posts', ['q' => $query]);

        $posts = array_map(
            fn (ContentDto $x) => Post::create($x->getId(), $this->getEditToken($x), $x->getData(), $x->getData()->cover[0] ?? null),
            $contents->getItems(),
        );

        return [$posts, $contents->getTotal()];
    }

    /** @return object[] */
    public function getMenu(): array
    {
        return $this->queryPages(['filter' => ['path' => 'data.showInMenu.iv', 'op' => 'eq', 'value' => true]]);
    }

    /** @return object[] */
    public function getPages(): array
    {
        return $this->queryPages(['sort' => [['path' => 'data.slug.iv', 'order' => 'ascending']]]);
    }

    /** @return Hotel[] */
    private function queryHotels(array $query): array
    {
        return array_map(
            fn (ContentDto $x) => Hotel::create($x->getId(), $this->getEditToken($x), $x->getData(), $x->getData()->photos ?? []),
            $this->query('hotels', $query)->getItems(),
        );
    }

    /** @return object[] */
    private function queryPages(array $query): array
    {
        return array_map(
            fn (ContentDto $x) => (object) ['title' => $x->getData()->title ?? '', 'slug' => $x->getData()->slug ?? ''],
            $this->query('pages', ['q' => $query])->getItems(),
        );
    }

    private function query(string $schema, array $query): ContentsDto
    {
        return $this->client->contents()->getContentsPost(
            $schema,
            new QueryDto($query),
            // Returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
            flatten: true,
            languages: $this->site->locale,
            // Squidex also returns drafts when the value is false.
            unpublished: $this->site->isPreview ?: null,
        );
    }

    private function getEditToken(ContentDto $content): ?string
    {
        return $this->site->isPreview ? $content->getEditToken() : null;
    }
}
