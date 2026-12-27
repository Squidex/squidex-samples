<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { getMenu } from './lib/content';
import { getMessages, toLocale } from './lib/i18n';
import { useContent } from './lib/loading';

const route = useRoute();

const locale = computed(() => toLocale(route.path.split('/')[1]));
const messages = computed(() => getMessages(locale.value));
const otherLocale = computed(() => (locale.value === 'en' ? 'de' : 'en'));

const { content: menu, error } = useContent(() => getMenu(locale.value));

watchEffect(() => (document.documentElement.lang = locale.value));
</script>

<template>
    <p v-if="error" role="alert" class="container-page py-10">{{ error.message }}</p>

    <template v-else-if="menu">
        <header class="container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6">
            <RouterLink :to="`/${locale}`" class="mr-auto font-display text-2xl">Quiet Hours</RouterLink>

            <nav class="flex flex-wrap gap-x-6 gap-y-1">
                <RouterLink :to="`/${locale}/hotels`" class="link link-hover">{{ messages.menu.hotels }}</RouterLink>
                <RouterLink :to="`/${locale}/journal`" class="link link-hover">{{ messages.menu.journal }}</RouterLink>

                <RouterLink v-for="page in menu.items" :key="page.id" :to="`/${locale}/${page.slug}`" class="link link-hover">
                    {{ page.title }}
                </RouterLink>

                <a
                    :href="route.path.replace(/^\/\w+/, `/${otherLocale}`)"
                    :hreflang="otherLocale"
                    :lang="otherLocale"
                    class="link link-hover"
                >
                    {{ messages.language }}
                </a>
            </nav>
        </header>

        <main class="container-page grow py-8 md:py-12">
            <RouterView />
        </main>

        <footer class="mt-16 bg-neutral py-10 text-neutral-content">
            <div class="container-page flex flex-wrap justify-between gap-4">
                <p>{{ messages.footer }}</p>
                <p>Content by <a href="https://squidex.io" class="link">Squidex</a></p>
            </div>
        </footer>
    </template>
</template>
