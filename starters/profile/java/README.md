# Profile with Java

A personal profile, built with Spring Boot, Thymeleaf, Tailwind CSS and daisyUI. The [specification](../README.md) describes all sections.

## 1. Create the app in Squidex

Create a new app and choose the template **Profile**, or import it with the [CLI](https://github.com/Squidex/squidex-samples/releases):

```
sq sync in https://github.com/Squidex/templates.git/?folder=sample-profile
```

## 2. Configure the website

Copy `.env.example` to `.env` and enter the values of your app. You find the secret of the client `website` under **Settings > Clients**. Environment variables work as well.

## 3. Start it

Requires Java 21 or newer. Maven is downloaded automatically.

```
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd` instead of `./mvnw`.

Open http://localhost:3000. Run `./mvnw spotless:apply` after changes to format the code. Templates and styles are part of the program, so start it again when you change them.

## Run with Docker

```
docker build -t sample-profile .
docker run -p 3000:3000 --env-file .env sample-profile
```

## Change the design

The colors, fonts and animations are in `styles/site.css`. The generated file `src/main/resources/static/css/site.css` is part of the repository, so you only need Node.js to change the design. Generate it again when you change the styles or use new classes:

```
npm install
npm run build
```
