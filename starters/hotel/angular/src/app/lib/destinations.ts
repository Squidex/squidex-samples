import type { DestinationSummary, HotelSummary, PostSummary } from './content';
import { execute, HOTEL_CARD, toHotel, toIds, type HotelSource, type Reference } from './graphql';
import type { Locale } from './i18n';

interface DestinationLink {
    name: string;
    slug: string;
}

export interface Destination extends DestinationSummary {
    // From the continent down to the parent of this destination.
    path: DestinationLink[];
    children: ({ id: string } & DestinationLink)[];
    hotels: HotelSummary[];
    posts: PostSummary[];
}

interface PostSource {
    id: string;
    flatData: Omit<PostSummary, 'id' | 'cover'> & { cover?: Reference[] };
}

interface LevelSource {
    id: string;
    referencingHotelsContents?: HotelSource[];
    referencingPostsContents?: PostSource[];
    referencingDestinationsContents?: (LevelSource & { flatData: DestinationLink })[];
}

interface DestinationSource extends LevelSource {
    flatData: {
        name: string;
        summary?: string;
        photo?: Reference[];
        parent?: { flatData: DestinationLink & { parent?: { flatData: DestinationLink }[] } }[];
    };
}

// The tree has three levels: continents, countries and places. One query returns the levels above and below a destination.
const DESTINATION_QUERY = `
    query DestinationBySlug($filter: String!) {
        items: queryDestinationsContents(filter: $filter, top: 1) {
            id
            flatData {
                name summary
                photo { id }
                parent { flatData { name slug parent { flatData { name slug } } } }
            }
            referencingHotelsContents { ...HotelCard }
            referencingPostsContents { ...PostCard }
            referencingDestinationsContents(orderby: "data/slug/iv") {
                ...ChildDestination
                referencingDestinationsContents(orderby: "data/slug/iv") { ...ChildDestination }
            }
        }
    }
    fragment ChildDestination on Destinations {
        id
        flatData { name slug }
        referencingHotelsContents { ...HotelCard }
        referencingPostsContents { ...PostCard }
    }
    fragment PostCard on Posts {
        id
        flatData { title slug summary category published cover { id } }
    }
    ${HOTEL_CARD}
`;

export async function getDestination(locale: Locale, slug: string): Promise<Destination | undefined> {
    const source = await execute<DestinationSource>(DESTINATION_QUERY, locale, slug);

    if (!source) {
        return undefined;
    }

    const { parent, photo, ...data } = source.flatData;

    const children = source.referencingDestinationsContents ?? [];

    // The hotels and posts of the lower levels also belong to a destination.
    const levels: LevelSource[] = [source, ...children, ...children.flatMap(x => x.referencingDestinationsContents ?? [])];

    return {
        ...data,
        id: source.id,
        slug,
        photo: toIds(photo),
        path: [parent?.[0]?.flatData.parent?.[0], parent?.[0]].filter(x => !!x).map(x => x.flatData),
        children: children.map(x => ({ ...x.flatData, id: x.id })),
        hotels: levels.flatMap(x => x.referencingHotelsContents ?? []).map(toHotel),
        posts: levels
            .flatMap(x => x.referencingPostsContents ?? [])
            .map(({ id, flatData }) => ({ ...flatData, id, cover: toIds(flatData.cover) }))
            .sort((a, b) => b.published.localeCompare(a.published)),
    };
}
