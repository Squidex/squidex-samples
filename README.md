![Squidex Logo](https://raw.githubusercontent.com/Squidex/squidex/master/media/logo-wide.png "Squidex")

# Squidex Samples

This repository contains the SDKs, the command line tool, starters, custom editors and samples for Squidex CMS.

## How to make feature requests, get help or report bugs? 

Please join our community forum: https://support.squidex.io

## SDKs

| SDK | Version | Mirror |
| --- | --- | --- |
| [.NET](sdks/dotnet) | [![NuGet](https://img.shields.io/nuget/v/Squidex.ClientLibrary)](https://www.nuget.org/packages/Squidex.ClientLibrary) | [sdk-dotnet](https://github.com/Squidex/sdk-dotnet) |
| [TypeScript](sdks/typescript) | [![npm](https://img.shields.io/npm/v/@squidex/squidex)](https://www.npmjs.com/package/@squidex/squidex) | [sdk-node](https://github.com/Squidex/sdk-node) |
| [PHP](sdks/php) | [![Packagist](https://img.shields.io/packagist/v/squidex/squidex)](https://packagist.org/packages/squidex/squidex) | [sdk-php](https://github.com/Squidex/sdk-php) |
| [Java](sdks/java) | [![Maven Central](https://img.shields.io/maven-central/v/io.squidex/squidex)](https://central.sonatype.com/artifact/io.squidex/squidex) | [sdk-java](https://github.com/Squidex/sdk-java) |
| [Python](sdks/python) | [![PyPI](https://img.shields.io/pypi/v/squidex)](https://pypi.org/project/squidex/) | [sdk-python](https://github.com/Squidex/sdk-python) |

The SDKs are developed and released here. Read [how it works](sdks/README.md).

## Command Line Tool

* [Squidex CLI](cli)

## Starters

Complete websites that you can use as a starting point for your project.

<table>
    <tr>
        <td width="50%">
            <a href="starters/hotel"><img src="starters/hotel/screenshot.jpg" alt="Screenshot of the hotel starter" /></a>
        </td>
        <td valign="top">
            <h3><a href="starters/hotel">Hotel</a></h3>
            <p>Website for a hotel group with a journal.</p>
            <ul>
                <li>English and German content</li>
                <li>Pages built from components in any order</li>
                <li>Hotels with filters and references</li>
                <li>Journal with categories, search and paging</li>
                <li>Hotels inside of rich text</li>
                <li>Custom editor for photos with notes</li>
                <li>Booking form that creates content</li>
                <li>REST and GraphQL queries</li>
                <li>Responsive images</li>
            </ul>
            <p>With a server (Next.js, ASP.NET Core):</p>
            <ul>
                <li>Preview of drafts with live updates and edit links</li>
                <li>Cache that is updated with a webhook</li>
                <li>RSS feed, sitemap and metadata</li>
            </ul>
            <p><a href="starters/hotel/nextjs">Next.js</a> · <a href="starters/hotel/react">React</a> · <a href="starters/hotel/angular">Angular</a> · <a href="starters/hotel/vue">Vue</a> · <a href="starters/hotel/csharp-controller">ASP.NET Core MVC</a> · <a href="starters/hotel/csharp-pages">ASP.NET Core Razor Pages</a></p>
        </td>
    </tr>
    <tr>
        <td width="50%">
            <a href="starters/profile"><img src="starters/profile/screenshot.jpg" alt="Screenshot of the profile starter" /></a>
        </td>
        <td valign="top">
            <h3><a href="starters/profile">Profile</a></h3>
            <p>Personal profile on a single page. The simple starter to learn the basics.</p>
            <ul>
                <li>Projects in a slider</li>
                <li>Experience and education as timelines</li>
                <li>Skills and publications</li>
                <li>Legal terms in a dialog</li>
                <li>Animations with pure CSS</li>
            </ul>
            <p><a href="starters/profile/nextjs">Next.js</a> · <a href="starters/profile/react">React</a> · <a href="starters/profile/angular">Angular</a> · <a href="starters/profile/vue">Vue</a> · <a href="starters/profile/csharp-controller">ASP.NET Core MVC</a> · <a href="starters/profile/csharp-pages">ASP.NET Core Razor Pages</a></p>
        </td>
    </tr>
</table>

## Custom Editors

* [Editors](editors)

## Samples

* [Proxy](samples/node/proxy): Node.js proxy for Squidex
* [GraphQL codegen for C#](samples/node/codegen): Generates C# classes from the GraphQL schema

## Old Samples

These samples are not maintained anymore. Use the [starters](#starters) for new projects.

* .NET: [Blog](old/dotnet/Sample.Blog), [Browser client](old/dotnet/Sample.Jscript), [Localize integration](old/dotnet/Integration.Localize)
* Next.js: [Blog](old/nextjs/sample-blog)
* React: [Blog](old/react/sample-blog), [Hotels](old/react/sample-hotels), [Compose](old/react/sample-compose), [GraphQL codegen](old/react/sample-graphql-codegen)
* Angular: [Blog](old/angular/sample-blog), [Editor](old/angular/editor)
* Vue.js: [Blog](old/vue/sample-blog)
