@extends('layout')

@section('content')
    <h1 class="text-4xl md:text-5xl">{{ $title }}</h1>
    <p class="mt-4 text-xl">{{ $description }}</p>

    <form method="get" class="my-10 flex flex-wrap items-end gap-4">
        <label>
            <span class="mb-1 block">{{ __('hotels.amenity') }}</span>
            <select name="amenity" class="select w-52 text-base">
                <option value="">{{ __('hotels.any') }}</option>
                @foreach ($amenities as $item)
                    <option value="{{ $item->slug }}" @if ($item === $amenity) selected @endif>{{ $item->name }}</option>
                @endforeach
            </select>
        </label>

        <label>
            <span class="mb-1 block">{{ __('hotels.maxPrice') }}</span>
            <select name="maxPrice" class="select w-40 text-base">
                <option value="">{{ __('hotels.any') }}</option>
                @foreach ($prices as $price)
                    <option value="{{ $price }}" @if ($price === $maxPrice) selected @endif>{{ __('hotels.upTo') }} {{ $site->formatPrice($price) }}</option>
                @endforeach
            </select>
        </label>

        <button type="submit" class="btn btn-primary text-base">{{ __('hotels.apply') }}</button>

        @if ($amenity || $maxPrice)
            <a href="/{{ $site->locale }}/hotels" class="link py-2">{{ __('hotels.reset') }}</a>
        @endif
    </form>

    @if ($hotels)
        @include('components.hotel-grid')
    @else
        <p class="text-xl">{{ __('hotels.empty') }}</p>
    @endif
@endsection
