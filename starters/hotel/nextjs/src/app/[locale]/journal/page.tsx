import type { Metadata } from 'next';
import Link from 'next/link';
import { PostList } from '@/components/PostCard';
import { getPosts, POSTS_PER_PAGE } from '@/lib/content';
import { getMessages, toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: PageProps<'/[locale]/journal'>): Promise<Metadata> {
    const locale = toLocale((await params).locale);
    const messages = getMessages(locale).journal;

    return createMetadata(locale, '/journal', messages.title, messages.intro);
}

export default async function JournalPage({ params, searchParams }: PageProps<'/[locale]/journal'>) {
    const locale = toLocale((await params).locale);
    const query = await searchParams;
    const { categories, journal: messages } = getMessages(locale);

    const category = Object.keys(categories).find(x => x === query.category);
    const search = typeof query.search === 'string' ? query.search.trim().substring(0, 100) : '';
    const page = Math.max(1, Math.floor(Number(query.page)) || 1);

    const { items, total } = await getPosts(locale, { category, page, search });

    const getUrl = (values: { category?: string; page?: number }) => {
        const parameters = new URLSearchParams();

        if (values.category) {
            parameters.set('category', values.category);
        }

        if (search) {
            parameters.set('search', search);
        }

        if (values.page && values.page > 1) {
            parameters.set('page', String(values.page));
        }

        return `/${locale}/journal${parameters.size > 0 ? `?${parameters}` : ''}`;
    };

    return (
        <>
            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.intro}</p>

            <div className='my-10 flex flex-wrap items-center justify-between gap-6'>
                <nav className='flex flex-wrap gap-2'>
                    {[undefined, ...Object.keys(categories)].map(x => (
                        <Link
                            key={x ?? ''}
                            href={getUrl({ category: x })}
                            aria-current={x === category ? 'page' : undefined}
                            className={`btn text-base ${x === category ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            {x ? categories[x as keyof typeof categories] : messages.all}
                        </Link>
                    ))}
                </nav>

                <form key={`${category}-${search}`} role='search' className='join'>
                    {category && <input type='hidden' name='category' value={category} />}

                    <input
                        type='search'
                        name='search'
                        defaultValue={search}
                        aria-label={messages.search}
                        placeholder={messages.search}
                        className='input join-item w-56 text-base'
                    />
                    <button type='submit' className='btn join-item text-base'>
                        {messages.searchButton}
                    </button>
                </form>
            </div>

            {items.length > 0 ? <PostList posts={items} locale={locale} /> : <p className='text-xl'>{messages.empty}</p>}

            <div className='mt-8 flex flex-wrap gap-6'>
                {page > 1 && (
                    <Link href={getUrl({ category, page: page - 1 })} rel='prev' className='link'>
                        {messages.newer}
                    </Link>
                )}
                {page * POSTS_PER_PAGE < total && (
                    <Link href={getUrl({ category, page: page + 1 })} rel='next' className='link'>
                        {messages.older}
                    </Link>
                )}

                <a href={`/${locale}/journal/rss.xml`} className='link ml-auto'>
                    {messages.feed}
                </a>
            </div>
        </>
    );
}
