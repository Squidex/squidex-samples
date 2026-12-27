# Quiet Hours with Python

A hotel website with a journal, built with Django, Tailwind CSS and daisyUI. The [specification](../README.md) describes all pages and queries.

## 1. Create the app in Squidex

Create a new app and choose the template **Hotel Website**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-quiet-hours
```

## 2. Configure the website

Copy `.env.example` to `.env` and enter the values of your app. You find the secret of the client `website` under **Settings > Clients**. Environment variables work as well. The website does not need the client `browser`, so turn off its anonymous access.

## 3. Start it

Requires Python 3.12 or newer.

```
python -m venv .venv
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python manage.py runserver 3000
```

On Windows, use `.venv\Scripts\` instead of `.venv/bin/`.

Open http://localhost:3000. Run `ruff check .` and `ruff format .` after changes. Set `DEBUG=true` to see details about errors.

## Publish it

Before you publish the website:

- Set `SITE_URL` to the public address. It is used for the sitemap, the feed and the metadata.
- Choose your own values for `PREVIEW_SECRET` and `REVALIDATE_SECRET`.
- Change the preview URLs in the schemas `hotels`, `pages` and `posts` and the editor URL of the field `photo` in the schema `photo-notes`.
- Pages are cached for 60 seconds. Enable the rule `Update website` with the address `https://your-website/api/revalidate` to see changes earlier.
- The cache is stored in the process. Configure a shared cache in `quiethours/settings.py` if you use several processes or servers.

With Docker, which uses gunicorn:

```
docker build -t quiet-hours .
docker run -p 3000:3000 --env-file .env quiet-hours
```

## Structure

- `website/content.py` contains the REST queries, `website/graphql.py` the GraphQL queries for pages and posts.
- `website/views.py` contains the pages, `website/endpoints.py` the webhook, the feed and the sitemap, `website/preview.py` and `website/changes.py` the preview.
- `templates/pages` contains one template for each page, `templates/sections` one for each section.
- `texts` contains the texts of the user interface.

## Change the design

The colors for the light and the dark theme are at the top of `styles/site.css`. The generated file `static/css/site.css` is part of the repository, so you only need Node.js to change the design. Generate it again when you change the styles or use new classes:

```
npm install
npm run build
```
