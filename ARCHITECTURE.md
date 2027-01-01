# Architecture: Next.js, Vercel, Supabase, then a phone app

Decided December 28, 2026. This replaces the "saves on the device only" setup, which was for the first prototype.

## The shape

```mermaid
flowchart LR
  subgraph Browser["Browser or phone app"]
    UI[Screens and mini games] -->|command| SIM1[Money rules: packages/sim]
    SIM1 -->|new state| UI
    SIM1 --> LOCAL[(Device save and unsent commands)]
  end
  subgraph Vercel["Next.js on Vercel"]
    API[Game API] --> SIM2[The same money rules]
    PARENT[Parent page]
  end
  subgraph Supabase
    AUTH[Parent sign-in]
    DB[(Postgres with row-level security)]
  end
  LOCAL -.->|when online| API
  SIM2 --> DB
  PARENT --> AUTH --> DB
```

## Decisions

| Decision | Reason |
| --- | --- |
| One Next.js app (App Router, TypeScript) on Vercel, at the top of the repository | One thing to deploy, with Vercel's default settings. The child's game and the parent page are separate route groups. |
| Drizzle owns the tables, access rules and migrations | One history of changes. Two migration folders would drift apart. |
| Start fresh on Supabase | Nothing in the old project needs to be kept. |
| The game runs entirely in the browser | It stays instant, works offline, and can be packed into a phone app. |
| Save on the device first, then online | A tap never waits for the network. |
| The server replays commands with `packages/sim` | It never trusts a balance sent by the browser. |
| Guests play without an account | No personal data is collected until a parent signs up. Guest progress stays on the device and can be moved into an account. |
| Only parents sign in | Children get a nickname under the parent's account. No child email or password. |
| Capacitor for iOS and Android | It reuses the same game. |

## Folders

| Path | Holds |
| --- | --- |
| `app/(game)/play` | A page that loads the game in the browser only |
| `app/(parents)` | Sign-in, consent, progress, family goals, export and delete |
| `app/api` | Game API |
| `packages/game` | Island, screens, games at work. No Next.js or React imports. |
| `arcade` | Mini games out in town. They end with a score and stars, and never touch money. |
| `packages/sim`, `packages/content` | Unchanged |
| `lib/db/schema.ts`, `drizzle/migrations` | Tables and access rules |
| `tests/browser` | The month 1 playthrough |
| `apps/mobile` | Capacitor project, added later |

`app/(game)/play/start-game.tsx` loads the game once per page load. The game and the parent page have separate root layouts, so moving between them reloads the page and nothing needs cleaning up. React screens can replace the sheets one at a time.

## Rules that keep the phone app easy

Next.js needs a static export for Capacitor, and a static export cannot run server features. So:

- `/play` must never need the server to render: no server actions, cookies or server data.
- All online calls go through one `sync` module, using a full API address from an environment variable.
- Saving goes through one `storage` interface: browser storage now, native storage later.
- Allow for the notch, the home bar, screen rotation, the back button and pausing in the background.
- Fonts and files are bundled, so the game opens offline.
- The mobile build exports only the game, not the parent page or the API.

## Opening offline

`public/sw.js` keeps one complete copy of the game: the `/play` page and the built files it loaded. With a connection, players always get the newest version, and its copy replaces the old one. Without one, or after four seconds of waiting, the kept copy opens. It covers `/play` only, never the parent page or the API, and holds nothing about the player.

## Saving online

1. Each accepted command goes into a queue on the device with a sequence number.
2. Every few seconds, at month end, and when the page is hidden, the game sends the queue with the save version it started from.
3. The server locks the save, skips commands it already has, replays the rest with `apply()`, and stores the new state, the commands and the money history in one transaction.
4. It answers with the new version. If the device and server disagree, the server's state wins.
5. If two devices played offline, keep the server's copy and ask the player before dropping the other one.

Every save also stores the `sim` and content version it was made with. Keep older versions working through `loadSave`, and replay a queue only with the version that created it. If that is not possible, accept the last online save and tell the player.

"Try this month again" and "New game" need to become commands too, because the server must replay them.

Mini-game scores come from the browser, so a player could fake one. The rules already cap what a score pays.

## Tables

| Table | Holds |
| --- | --- |
| `households` | One family |
| `guardians` | Parent sign-in, linked to a household |
| `children` | Nickname from a list, age band. No full name or birth date |
| `consents` | What the parent agreed to, when, how, and which notice |
| `game_saves` | Whole state as JSON, version number, rules version |
| `commands` | Save, sequence number, command. The pair is unique |
| `ledger_entries` | Every money change and its reason. Only added to, except when a family deletes its data |
| `skill_evidence` | Skill, situation, result, date |
| `family_goals` | Reward, linked skill, status |

Row-level security is on for every table. Parents read their own household only. No browser can write to saves, commands, the ledger or skill evidence: only the server can. Keep the Supabase secret key on the server and out of every `NEXT_PUBLIC_` variable.

Row-level security guards the public key. It does not guard our own server, because Drizzle connects as the database owner, who skips those rules. So every server query also filters by the parent's household, and tests cover both paths.

### From the old tables

The first version's tables are dropped, not converted, together with their API routes and screens.

| Old | New |
| --- | --- |
| `profiles` | `guardians` and `households` |
| `children` | `children`, with a nickname and age band only |
| `rewards`, `reward_requests` | `family_goals`, linked to a skill, with no price |
| `wallet_transactions` | `ledger_entries` |
| `assessment_*`, `curriculum_*` | None |

## Build order

1. **Next.js shell.** Move the game into `packages/game`, load it at `/play`, deploy a preview to Vercel. Done when the 30 tests pass and month 1 plays at phone width. *Done, and live on Vercel.*
2. **Browser test.** One automated run through month 1 at 390 px. Run it on every change. *Done: `npm run test:browser`, and on every pull request.*
3. **Installable web app.** Icon, full screen, opens offline. *Built: `app/manifest.ts` and `public/sw.js`. Still to try on real phones.*
4. **Phone and child testing**, as guests.
5. **Supabase, on test data.** Tables, access rules, sign-in, sync. Done when a test proves one family cannot read another's data, and sending a batch twice changes nothing.
6. **Parent page.** Consent, progress, one family goal, export, delete.
7. **Lawyer review, then real families.**
8. **Capacitor.** iOS and Android builds from the same game.

## Before real families use it

- COPPA: a parent's verified consent before collecting data from a child under 13. This includes online saves tied to a child.
- No third-party analytics or ads in the game.
- Vercel's free Hobby plan is for personal, non-commercial use. Plan on Pro once this is a business.
- Supabase's free projects pause after a week without activity. Use a paid project for real families, and turn on backups.
