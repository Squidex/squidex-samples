{!! '<?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    @foreach ($paths as $path)
        @foreach ($site::LOCALES as $locale)
            <url><loc>{{ $site->url($path, $locale) }}</loc></url>
        @endforeach
    @endforeach
</urlset>
