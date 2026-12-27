<nav aria-label="{{ __('destinations.path') }}" class="breadcrumbs mb-6 py-0 text-base">
    <ol>
        @foreach ($links as $path => $label)
            <li><a href="/{{ $site->locale }}/{{ $path }}">{{ $label }}</a></li>
        @endforeach
    </ol>
</nav>
