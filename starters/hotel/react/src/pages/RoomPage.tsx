import { data, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { BookingForm } from '../components/BookingForm';
import { Breadcrumb } from '../components/Breadcrumb';
import { Metadata } from '../components/Metadata';
import { Photo } from '../components/Photo';
import { RichText } from '../components/RichText';
import { RoomTable } from '../components/RoomTable';
import { getRoomDetails } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';

export async function loadRoomPage({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const details = await getRoomDetails(locale, params.slug!, params.room!);

    if (!details) {
        throw data(null, { status: 404 });
    }

    return { locale, ...details };
}

export function RoomPage() {
    const { locale, hotel, room, others } = useLoaderData<typeof loadRoomPage>();

    const { booking, destinations, hotels: messages, perNight } = getMessages(locale);

    return (
        <>
            <Metadata title={`${room.name}, ${hotel.name}`} description={hotel.summary} />

            <Breadcrumb
                label={destinations.path}
                links={[
                    { name: messages.title, href: `/${locale}/hotels` },
                    { name: hotel.name, href: `/${locale}/hotels/${hotel.slug}` },
                ]}
            />

            <article>
                <div className='grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12'>
                    <div className='order-2 md:order-1 md:pb-4'>
                        <h1 className='text-4xl md:text-5xl'>{room.name}</h1>

                        <p className='mt-4 text-xl text-base-content/70'>
                            {[room.size && `${room.size} m²`, `${room.guests} ${messages.guests}`].filter(x => !!x).join(', ')}
                        </p>

                        <p className='mt-4 font-display text-2xl text-secondary'>
                            {formatPrice(room.price, locale)} <span className='font-sans text-base'>{perNight}</span>
                        </p>

                        <RichText html={room.description ?? ''} locale={locale} className='mt-6' />
                    </div>

                    <Photo
                        id={room.photos?.[0]}
                        alt={room.name}
                        eager
                        sizes='(min-width: 768px) 60vw, 100vw'
                        className='order-1 aspect-3/2 rounded-box md:order-2'
                    />
                </div>

                {room.photos && room.photos.length > 1 && (
                    <div className='mt-10 grid gap-4 sm:grid-cols-2'>
                        {room.photos.slice(1).map(id => (
                            <Photo
                                key={id}
                                id={id}
                                alt={room.name}
                                sizes='(min-width: 640px) 50vw, 100vw'
                                className='aspect-3/2 rounded-box'
                            />
                        ))}
                    </div>
                )}
            </article>

            <section id='booking' className='mt-16 max-w-3xl scroll-mt-8'>
                <h2 className='text-3xl'>{booking.title}</h2>
                <p className='mt-2 mb-8'>{booking.intro}</p>

                <BookingForm key={room.id} hotelId={hotel.id} roomId={room.id} locale={locale} messages={booking} />
            </section>

            {others.length > 0 && (
                <section className='mt-16'>
                    <h2 className='mb-4 text-3xl'>{messages.others}</h2>

                    <RoomTable hotelSlug={hotel.slug} rooms={others} locale={locale} />
                </section>
            )}
        </>
    );
}
