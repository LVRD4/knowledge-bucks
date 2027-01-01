<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Rules for the game

- Money changes only inside `packages/sim`, through `apply()`. Screens never add or subtract money.
- `packages/sim` has no screen code, dates, network calls or `Math.random`. Random numbers come from the seed in the save.
- Every money change calls `note()` right after it, with a reason a child can read. That is what fills the money log and the flying chips. Never edit a log line once it is written.
- Animations never decide anything. Run the command first, then play the scene, so skipping it or closing the game loses nothing. Every scene can be skipped with a tap and is off with reduced motion.
- Money is whole dollars. Share prices are kept in cents and traded at the rounded dollar.
- Investing must stay honest: made-up companies, random prices, real losses, no hints about what comes next. No betting, options or borrowing to invest.
- Borrowed money buys the cart and furniture only. It never pays bills, buys shares or becomes cash. Always show the full cost before a player borrows.
- Write a failing test before changing a rule. The random-play tests must keep passing.
- Words, prices and events go in `packages/content`, never in the screens.
- Never add a second currency, streak, timer that pressures players, ad, tracker or network call to the game without asking. The game at `/play` must keep working with no Supabase settings.
- A player must always be able to recover. Home and placed furniture are never taken away.
- Saves carry a version number. If the shape changes, raise it and teach `loadSave` to read the old one.
- Mini games never touch money. They report a score, and `finishShift` caps it. Every timed game needs the relaxed option, and a poor score still pays most of the wage.

## Rules for the server side

- Read settings through `getEnv()` and the database through `getDb()`, inside a function, never at the top of a file. A build must pass with no settings.
- `app/(game)` and `app/(parents)` have separate root layouts, so moving between them reloads the page. The game relies on that, because its code runs once per page load.
- `packages/game` never imports Next.js or React. `/play` never needs the server to draw it: no server actions, cookies or server data.
- `public/sw.js` keeps only `/play` and its built files. Never let it touch the parent pages, the API or anything about a player. After changing it, check that a new version still replaces the old one.
- Table changes go in `lib/db/schema.ts`, then `npm run db:generate`. Never edit a migration that has already run.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
