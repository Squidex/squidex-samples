import 'server-only';

import { draftMode } from 'next/headers';
import { cache } from 'react';
import type { Category, Locale } from './i18n';
import { getClient, REVALIDATE_SECONDS } from './squidex';

export interface HotelSummary {
    id: string;
    // Only available in the preview. See components/PreviewTools.tsx.
    editToken?: string;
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
    // The IDs of the contents.
    amenities?: string[];
    destination?: string[];
}

export interface Room {
    id: string;
    editToken?: string;
    name: string;
    slug: string;
    hotel: string[];
    description?: string;
    photos?: string[];
    size?: number;
    guests: number;
    price: number;
}

export interface Amenity {
    id: string;
    name: string;
    slug: string;
}

export interface DestinationSummary {
    id: string;
    editToken?: string;
    name: string;
    slug: string;
    summary?: string;
    parent?: string[];
    photo?: string[];
}

export interface Offer {
    id: string;
    editToken?: string;
    title: string;
    text: string;
    discount: number;
    validTo?: string;
    hotels: string[];
}

export interface Review {
    id: string;
    editToken?: string;
    name: string;
    rating: number;
    text: string;
}

export interface Settings {
    name: string;
    logo?: string[];
    footer?: string;
    email?: string;
    phone?: string;
    address?: string;
    links?: { label: string; url: string }[];
}

export interface PostSummary {
    id: string;
    editToken?: string;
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
}

export interface PageSummary {
    id: string;
    editToken?: string;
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
    hotel?: { id: string };
}

export type Section =
    | { schemaName: 'gallery'; images: string[]; caption?: string }
    | { schemaName: 'hero'; title: string; text?: string; image?: string; linkText?: string; linkUrl?: string }
    | { schemaName: 'hotel-list'; title?: string; hotels: HotelSummary[] }
    | { schemaName: 'latest-posts'; title?: string; count: number }
    | { schemaName: 'offer-list'; title?: string }
    | { schemaName: 'photo-notes'; title?: string; image?: string; notes: PhotoNote[] }
    | { schemaName: 'quote'; text: string; source?: string }
    | { schemaName: 'text'; html: string; hotels: HotelSummary[] };

export const POSTS_PER_PAGE = 4;

type Filter =
    { path: string; op: 'eq' | 'ge' | 'le' | 'ne'; value: boolean | number | string } | { path: string; op: 'empty' } | { or: Filter[] };

interface Query {
    filter?: { and: Filter[] };
    fullText?: string;
    skip?: number;
    sort?: { path: string; order: 'ascending' | 'descending' }[];
    take?: number;
}

const NEWEST: Query['sort'] = [{ path: 'data.published.iv', order: 'descending' }];

export function getHotels(locale: Locale, options: { amenityId?: string; maxPrice?: number } = {}) {
    const and: Filter[] = [];

    if (options.amenityId) {
        and.push({ path: 'data.amenities.iv', op: 'eq', value: options.amenityId });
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
        sort: NEWEST,
        skip: (page - 1) * take,
        take,
    });
}

export function getPages(locale: Locale) {
    return query<PageSummary>('pages', locale, { sort: [{ path: 'data.slug.iv', order: 'ascending' }] });
}

// The menu is part of every page, so load it only once per request.
export const getMenu = cache((locale: Locale) => {
    return query<PageSummary>('pages', locale, where([{ path: 'data.showInMenu.iv', op: 'eq', value: true }]));
});

// The metadata and the page need the same content, so load it only once per request.
export const getHotel = cache(async (locale: Locale, slug: string) => {
    const { items } = await query<Hotel>('hotels', locale, { ...where([{ path: 'data.slug.iv', op: 'eq', value: slug }]), take: 1 });

    return items[0];
});

export function getAmenities(locale: Locale) {
    return query<Amenity>('amenities', locale, { sort: [{ path: 'data.slug.iv', order: 'ascending' }] });
}

// The hotel page needs the name of the destination, the overview needs the whole tree.
export const getDestinations = cache((locale: Locale) => {
    return query<DestinationSummary>('destinations', locale, { sort: [{ path: 'data.slug.iv', order: 'ascending' }] });
});

// Only the offers that are valid today, for one hotel or for all.
export function getOffers(locale: Locale, hotelId?: string) {
    const today = `${new Date().toISOString().substring(0, 10)}T00:00:00Z`;

    const and: Filter[] = [
        { path: 'data.validFrom.iv', op: 'le', value: today },
        {
            or: [
                { path: 'data.validTo.iv', op: 'empty' },
                { path: 'data.validTo.iv', op: 'ge', value: today },
            ],
        },
    ];

    if (hotelId) {
        and.push({ path: 'data.hotels.iv', op: 'eq', value: hotelId });
    }

    return query<Offer>('offers', locale, { ...where(and), sort: [{ path: 'data.discount.iv', order: 'descending' }] });
}

// Visitors create reviews as drafts, so only the published ones are returned.
export function getReviews(locale: Locale, hotelId: string) {
    return query<Review>('reviews', locale, {
        ...where([{ path: 'data.hotel.iv', op: 'eq', value: hotelId }]),
        sort: [{ path: 'created', order: 'descending' }],
    });
}

export function getRooms(locale: Locale, hotelId?: string) {
    return query<Room>('rooms', locale, {
        ...where(hotelId ? [{ path: 'data.hotel.iv', op: 'eq', value: hotelId }] : []),
        sort: [{ path: 'data.price.iv', order: 'ascending' }],
    });
}

export const getRoom = cache(async (locale: Locale, slug: string) => {
    const { items } = await query<Room>('rooms', locale, { ...where([{ path: 'data.slug.iv', op: 'eq', value: slug }]), take: 1 });

    return items[0];
});

// The schema is a singleton, so there is always exactly one content.
export const getSettings = cache(async (locale: Locale): Promise<Settings> => {
    const { items } = await query<Settings>('settings', locale, { take: 1 });

    return items[0];
});

export async function getHotelsByIds(locale: Locale, ids: string[]) {
    return ids.length > 0 ? request<HotelSummary>('hotels', locale, { ids: ids.join(',') }) : { items: [], total: 0 };
}

function query<T>(schema: string, locale: Locale, value: Query) {
    return request<T>(schema, locale, { q: JSON.stringify(value) });
}

async function request<T>(schema: string, locale: Locale, parameters: { ids?: string; q?: string }) {
    const { isEnabled } = await draftMode();

    // Squidex also returns drafts when the value is "false", so do not send it at all.
    const unpublished = isEnabled || undefined;

    // Flatten returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
    const { items, total } = await getClient().contents.getContents(
        schema,
        { ...parameters, flatten: true, languages: locale, unpublished },
        // The rule in Squidex clears all entries with the name of the changed schema.
        { next: { revalidate: REVALIDATE_SECONDS, tags: [schema] } } as RequestInit,
    );

    return { items: items.map(x => ({ ...x.data, id: x.id, editToken: isEnabled ? x.editToken : undefined }) as T), total };
}

function where(and: Filter[]): Query {
    return and.length > 0 ? { filter: { and } } : {};
}
