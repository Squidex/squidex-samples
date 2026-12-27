<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import HotelGrid from '../components/HotelGrid.vue';
import NotFound from '../components/NotFound.vue';
import Photo from '../components/Photo.vue';
import PostList from '../components/PostList.vue';
import { getDestination } from '../lib/destinations';
import { getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, slug } = defineProps<{ locale: Locale; slug: string }>();

const messages = computed(() => getMessages(locale).destinations);

const { content: destination, error, isLoaded } = useContent(() => getDestination(locale, slug));

const links = computed(() => [
    { name: messages.value.title, url: `/${locale}/destinations` },
    ...(destination.value?.path ?? []).map(x => ({ name: x.name, url: `/${locale}/destinations/${x.slug}` })),
]);

watchEffect(() => destination.value && setMetadata(destination.value.name, destination.value.summary));
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="destination">
        <Breadcrumb :label="messages.path" :links="links" />

        <header class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12">
            <div class="order-2 md:order-1 md:pb-4">
                <h1 class="text-4xl md:text-5xl">{{ destination.name }}</h1>
                <p class="mt-4 text-xl">{{ destination.summary }}</p>

                <ul v-if="destination.children.length > 0" class="mt-6 flex flex-wrap gap-3">
                    <li v-for="child in destination.children" :key="child.id">
                        <RouterLink :to="`/${locale}/destinations/${child.slug}`" class="btn text-base">{{ child.name }}</RouterLink>
                    </li>
                </ul>
            </div>

            <Photo
                :id="destination.photo?.[0]"
                alt=""
                eager
                sizes="(min-width: 768px) 60vw, 100vw"
                class="order-1 aspect-3/2 rounded-box md:order-2"
            />
        </header>

        <section class="mt-16">
            <h2 class="mb-8 text-3xl">{{ messages.hotels }} {{ destination.name }}</h2>

            <HotelGrid v-if="destination.hotels.length > 0" :hotels="destination.hotels" :locale="locale" />
            <p v-else>{{ messages.empty }}</p>
        </section>

        <section v-if="destination.posts.length > 0" class="mt-16">
            <h2 class="mb-8 text-3xl">{{ messages.posts }} {{ destination.name }}</h2>

            <PostList :posts="destination.posts" :locale="locale" />
        </section>
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
