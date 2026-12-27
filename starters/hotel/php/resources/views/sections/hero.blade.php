<section class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12">
    <div class="order-2 md:order-1 md:pb-4">
        {{-- The first section of a page contains the title of the page. --}}
        @if ($loop->iteration === 1)
            <h1 class="text-4xl sm:text-5xl lg:text-[3.5rem]">{{ $section->title }}</h1>
        @else
            <h2 class="text-4xl sm:text-5xl lg:text-[3.5rem]">{{ $section->title }}</h2>
        @endif

        @if ($section->text)
            <p class="mt-5 max-w-[34ch] text-xl">{{ $section->text }}</p>
        @endif

        @if ($section->linkText && $section->linkUrl)
            <a href="{{ $section->linkUrl }}" class="btn btn-primary btn-lg mt-8 text-base">{{ $section->linkText }}</a>
        @endif
    </div>

    @include('components.photo', ['id' => $section->image, 'alt' => '', 'eager' => true, 'sizes' => '(min-width: 768px) 60vw, 100vw', 'css' => 'order-1 aspect-3/2 rounded-box md:order-2 md:aspect-5/4'])
</section>
