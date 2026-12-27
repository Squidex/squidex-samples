<script setup lang="ts">
import { computed, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import Footer from './components/Footer.vue';
import { getMenu, getSettings } from './lib/content';
import { getMessages, toLocale, type Locale } from './lib/i18n';
import { getImageUrl } from './lib/images';
import { useContent } from './lib/loading';
import { websiteName } from './lib/metadata';

const route = useRoute();

const locale = computed(() => toLocale(route.path.split('/')[1]));
const messages = computed(() => getMessages(locale.value));
const otherLocale = computed(() => (locale.value === 'en' ? 'de' : 'en'));

const { content: layout, error } = useContent(() => loadLayout(locale.value));

watchEffect(() => (document.documentElement.lang = locale.value));

async function loadLayout(locale: Locale) {
    const [menu, settings] = await Promise.all([getMenu(locale), getSettings(locale)]);

    websiteName.value = settings.name;

    return { menu, settings };
}
</script>

<template>
    <p v-if="error" role="alert" class="container-page py-10">{{ error.message }}</p>

    <template v-else-if="layout">
        <header class="container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6">
            <RouterLink :to="`/${locale}`" class="mr-auto flex items-center gap-3 font-display text-2xl">
                <img v-if="layout.settings.logo?.[0]" :src="getImageUrl(layout.settings.logo[0], 80)" alt="" class="h-9" />
                {{ layout.settings.name }}
            </RouterLink>

            <nav class="flex flex-wrap gap-x-6 gap-y-1">
                <RouterLink :to="`/${locale}/hotels`" class="link link-hover">{{ messages.menu.hotels }}</RouterLink>
                <RouterLink :to="`/${locale}/destinations`" class="link link-hover">{{ messages.menu.destinations }}</RouterLink>
                <RouterLink :to="`/${locale}/journal`" class="link link-hover">{{ messages.menu.journal }}</RouterLink>

                <RouterLink v-for="page in layout.menu.items" :key="page.id" :to="`/${locale}/${page.slug}`" class="link link-hover">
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

        <Footer :settings="layout.settings" />
    </template>
</template>
