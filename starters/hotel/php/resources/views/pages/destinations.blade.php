@extends('layout')

@section('content')
    <h1 class="text-4xl md:text-5xl">{{ $title }}</h1>
    <p class="mt-4 text-xl">{{ $description }}</p>

    <div class="mt-12 grid gap-12 md:grid-cols-2">
        @foreach ($destinations as $root)
            <section @if ($root->editToken) squidex-token="{{ $root->editToken }}" @endif>
                <h2 class="text-3xl">
                    <a href="/{{ $site->locale }}/destinations/{{ $root->slug }}" class="link link-hover">{{ $root->name }}</a>
                </h2>

                <p class="mt-2">{{ $root->summary }}</p>

                <div class="mt-4">
                    @include('components.destination-tree', ['destinations' => $root->children])
                </div>
            </section>
        @endforeach
    </div>
@endsection
