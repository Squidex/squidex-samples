{{-- Pages and posts consist of the same components, which editors can combine in any order. --}}
<div class="grid gap-16 *:min-w-0 md:gap-24">
    @foreach ($sections as $section)
        @include("sections.{$section->type}")
    @endforeach
</div>
