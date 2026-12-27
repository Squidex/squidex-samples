<section class="bg-linear-to-t from-neutral from-[70px] to-base-100 to-[70px] pt-16">
    <div class="container-page">
        @include('components.heading', ['title' => 'Projects I have built', 'css' => 'text-base-content md:mb-[25px]', 'linkName' => '', 'linkUrl' => '', 'linkIcon' => ''])

        <div class="scroll-rise relative" data-slider>
            <ul class="carousel w-full md:-ml-[38px] md:w-[calc(100%+38px)]">
                @foreach ($projects as $project)
                    <li class="carousel-item box-border block w-full py-[35px] md:w-1/2 md:pl-[38px] lg:w-1/3">
                        <a
                            href="{{ $project->link }}"
                            target="_blank"
                            rel="noreferrer"
                            class="group relative top-0 block h-full bg-base-200 transition-all duration-300 hover:-top-2.5 hover:bg-base-100 hover:shadow-[0_0_30px_rgb(0_0_0/0.13)]"
                        >
                            @include('components.photo', ['ids' => $project->image, 'mode' => 'Crop', 'alt' => '', 'css' => 'h-auto w-full', 'width' => 305, 'height' => 236])

                            @if ($project->label)
                                <span class="absolute top-3.5 right-3.5 rounded-full bg-[#041324]/65 px-[15px] py-1.5 font-title text-[13px] text-white">
                                    {{ $project->label }}
                                </span>
                            @endif

                            <div class="px-[25px] pt-[25px] pb-[50px]">
                                <h3 class="mb-[13px] font-title text-[17px] text-base-content">{{ $project->name }}</h3>
                                <p>{{ $project->description }}</p>
                            </div>

                            <span class="arrow-on-hover"></span>
                        </a>
                    </li>
                @endforeach
            </ul>

            <button type="button" class="absolute top-[calc(50%+8px)] hidden -translate-y-1/2 cursor-pointer items-center gap-[15px] font-display text-[31px] text-base-content uppercase transition-opacity disabled:cursor-default disabled:opacity-15 right-[calc(100%+27px)]" data-slider-step disabled>
                Prev<span class="-ml-2 h-0.5 w-[35px] bg-current"></span>
            </button>

            <button type="button" class="absolute top-[calc(50%+8px)] hidden -translate-y-1/2 cursor-pointer items-center gap-[15px] font-display text-[31px] text-base-content uppercase transition-opacity disabled:cursor-default disabled:opacity-15 left-[calc(100%+27px)]" data-slider-step disabled>
                <span class="h-0.5 w-[35px] bg-current"></span>Next
            </button>

            <div class="absolute inset-x-0 -bottom-7 flex justify-center gap-2.5 lg:-bottom-2 xl:hidden" data-slider-dots>
                @foreach ($projects as $project)
                    <button type="button" class="size-2.5 cursor-pointer rounded-full bg-white" aria-label="Go to project {{ $loop->iteration }}" hidden></button>
                @endforeach
            </div>
        </div>
    </div>
</section>
