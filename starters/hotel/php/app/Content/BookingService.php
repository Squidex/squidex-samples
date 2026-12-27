<?php

namespace App\Content;

use App\Data\Hotel;
use App\Data\Room;
use App\Site;
use Squidex\Client\SquidexClient;

class BookingService
{
    private const MAX_MESSAGE_LENGTH = 2000;

    public const RULES = [
        'name' => ['required', 'string', 'max:100'],
        'email' => ['required', 'string', 'email:filter'],
        'arrival' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
        'departure' => ['required', 'date_format:Y-m-d', 'after:arrival'],
        'guests' => ['required', 'integer', 'between:1,8'],
        'message' => ['nullable', 'string'],
        // People do not see this field, so only bots fill it.
        'website' => ['nullable', 'string'],
    ];

    public const TYPES = [
        'name' => 'text',
        'email' => 'email',
        'arrival' => 'date',
        'departure' => 'date',
        'guests' => 'number',
    ];

    public function __construct(private readonly SquidexClient $client, private readonly Site $site) {}

    /**
     * @param  Room|null  $room  Empty, when the request is for any room of the hotel.
     * @param  array<string, string|null>  $booking
     */
    public function create(Hotel $hotel, ?Room $room, array $booking): void
    {
        // Pretend that everything is fine, so that bots do not try again.
        if (! empty($booking['website'])) {
            return;
        }

        $this->client->contents()->postContent('booking-requests', [
            'name' => ['iv' => $booking['name']],
            'email' => ['iv' => $booking['email']],
            'hotel' => ['iv' => [$hotel->id]],
            'room' => ['iv' => $room ? [$room->id] : []],
            'arrival' => ['iv' => "{$booking['arrival']}T00:00:00Z"],
            'departure' => ['iv' => "{$booking['departure']}T00:00:00Z"],
            'guests' => ['iv' => (int) $booking['guests']],
            'message' => ['iv' => mb_substr($booking['message'] ?? '', 0, self::MAX_MESSAGE_LENGTH)],
            // The rule in Squidex answers in this language.
            'language' => ['iv' => $this->site->locale],
        ]);
    }
}
