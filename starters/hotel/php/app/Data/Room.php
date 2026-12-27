<?php

namespace App\Data;

final readonly class Room
{
    private function __construct(public string $name, public float $size, public int $guests, public float $price) {}

    public static function create(object $data): self
    {
        $names = ['de' => $data->nameDe ?? '', 'en' => $data->nameEn ?? ''];

        return new self(
            name: $names[app()->getLocale()] ?: $names['en'],
            size: $data->size ?? 0,
            guests: $data->guests ?? 0,
            price: $data->price ?? 0,
        );
    }
}
