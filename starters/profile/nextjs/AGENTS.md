# Profile with Next.js

- `src/lib/content.ts` contains all types and queries. The specification is in `../README.md`.
- Call Squidex only from the server. Never import `squidex.ts` or `content.ts` from a component with `'use client'` and never use `NEXT_PUBLIC_` for the settings.
- Use daisyUI components and theme colors (`primary`, `neutral`, ...) for new elements.
- Animations are utilities in `src/app/globals.css` and only use CSS. Turn them off for `prefers-reduced-motion`.
- Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build` and the tests in `../_tests` after changes.
