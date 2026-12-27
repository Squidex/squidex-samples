<script setup lang="ts">
import { computed } from 'vue';
import type { HotelSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import { getTextParts } from '../lib/richtext';
import HotelTeaser from './HotelTeaser.vue';

const { html, hotels = [], locale } = defineProps<{ html: string; hotels?: HotelSummary[]; locale: Locale }>();

const parts = computed(() => getTextParts(html, hotels, locale));
</script>

<template>
    <div class="grid gap-8 *:min-w-0">
        <template v-for="(part, index) in parts" :key="index">
            <HotelTeaser v-if="part.hotel" :hotel="part.hotel" :locale="locale" />
            <!-- The HTML is sanitized in lib/richtext.ts. -->
            <!-- eslint-disable vue/no-v-html -->
            <div v-else class="prose prose-lg max-w-[65ch] prose-headings:font-normal *:first:mt-0 *:last:mb-0" v-html="part.html" />
            <!-- eslint-enable vue/no-v-html -->
        </template>
    </div>
</template>
