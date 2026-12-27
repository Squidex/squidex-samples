'use client';

import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useEffect } from 'react';

// Only rendered in the preview.
export function PreviewTools({ squidexUrl }: { squidexUrl: string }) {
    const router = useRouter();

    useEffect(() => {
        // The browser connects again automatically if the connection is lost.
        const source = new EventSource('/api/preview/live');

        let timer: ReturnType<typeof setTimeout>;

        source.onmessage = () => {
            clearTimeout(timer);

            // Several contents are often changed together.
            timer = setTimeout(() => router.refresh(), 200);
        };

        return () => {
            clearTimeout(timer);
            source.close();
        };
    }, [router]);

    // Adds an edit button to all elements with the attribute "squidex-token".
    return <Script src={`${squidexUrl}/scripts/embed-sdk.js`} />;
}
