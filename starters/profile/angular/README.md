# Profile with Angular

A personal profile, built with Angular, TypeScript, Tailwind CSS and daisyUI. The [specification](../README.md) describes all sections.

## 1. Create the app in Squidex

Create a new app and choose the template **Profile**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-profile
```

## 2. Configure the website

Enter the name of your app in `src/environments/environment.ts`.

The website calls Squidex directly from the browser and therefore works without a client secret. The template contains the client `browser` with **anonymous access** and a role that can only read the content of this website. Never add a client secret to this project, because everybody could read it.

Everybody who knows the name of the app can use this client and can also read drafts, because Squidex has no separate permission for them. Do not store anything confidential in these schemas.

## 3. Start it

Requires Node.js 22.22.3, 24.15 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run lint` and `npm run format` after changes.

## Change the design

The colors, fonts and animations are in `src/styles.css`.
