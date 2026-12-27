<div class="grid gap-8 *:min-w-0">
    @foreach ($parts as $part)
        @if ($part->hotel)
            @include('components.hotel-teaser', ['hotel' => $part->hotel])
        @else
            <div class="prose prose-lg max-w-[65ch] prose-headings:font-normal *:first:mt-0 *:last:mb-0">{!! $part->html !!}</div>
        @endif
    @endforeach
</div>
