<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import BookingForm from '../components/BookingForm.vue';
import NotFound from '../components/NotFound.vue';
import Offers from '../components/Offers.vue';
import Photo from '../components/Photo.vue';
import Rating from '../components/Rating.vue';
import Reviews from '../components/Reviews.vue';
import RichText from '../components/RichText.vue';
import RoomTable from '../components/RoomTable.vue';
import { getHotelDetails } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, slug } = defineProps<{ locale: Locale; slug: string }>();

const messages = computed(() => getMessages(locale));

const { content: details, error, isLoaded } = useContent(() => getHotelDetails(locale, slug));

const hotel = computed(() => details.value?.hotel);

watchEffect(() => hotel.value && setMetadata(hotel.value.name, hotel.value.summary));
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="details && hotel">
        <Photo
            :id="hotel.photos[0]"
            :alt="hotel.name"
            eager
            sizes="(min-width: 1152px) 1088px, 100vw"
            class="aspect-3/2 rounded-box md:aspect-5/2"
        />

        <div class="mt-10 grid gap-12 md:grid-cols-[1fr_18rem] md:gap-16">
            <div class="min-w-0">
                <h1 class="text-4xl md:text-5xl">{{ hotel.name }}</h1>
                <p class="mt-2 text-xl text-base-content/70">
                    <RouterLink
                        v-if="details.destination"
                        :to="`/${locale}/destinations/${details.destination.slug}`"
                        class="link link-hover"
                    >
                        {{ hotel.place }}
                    </RouterLink>
                    <template v-else>{{ hotel.place }}</template>
                </p>

                <RichText :html="hotel.description" :locale="locale" class="mt-8" />

                <h2 class="mt-14 mb-4 text-3xl">{{ messages.hotels.rooms }}</h2>

                <RoomTable :hotel-slug="hotel.slug" :rooms="details.rooms" :locale="locale" />
            </div>

            <aside class="grid content-start gap-6 md:pt-2">
                <p class="font-display text-2xl text-secondary">
                    {{ messages.from }} {{ formatPrice(hotel.priceFrom, locale) }}
                    <span class="font-sans text-base">{{ messages.perNight }}</span>
                </p>

                <a v-if="details.reviews.length > 0" href="#reviews" class="link link-hover">
                    <Rating :reviews="details.reviews" :locale="locale" />
                </a>

                <a href="#booking" class="btn btn-primary btn-lg text-base">{{ messages.hotels.request }}</a>

                <div>
                    <h2 class="mb-2 text-xl">{{ messages.hotels.amenities }}</h2>
                    <ul>
                        <li v-for="amenity in details.amenities" :key="amenity.id" class="border-t border-base-300 py-2">
                            {{ amenity.name }}
                        </li>
                    </ul>
                </div>

                <a
                    v-if="hotel.location"
                    :href="`https://www.openstreetmap.org/?mlat=${hotel.location.latitude}&mlon=${hotel.location.longitude}&zoom=14`"
                    class="link"
                >
                    {{ messages.hotels.map }}
                </a>
            </aside>
        </div>

        <section v-if="details.offers.length > 0" class="mt-16">
            <h2 class="mb-6 text-3xl">{{ messages.offers.title }}</h2>

            <Offers :offers="details.offers" :locale="locale" />
        </section>

        <div v-if="hotel.photos.length > 1" class="mt-16 grid gap-4 sm:grid-cols-2">
            <Photo
                v-for="id in hotel.photos.slice(1)"
                :id="id"
                :key="id"
                :alt="hotel.name"
                sizes="(min-width: 640px) 50vw, 100vw"
                class="aspect-3/2 rounded-box"
            />
        </div>

        <Reviews :key="hotel.id" :hotel-id="hotel.id" :reviews="details.reviews" :locale="locale" />

        <section id="booking" class="mt-16 max-w-3xl scroll-mt-8">
            <h2 class="text-3xl">{{ messages.booking.title }}</h2>
            <p class="mt-2 mb-8">{{ messages.booking.intro }}</p>

            <BookingForm :key="hotel.id" :hotel-id="hotel.id" :locale="locale" :messages="messages.booking" />
        </section>
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
