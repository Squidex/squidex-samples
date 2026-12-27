import type { MetadataRoute } from 'next';
import { getHotels, getPages, getPosts } from '@/lib/content';
import { LOCALES } from '@/lib/i18n';
import { SITE_URL } from '@/lib/squidex';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // The slugs are the same for all languages.
    const [hotels, pages, posts] = await Promise.all([getHotels('en'), getPages('en'), getPosts('en', { take: 200 })]);

    const paths = [
        '/hotels',
        '/journal',
        ...pages.items.map(x => (x.slug === 'home' ? '' : `/${x.slug}`)),
        ...hotels.items.map(x => `/hotels/${x.slug}`),
        ...posts.items.map(x => `/journal/${x.slug}`),
    ];

    return paths.flatMap(path => LOCALES.map(locale => ({ url: `${SITE_URL}/${locale}${path}` })));
}
