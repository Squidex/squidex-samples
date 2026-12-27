# Editor with Angular

An input that shows the number of characters, built with Angular and signals.

## 1. Start it

Requires Node.js 22.22.3, 24.15 or newer.

```
npm install
npm run dev
```

The editor runs at http://localhost:4200, but it only works inside of Squidex. Run `npm run lint` and `npm run format` after changes.

## 2. Use it in Squidex

Open the settings of a string field in your schema, go to the **Editing** tab and enter `http://localhost:4200` as **Editor Url**. Then create a content item.

## 3. Publish it

`npm run build` creates static files in `dist/editor/browser`. Upload them to any web server with HTTPS and change the editor URL. The files also work in a subfolder.

## Structure

- `src/app/squidex-field.ts` connects the editor to Squidex and provides the value and the disabled state as signals.
- `src/app/app.ts` is the editor. Change it to build your own.
- `src/styles.css` contains the colors for the light and the dark theme of Squidex.
- `src/index.html` loads the editor SDK.
