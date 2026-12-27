<script setup lang="ts">
import { computed } from 'vue';
import type { Review } from '../lib/content';
import { formatRating, getMessages, type Locale } from '../lib/i18n';
import Stars from './Stars.vue';

// The average of all published reviews, for example "4.5 out of 5, 2 reviews".
const { locale, reviews } = defineProps<{ reviews: Review[]; locale: Locale }>();

const average = computed(() => reviews.reduce((sum, x) => sum + x.rating, 0) / reviews.length);
const messages = computed(() => getMessages(locale).reviews);
</script>

<template>
    <p class="flex flex-wrap items-center gap-x-3" data-testid="rating">
        <Stars :value="Math.round(average)" />

        <span>
            {{ formatRating(average, locale) }} {{ messages.stars }}, {{ reviews.length }}
            {{ reviews.length === 1 ? messages.count.one : messages.count.other }}
        </span>
    </p>
</template>
