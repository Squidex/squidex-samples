<figure>
    <div class="flex flex-col gap-4 md:h-[26rem] md:flex-row">
        @foreach ($section->images as $image)
            @include('components.photo', ['id' => $image, 'alt' => $section->caption, 'sizes' => '(min-width: 768px) 50vw, 100vw', 'css' => 'aspect-3/2 min-w-0 rounded-box md:aspect-auto md:h-full md:flex-1 md:first:flex-[2]'])
        @endforeach
    </div>

    @if ($section->caption)
        <figcaption class="mt-3 text-base text-base-content/70">{{ $section->caption }}</figcaption>
    @endif
</figure>
