import { data, Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { BookingForm } from '../components/BookingForm';
import { Metadata } from '../components/Metadata';
import { Offers } from '../components/Offers';
import { Photo } from '../components/Photo';
import { Rating, Reviews } from '../components/Reviews';
import { RichText } from '../components/RichText';
import { RoomTable } from '../components/RoomTable';
import { getHotelDetails } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';

export async function loadHotelPage({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const details = await getHotelDetails(locale, params.slug!);

    if (!details) {
        throw data(null, { status: 404 });
    }

    return { locale, ...details };
}

export function HotelPage() {
    const { locale, hotel, amenities, destination, offers, reviews, rooms } = useLoaderData<typeof loadHotelPage>();

    const { booking, hotels: messages, from, offers: offerMessages, perNight } = getMessages(locale);
    const [cover, ...photos] = hotel.photos;

    return (
        <>
            <Metadata title={hotel.name} description={hotel.summary} />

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
                            <Link to={`/${locale}/destinations/${destination.slug}`} className='link link-hover'>
                                {hotel.place}
                            </Link>
                        ) : (
                            hotel.place
                        )}
                    </p>

                    <RichText html={hotel.description} locale={locale} className='mt-8' />

                    <h2 className='mt-14 mb-4 text-3xl'>{messages.rooms}</h2>

                    <RoomTable hotelSlug={hotel.slug} rooms={rooms} locale={locale} />
                </div>

                <aside className='grid content-start gap-6 md:pt-2'>
                    <p className='font-display text-2xl text-secondary'>
                        {from} {formatPrice(hotel.priceFrom, locale)} <span className='font-sans text-base'>{perNight}</span>
                    </p>

                    {reviews.length > 0 && (
                        <a href='#reviews' className='link link-hover'>
                            <Rating reviews={reviews} locale={locale} />
                        </a>
                    )}

                    <a href='#booking' className='btn btn-primary btn-lg text-base'>
                        {messages.request}
                    </a>

                    <div>
                        <h2 className='mb-2 text-xl'>{messages.amenities}</h2>
                        <ul>
                            {amenities.map(({ id, name }) => (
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

            {offers.length > 0 && (
                <section className='mt-16'>
                    <h2 className='mb-6 text-3xl'>{offerMessages.title}</h2>

                    <Offers offers={offers} locale={locale} />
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

            <Reviews key={hotel.id} hotelId={hotel.id} reviews={reviews} locale={locale} />

            <section id='booking' className='mt-16 max-w-3xl scroll-mt-8'>
                <h2 className='text-3xl'>{booking.title}</h2>
                <p className='mt-2 mb-8'>{booking.intro}</p>

                <BookingForm key={hotel.id} hotelId={hotel.id} locale={locale} messages={booking} />
            </section>
        </>
    );
}
