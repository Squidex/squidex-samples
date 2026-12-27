<script setup lang="ts">
import { computed } from 'vue';
import type { Review } from '../lib/content';
import { getMessages, type Locale } from '../lib/i18n';
import Rating from './Rating.vue';
import ReviewForm from './ReviewForm.vue';
import Stars from './Stars.vue';

const { locale } = defineProps<{ hotelId: string; reviews: Review[]; locale: Locale }>();

const messages = computed(() => getMessages(locale).reviews);
</script>

<template>
    <section id="reviews" class="mt-16 scroll-mt-8">
        <h2 class="text-3xl">{{ messages.title }}</h2>

        <template v-if="reviews.length > 0">
            <Rating :reviews="reviews" :locale="locale" class="mt-2" />

            <ul class="mt-8 grid gap-6 md:grid-cols-2">
                <li v-for="review in reviews" :key="review.id" class="rounded-box bg-base-200 p-6" data-testid="review">
                    <Stars :value="review.rating" :label="`${review.rating} ${messages.stars}`" />

                    <p class="mt-3">{{ review.text }}</p>
                    <p class="mt-3 text-base-content/70">{{ review.name }}</p>
                </li>
            </ul>
        </template>

        <p v-else class="mt-2">{{ messages.empty }}</p>

        <details class="mt-8 max-w-3xl">
            <summary class="btn text-base">{{ messages.write }}</summary>

            <p class="mt-6 mb-6">{{ messages.intro }}</p>

            <ReviewForm :hotel-id="hotelId" :messages="messages" />
        </details>
    </section>
</template>
