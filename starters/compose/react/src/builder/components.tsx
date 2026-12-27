import { Link } from 'react-router';
import type { Hotel } from '../lib/content';

const SAFE_URL = /^(https?:|mailto:|tel:|#)/i;

// The page builder and the website provide this data for all components.
interface Metadata {
    assetsUrl: string;
    hotels: Hotel[];
}

interface PhotoProps {
    id?: string;
    alt: string;
    className: string;
    metadata: Partial<Metadata>;
}

export function Photo({ id, alt, className, metadata }: PhotoProps) {
    if (!id) {
        return <div className={`w-full bg-base-200 ${className}`} />;
    }

    const getUrl = (width: number) => `${metadata.assetsUrl}/${id}?width=${width}&mode=Max&auto=true`;

    return (
        <img
            src={getUrl(800)}
            srcSet={[400, 800, 1600].map(x => `${getUrl(x)} ${x}w`).join(', ')}
            sizes='(min-width: 1152px) 72rem, 100vw'
            alt={alt}
            className={`w-full object-cover ${className}`}
        />
    );
}

interface HeroProps {
    title: string;
    text: string;
    photoId?: string;
    linkText: string;
    linkUrl: string;
    metadata: Partial<Metadata>;
}

export function Hero({ title, text, photoId, linkText, linkUrl, metadata }: HeroProps) {
    return (
        <section className='grid items-center bg-base-200 md:grid-cols-2'>
            <Photo id={photoId} metadata={metadata} alt='' className='h-72 md:order-2 md:h-[32rem]' />

            <div className='px-5 py-12 sm:px-8 md:justify-self-end md:pr-14 lg:max-w-xl'>
                <h1 className='heading text-4xl lg:text-6xl'>{title}</h1>
                <p className='mt-5 text-xl'>{text}</p>
                {linkText && (
                    <SafeLink url={linkUrl} className='btn btn-primary mt-8 text-base'>
                        {linkText}
                    </SafeLink>
                )}
            </div>
        </section>
    );
}

export function Quote({ text, source }: { text: string; source: string }) {
    return (
        <blockquote className='section text-center'>
            <p className='font-display text-3xl text-balance'>{text}</p>
            {source && <footer className='mt-3 text-base-content/70'>{source}</footer>}
        </blockquote>
    );
}

export function HotelCard({ hotelId, isEditing, metadata }: { hotelId?: string; isEditing: boolean; metadata: Partial<Metadata> }) {
    const hotel = metadata.hotels?.find(x => x.id === hotelId);

    if (!hotel) {
        if (!isEditing) {
            // Deleted and unpublished hotels are not part of the response.
            return <></>;
        }

        return <p className='section py-8 text-center'>{hotelId ? 'The hotel does not exist or is not published.' : 'Select a hotel.'}</p>;
    }

    return (
        <div className='section @container'>
            <article className='grid overflow-hidden rounded-box bg-base-200 @lg:grid-cols-[2fr_3fr]' data-testid='hotel'>
                <Photo id={hotel.photo} metadata={metadata} alt='' className='h-48 @lg:h-full' />

                <div className='p-6'>
                    <h3 className='heading text-2xl'>{hotel.name}</h3>
                    <p className='text-base-content/70'>{hotel.place}</p>
                    <p className='mt-2'>{hotel.summary}</p>
                    <p className='mt-2 text-secondary'>from €{hotel.priceFrom} per night</p>
                </div>
            </article>
        </div>
    );
}

function SafeLink({ url, className, children }: { url: string; className: string; children: string }) {
    if (url.startsWith('/') && !url.startsWith('//')) {
        return (
            <Link to={url} className={className}>
                {children}
            </Link>
        );
    }

    return (
        <a href={SAFE_URL.test(url) ? url : undefined} className={className}>
            {children}
        </a>
    );
}
