# Profile

A personal profile on a single page with projects, experience, skills, education and publications.

[![Profile](screenshot.jpg)](nextjs)

| Folder                                   | Content                                                             |
| ---------------------------------------- | ------------------------------------------------------------------- |
| [`nextjs`](nextjs)                       | The reference implementation with Next.js, Tailwind CSS and daisyUI |
| [`csharp-controller`](csharp-controller) | ASP.NET Core MVC with Bootstrap                                     |
| [`tests`](tests)                         | Browser tests for the reference implementation                      |

The content comes from the template [`sample-profile`](https://github.com/Squidex/templates/tree/main/sample-profile).

## Specification

The settings are environment variables: `SQUIDEX_URL`, `SQUIDEX_APP_NAME`, `SQUIDEX_CLIENT_ID` and `SQUIDEX_CLIENT_SECRET`. The client secret must never reach the browser, so all requests to Squidex run on the server.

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
