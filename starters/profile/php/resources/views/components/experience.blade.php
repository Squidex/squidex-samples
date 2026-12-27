<section class="bg-neutral pt-[30px] pb-[84px] text-neutral-content lg:pt-0">
    <div class="container-page">
        <div class="absolute -top-[124px] -right-[105px] hidden h-[59px] w-[15px] bg-secondary xl:block"></div>

        @include('components.heading', ['title' => 'My Experience', 'css' => 'mb-5 pt-[130px]! before:top-[30px]', 'linkName' => 'View my LinkedIn Profile', 'linkUrl' => $basics->linkedInLink, 'linkIcon' => 'social-linkedin'])

        @include('components.timeline', ['items' => $experience, 'count' => 3])

        @include('components.heading', ['title' => 'My Skills', 'css' => 'mt-[30px] mb-5', 'linkName' => 'Want to test? Let me know!', 'linkUrl' => $basics->emailUrl, 'linkIcon' => ''])

        <ul class="mt-[38px] flex flex-wrap justify-center gap-2.5 md:justify-start">
            @foreach ($skills as $skill)
                <li class="scroll-rise bg-neutral-light px-[17px] py-[15px] font-title text-[17px] transition-colors duration-300 hover:bg-[#19497f] md:px-[22px] md:py-[17px]">
                    {{ $skill->name }} <span class="ml-[5px] text-sm text-neutral-muted">- {{ $skill->experience }}</span>
                </li>
            @endforeach
        </ul>

        @include('components.heading', ['title' => 'My Education', 'css' => 'mt-[30px] mb-5', 'linkName' => '', 'linkUrl' => '', 'linkIcon' => ''])

        @include('components.timeline', ['items' => $education, 'count' => 1])
    </div>
</section>
