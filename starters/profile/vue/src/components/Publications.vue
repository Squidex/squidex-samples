<script setup lang="ts">
import type { Publication } from '../lib/content';
import Heading from './Heading.vue';
import Photo from './Photo.vue';

defineProps<{ publications: Publication[] }>();
</script>

<template>
    <section class="bg-linear-to-t from-neutral from-[68px] to-base-100 to-[68px] pt-[52px]">
        <div class="container-page">
            <Heading class="text-base-content">Publications</Heading>

            <ul class="mt-10 grid gap-5">
                <li v-for="publication in publications" :key="publication.id" class="scroll-rise">
                    <a
                        :href="publication.link || undefined"
                        target="_blank"
                        rel="noreferrer"
                        class="group relative flex flex-col items-center bg-base-200 transition-all duration-300 hover:bg-base-100 hover:shadow-[0_0_30px_rgb(0_0_0/0.1)] max-md:pt-[30px] md:flex-row md:items-start"
                    >
                        <Photo :ids="publication.cover" alt="" :width="188" :height="238" class="h-[238px] w-[188px] shrink-0" />

                        <div class="p-[30px] text-center md:text-left">
                            <h3 class="mb-5 font-title text-[17px] text-primary">{{ publication.name }}</h3>
                            <p>{{ publication.description }}</p>
                        </div>

                        <span class="arrow-on-hover z-1" />
                    </a>
                </li>
            </ul>
        </div>
    </section>
</template>
