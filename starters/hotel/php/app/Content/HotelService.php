<?php

namespace App\Content;

/** Loads everything that belongs to a hotel or room. */
class HotelService
{
    public function __construct(private readonly ContentService $contents) {}

    /** @return array<string, mixed>|null */
    public function getHotel(string $slug): ?array
    {
        $hotel = $this->contents->getHotel($slug);
        if (! $hotel) {
            return null;
        }

        $reviews = $this->contents->getReviews($hotel->id);

        return [
            'hotel' => $hotel,
            'amenities' => array_filter($this->contents->getAmenities(), fn ($x) => in_array($x->id, $hotel->amenityIds, true)),
            'destination' => array_find($this->contents->getDestinations(), fn ($x) => $x->id === $hotel->destinationId),
            'offers' => $this->contents->getOffers($hotel->id),
            'rating' => $this->getRating($reviews),
            'reviews' => $reviews,
            'rooms' => $this->contents->getRooms($hotel->id),
        ];
    }

    /** @return array<string, mixed>|null */
    public function getRoom(string $hotelSlug, string $roomSlug): ?array
    {
        $hotel = $this->contents->getHotel($hotelSlug);
        if (! $hotel) {
            return null;
        }

        // Search only in the rooms of this hotel, because the address could contain the room of another hotel.
        $rooms = $this->contents->getRooms($hotel->id);
        $room = array_find($rooms, fn ($x) => $x->slug === $roomSlug);

        return $room ? ['hotel' => $hotel, 'room' => $room, 'others' => array_filter($rooms, fn ($x) => $x !== $room)] : null;
    }

    /** The average of all published reviews. */
    private function getRating(array $reviews): ?object
    {
        $count = count($reviews);

        return $count ? (object) ['average' => array_sum(array_column($reviews, 'rating')) / $count, 'count' => $count] : null;
    }
}
