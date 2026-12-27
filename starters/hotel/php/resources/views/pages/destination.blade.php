@extends('layout')

@section('content')
    @include('components.breadcrumb')

    <header class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12" @if ($destination->editToken) squidex-token="{{ $destination->editToken }}" @endif>
        <div class="order-2 md:order-1 md:pb-4">
            <h1 class="text-4xl md:text-5xl">{{ $destination->name }}</h1>
            <p class="mt-4 text-xl">{{ $destination->summary }}</p>

            @if ($destination->children)
                <ul class="mt-6 flex flex-wrap gap-3">
                    @foreach ($destination->children as $child)
                        <li><a href="/{{ $site->locale }}/destinations/{{ $child->slug }}" class="btn text-base">{{ $child->name }}</a></li>
                    @endforeach
                </ul>
            @endif
        </div>

        @include('components.photo', ['id' => $image, 'alt' => '', 'eager' => true, 'sizes' => '(min-width: 768px) 60vw, 100vw', 'css' => 'order-1 aspect-3/2 rounded-box md:order-2'])
    </header>

    <section class="mt-16">
        <h2 class="mb-8 text-3xl">{{ __('destinations.hotels') }} {{ $destination->name }}</h2>

        @if ($destination->hotels)
            @include('components.hotel-grid', ['hotels' => $destination->hotels])
        @else
            <p>{{ __('destinations.empty') }}</p>
        @endif
    </section>

    @if ($destination->posts)
        <section class="mt-16">
            <h2 class="mb-8 text-3xl">{{ __('destinations.posts') }} {{ $destination->name }}</h2>

            @include('components.post-list', ['posts' => $destination->posts])
        </section>
    @endif
@endsection
