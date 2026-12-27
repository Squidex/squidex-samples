import Link from 'next/link';
import type { HotelSummary, Offer } from '@/lib/content';
import { formatDate, getMessages, type Locale } from '@/lib/i18n';

// The hotels are only shown in the list for all hotels.
export function Offers({ offers, hotels = [], locale }: { offers: Offer[]; hotels?: HotelSummary[]; locale: Locale }) {
    const { offers: messages } = getMessages(locale);

    return (
        <ul className='grid gap-6 md:grid-cols-2'>
            {offers.map(offer => (
                <li
                    key={offer.id}
                    className='flex items-start gap-5 rounded-box border border-base-300 p-6'
                    data-testid='offer'
                    squidex-token={offer.editToken}
                >
                    <p className='font-display text-3xl text-secondary tabular-nums'>−{offer.discount}%</p>

                    <div>
                        <h3 className='text-xl'>{offer.title}</h3>
                        <p className='mt-1'>{offer.text}</p>

                        {offer.validTo && (
                            <p className='mt-2 text-base-content/70'>
                                {messages.until} {formatDate(offer.validTo, locale)}
                            </p>
                        )}

                        <p className='mt-2 flex flex-wrap gap-x-4 empty:hidden'>
                            {hotels
                                .filter(x => offer.hotels.includes(x.id))
                                .map(hotel => (
                                    <Link key={hotel.id} href={`/${locale}/hotels/${hotel.slug}`} className='link'>
                                        {hotel.name}
                                    </Link>
                                ))}
                        </p>
                    </div>
                </li>
            ))}
        </ul>
    );
}
