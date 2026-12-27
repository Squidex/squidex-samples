import os
import time

import pytest

from squidex import ApiException, BadRequestException, CreateAppDto, SquidexClient

CLIENT_SECRET = "xeLd6jFxqbXJrfmNLlO2j1apagGGGSyZJhFnIuHp4I0="
RETRY_DELAY_SECONDS = 0.1
TIMEOUT_SECONDS = 30.0


def create_client(client_secret: str = "") -> SquidexClient:
    return SquidexClient(
        app_name=os.getenv("CONFIG__APP__NAME") or "integration-tests",
        client_id=os.getenv("CONFIG__CLIENT__ID") or "root",
        client_secret=client_secret or os.getenv("CONFIG__CLIENT__SECRET") or CLIENT_SECRET,
        url=os.getenv("CONFIG__SERVER__URL") or "https://localhost:5001",
        timeout=TIMEOUT_SECONDS,
        verify_ssl=False,
    )


@pytest.fixture(scope="session")
def client() -> SquidexClient:
    client = create_client()
    wait_for_server(client)

    try:
        client.apps.post_app(CreateAppDto(name=client.app_name))
    except BadRequestException:
        # The app already exists, if the tests have been executed before.
        client.apps.get_app()

    return client


def wait_for_server(client: SquidexClient) -> None:
    expires = time.monotonic() + float(os.getenv("CONFIG__WAIT") or 0)

    while True:
        try:
            client.ping.get_ping()
            return
        except (ApiException, OSError) as error:
            if time.monotonic() > expires:
                raise RuntimeError(f"Cannot connect to {client.url}.") from error

        time.sleep(RETRY_DELAY_SECONDS)
