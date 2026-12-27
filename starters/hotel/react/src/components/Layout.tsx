import { useEffect } from 'react';
import { Link, Outlet, ScrollRestoration, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { getMenu } from '../lib/content';
import { getMessages, toLocale } from '../lib/i18n';
import { LanguageLink } from './LanguageLink';

export async function loadLayout({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);

    return { locale, menu: await getMenu(locale) };
}

export function Layout() {
    const { locale, menu } = useLoaderData<typeof loadLayout>();
    const messages = getMessages(locale);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <>
            <ScrollRestoration />

            <header className='container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6'>
                <Link to={`/${locale}`} className='mr-auto font-display text-2xl'>
                    Quiet Hours
                </Link>

                <nav className='flex flex-wrap gap-x-6 gap-y-1'>
                    <Link to={`/${locale}/hotels`} className='link link-hover'>
                        {messages.menu.hotels}
                    </Link>
                    <Link to={`/${locale}/journal`} className='link link-hover'>
                        {messages.menu.journal}
                    </Link>

                    {menu.items.map(page => (
                        <Link key={page.id} to={`/${locale}/${page.slug}`} className='link link-hover'>
                            {page.title}
                        </Link>
                    ))}

                    <LanguageLink locale={locale} label={messages.language} />
                </nav>
            </header>

            <main className='container-page grow py-8 md:py-12'>
                <Outlet />
            </main>

            <footer className='mt-16 bg-neutral py-10 text-neutral-content'>
                <div className='container-page flex flex-wrap justify-between gap-4'>
                    <p>{messages.footer}</p>
                    <p>
                        Content by{' '}
                        <a href='https://squidex.io' className='link'>
                            Squidex
                        </a>
                    </p>
                </div>
            </footer>
        </>
    );
}
