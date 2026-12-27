import { Form, Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { HotelGrid } from '../components/HotelCard';
import { Metadata } from '../components/Metadata';
import { getAmenities, getHotels } from '../lib/content';
import { formatPrice, getMessages, toLocale } from '../lib/i18n';

const PRICES = [175, 200, 250];

export async function loadHotelsPage({ params, request }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const search = new URL(request.url).searchParams;

    // The address contains the slug, but hotels reference the ID of the amenity.
    const amenities = (await getAmenities(locale)).items;
    const amenity = amenities.find(x => x.slug === search.get('amenity'));
    const maxPrice = PRICES.find(x => String(x) === search.get('maxPrice'));

    const { items } = await getHotels(locale, { amenityId: amenity?.id, maxPrice });

    return { locale, amenities, amenity, maxPrice, items };
}

export function HotelsPage() {
    const { locale, amenities, amenity, maxPrice, items } = useLoaderData<typeof loadHotelsPage>();
    const { hotels: messages } = getMessages(locale);

    return (
        <>
            <Metadata title={messages.title} description={messages.intro} />

            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.intro}</p>

            <Form key={`${amenity?.id}-${maxPrice}`} className='my-10 flex flex-wrap items-end gap-4'>
                <label>
                    <span className='mb-1 block'>{messages.amenity}</span>
                    <select name='amenity' defaultValue={amenity?.slug ?? ''} className='select w-52 text-base'>
                        <option value=''>{messages.any}</option>
                        {amenities.map(({ id, name, slug }) => (
                            <option key={id} value={slug}>
                                {name}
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
                    <Link to={`/${locale}/hotels`} className='link py-2'>
                        {messages.reset}
                    </Link>
                )}
            </Form>

            {items.length > 0 ? <HotelGrid hotels={items} locale={locale} /> : <p className='text-xl'>{messages.empty}</p>}
        </>
    );
}
