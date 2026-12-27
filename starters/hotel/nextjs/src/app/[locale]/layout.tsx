import '@fontsource-variable/instrument-sans';
import '@fontsource/young-serif';
import '../globals.css';

import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import Link from 'next/link';
import { LanguageLink } from '@/components/LanguageLink';
import { PreviewTools } from '@/components/PreviewTools';
import { getMenu } from '@/lib/content';
import { getMessages, LOCALES, toLocale } from '@/lib/i18n';
import { SITE_URL, SQUIDEX_URL } from '@/lib/squidex';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: 'Quiet Hours', template: '%s – Quiet Hours' },
};

// Load changes at least once per minute, or earlier when Squidex calls /api/revalidate. Must be a literal.
export const revalidate = 60;

export function generateStaticParams() {
    return LOCALES.map(locale => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
    const locale = toLocale((await params).locale);
    const messages = getMessages(locale);
    const menu = await getMenu(locale);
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
                    <Link href={`/${locale}`} className='mr-auto font-display text-2xl'>
                        Quiet Hours
                    </Link>

                    <nav className='flex flex-wrap gap-x-6 gap-y-1'>
                        <Link href={`/${locale}/hotels`} className='link link-hover'>
                            {messages.menu.hotels}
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
            </body>
        </html>
    );
}
