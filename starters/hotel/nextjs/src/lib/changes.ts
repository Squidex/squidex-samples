import 'server-only';

import { createClient } from 'graphql-ws';
import { getClient, getSetting, SQUIDEX_URL } from './squidex';

// Calls the first function for every content that has been changed in Squidex, also for drafts.
export async function subscribeToChanges(onChange: () => void, onClose: () => void) {
    const token = await getClient().getToken();

    class AuthenticatedSocket extends WebSocket {
        constructor(url: string, protocols: string) {
            // Headers are supported by Node.js, but not by browsers and therefore missing in the types.
            super(url, { protocols, headers: { Authorization: `Bearer ${token}` } } as unknown as string);
        }
    }

    const client = createClient({
        url: `${SQUIDEX_URL.replace(/^http/, 'ws')}/api/content/${getSetting('SQUIDEX_APP_NAME')}/graphql`,
        // Close the connection to the browser instead, which connects again with a new token.
        retryAttempts: 0,
        webSocketImpl: AuthenticatedSocket,
    });

    client.subscribe({ query: 'subscription { contentChanges { id } }' }, { next: onChange, error: onClose, complete: onClose });

    return () => client.dispose();
}
