import type { HotelCardFragment, PageBySlugQuery, PostBySlugQuery } from '@/gql/graphql';
import type { HotelSummary, PhotoNote, Section } from './content';

type PageSource = NonNullable<PageBySlugQuery['queryPagesContents']>[number];
type PostSource = NonNullable<PostBySlugQuery['queryPostsContents']>[number];

type SectionSource = NonNullable<PageSource['flatData']['sections']>[number] | NonNullable<PostSource['flatData']['body']>[number];

export function toSections(source?: SectionSource[] | null) {
    return source?.map(toSection).filter(x => !!x) ?? [];
}

export function toIds(assets?: { id: string }[] | null) {
    return assets?.map(x => x.id) ?? [];
}

function toSection(source: SectionSource): Section | undefined {
    switch (source.__typename) {
        case 'GalleryComponent':
            return { schemaName: 'gallery', images: toIds(source.images), caption: source.caption ?? undefined };
        case 'HeroComponent':
            return {
                schemaName: 'hero',
                title: source.title ?? '',
                text: source.intro ?? undefined,
                image: source.image?.[0]?.id,
                linkText: source.linkText ?? undefined,
                linkUrl: source.linkUrl ?? undefined,
            };
        case 'HotelListComponent':
            return { schemaName: 'hotel-list', title: source.title ?? undefined, hotels: source.hotels?.map(toHotel) ?? [] };
        case 'LatestPostsComponent':
            return { schemaName: 'latest-posts', title: source.title ?? undefined, count: source.count ?? 3 };
        case 'OfferListComponent':
            return { schemaName: 'offer-list', title: source.title ?? undefined };
        case 'PhotoNotesComponent': {
            // Squidex does not know the structure of JSON fields. It is defined by public/editor/photo-notes.html.
            const photo = source.photo as { image?: string; notes?: PhotoNote[] } | null | undefined;

            return { schemaName: 'photo-notes', title: source.title ?? undefined, image: photo?.image, notes: photo?.notes ?? [] };
        }
        case 'QuoteComponent':
            return { schemaName: 'quote', text: source.quote ?? '', source: source.source ?? undefined };
        case 'TextComponent':
            return { schemaName: 'text', html: source.content?.text ?? '', hotels: source.content?.contents.map(toHotel) ?? [] };
        default:
            // The schema can get new components before the website supports them.
            return undefined;
    }
}

export function toHotel({ id, editToken, flatData }: HotelCardFragment): HotelSummary {
    return {
        id,
        editToken: editToken ?? undefined,
        name: flatData.name ?? '',
        slug: flatData.slug ?? '',
        place: flatData.place ?? '',
        summary: flatData.summary ?? '',
        photos: toIds(flatData.photos),
        priceFrom: flatData.priceFrom ?? 0,
    };
}
