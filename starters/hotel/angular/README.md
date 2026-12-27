# Quiet Hours with Angular

A hotel website with a journal, built with Angular, TypeScript, Tailwind CSS and daisyUI. The [specification](../README.md) describes all pages and queries.

## 1. Create the app in Squidex

Create a new app and choose the template **Hotel Website**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-quiet-hours
```

## 2. Configure the website

Enter the name of your app in `src/environments/environment.ts`.

The website calls Squidex directly from the browser and therefore works without a client secret. The template contains the client `browser` with **anonymous access**. Its role can read authors, hotels, pages and posts and create booking requests, but not read them. Never add a client secret to this project, because everybody could read it.

Before you publish the website, consider two things:

- Everybody who knows the name of the app can also read drafts of these schemas, because Squidex has no separate permission for them. Do not store anything confidential there.
- Everybody can create booking requests. The values are only validated in the browser.

If this is a problem, use the version with [Next.js](../nextjs) or [ASP.NET Core](../csharp-pages) and turn off the anonymous access of the client.

## 3. Start it

Requires Node.js 22.22.3, 24.15 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run lint` and `npm run format` after changes.

`npm run build` creates static files in `dist/quiet-hours/browser`. Configure your server to return `index.html` for all unknown addresses.

## Differences to the versions with a server

The preview, the feed, the sitemap, the webhook and the status 404 need a server and are not part of this version. The preview buttons in Squidex therefore do not work. Changes are visible after the next reload.

## Custom editor

The section "Photo with notes" uses an own editor: `public/editor/photo-notes.html`. Squidex loads it from `http://localhost:3000`, so the website must be running. Change the editor URL of the field `photo` in the schema `photo-notes` when you publish the website.

## Structure

- `src/app/lib/content.ts` contains all types and the REST queries, `src/app/lib/graphql.ts` the GraphQL queries for pages and posts.
- `src/app/lib/richtext.ts` sanitizes HTML from Squidex and finds hotels inside of texts.
- `src/app/lib/i18n.ts` contains the texts of the user interface.
- `src/app/pages` contains the pages.
- The colors for the light and the dark theme are at the top of `src/styles.css`.
