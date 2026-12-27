{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<rss version="2.0">
    <channel>
        <title>Quiet Hours – {{ __('journal.title') }}</title>
        <link>{{ $site->url('/journal') }}</link>
        <description>{{ __('journal.intro') }}</description>
        <language>{{ $site->locale }}</language>
        @foreach ($posts as $post)
            <item>
                <title>{{ $post->title }}</title>
                <link>{{ $site->url("/journal/$post->slug") }}</link>
                <guid>{{ $site->url("/journal/$post->slug") }}</guid>
                <pubDate>{{ $post->published->toRssString() }}</pubDate>
                <description>{{ $post->summary }}</description>
            </item>
        @endforeach
    </channel>
</rss>
