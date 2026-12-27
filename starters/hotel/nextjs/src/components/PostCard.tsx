import Link from 'next/link';
import type { PostSummary } from '@/lib/content';
import { formatDate, getMessages, type Locale } from '@/lib/i18n';
import { Photo } from './Photo';

export function PostMeta({ post, locale }: { post: PostSummary; locale: Locale }) {
    return (
        <p className='text-base text-base-content/70'>
            <span className='text-secondary'>{getMessages(locale).categories[post.category]}</span>
            {', '}
            <time dateTime={post.published}>{formatDate(post.published, locale)}</time>
        </p>
    );
}

export function PostCard({ post, locale }: { post: PostSummary; locale: Locale }) {
    return (
        <article
            className='group relative grid gap-5 border-t border-base-300 py-8 sm:grid-cols-[14rem_1fr] sm:gap-8'
            data-testid='post'
            squidex-token={post.editToken}
        >
            <div className='overflow-hidden rounded-box'>
                <Photo
                    id={post.cover[0]}
                    alt=''
                    sizes='(min-width: 640px) 14rem, 100vw'
                    className='aspect-3/2 transition-transform duration-700 motion-safe:group-hover:scale-103'
                />
            </div>

            <div>
                <PostMeta post={post} locale={locale} />

                <h3 className='mt-1 text-2xl'>
                    <Link href={`/${locale}/journal/${post.slug}`} className='after:absolute after:inset-0'>
                        {post.title}
                    </Link>
                </h3>

                <p className='mt-2 max-w-[55ch]'>{post.summary}</p>
            </div>
        </article>
    );
}

export function PostList({ posts, locale }: { posts: PostSummary[]; locale: Locale }) {
    return (
        <div className='border-b border-base-300'>
            {posts.map(post => (
                <PostCard key={post.id} post={post} locale={locale} />
            ))}
        </div>
    );
}
