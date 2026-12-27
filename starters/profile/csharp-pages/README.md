# Profile with ASP.NET Core Razor Pages

A personal profile, built with ASP.NET Core Razor Pages, Tailwind CSS and daisyUI. The [specification](../README.md) describes all sections.

## 1. Create the app in Squidex

Create a new app and choose the template **Profile**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-profile
```

## 2. Configure the website

Enter the values of your app in `Sample.Profile/appsettings.json`, or better, keep the secret out of the repository:

```
cd Sample.Profile
dotnet user-secrets init
dotnet user-secrets set Squidex:AppName "<APP>"
dotnet user-secrets set Squidex:ClientId "<APP>:website"
dotnet user-secrets set Squidex:ClientSecret "<SECRET>"
```

You find the secret of the client `website` under **Settings > Clients**. Environment variables work as well, for example `Squidex__AppName`.

## 3. Start it

Requires the .NET 10 SDK.

```
dotnet run --project Sample.Profile
```

Open http://localhost:3000. Run `dotnet tool restore` once and `dotnet csharpier format .` after changes.

## Run with Docker

```
docker build -t sample-profile .
docker run -p 8080:8080 -e Squidex__AppName=<APP> -e Squidex__ClientId=<APP>:website -e Squidex__ClientSecret=<SECRET> sample-profile
```

## Change the design

The colors, fonts and animations are in `Sample.Profile/Styles/site.css`. The generated file `wwwroot/css/site.css` is part of the repository, so you only need Node.js to change the design. Generate it again when you change the styles or use new classes:

```
cd Sample.Profile
npm install
npm run build
```
