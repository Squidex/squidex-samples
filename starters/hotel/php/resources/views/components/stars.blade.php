{{-- Without label if the rating is also shown as text. --}}
<span class="flex gap-0.5" @if ($label ?? null) role="img" aria-label="{{ $label }}" @else aria-hidden="true" @endif>
    @for ($i = 1; $i <= 5; $i++)
        <span class="mask size-4 mask-star-2 {{ $i > $stars ? 'bg-base-300' : 'bg-warning' }}"></span>
    @endfor
</span>
