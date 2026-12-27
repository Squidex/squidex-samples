import 'server-only';

import { SquidexClient } from '@squidex/squidex';

export const SQUIDEX_URL = (process.env.SQUIDEX_URL || 'https://cloud.squidex.io').replace(/\/$/, '');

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
