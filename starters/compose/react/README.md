# Compose with React

A website with a page builder for editors, built with React, Vite, Puck, React Router, TypeScript, Tailwind CSS and daisyUI. The [overview](../README.md) describes how it works.

## 1. Create the app in Squidex

Create a new app and import the template with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-compose
```

## 2. Configure the website

Copy `.env.example` to `.env.local` and enter the name of your app.

The website calls Squidex directly from the browser and therefore works without a client secret. The template contains the client `browser` with **anonymous access** and a role that can only read hotels and pages. Never add a client secret to this project, because everybody could read it.

Everybody who knows the name of the app can use this client and can also read drafts, because Squidex has no separate permission for them. Do not store anything confidential in these schemas.

## 3. Start it

Requires Node.js 22.22 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run lint` and `npm run format` after changes.

## 4. Edit a page

Keep the website running, open a page in Squidex and click **Edit page**. Drag blocks into the page, click **Done** and save the content.

## Publish the website

`npm run build` creates static files in `dist`. Configure your server to return `index.html` for all unknown addresses. Then change the editor URL of the field `content` and the preview URL of the schema `pages` from `http://localhost:3000` to your address.

## Add a component

Add the component to `src/builder/config.tsx`. It is then available in the page builder and on the website. If it has a property `hotelId` or `photoId`, the ID is added to the references automatically.

## Structure

- `src/builder/config.tsx` defines the components and their fields, `src/builder/components.tsx` contains the markup.
- `src/builder/EditorPage.tsx` is the custom editor, `src/builder/squidex-field.ts` connects it to Squidex.
- `src/website` contains the pages of the website, which do not load the code of the page builder.
- `src/lib/content.ts` contains all types and queries.
- The colors and fonts are at the top of `src/styles.css`.
