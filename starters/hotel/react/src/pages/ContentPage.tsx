import { data, redirect, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { Metadata } from '../components/Metadata';
import { Sections } from '../components/Sections';
import { getPage } from '../lib/graphql';
import { toLocale } from '../lib/i18n';

export async function loadContentPage({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);

    // The start page has its own address.
    if (params.slug === 'home') {
        throw redirect(`/${locale}`);
    }

    const page = await getPage(locale, params.slug ?? 'home');

    if (!page) {
        throw data(null, { status: 404 });
    }

    return { locale, page };
}

export function ContentPage() {
    const { locale, page } = useLoaderData<typeof loadContentPage>();

    return (
        <>
            <Metadata title={page.title} description={page.description} />

            {page.slug !== 'home' && <h1 className='mb-10 text-4xl md:text-5xl'>{page.title}</h1>}

            <Sections sections={page.sections} locale={locale} />
        </>
    );
}
