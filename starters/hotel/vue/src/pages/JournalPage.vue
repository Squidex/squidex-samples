<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import PostList from '../components/PostList.vue';
import { getPosts, POSTS_PER_PAGE } from '../lib/content';
import { getMessages, type Category, type Locale } from '../lib/i18n';
import { useContent } from '../lib/loading';
import { setMetadata } from '../lib/metadata';

const { locale, ...query } = defineProps<{ locale: Locale; category?: string; page?: string; search?: string }>();

const router = useRouter();

const categories = computed(() => getMessages(locale).categories);
const messages = computed(() => getMessages(locale).journal);

const category = computed(() => Object.keys(categories.value).find(x => x === query.category));
const page = computed(() => Math.max(1, Math.floor(Number(query.page)) || 1));
const search = computed(() => query.search?.trim().substring(0, 100) ?? '');

const { content: posts, error } = useContent(() => getPosts(locale, { category: category.value, page: page.value, search: search.value }));

// Own value for the field, because it would be reset if the posts are loaded while somebody is typing.
const searchText = ref('');

watchEffect(() => (searchText.value = search.value));

watchEffect(() => setMetadata(messages.value.title, messages.value.intro));

function getLink(values: { category?: string; page?: number }) {
    return {
        path: `/${locale}/journal`,
        query: {
            category: values.category,
            search: search.value || undefined,
            page: values.page && values.page > 1 ? values.page : undefined,
        },
    };
}

function find() {
    router.push({ query: { category: category.value, search: searchText.value } });
}
</script>

<template>
    <h1 class="text-4xl md:text-5xl">{{ messages.title }}</h1>
    <p class="mt-4 text-xl">{{ messages.intro }}</p>

    <div class="my-10 flex flex-wrap items-center justify-between gap-6">
        <nav class="flex flex-wrap gap-2">
            <RouterLink
                v-for="key in [undefined, ...(Object.keys(categories) as Category[])]"
                :key="key ?? ''"
                :to="getLink({ category: key })"
                :aria-current="key === category ? 'page' : undefined"
                :class="key === category ? 'btn-primary' : 'btn-ghost'"
                class="btn text-base"
            >
                {{ key ? categories[key] : messages.all }}
            </RouterLink>
        </nav>

        <form role="search" class="join" @submit.prevent="find">
            <input
                v-model="searchText"
                type="search"
                name="search"
                :aria-label="messages.search"
                :placeholder="messages.search"
                class="input join-item w-56 text-base"
            />
            <button type="submit" class="btn join-item text-base">{{ messages.searchButton }}</button>
        </form>
    </div>

    <p v-if="error" role="alert">{{ error.message }}</p>

    <template v-else-if="posts">
        <PostList v-if="posts.items.length > 0" :posts="posts.items" :locale="locale" />
        <p v-else class="text-xl">{{ messages.empty }}</p>

        <div class="mt-8 flex flex-wrap gap-6">
            <RouterLink v-if="page > 1" :to="getLink({ category, page: page - 1 })" rel="prev" class="link">{{
                messages.newer
            }}</RouterLink>

            <RouterLink v-if="page * POSTS_PER_PAGE < posts.total" :to="getLink({ category, page: page + 1 })" rel="next" class="link">
                {{ messages.older }}
            </RouterLink>
        </div>
    </template>
</template>
