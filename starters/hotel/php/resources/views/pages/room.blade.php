@extends('layout')

@section('content')
    @include('components.breadcrumb')

    <article @if ($room->editToken) squidex-token="{{ $room->editToken }}" @endif>
        <div class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12">
            <div class="order-2 md:order-1 md:pb-4">
                <h1 class="text-4xl md:text-5xl">{{ $room->name }}</h1>

                <p class="mt-4 text-xl text-base-content/70">{{ $room->size ? "$room->size m², " : '' }}{{ $room->guests }} {{ __('hotels.guests') }}</p>

                <p class="mt-4 font-display text-2xl text-secondary">
                    {{ $site->formatPrice($room->price) }} <span class="font-sans text-base">{{ __('perNight') }}</span>
                </p>

                <div class="mt-6">
                    @include('components.text')
                </div>
            </div>

            @include('components.photo', ['id' => $image, 'alt' => $room->name, 'eager' => true, 'sizes' => '(min-width: 768px) 60vw, 100vw', 'css' => 'order-1 aspect-3/2 rounded-box md:order-2'])
        </div>

        @if ($room->otherPhotos)
            <div class="mt-10 grid gap-4 sm:grid-cols-2">
                @foreach ($room->otherPhotos as $photo)
                    @include('components.photo', ['id' => $photo, 'alt' => $room->name, 'sizes' => '(min-width: 640px) 50vw, 100vw', 'css' => 'aspect-3/2 rounded-box'])
                @endforeach
            </div>
        @endif
    </article>

    <section id="booking" class="mt-16 max-w-3xl scroll-mt-8">
        <h2 class="text-3xl">{{ __('booking.title') }}</h2>
        <p class="mt-2 mb-8">{{ __('booking.intro') }}</p>

        @include('components.booking-form')
    </section>

    @if ($others)
        <section class="mt-16">
            <h2 class="mb-4 text-3xl">{{ __('hotels.others') }}</h2>

            @include('components.room-table', ['rooms' => $others])
        </section>
    @endif
@endsection
