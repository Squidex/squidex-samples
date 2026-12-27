<script setup lang="ts">
import { computed } from 'vue';
import type { HotelSummary, Offer } from '../lib/content';
import { formatDate, getMessages, type Locale } from '../lib/i18n';

// The hotels are only shown in the list for all hotels.
const { hotels = [], locale } = defineProps<{ offers: Offer[]; hotels?: HotelSummary[]; locale: Locale }>();

const messages = computed(() => getMessages(locale).offers);
</script>

<template>
    <ul class="grid gap-6 md:grid-cols-2">
        <li
            v-for="offer in offers"
            :key="offer.id"
            class="flex items-start gap-5 rounded-box border border-base-300 p-6"
            data-testid="offer"
        >
            <p class="font-display text-3xl text-secondary tabular-nums">−{{ offer.discount }}%</p>

            <div>
                <h3 class="text-xl">{{ offer.title }}</h3>
                <p class="mt-1">{{ offer.text }}</p>

                <p v-if="offer.validTo" class="mt-2 text-base-content/70">{{ messages.until }} {{ formatDate(offer.validTo, locale) }}</p>

                <p v-if="hotels.length > 0" class="mt-2 flex flex-wrap gap-x-4">
                    <RouterLink
                        v-for="hotel in hotels.filter(x => offer.hotels.includes(x.id))"
                        :key="hotel.id"
                        :to="`/${locale}/hotels/${hotel.slug}`"
                        class="link"
                    >
                        {{ hotel.name }}
                    </RouterLink>
                </p>
            </div>
        </li>
    </ul>
</template>
