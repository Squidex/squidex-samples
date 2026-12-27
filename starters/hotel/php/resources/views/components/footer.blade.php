<footer class="mt-16 bg-neutral py-10 text-neutral-content">
    <div class="container-page grid gap-8 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div class="sm:max-md:col-span-2">
            <p class="font-display text-xl">{{ $settings->name }}</p>
            <p class="mt-2">{{ $settings->footer }}</p>
            <p class="mt-2">Content by <a href="https://squidex.io" class="link">Squidex</a></p>
        </div>

        <address class="not-italic">
            <p class="whitespace-pre-line">{{ $settings->address }}</p>

            @if ($settings->email)
                <a href="mailto:{{ $settings->email }}" class="link mt-2 block">{{ $settings->email }}</a>
            @endif

            @if ($settings->phone)
                <a href="tel:{{ str_replace(' ', '', $settings->phone) }}" class="link link-hover block">{{ $settings->phone }}</a>
            @endif
        </address>

        <ul>
            @foreach ($settings->links as $link)
                <li><a href="{{ $link->url }}" class="link link-hover">{{ $link->label }}</a></li>
            @endforeach
        </ul>
    </div>
</footer>
