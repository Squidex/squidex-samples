<script setup lang="ts">
import { computed } from 'vue';
import type { Basics } from '../lib/content';
import Photo from './Photo.vue';

const { basics } = defineProps<{ basics: Basics }>();

const links = computed(() =>
    [
        { name: 'Github', url: basics.githubLink, icon: 'social-github' },
        { name: 'Twitter', url: basics.twitterLink, icon: 'social-twitter' },
        { name: 'LinkedIn', url: basics.linkedInLink, icon: 'social-linkedin' },
        { name: 'Blog', url: basics.blogLink, icon: 'social-blog' },
    ].filter(x => x.url),
);
</script>

<template>
    <header class="bg-linear-to-t from-base-100 from-[41px] to-primary to-[41px] pt-10 text-[#92c1f7] md:pt-[79px]">
        <div class="container-page flex flex-col items-center lg:flex-row lg:items-start lg:justify-between">
            <div class="flex flex-col text-center lg:w-2/5 lg:pb-[69px] lg:text-left">
                <h1 class="animate-intro font-display text-[55px]/[57px] text-primary-content">
                    {{ basics.firstName }}<br />{{ basics.lastName }}
                </h1>

                <p
                    class="animate-intro mt-[17px] [animation-delay:0.1s] mb-[25px] font-title text-[17px] text-primary-content md:mt-[35px] md:mb-[50px]"
                >
                    {{ basics.profession }}
                </p>

                <p class="animate-intro [animation-delay:0.2s] max-md:order-1">{{ basics.summary }}</p>

                <ul
                    class="animate-intro flex [animation-delay:0.3s] justify-center gap-2 max-md:mb-2.5 md:mt-[30px] lg:mt-[60px] lg:justify-start"
                >
                    <li v-for="link in links" :key="link.name">
                        <a :href="link.url" target="_blank" rel="noreferrer" class="tooltip block hover:opacity-80" :data-tip="link.name">
                            <img :src="`/images/${link.icon}.png`" :alt="link.name" width="32" height="32" />
                        </a>
                    </li>
                </ul>
            </div>

            <div class="relative mt-[76px] mr-5 md:mt-10 lg:mt-0 lg:mr-0 lg:w-1/2">
                <Photo
                    :ids="basics.image"
                    :alt="`${basics.firstName} ${basics.lastName}`"
                    :width="512"
                    :height="516"
                    class="animate-intro h-auto w-full"
                />

                <a
                    v-if="basics.emailAddress"
                    :href="`mailto:${basics.emailAddress}`"
                    :title="basics.emailAddress"
                    aria-label="Send an email"
                    class="animate-pop absolute -top-[35px] [animation-delay:0.6s] left-[calc(50%-35px)] size-[70px] rounded-full bg-accent bg-[url(/images/email-icon.png)] bg-size-[27px_21px] bg-center bg-no-repeat shadow-[0_10px_50px_rgb(0_0_0/0.15)] transition-all duration-300 hover:scale-110 hover:bg-[#faff7d] md:top-[calc(50%-35px)] md:-left-[35px] md:hover:top-[calc(50%-45px)]"
                />

                <div
                    class="animate-pop absolute top-[50px] origin-right [animation-delay:0.8s] -right-5 h-[15px] w-[66px] bg-secondary xl:top-0"
                />
                <div class="animate-pop absolute -bottom-7 [animation-delay:0.9s] left-[50px] size-14 border-16 border-secondary" />
            </div>
        </div>
    </header>
</template>
