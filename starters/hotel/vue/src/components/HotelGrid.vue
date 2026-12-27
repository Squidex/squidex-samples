<script setup lang="ts">
import type { HotelSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import HotelCard from './HotelCard.vue';

defineProps<{ hotels: HotelSummary[]; locale: Locale }>();
</script>

<template>
    <div class="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        <HotelCard v-for="hotel in hotels" :key="hotel.id" :hotel="hotel" :locale="locale" />
    </div>
</template>
