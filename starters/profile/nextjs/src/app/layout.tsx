import './globals.css';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getBasics } from '@/lib/content';

// Load changes at least once per minute. Must be a literal.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
    const basics = await getBasics();

    return { title: `${basics.firstName} ${basics.lastName}`, description: basics.summary };
}

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang='en'>
            <body>{children}</body>
        </html>
    );
}
