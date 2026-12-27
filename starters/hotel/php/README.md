# Quiet Hours with PHP

A hotel website with a journal, built with Laravel, Tailwind CSS and daisyUI. The [specification](../README.md) describes all pages and queries.

## 1. Create the app in Squidex

Create a new app and choose the template **Hotel Website**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-quiet-hours
```

## 2. Configure the website

Copy `.env.example` to `.env` and enter the values of your app. You find the secret of the client `website` under **Settings > Clients**. Environment variables work as well. The website does not need the client `browser`, so turn off its anonymous access.

## 3. Start it

Requires PHP 8.4 or newer and Composer.

```
composer install
composer dev
```

Open http://localhost:3000. Run `vendor/bin/pint` after changes. Set `APP_DEBUG=true` to see details about errors.

## Publish it

Before you publish the website:

- Set `SITE_URL` to the public address. It is used for the sitemap, the feed and the metadata.
- Choose your own values for `PREVIEW_SECRET` and `REVALIDATE_SECRET`.
- Change the preview URLs in the schemas `destinations`, `hotels`, `pages`, `posts` and `rooms`, the editor URL of the field `photo` in the schema `photo-notes` and the sidebar URL of the schema `hotels`. The sidebar shows a dashboard with open booking requests, new reviews and missing German texts.
- Pages are cached for 60 seconds. Enable the rule `Update website` with the address `https://your-website/api/revalidate` to see changes earlier.
- The cache is stored in files. Set `CACHE_STORE` to a shared cache if you use several servers.
- The live preview keeps one PHP process busy for each editor. Configure enough processes or threads.

With Docker, which uses FrankenPHP:

```
docker build -t quiet-hours .
docker run -p 3000:3000 --env-file .env quiet-hours
```

## Answer guests

Booking requests start with the status `New`. Change it to `Confirmed` or `Declined` to answer a request. The rule `Answer booking request` then sends an email in the language of the guest. It is disabled, because you have to enter your mail server and the sender first.

Reviews start as drafts. Publish a review to show it on the website. People who only work with guests can get the role `Reception`, which gives access to booking requests and reviews.

## Translations

Turn on "Translate to German" in a hotel or post and save it. A script in the schema translates all empty German texts, so that you can check them before you publish. This requires a translation service, see the [documentation](https://docs.squidex.io). Without one, the texts stay empty.

## Structure

- `app/Content/ContentService.php` contains the REST queries, `app/Content/GraphQlService.php` the GraphQL queries for pages, posts and destinations.
- `app/Http/Controllers` contains the pages, the preview, the webhook, the feed and the sitemap.
- `resources/views/pages` contains one view for each page, `resources/views/sections` one for each section.
- `lang` contains the texts of the user interface.

## Change the design

The colors for the light and the dark theme are at the top of `styles/site.css`. The generated file `public/css/site.css` is part of the repository, so you only need Node.js to change the design. Generate it again when you change the styles or use new classes:

```
npm install
npm run build
```
