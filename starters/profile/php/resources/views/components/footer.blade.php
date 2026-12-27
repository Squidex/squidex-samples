<footer class="overflow-clip bg-neutral pt-[70px] pb-[25px] text-neutral-content">
    <div class="container-page text-center">
        <div class="absolute top-[50px] left-0 h-[59px] w-[15px] bg-secondary xl:-top-[100px] min-[1360px]:-left-[168px]"></div>
        <div class="absolute right-0 -bottom-[75px] size-[72px] scroll-turn border-16 border-secondary xl:-right-[219px] xl:bottom-[230px]"></div>

        <h2 class="scroll-rise mx-auto mb-10 max-w-[380px] font-display text-[31px]/[45px] uppercase md:mb-12">
            Would you like to discuss your next project?
        </h2>

        @if ($basics->emailAddress)
            <a
                href="{{ $basics->emailUrl }}"
                class="btn relative top-0 h-[71px] gap-[25px] rounded-full px-[25px] pr-[35px] font-title text-base font-medium btn-accent hover:-top-2.5 hover:bg-[#faff7d]"
            >
                <img src="/images/email-icon.png" alt="" width="27" height="21" /> Email Me
            </a>
        @endif

        <div class="mt-[33px] flex flex-col-reverse items-center justify-between md:flex-row">
            <button type="button" class="cursor-pointer leading-[46px] text-[#79b3f5] hover:underline" data-dialog="legal-terms">Legal Terms</button>

            <a href="https://squidex.io" class="transition-opacity duration-300 hover:opacity-80">
                <img src="/images/power-by.png" alt="Powered by Squidex" />
            </a>
        </div>
    </div>
</footer>

<dialog id="legal-terms" class="modal">
    <div class="modal-box max-w-[500px] p-[30px] text-center text-muted md:p-[50px]">
        <form method="dialog">
            <button class="btn absolute top-2.5 right-2.5 btn-square btn-ghost btn-sm" aria-label="Close">
                ✕
            </button>
        </form>

        <h3 class="pb-[22px] font-title text-[17px] text-primary">Legal Terms</h3>
        <p class="whitespace-pre-line">{{ $basics->legalTerms }}</p>
    </div>

    <form method="dialog" class="modal-backdrop">
        <button>Close</button>
    </form>
</dialog>
