<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { getMessages, type Locale } from '../lib/i18n';
import { setMetadata } from '../lib/metadata';

const { locale } = defineProps<{ locale: Locale }>();

const messages = computed(() => getMessages(locale).notFound);

watchEffect(() => setMetadata(messages.value.title));
</script>

<template>
    <h1 class="text-4xl md:text-5xl">{{ messages.title }}</h1>
    <p class="mt-4 text-xl">{{ messages.text }}</p>
    <RouterLink :to="`/${locale}`" class="btn btn-primary mt-8 text-base">{{ messages.link }}</RouterLink>
</template>
