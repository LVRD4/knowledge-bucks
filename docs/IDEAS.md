# Future features

Ideas worth building later, with enough detail to start from. Nothing here is built. The order of work is in `PLAN.md`.

All prices are drafts. They assume today's game: four shifts a month pay about $1,240, bills are $850, so a player who only works shifts has about $390 a month to spare. Check any real price with `npm run balance`.

## 1. Trips to other islands

**The fun:** you choose a place, watch the trip fund fill up, take the ferry, and explore somewhere new.

**What it teaches:** a trip has many costs, not one price. What you save decides how long you stay and what you can do there.

### Planning

The player opens the ferry board on the pier and builds the trip. The total changes as they choose.

| Part | Cheaper | Nicer |
| --- | --- | --- |
| Ferry, there and back | $160 | $160 |
| Sleeping, each night | Tent, $30 | Guesthouse, $70 |
| Food, each day | Cook your own, $20 | Eat out, $40 |
| Fun, each day | Beach and trails, free | Boat ride or museum, $40 |

| Trip | Cheaper | Nicer |
| --- | --- | --- |
| 3 days | $310 | $610 |
| 7 days | $510 | $1,210 |

So about $500 to $600 buys a week in a tent or three days in comfort. Neither is wrong, and that choice is the heart of the feature.

### Saving

- The trip becomes the player's goal and uses the goal jar they already have.
- The ferry board shows what the money buys so far: "You have $400. That is 4 days in a tent, or 1 day in the guesthouse." The picture of the trip fills in as they save.
- They can leave once the shortest trip is paid for, or wait and save for a better one.

### Going

- The player walks around the new island with a trip wallet: the money they brought. When it runs out, free things are still there to do. Nobody is stranded, because the ferry home is already paid.
- Each island has one mini game, new fish, someone to meet and a souvenir to place at home.
- One small surprise per trip, such as rain on the boat day or a lost hat. A player who kept some money back handles it easily.
- Free activities must be as fun as paid ones. The cheap trip is not the bad trip.
- Home bills still come due, and time away means fewer shifts that month. The board says so before they book.
- Money left over comes home. A postcard goes on the wall with what the trip cost and the best moment.

### Limits

- Trips are paid from savings only. No loan and no card.
- Start with one island. Add the next only if children choose to go twice.
- Made-up islands, not cartoon versions of real countries.
- Exchange rates would be a good lesson, but they need a second currency, which our rules do not allow without a decision.

## 2. Making the island yours

**The fun:** decorate outside, build things for the town, and open new land, in the spirit of The Sims and Animal Crossing, with our own look.

**What it teaches:** shared things cost shared money, and people say yes to someone they trust.

### Permission is earned

The player shares the island, so they cannot build anywhere on day one. What opens it up is what they have already done, not experience points. The plan says no XP, and the game already tracks better signs:

| Level | Opens | Needs |
| --- | --- | --- |
| Own yard | Paths, fences, flowers, lights beside your home | Nothing. Open from the start |
| Neighbor | Benches, trees and lamps on your street | One neighbor friendship |
| Town helper | Suggest a town project | Two friendships, trust score of 60, three skills learned |
| Island builder | Open new land | Three friendships, trust score of 70, two town projects finished |

### Town projects

- The player suggests a project, such as a bridge, playground or boat dock. Neighbors say what they like and what worries them, and the player can change the plan.
- The cost is split. Neighbors, the town's taxes and the player each put in a part, and a board shows who paid what.
- Each finished project brings something real: a new neighbor, a job, more market customers or a new place to walk.
- Some projects need upkeep every month. The player sees that cost before they start.

### New land

A bridge or a filled-in bay adds a new area with empty lots. New neighbors move in, and one lot can be the player's own (see below).

## 3. A bigger home, or one you build

**The fun:** design it yourself and watch it go up.

**What it teaches:** renting and owning both make sense, owning has costs after the purchase, and big things are built in steps.

### The choices

| Choice | How it works |
| --- | --- |
| Stay | Rent is $500. Someone else fixes the roof |
| Rent a bigger place | More room for furniture, higher rent every month |
| Build your own | Buy a lot, then pay for each stage: floor, walls, roof, rooms |
| Buy a finished home | Faster, costs more, needs a big down payment |

- **Build first, buy later.** Paying stage by stage needs no loan, so it fits today's rules. Each stage shows up on the lot, so saving feels like progress.
- Owning ends the rent and starts upkeep, home insurance and property tax. Show both monthly totals side by side.
- A home adds to what the player is worth, and its price can go down as well as up.
- The player keeps the old home until the new one is ready. A home is never taken away.

### Needs a decision first

- **A home loan.** Today borrowed money buys the cart and furniture only. A home loan would change that rule, and the plan puts owning a home at ages 12 and up.
- **Balance.** Ending $500 of rent more than doubles a player's spare money. Trips and town projects should exist first, so there is something worth spending it on.

## 4. Days and nights

**The fun:** the island feels alive. The sun moves, shadows stretch, windows light up at night, and each time of day has something of its own.

**What it teaches:** time is limited like money, payday and bill day are different days, and planning ahead beats rushing.

### How a day runs

Four parts, about a minute each, so a full day is about four minutes of walking around.

| Part | Looks like | Good for |
| --- | --- | --- |
| Morning | Low golden sun, long shadows | Watering the garden, checking the calendar |
| Daytime | Bright, as the island looks now | Work, bank, stores |
| Afternoon | Warm orange light | Market stand, visiting neighbors |
| Night | Deep blue, moon, glowing windows and lamps | Night fishing, decorating, planning tomorrow |

