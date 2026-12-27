import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Sections } from '@/components/Sections';
import { getPage } from '@/lib/graphql';
import { toLocale } from '@/lib/i18n';
import { createMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
    const locale = toLocale((await params).locale);
    const page = await getPage(locale, 'home');

    return page ? createMetadata(locale, '', page.title, page.description) : {};
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
    const locale = toLocale((await params).locale);
    const page = await getPage(locale, 'home');

    if (!page) {
        notFound();
    }

    return (
        <div squidex-token={page.editToken}>
            <Sections sections={page.sections} locale={locale} />
        </div>
    );
}
