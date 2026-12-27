import json
from collections.abc import Iterator
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

import pytest

from squidex import SquidexClient, UnauthorizedException

from .conftest import create_client

TOKEN_PATH = "/identity-server/connect/token"


class FakeServer(ThreadingHTTPServer):
    def __init__(self) -> None:
        super().__init__(("127.0.0.1", 0), FakeHandler)
        self.expires_in = 3600
        self.rejected: set[str] = set()
        self.requests: list[tuple[str, dict[str, str], bytes]] = []

    @property
    def tokens(self) -> int:
        return len([x for x in self.requests if x[0] == TOKEN_PATH])

    @property
    def calls(self) -> list[tuple[str, dict[str, str], bytes]]:
        return [x for x in self.requests if x[0] != TOKEN_PATH]


class FakeHandler(BaseHTTPRequestHandler):
    server: FakeServer

    def do_GET(self) -> None:
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        self.server.requests.append((self.path, dict(self.headers.items()), body))

        if self.path == TOKEN_PATH:
            token = f"token-{self.server.tokens}"
            self.respond(200, {"access_token": token, "expires_in": self.server.expires_in})
        elif self.headers["Authorization"].removeprefix("Bearer ") in self.server.rejected:
            self.respond(401, {"message": "Unauthorized", "statusCode": 401})
        else:
            self.respond(200, [])

    do_POST = do_GET

    def respond(self, status: int, result: object) -> None:
        content = json.dumps(result).encode()

        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def log_message(self, format: str, *args: object) -> None:
        pass


@pytest.fixture
def server() -> Iterator[FakeServer]:
    with FakeServer() as server:
        Thread(target=server.serve_forever, daemon=True).start()
        yield server
        server.shutdown()


@pytest.fixture
def fake_client(server: FakeServer) -> SquidexClient:
    return SquidexClient(
        app_name="my-app",
        client_id="id",
        client_secret="secret",
        url=f"http://127.0.0.1:{server.server_port}/",
        custom_headers={"X-Custom": "1"},
        timeout=10,
    )


def test_should_cache_token(server: FakeServer, fake_client: SquidexClient) -> None:
    with ThreadPoolExecutor(5) as executor:
        list(executor.map(lambda _: fake_client.languages.get_languages(), range(5)))

    assert server.tokens == 1
    assert len(server.calls) == 5


def test_should_renew_token_when_expired(server: FakeServer, fake_client: SquidexClient) -> None:
    server.expires_in = 0

    fake_client.languages.get_languages()
    fake_client.languages.get_languages()

    assert server.tokens == 2


def test_should_renew_token_and_repeat_upload_when_unauthorized(
    server: FakeServer, fake_client: SquidexClient
) -> None:
    server.rejected = {"token-1"}

    # The response of the fake server is not an asset.
    fake_client.assets.post_asset_without_preload_content(file=("a.txt", b"content"))

    assert server.tokens == 2
    assert [x[1]["Authorization"] for x in server.calls] == ["Bearer token-1", "Bearer token-2"]
    assert all(b"content" in x[2] for x in server.calls)
    assert all(x[1]["Content-Type"].startswith("multipart/form-data; boundary=") for x in server.calls)


def test_should_only_retry_once_when_unauthorized(server: FakeServer, fake_client: SquidexClient) -> None:
    server.rejected = {f"token-{i}" for i in range(10)}

    with pytest.raises(UnauthorizedException):
        fake_client.languages.get_languages()

    assert len(server.calls) == 2


def test_should_send_custom_headers_and_app_name(server: FakeServer, fake_client: SquidexClient) -> None:
    fake_client.assets.get_tags_without_preload_content()

    assert server.calls[0][0] == "/api/apps/my-app/assets/tags"
    assert all(x[1]["X-Custom"] == "1" for x in server.requests)


def test_should_fail_when_credentials_are_wrong(client: SquidexClient) -> None:
    with pytest.raises(UnauthorizedException, match="invalid_client"):
        create_client(client_secret="wrong").schemas.get_schemas()
