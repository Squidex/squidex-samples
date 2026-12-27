<?php

namespace App;

use DateTimeInterface;
use Illuminate\Support\Carbon;

/** The settings of the current request for views and queries. */
final readonly class Site
{
    public const LOCALES = ['en', 'de'];

    public string $otherLocale;

    public string $squidexUrl;

    /** @param  string  $path  The path without language, for example "/hotels". */
    public function __construct(public string $locale, public string $path, public bool $isPreview)
    {
        $this->otherLocale = $locale === 'en' ? 'de' : 'en';
        $this->squidexUrl = config('squidex.url');
    }

    public function url(string $path, ?string $locale = null): string
    {
        return config('website.url').'/'.($locale ?? $this->locale).$path;
    }

    public function imageUrl(string $id, string $query): string
    {
        return $this->squidexUrl.'/api/assets/'.config('squidex.app_name')."/$id?$query&auto=true";
    }

    public function formatDate(DateTimeInterface $value): string
    {
        return Carbon::instance($value)->locale($this->locale)->isoFormat('LL');
    }

    public function formatRating(float $value): string
    {
        return number_format($value, 1, $this->locale === 'de' ? ',' : '.');
    }

    public function formatPrice(float $value): string
    {
        return $this->locale === 'de' ? number_format($value, 0, ',', '.')."\u{00a0}€" : '€'.number_format($value);
    }
}
