import { NextResponse, type NextRequest } from 'next/server';
import { LOCALES } from '@/lib/i18n';

export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    if (LOCALES.some(x => pathname === `/${x}` || pathname.startsWith(`/${x}/`))) {
        return NextResponse.next();
    }

    const accepted = request.headers.get('accept-language')?.toLowerCase() ?? '';
    const locale = accepted.startsWith('de') ? 'de' : 'en';

    return NextResponse.redirect(new URL(`/${locale}${pathname === '/' ? '' : pathname}${search}`, request.url));
}

export const config = {
    matcher: ['/((?!api|_next|.*\\..*).*)'],
};
