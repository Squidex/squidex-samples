// Only redirect to our own pages. The URL class also handles variants such as "//host" and "/\host".
export function toLocalPath(path: string | null) {
    const base = 'http://local';
    const url = URL.canParse(path ?? '', base) ? new URL(path ?? '', base) : null;

    if (url?.origin !== base) {
        return '/';
    }

    // Paths like "/.//host" are normalized to "//host", which is another website.
    return url.pathname.startsWith('//') ? '/' : url.pathname + url.search;
}
