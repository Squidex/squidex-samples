### Install the SDK

The SDK is available on [npm](https://www.npmjs.com/package/@squidex/squidex). You can install it with:

```
npm install @squidex/squidex
```

### Create a client

```ts
import { SquidexClient } from "@squidex/squidex";

const client = new SquidexClient({
  appName: "<APP_NAME>",
  clientId: "<CLIENT_ID>",
  clientSecret: "<CLIENT_SECRET>",
  url: "<URL>",
});
```

The URL is optional if you are using Squidex Cloud.

Do not use the client secret in websites, because everybody can read it.
