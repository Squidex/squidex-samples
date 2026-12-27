import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getPages } from '@/lib/content';
import './globals.css';

export const metadata: Metadata = {
    title: { default: 'My Blog', template: '%s | My Blog' },
    description: 'A blog built with Next.js and Squidex.',
};

// Load changes from Squidex at most once per minute.
export const revalidate = 60;

export default async function RootLayout({ children }: { children: ReactNode }) {
    const pages = await getPages();

    return (
        <html lang='en'>
            <body>
                <header>
                    <nav>
                        <Link href='/' className='brand'>My Blog</Link>

                        {pages.map(page => (
                            <Link key={page.id} href={`/pages/${page.slug}`}>{page.title}</Link>
                        ))}
                    </nav>
                </header>

                <main>{children}</main>

                <footer>
                    Powered by <a href='https://squidex.io'>Squidex</a>
                </footer>
            </body>
        </html>
    );
}
