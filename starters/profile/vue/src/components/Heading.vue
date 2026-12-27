<template>
    <div
        class="relative pt-[100px] text-center before:absolute before:top-0 before:left-1/2 before:h-[71px] before:w-0.5 before:-translate-x-1/2 before:origin-top before:bg-accent before:scroll-line"
    >
        <h2 class="scroll-rise font-display text-[31px]/9 uppercase"><slot /></h2>

        <div
            v-if="$slots.link"
            class="mt-5 flex items-center justify-center font-title text-[15px]/8 text-accent md:absolute md:right-0 md:bottom-0.5 md:mt-0"
        >
            <slot name="link" />
        </div>
    </div>
</template>
