@if ($destinations)
    <ul class="border-l border-base-300 pl-5">
        @foreach ($destinations as $destination)
            <li class="py-1">
                <a href="/{{ $site->locale }}/destinations/{{ $destination->slug }}" class="link link-hover">{{ $destination->name }}</a>

                @include('components.destination-tree', ['destinations' => $destination->children])
            </li>
        @endforeach
    </ul>
@endif
