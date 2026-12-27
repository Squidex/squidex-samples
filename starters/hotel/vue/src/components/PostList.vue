<script setup lang="ts">
import type { PostSummary } from '../lib/content';
import type { Locale } from '../lib/i18n';
import Photo from './Photo.vue';
import PostMeta from './PostMeta.vue';

defineProps<{ posts: PostSummary[]; locale: Locale }>();
</script>

<template>
    <div class="border-b border-base-300">
        <article
            v-for="post in posts"
            :key="post.id"
            class="group relative grid gap-5 border-t border-base-300 py-8 sm:grid-cols-[14rem_1fr] sm:gap-8"
            data-testid="post"
        >
            <div class="overflow-hidden rounded-box">
                <Photo
                    :id="post.cover[0]"
                    alt=""
                    sizes="(min-width: 640px) 14rem, 100vw"
                    class="aspect-3/2 transition-transform duration-700 motion-safe:group-hover:scale-103"
                />
            </div>

            <div>
                <PostMeta :post="post" :locale="locale" />

                <h3 class="mt-1 text-2xl">
                    <RouterLink :to="`/${locale}/journal/${post.slug}`" class="after:absolute after:inset-0">{{ post.title }}</RouterLink>
                </h3>

                <p class="mt-2 max-w-[55ch]">{{ post.summary }}</p>
            </div>
        </article>
    </div>
</template>
