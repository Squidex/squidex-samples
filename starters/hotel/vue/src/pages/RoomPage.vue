<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import BookingForm from '../components/BookingForm.vue';
import Breadcrumb from '../components/Breadcrumb.vue';
import NotFound from '../components/NotFound.vue';
import Photo from '../components/Photo.vue';
import RichText from '../components/RichText.vue';
import RoomTable from '../components/RoomTable.vue';
import { getRoomDetails } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, room: roomSlug, slug } = defineProps<{ locale: Locale; slug: string; room: string }>();

const messages = computed(() => getMessages(locale));

const { content: details, error, isLoaded } = useContent(() => getRoomDetails(locale, slug, roomSlug));

const links = computed(() => [
    { name: messages.value.hotels.title, url: `/${locale}/hotels` },
    { name: details.value?.hotel.name ?? '', url: `/${locale}/hotels/${slug}` },
]);

watchEffect(() => {
    if (details.value) {
        const { hotel, room } = details.value;

        setMetadata(`${room.name}, ${hotel.name}`, hotel.summary);
    }
});
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="details">
        <Breadcrumb :label="messages.destinations.path" :links="links" />

        <article>
            <div class="grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12">
                <div class="order-2 md:order-1 md:pb-4">
                    <h1 class="text-4xl md:text-5xl">{{ details.room.name }}</h1>

                    <p class="mt-4 text-xl text-base-content/70">
                        <template v-if="details.room.size">{{ details.room.size }} m², </template>{{ details.room.guests }}
                        {{ messages.hotels.guests }}
                    </p>

                    <p class="mt-4 font-display text-2xl text-secondary">
                        {{ formatPrice(details.room.price, locale) }}
                        <span class="font-sans text-base">{{ messages.perNight }}</span>
                    </p>

                    <RichText :html="details.room.description ?? ''" :locale="locale" class="mt-6" />
                </div>

                <Photo
                    :id="details.room.photos?.[0]"
                    :alt="details.room.name"
                    eager
                    sizes="(min-width: 768px) 60vw, 100vw"
                    class="order-1 aspect-3/2 rounded-box md:order-2"
                />
            </div>

            <div v-if="details.room.photos && details.room.photos.length > 1" class="mt-10 grid gap-4 sm:grid-cols-2">
                <Photo
                    v-for="id in details.room.photos.slice(1)"
                    :id="id"
                    :key="id"
                    :alt="details.room.name"
                    sizes="(min-width: 640px) 50vw, 100vw"
                    class="aspect-3/2 rounded-box"
                />
            </div>
        </article>

        <section id="booking" class="mt-16 max-w-3xl scroll-mt-8">
            <h2 class="text-3xl">{{ messages.booking.title }}</h2>
            <p class="mt-2 mb-8">{{ messages.booking.intro }}</p>

            <BookingForm
                :key="details.room.id"
                :hotel-id="details.hotel.id"
                :room-id="details.room.id"
                :locale="locale"
                :messages="messages.booking"
            />
        </section>

        <section v-if="details.others.length > 0" class="mt-16">
            <h2 class="mb-4 text-3xl">{{ messages.hotels.others }}</h2>

            <RoomTable :hotel-slug="details.hotel.slug" :rooms="details.others" :locale="locale" />
        </section>
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
