import { Form, Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Metadata } from '../components/Metadata';
import { PostList } from '../components/PostCard';
import { getPosts, POSTS_PER_PAGE } from '../lib/content';
import { getMessages, toLocale } from '../lib/i18n';

export async function loadJournalPage({ params, request }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const query = new URL(request.url).searchParams;

    const category = Object.keys(getMessages(locale).categories).find(x => x === query.get('category'));
    const search = query.get('search')?.trim().substring(0, 100) ?? '';
    const page = Math.max(1, Math.floor(Number(query.get('page'))) || 1);

    const { items, total } = await getPosts(locale, { category, page, search });

    return { locale, category, search, page, items, total };
}

export function JournalPage() {
    const { locale, category, search, page, items, total } = useLoaderData<typeof loadJournalPage>();
    const { categories, journal: messages } = getMessages(locale);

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
            <Metadata title={messages.title} description={messages.intro} />

            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.intro}</p>

            <div className='my-10 flex flex-wrap items-center justify-between gap-6'>
                <nav className='flex flex-wrap gap-2'>
                    {[undefined, ...Object.keys(categories)].map(x => (
                        <Link
                            key={x ?? ''}
                            to={getUrl({ category: x })}
                            aria-current={x === category ? 'page' : undefined}
                            className={`btn text-base ${x === category ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            {x ? categories[x as keyof typeof categories] : messages.all}
                        </Link>
                    ))}
                </nav>

                <Form key={`${category}-${search}`} role='search' className='join'>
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
                </Form>
            </div>

            {items.length > 0 ? <PostList posts={items} locale={locale} /> : <p className='text-xl'>{messages.empty}</p>}

            <div className='mt-8 flex flex-wrap gap-6'>
                {page > 1 && (
                    <Link to={getUrl({ category, page: page - 1 })} rel='prev' className='link'>
                        {messages.newer}
                    </Link>
                )}
                {page * POSTS_PER_PAGE < total && (
                    <Link to={getUrl({ category, page: page + 1 })} rel='next' className='link'>
                        {messages.older}
                    </Link>
                )}
            </div>
        </>
    );
}
