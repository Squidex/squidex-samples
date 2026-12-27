### Install the SDK

The SDK is available on [PyPI](https://pypi.org/project/squidex/). You can install it with:

```
pip install squidex
```

### Create a client

```python
from squidex import SquidexClient

client = SquidexClient(
    app_name="<APP_NAME>",
    client_id="<CLIENT_ID>",
    client_secret="<CLIENT_SECRET>",
    url="<URL>",
)
```

The URL is optional if you are using Squidex Cloud.
