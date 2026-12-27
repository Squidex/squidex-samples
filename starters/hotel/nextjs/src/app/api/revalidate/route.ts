import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { getSetting } from '@/lib/squidex';

const SCHEMAS = ['authors', 'hotels', 'pages', 'posts'];

// Called by the rule "Update website" in Squidex when a content has been changed.
export async function POST(request: Request) {
    const body = await request.text();

    if (!isValid(body, request.headers.get('X-Signature') ?? '')) {
        return new Response('The signature is wrong.', { status: 401 });
    }

    const { schema } = JSON.parse(body);

    if (!SCHEMAS.includes(schema)) {
        return new Response('The schema is not used by the website.', { status: 400 });
    }

    revalidateTag(schema, { expire: 0 });

    return Response.json({ revalidated: schema });
}

function isValid(body: string, signature: string) {
    const expected = createHash('sha256').update(body + getSetting('REVALIDATE_SECRET')).digest();
    const actual = Buffer.from(signature, 'base64');

    return actual.length === expected.length && timingSafeEqual(actual, expected);
}
