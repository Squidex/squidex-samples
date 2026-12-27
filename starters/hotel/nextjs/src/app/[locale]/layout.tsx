import '@fontsource-variable/instrument-sans';
import '@fontsource/young-serif';
import '../globals.css';

import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Link from 'next/link';
import { LanguageLink } from '@/components/LanguageLink';
import { PreviewTools } from '@/components/PreviewTools';
import { getMenu, getSettings, type Settings } from '@/lib/content';
import { getMessages, LOCALES, toLocale } from '@/lib/i18n';
import { getImageUrl } from '@/lib/images';
import { SITE_URL, SQUIDEX_URL } from '@/lib/squidex';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
    const { name } = await getSettings(toLocale((await params).locale));

    return {
        metadataBase: new URL(SITE_URL),
        title: { default: name, template: `%s – ${name}` },
    };
}

// Load changes at least once per minute, or earlier when Squidex calls /api/revalidate. Must be a literal.
export const revalidate = 60;

export function generateStaticParams() {
    return LOCALES.map(locale => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
    const locale = toLocale((await params).locale);
    const messages = getMessages(locale);
    const [menu, settings] = await Promise.all([getMenu(locale), getSettings(locale)]);
    const logo = settings.logo?.[0];
    const { isEnabled } = await draftMode();

    return (
        <html lang={locale}>
            <body className='flex min-h-screen flex-col'>
                {isEnabled && <PreviewTools squidexUrl={SQUIDEX_URL} />}

                {isEnabled && (
                    <div className='bg-warning py-2 text-warning-content'>
                        <p className='container-page flex gap-4'>
                            {messages.preview.text}
                            <a href={`/api/preview/exit?path=/${locale}`} className='link'>
                                {messages.preview.exit}
                            </a>
                        </p>
                    </div>
                )}

                <header className='container-page flex flex-wrap items-baseline gap-x-8 gap-y-2 py-6'>
                    <Link href={`/${locale}`} className='mr-auto flex items-center gap-3 font-display text-2xl'>
                        {logo && <img src={getImageUrl(logo, 80)} alt='' className='h-9' />}
                        {settings.name}
                    </Link>

                    <nav className='flex flex-wrap gap-x-6 gap-y-1'>
                        <Link href={`/${locale}/hotels`} className='link link-hover'>
                            {messages.menu.hotels}
                        </Link>
                        <Link href={`/${locale}/destinations`} className='link link-hover'>
                            {messages.menu.destinations}
                        </Link>
                        <Link href={`/${locale}/journal`} className='link link-hover'>
                            {messages.menu.journal}
                        </Link>

                        {menu.items.map(page => (
                            <Link key={page.id} href={`/${locale}/${page.slug}`} className='link link-hover'>
                                {page.title}
                            </Link>
                        ))}

                        <LanguageLink locale={locale} label={messages.language} />
                    </nav>
                </header>

                <main className='container-page grow py-8 md:py-12'>{children}</main>

                <Footer settings={settings} />
            </body>
        </html>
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
