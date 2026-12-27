import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Sections } from '@/components/Sections';
import { getPage } from '@/lib/graphql';
import { toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

// Render on the first request and keep the result until the next revalidation.
export function generateStaticParams() {
    return [];
}

export async function generateMetadata({ params }: PageProps<'/[locale]/[slug]'>): Promise<Metadata> {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);
    const page = await getPage(locale, slug);

    return page ? createMetadata(locale, `/${slug}`, page.title, page.description) : {};
}

export default async function ContentPage({ params }: PageProps<'/[locale]/[slug]'>) {
    const { slug, ...rest } = await params;
    const locale = toLocale(rest.locale);

    // The start page has its own address.
    if (slug === 'home') {
        redirect(`/${locale}`);
    }

    const page = await getPage(locale, slug);

    if (!page) {
        notFound();
    }

    return (
        <div squidex-token={page.editToken}>
            <h1 className='mb-10 text-4xl md:text-5xl'>{page.title}</h1>

            <Sections sections={page.sections} locale={locale} />
        </div>
    );
}