- **A month is four days, with one shift each day.** That matches today's four shifts, so pay, bills and prices can stay as they are. A real 30-day month would take two hours to play.
- Working a shift moves the day forward, the way a real job does.
- A small sun and moon dial shows the part of the day. A calendar shows payday, bill day, market day and harvest day.

### Keeping it kind

Our rules say no timers that pressure players, and the plan says nothing goes wrong while they are away. So:

- The clock moves only while the player is out on the island. It stops in every menu, store, mini game and money choice, and when the game is closed.
- Night waits. The day ends when the player goes to bed, not when a clock runs out.
- The month still ends only when the player chooses, after they see their bills.
- Nothing is lost for good by being slow. A closed shop opens in the morning.
- A setting stops the clock for players who want no time at all.
- Night stays bright enough to read and walk in, and is cozy, not scary.

### How to build it

1. **Looks only.** The sun, sky and shadows change, and no rule does. The sun's direction and the light colors are fixed in `packages/game/js/render.js` today, so they become settings that change with the time.
2. **Days.** The month gets four days, going to bed, and the calendar. The day and its part live in `packages/sim` and move only through `apply()`. The rules never read a real clock. The save version goes up.
3. **Things that depend on the time.** Night fish, a market day, neighbors with routines, shop hours.

Stop after the first step and see if children notice and like it. It is the cheapest part and gives most of the feeling.

### Needs a decision first

- **Trip length.** With four days in a month, a seven-day trip would skip almost two months of work and bills. Either shorten trips to one to three days, or let a trip use one or two shifts however long it feels.

## 5. Promotions

**The fun:** you get good at a job, your boss notices, and you are offered a bigger one with a new badge, new things to handle and more pay.

**What it teaches:** pay grows with skill and responsibility. And a raise only makes you richer if you decide where it goes.

### Earning one

- Each job keeps its own record. Being great at sorting does not make you a checkout lead.
- The boss looks at your last eight shifts in that job. Six good ones, scoring 70 or more, earn the offer. Bad days are allowed, so it is never a streak.
- The record is shown as what happened, such as "6 of your last 8 shifts went well". It is not a points bar.
- The offer is a choice. It shows the new pay and the harder work side by side, and the player can say yes, not yet or no. It stays open.

### The three levels

Pay is what reaches the player for each shift, after tax.

| Level | More each shift | More in a month of four shifts |
| --- | --- | --- |
| Starter | Today's pay | Today's pay |
| Skilled | $20 | $80 |
| Lead | $50 | $200 |

These look small, but bills stay at $850. A lead has about $590 a month to spare instead of $390, which is half as much again.

### Harder, not just faster

Each level adds something new to think about, the way a bigger job does. Speeding up the same task is the boring way to make it hard.

| Job | Starter | Skilled | Lead |
| --- | --- | --- | --- |
| Sorting | Match the label, spot torn boxes | Heavy and fragile boxes have their own rules | Two belts, and you choose which to clear first |
| Checkout | Count out the change | Coupons and sale prices | Returns, and spotting a mistake on a receipt |
| Delivery | One parcel at a time | Plan a route for three parcels | Some parcels are urgent or fragile, so the order matters |

### What to do with a raise

The first payday after a promotion asks one question: "You now make $80 more a month. Where should it go?" The player can send it to the goal jar, the safety jar or spending money. A few months later the game shows what that choice added up to. Many adults get a raise and end up with nothing extra, so this may be the best lesson in the feature.

### Keeping it kind

- Taking a promotion should never leave a player earning less, even while they learn the harder work. The draft pay does not promise that yet. See the decision below.
- Nobody is fired or moved down. A player who finds the new work too hard can step back and return whenever they like.
- Relaxed mode earns promotions the same way.
- Shifts in other jobs never hurt a record, so players can keep mixing jobs.

### How to build it

1. **Sorting only.** It already gives a score. Add the record, the offer and one harder level, and see if children want it.
2. **Checkout.** It gives a score too.
3. **Delivery.** Its pay is random today and it has no score, so it needs a way to do well or badly first. Planning a route could be that.

The record, the level and the pay live in `packages/sim`, and `finishShift` works out the wage. The mini game only gets told which level to play. The save version goes up. Run `npm run balance` before settling the pay.

### Needs a decision first

- **How wide the pay range is.** Good and bad shifts are up to $60 apart in sorting and $80 apart in checkout today. So with a $20 raise, a poor shift as Skilled pays less than a perfect one as Starter. Either the raises get bigger or that gap gets smaller at higher levels. A smaller gap is safer, because big raises make everything else in the game cheap.

## Suggested order

1. **Days and nights, looks only.** Small, changes no money rules, and makes everything after it look better.
2. **Days in the month.** Do this before trips, because trips are counted in days.
3. **Promotions, starting with sorting.** The job already gives a score, and a better job is a reason to play another month. It also makes a trip easier to save for.
4. **One trip to one island.** It uses the goal jar, gives players a reason to save after the room is finished, and is the easiest to test with children.
5. **The yard and your street.** Placing furniture already works indoors. The same idea moves outside.
6. **Town projects.** The first two permission levels are in place by then.
7. **Build your own home.** It needs outdoor building and somewhere for the money to go.
8. **New land, then more islands.**

**The big technical step:** the game has one island, and its shape is written into `packages/game/js/island.js`. Trips and new land both need islands described as data, so the game can load a different one. Do that once, at the start of the first trip.

## Before building the bigger ideas

This does not apply to the changing sky. That one is small.

- Watch five children play the current game. If they do not ask for another month, a second island will not fix it.
- Finish the first mini game. Every new island needs one.
