<div class="border-b border-base-300">
    @foreach ($posts as $post)
        <article class="group relative grid gap-5 border-t border-base-300 py-8 sm:grid-cols-[14rem_1fr] sm:gap-8" data-testid="post" @if ($post->editToken) squidex-token="{{ $post->editToken }}" @endif>
            <div class="overflow-hidden rounded-box">
                @include('components.photo', ['id' => $post->photo, 'alt' => '', 'sizes' => '(min-width: 640px) 14rem, 100vw', 'css' => 'aspect-3/2 transition-transform duration-700 motion-safe:group-hover:scale-103'])
            </div>

            <div>
                @include('components.post-meta')

                <h3 class="mt-1 text-2xl">
                    <a href="/{{ $site->locale }}/journal/{{ $post->slug }}" class="after:absolute after:inset-0">{{ $post->title }}</a>
                </h3>

                <p class="mt-2 max-w-[55ch]">{{ $post->summary }}</p>
            </div>
        </article>
    @endforeach
</div>
