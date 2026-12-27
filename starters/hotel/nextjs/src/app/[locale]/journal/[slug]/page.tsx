import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { PostList, PostMeta } from '@/components/PostCard';
import { Sections } from '@/components/Sections';
import { getPosts } from '@/lib/content';
import { getPost } from '@/lib/graphql';
import { getMessages, toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

// Render on the first request and keep the result until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/[locale]/journal/[slug]'>): Promise<Metadata> {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const post = await getPost(locale, slug);

    return post ? createMetadata(locale, `/journal/${slug}`, post.title, post.summary, post.cover[0]) : {};
}

export default async function PostPage({ params }: PageProps<'/[locale]/journal/[slug]'>) {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const post = await getPost(locale, slug);

    if (!post) {
        notFound();
    }

    const { categories, journal: messages } = getMessages(locale);

    const { author } = post;
    const related = await getPosts(locale, { category: post.category, exclude: post.id, take: 2 });

    return (
        <>
            <article squidex-token={post.editToken}>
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

            {related.items.length > 0 && (
                <aside className='mt-20'>
                    <h2 className='mb-8 text-3xl'>
                        {messages.related} {categories[post.category]}
                    </h2>

                    <PostList posts={related.items} locale={locale} />
                </aside>
            )}
        </>
    );
}
