<?php

namespace App\Data;

final readonly class Room
{
    public ?string $photo;

    /** @var string[] */
    public array $otherPhotos;

    /** @param  string[]  $photos */
    private function __construct(
        public string $id,
        public ?string $editToken,
        public ?string $hotelId,
        public string $name,
        public string $slug,
        public string $description,
        public float $size,
        public int $guests,
        public float $price,
        array $photos,
    ) {
        $this->photo = $photos[0] ?? null;
        $this->otherPhotos = array_slice($photos, 1);
    }

    public static function create(string $id, ?string $editToken, object $data): self
    {
        // Drafts can have empty fields.
        return new self(
            id: $id,
            editToken: $editToken,
            hotelId: $data->hotel[0] ?? null,
            name: $data->name ?? '',
            slug: $data->slug ?? '',
            description: $data->description ?? '',
            size: $data->size ?? 0,
            guests: $data->guests ?? 0,
            price: $data->price ?? 0,
            photos: $data->photos ?? [],
        );
    }
}
