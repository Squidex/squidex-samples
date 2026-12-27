# Quiet Hours with ASP.NET Core Razor Pages

A hotel website with a journal, built with ASP.NET Core Razor Pages, Tailwind CSS and daisyUI. The [specification](../README.md) describes all pages and queries.

## 1. Create the app in Squidex

Create a new app and choose the template **Hotel Website**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-quiet-hours
```

## 2. Configure the website

Enter the values of your app in `Sample.QuietHours/appsettings.json`, or better, keep the secret out of the repository:

```
cd Sample.QuietHours
dotnet user-secrets init
dotnet user-secrets set Squidex:AppName "<APP>"
dotnet user-secrets set Squidex:ClientId "<APP>:website"
dotnet user-secrets set Squidex:ClientSecret "<SECRET>"
```

You find the secret of the client `website` under **Settings > Clients**. Environment variables work as well, for example `Squidex__AppName`. The website does not need the client `browser`, so turn off its anonymous access.

## 3. Start it

Requires the .NET 10 SDK.

```
dotnet run --project Sample.QuietHours
```

Open http://localhost:3000. Run `dotnet tool restore` once and `dotnet csharpier format .` after changes.

## Publish it

Before you publish the website:

* Set `Website:Url` to the public address. It is used for the sitemap, the feed and the metadata.
* Choose your own values for `Website:PreviewSecret` and `Website:RevalidateSecret`.
* Change the preview URLs in the schemas `hotels`, `pages` and `posts` and the editor URL of the field `photo` in the schema `photo-notes`.
* Pages are cached for 60 seconds. Enable the rule `Update website` with the address `https://your-website/api/revalidate` to see changes earlier.
* The cache and the keys for the preview cookie are stored per server. Configure a shared store for both if you use several servers.

With Docker:

```
docker build -t quiet-hours .
docker run -p 8080:8080 -e Squidex__AppName=<APP> -e Squidex__ClientId=<APP>:website -e Squidex__ClientSecret=<SECRET> quiet-hours
```

## Structure

* `Services/ContentService.cs` contains the REST queries, `Services/GraphQlService.cs` the GraphQL queries for pages and posts.
* `Endpoints.cs` contains the preview, the webhook, the feed and the sitemap.
* `Pages/Shared` contains one view for each section.
* `Texts` contains the texts of the user interface.

## Change the design

The colors for the light and the dark theme are at the top of `Sample.QuietHours/Styles/site.css`. The generated file `wwwroot/css/site.css` is part of the repository, so you only need Node.js to change the design. Generate it again when you change the styles or use new classes:

```
cd Sample.QuietHours
npm install
npm run build
```
