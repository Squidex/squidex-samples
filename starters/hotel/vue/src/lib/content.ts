import type { Amenity, Category, Locale } from './i18n';
import { request } from './squidex';

export interface HotelSummary {
    id: string;
    name: string;
    slug: string;
    place: string;
    summary: string;
    photos: string[];
    priceFrom: number;
}

export interface Hotel extends HotelSummary {
    description: string;
    location?: { latitude: number; longitude: number };
    amenities?: Amenity[];
    rooms: Room[];
}

export interface Room {
    nameEn: string;
    nameDe?: string;
    size?: number;
    guests: number;
    price: number;
}

export interface PostSummary {
    id: string;
    title: string;
    slug: string;
    summary: string;
    cover: string[];
    category: Category;
    published: string;
}

export interface Post extends PostSummary {
    author: { name: string; role?: string };
    body: Section[];
    related: PostSummary[];
}

export interface PageSummary {
    id: string;
    title: string;
    slug: string;
}

export interface Page extends PageSummary {
    description?: string;
    sections: Section[];
}

export interface PhotoNote {
    // Position in percent.
    x: number;
    y: number;
    title: string;
    text?: string;
    hotel?: HotelSummary;
}

export type Section =
    | { schemaName: 'gallery'; images: string[]; caption?: string }
    | { schemaName: 'hero'; title: string; text?: string; image?: string; linkText?: string; linkUrl?: string }
    | { schemaName: 'hotel-list'; title?: string; hotels: HotelSummary[] }
    | { schemaName: 'latest-posts'; title?: string; posts: PostSummary[] }
    | { schemaName: 'photo-notes'; title?: string; image?: string; notes: PhotoNote[] }
    | { schemaName: 'quote'; text: string; source?: string }
    | { schemaName: 'text'; html: string; hotels: HotelSummary[] };

export const POSTS_PER_PAGE = 4;

type Filter = { path: string; op: 'eq' | 'le' | 'ne'; value: boolean | number | string };

interface Query {
    filter?: { and: Filter[] };
    fullText?: string;
    skip?: number;
    sort?: { path: string; order: 'ascending' | 'descending' }[];
    take?: number;
}

export function getHotels(locale: Locale, options: { amenity?: string; maxPrice?: number } = {}) {
    const and: Filter[] = [];

    if (options.amenity) {
        and.push({ path: 'data.amenities.iv', op: 'eq', value: options.amenity });
    }

    if (options.maxPrice) {
        and.push({ path: 'data.priceFrom.iv', op: 'le', value: options.maxPrice });
    }

    return query<Hotel>('hotels', locale, { ...where(and), sort: [{ path: 'data.name.iv', order: 'ascending' }] });
}

export function getPosts(
    locale: Locale,
    options: { category?: string; exclude?: string; page?: number; search?: string; take?: number } = {},
) {
    const { category, exclude, page = 1, search, take = POSTS_PER_PAGE } = options;

    const and: Filter[] = [];

    if (category) {
        and.push({ path: 'data.category.iv', op: 'eq', value: category });
    }

    if (exclude) {
        and.push({ path: 'id', op: 'ne', value: exclude });
    }

    return query<PostSummary>('posts', locale, {
        ...where(and),
        fullText: search || undefined,
        sort: [{ path: 'data.published.iv', order: 'descending' }],
        skip: (page - 1) * take,
        take,
    });
}

export function getMenu(locale: Locale) {
    return query<PageSummary>('pages', locale, where([{ path: 'data.showInMenu.iv', op: 'eq', value: true }]));
}

export async function getHotel(locale: Locale, slug: string): Promise<Hotel | undefined> {
    const { items } = await query<Hotel>('hotels', locale, { ...where([{ path: 'data.slug.iv', op: 'eq', value: slug }]), take: 1 });

    return items[0];
}

export async function getHotelsByIds(locale: Locale, ids: string[]) {
    return ids.length > 0 ? (await getContents<HotelSummary>('hotels', locale, { ids: ids.join(',') })).items : [];
}

function query<T>(schema: string, locale: Locale, value: Query) {
    return getContents<T>(schema, locale, { q: JSON.stringify(value) });
}

async function getContents<T>(schema: string, locale: Locale, parameters: Record<string, string>) {
    const { items, total } = await request<{ items: { id: string; data: object }[]; total: number }>(
        `${schema}?${new URLSearchParams(parameters)}`,
        { locale },
    );

    return { items: items.map(x => ({ ...x.data, id: x.id }) as T), total };
}

function where(and: Filter[]): Query {
    return and.length > 0 ? { filter: { and } } : {};
}
