import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleView } from '@/components/ArticleView';
import { getPost } from '@/lib/content';

// Render the posts on the first request and keep them until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/posts/[slug]'>): Promise<Metadata> {
    const { slug } = await params;
    const post = await getPost(slug);

    return { title: post?.title };
}

export default async function PostPage({ params }: PageProps<'/posts/[slug]'>) {
    const { slug } = await params;
    const post = await getPost(slug);

    if (!post) {
        notFound();
    }

    return <ArticleView article={post} showDate />;
}
