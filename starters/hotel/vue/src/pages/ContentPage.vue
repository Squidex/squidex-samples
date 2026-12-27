<script setup lang="ts">
import { watchEffect } from 'vue';
import NotFound from '../components/NotFound.vue';
import Sections from '../components/Sections.vue';
import { getPage } from '../lib/graphql';
import type { Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, slug = 'home' } = defineProps<{ locale: Locale; slug?: string }>();

const { content: page, error, isLoaded } = useContent(() => getPage(locale, slug));

watchEffect(() => page.value && setMetadata(page.value.title, page.value.description));
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="page">
        <h1 v-if="page.slug !== 'home'" class="mb-10 text-4xl md:text-5xl">{{ page.title }}</h1>

        <Sections :sections="page.sections" :locale="locale" />
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
