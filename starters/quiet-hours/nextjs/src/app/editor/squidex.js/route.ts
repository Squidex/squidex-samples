import { SQUIDEX_URL } from '@/lib/squidex';

// The editor is a static file and does not know the address of Squidex.
export function GET() {
    return Response.redirect(`${SQUIDEX_URL}/scripts/editor-sdk.js`);
}
