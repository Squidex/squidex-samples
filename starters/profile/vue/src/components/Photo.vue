<script setup lang="ts">
import { computed } from 'vue';
import { getImageUrl } from '../lib/images';

const {
    ids,
    width,
    height,
    mode = 'Crop',
} = defineProps<{
    ids?: string[];
    alt: string;
    height: number;
    mode?: 'Crop' | 'Pad';
    width: number;
}>();

const urls = computed(() => {
    const id = ids?.[0];

    return id ? [1, 2].map(scale => getImageUrl(id, width * scale, height * scale, mode)) : ['/images/placeholder.jpg'];
});
</script>

<template>
    <img
        :src="urls[0]"
        :srcset="urls[1] ? `${urls[0]}, ${urls[1]} 2x` : undefined"
        :width="width"
        :height="height"
        :alt="alt"
        class="object-cover"
    />
</template>
