<p class="flex flex-wrap items-center gap-x-3" data-testid="rating">
    @include('components.stars', ['stars' => round($rating->average)])

    <span>{{ $site->formatRating($rating->average) }} {{ __('reviews.stars') }}, {{ $rating->count }} {{ __($rating->count === 1 ? 'reviews.count.one' : 'reviews.count.other') }}</span>
</p>
