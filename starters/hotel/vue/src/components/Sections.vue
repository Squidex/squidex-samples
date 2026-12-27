<script setup lang="ts">
import type { Section } from '../lib/content';
import type { Locale } from '../lib/i18n';
import Gallery from './Gallery.vue';
import Hero from './Hero.vue';
import HotelGrid from './HotelGrid.vue';
import Offers from './Offers.vue';
import PhotoNotes from './PhotoNotes.vue';
import PostList from './PostList.vue';
import RichText from './RichText.vue';

// Pages and posts consist of the same components, which editors can combine in any order.
defineProps<{ sections: Section[]; locale: Locale }>();
</script>

<template>
    <div class="grid gap-16 *:min-w-0 md:gap-24">
        <template v-for="(section, index) in sections" :key="index">
            <Gallery v-if="section.schemaName === 'gallery'" :images="section.images" :caption="section.caption" />

            <Hero v-else-if="section.schemaName === 'hero'" :hero="section" :locale="locale" :is-first="index === 0" />

            <section v-else-if="section.schemaName === 'hotel-list'">
                <h2 v-if="section.title" class="mb-8 text-3xl">{{ section.title }}</h2>

                <HotelGrid :hotels="section.hotels" :locale="locale" />
            </section>

            <section v-else-if="section.schemaName === 'latest-posts'">
                <h2 v-if="section.title" class="mb-8 text-3xl">{{ section.title }}</h2>

                <PostList :posts="section.posts" :locale="locale" />
            </section>

            <template v-else-if="section.schemaName === 'offer-list'">
                <section v-if="section.offers.length > 0">
                    <h2 v-if="section.title" class="mb-8 text-3xl">{{ section.title }}</h2>

                    <Offers :offers="section.offers" :hotels="section.hotels" :locale="locale" />
                </section>
            </template>

            <PhotoNotes
                v-else-if="section.schemaName === 'photo-notes'"
                :title="section.title"
                :image="section.image"
                :notes="section.notes"
                :locale="locale"
            />

            <figure v-else-if="section.schemaName === 'quote'" class="max-w-[40rem] border-l-2 border-secondary pl-6 md:pl-10">
                <blockquote class="font-display text-2xl leading-snug text-balance md:text-3xl">{{ section.text }}</blockquote>

                <figcaption v-if="section.source" class="mt-4 text-base-content/70">{{ section.source }}</figcaption>
            </figure>

            <RichText v-else :html="section.html" :hotels="section.hotels" :locale="locale" />
        </template>
    </div>
</template>
