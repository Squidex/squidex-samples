<figure class="max-w-[40rem] border-l-2 border-secondary pl-6 md:pl-10">
    <blockquote class="font-display text-2xl leading-snug text-balance md:text-3xl">{{ $section->text }}</blockquote>

    @if ($section->source)
        <figcaption class="mt-4 text-base-content/70">{{ $section->source }}</figcaption>
    @endif
</figure>
