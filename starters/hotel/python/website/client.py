from django.conf import settings
from squidex import SquidexClient

client = SquidexClient(
    app_name=settings.SQUIDEX_APP_NAME,
    client_id=settings.SQUIDEX_CLIENT_ID,
    client_secret=settings.SQUIDEX_CLIENT_SECRET,
    timeout=30,
    url=settings.SQUIDEX_URL,
)
