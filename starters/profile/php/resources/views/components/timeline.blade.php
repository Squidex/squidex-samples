<ul class="grid gap-[18px] pt-[18px]">
    @foreach ($items as $item)
        <li class="scroll-rise bg-neutral-light transition-colors duration-300 first:bg-primary not-first:hover:bg-[#1d5089]" @if ($loop->iteration > $count) hidden @endif>
            <div class="flex">
                <div class="flex w-[100px] shrink-0 items-center justify-center bg-white md:w-[125px]">
                    @include('components.photo', ['ids' => $item->logo, 'mode' => 'Pad', 'alt' => '', 'css' => '', 'width' => 80, 'height' => 80])
                </div>

                <div class="p-[25px]">
                    <h3 class="font-title text-[17px]">{{ $item->title }}</h3>
                    <p class="mt-[5px] font-title text-[15px]">{{ $item->text }}</p>
                    <p class="mt-3 text-neutral-muted">{{ $item->period }}</p>
                </div>
            </div>
        </li>
    @endforeach
</ul>

@if (count($items) > $count)
    <button type="button" class="btn mt-[18px] h-[62px] w-full border-neutral-light bg-[#0e3866] font-title text-[15px] font-normal text-primary hover:bg-neutral-light hover:text-white" data-show-more>Show More...</button>
@endif
