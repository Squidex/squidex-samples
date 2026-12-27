<script setup lang="ts">
import { computed } from 'vue';
import type { DestinationSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';

const { destinations, parentId } = defineProps<{ parentId: string; destinations: DestinationSummary[]; locale: Locale }>();

const children = computed(() => destinations.filter(x => x.parent?.includes(parentId)));
</script>

<template>
    <ul v-if="children.length > 0" class="border-l border-base-300 pl-5">
        <li v-for="child in children" :key="child.id" class="py-1">
            <RouterLink :to="`/${locale}/destinations/${child.slug}`" class="link link-hover">{{ child.name }}</RouterLink>

            <DestinationTree :parent-id="child.id" :destinations="destinations" :locale="locale" />
        </li>
    </ul>
</template>
