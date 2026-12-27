<div class="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
    @foreach ($hotels as $hotel)
        <article class="group relative" data-testid="hotel" @if ($hotel->editToken) squidex-token="{{ $hotel->editToken }}" @endif>
            <div class="overflow-hidden rounded-box">
                @include('components.photo', ['id' => $hotel->photo, 'alt' => '', 'sizes' => '(min-width: 768px) 33vw, 100vw', 'css' => 'aspect-4/5 transition-transform duration-700 motion-safe:group-hover:scale-103'])
            </div>

            <h3 class="mt-4 text-2xl">
                <a href="/{{ $site->locale }}/hotels/{{ $hotel->slug }}" class="after:absolute after:inset-0">{{ $hotel->name }}</a>
            </h3>

            <p class="text-base-content/70">{{ $hotel->place }}</p>
            <p class="mt-2">{{ $hotel->summary }}</p>
            <p class="mt-2 text-secondary">{{ __('from') }} {{ $site->formatPrice($hotel->priceFrom) }} {{ __('perNight') }}</p>
        </article>
    @endforeach
</div>
