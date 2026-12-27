<script setup lang="ts">
import type { Project } from '../lib/content';
import Heading from './Heading.vue';
import Photo from './Photo.vue';
import Slider from './Slider.vue';

defineProps<{ projects: Project[] }>();
</script>

<template>
    <section class="bg-linear-to-t from-neutral from-[70px] to-base-100 to-[70px] pt-16">
        <div class="container-page">
            <Heading class="text-base-content md:mb-[25px]">Projects I have built</Heading>

            <Slider>
                <li
                    v-for="project in projects"
                    :key="project.id"
                    class="carousel-item box-border block w-full py-[35px] md:w-1/2 md:pl-[38px] lg:w-1/3"
                >
                    <a
                        :href="project.link || undefined"
                        target="_blank"
                        rel="noreferrer"
                        class="group relative top-0 block h-full bg-base-200 transition-all duration-300 hover:-top-2.5 hover:bg-base-100 hover:shadow-[0_0_30px_rgb(0_0_0/0.13)]"
                    >
                        <Photo :ids="project.image" alt="" :width="305" :height="236" class="h-auto w-full" />

                        <span
                            v-if="project.label"
                            class="absolute top-3.5 right-3.5 rounded-full bg-[#041324]/65 px-[15px] py-1.5 font-title text-[13px] text-white"
                            >{{ project.label }}</span
                        >

                        <div class="px-[25px] pt-[25px] pb-[50px]">
                            <h3 class="mb-[13px] font-title text-[17px] text-base-content">{{ project.name }}</h3>
                            <p>{{ project.description }}</p>
                        </div>

                        <span class="arrow-on-hover" />
                    </a>
                </li>
            </Slider>
        </div>
    </section>
</template>
