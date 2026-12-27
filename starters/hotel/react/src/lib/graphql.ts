import { getHotelsByIds, getOffers, getPosts, type HotelSummary, type Page, type PhotoNote, type Post, type Section } from './content';
import type { Category, Locale } from './i18n';
import { request } from './squidex';

export interface Reference {
    id: string;
}

export interface HotelSource {
    id: string;
    flatData: Omit<HotelSummary, 'id' | 'photos'> & { photos?: Reference[] };
}

// The structure of the photo is defined by public/editor/photo-notes.html.
interface PhotoSource {
    image?: string;
    notes?: (Omit<PhotoNote, 'hotel'> & { hotel?: Reference })[];
}

type SectionSource =
    | { __typename: 'GalleryComponent'; images?: Reference[]; caption?: string }
    | { __typename: 'HeroComponent'; title: string; intro?: string; image?: Reference[]; linkText?: string; linkUrl?: string }
    | { __typename: 'HotelListComponent'; title?: string; hotels?: HotelSource[] }
    | { __typename: 'LatestPostsComponent'; title?: string; count?: number }
    | { __typename: 'OfferListComponent'; title?: string }
    | { __typename: 'PhotoNotesComponent'; title?: string; photo?: PhotoSource }
    | { __typename: 'QuoteComponent'; quote: string; source?: string }
    | { __typename: 'TextComponent'; content?: { text: string; contents: HotelSource[] } };

interface PageSource {
    id: string;
    flatData: { title: string; description?: string; sections?: SectionSource[] };
}

interface PostSource {
    id: string;
    flatData: {
        title: string;
        summary: string;
        category: Category;
        published: string;
        cover?: Reference[];
        author?: { flatData: Post['author'] }[];
        body?: SectionSource[];
    };
}

// The aliases are required, because the field "text" has another type in the other components.
const SECTIONS = `
    __typename
    ... on GalleryComponent { caption images { id } }
    ... on HotelListComponent { title hotels { ...HotelCard } }
    ... on PhotoNotesComponent { title photo }
    ... on QuoteComponent { quote: text source }
    ... on TextComponent { content: text { text contents { ...HotelCard } } }
`;

export const HOTEL_CARD = `
    fragment HotelCard on Hotels {
        id
        flatData { name slug place summary priceFrom photos { id } }
    }
`;

const POST_QUERY = `
    query PostBySlug($filter: String!) {
        items: queryPostsContents(filter: $filter, top: 1) {
            id
            flatData {
                title summary category published
                cover { id }
                author { flatData { name role } }
                body { ${SECTIONS} }
            }
        }
    }
    ${HOTEL_CARD}
`;

const PAGE_QUERY = `
    query PageBySlug($filter: String!) {
        items: queryPagesContents(filter: $filter, top: 1) {
            id
            flatData {
                title description
                sections {
                    ${SECTIONS}
                    ... on HeroComponent { title intro: text image { id } linkText linkUrl }
                    ... on LatestPostsComponent { title count }
                    ... on OfferListComponent { title }
                }
            }
        }
    }
    ${HOTEL_CARD}
`;

// GraphQL returns a page or post with all hotels and authors in one request.
export async function getPost(locale: Locale, slug: string): Promise<Post | undefined> {
    const source = await execute<PostSource>(POST_QUERY, locale, slug);

    if (!source) {
        return undefined;
    }

    const { author, body, cover, ...data } = source.flatData;

    const [sections, related] = await Promise.all([
        toSections(locale, body),
        getPosts(locale, { category: data.category, exclude: source.id, take: 2 }),
    ]);

    return {
        ...data,
        id: source.id,
        slug,
        cover: toIds(cover),
        author: author?.[0]?.flatData ?? { name: '' },
        body: sections,
        related: related.items,
    };
}

export async function getPage(locale: Locale, slug: string): Promise<Page | undefined> {
    const source = await execute<PageSource>(PAGE_QUERY, locale, slug);

    if (!source) {
        return undefined;
    }

    const { sections, ...data } = source.flatData;

    return { ...data, id: source.id, slug, sections: await toSections(locale, sections) };
}

export async function execute<T>(query: string, locale: Locale, slug: string) {
    // Double the quotes, because the slug comes from the address.
    const variables = { filter: `data/slug/iv eq '${slug.replace(/'/g, "''")}'` };

    const { data, errors } = await request<{ data?: { items?: T[] }; errors?: { message: string }[] }>('graphql', {
        body: { query, variables },
        locale,
    });

    if (errors?.length) {
        throw new Error(`GraphQL query failed: ${errors[0].message}`);
    }

    return data?.items?.[0];
}

async function toSections(locale: Locale, source: SectionSource[] = []) {
    const sections = await Promise.all((source ?? []).map(x => toSection(locale, x)));

    return sections.filter(x => !!x);
}

async function toSection(locale: Locale, source: SectionSource): Promise<Section | undefined> {
    switch (source.__typename) {
        case 'GalleryComponent':
            return { schemaName: 'gallery', images: toIds(source.images), caption: source.caption };
        case 'HeroComponent': {
            const { image, intro, linkText, linkUrl, title } = source;

            return { schemaName: 'hero', title, text: intro, image: image?.[0]?.id, linkText, linkUrl };
        }
        case 'HotelListComponent':
            return { schemaName: 'hotel-list', title: source.title, hotels: source.hotels?.map(toHotel) ?? [] };
        case 'LatestPostsComponent': {
            const { items } = await getPosts(locale, { take: source.count ?? 3 });

            return { schemaName: 'latest-posts', title: source.title, posts: items };
        }
        case 'OfferListComponent': {
            const { items } = await getOffers(locale);
            const hotels = await getHotelsByIds(locale, [...new Set(items.flatMap(x => x.hotels))]);

            return { schemaName: 'offer-list', title: source.title, offers: items, hotels };
        }
        case 'PhotoNotesComponent': {
            const { image, notes = [] } = source.photo ?? {};

            // References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
            const hotels = await getHotelsByIds(
                locale,
                notes.flatMap(x => x.hotel?.id ?? []),
            );

            return {
                schemaName: 'photo-notes',
                title: source.title,
                image,
                notes: notes.map(x => ({ ...x, hotel: hotels.find(h => h.id === x.hotel?.id) })),
            };
        }
        case 'QuoteComponent':
            return { schemaName: 'quote', text: source.quote, source: source.source };
        case 'TextComponent':
            return { schemaName: 'text', html: source.content?.text ?? '', hotels: source.content?.contents.map(toHotel) ?? [] };
        default:
            // The schema can get new components before the website supports them.
            return undefined;
    }
}

export function toHotel({ id, flatData }: HotelSource): HotelSummary {
    return { ...flatData, id, photos: toIds(flatData.photos) };
}

export function toIds(references?: Reference[]) {
    return references?.map(x => x.id) ?? [];
}
