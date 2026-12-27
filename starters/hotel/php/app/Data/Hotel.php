<?php

namespace App\Data;

final readonly class Hotel
{
    public ?string $photo;

    /** @var string[] */
    public array $otherPhotos;

    /**
     * @param  string[]  $photos
     * @param  string[]  $amenities
     * @param  Room[]  $rooms
     */
    private function __construct(
        public string $id,
        public ?string $editToken,
        public string $name,
        public string $slug,
        public string $place,
        public string $summary,
        public string $description,
        public float $priceFrom,
        public array $amenities,
        public ?object $location,
        public array $rooms,
        array $photos,
    ) {
        $this->photo = $photos[0] ?? null;
        $this->otherPhotos = array_slice($photos, 1);
    }

    /** @param  string[]  $photos  REST returns IDs and GraphQL returns objects, therefore they are not read from the data. */
    public static function create(string $id, ?string $editToken, object $data, array $photos): self
    {
        // Drafts can have empty fields and the cards do not need all fields.
        return new self(
            id: $id,
            editToken: $editToken,
            name: $data->name ?? '',
            slug: $data->slug ?? '',
            place: $data->place ?? '',
            summary: $data->summary ?? '',
            description: $data->description ?? '',
            priceFrom: $data->priceFrom ?? 0,
            amenities: $data->amenities ?? [],
            location: $data->location ?? null,
            rooms: array_map(Room::create(...), $data->rooms ?? []),
            photos: $photos,
        );
    }
}
