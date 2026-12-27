import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { toLocalPath } from '@/lib/paths';
import { getSetting } from '@/lib/squidex';

// Squidex opens this address when an editor clicks the preview button.
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);

    if (searchParams.get('secret') !== getSetting('PREVIEW_SECRET')) {
        return new Response('The preview secret is wrong.', { status: 401 });
    }

    (await draftMode()).enable();

    redirect(toLocalPath(searchParams.get('path')));
}
