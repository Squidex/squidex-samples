# Quiet Hours

A website for a small, fictional hotel group with a journal, in English and German. It shows how to use Squidex in a real project and can be built with any framework.

| Folder                                   | Content                                                             |
| ---------------------------------------- | ------------------------------------------------------------------- |
| [`nextjs`](nextjs)                       | The reference implementation with Next.js, Tailwind CSS and daisyUI |
| [`react`](react)                         | React with Vite                                                     |
| [`angular`](angular)                     | Angular                                                             |
| [`vue`](vue)                             | Vue with Vite                                                       |
| [`csharp-controller`](csharp-controller) | ASP.NET Core MVC                                                    |
| [`csharp-pages`](csharp-pages)           | ASP.NET Core Razor Pages                                            |
| [`go`](go)                               | Go with the standard library                                        |
| [`java`](java)                           | Java with Spring Boot and Thymeleaf                                 |
| [`php`](php)                             | PHP with Laravel and Blade                                          |
| [`python`](python)                       | Python with Django                                                  |
| [`_tests`](_tests)                       | Browser tests that every implementation must pass                   |

All versions have the same look and content. React, Angular and Vue run in the browser only, all others have a server:

|                                             | With a server              | React, Angular, Vue           |
| ------------------------------------------- | -------------------------- | ----------------------------- |
| Requests to Squidex                         | On the server              | In the browser                |
| Client of the template                      | `website` with its secret  | `browser`, anonymous access   |
| Pages, filters, languages, booking          | Yes                        | Yes                           |
| Preview, live updates, edit links           | Yes                        | No                            |
| Feed, sitemap, status 404, metadata         | Yes                        | No, only title and description |
| Cache with webhook                          | Yes                        | No                            |

