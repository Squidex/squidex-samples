<ul class="grid gap-6 md:grid-cols-2">
    @foreach ($offers as $offer)
        <li class="flex items-start gap-5 rounded-box border border-base-300 p-6" data-testid="offer" @if ($offer->editToken) squidex-token="{{ $offer->editToken }}" @endif>
            <p class="font-display text-3xl text-secondary tabular-nums">−{{ $offer->discount }}%</p>

            <div>
                <h3 class="text-xl">{{ $offer->title }}</h3>
                <p class="mt-1">{{ $offer->text }}</p>

                @if ($offer->validTo)
                    <p class="mt-2 text-base-content/70">{{ __('offers.until') }} {{ $site->formatDate($offer->validTo) }}</p>
                @endif

                @if ($offer->hotels)
                    <p class="mt-2 flex flex-wrap gap-x-4">
                        @foreach ($offer->hotels as $hotel)
                            <a href="/{{ $site->locale }}/hotels/{{ $hotel->slug }}" class="link">{{ $hotel->name }}</a>
                        @endforeach
                    </p>
                @endif
            </div>
        </li>
    @endforeach
</ul>
