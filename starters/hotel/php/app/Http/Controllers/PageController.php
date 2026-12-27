<?php

namespace App\Http\Controllers;

use App\Content\BookingService;
use App\Content\ContentService;
use App\Content\GraphQlService;
use App\Content\RichText;
use App\Site;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Validator;
use Throwable;

class PageController
{
    private const AMENITIES = ['breakfast', 'dogs', 'parking', 'pool', 'restaurant', 'sauna'];

    private const CATEGORIES = ['design', 'food', 'places'];

    private const HOTEL_PRICES = [175, 200, 250];

    private const MAX_PAGE = 10_000;

    private const MAX_SEARCH_LENGTH = 100;

    private const POSTS_PER_PAGE = 4;

    public function __construct(
        private readonly BookingService $bookings,
        private readonly ContentService $contents,
        private readonly GraphQlService $graphQl,
        private readonly RichText $richText,
        private readonly Site $site,
    ) {}

    public function content(string $locale, string $slug = ''): Response|RedirectResponse
    {
        // The start page has its own address.
        if ($slug === 'home') {
            return redirect("/$locale");
        }

        $page = $this->graphQl->getPage($slug ?: 'home') ?? abort(404);

        return $this->page('content', $page->title, $page->description, data: ['page' => $page]);
    }

    public function hotels(Request $request): Response
    {
        // Ignore unknown values, because they come from the address.
        $amenity = $this->getOption($request, 'amenity', self::AMENITIES);
        $maxPrice = (int) $this->getOption($request, 'maxPrice', self::HOTEL_PRICES);

        return $this->page('hotels', __('hotels.title'), __('hotels.intro'), data: [
            'amenities' => $this->getLabels('amenities', self::AMENITIES),
            'amenity' => $amenity,
            'hotels' => $this->contents->getHotels($amenity, $maxPrice),
            'maxPrice' => $maxPrice,
            'prices' => self::HOTEL_PRICES,
        ]);
    }

    public function hotel(Request $request, string $locale, string $slug): Response
    {
        return $this->hotelPage($slug, ['guests' => '2'], isSent: $request->query('sent') === 'true');
    }

    public function requestBooking(Request $request, string $locale, string $slug): Response|RedirectResponse
    {
        $validator = Validator::make($request->post(), BookingService::RULES);

        if ($validator->fails()) {
            return $this->hotelPage($slug, $request->post(), $validator->errors()->keys());
        }

        $hotel = $this->contents->getHotel($slug) ?? abort(404);

        try {
            $this->bookings->create($hotel, $validator->validated());
        } catch (Throwable $exception) {
            report($exception);

            return $this->hotelPage($slug, $request->post(), hasFailed: true);
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return redirect("/$locale/hotels/".rawurlencode($slug).'?sent=true#booking', 303);
    }

    public function journal(Request $request): Response
    {
        // Ignore unknown values, because they come from the address.
        $category = $this->getOption($request, 'category', self::CATEGORIES);
        $page = min(max((int) $this->getText($request, 'page'), 1), self::MAX_PAGE);
        $search = mb_substr($this->getText($request, 'search'), 0, self::MAX_SEARCH_LENGTH);

        [$posts, $total] = $this->contents->getPosts(self::POSTS_PER_PAGE, $page, $category, search: $search);

        $categoryLinks = [];
        foreach (['' => __('journal.all'), ...$this->getLabels('categories', self::CATEGORIES)] as $key => $label) {
            $categoryLinks[] = (object) [
                'url' => $this->getJournalUrl($key, $search),
                'label' => $label,
                'isActive' => $key === $category,
            ];
        }

        return $this->page('journal', __('journal.title'), __('journal.intro'), data: [
            'category' => $category,
            'categoryLinks' => $categoryLinks,
            'newerUrl' => $page > 1 ? $this->getJournalUrl($category, $search, $page - 1) : null,
            'olderUrl' => $page * self::POSTS_PER_PAGE < $total ? $this->getJournalUrl($category, $search, $page + 1) : null,
            'posts' => $posts,
            'search' => $search,
        ]);
    }

    public function post(string $locale, string $slug): Response
    {
        $data = $this->graphQl->getPost($slug) ?? abort(404);

        return $this->page('post', $data['post']->title, $data['post']->summary, $data['post']->photo, $data);
    }

    public function notFound(): Response
    {
        return $this->page('not-found', __('notFound.title'), data: ['isNotFound' => true])->setStatusCode(404);
    }

    /** Adds the language of the browser to addresses without language. */
    public function redirectToLocale(Request $request): RedirectResponse
    {
        $path = $request->path();

        if (in_array($request->segment(1), [...Site::LOCALES, 'api'], true) || str_contains($path, '.')) {
            abort(404);
        }

        $locale = $request->getPreferredLanguage(Site::LOCALES);
        $query = $request->getQueryString();

        return redirect(rtrim("/$locale/$path", '/').($query ? "?$query" : ''));
    }

    /**
     * @param  array<string, string|null>  $booking
     * @param  string[]  $errors
     */
    private function hotelPage(string $slug, array $booking, array $errors = [], bool $hasFailed = false, bool $isSent = false): Response
    {
        $hotel = $this->contents->getHotel($slug) ?? abort(404);

        $fields = [];
        foreach (BookingService::TYPES as $name => $type) {
            $fields[] = (object) [
                'name' => $name,
                'type' => $type,
                'value' => $booking[$name] ?? '',
                'hasError' => in_array($name, $errors, true),
            ];
        }

        return $this->page('hotel', $hotel->name, $hotel->summary, $hotel->photo, [
            'fields' => $fields,
            'hasFailed' => $hasFailed,
            'hotel' => $hotel,
            'isSent' => $isSent,
            'message' => $booking['message'] ?? '',
            'parts' => $this->richText->getParts($hotel->description),
        ]);
    }

    /** @param  array<string, mixed>  $data */
    private function page(string $view, string $title, ?string $description = null, ?string $image = null, array $data = []): Response
    {
        return response()->view("pages.$view", [
            'description' => $description,
            'image' => $image,
            'isNotFound' => false,
            'title' => $title,
            ...$data,
        ]);
    }

    private function getJournalUrl(string $category, string $search, int $page = 1): string
    {
        $query = http_build_query(array_filter(['category' => $category, 'page' => $page > 1 ? $page : null, 'search' => $search]));

        return "/{$this->site->locale}/journal".($query ? "?$query" : '');
    }

    /**
     * @param  string[]  $keys
     * @return array<string, string>
     */
    private function getLabels(string $group, array $keys): array
    {
        return array_combine($keys, array_map(fn ($key) => __("$group.$key"), $keys));
    }

    private function getOption(Request $request, string $name, array $options): string
    {
        $value = $this->getText($request, $name);

        return in_array($value, array_map(strval(...), $options), true) ? $value : '';
    }

    private function getText(Request $request, string $name): string
    {
        // The value is an array when the address contains brackets.
        $value = $request->query($name);

        return is_string($value) ? $value : '';
    }
}
