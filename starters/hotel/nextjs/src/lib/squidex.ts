import 'server-only';

import { SquidexClient } from '@squidex/squidex';

export const SQUIDEX_URL = (process.env.SQUIDEX_URL || 'https://cloud.squidex.io').replace(/\/$/, '');

export const SITE_URL = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

// Fallback, if the rule in Squidex is not enabled. See app/api/revalidate.
export const REVALIDATE_SECONDS = 60;

let client: SquidexClient | undefined;

export function getClient() {
    client ??= new SquidexClient({
        url: SQUIDEX_URL,
        appName: getSetting('SQUIDEX_APP_NAME'),
        clientId: getSetting('SQUIDEX_CLIENT_ID'),
        clientSecret: getSetting('SQUIDEX_CLIENT_SECRET'),
    });

    return client;
}

export function getSetting(name: string) {
    const value = process.env[name];

    if (!value) {
        throw new Error(`${name} is not configured. Copy .env.example to .env.local and enter the values of your app.`);
    }

    return value;
}
