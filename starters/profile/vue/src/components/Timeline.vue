<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatDate } from '../lib/dates';
import Photo from './Photo.vue';

const { items, count } = defineProps<{
    items: { id: string; title: string; text: string; logo?: string[]; from: string; to?: string }[];
    count: number;
}>();

const showAll = ref(false);

const visibleItems = computed(() => (showAll.value ? items : items.slice(0, count)));
</script>

<template>
    <ul class="grid gap-[18px] pt-[18px]">
        <li
            v-for="item in visibleItems"
            :key="item.id"
            class="scroll-rise bg-neutral-light transition-colors duration-300 first:bg-primary not-first:hover:bg-[#1d5089]"
        >
            <div class="flex">
                <div class="flex w-[100px] shrink-0 items-center justify-center bg-white md:w-[125px]">
                    <Photo :ids="item.logo" alt="" :width="80" :height="80" mode="Pad" />
                </div>

                <div class="p-[25px]">
                    <h3 class="font-title text-[17px]">{{ item.title }}</h3>
                    <p class="mt-[5px] font-title text-[15px]">{{ item.text }}</p>
                    <p class="mt-3 text-neutral-muted">{{ formatDate(item.from) }} - {{ item.to ? formatDate(item.to) : 'Now' }}</p>
                </div>
            </div>
        </li>
    </ul>

    <button
        v-if="items.length > count && !showAll"
        type="button"
        class="btn mt-[18px] h-[62px] w-full border-neutral-light bg-[#0e3866] font-title text-[15px] font-normal text-primary hover:bg-neutral-light hover:text-white"
        @click="showAll = true"
    >
        Show More...
    </button>
</template>
