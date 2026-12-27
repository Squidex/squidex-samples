<section data-testid="photo-notes">
    @if ($section->title)
        <h2 class="mb-8 text-3xl">{{ $section->title }}</h2>
    @endif

    <div class="grid items-start gap-8 md:grid-cols-[2fr_1fr] md:gap-10">
        <div class="relative">
            @include('components.photo', ['id' => $section->image, 'alt' => $section->title, 'sizes' => '(min-width: 768px) 66vw, 100vw', 'css' => 'rounded-box'])

            @foreach ($section->notes as $note)
                <a
                    href="#{{ $section->anchor }}-{{ $loop->iteration }}"
                    aria-label="{{ $note->title }}"
                    style="left: {{ $note->x }}%; top: {{ $note->y }}%"
                    class="absolute grid size-9 -translate-1/2 place-items-center rounded-full bg-base-100 font-semibold text-base-content shadow-md outline-offset-2 transition-transform motion-safe:hover:scale-110"
                >
                    {{ $loop->iteration }}
                </a>
            @endforeach
        </div>

        <ol>
            @foreach ($section->notes as $note)
                <li id="{{ $section->anchor }}-{{ $loop->iteration }}" class="grid scroll-mt-8 grid-cols-[1.5rem_1fr] gap-x-3 border-t border-base-300 px-3 py-4 last:border-b target:bg-base-200">
                    <span class="font-semibold text-secondary">{{ $loop->iteration }}</span>

                    <div>
                        <h3 class="text-xl">{{ $note->title }}</h3>

                        @if ($note->text)
                            <p class="mt-1">{{ $note->text }}</p>
                        @endif

                        @if ($note->hotel)
                            <a href="/{{ $site->locale }}/hotels/{{ $note->hotel->slug }}" class="link mt-1 inline-block">{{ $note->hotel->name }}</a>
                        @endif
                    </div>
                </li>
            @endforeach
        </ol>
    </div>
</section>
