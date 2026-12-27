<?php

namespace App\Data;

/** Either HTML or a hotel. */
final class TextPart
{
    public function __construct(public string $html = '', public readonly ?Hotel $hotel = null) {}
}
