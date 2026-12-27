<script setup lang="ts">
import Photo from './Photo.vue';

defineProps<{ images: string[]; caption?: string }>();
</script>

<template>
    <figure>
        <div class="flex flex-col gap-4 md:h-[26rem] md:flex-row">
            <Photo
                v-for="id in images"
                :id="id"
                :key="id"
                :alt="caption ?? ''"
                sizes="(min-width: 768px) 50vw, 100vw"
                class="aspect-3/2 min-w-0 rounded-box md:aspect-auto md:h-full md:flex-1 md:first:flex-[2]"
            />
        </div>

        <figcaption v-if="caption" class="mt-3 text-base text-base-content/70">{{ caption }}</figcaption>
    </figure>
</template>
