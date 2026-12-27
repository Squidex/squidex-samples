import { draftMode } from 'next/headers';
import { subscribeToChanges } from '@/lib/changes';

// Forwards changes from Squidex to the browser, so that the client secret stays on the server.
export async function GET(request: Request) {
    if (!(await draftMode()).isEnabled) {
        return new Response('Only available in the preview.', { status: 401 });
    }

    const encoder = new TextEncoder();

    let stop = () => {};

    const stream = new ReadableStream({
        async start(controller) {
            const send = (text: string) => controller.enqueue(encoder.encode(text));

            // Proxies close connections without traffic.
            const timer = setInterval(() => send(': ping\n\n'), 25_000);

            let unsubscribe: (() => void) | undefined;
            let isStopped = false;

            stop = () => {
                if (isStopped) {
                    return;
                }

                isStopped = true;
                clearInterval(timer);
                unsubscribe?.();

                try {
                    controller.close();
                } catch {
                    // The browser has already closed the connection.
                }
            };

            request.signal.addEventListener('abort', stop);
            send(': connected\n\n');

            try {
                unsubscribe = await subscribeToChanges(() => send('data: changed\n\n'), stop);
            } catch (error) {
                console.error('Failed to subscribe to changes.', error);
                stop();
            }

            if (isStopped) {
                unsubscribe?.();
            }
        },
        cancel() {
            stop();
        },
    });

    return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform' } });
}
