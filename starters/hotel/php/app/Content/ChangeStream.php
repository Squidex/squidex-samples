<?php

namespace App\Content;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;
use WebSocket\Client;
use WebSocket\Exception\ConnectionTimeoutException;
use WebSocket\Middleware\PingResponder;

/** Sends an event for every content that has been changed in Squidex, also for drafts. */
class ChangeStream
{
    private const PING_SECONDS = 25;

    public function send(): void
    {
        // The connection is open as long as the browser shows the preview.
        set_time_limit(0);

        $this->sendEvent("event: connected\ndata:");

        // The browser connects again when the connection is closed and we use a new token.
        try {
            $this->readChanges($this->connect());
        } catch (Throwable $exception) {
            Log::warning("The connection for the live preview has been closed: {$exception->getMessage()}");
        }
    }

    private function readChanges(Client $socket): void
    {
        $socket->text(json_encode(['type' => 'connection_init']));

        // PHP stops the script when the browser has closed the connection.
        while (true) {
            try {
                $message = json_decode($socket->receive()->getContent());
            } catch (ConnectionTimeoutException) {
                // Proxies close connections without traffic.
                $this->sendEvent("event: ping\ndata:");

                continue;
            }

            switch ($message->type ?? '') {
                case 'connection_ack':
                    $query = ['query' => 'subscription { contentChanges { id } }'];
                    $socket->text(json_encode(['id' => '1', 'type' => 'subscribe', 'payload' => $query]));
                    break;
                case 'ping':
                    $socket->text(json_encode(['type' => 'pong']));
                    break;
                case 'next':
                    $this->sendEvent('data: changed');
                    break;
                case 'complete':
                case 'error':
                    return;
            }
        }
    }

    private function sendEvent(string $event): void
    {
        echo "$event\n\n";

        if (ob_get_level() > 0) {
            ob_flush();
        }

        flush();
    }

    private function connect(): Client
    {
        $url = preg_replace('/^http/', 'ws', config('squidex.url')).'/api/content/'.config('squidex.app_name').'/graphql';

        return new Client($url)
            ->addHeader('Authorization', "Bearer {$this->getToken()}")
            ->addHeader('Sec-WebSocket-Protocol', 'graphql-transport-ws')
            ->addMiddleware(new PingResponder)
            ->setTimeout(self::PING_SECONDS);
    }

    /** The SDK has no support for subscriptions, therefore we need our own token. */
    private function getToken(): string
    {
        return Http::asForm()->throw()->post(config('squidex.url').'/identity-server/connect/token', [
            'grant_type' => 'client_credentials',
            'client_id' => config('squidex.client_id'),
            'client_secret' => config('squidex.client_secret'),
            'scope' => 'squidex-api',
        ])->json('access_token');
    }
}
