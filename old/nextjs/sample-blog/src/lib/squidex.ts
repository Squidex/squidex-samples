import 'server-only';

import { SquidexClient } from '@squidex/squidex';

let client: SquidexClient | undefined;

export function getClient() {
    client ??= new SquidexClient({
        url: process.env.SQUIDEX_URL || 'https://cloud.squidex.io',
        appName: getSetting('SQUIDEX_APP_NAME'),
        clientId: getSetting('SQUIDEX_CLIENT_ID'),
        clientSecret: getSetting('SQUIDEX_CLIENT_SECRET'),
    });

    return client;
}

function getSetting(name: string) {
    const value = process.env[name];

    if (!value) {
        throw new Error(`${name} is not configured. Copy .env.example to .env.local and enter the values of your app.`);
    }

    return value;
}
