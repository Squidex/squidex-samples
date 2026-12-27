import Link from 'next/link';
import { getHotelsByIds, getOffers, getPosts, type Section } from '@/lib/content';
import type { Locale } from '@/lib/i18n';
import { HotelGrid } from './HotelCard';
import { Offers } from './Offers';
import { Photo } from './Photo';
import { PhotoNotes } from './PhotoNotes';
import { PostList } from './PostCard';
import { RichText } from './RichText';

type SectionOf<T extends Section['schemaName']> = Extract<Section, { schemaName: T }>;

// Pages and posts consist of the same components, which editors can combine in any order.
export function Sections({ sections, locale }: { sections?: Section[]; locale: Locale }) {
    return (
        <div className='grid gap-16 *:min-w-0 md:gap-24'>
            {sections?.map((section, index) => (
                <SectionView key={index} section={section} locale={locale} isFirst={index === 0} />
            ))}
        </div>
    );
}

function SectionView({ section, locale, isFirst }: { section: Section; locale: Locale; isFirst: boolean }) {
    switch (section.schemaName) {
        case 'gallery':
            return <Gallery section={section} />;
        case 'hero':
            return <Hero section={section} locale={locale} isFirst={isFirst} />;
        case 'hotel-list':
            return <HotelList section={section} locale={locale} />;
        case 'latest-posts':
            return <LatestPosts section={section} locale={locale} />;
        case 'offer-list':
            return <OfferList section={section} locale={locale} />;
        case 'photo-notes':
            return <PhotoNotes title={section.title} image={section.image} notes={section.notes} locale={locale} />;
        case 'quote':
            return <Quote section={section} />;
        case 'text':
            return <RichText html={section.html} hotels={section.hotels} locale={locale} />;
        default:
            // The schema can get new components before the website supports them.
            return null;
    }
}

function Hero({ section, locale, isFirst }: { section: SectionOf<'hero'>; locale: Locale; isFirst: boolean }) {
    const Title = isFirst ? 'h1' : 'h2';

    return (
        <section className='grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12'>
            <div className='order-2 md:order-1 md:pb-4'>
                <Title className='text-4xl sm:text-5xl lg:text-[3.5rem]'>{section.title}</Title>

                {section.text && <p className='mt-5 max-w-[34ch] text-xl'>{section.text}</p>}

                {section.linkText && section.linkUrl && (
                    <Link href={toHref(section.linkUrl, locale)} className='btn btn-primary btn-lg mt-8 text-base'>
                        {section.linkText}
                    </Link>
                )}
            </div>

            <Photo
                id={section.image}
                alt=''
                eager
                sizes='(min-width: 768px) 60vw, 100vw'
                className='order-1 aspect-3/2 rounded-box md:order-2 md:aspect-5/4'
            />
        </section>
    );
}

function Quote({ section }: { section: SectionOf<'quote'> }) {
    return (
        <figure className='max-w-[40rem] border-l-2 border-secondary pl-6 md:pl-10'>
            <blockquote className='font-display text-2xl leading-snug text-balance md:text-3xl'>{section.text}</blockquote>

            {section.source && <figcaption className='mt-4 text-base-content/70'>{section.source}</figcaption>}
        </figure>
    );
}

function Gallery({ section }: { section: SectionOf<'gallery'> }) {
    return (
        <figure>
            <div className='flex flex-col gap-4 md:h-[26rem] md:flex-row'>
                {section.images.map(id => (
                    <Photo
                        key={id}
                        id={id}
                        alt={section.caption ?? ''}
                        sizes='(min-width: 768px) 50vw, 100vw'
                        className='aspect-3/2 min-w-0 rounded-box md:aspect-auto md:h-full md:flex-1 md:first:flex-[2]'
                    />
                ))}
            </div>

            {section.caption && <figcaption className='mt-3 text-base text-base-content/70'>{section.caption}</figcaption>}
        </figure>
    );
}

function HotelList({ section, locale }: { section: SectionOf<'hotel-list'>; locale: Locale }) {
    return (
        <section>
            {section.title && <h2 className='mb-8 text-3xl'>{section.title}</h2>}

            <HotelGrid hotels={section.hotels} locale={locale} />
        </section>
    );
}

async function LatestPosts({ section, locale }: { section: SectionOf<'latest-posts'>; locale: Locale }) {
    const { items } = await getPosts(locale, { take: section.count });

    return (
        <section>
            {section.title && <h2 className='mb-8 text-3xl'>{section.title}</h2>}

            <PostList posts={items} locale={locale} />
        </section>
    );
}

async function OfferList({ section, locale }: { section: SectionOf<'offer-list'>; locale: Locale }) {
    const { items } = await getOffers(locale);

    if (items.length === 0) {
        return null;
    }

    const hotels = await getHotelsByIds(locale, [...new Set(items.flatMap(x => x.hotels))]);

    return (
        <section>
            {section.title && <h2 className='mb-8 text-3xl'>{section.title}</h2>}

            <Offers offers={items} hotels={hotels.items} locale={locale} />
        </section>
    );
}

function toHref(url: string, locale: Locale) {
    return url.startsWith('/') ? `/${locale}${url}` : url;
}