The content comes from the template [`sample-quiet-hours`](https://github.com/Squidex/templates/tree/main/sample-quiet-hours).

## Add another framework

1. Create an app from the template.
2. Create a folder next to `nextjs`, for example `nuxt`.
3. Implement the specification below. Copy the classes from the reference implementation and the themes from `nextjs/src/app/globals.css`, so that all versions look the same.
4. Run the [tests](_tests) against it.

## Specification

### Settings

Versions with a server use `SQUIDEX_URL`, `SQUIDEX_APP_NAME`, `SQUIDEX_CLIENT_ID`, `SQUIDEX_CLIENT_SECRET`, `PREVIEW_SECRET`, `REVALIDATE_SECRET` and `SITE_URL`. The client secret must never reach the browser, so all their requests to Squidex run on the server.

Versions without a server only need the address of Squidex and the name of the app. They use the anonymous client `browser`, which can read all contents of the website and create `booking-requests` and `reviews`. Everybody can use this client and also read drafts, for example reviews that have not been checked yet, so turn off its anonymous access if you do not need it.

### Addresses

`{locale}` is `en` or `de`. Slugs are the same for both languages.

| Address                      | Content                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `/`                          | Redirects to the language of the browser, `en` by default. Same for other paths without language |
| `/{locale}`                  | The page with the slug `home`                                                                    |
| `/{locale}/{slug}`           | Other pages                                                                                      |
| `/{locale}/hotels`           | All hotels, filters: `amenity`, `maxPrice`                                                       |
| `/{locale}/hotels/{slug}`    | Hotel with rooms, valid offers, reviews, review form and booking form                            |
| `/{locale}/hotels/{slug}/rooms/{room}` | Room with booking form and the other rooms of the hotel, 404 for rooms of other hotels |
| `/{locale}/destinations`     | The tree of all destinations                                                                     |
| `/{locale}/destinations/{slug}` | Destination with its path, children, hotels and posts, including those of the lower levels   |
| `/{locale}/journal`          | Posts, newest first, 4 per page, filters: `category`, `search`, `page`                           |
| `/{locale}/journal/{slug}`   | Post with author and up to 2 other posts of the same category                                    |
| `/{locale}/journal/rss.xml`  | Feed with the latest 20 posts                                                                    |
| `/sitemap.xml`               | All addresses in both languages                                                                  |
| `/api/preview?secret=&path=` | Shows drafts and redirects to the path, status 401 if the secret is wrong                        |
| `/api/preview/exit?path=`    | Ends the preview                                                                                 |

Unknown slugs return the status 404. The preview redirects only to paths of the website.

### REST and GraphQL

Lists, hotels, rooms and the menu use the REST API. Pages, posts and destinations use GraphQL, because one query returns them with everything they reference and everything that references them. The queries are in [`nextjs/src/lib/graphql.ts`](nextjs/src/lib/graphql.ts) and [`nextjs/src/lib/destinations.ts`](nextjs/src/lib/destinations.ts) and can be copied. GraphQL uses the headers `X-Languages` and `X-Unpublished` as well. Double the single quotes of the slug in the filter: `data/slug/iv eq '...'`.

### REST queries

All queries use these options of the client library, or the headers of the API:

| Option              | Header             | Purpose                                              |
| ------------------- | ------------------ | ---------------------------------------------------- |
| `flatten: true`     | `X-Flatten: 1`     | Returns `title: "..."` instead of `title: { en: … }` |
| `languages: locale` | `X-Languages: de`  | Returns one language, with English as fallback       |
| `unpublished: true` | `X-Unpublished: 1` | Returns drafts, only in the preview                  |

Send `X-Unpublished` only in the preview. Squidex also returns drafts when the value is `false`.

| Content             | Query (`q`)                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| By slug             | `{ "filter": { "and": [{ "path": "data.slug.iv", "op": "eq", "value": "stillwater" }] }, "take": 1 }`                               |
| Menu                | `{ "filter": { "and": [{ "path": "data.showInMenu.iv", "op": "eq", "value": true }] } }`                                            |
| Hotels with filters | `{ "filter": { "and": [{ "path": "data.amenities.iv", "op": "eq", "value": "AMENITY_ID" }, { "path": "data.priceFrom.iv", "op": "le", "value": 200 }] } }` |
| Posts               | `{ "fullText": "fire", "sort": [{ "path": "data.published.iv", "order": "descending" }], "skip": 0, "take": 4 }`                    |
| Valid offers        | `{ "filter": { "and": [{ "path": "data.validFrom.iv", "op": "le", "value": "2026-12-27T00:00:00Z" }, { "or": [{ "path": "data.validTo.iv", "op": "empty" }, { "path": "data.validTo.iv", "op": "ge", "value": "2026-12-27T00:00:00Z" }] }] }, "sort": [{ "path": "data.discount.iv", "order": "descending" }] }` |
| Rooms, reviews      | `{ "filter": { "and": [{ "path": "data.hotel.iv", "op": "eq", "value": "HOTEL_ID" }] } }`, rooms by price, reviews by `created`, newest first |
| Hotels of a photo   | No query, use the parameter `ids=1,2`                                                                                               |

The parameter `amenity` contains the slug, so load the amenities first and filter by the ID. Add `data.hotels.iv` to the filter to get the offers of one hotel.

Images: `{SQUIDEX_URL}/api/assets/{app}/{id}?width=800&mode=Max&auto=true`. The website uses `srcset` with 400, 800 and 1600 pixels.

### Settings of the website

The schema `settings` is a singleton, so it always contains exactly one content. It has the `name` for the header and the title of all pages, the `logo`, and `footer`, `email`, `phone`, `address` and `links` for the footer.

### Sections

`sections` of pages and `body` of posts are lists of components. Use `schemaName` to choose the component and ignore unknown names.

| `schemaName`   | Fields                                           |
| -------------- | ------------------------------------------------ |
| `hero`         | `title`, `text`, `image`, `linkText`, `linkUrl`  |
| `text`         | `text` (HTML with hotels, see below)             |
| `quote`        | `text`, `source`                                 |
| `gallery`      | `images`, `caption`                              |
| `hotel-list`   | `title`, `hotels` (references)                   |
| `latest-posts` | `title`, `count`                                 |
| `offer-list`   | `title`, shows all valid offers                  |
| `photo-notes`  | `title`, `photo` (JSON, see below)               |

Links that start with `/` get the language as prefix.

#### Hotels inside of texts

Editors insert hotels with the content button of the text editor. Squidex stores them as links and returns the hotels in the GraphQL field `contents`. The link has one of these forms:

* `{SQUIDEX_URL}/api/content/{app}/hotels/{id}`, created by the editor.
* `content:{id}`, used in the template, because it works in every installation.

Sanitize the HTML and replace these links with links to the hotel pages. A hotel that is alone in a paragraph becomes a card. If the hotel is not published, keep only the text.

#### Photo with notes

The field `photo` is edited with a custom editor, the static file [`nextjs/public/editor/photo-notes.html`](nextjs/public/editor/photo-notes.html). The value looks like this:

```json
{ "image": "ASSET_ID", "notes": [{ "x": 72, "y": 40, "title": "...", "text": "...", "hotel": { "id": "HOTEL_ID", "title": "..." } }] }
```

The position is in percent. Squidex does not resolve references in JSON fields, so load the hotels by their IDs. Copy the file to your implementation, serve it under `/editor/photo-notes.html` and redirect `/editor/squidex.js` to `{SQUIDEX_URL}/scripts/editor-sdk.js`. Versions without a server load the script from Squidex Cloud, which works with every installation.

### Preview

Only for versions with a server.

`/api/preview?secret={PREVIEW_SECRET}&path=/en/hotels/stillwater` starts the preview, `/api/preview/exit?path=/en` ends it. Wrong secrets return the status 401. Only redirect to paths of the website. In the preview:

* **Edit links**: Add the attribute `squidex-token` with the `editToken` of the content to pages, posts, hotels and all cards, and load the script `{SQUIDEX_URL}/scripts/embed-sdk.js`. Never render the attribute outside of the preview.
* **Live updates**: `/api/preview/live` returns server-sent events and sends `data: changed` when a content is changed. The server listens to Squidex with the GraphQL subscription `subscription { contentChanges { id } }`, so that the client secret and the access token stay on the server. The page then loads its content again. This takes a few seconds, because Squidex does not send the events immediately. Return the status 401 outside of the preview.

The preview button of a room only knows the ID of the hotel, so redirect `/{locale}/hotels/{hotelId}/rooms/{room}` to the address with the slug.

### Booking form

The form creates a draft in the schema `booking-requests` with `name`, `email`, `hotel`, `arrival`, `departure`, `guests` and `message`. Validate the values, on the server if there is one: valid email address, arrival from today on, departure after the arrival, 1 to 8 guests. Keep the values when the validation fails. Ignore requests in which the hidden field `website` is filled.

Send the `language` of the page and, on the page of a room, the `room` as well. New requests have the status `New`. When the reception confirms or declines a request, the rule `Answer booking request` sends an email in this language.

### Reviews

The form creates a draft in the schema `reviews` with `name`, `hotel`, `rating` and `text`. The website shows a review after an editor has published it, and the average of all published reviews. Validate the values: name with up to 100 characters, 1 to 5 stars, text with 10 to 1000 characters without links. A script in the schema rejects links as well. Keep the values when the validation fails and ignore requests in which the hidden field `website` is filled.

### Dashboard

The static file [`nextjs/public/editor/hotel-dashboard.html`](nextjs/public/editor/hotel-dashboard.html) is the sidebar for hotels in Squidex. Copy it like the custom editor and serve it under `/editor/hotel-dashboard.html`.

### Caching

Only for versions with a server.

Pages are cached for at most 60 seconds. The preview is never cached.

The template contains the disabled rule `Update website`. When it is enabled, Squidex calls `/api/revalidate` after each change with the body `{ "schema": "posts" }` and the website removes all pages that use this schema from the cache. Squidex runs rules every 10 seconds by default, so changes are visible within about 15 seconds. The rule runs for all schemas, so return the status 200 for schemas that the website does not use, for example `booking-requests`.

The header `X-Signature` contains the Base64 encoded SHA-256 hash of the body followed by `REVALIDATE_SECRET`. Compare it before you do anything else and return the status 401 if it is wrong.

### Markup for the tests

* Hotel cards have the attribute `data-testid="hotel"`, post cards `data-testid="post"`, offers `data-testid="offer"`, reviews `data-testid="review"`, average ratings `data-testid="rating"`, photos with notes `data-testid="photo-notes"`.
* Tests with the tag `@server` are only for versions with a server.
* The names of the form fields are the names in this specification.
* The texts of the user interface are in `nextjs/src/lib/i18n.ts`.
