<script setup lang="ts">
import { getImageUrl } from '../lib/images';

defineProps<{ id?: string; alt: string; eager?: boolean; sizes: string }>();
</script>

<template>
    <div v-if="!id" class="bg-base-200" />
    <img
        v-else
        :srcset="[400, 800, 1600].map(x => `${getImageUrl(id!, x)} ${x}w`).join(', ')"
        :sizes="sizes"
        :src="getImageUrl(id, 800)"
        :alt="alt"
        :loading="eager ? 'eager' : 'lazy'"
        class="w-full object-cover"
    />
</template>
