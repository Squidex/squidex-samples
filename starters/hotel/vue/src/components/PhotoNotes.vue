<script setup lang="ts">
import type { PhotoNote } from '../lib/content';
import type { Locale } from '../lib/i18n';
import Photo from './Photo.vue';

const { image } = defineProps<{ title?: string; image?: string; notes: PhotoNote[]; locale: Locale }>();

function getAnchor(index: number) {
    return `note-${image?.substring(0, 8)}-${index + 1}`;
}
</script>

<template>
    <section data-testid="photo-notes">
        <h2 v-if="title" class="mb-8 text-3xl">{{ title }}</h2>

        <div class="grid items-start gap-8 md:grid-cols-[2fr_1fr] md:gap-10">
            <div class="relative">
                <Photo :id="image" :alt="title ?? ''" sizes="(min-width: 768px) 66vw, 100vw" class="rounded-box" />

                <a
                    v-for="(note, index) in notes"
                    :key="index"
                    :href="`#${getAnchor(index)}`"
                    :aria-label="note.title"
                    :style="{ left: `${note.x}%`, top: `${note.y}%` }"
                    class="absolute grid size-9 -translate-1/2 place-items-center rounded-full bg-base-100 font-semibold text-base-content shadow-md outline-offset-2 transition-transform motion-safe:hover:scale-110"
                >
                    {{ index + 1 }}
                </a>
            </div>

            <ol>
                <li
                    v-for="(note, index) in notes"
                    :id="getAnchor(index)"
                    :key="index"
                    class="grid scroll-mt-8 grid-cols-[1.5rem_1fr] gap-x-3 border-t border-base-300 px-3 py-4 last:border-b target:bg-base-200"
                >
                    <span class="font-semibold text-secondary">{{ index + 1 }}</span>

                    <div>
                        <h3 class="text-xl">{{ note.title }}</h3>

                        <p v-if="note.text" class="mt-1">{{ note.text }}</p>

                        <RouterLink v-if="note.hotel" :to="`/${locale}/hotels/${note.hotel.slug}`" class="link mt-1 inline-block">
                            {{ note.hotel.name }}
                        </RouterLink>
                    </div>
                </li>
            </ol>
        </div>
    </section>
</template>
