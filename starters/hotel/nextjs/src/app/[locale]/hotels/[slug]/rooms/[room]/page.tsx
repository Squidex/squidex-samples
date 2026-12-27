import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { BookingForm } from '@/components/BookingForm';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Photo } from '@/components/Photo';
import { RichText } from '@/components/RichText';
import { RoomTable } from '@/components/RoomTable';
import { getHotel, getHotelsByIds, getRoom, getRooms } from '@/lib/content';
import { formatPrice, getMessages, toLocale, type Locale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

type Props = PageProps<'/[locale]/hotels/[slug]/rooms/[room]'>;

// Render on the first request and keep the result until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const { hotel, room } = await getHotelAndRoom(locale, slug, rest.room);

    return hotel && room
        ? createMetadata(locale, `/hotels/${slug}/rooms/${room.slug}`, `${room.name}, ${hotel.name}`, hotel.summary, room.photos?.[0])
        : {};
}

export default async function RoomPage({ params }: Props) {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const { hotel, room } = await getHotelAndRoom(locale, slug, rest.room);

    if (!hotel || !room) {
        // The preview button in Squidex only knows the ID of the hotel.
        const { items } = await getHotelsByIds(locale, [slug]);

        if (items[0]) {
            redirect(`/${locale}/hotels/${items[0].slug}/rooms/${rest.room}`);
        }

        notFound();
    }

    const others = (await getRooms(locale, hotel.id)).items.filter(x => x.id !== room.id);

    const { booking, destinations, hotels: messages, perNight } = getMessages(locale);

    return (
        <>
            <Breadcrumb
                label={destinations.path}
                links={[
                    { name: messages.title, href: `/${locale}/hotels` },
                    { name: hotel.name, href: `/${locale}/hotels/${slug}` },
                ]}
            />

            <article squidex-token={room.editToken}>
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

                <BookingForm hotelId={hotel.id} roomId={room.id} locale={locale} messages={booking} />
            </section>

            {others.length > 0 && (
                <section className='mt-16'>
                    <h2 className='mb-4 text-3xl'>{messages.others}</h2>

                    <RoomTable hotelSlug={slug} rooms={others} locale={locale} />
                </section>
            )}
        </>
    );
}

async function getHotelAndRoom(locale: Locale, hotelSlug: string, roomSlug: string) {
    const [hotel, room] = await Promise.all([getHotel(locale, hotelSlug), getRoom(locale, roomSlug)]);

    // The address could contain the room of another hotel.
    return { hotel, room: hotel && room?.hotel.includes(hotel.id) ? room : undefined };
}
