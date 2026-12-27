'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getMessages, toLocale } from '@/lib/i18n';

export default function NotFound() {
    const locale = toLocale(String(useParams().locale));
    const messages = getMessages(locale).notFound;

    return (
        <>
            <h1 className='text-4xl md:text-5xl'>{messages.title}</h1>
            <p className='mt-4 text-xl'>{messages.text}</p>
            <Link href={`/${locale}`} className='btn btn-primary mt-8 text-base'>
                {messages.link}
            </Link>
        </>
    );
}
