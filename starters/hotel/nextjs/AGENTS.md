# Quiet Hours with Next.js

- `src/lib/content.ts` contains all types and the REST queries, `src/lib/graphql.ts` and `src/lib/destinations.ts` the GraphQL queries for pages, posts and destinations. The specification is in `../README.md`.
- Do not edit `src/gql`. Run `npm run codegen` after changes to GraphQL queries or schemas.
- Pass the schema names as `tags` to every request, because `/api/revalidate` clears the cache by schema.
- Render `squidex-token` for new content elements. The token is only available in the preview.
- Call Squidex only from the server. Never import `squidex.ts`, `content.ts` or `graphql.ts` from a component with `'use client'` and never use `NEXT_PUBLIC_` for the settings.
- Pass values to server actions with hidden fields, never with `bind`. Next.js hangs if such a form is sent without JavaScript.
- Never send `unpublished: false`. Squidex returns drafts for every value, so omit it outside of the preview.
- To add a section: create a component schema in Squidex, allow it in `pages.sections` or `posts.body`, add a fragment to `src/lib/graphql.ts`, map it in `src/lib/sections.ts`, add it to the type `Section` and to `SectionView` in `src/components/Sections.tsx`.
- Texts of the user interface are in `src/lib/i18n.ts`, always in English and German.
- Render HTML from Squidex only with `RichText`, which sanitizes it.
- Use daisyUI components and theme colors (`primary`, `base-200`, ...), not fixed colors.
- Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build` and the tests in `../_tests` after changes.
