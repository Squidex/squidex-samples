import Link from 'next/link';
import type { Room } from '@/lib/content';
import { formatPrice, getMessages, type Locale } from '@/lib/i18n';

export function RoomTable({ hotelSlug, rooms, locale }: { hotelSlug: string; rooms: Room[]; locale: Locale }) {
    const { hotels: messages } = getMessages(locale);

    return (
        <div className='overflow-x-auto'>
            <table className='table text-base max-sm:[&_:is(td,th)]:px-2'>
                <thead className='text-base'>
                    <tr>
                        <th className='pl-0'>{messages.room}</th>
                        <th className='max-sm:hidden'>{messages.size}</th>
                        <th>{messages.guests}</th>
                        <th className='pr-0 text-right'>{messages.price}</th>
                    </tr>
                </thead>
                <tbody>
                    {rooms.map(room => (
                        <tr key={room.id} squidex-token={room.editToken}>
                            <th className='pl-0'>
                                <Link href={`/${locale}/hotels/${hotelSlug}/rooms/${room.slug}`} className='link'>
                                    {room.name}
                                </Link>
                            </th>
                            <td className='max-sm:hidden'>{room.size && `${room.size} m²`}</td>
                            <td>{room.guests}</td>
                            <td className='pr-0 text-right tabular-nums'>{formatPrice(room.price, locale)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
