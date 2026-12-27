<?php

namespace App\Http\Controllers;

use App\Content\BookingService;
use App\Content\ContentService;
use App\Content\HotelService;
use App\Content\ReviewService;
use App\Content\RichText;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Validator;
use Throwable;

class HotelController extends Controller
{
    private const PRICES = [175, 200, 250];

    public function __construct(
        private readonly BookingService $bookings,
        private readonly ContentService $contents,
        private readonly HotelService $hotels,
        private readonly ReviewService $reviews,
        private readonly RichText $richText,
    ) {}

    public function hotels(Request $request): Response
    {
        $amenities = $this->contents->getAmenities();

        // The address contains the slug, but hotels reference the ID. Unknown values are ignored.
        $amenity = array_find($amenities, fn ($x) => $x->slug === $this->getText($request, 'amenity'));
        $maxPrice = (int) $this->getOption($request, 'maxPrice', self::PRICES);

        return $this->page('hotels', __('hotels.title'), __('hotels.intro'), data: [
            'amenities' => $amenities,
            'amenity' => $amenity,
            'hotels' => $this->contents->getHotels($amenity->id ?? '', $maxPrice),
            'maxPrice' => $maxPrice,
            'prices' => self::PRICES,
        ]);
    }

    public function hotel(Request $request, string $locale, string $slug): Response
    {
        return $this->hotelPage(
            $slug,
            $this->getBookingForm(isSent: $request->query('sent') === 'true'),
            $this->getReviewForm(isSent: $request->query('reviewed') === 'true'),
        );
    }

    /** Both forms are sent to the address of the page. */
    public function submit(Request $request, string $locale, string $slug): Response|RedirectResponse
    {
        return $request->query('form') === 'review'
            ? $this->sendReview($request, $locale, $slug)
            : $this->requestBooking($request, $locale, $slug);
    }

    public function room(Request $request, string $locale, string $slug, string $room): Response|RedirectResponse
    {
        $page = $this->roomPage($slug, $room, $this->getBookingForm(isSent: $request->query('sent') === 'true'));
        if ($page) {
            return $page;
        }

        // The preview button in Squidex only knows the ID of the hotel.
        [$hotel] = $this->contents->getHotelsById([$slug]) ?: abort(404);

        return redirect("/$locale/hotels/$hotel->slug/rooms/".rawurlencode($room));
    }

    public function requestRoom(Request $request, string $locale, string $slug, string $room): Response|RedirectResponse
    {
        $validator = Validator::make($request->post(), BookingService::RULES);

        if ($validator->fails()) {
            return $this->roomPage($slug, $room, $this->getBookingForm($request->post(), $validator->errors()->keys())) ?? abort(404);
        }

        $details = $this->hotels->getRoom($slug, $room) ?? abort(404);

        try {
            $this->bookings->create($details['hotel'], $details['room'], $validator->validated());
        } catch (Throwable $exception) {
            report($exception);

            return $this->roomPage($slug, $room, $this->getBookingForm($request->post(), hasFailed: true)) ?? abort(404);
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return redirect("/$locale/hotels/".rawurlencode($slug).'/rooms/'.rawurlencode($room).'?sent=true#booking', 303);
    }

    private function requestBooking(Request $request, string $locale, string $slug): Response|RedirectResponse
    {
        $validator = Validator::make($request->post(), BookingService::RULES);

        if ($validator->fails()) {
            return $this->hotelPage($slug, $this->getBookingForm($request->post(), $validator->errors()->keys()), $this->getReviewForm());
        }

        $hotel = $this->contents->getHotel($slug) ?? abort(404);

        try {
            $this->bookings->create($hotel, null, $validator->validated());
        } catch (Throwable $exception) {
            report($exception);

            return $this->hotelPage($slug, $this->getBookingForm($request->post(), hasFailed: true), $this->getReviewForm());
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return redirect("/$locale/hotels/".rawurlencode($slug).'?sent=true#booking', 303);
    }

    private function sendReview(Request $request, string $locale, string $slug): Response|RedirectResponse
    {
        $validator = Validator::make($request->post(), ReviewService::RULES);

        if ($validator->fails()) {
            return $this->hotelPage($slug, $this->getBookingForm(), $this->getReviewForm($request->post(), $validator->errors()->keys()));
        }

        $hotel = $this->contents->getHotel($slug) ?? abort(404);

        try {
            $this->reviews->create($hotel, $validator->validated());
        } catch (Throwable $exception) {
            report($exception);

            return $this->hotelPage($slug, $this->getBookingForm(), $this->getReviewForm($request->post(), hasFailed: true));
        }

        return redirect("/$locale/hotels/".rawurlencode($slug).'?reviewed=true#reviews', 303);
    }

    private function hotelPage(string $slug, object $booking, object $review): Response
    {
        $data = $this->hotels->getHotel($slug) ?? abort(404);
        $hotel = $data['hotel'];

        return $this->page('hotel', $hotel->name, $hotel->summary, $hotel->photo, [
            ...$data,
            'booking' => $booking,
            'parts' => $this->richText->getParts($hotel->description),
            'review' => $review,
        ]);
    }

    private function roomPage(string $slug, string $roomSlug, object $booking): ?Response
    {
        $data = $this->hotels->getRoom($slug, $roomSlug);
        if (! $data) {
            return null;
        }

        ['hotel' => $hotel, 'room' => $room] = $data;

        return $this->page('room', "$room->name, $hotel->name", $hotel->summary, $room->photo, [
            ...$data,
            'booking' => $booking,
            'links' => ['hotels' => __('hotels.title'), "hotels/$hotel->slug" => $hotel->name],
            'parts' => $this->richText->getParts($room->description),
        ]);
    }

    /**
     * @param  array<string, string|null>  $values
     * @param  string[]  $errors
     */
    private function getBookingForm(array $values = ['guests' => '2'], array $errors = [], bool $hasFailed = false, bool $isSent = false): object
    {
        $fields = [];
        foreach (BookingService::TYPES as $name => $type) {
            $fields[] = (object) [
                'name' => $name,
                'type' => $type,
                'value' => $values[$name] ?? '',
                'hasError' => in_array($name, $errors, true),
            ];
        }

        return (object) ['fields' => $fields, 'hasFailed' => $hasFailed, 'isSent' => $isSent, 'message' => $values['message'] ?? ''];
    }

    /**
     * @param  array<string, string|null>  $values
     * @param  string[]  $errors
     */
    private function getReviewForm(array $values = [], array $errors = [], bool $hasFailed = false, bool $isSent = false): object
    {
        return (object) [
            'errors' => $errors,
            'hasFailed' => $hasFailed,
            'isOpen' => $errors || $hasFailed || $isSent,
            'isSent' => $isSent,
            'name' => $values['name'] ?? '',
            'rating' => $values['rating'] ?? '',
            'text' => $values['text'] ?? '',
        ];
    }
}
