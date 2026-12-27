import { Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Metadata } from '../components/Metadata';
import { getDestinations, type DestinationSummary } from '../lib/content';
import { getMessages, toLocale, type Locale } from '../lib/i18n';

export async function loadDestinationsPage({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const { items } = await getDestinations(locale);

    return { locale, items };
}

export function DestinationsPage() {
    const { locale, items } = useLoaderData<typeof loadDestinationsPage>();
    const { destinations: messages } = getMessages(locale);

    return (
        <>
            <Metadata title={messages.title} description={messages.intro} />

            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.intro}</p>

            <div className='mt-12 grid gap-12 md:grid-cols-2'>
                {items
                    .filter(x => !x.parent?.length)
                    .map(root => (
                        <section key={root.id}>
                            <h2 className='text-3xl'>
                                <Link to={`/${locale}/destinations/${root.slug}`} className='link link-hover'>
                                    {root.name}
                                </Link>
                            </h2>

                            <p className='mt-2'>{root.summary}</p>

                            <DestinationTree parentId={root.id} destinations={items} locale={locale} className='mt-4' />
                        </section>
                    ))}
            </div>
        </>
    );
}

interface TreeProps {
    parentId: string;
    destinations: DestinationSummary[];
    locale: Locale;
    className?: string;
}

function DestinationTree({ parentId, destinations, locale, className = '' }: TreeProps) {
    const children = destinations.filter(x => x.parent?.includes(parentId));

    if (children.length === 0) {
        return null;
    }

    return (
        <ul className={`border-l border-base-300 pl-5 ${className}`}>
            {children.map(child => (
                <li key={child.id} className='py-1'>
                    <Link to={`/${locale}/destinations/${child.slug}`} className='link link-hover'>
                        {child.name}
                    </Link>

                    <DestinationTree parentId={child.id} destinations={destinations} locale={locale} />
                </li>
            ))}
        </ul>
    );
}
