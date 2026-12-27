<?php

namespace App\Data;

use Illuminate\Support\Carbon;

final readonly class Post
{
    private function __construct(
        public string $id,
        public ?string $editToken,
        public string $title,
        public string $slug,
        public string $summary,
        public string $category,
        public Carbon $published,
        public ?string $photo,
    ) {}

    public static function create(string $id, ?string $editToken, object $data, ?string $photo): self
    {
        // Drafts can have empty fields.
        return new self(
            id: $id,
            editToken: $editToken,
            title: $data->title ?? '',
            slug: $data->slug ?? '',
            summary: $data->summary ?? '',
            category: $data->category ?? '',
            published: Carbon::parse($data->published ?? 'now'),
            photo: $photo,
        );
    }

    public static function fromGraphQl(object $source): self
    {
        return self::create($source->id, $source->editToken ?? null, $source->flatData, $source->flatData->cover[0]->id ?? null);
    }
}
