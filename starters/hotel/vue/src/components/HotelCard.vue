<script setup lang="ts">
import { computed } from 'vue';
import type { HotelSummary } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import Photo from './Photo.vue';

const { locale } = defineProps<{ hotel: HotelSummary; locale: Locale }>();

const messages = computed(() => getMessages(locale));
</script>

<template>
    <article class="group relative" data-testid="hotel">
        <div class="overflow-hidden rounded-box">
            <Photo
                :id="hotel.photos[0]"
                alt=""
                sizes="(min-width: 768px) 33vw, 100vw"
                class="aspect-4/5 transition-transform duration-700 motion-safe:group-hover:scale-103"
            />
        </div>

        <h3 class="mt-4 text-2xl">
            <RouterLink :to="`/${locale}/hotels/${hotel.slug}`" class="after:absolute after:inset-0">{{ hotel.name }}</RouterLink>
        </h3>

        <p class="text-base-content/70">{{ hotel.place }}</p>
        <p class="mt-2">{{ hotel.summary }}</p>
        <p class="mt-2 text-secondary">{{ messages.from }} {{ formatPrice(hotel.priceFrom, locale) }} {{ messages.perNight }}</p>
    </article>
</template>
