import './styles.css';

import { createApp } from 'vue';
import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router';
import App from './App.vue';
import { redirectToLocale, toLocale } from './lib/i18n';
import ContentPage from './pages/ContentPage.vue';
import DestinationPage from './pages/DestinationPage.vue';
import DestinationsPage from './pages/DestinationsPage.vue';
import HotelPage from './pages/HotelPage.vue';
import HotelsPage from './pages/HotelsPage.vue';
import JournalPage from './pages/JournalPage.vue';
import PostPage from './pages/PostPage.vue';
import RoomPage from './pages/RoomPage.vue';

redirectToLocale();

const props = ({ params, query }: RouteLocationNormalized) => ({
    ...query,
    ...params,
    locale: toLocale(String(params.locale)),
});

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/:locale', component: ContentPage, props },
        { path: '/:locale/hotels', component: HotelsPage, props },
        { path: '/:locale/hotels/:slug', component: HotelPage, props },
        { path: '/:locale/hotels/:slug/rooms/:room', component: RoomPage, props },
        { path: '/:locale/destinations', component: DestinationsPage, props },
        { path: '/:locale/destinations/:slug', component: DestinationPage, props },
        { path: '/:locale/journal', component: JournalPage, props },
        { path: '/:locale/journal/:slug', component: PostPage, props },
        { path: '/:locale/home', redirect: to => ({ path: `/${to.params.locale}` }) },
        { path: '/:locale/:slug', component: ContentPage, props },
    ],
    scrollBehavior(to, _, savedPosition) {
        // The browser scrolls to anchors.
        return to.hash ? false : (savedPosition ?? { top: 0 });
    },
});

createApp(App).use(router).mount('#app');
