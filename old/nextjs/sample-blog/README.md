# Next.js Blog Sample

A small blog with Next.js (App Router), TypeScript and the [Squidex client library](https://www.npmjs.com/package/@squidex/squidex).

* All requests to Squidex run on the server. The client secret is never sent to the browser.
* Pages are cached and updated at most once per minute.

## 1. Create the app in Squidex

Create a new app in Squidex and choose the template **Starter Sample Blog**. It creates the schemas `posts` and `pages` with sample content.

You can also import the template into an existing app with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-blog
```

## 2. Configure the sample

Copy `.env.example` to `.env.local` and enter the values of your app. You find the client under **Settings > Clients**. The role `Reader` is enough.

| Variable                | Description                                                                  |
| ----------------------- | ---------------------------------------------------------------------------- |
| `SQUIDEX_URL`           | The URL to your installation, `https://cloud.squidex.io` for the cloud.      |
| `SQUIDEX_APP_NAME`      | The name of your app.                                                        |
| `SQUIDEX_CLIENT_ID`     | The client id, usually `<app>:default`.                                      |
| `SQUIDEX_CLIENT_SECRET` | The client secret. Never add the prefix `NEXT_PUBLIC_`, it would be public.  |

## 3. Start it

Requires Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000.

`npm run build` loads content from Squidex, so the variables must be available for the build as well.
