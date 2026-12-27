<div class="relative pt-[100px] text-center before:absolute before:top-0 before:left-1/2 before:h-[71px] before:w-0.5 before:-translate-x-1/2 before:origin-top before:bg-accent before:scroll-line {{ $css }}">
    <h2 class="scroll-rise font-display text-[31px]/9 uppercase">{{ $title }}</h2>

    @if ($linkUrl)
        <div class="mt-5 flex items-center justify-center font-title text-[15px]/8 text-accent md:absolute md:right-0 md:bottom-0.5 md:mt-0">
            @if ($linkIcon)
                <a href="{{ $linkUrl }}" target="_blank" rel="noreferrer" class="inline-flex items-center gap-[11px]">
                    <img src="/images/{{ $linkIcon }}.png" alt="" width="32" height="32" />
                    <span class="bg-linear-to-r from-accent to-accent bg-size-[0_2px] bg-right-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 hover:bg-size-[100%_2px]">{{ $linkName }}</span>
                </a>
            @else
                <a href="{{ $linkUrl }}" class="bg-linear-to-r from-accent to-accent bg-size-[0_2px] bg-right-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 hover:bg-size-[100%_2px]">{{ $linkName }}</a>
            @endif
        </div>
    @endif
</div>
