<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import HotelGrid from '../components/HotelGrid.vue';
import { getAmenities, getHotels } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const PRICES = [175, 200, 250];

const { locale, ...search } = defineProps<{ locale: Locale; amenity?: string; maxPrice?: string }>();

const router = useRouter();

const messages = computed(() => getMessages(locale).hotels);

const { content: amenities, error: amenitiesError } = useContent(() => getAmenities(locale));

// The address contains the slug, but hotels reference the ID of the amenity.
const amenity = computed(() => amenities.value?.items.find(x => x.slug === search.amenity));
const maxPrice = computed(() => PRICES.find(x => String(x) === search.maxPrice));

const { content: hotels, error: hotelsError } = useContent(async () => {
    return amenities.value && getHotels(locale, { amenityId: amenity.value?.id, maxPrice: maxPrice.value });
});

const error = computed(() => amenitiesError.value ?? hotelsError.value);

// Own values for the fields, because they would be reset if the hotels are loaded while somebody is choosing.
const selectedAmenity = ref('');
const selectedPrice = ref<number | ''>('');

watchEffect(() => (selectedAmenity.value = amenity.value?.slug ?? ''));
watchEffect(() => (selectedPrice.value = maxPrice.value ?? ''));

watchEffect(() => setMetadata(messages.value.title, messages.value.intro));

function filter() {
    router.push({ query: { amenity: selectedAmenity.value, maxPrice: selectedPrice.value } });
}
</script>

<template>
    <h1 class="text-4xl md:text-5xl">{{ messages.title }}</h1>
    <p class="mt-4 text-xl">{{ messages.intro }}</p>

    <form class="my-10 flex flex-wrap items-end gap-4" @submit.prevent="filter">
        <label>
            <span class="mb-1 block">{{ messages.amenity }}</span>
            <select v-model="selectedAmenity" name="amenity" class="select w-52 text-base">
                <option value="">{{ messages.any }}</option>
                <option v-for="{ id, name, slug } in amenities?.items" :key="id" :value="slug">{{ name }}</option>
            </select>
        </label>

        <label>
            <span class="mb-1 block">{{ messages.maxPrice }}</span>
            <select v-model="selectedPrice" name="maxPrice" class="select w-40 text-base">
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
