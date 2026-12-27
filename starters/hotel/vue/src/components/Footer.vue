<script setup lang="ts">
import type { Settings } from '../lib/content';

defineProps<{ settings: Settings }>();
</script>

<template>
    <footer class="mt-16 bg-neutral py-10 text-neutral-content">
        <div class="container-page grid gap-8 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
            <div class="sm:max-md:col-span-2">
                <p class="font-display text-xl">{{ settings.name }}</p>
                <p class="mt-2">{{ settings.footer }}</p>
                <p class="mt-2">Content by <a href="https://squidex.io" class="link">Squidex</a></p>
            </div>

            <address class="not-italic">
                <p class="whitespace-pre-line">{{ settings.address }}</p>

                <a v-if="settings.email" :href="`mailto:${settings.email}`" class="link mt-2 block">{{ settings.email }}</a>
                <a v-if="settings.phone" :href="`tel:${settings.phone.replace(/\s/g, '')}`" class="link link-hover block">
                    {{ settings.phone }}
                </a>
            </address>

            <ul>
                <li v-for="{ label, url } in settings.links" :key="url">
                    <a :href="url" class="link link-hover">{{ label }}</a>
                </li>
            </ul>
        </div>
    </footer>
</template>
