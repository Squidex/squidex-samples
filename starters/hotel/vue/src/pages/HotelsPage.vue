<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import HotelGrid from '../components/HotelGrid.vue';
import { getHotels } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const PRICES = [175, 200, 250];

const { locale, ...search } = defineProps<{ locale: Locale; amenity?: string; maxPrice?: string }>();

const router = useRouter();

const amenities = computed(() => getMessages(locale).amenities);
const messages = computed(() => getMessages(locale).hotels);

const amenity = computed(() => Object.keys(amenities.value).find(x => x === search.amenity));
const maxPrice = computed(() => PRICES.find(x => String(x) === search.maxPrice));

const { content: hotels, error } = useContent(() => getHotels(locale, { amenity: amenity.value, maxPrice: maxPrice.value }));

watchEffect(() => setMetadata(messages.value.title, messages.value.intro));

function filter(event: Event) {
    const form = new FormData(event.target as HTMLFormElement);

    router.push({ query: { amenity: String(form.get('amenity')), maxPrice: String(form.get('maxPrice')) } });
}
</script>

<template>
    <h1 class="text-4xl md:text-5xl">{{ messages.title }}</h1>
    <p class="mt-4 text-xl">{{ messages.intro }}</p>

    <form class="my-10 flex flex-wrap items-end gap-4" @submit.prevent="filter">
        <label>
            <span class="mb-1 block">{{ messages.amenity }}</span>
            <select name="amenity" :value="amenity ?? ''" class="select w-52 text-base">
                <option value="">{{ messages.any }}</option>
                <option v-for="(label, key) in amenities" :key="key" :value="key">{{ label }}</option>
            </select>
        </label>

        <label>
            <span class="mb-1 block">{{ messages.maxPrice }}</span>
            <select name="maxPrice" :value="maxPrice ?? ''" class="select w-40 text-base">
                <option value="">{{ messages.any }}</option>
                <option v-for="price in PRICES" :key="price" :value="price">{{ messages.upTo }} {{ formatPrice(price, locale) }}</option>
            </select>
        </label>

        <button type="submit" class="btn btn-primary text-base">{{ messages.apply }}</button>

        <RouterLink v-if="amenity || maxPrice" :to="`/${locale}/hotels`" class="link py-2">{{ messages.reset }}</RouterLink>
    </form>

    <p v-if="error" role="alert">{{ error.message }}</p>
    <HotelGrid v-else-if="hotels?.items.length" :hotels="hotels.items" :locale="locale" />
    <p v-else-if="hotels" class="text-xl">{{ messages.empty }}</p>
</template>
