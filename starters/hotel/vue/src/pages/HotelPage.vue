<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import BookingForm from '../components/BookingForm.vue';
import NotFound from '../components/NotFound.vue';
import Photo from '../components/Photo.vue';
import RichText from '../components/RichText.vue';
import { getHotel } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, slug } = defineProps<{ locale: Locale; slug: string }>();

const messages = computed(() => getMessages(locale));

const { content: hotel, error, isLoaded } = useContent(() => getHotel(locale, slug));

watchEffect(() => hotel.value && setMetadata(hotel.value.name, hotel.value.summary));
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="hotel">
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
                <p class="mt-2 text-xl text-base-content/70">{{ hotel.place }}</p>

                <RichText :html="hotel.description" :locale="locale" class="mt-8" />

                <h2 class="mt-14 mb-4 text-3xl">{{ messages.hotels.rooms }}</h2>

                <div class="overflow-x-auto">
                    <table class="table text-base max-sm:[&_:is(td,th)]:px-2">
                        <thead class="text-base">
                            <tr>
                                <th class="pl-0">{{ messages.hotels.room }}</th>
                                <th class="max-sm:hidden">{{ messages.hotels.size }}</th>
                                <th>{{ messages.hotels.guests }}</th>
                                <th class="pr-0 text-right">{{ messages.hotels.price }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="room in hotel.rooms" :key="room.nameEn">
                                <th class="pl-0">{{ (locale === 'de' && room.nameDe) || room.nameEn }}</th>
                                <td class="max-sm:hidden">{{ room.size }} m²</td>
                                <td>{{ room.guests }}</td>
                                <td class="pr-0 text-right tabular-nums">{{ formatPrice(room.price, locale) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <aside class="grid content-start gap-6 md:pt-2">
                <p class="font-display text-2xl text-secondary">
                    {{ messages.from }} {{ formatPrice(hotel.priceFrom, locale) }}
                    <span class="font-sans text-base">{{ messages.perNight }}</span>
                </p>

                <a href="#booking" class="btn btn-primary btn-lg text-base">{{ messages.hotels.request }}</a>

                <div>
                    <h2 class="mb-2 text-xl">{{ messages.hotels.amenities }}</h2>
                    <ul>
                        <li v-for="amenity in hotel.amenities" :key="amenity" class="border-t border-base-300 py-2">
                            {{ messages.amenities[amenity] }}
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

        <section id="booking" class="mt-16 max-w-3xl scroll-mt-8">
            <h2 class="text-3xl">{{ messages.booking.title }}</h2>
            <p class="mt-2 mb-8">{{ messages.booking.intro }}</p>

            <BookingForm :key="hotel.id" :hotel-id="hotel.id" :messages="messages.booking" />
        </section>
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
