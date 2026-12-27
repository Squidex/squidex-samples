# Quiet Hours with Next.js

A hotel website with a journal, built with Next.js (App Router), TypeScript, Tailwind CSS and daisyUI. The [specification](../README.md) describes all pages and queries.

## 1. Create the app in Squidex

Create a new app and choose the template **Hotel Website**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-quiet-hours
```

## 2. Configure the website

Copy `.env.example` to `.env.local` and enter the values of your app. Use the client `website`, which is part of the template. It can read the content and create booking requests, but nothing else. The website does not need the client `browser`, so turn off its anonymous access.

## 3. Start it

Requires Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. `npm run build` loads content from Squidex, so the settings must be available for the build as well.

## Preview

Open a hotel, page or post in Squidex and click the preview button. The website then shows drafts until you leave the preview. The template contains the draft "What the snow does to sound" to try it.

Before you publish the website, choose your own values for `PREVIEW_SECRET` and `REVALIDATE_SECRET`, and change the preview URLs in the schemas `destinations`, `hotels`, `pages`, `posts` and `rooms`.

The website adds an edit button to all contents, if you move the mouse over them, and shows changes a few seconds after they have been saved in Squidex.

## Update the website after changes

By default, changes are visible after at most 60 seconds. To see them within about 15 seconds:

1. Open the rule `Update website` in Squidex.
2. Change the address to `https://your-website/api/revalidate` and the shared secret to the value of `REVALIDATE_SECRET`.
3. Enable the rule.

Squidex must be able to reach the website. Squidex Cloud cannot call `localhost`, and your own installation only does it if `localhost` is listed in the setting `SSRF__WHITELISTEDHOSTS__0`.

## Answer guests

Booking requests start with the status `New`. Change it to `Confirmed` or `Declined` to answer a request. The rule `Answer booking request` then sends an email in the language of the guest. It is disabled, because you have to enter your mail server and the sender first.

Reviews start as drafts. Publish a review to show it on the website. People who only work with guests can get the role `Reception`, which gives access to booking requests and reviews.

## Translations

Turn on "Translate to German" in a hotel or post and save it. A script in the schema translates all empty German texts, so that you can check them before you publish. This requires a translation service, see the [documentation](https://docs.squidex.io). Without one, the texts stay empty.

## Custom editor and dashboard

The section "Photo with notes" uses an own editor: `public/editor/photo-notes.html`. Hotels have a dashboard in the sidebar with open booking requests, new reviews and missing German texts: `public/editor/hotel-dashboard.html`.

Squidex loads both from `http://localhost:3000`, so the website must be running. When you publish the website, change the editor URL of the field `photo` in the schema `photo-notes` and the sidebar URL of the schema `hotels`.

## GraphQL

Pages, posts and destinations are loaded with GraphQL. The types in `src/gql` are generated from the queries in `src/lib` and the schemas of your app. Generate them again after you have changed one of them:

```
npm run codegen
```

## Change the design

The colors for the light and the dark theme are at the top of `src/app/globals.css`.
