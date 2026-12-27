import 'server-only';

import { cache } from 'react';
import type { ContentDto } from '@squidex/squidex';
import { getClient } from './squidex';

export interface Article {
    id: string;
    title: string;
    text: string;
    slug: string;
    created: Date;
}

export async function getPosts() {
    const { items } = await getClient().contents.getContents('posts', { $orderby: 'created desc', $top: 20 });

    return items.map(toArticle);
}

// The menu and the page need the same data, so cache them for the current request.
export const getPages = cache(async () => {
    const { items } = await getClient().contents.getContents('pages', { $orderby: 'data/title/iv', $top: 20 });

    return items.map(toArticle);
});

export const getPost = cache((slug: string) => {
    return findBySlug('posts', slug);
});

export const getPage = cache((slug: string) => {
    return findBySlug('pages', slug);
});

async function findBySlug(schema: string, slug: string) {
    // Use a JSON query, because values do not have to be escaped.
    const query = { take: 1, filter: { path: 'data.slug.iv', op: 'eq', value: slug } };

    const { items } = await getClient().contents.getContents(schema, { q: JSON.stringify(query) });

    return items.length > 0 ? toArticle(items[0]) : null;
}

function toArticle({ id, created, data }: ContentDto): Article {
    // Fields that are not localized have the value under the key "iv".
    return {
        id,
        title: data?.title?.iv ?? '',
        text: data?.text?.iv ?? '',
        slug: data?.slug?.iv ?? '',
        created,
    };
}
