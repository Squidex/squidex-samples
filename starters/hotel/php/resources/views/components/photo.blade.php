@if ($id)
    @php($srcset = implode(', ', array_map(fn ($width) => $site->imageUrl($id, "width=$width&mode=Max") . " {$width}w", [400, 800, 1600])))
    <img src="{{ $site->imageUrl($id, 'width=800&mode=Max') }}" srcset="{{ $srcset }}" sizes="{{ $sizes }}" alt="{{ $alt }}" loading="{{ $eager ?? false ? 'eager' : 'lazy' }}" class="w-full object-cover {{ $css }}" />
@else
    <div class="bg-base-200 {{ $css }}"></div>
@endif
