# Profile with Next.js

A personal profile, built with Next.js (App Router), TypeScript, Tailwind CSS and daisyUI. The [specification](../README.md) describes all sections.

## 1. Create the app in Squidex

Create a new app and choose the template **Profile**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-profile
```

## 2. Configure the website

Copy `.env.example` to `.env.local` and enter the values of your app. Use the client `website`, which is part of the template and can only read the content. You find it under **Settings > Clients**.

## 3. Start it

Requires Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` loads content from Squidex, so the settings must be available for the build as well.

Run `npm run lint` and `npm run format` after changes.

Changes in Squidex are visible after at most 60 seconds.

## Change the design

The colors, fonts and animations are in `src/app/globals.css`.
