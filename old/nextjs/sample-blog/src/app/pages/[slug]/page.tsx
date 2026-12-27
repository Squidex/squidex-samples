import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleView } from '@/components/ArticleView';
import { getPage } from '@/lib/content';

// Render the pages on the first request and keep them until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/pages/[slug]'>): Promise<Metadata> {
    const { slug } = await params;
    const page = await getPage(slug);

    return { title: page?.title };
}

export default async function ContentPage({ params }: PageProps<'/pages/[slug]'>) {
    const { slug } = await params;
    const page = await getPage(slug);

    if (!page) {
        notFound();
    }

    return <ArticleView article={page} />;
}
