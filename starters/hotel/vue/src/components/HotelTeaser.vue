<script setup lang="ts">
import { computed } from 'vue';
import type { HotelSummary } from '../lib/content';
import { formatPrice, getMessages, type Locale } from '../lib/i18n';
import Photo from './Photo.vue';

const { locale } = defineProps<{ hotel: HotelSummary; locale: Locale }>();

const messages = computed(() => getMessages(locale));
</script>

<template>
    <article
        class="group relative grid max-w-[40rem] grid-cols-[7rem_1fr] items-center gap-5 rounded-box bg-base-200 pr-5 sm:grid-cols-[11rem_1fr] sm:gap-7"
        data-testid="hotel"
    >
        <Photo :id="hotel.photos[0]" alt="" sizes="11rem" class="h-full min-h-36 rounded-l-box" />

        <div class="py-5">
            <h3 class="text-2xl">
                <RouterLink :to="`/${locale}/hotels/${hotel.slug}`" class="after:absolute after:inset-0 group-hover:underline">
                    {{ hotel.name }}
                </RouterLink>
            </h3>

            <p class="text-base-content/70">{{ hotel.place }}</p>
            <p class="mt-2 text-secondary">{{ messages.from }} {{ formatPrice(hotel.priceFrom, locale) }} {{ messages.perNight }}</p>
        </div>
    </article>
</template>
