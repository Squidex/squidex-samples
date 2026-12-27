# Profile

A personal profile on a single page with projects, experience, skills, education and publications.

[![Profile](screenshot.jpg)](nextjs)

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

All versions use Tailwind CSS and daisyUI with the same classes, so that they look the same.

The content comes from the template [`sample-profile`](https://github.com/Squidex/templates/tree/main/sample-profile).

## Specification

The client secret must never reach the browser:

* **Versions with a server** (Next.js, ASP.NET Core, Go, Java, PHP and Python) send all requests from the server and use the client `website` with its secret.
* **React, Angular and Vue** send the requests from the browser and only need the address of Squidex and the name of the app. They use the client `browser` of the template, which has anonymous access and can only read the schemas of the website. Drafts of these schemas can be read as well, so do not store anything confidential in them.

| Section                | Schema         | Order            | Behavior                                                 |
| ---------------------- | -------------- | ---------------- | -------------------------------------------------------- |
| Header and footer      | `basics`       | -                | Links are hidden if empty, legal terms open in a dialog  |
| Projects I have built  | `projects`     | `year`, newest   | Slider with 3 projects, 2 on tablets and 1 on phones     |
| My Experience          | `experience`   | `from`, newest   | Shows 3 items and a button for the others                |
| My Skills              | `skills`       | `name`           |                                                          |
| My Education           | `education`    | `from`, newest   | Shows 1 item and a button for the others                 |
| Publications           | `publications` | -                | Hidden if empty                                          |

`to` is empty for the current position and shown as "Now". All queries use the option `flatten` (header `X-Flatten: 1`), which returns `name: "..."` instead of `name: { iv: "..." }`.

The animations only use CSS and are turned off if the user prefers reduced motion.
