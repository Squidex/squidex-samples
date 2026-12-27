import 'server-only';

import { draftMode } from 'next/headers';
import { cache } from 'react';
import { graphql } from '@/gql';
import type { TypedDocumentString } from '@/gql/graphql';
import type { Page, Post } from './content';
import type { Category, Locale } from './i18n';
import { toIds, toSections } from './sections';
import { getClient, REVALIDATE_SECONDS } from './squidex';

// GraphQL returns a page or post with all hotels and authors in one request. Run "npm run codegen" after changes.
const POST_QUERY = graphql(`
    query PostBySlug($filter: String!, $preview: Boolean!) {
        queryPostsContents(filter: $filter, top: 1) {
            id
            editToken @include(if: $preview)
            flatData {
                title
                summary
                category
                published
                cover {
                    id
                }
                author {
                    flatData {
                        name
                        role
                    }
                }
                body {
                    __typename
                    ...Gallery
                    ...HotelList
                    ...PhotoNotes
                    ...Quote
                    ...Text
                }
            }
        }
    }
`);

const PAGE_QUERY = graphql(`
    query PageBySlug($filter: String!, $preview: Boolean!) {
        queryPagesContents(filter: $filter, top: 1) {
            id
            editToken @include(if: $preview)
            flatData {
                title
                description
                sections {
                    __typename
                    ...Gallery
                    ...Hero
                    ...HotelList
                    ...LatestPosts
                    ...OfferList
                    ...PhotoNotes
                    ...Quote
                    ...Text
                }
            }
        }
    }
`);

graphql(`
    fragment Gallery on GalleryComponent {
        caption
        images {
            id
        }
    }
`);

// The aliases are required, because the field "text" has another type in the other components.
graphql(`
    fragment Hero on HeroComponent {
        title
        intro: text
        image {
            id
        }
        linkText
        linkUrl
    }
`);

graphql(`
    fragment HotelCard on Hotels {
        id
        editToken @include(if: $preview)
        flatData {
            name
            slug
            place
            summary
            priceFrom
            photos {
                id
            }
        }
    }
`);

graphql(`
    fragment HotelList on HotelListComponent {
        title
        hotels {
            ...HotelCard
        }
    }
`);

graphql(`
    fragment LatestPosts on LatestPostsComponent {
        title
        count
    }
`);

graphql(`
    fragment OfferList on OfferListComponent {
        title
    }
`);

graphql(`
    fragment PhotoNotes on PhotoNotesComponent {
        title
        photo
    }
`);

graphql(`
    fragment Quote on QuoteComponent {
        quote: text
        source
    }
`);

graphql(`
    fragment Text on TextComponent {
        content: text {
            text
            contents {
                ...HotelCard
            }
        }
    }
`);

// The metadata and the page need the same content, so load it only once per request.
export const getPost = cache(async (locale: Locale, slug: string): Promise<Post | undefined> => {
    const { queryPostsContents } = await execute(POST_QUERY, locale, slug, ['authors', 'hotels', 'posts']);
    const source = queryPostsContents?.[0];

    if (!source) {
        return undefined;
    }

    const { author, body, category, cover, published, summary, title } = source.flatData;

    return {
        id: source.id,
        editToken: source.editToken ?? undefined,
        title: title ?? '',
        slug,
        summary: summary ?? '',
        cover: toIds(cover),
        category: category as Category,
        published: published ?? '',
        author: { name: author?.[0]?.flatData.name ?? '', role: author?.[0]?.flatData.role ?? undefined },
        body: toSections(body),
    };
});

export const getPage = cache(async (locale: Locale, slug: string): Promise<Page | undefined> => {
    const { queryPagesContents } = await execute(PAGE_QUERY, locale, slug, ['hotels', 'pages']);
    const source = queryPagesContents?.[0];

    if (!source) {
        return undefined;
    }

    const { description, sections, title } = source.flatData;

    return {
        id: source.id,
        editToken: source.editToken ?? undefined,
        title: title ?? '',
        slug,
        description: description ?? undefined,
        sections: toSections(sections),
    };
});

export async function execute<TResult>(
    document: TypedDocumentString<TResult, { filter: string; preview: boolean }>,
    locale: Locale,
    slug: string,
    tags: string[],
): Promise<TResult> {
    const { isEnabled } = await draftMode();

    // Double the quotes, because the slug comes from the address.
    const variables = { filter: `data/slug/iv eq '${slug.replace(/'/g, "''")}'`, preview: isEnabled };

    const { data, errors } = await getClient().contents.postGraphQL(
        { body: { query: document.toString(), variables }, unpublished: isEnabled || undefined },
        async ({ init }) =>
            ({ headers: { ...init.headers, 'X-Languages': locale }, next: { revalidate: REVALIDATE_SECONDS, tags } }) as RequestInit,
    );

    if (errors?.length > 0) {
        throw new Error(`GraphQL query failed: ${errors[0].message}`);
    }

    return data;
}
