<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import DestinationTree from '../components/DestinationTree.vue';
import { getDestinations } from '../lib/content';
import { getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale } = defineProps<{ locale: Locale }>();

const messages = computed(() => getMessages(locale).destinations);

const { content: destinations, error } = useContent(() => getDestinations(locale));

watchEffect(() => setMetadata(messages.value.title, messages.value.intro));
</script>

<template>
    <h1 class="text-4xl md:text-5xl">{{ messages.title }}</h1>
    <p class="mt-4 text-xl">{{ messages.intro }}</p>

    <p v-if="error" role="alert">{{ error.message }}</p>

    <div v-else-if="destinations" class="mt-12 grid gap-12 md:grid-cols-2">
        <section v-for="root in destinations.items.filter(x => !x.parent?.length)" :key="root.id">
            <h2 class="text-3xl">
                <RouterLink :to="`/${locale}/destinations/${root.slug}`" class="link link-hover">{{ root.name }}</RouterLink>
            </h2>

            <p class="mt-2">{{ root.summary }}</p>

            <DestinationTree :parent-id="root.id" :destinations="destinations.items" :locale="locale" class="mt-4" />
        </section>
    </div>
</template>
