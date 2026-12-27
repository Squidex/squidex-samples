# Next.js blog with Squidex

- `src/lib/squidex.ts` creates the client, `src/lib/content.ts` contains all queries. Add new queries there and return plain objects.
- Call Squidex only from the server. Never import these files from a component with `'use client'` and never use `NEXT_PUBLIC_` for the settings.
- Field values are grouped by language: `data.title.iv` for fields that are not localized, `data.title.en` for localized fields.
- Use JSON queries (`q`) for user input: `{ filter: { path: 'data.slug.iv', op: 'eq', value } }`. Do not build filter strings.
- The API returns published content only.
- The scripts of the `posts` and `pages` schemas create the slug from the title. Do not set it.
- Render HTML from Squidex only with `RichText`, which sanitizes it.
- Changes in Squidex are visible after at most one minute (`revalidate` in `src/app/layout.tsx`).
- Run `npm run typecheck` and `npm run build` after changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
