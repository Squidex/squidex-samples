<article class="group relative grid max-w-[40rem] grid-cols-[7rem_1fr] items-center gap-5 rounded-box bg-base-200 pr-5 sm:grid-cols-[11rem_1fr] sm:gap-7" data-testid="hotel" @if ($hotel->editToken) squidex-token="{{ $hotel->editToken }}" @endif>
    @include('components.photo', ['id' => $hotel->photo, 'alt' => '', 'sizes' => '11rem', 'css' => 'h-full min-h-36 rounded-l-box'])

    <div class="py-5">
        <h3 class="text-2xl">
            <a href="/{{ $site->locale }}/hotels/{{ $hotel->slug }}" class="after:absolute after:inset-0 group-hover:underline">{{ $hotel->name }}</a>
        </h3>

        <p class="text-base-content/70">{{ $hotel->place }}</p>
        <p class="mt-2 text-secondary">{{ __('from') }} {{ $site->formatPrice($hotel->priceFrom) }} {{ __('perNight') }}</p>
    </div>
</article>
