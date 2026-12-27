<?php

namespace App\Content;

use App\Data\Hotel;
use Squidex\Client\SquidexClient;

class ReviewService
{
    public const RULES = [
        'name' => ['required', 'string', 'max:100'],
        'rating' => ['required', 'in:1,2,3,4,5'],
        // The same rule for links is part of the script in Squidex.
        'text' => ['required', 'string', 'between:10,1000', 'not_regex:/https?:|www\./i'],
        // People do not see this field, so only bots fill it.
        'website' => ['nullable', 'string'],
    ];

    public function __construct(private readonly SquidexClient $client) {}

    /**
     * The review is a draft until an editor publishes it.
     *
     * @param  array<string, string|null>  $review
     */
    public function create(Hotel $hotel, array $review): void
    {
        // Pretend that everything is fine, so that bots do not try again.
        if (! empty($review['website'])) {
            return;
        }

        $this->client->contents()->postContent('reviews', [
            'name' => ['iv' => $review['name']],
            'hotel' => ['iv' => [$hotel->id]],
            'rating' => ['iv' => (int) $review['rating']],
            'text' => ['iv' => $review['text']],
        ]);
    }
}
