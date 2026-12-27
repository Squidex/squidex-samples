<!doctype html>
<html lang="{{ $site->locale }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{{ $title }} – {{ $settings->name }}</title>
        @if ($description)
            <meta name="description" content="{{ $description }}" />
            <meta property="og:description" content="{{ $description }}" />
        @endif
        <meta property="og:title" content="{{ $title }}" />
        <meta property="og:locale" content="{{ $site->locale }}" />
        @if ($image)
            <meta property="og:image" content="{{ $site->imageUrl($image, 'width=1200&height=630&mode=Crop') }}" />
        @endif
        @if (! $isNotFound)
            <link rel="canonical" href="{{ $site->url($site->path) }}" />
            @foreach ($site::LOCALES as $locale)
                <link rel="alternate" hreflang="{{ $locale }}" href="{{ $site->url($site->path, $locale) }}" />
            @endforeach
        @endif
        <link rel="stylesheet" href="/css/site.css?v={{ $styleVersion }}" />
        @if ($site->isPreview)
            <script src="{{ $site->squidexUrl }}/scripts/embed-sdk.js" defer></script>
            <script src="/js/preview.js" type="module"></script>
        @endif
    </head>
    <body class="flex min-h-screen flex-col">
        @if ($site->isPreview)
            <div class="bg-warning py-2 text-warning-content">
                <p class="container-page flex gap-4">
                    {{ __('preview.text') }}
                    <a href="/api/preview/exit?path=/{{ $site->locale }}" class="link">{{ __('preview.exit') }}</a>
                </p>
            </div>
        @endif

        <header class="container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6">
            <a href="/{{ $site->locale }}" class="mr-auto flex items-center gap-3 font-display text-2xl">
                @if ($settings->logo)
                    <img src="{{ $site->imageUrl($settings->logo, 'width=80&mode=Max') }}" alt="" class="h-9" />
                @endif
                {{ $settings->name }}
            </a>

            <nav class="flex flex-wrap gap-x-6 gap-y-1">
                <a href="/{{ $site->locale }}/hotels" class="link link-hover">{{ __('menu.hotels') }}</a>
                <a href="/{{ $site->locale }}/destinations" class="link link-hover">{{ __('menu.destinations') }}</a>
                <a href="/{{ $site->locale }}/journal" class="link link-hover">{{ __('menu.journal') }}</a>

                @foreach ($menu as $item)
                    <a href="/{{ $site->locale }}/{{ $item->slug }}" class="link link-hover">{{ $item->title }}</a>
                @endforeach

                <a href="/{{ $site->otherLocale }}{{ $site->path }}" hreflang="{{ $site->otherLocale }}" lang="{{ $site->otherLocale }}" class="link link-hover">{{ __('language') }}</a>
            </nav>
        </header>

        <main class="container-page grow py-8 md:py-12">
            @yield('content')
        </main>

        @include('components.footer')
    </body>
</html>
