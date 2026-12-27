<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{{ $title }}</title>
        <link rel="icon" href="/favicon.ico" />
        <link rel="stylesheet" href="/css/site.css" />
        <script type="module" src="/js/site.js"></script>
    </head>
    <body>
        @include('components.header')

        <main>
            @include('components.projects')
            @include('components.experience')

            @if ($publications)
                @include('components.publications')
            @endif
        </main>

        @include('components.footer')
    </body>
</html>
