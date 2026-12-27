@extends('layout')

@section('content')
    <article @if ($post->editToken) squidex-token="{{ $post->editToken }}" @endif>
        <header class="grid items-end gap-8 md:grid-cols-[7fr_5fr] md:gap-12">
            <div>
                @include('components.post-meta')

                <h1 class="mt-3 text-4xl md:text-5xl">{{ $post->title }}</h1>
                <p class="mt-5 max-w-[45ch] text-xl">{{ $post->summary }}</p>

                @if ($author)
                    <p class="mt-5 text-base-content/70">{{ __('journal.by') }} {{ $author }}</p>
                @endif
            </div>

            @include('components.photo', ['id' => $post->photo, 'alt' => '', 'eager' => true, 'sizes' => '(min-width: 768px) 40vw, 100vw', 'css' => 'aspect-3/2 rounded-box md:aspect-4/5'])
        </header>

        <div class="mt-12 md:mt-16">
            @include('components.sections')
        </div>
    </article>

    @if ($related)
        <aside class="mt-20">
            <h2 class="mb-8 text-3xl">{{ __('journal.related') }} {{ __('categories.'.$post->category) }}</h2>

            @include('components.post-list', ['posts' => $related])
        </aside>
    @endif
@endsection
