import { data, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Metadata } from '../components/Metadata';
import { Photo } from '../components/Photo';
import { PostList, PostMeta } from '../components/PostCard';
import { Sections } from '../components/Sections';
import { getPost } from '../lib/graphql';
import { getMessages, toLocale } from '../lib/i18n';

export async function loadPostPage({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);
    const post = await getPost(locale, params.slug!);

    if (!post) {
        throw data(null, { status: 404 });
    }

    return { locale, post };
}

export function PostPage() {
    const { locale, post } = useLoaderData<typeof loadPostPage>();
    const { categories, journal: messages } = getMessages(locale);

    const { author, related } = post;

    return (
        <>
            <Metadata title={post.title} description={post.summary} />

            <article>
                <header className='grid items-end gap-8 md:grid-cols-[7fr_5fr] md:gap-12'>
                    <div>
                        <PostMeta post={post} locale={locale} />

                        <h1 className='mt-3 text-4xl md:text-5xl'>{post.title}</h1>
                        <p className='mt-5 max-w-[45ch] text-xl'>{post.summary}</p>

                        {author.name && (
                            <p className='mt-5 text-base-content/70'>
                                {messages.by} {author.name}
                                {author.role && `, ${author.role}`}
                            </p>
                        )}
                    </div>

                    <Photo
                        id={post.cover[0]}
                        alt=''
                        eager
                        sizes='(min-width: 768px) 40vw, 100vw'
                        className='aspect-3/2 rounded-box md:aspect-4/5'
                    />
                </header>

                <div className='mt-12 md:mt-16'>
                    <Sections sections={post.body} locale={locale} />
                </div>
            </article>

            {related.length > 0 && (
                <aside className='mt-20'>
                    <h2 className='mb-8 text-3xl'>
                        {messages.related} {categories[post.category]}
                    </h2>

                    <PostList posts={related} locale={locale} />
                </aside>
            )}
        </>
    );
}
