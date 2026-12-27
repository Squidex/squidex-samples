<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import NotFound from '../components/NotFound.vue';
import Photo from '../components/Photo.vue';
import PostList from '../components/PostList.vue';
import PostMeta from '../components/PostMeta.vue';
import Sections from '../components/Sections.vue';
import { getPost } from '../lib/graphql';
import { getMessages, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, slug } = defineProps<{ locale: Locale; slug: string }>();

const messages = computed(() => getMessages(locale));

const { content: post, error, isLoaded } = useContent(() => getPost(locale, slug));

watchEffect(() => post.value && setMetadata(post.value.title, post.value.summary));
</script>

<template>
    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="post">
        <article>
            <header class="grid items-end gap-8 md:grid-cols-[7fr_5fr] md:gap-12">
                <div>
                    <PostMeta :post="post" :locale="locale" />

                    <h1 class="mt-3 text-4xl md:text-5xl">{{ post.title }}</h1>
                    <p class="mt-5 max-w-[45ch] text-xl">{{ post.summary }}</p>

                    <p v-if="post.author.name" class="mt-5 text-base-content/70">
                        {{ messages.journal.by }} {{ [post.author.name, post.author.role].filter(x => !!x).join(', ') }}
                    </p>
                </div>

                <Photo
                    :id="post.cover[0]"
                    alt=""
                    eager
                    sizes="(min-width: 768px) 40vw, 100vw"
                    class="aspect-3/2 rounded-box md:aspect-4/5"
                />
            </header>

            <div class="mt-12 md:mt-16">
                <Sections :sections="post.body" :locale="locale" />
            </div>
        </article>

        <aside v-if="post.related.length > 0" class="mt-20">
            <h2 class="mb-8 text-3xl">{{ messages.journal.related }} {{ messages.categories[post.category] }}</h2>

            <PostList :posts="post.related" :locale="locale" />
        </aside>
    </template>

    <NotFound v-else-if="isLoaded" :locale="locale" />
</template>
