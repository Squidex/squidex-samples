import type { Layout } from '../builder/config';
import { query, SQUIDEX_APP_NAME, SQUIDEX_URL } from './squidex';

export interface Hotel {
    id: string;
    name: string;
    place: string;
    summary: string;
    photo?: string;
    priceFrom: number;
}

// The value of the JSON field that is edited with the page builder.
export interface PageContent {
    layout: Layout;
    // A script in Squidex copies these IDs to the fields with the same name.
    hotels: string[];
    photos: string[];
}

export interface Page {
    title: string;
    content?: PageContent;
    hotels: Hotel[];
}

export interface MenuItem {
    slug: string;
    title: string;
}

export const ASSETS_URL = `${SQUIDEX_URL}/api/assets/${SQUIDEX_APP_NAME}`;

const HOTEL_FIELDS = 'id flatData { name place summary priceFrom photo { id } }';

export async function getMenu() {
    const { pages } = await query<{ pages: { flatData: MenuItem }[] }>(`
        query Menu {
            pages: queryPagesContents(filter: "data/showInMenu/iv eq true", orderby: "data/title/iv asc") {
                flatData { slug title }
            }
        }`);

    return pages.map(x => x.flatData);
}

export async function getPage(slug: string): Promise<Page | undefined> {
    // One query returns the layout and all hotels, because the script has added them as references.
    const { pages } = await query<{ pages: PageResult[] }>(
        `query Page($filter: String!) {
            pages: queryPagesContents(filter: $filter, top: 1) {
                flatData { title content hotels { ${HOTEL_FIELDS} } }
            }
        }`,
        { filter: `data/slug/iv eq '${slug.replaceAll("'", "''")}'` },
    );

    if (pages.length === 0) {
        return undefined;
    }

    const { title, content, hotels } = pages[0].flatData;

    return { title, content, hotels: (hotels ?? []).map(toHotel) };
}

export async function getHotels(ids: string[]) {
    const { hotels } = await query<{ hotels: HotelResult[] }>(
        `query Hotels($filter: String!) {
            hotels: queryHotelsContents(filter: $filter) { ${HOTEL_FIELDS} }
        }`,
        { filter: `id in ('${ids.join("', '")}')` },
    );

    return hotels.map(toHotel);
}

function toHotel({ id, flatData }: HotelResult): Hotel {
    return { ...flatData, id, photo: flatData.photo?.[0]?.id };
}

interface HotelResult {
    id: string;
    flatData: Omit<Hotel, 'id' | 'photo'> & { photo?: { id: string }[] };
}

interface PageResult {
    flatData: { title: string; content?: PageContent; hotels?: HotelResult[] };
}
