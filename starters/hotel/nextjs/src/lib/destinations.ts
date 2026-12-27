import 'server-only';

import { cache } from 'react';
import { graphql } from '@/gql';
import type { ChildDestinationFragment, PostCardFragment } from '@/gql/graphql';
import type { DestinationSummary, HotelSummary, PostSummary } from './content';
import { execute } from './graphql';
import type { Category, Locale } from './i18n';
import { toHotel, toIds } from './sections';

export interface Destination extends DestinationSummary {
    // From the continent down to the parent of this destination.
    path: { name: string; slug: string }[];
    children: { id: string; name: string; slug: string }[];
    hotels: HotelSummary[];
    posts: PostSummary[];
}

// The tree has three levels: continents, countries and places. One query returns the levels above and below a destination.
const DESTINATION_QUERY = graphql(`
    query DestinationBySlug($filter: String!, $preview: Boolean!) {
        queryDestinationsContents(filter: $filter, top: 1) {
            id
            editToken @include(if: $preview)
            flatData {
                name
                summary
                photo {
                    id
                }
                parent {
                    flatData {
                        name
                        slug
                        parent {
                            flatData {
                                name
                                slug
                            }
                        }
                    }
                }
            }
            referencingHotelsContents {
                ...HotelCard
            }
            referencingPostsContents {
                ...PostCard
            }
            referencingDestinationsContents(orderby: "data/slug/iv") {
                ...ChildDestination
                referencingDestinationsContents(orderby: "data/slug/iv") {
                    ...ChildDestination
                }
            }
        }
    }
`);

// The hotels and posts of the lower levels also belong to a destination.
graphql(`
    fragment ChildDestination on Destinations {
        id
        flatData {
            name
            slug
        }
        referencingHotelsContents {
            ...HotelCard
        }
        referencingPostsContents {
            ...PostCard
        }
    }
`);

graphql(`
    fragment PostCard on Posts {
        id
        editToken @include(if: $preview)
        flatData {
            title
            slug
            summary
            category
            published
            cover {
                id
            }
        }
    }
`);

// The metadata and the page need the same content, so load it only once per request.
export const getDestination = cache(async (locale: Locale, slug: string): Promise<Destination | undefined> => {
    const { queryDestinationsContents } = await execute(DESTINATION_QUERY, locale, slug, ['destinations', 'hotels', 'posts']);
    const source = queryDestinationsContents?.[0];

    if (!source) {
        return undefined;
    }

    const { name, parent, photo, summary } = source.flatData;

    const children = source.referencingDestinationsContents ?? [];
    const levels: Pick<ChildDestinationFragment, 'referencingHotelsContents' | 'referencingPostsContents'>[] = [
        source,
        ...children,
        ...children.flatMap(x => x.referencingDestinationsContents ?? []),
    ];

    return {
        id: source.id,
        editToken: source.editToken ?? undefined,
        name: name ?? '',
        slug,
        summary: summary ?? undefined,
        photo: toIds(photo),
        path: [parent?.[0]?.flatData.parent?.[0], parent?.[0]].filter(x => !!x).map(x => toLink(x.flatData)),
        children: children.map(x => ({ id: x.id, ...toLink(x.flatData) })),
        hotels: levels.flatMap(x => x.referencingHotelsContents ?? []).map(toHotel),
        posts: levels
            .flatMap(x => x.referencingPostsContents ?? [])
            .map(toPost)
            .sort((a, b) => b.published.localeCompare(a.published)),
    };
});

function toLink({ name, slug }: { name?: string | null; slug?: string | null }) {
    return { name: name ?? '', slug: slug ?? '' };
}

function toPost({ id, editToken, flatData }: PostCardFragment): PostSummary {
    return {
        id,
        editToken: editToken ?? undefined,
        title: flatData.title ?? '',
        slug: flatData.slug ?? '',
        summary: flatData.summary ?? '',
        cover: toIds(flatData.cover),
        category: flatData.category as Category,
        published: flatData.published ?? '',
    };
}
