# Knowledge Bucks

A life-simulation game that teaches children aged 10 to 12 how money works. It is a Next.js app, with Drizzle and Supabase ready for parent accounts.

## Run it

You need Node 22 (`nvm use` picks it up).

    npm install
    npm run dev            # opens at http://localhost:3000
    npm test               # money rules, thousands of random games, and every mini game level
    npm run test:browser   # builds, then plays at phone width and offline. Needs Chrome
    npm run balance        # how different money habits play out
    npm run garden         # what each crop, price and garden size earns
    npm run lint
    npm run build          # checks the content, then builds for production

The game needs no settings. The parent area does: copy `.env.example` to `.env`, fill it in, then run `npm run db:migrate`. Without those settings, `/parent` and `/sign-in` go back to the game.

The parent area is still the first version and will be replaced. See `ARCHITECTURE.md`.

## Put it on Vercel

Import the repository and deploy. Vercel detects Next.js, and no build settings are needed. Add the variables from `.env.example` only when you want the parent area on.

## Where things are

| Folder | What it does |
| --- | --- |
| `packages/sim` | The money rules. One function, `apply(state, command, content)`. No screen code. |
| `packages/content` | Furniture, goals, event cards, characters and skills. Change the game's words and prices here. |
| `packages/game` | The island, walk and god views, mini games and all the screens. Plain JavaScript and WebGL 2. |
| `arcade` | Debt Drag and Unit Price Slice, the mini games out in town. `arcade/index.html` is a page for testing them alone. |
| `app/(game)` | The page the game runs in, at `/play`. `/` goes there too. |
| `app/manifest.ts`, `public/sw.js` | What lets a phone install the game and open it offline. |
| `tests/browser` | The month 1 playthrough, the mini games, the offline test and more. |
| `app/(parents)` | Parent sign-in and portal, from the first version. |
| `app/api`, `lib` | API routes, Supabase sign-in and the Drizzle database code. |
| `drizzle`, `supabase` | Migrations and the lesson seed. |
| `scripts` | Content, balance and garden checks, and the lesson seed generator. |

## Good to know

- To install it: on iPhone, open the game in Safari, then Share and Add to Home Screen. On Android, open it in Chrome, then the menu and Install app.
- On iPhone, the installed game keeps its own save. A game started in Safari does not carry over.
- `npm run dev` never keeps an offline copy, so you always see your latest changes.
- Saves stay on the player's device. The game has no accounts, tracking or outside network calls.
- The games you play at work are in `packages/game/js/games.js`. Each one ends with a score from 0 to 100, and `RULES.jobs` in `packages/sim` decides what that score pays.
- The mini games in `arcade` pay nothing and use no shift. `packages/game/js/arcade.js` opens them, and the save keeps the best score and stars.
- After changing a price or event, run `npm test` and `npm run balance`. After changing a crop, run `npm run garden`.
- Testing with children: `docs/PLAYTEST.md`. The questions are in the notebook, and the answers stay on the device.
- Decisions and next steps: `docs/PLAN.md`. Mini game brief: `docs/MINI-GAMES.md`. Technical design and build order: `ARCHITECTURE.md`. API: `docs/api-contract.md`. Database: `docs/database-workflow.md`.
