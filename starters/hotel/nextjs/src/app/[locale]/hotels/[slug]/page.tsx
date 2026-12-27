import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingForm } from '@/components/BookingForm';
import { Offers } from '@/components/Offers';
import { Photo } from '@/components/Photo';
import { Rating, Reviews } from '@/components/Reviews';
import { RichText } from '@/components/RichText';
import { RoomTable } from '@/components/RoomTable';
import { getAmenities, getDestinations, getHotel, getOffers, getReviews, getRooms } from '@/lib/content';
import { formatPrice, getMessages, toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

// Render on the first request and keep the result until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/[locale]/hotels/[slug]'>): Promise<Metadata> {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const hotel = await getHotel(locale, slug);

    return hotel ? createMetadata(locale, `/hotels/${slug}`, hotel.name, hotel.summary, hotel.photos[0]) : {};
}

export default async function HotelPage({ params }: PageProps<'/[locale]/hotels/[slug]'>) {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const hotel = await getHotel(locale, slug);

    if (!hotel) {
        notFound();
    }

    const [amenities, destinations, offers, reviews, rooms] = await Promise.all([
        getAmenities(locale),
        getDestinations(locale),
        getOffers(locale, hotel.id),
        getReviews(locale, hotel.id),
        getRooms(locale, hotel.id),
    ]);

    const { booking, hotels: messages, from, offers: offerMessages, perNight } = getMessages(locale);
    const [cover, ...photos] = hotel.photos;
    const destination = destinations.items.find(x => hotel.destination?.includes(x.id));

    return (
        <div squidex-token={hotel.editToken}>
            <Photo
                id={cover}
                alt={hotel.name}
                eager
                sizes='(min-width: 1152px) 1088px, 100vw'
                className='aspect-3/2 rounded-box md:aspect-5/2'
            />

            <div className='mt-10 grid gap-12 md:grid-cols-[1fr_18rem] md:gap-16'>
                <div className='min-w-0'>
                    <h1 className='text-4xl md:text-5xl'>{hotel.name}</h1>
                    <p className='mt-2 text-xl text-base-content/70'>
                        {destination ? (
                            <Link href={`/${locale}/destinations/${destination.slug}`} className='link link-hover'>
                                {hotel.place}
                            </Link>
                        ) : (
                            hotel.place
                        )}
                    </p>

                    <RichText html={hotel.description} locale={locale} className='mt-8' />

                    <h2 className='mt-14 mb-4 text-3xl'>{messages.rooms}</h2>

                    <RoomTable hotelSlug={slug} rooms={rooms.items} locale={locale} />
                </div>

                <aside className='grid content-start gap-6 md:pt-2'>
                    <p className='font-display text-2xl text-secondary'>
                        {from} {formatPrice(hotel.priceFrom, locale)} <span className='font-sans text-base'>{perNight}</span>
                    </p>

                    {reviews.items.length > 0 && (
                        <a href='#reviews' className='link link-hover'>
                            <Rating reviews={reviews.items} locale={locale} />
                        </a>
                    )}

                    <a href='#booking' className='btn btn-primary btn-lg text-base'>
                        {messages.request}
                    </a>

                    <div>
                        <h2 className='mb-2 text-xl'>{messages.amenities}</h2>
                        <ul>
                            {amenities.items
                                .filter(x => hotel.amenities?.includes(x.id))
                                .map(({ id, name }) => (
                                    <li key={id} className='border-t border-base-300 py-2'>
                                        {name}
                                    </li>
                                ))}
                        </ul>
                    </div>

                    {hotel.location && (
                        <a
                            href={`https://www.openstreetmap.org/?mlat=${hotel.location.latitude}&mlon=${hotel.location.longitude}&zoom=14`}
                            className='link'
                        >
                            {messages.map}
                        </a>
                    )}
                </aside>
            </div>

            {offers.items.length > 0 && (
                <section className='mt-16'>
                    <h2 className='mb-6 text-3xl'>{offerMessages.title}</h2>

                    <Offers offers={offers.items} locale={locale} />
                </section>
            )}

            {photos.length > 0 && (
                <div className='mt-16 grid gap-4 sm:grid-cols-2'>
                    {photos.map(id => (
                        <Photo
                            key={id}
                            id={id}
                            alt={hotel.name}
                            sizes='(min-width: 640px) 50vw, 100vw'
                            className='aspect-3/2 rounded-box'
                        />
                    ))}
                </div>
            )}

            <Reviews hotelId={hotel.id} reviews={reviews.items} locale={locale} />

            <section id='booking' className='mt-16 max-w-3xl scroll-mt-8'>
                <h2 className='text-3xl'>{booking.title}</h2>
                <p className='mt-2 mb-8'>{booking.intro}</p>

                <BookingForm hotelId={hotel.id} locale={locale} messages={booking} />
            </section>
        </div>
    );
}
