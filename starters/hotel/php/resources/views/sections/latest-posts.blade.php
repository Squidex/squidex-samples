<section>
    @if ($section->title)
        <h2 class="mb-8 text-3xl">{{ $section->title }}</h2>
    @endif

    @include('components.post-list', ['posts' => $section->posts])
</section>
