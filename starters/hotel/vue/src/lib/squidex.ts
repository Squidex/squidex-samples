export const SQUIDEX_URL = (import.meta.env.VITE_SQUIDEX_URL || 'https://cloud.squidex.io').replace(/\/$/, '');

export const SQUIDEX_APP_NAME = import.meta.env.VITE_SQUIDEX_APP_NAME;

export async function request<T>(path: string, options: { body?: object; locale?: string } = {}): Promise<T> {
    if (!SQUIDEX_APP_NAME) {
        throw new Error('VITE_SQUIDEX_APP_NAME is not configured. Copy .env.example to .env.local and enter the name of your app.');
    }

    // Flatten returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
    const headers: Record<string, string> = { 'X-Flatten': '1' };

    if (options.locale) {
        headers['X-Languages'] = options.locale;
    }

    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${SQUIDEX_URL}/api/content/${SQUIDEX_APP_NAME}/${path}`, {
        method: options.body ? 'POST' : 'GET',
        headers,
        body: options.body && JSON.stringify(options.body),
    });

    if (!response.ok) {
        throw new Error(
            `Squidex returned the status ${response.status} for "${path.split('?')[0]}". Check the name of the app and the client.`,
        );
    }

    return response.json();
}
