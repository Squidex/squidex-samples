<script setup lang="ts">
import { computed } from 'vue';
import type { Section } from '../lib/content';
import type { Locale } from '../lib/i18n';
import Photo from './Photo.vue';

const { hero, locale } = defineProps<{ hero: Extract<Section, { schemaName: 'hero' }>; locale: Locale; isFirst: boolean }>();

const isLocal = computed(() => hero.linkUrl?.startsWith('/'));
</script>

<template>
    <section class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12">
        <div class="order-2 md:order-1 md:pb-4">
            <component :is="isFirst ? 'h1' : 'h2'" class="text-4xl sm:text-5xl lg:text-[3.5rem]">{{ hero.title }}</component>

            <p v-if="hero.text" class="mt-5 max-w-[34ch] text-xl">{{ hero.text }}</p>

            <template v-if="hero.linkText && hero.linkUrl">
                <RouterLink v-if="isLocal" :to="`/${locale}${hero.linkUrl}`" class="btn btn-primary btn-lg mt-8 text-base">
                    {{ hero.linkText }}
                </RouterLink>
                <a v-else :href="hero.linkUrl" class="btn btn-primary btn-lg mt-8 text-base">{{ hero.linkText }}</a>
            </template>
        </div>

        <Photo
            :id="hero.image"
            alt=""
            eager
            sizes="(min-width: 768px) 60vw, 100vw"
            class="order-1 aspect-3/2 rounded-box md:order-2 md:aspect-5/4"
        />
    </section>
</template>
