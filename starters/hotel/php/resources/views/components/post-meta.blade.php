<p class="text-base text-base-content/70">
    <span class="text-secondary">{{ __('categories.'.$post->category) }}</span>,
    <time datetime="{{ $post->published->format(DATE_ATOM) }}">{{ $site->formatDate($post->published) }}</time>
</p>
