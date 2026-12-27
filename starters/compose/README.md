# Compose

Landing pages that editors build with drag and drop inside of Squidex. The page builder is [Puck](https://puckeditor.com) and runs as a custom editor for a JSON field.

[![Page builder](screenshot.jpg)](react)

| Folder           | Content                       |
| ---------------- | ----------------------------- |
| [`react`](react) | React with Vite, Tailwind CSS |

The page builder is made for React, therefore there are no versions for other frameworks.

The content comes from the template [`sample-compose`](https://github.com/Squidex/templates/tree/main/sample-compose).

## How it works

1. The schema `pages` has the JSON field `content` with the editor URL `http://localhost:3000/editor`. Squidex shows this page of the website in the content form.
2. The page builder uses the same React components as the website. Editors select hotels and photos with the dialogs of Squidex.
3. The value of the field contains the layout and the IDs of all selected hotels and photos:

    ```json
    { "layout": { "content": [] }, "hotels": ["..."], "photos": ["..."] }
    ```

4. A script of the schema copies the IDs to the fields `hotels` and `photos` when the page is saved. Therefore Squidex knows what a page uses, and the website loads the page and all hotels with one GraphQL query. If a hotel changes, the pages show the new values.
