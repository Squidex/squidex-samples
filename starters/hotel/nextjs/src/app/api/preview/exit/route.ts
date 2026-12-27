import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { toLocalPath } from '@/lib/paths';

export async function GET(request: Request) {
    (await draftMode()).disable();

    redirect(toLocalPath(new URL(request.url).searchParams.get('path')));
}
