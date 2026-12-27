<script setup lang="ts">
defineProps<{ value: number; label?: string }>();
</script>

<template>
    <span class="flex gap-0.5" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="!label">
        <span v-for="x in 5" :key="x" :class="x > value ? 'bg-base-300' : 'bg-warning'" class="mask size-4 mask-star-2" />
    </span>
</template>
