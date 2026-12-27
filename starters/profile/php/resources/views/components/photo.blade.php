@php
    $getUrl = fn ($scale) => config('squidex.url').'/api/assets/'.config('squidex.app_name').'/'.$ids[0].'?'.http_build_query([
        'width' => $width * $scale,
        'height' => $height * $scale,
        'mode' => $mode,
        'auto' => 'true',
    ]);
@endphp

@if ($ids)
    <img src="{{ $getUrl(1) }}" srcset="{{ $getUrl(1) }}, {{ $getUrl(2) }} 2x" alt="{{ $alt }}" width="{{ $width }}" height="{{ $height }}" class="object-cover {{ $css }}" />
@else
    <img src="/images/placeholder.jpg" alt="{{ $alt }}" width="{{ $width }}" height="{{ $height }}" class="object-cover {{ $css }}" />
@endif
