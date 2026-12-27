export const SQUIDEX_URL = (import.meta.env.VITE_SQUIDEX_URL || 'https://cloud.squidex.io').replace(/\/$/, '');

export const SQUIDEX_APP_NAME = import.meta.env.VITE_SQUIDEX_APP_NAME;

export async function query<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    if (!SQUIDEX_APP_NAME) {
        throw new Error('VITE_SQUIDEX_APP_NAME is not configured. Copy .env.example to .env.local and enter the name of your app.');
    }

    const response = await fetch(`${SQUIDEX_URL}/api/content/${SQUIDEX_APP_NAME}/graphql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
        throw new Error(`Squidex returned the status ${response.status}. Check the name of the app and the client.`);
    }

    const result = (await response.json()) as { data: T; errors?: { message: string }[] };

    if (result.errors?.length) {
        throw new Error(result.errors.map(x => x.message).join('\n'));
    }

    return result.data;
}
