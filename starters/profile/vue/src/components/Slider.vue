<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue';

const list = useTemplateRef('list');
const index = ref(0);
const steps = ref(0);

const update = () => {
    const element = list.value!;
    const width = element.firstElementChild?.clientWidth || 1;

    index.value = Math.round(element.scrollLeft / width);
    steps.value = Math.round((element.scrollWidth - element.clientWidth) / width);
};

const goTo = (newIndex: number) => {
    const width = list.value!.firstElementChild!.clientWidth;

    list.value!.scrollTo({ left: newIndex * width, behavior: 'smooth' });
};

const observer = new ResizeObserver(update);

onMounted(() => observer.observe(list.value!));
onUnmounted(() => observer.disconnect());
</script>

<template>
    <div class="scroll-rise relative">
        <ul ref="list" class="carousel w-full md:-ml-[38px] md:w-[calc(100%+38px)]" @scroll="update">
            <slot />
        </ul>

        <template v-if="steps > 0">
            <button
                type="button"
                class="absolute top-[calc(50%+8px)] hidden -translate-y-1/2 cursor-pointer items-center gap-[15px] font-display text-[31px] text-base-content uppercase transition-opacity disabled:cursor-default disabled:opacity-15 xl:flex right-[calc(100%+27px)]"
                :disabled="index === 0"
                @click="goTo(index - 1)"
            >
                Prev<span class="-ml-2 h-0.5 w-[35px] bg-current" />
            </button>

            <button
                type="button"
                class="absolute top-[calc(50%+8px)] hidden -translate-y-1/2 cursor-pointer items-center gap-[15px] font-display text-[31px] text-base-content uppercase transition-opacity disabled:cursor-default disabled:opacity-15 xl:flex left-[calc(100%+27px)]"
                :disabled="index >= steps"
                @click="goTo(index + 1)"
            >
                <span class="h-0.5 w-[35px] bg-current" />Next
            </button>

            <div class="absolute inset-x-0 -bottom-7 flex justify-center gap-2.5 lg:-bottom-2 xl:hidden">
                <button
                    v-for="i in steps + 1"
                    :key="i"
                    type="button"
                    :aria-label="`Go to project ${i}`"
                    class="size-2.5 cursor-pointer rounded-full bg-white"
                    :class="i - 1 === index ? 'opacity-75' : 'opacity-25'"
                    @click="goTo(i - 1)"
                />
            </div>
        </template>
    </div>
</template>
