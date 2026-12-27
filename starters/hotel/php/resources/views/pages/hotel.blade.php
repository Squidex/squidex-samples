@extends('layout')

@section('content')
    <div @if ($hotel->editToken) squidex-token="{{ $hotel->editToken }}" @endif>
        @include('components.photo', ['id' => $image, 'alt' => $hotel->name, 'eager' => true, 'sizes' => '(min-width: 1152px) 1088px, 100vw', 'css' => 'aspect-3/2 rounded-box md:aspect-5/2'])

        <div class="mt-10 grid gap-12 md:grid-cols-[1fr_18rem] md:gap-16">
            <div class="min-w-0">
                <h1 class="text-4xl md:text-5xl">{{ $hotel->name }}</h1>
                <p class="mt-2 text-xl text-base-content/70">{{ $hotel->place }}</p>

                <div class="mt-8">
                    @include('components.text', ['parts' => $parts])
                </div>

                <h2 class="mt-14 mb-4 text-3xl">{{ __('hotels.rooms') }}</h2>

                <div class="overflow-x-auto">
                    <table class="table text-base max-sm:[&_:is(td,th)]:px-2">
                        <thead class="text-base">
                            <tr>
                                <th class="pl-0">{{ __('hotels.room') }}</th>
                                <th class="max-sm:hidden">{{ __('hotels.size') }}</th>
                                <th>{{ __('hotels.guests') }}</th>
                                <th class="pr-0 text-right">{{ __('hotels.price') }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($hotel->rooms as $room)
                                <tr>
                                    <th class="pl-0">{{ $room->name }}</th>
                                    <td class="max-sm:hidden">{{ $room->size }} m²</td>
                                    <td>{{ $room->guests }}</td>
                                    <td class="pr-0 text-right tabular-nums">{{ $site->formatPrice($room->price) }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>

            <aside class="grid content-start gap-6 md:pt-2">
                <p class="font-display text-2xl text-secondary">
                    {{ __('from') }} {{ $site->formatPrice($hotel->priceFrom) }} <span class="font-sans text-base">{{ __('perNight') }}</span>
                </p>

                <a href="#booking" class="btn btn-primary btn-lg text-base">{{ __('hotels.request') }}</a>

                <div>
                    <h2 class="mb-2 text-xl">{{ __('hotels.amenities') }}</h2>
                    <ul>
                        @foreach ($hotel->amenities as $amenity)
                            <li class="border-t border-base-300 py-2">{{ __('amenities.'.$amenity) }}</li>
                        @endforeach
                    </ul>
                </div>

                @if ($hotel->location)
                    <a href="https://www.openstreetmap.org/?mlat={{ $hotel->location->latitude }}&mlon={{ $hotel->location->longitude }}&zoom=14" class="link">{{ __('hotels.map') }}</a>
                @endif
            </aside>
        </div>

        @if ($hotel->otherPhotos)
            <div class="mt-16 grid gap-4 sm:grid-cols-2">
                @foreach ($hotel->otherPhotos as $photo)
                    @include('components.photo', ['id' => $photo, 'alt' => $hotel->name, 'sizes' => '(min-width: 640px) 50vw, 100vw', 'css' => 'aspect-3/2 rounded-box'])
                @endforeach
            </div>
        @endif

        <section id="booking" class="mt-16 max-w-3xl scroll-mt-8">
            <h2 class="text-3xl">{{ __('booking.title') }}</h2>
            <p class="mt-2 mb-8">{{ __('booking.intro') }}</p>

            @include('components.booking-form')
        </section>
    </div>
@endsection
