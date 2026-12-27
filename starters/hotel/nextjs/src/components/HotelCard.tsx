import Link from 'next/link';
import type { HotelSummary } from '@/lib/content';
import { formatPrice, getMessages, type Locale } from '@/lib/i18n';
import { Photo } from './Photo';

export function HotelCard({ hotel, locale }: { hotel: HotelSummary; locale: Locale }) {
    const messages = getMessages(locale);

    return (
        <article className='group relative' data-testid='hotel' squidex-token={hotel.editToken}>
            <div className='overflow-hidden rounded-box'>
                <Photo
                    id={hotel.photos[0]}
                    alt=''
                    sizes='(min-width: 768px) 33vw, 100vw'
                    className='aspect-4/5 transition-transform duration-700 motion-safe:group-hover:scale-103'
                />
            </div>

            <h3 className='mt-4 text-2xl'>
                <Link href={`/${locale}/hotels/${hotel.slug}`} className='after:absolute after:inset-0'>
                    {hotel.name}
                </Link>
            </h3>

            <p className='text-base-content/70'>{hotel.place}</p>
            <p className='mt-2'>{hotel.summary}</p>
            <p className='mt-2 text-secondary'>
                {messages.from} {formatPrice(hotel.priceFrom, locale)} {messages.perNight}
            </p>
        </article>
    );
}

// Used for hotels inside of texts.
export function HotelTeaser({ hotel, locale }: { hotel: HotelSummary; locale: Locale }) {
    const messages = getMessages(locale);

    return (
        <article
            className='group relative grid max-w-[40rem] grid-cols-[7rem_1fr] items-center gap-5 rounded-box bg-base-200 pr-5 sm:grid-cols-[11rem_1fr] sm:gap-7'
            data-testid='hotel'
            squidex-token={hotel.editToken}
        >
            <Photo id={hotel.photos[0]} alt='' sizes='11rem' className='h-full min-h-36 rounded-l-box' />

            <div className='py-5'>
                <h3 className='text-2xl'>
                    <Link href={`/${locale}/hotels/${hotel.slug}`} className='after:absolute after:inset-0 group-hover:underline'>
                        {hotel.name}
                    </Link>
                </h3>

                <p className='text-base-content/70'>{hotel.place}</p>
                <p className='mt-2 text-secondary'>
                    {messages.from} {formatPrice(hotel.priceFrom, locale)} {messages.perNight}
                </p>
            </div>
        </article>
    );
}

export function HotelGrid({ hotels, locale }: { hotels: HotelSummary[]; locale: Locale }) {
    return (
        <div className='grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3'>
            {hotels.map(hotel => (
                <HotelCard key={hotel.id} hotel={hotel} locale={locale} />
            ))}
        </div>
    );
}
