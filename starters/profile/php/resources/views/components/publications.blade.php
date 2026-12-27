<section class="bg-linear-to-t from-neutral from-[68px] to-base-100 to-[68px] pt-[52px]">
    <div class="container-page">
        @include('components.heading', ['title' => 'Publications', 'css' => 'text-base-content', 'linkName' => '', 'linkUrl' => '', 'linkIcon' => ''])

        <ul class="mt-10 grid gap-5">
            @foreach ($publications as $publication)
                <li class="scroll-rise">
                    <a
                        href="{{ $publication->link }}"
                        target="_blank"
                        rel="noreferrer"
                        class="group relative flex flex-col items-center bg-base-200 transition-all duration-300 hover:bg-base-100 hover:shadow-[0_0_30px_rgb(0_0_0/0.1)] max-md:pt-[30px] md:flex-row md:items-start"
                    >
                        @include('components.photo', ['ids' => $publication->cover, 'mode' => 'Crop', 'alt' => '', 'css' => 'h-[238px] w-[188px] shrink-0', 'width' => 188, 'height' => 238])

                        <div class="p-[30px] text-center md:text-left">
                            <h3 class="mb-5 font-title text-[17px] text-primary">{{ $publication->name }}</h3>
                            <p>{{ $publication->description }}</p>
                        </div>

                        <span class="arrow-on-hover z-1"></span>
                    </a>
                </li>
            @endforeach
        </ul>
    </div>
</section>
