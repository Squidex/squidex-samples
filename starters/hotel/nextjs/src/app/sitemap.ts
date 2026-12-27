import type { MetadataRoute } from 'next';
import { getDestinations, getHotels, getPages, getPosts, getRooms } from '@/lib/content';
import { LOCALES } from '@/lib/i18n';
import { SITE_URL } from '@/lib/squidex';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // The slugs are the same for all languages.
    const [destinations, hotels, pages, posts, rooms] = await Promise.all([
        getDestinations('en'),
        getHotels('en'),
        getPages('en'),
        getPosts('en', { take: 200 }),
        getRooms('en'),
    ]);

    const paths = [
        '/destinations',
        '/hotels',
        '/journal',
        ...pages.items.map(x => (x.slug === 'home' ? '' : `/${x.slug}`)),
        ...destinations.items.map(x => `/destinations/${x.slug}`),
        ...hotels.items.flatMap(hotel => [
            `/hotels/${hotel.slug}`,
            ...rooms.items.filter(x => x.hotel.includes(hotel.id)).map(x => `/hotels/${hotel.slug}/rooms/${x.slug}`),
        ]),
        ...posts.items.map(x => `/journal/${x.slug}`),
    ];

    return paths.flatMap(path => LOCALES.map(locale => ({ url: `${SITE_URL}/${locale}${path}` })));
}
