import json
import logging
from collections.abc import Iterator
from urllib.parse import urlencode

import urllib3
from django.conf import settings
from django.http import HttpRequest, HttpResponse, StreamingHttpResponse
from websockets.sync.client import ClientConnection, connect
from websockets.typing import Subprotocol

from .preview import is_preview

logger = logging.getLogger(__name__)

PING_SECONDS = 25


def send_changes(request: HttpRequest) -> HttpResponse:
    """Forwards changes from Squidex to the browser, so that the client secret stays on the server."""
    if not is_preview(request):
        return HttpResponse("Only available in the preview.", status=401)

    return StreamingHttpResponse(get_events(), content_type="text/event-stream", headers={"Cache-Control": "no-store"})


def get_events() -> Iterator[str]:
    yield "event: connected\ndata:\n\n"

    # The browser connects again when the connection is closed and we use a new token.
    try:
        with open_socket() as socket:
            yield from read_events(socket)
    except Exception as ex:
        logger.warning("The connection for the live preview has been closed: %s", ex)


def read_events(socket: ClientConnection) -> Iterator[str]:
    """Returns an event for every content that has been changed in Squidex, also for drafts."""
    socket.send(json.dumps({"type": "connection_init"}))

    while True:
        try:
            message = json.loads(socket.recv(timeout=PING_SECONDS))
        except TimeoutError:
            # Proxies close connections without traffic, and this detects whether the browser is still there.
            yield "event: ping\ndata:\n\n"
            continue

        match message["type"]:
            case "connection_ack":
                query = {"query": "subscription { contentChanges { id } }"}
                socket.send(json.dumps({"id": "1", "type": "subscribe", "payload": query}))
            case "ping":
                socket.send(json.dumps({"type": "pong"}))
            case "next":
                yield "data: changed\n\n"
            case "complete" | "error":
                return


def open_socket() -> ClientConnection:
    url = settings.SQUIDEX_URL.replace("http", "ws", 1)

    return connect(
        f"{url}/api/content/{settings.SQUIDEX_APP_NAME}/graphql",
        additional_headers={"Authorization": f"Bearer {get_token()}"},
        subprotocols=[Subprotocol("graphql-transport-ws")],
    )


def get_token() -> str:
    """The SDK has no support for subscriptions, therefore we need our own token."""
    body = {
        "grant_type": "client_credentials",
        "client_id": settings.SQUIDEX_CLIENT_ID,
        "client_secret": settings.SQUIDEX_CLIENT_SECRET,
        "scope": "squidex-api",
    }

    response = urllib3.request(
        "POST",
        f"{settings.SQUIDEX_URL}/identity-server/connect/token",
        body=urlencode(body),
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )

    if response.status != 200:
        raise RuntimeError(f"Cannot get token, status {response.status}.")

    return response.json()["access_token"]
