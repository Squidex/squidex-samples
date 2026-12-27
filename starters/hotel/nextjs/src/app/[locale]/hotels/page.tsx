import type { Metadata } from 'next';
import Link from 'next/link';
import { HotelGrid } from '@/components/HotelCard';
import { getHotels } from '@/lib/content';
import { formatPrice, getMessages, toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

const PRICES = [175, 200, 250];

export async function generateMetadata({ params }: PageProps<'/[locale]/hotels'>): Promise<Metadata> {
    const locale = toLocale((await params).locale);
    const messages = getMessages(locale).hotels;

    return createMetadata(locale, '/hotels', messages.title, messages.intro);
}

export default async function HotelsPage({ params, searchParams }: PageProps<'/[locale]/hotels'>) {
    const locale = toLocale((await params).locale);
    const search = await searchParams;
    const { amenities, hotels: messages } = getMessages(locale);

    const amenity = Object.keys(amenities).find(x => x === search.amenity);
    const maxPrice = PRICES.find(x => String(x) === search.maxPrice);

    const { items } = await getHotels(locale, { amenity, maxPrice });

    return (
        <>
            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.intro}</p>

            <form key={`${amenity}-${maxPrice}`} className='my-10 flex flex-wrap items-end gap-4'>
                <label>
                    <span className='mb-1 block'>{messages.amenity}</span>
                    <select name='amenity' defaultValue={amenity ?? ''} className='select w-52 text-base'>
                        <option value=''>{messages.any}</option>
                        {Object.entries(amenities).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    <span className='mb-1 block'>{messages.maxPrice}</span>
                    <select name='maxPrice' defaultValue={maxPrice ?? ''} className='select w-40 text-base'>
                        <option value=''>{messages.any}</option>
                        {PRICES.map(price => (
                            <option key={price} value={price}>
                                {messages.upTo} {formatPrice(price, locale)}
                            </option>
                        ))}
                    </select>
                </label>

                <button type='submit' className='btn btn-primary text-base'>
                    {messages.apply}
                </button>

                {(amenity || maxPrice) && (
                    <Link href={`/${locale}/hotels`} className='link py-2'>
                        {messages.reset}
                    </Link>
                )}
            </form>

            {items.length > 0 ? <HotelGrid hotels={items} locale={locale} /> : <p className='text-xl'>{messages.empty}</p>}
        </>
    );
}
