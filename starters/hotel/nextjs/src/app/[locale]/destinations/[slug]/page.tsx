import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '@/components/Breadcrumb';
import { HotelGrid } from '@/components/HotelCard';
import { Photo } from '@/components/Photo';
import { PostList } from '@/components/PostCard';
import { getDestination } from '@/lib/destinations';
import { getMessages, toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

// Render on the first request and keep the result until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/[locale]/destinations/[slug]'>): Promise<Metadata> {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const destination = await getDestination(locale, slug);

    return destination
        ? createMetadata(locale, `/destinations/${slug}`, destination.name, destination.summary, destination.photo?.[0])
        : {};
}

export default async function DestinationPage({ params }: PageProps<'/[locale]/destinations/[slug]'>) {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const destination = await getDestination(locale, slug);

    if (!destination) {
        notFound();
    }

    const { destinations: messages } = getMessages(locale);
    const { children, hotels, name, path, photo, posts, summary } = destination;

    return (
        <>
            <Breadcrumb
                label={messages.path}
                links={[
                    { name: messages.title, href: `/${locale}/destinations` },
                    ...path.map(x => ({ name: x.name, href: `/${locale}/destinations/${x.slug}` })),
                ]}
            />

            <header className='grid items-end gap-8 md:grid-cols-[5fr_7fr] md:gap-12' squidex-token={destination.editToken}>
                <div className='order-2 md:order-1 md:pb-4'>
                    <h1 className='text-4xl md:text-5xl'>{name}</h1>
                    <p className='mt-4 text-xl'>{summary}</p>

                    <ul className='mt-6 flex flex-wrap gap-3 empty:hidden'>
                        {children.map(x => (
                            <li key={x.id}>
                                <Link href={`/${locale}/destinations/${x.slug}`} className='btn text-base'>
                                    {x.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <Photo
                    id={photo?.[0]}
                    alt=''
                    eager
                    sizes='(min-width: 768px) 60vw, 100vw'
                    className='order-1 aspect-3/2 rounded-box md:order-2'
                />
            </header>

            <section className='mt-16'>
                <h2 className='mb-8 text-3xl'>
                    {messages.hotels} {name}
                </h2>

                {hotels.length > 0 ? <HotelGrid hotels={hotels} locale={locale} /> : <p>{messages.empty}</p>}
            </section>

            {posts.length > 0 && (
                <section className='mt-16'>
                    <h2 className='mb-8 text-3xl'>
                        {messages.posts} {name}
                    </h2>

                    <PostList posts={posts} locale={locale} />
                </section>
            )}
        </>
    );
}
