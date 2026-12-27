import type { Metadata } from 'next';
import { getImageUrl } from './images';
import { LOCALES, type Locale } from './i18n';
import { SITE_URL } from './squidex';

export function createMetadata(locale: Locale, path: string, title: string, description?: string, image?: string): Metadata {
    return {
        title,
        description,
        alternates: {
            canonical: `${SITE_URL}/${locale}${path}`,
            languages: Object.fromEntries(LOCALES.map(x => [x, `${SITE_URL}/${x}${path}`])),
        },
        openGraph: {
            title,
            description,
            locale,
            images: image ? [getImageUrl(image, 1200, 630)] : undefined,
        },
    };
}
