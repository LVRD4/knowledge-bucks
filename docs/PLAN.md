# Where the project stands

Written December 28, 2026. Update this file when a decision changes. `ARCHITECTURE.md` has the technical design and the build order.

## Goal

A game children want to play without being told to, that parents trust, and that teaches money skills they can use. Inspired by the freedom of Roblox and the warmth of Animal Crossing, with its own characters and art.

## Decisions

| Decision | Reason |
| --- | --- |
| Ages 10 to 12 first | Four age groups would be four different games |
| One currency and no XP | Children should think about money, not scoring |
| The player ends each month | Nothing goes wrong while they are away |
| Walk view and god view | Walking makes earning feel real; the view from above is for planning |
| Real rewards from parents will link to a skill learned | Avoids exchange rates, inflation and paying children to learn |
| Next.js on Vercel, with Drizzle and Supabase kept from the first version | One app to deploy, and accounts are ready when the legal work is done |
| Saves stay on the device for now, then go online too | Online saves need the privacy review first. See `ARCHITECTURE.md` |
| Keep a parent portal, rebuilt around this game | Skills learned, family goals and questions to talk about, not points |
| Start fresh on Supabase | No accounts or data from the first version need to be kept |
| Rules kept apart from the screens | The 3D can change without touching the money |
| The first loan buys something that earns | Children see that borrowing can help, and what it costs. The card shows the other side |
| Trust score never blocks a player for good | Paying bills on time always raises it, even with no loan |
| Mini games come from a few engines with many levels | 50 separate games would be 50 weak games |
| No gambling, loot boxes, streaks, ads or paid advantages | Trust |
| Children should want to come back and be able to stop | We never measure success by minutes played. The checklist is in `docs/IDEAS.md`, section 7 |

## Built

- Three jobs (delivery, sorting, checkout), fishing with a fish book, four room goals, furniture placing
- Jars for bills, goal and safety; payment plan after a short month; 23 event cards
- Garden, market stand with regular customers, friendships with three neighbors
- Trust score and a loan for an electric cart (month 3), credit card for furniture (month 6)
- Bank (month 2), taxes (month 4), insurance, bonds and a fund (month 5), single companies (month 7)
- Runs as a Next.js app. The font is served from our own site, so the game makes no outside calls
- Can be put on a phone's home screen, opens full screen and plays offline. Buttons keep clear of the notch and home bar
- Browser tests at phone width: month 1, offline play, borrowing, the money log, and a full round of each mini game
- From the first version, waiting to be replaced: the parent portal, its API routes and its tables. They still use the old K-Bucks points and are not linked from the game
- Money that visibly moves: coins fly between the player and the jars, each kind of change has its own sound, and the end of the month plays one change at a time
- Short scenes for planting, picking, deliveries, fishing, talking and presents. They play after the rules have run, a tap skips them, and reduced motion turns them off
- Reaching a goal shows a picture of the player's own room with the new furniture in it
- Money log: every change, why it happened and which jar it touched, by month. The tests prove it adds up to the exact change in the player's money
- "How a month works" is a pretend month to play: work four shifts, pay the bills, see what is left. It can be skipped, and played again from the notebook
- The first pay is a pile of notes to drag or tap into three jars, while Mrs. Park says what each jar is for. A move can be taken back, and nothing is scored
- "Coming up" in the month report: up to three certain things ahead, such as a crop that will be ready. It never hints at prices or accidents
- Two mini games out in town from month 2: Debt Drag at the bank and Unit Price Slice at the market. Free to play, with stars and a best score. They pay nothing and use no shift
- Event cards show their answers in a mixed-up order, so always tapping the top button no longer looks like learning
- Questions for playtests, in the notebook: nine to eleven, three of them typed. Answers stay on the device, and a grown-up can copy or delete them. See `docs/PLAYTEST.md`
- A page for grown-ups, in the notebook: how each skill is going, what went wrong lately and a question to ask at home. It only reads the save and sends nothing. Settings are not built. See section 11 of `docs/IDEAS.md`
- Notebook with eleven money skills, "try this month again", saves on the device

## Not tested yet

- Any real phone: smoothness, joystick, belt speed, reeling, adding to the home screen
- A phone held sideways works, but the bars cover much of the town
- Any child. Before adding much more, watch five children aged 10 to 12 play. Go on if three ask for another month. How to run it is in `docs/PLAYTEST.md`.
- Months 2 and later in a browser. The automated playthrough covers month 1 only.

## Next

The build order in `ARCHITECTURE.md` comes first: phone and child testing, then Supabase and the parent portal. After that, or alongside it, new things to play:

1. Fix what phone testing finds.
2. Mini games, built separately from the brief in `docs/MINI-GAMES.md`. Three great ones first, tested with children, then more.
3. More town projects, each bringing a neighbor, job or story.
4. A smoothie shop job that can later become a business the player owns.
5. Money ideas you can see and touch instead of read. Then "Stop for today" and a question for home, a whole house with furniture you can use, Dez's phone game and bait you choose, choosing and switching jobs, promotions at work, days and nights, trips to other islands, building on the island, and building a home. The designs and the order are in `docs/IDEAS.md`.
6. Certificates of deposit and inflation. Then home loans and retirement, for ages 12 and up.

## Before accounts or a family pilot

- Children's privacy law (COPPA) applies once data is collected from children under 13. Get a children's privacy lawyer to review consent and the privacy notice first.
- Do not turn on the old parent portal for real families. Its Children page stores a child's name and age.
- The server must run the same `packages/sim` code. The browser sends commands, never balances.

## If the island moves to React Three Fiber

Replace `render.js`, `island.js` and the frame code in `main.js`, all in `packages/game/js`. Do it only for a clear need, such as animated characters or a much bigger world.
