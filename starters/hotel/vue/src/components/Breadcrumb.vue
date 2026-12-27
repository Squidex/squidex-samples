<script setup lang="ts">
defineProps<{ label: string; links: { name: string; url: string }[] }>();
</script>

<template>
    <nav :aria-label="label" class="breadcrumbs mb-6 py-0 text-base">
        <ol>
            <li v-for="{ name, url } in links" :key="url">
                <RouterLink :to="url">{{ name }}</RouterLink>
            </li>
        </ol>
    </nav>
</template>
