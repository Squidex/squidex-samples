from pathlib import Path

from squidex import SquidexClient

LOGO = Path(__file__).parent / "assets" / "logo-wide.png"


def test_should_upload_and_fetch_asset(client: SquidexClient) -> None:
    created = client.assets.post_asset(file=str(LOGO))

    asset = client.assets.get_asset(created.id)
    assert asset.file_name == LOGO.name
    assert asset.file_size == LOGO.stat().st_size
    assert asset.mime_type == "image/png"


def test_should_upload_and_download_bytes(client: SquidexClient) -> None:
    created = client.assets.post_asset(file=("hello.txt", b"Hello Squidex"))
    assert created.file_name == "hello.txt"

    assert client.assets.get_asset_content_by_slug(created.id) == b"Hello Squidex"
