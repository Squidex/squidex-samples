import { useEffect } from 'react';
import { Link, Outlet, ScrollRestoration, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { getMenu, getSettings, type Settings } from '../lib/content';
import { getMessages, toLocale } from '../lib/i18n';
import { getImageUrl } from '../lib/images';
import { LanguageLink } from './LanguageLink';

export async function loadLayout({ params }: LoaderFunctionArgs) {
    const locale = toLocale(params.locale);

    const [menu, settings] = await Promise.all([getMenu(locale), getSettings(locale)]);

    return { locale, menu, settings };
}

export function Layout() {
    const { locale, menu, settings } = useLoaderData<typeof loadLayout>();
    const messages = getMessages(locale);
    const logo = settings.logo?.[0];

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <>
            <ScrollRestoration />

            <header className='container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6'>
                <Link to={`/${locale}`} className='mr-auto flex items-center gap-3 font-display text-2xl'>
                    {logo && <img src={getImageUrl(logo, 80)} alt='' className='h-9' />}
                    {settings.name}
                </Link>

                <nav className='flex flex-wrap gap-x-6 gap-y-1'>
                    <Link to={`/${locale}/hotels`} className='link link-hover'>
                        {messages.menu.hotels}
                    </Link>
                    <Link to={`/${locale}/destinations`} className='link link-hover'>
                        {messages.menu.destinations}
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

            <Footer settings={settings} />
        </>
    );
}

function Footer({ settings }: { settings: Settings }) {
    const { address, email, footer, links, name, phone } = settings;

    return (
        <footer className='mt-16 bg-neutral py-10 text-neutral-content'>
            <div className='container-page grid gap-8 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]'>
                <div className='sm:max-md:col-span-2'>
                    <p className='font-display text-xl'>{name}</p>
                    <p className='mt-2'>{footer}</p>
                    <p className='mt-2'>
                        Content by{' '}
                        <a href='https://squidex.io' className='link'>
                            Squidex
                        </a>
                    </p>
                </div>

                <address className='not-italic'>
                    <p className='whitespace-pre-line'>{address}</p>

                    {email && (
                        <a href={`mailto:${email}`} className='link mt-2 block'>
                            {email}
                        </a>
                    )}

                    {phone && (
                        <a href={`tel:${phone.replace(/\s/g, '')}`} className='link link-hover block'>
                            {phone}
                        </a>
                    )}
                </address>

                <ul>
                    {links?.map(({ label, url }) => (
                        <li key={url}>
                            <a href={url} className='link link-hover'>
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </footer>
    );
}
