@extends('layout')

@section('content')
    <h1 class="text-4xl md:text-5xl">{{ $title }}</h1>
    <p class="mt-4 text-xl">{{ $description }}</p>

    <div class="my-10 flex flex-wrap items-center justify-between gap-6">
        <nav class="flex flex-wrap gap-2">
            @foreach ($categoryLinks as $link)
                <a href="{{ $link->url }}" @if ($link->isActive) aria-current="page" @endif class="btn text-base @if ($link->isActive) btn-primary @else btn-ghost @endif">{{ $link->label }}</a>
            @endforeach
        </nav>

        <form method="get" role="search" class="join">
            @if ($category)
                <input type="hidden" name="category" value="{{ $category }}" />
            @endif

            <input type="search" name="search" value="{{ $search }}" aria-label="{{ __('journal.search') }}" placeholder="{{ __('journal.search') }}" class="input join-item w-56 text-base" />
            <button type="submit" class="btn join-item text-base">{{ __('journal.searchButton') }}</button>
        </form>
    </div>

    @if ($posts)
        @include('components.post-list')
    @else
        <p class="text-xl">{{ __('journal.empty') }}</p>
    @endif

    <div class="mt-8 flex flex-wrap gap-6">
        @if ($newerUrl)
            <a href="{{ $newerUrl }}" rel="prev" class="link">{{ __('journal.newer') }}</a>
        @endif
        @if ($olderUrl)
            <a href="{{ $olderUrl }}" rel="next" class="link">{{ __('journal.older') }}</a>
        @endif

        <a href="/{{ $site->locale }}/journal/rss.xml" class="link ml-auto">{{ __('journal.feed') }}</a>
    </div>
@endsection
