// Only redirect to our own pages. The URL class also handles variants such as "//host" and "/\host".
export function toLocalPath(path: string | null) {
    const base = 'http://local';
    const url = URL.canParse(path ?? '', base) ? new URL(path ?? '', base) : null;

    return url?.origin === base ? url.pathname + url.search : '/';
}
