<?php

namespace App\Content;

use App\Data\Hotel;
use App\Data\Post;
use App\Data\Room;
use App\Site;
use Illuminate\Support\Carbon;
use Squidex\Client\Model\ContentDto;
use Squidex\Client\Model\ContentsDto;
use Squidex\Client\Model\QueryDto;
use Squidex\Client\SquidexClient;

class ContentService
{
    public function __construct(private readonly SquidexClient $client, private readonly Site $site) {}

    /** @return Hotel[] */
    public function getHotels(string $amenityId = '', int $maxPrice = 0): array
    {
        $filters = [];

        if ($amenityId) {
            $filters[] = ['path' => 'data.amenities.iv', 'op' => 'eq', 'value' => $amenityId];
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

    /** @return object[] */
    public function getAmenities(): array
    {
        return $this->queryAll('amenities', ['sort' => [['path' => 'data.slug.iv', 'order' => 'ascending']]], fn ($id, $token, $data) => (object) [
            'id' => $id,
            'name' => $data->name ?? '',
            'slug' => $data->slug ?? '',
        ]);
    }

    /** @return object[] */
    public function getDestinations(): array
    {
        return $this->queryAll('destinations', ['sort' => [['path' => 'data.slug.iv', 'order' => 'ascending']]], fn ($id, $token, $data) => (object) [
            'id' => $id,
            'editToken' => $token,
            'name' => $data->name ?? '',
            'slug' => $data->slug ?? '',
            'summary' => $data->summary ?? '',
            'parentId' => $data->parent[0] ?? null,
        ]);
    }

    /** @return object[] Only the offers that are valid today, for one hotel or for all. */
    public function getOffers(string $hotelId = ''): array
    {
        $today = Carbon::now('UTC')->format('Y-m-d').'T00:00:00Z';

        $filters = [
            ['path' => 'data.validFrom.iv', 'op' => 'le', 'value' => $today],
            ['or' => [
                ['path' => 'data.validTo.iv', 'op' => 'empty'],
                ['path' => 'data.validTo.iv', 'op' => 'ge', 'value' => $today],
            ]],
        ];

        if ($hotelId) {
            $filters[] = ['path' => 'data.hotels.iv', 'op' => 'eq', 'value' => $hotelId];
        }

        $query = ['filter' => ['and' => $filters], 'sort' => [['path' => 'data.discount.iv', 'order' => 'descending']]];

        return $this->queryAll('offers', $query, fn ($id, $token, $data) => (object) [
            'editToken' => $token,
            'title' => $data->title ?? '',
            'text' => $data->text ?? '',
            'discount' => $data->discount ?? 0,
            'validTo' => isset($data->validTo) ? Carbon::parse($data->validTo) : null,
            'hotelIds' => $data->hotels ?? [],
            // Only used in the list for all hotels.
            'hotels' => [],
        ]);
    }

    /** @return object[] Visitors create reviews as drafts, so only the published ones are returned. */
    public function getReviews(string $hotelId): array
    {
        $query = [
            'filter' => ['path' => 'data.hotel.iv', 'op' => 'eq', 'value' => $hotelId],
            'sort' => [['path' => 'created', 'order' => 'descending']],
        ];

        return $this->queryAll('reviews', $query, fn ($id, $token, $data) => (object) [
            'editToken' => $token,
            'name' => $data->name ?? '',
            'rating' => $data->rating ?? 0,
            'text' => $data->text ?? '',
        ]);
    }

    /** @return Room[] The rooms of one hotel or of all. */
    public function getRooms(string $hotelId = ''): array
    {
        $filters = $hotelId ? [['path' => 'data.hotel.iv', 'op' => 'eq', 'value' => $hotelId]] : [];

        return $this->queryAll('rooms', [
            'filter' => ['and' => $filters],
            'sort' => [['path' => 'data.price.iv', 'order' => 'ascending']],
        ], Room::create(...));
    }

    /** The schema is a singleton, so there is always exactly one content. */
    public function getSettings(): object
    {
        return $this->queryAll('settings', ['take' => 1], fn ($id, $token, $data) => (object) [
            'name' => $data->name ?? '',
            'logo' => $data->logo[0] ?? null,
            'footer' => $data->footer ?? '',
            'email' => $data->email ?? '',
            'phone' => $data->phone ?? '',
            'address' => $data->address ?? '',
            'links' => $data->links ?? [],
        ])[0];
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
        return $this->queryAll('pages', $query, fn ($id, $token, $data) => (object) [
            'title' => $data->title ?? '',
            'slug' => $data->slug ?? '',
        ]);
    }

    /** @param  callable(string, ?string, object): object  $convert  Gets the ID, the edit token and the data. */
    private function queryAll(string $schema, array $query, callable $convert): array
    {
        return array_map(
            fn (ContentDto $x) => $convert($x->getId(), $this->getEditToken($x), $x->getData()),
            $this->query($schema, ['q' => $query])->getItems(),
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
