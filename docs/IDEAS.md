# Future features

Ideas worth building later, with enough detail to start from. Nothing here is built unless it says so. The order of work is in `PLAN.md`.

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
- Shifts in other jobs never hurt a record, so players can keep mixing jobs. See section 9 for choosing a main job.

### How to build it

1. **Sorting only.** It already gives a score. Add the record, the offer and one harder level, and see if children want it.
2. **Checkout.** It gives a score too.
3. **Delivery.** Its pay is random today and it has no score, so it needs a way to do well or badly first. Planning a route could be that.

The record, the level and the pay live in `packages/sim`, and `finishShift` works out the wage. The mini game only gets told which level to play. The save version goes up. Run `npm run balance` before settling the pay.

### Needs a decision first

- **How wide the pay range is.** Good and bad shifts are up to $60 apart in sorting and $80 apart in checkout today. So with a $20 raise, a poor shift as Skilled pays less than a perfect one as Starter. Either the raises get bigger or that gap gets smaller at higher levels. A smaller gap is safer, because big raises make everything else in the game cheap.

## 6. Money ideas you can see and touch

**The problem:** the game explains money with paragraphs. "How a month works" is almost 50 words on one screen, and the trust score and town bond are nearly 40 each. A child who does not know the words "interest" or "smallest payment" gets no help, taps the red button and learns nothing.

**The fun:** you move the money yourself, guess what will happen, and watch it happen.

**What it teaches:** the same ideas as today, in a way a child can explain back to someone else.

### The pattern for every new idea

1. **See it.** A picture or a short scene, with one sentence.
2. **Try it.** The player moves something and the picture answers.
3. **Use it.** The real choice, with real game money, right after.
4. **Meet it again.** A month or two later it comes back in a new story.

### Ways to do it

| Idea | How it works |
| --- | --- |
| Neighbors explain, not pages | The person at the counter talks in short speech bubbles, one idea each, with a picture. Tap for the next one |
| Money you can move | Drag coins into jars. Bills are blocks that fill up as you cover them |
| Guess first | "Which bank leaves you with more?" Pick one, then watch both months play out. A wrong guess costs nothing |
| What-if sliders | Drag how much you pay each month, and watch the extra cost grow or shrink |
| Tap a word | Money words have a dotted line under them. A tap shows a picture, one plain sentence and an example with your own money |
| Word book | Words you have met are kept in the notebook as picture cards |
| Teach Dez | Dez gets something wrong and asks you for help. Explaining an idea is a good way to remember it |
| Read it to me | A speaker button reads the words aloud, for children who find reading hard |

### What it could look like

| Money idea | Today | Instead |
| --- | --- | --- |
| Jars | A paragraph after the first pay | Your pay lands as a pile of coins. You drag it into bills, goal and safety, and see what each one is for as it fills |
| Tax | A pay stub in a sentence: $365, $55, $310 | The $365 is a stack. The town takes $55 off the top, and those coins roll to the playground they pay for |
| Choosing a bank | Two rows of rates and fees | Put your $300 in each one and press play. Harbor Bank gives you $3. Flash Bank gives $6 and takes a $10 fee |
| Card bill | "This takes _ months and costs _ extra" | Drag the payment. Small payments make a long line of months with a growing pile of extra coins. Paying it all makes the pile vanish |
| Trust score | Two sentences about up and down | A bridge between you and the bank. Each bill paid on time adds a plank |
| Profit | A list of costs | Sales coins pour in, then seeds and the booth each take their share. What is left is yours |
| Spreading out investments | A sentence about one company and the fund | One basket or many. Shake them for a few made-up months and see how far each one swings |

### Rules for the words

- One idea and at most 15 words in each bubble. Two bubbles, then something to do.
- Say the plain words first and the money word second: "The bank pays you for keeping money there. That is called interest."
- Use the player's own numbers, not made-up examples.
- A "Tell me more" button holds the rest, so nothing true is lost.

### Limits

- The full cost of borrowing always shows before the player agrees. It can become a picture, but it can't hide behind "Tell me more".
- No scores, coins or prizes for right answers, and no failing. A wrong guess leads to seeing why.
- Explanations can be skipped and played again from the notebook.
- Investment examples stay random and can lose. They never hint at what a real price will do.
- Every drag also works with taps and a keyboard. Pictures have words for screen readers, and nothing depends on color alone.
- Reading aloud must work with no internet and send nothing out. Some browsers use online voices, so check this first, or record the lines.

### How to build it

1. **The first month.** Speech bubbles, dragging the first pay into jars, and tapping a word. *Built: the first pay, and "How a month works" as a pretend month. Still to do: tapping a word.* Every player sees this part, so it matters most.
2. **The bank and the card.** Guess first, and the payment slider. These are the hardest ideas in the game today.
3. **Remembering.** The word book and Teach Dez.
4. **Tax, profit and investing.** The same pieces, used again.

The words and pictures for each idea live in `packages/content`. The examples ask `packages/sim` for their numbers, so a picture can never disagree with the real rules.

### How to know it works

Let five children play the first month, then ask "What is the safety jar for?" and "Why did your pay get smaller?" Ask again a week later. If they can say it in their own words, it works. Do this with today's version first, so there is something to compare with.

## 7. Reasons to come back

**The goal:** a child who can't wait to play again, and who can also stop. We never aim for a child who can't put it down.

**Why not copy the big games:** a Bloomberg investigation (August 28, 2026) describes how top mobile games use random rewards, timers, near misses and running out of coins to sell the next few minutes of play. We have nothing to sell, so we would take on the harm and gain nothing. The game also teaches children to spot these tricks, so it cannot use them.

### What we keep and what we refuse

| Their tool | What we refuse | What we do instead |
| --- | --- | --- |
| Random rewards | Paying or grinding for a mystery prize | Surprises are free, and the player's choices change the odds |
| Core loop | A loop that stops when you run out and sells you more | Work, plan, save, build. Each round asks for a new decision |
| Attachment to what you build | "Come back in eight hours or lose it" | Your room, garden and island wait for you, however long you are away |
| Live events and deadlines | Offers that end, items that disappear | New stories open by month in the game and stay open |
| Flow | Hiding the places to stop | Deep focus inside a short round, then a clear end to the month |
| Predicting who will quit | Tracking children, or gifts to pull them back | We watch children play and ask them |

### Where players run out of reasons today

- In 1,000 simulated games for each of three saving habits, the typical player finishes all four rooms between months 5 and 11. The last new feature opens in month 7.
- Sorting is always 14 parcels at the same difficulty.
- Debt Drag and Unit Price Slice have one level each.

### What to build

1. **Coming up. Built.** The month report ends with up to three true things about next month, such as "Your strawberries will be ready", "$90 to go for your beanbag" and "The bank starts making loans". No countdowns, and nothing is lost by waiting. The message about taking a break stays.
2. **Mini games on the island. The first two are built,** with stars and personal bests. More levels come next. Section 10 says where they go. Replays use no shift and pay nothing, so nobody grinds them for money.
3. **Fishing you can plan.** See below.
4. **Neighbors with ongoing stories.** They remember what you did, such as whether you lent Dez money. They are glad to see you and never say they missed you or needed you.

5. **Stop for today.** A button that ends a visit at any point in the month. It shows what is waiting, and the game greets the player with the same thing next time. "Coming up" shows only at the end of a month today, so a child who stops halfway leaves with nothing to look forward to. No guilt, and no mention of how long they were away.
6. **A question for home.** The month report ends with the "Talk about it at home" question, which is hard to find in the notebook now. A family talk is our reason to open the game, in place of notifications.

### Three questions every learning app should answer

They come from [an article on educational apps](https://www.anything.com/blog/how-to-develop-an-educational-app). It is marketing for an app builder and mostly about classrooms, but the questions are good. Checked in the game on December 30, 2026:

| Question | Our answer today | How good |
| --- | --- | --- |
| What makes a child open it? | Remembering it, or seeing the icon. Nothing outside the game prompts them | Weak. Step 6 helps |
| What can they do in 30 seconds? | A returning player can play within a second, and the hint bar names one useful job. A new player reaches the first pay in about 12 seconds with instant taps, so longer for a child | Strong |
| What brings them back? | "Coming up" and the room goal, but only at the end of a month | Partly. Step 5 helps |

The article's own example is a daily notification and a streak. We use neither.

### Make sure the learning is real

A child must not be able to look like they learned without thinking. Before the answers were mixed up, they could:

- On all 15 cards that have a right answer, it was the top button.
- In 400 simulated years of play, someone who never reads and always taps the top button got every card right. "Judging a deal" was marked Learned for 86% of them.
- Nothing brings an idea back on purpose once it is learned.

What to do:

1. **Mix up the answer buttons. Built.** The order comes from the seed in the save, so it stays the same after a reload. Measured the same way, always tapping the top button now gets about half the cards right, and "Judging a deal" is marked Learned for 19%.
2. **Bring ideas back with new numbers.** A month or two later, the same idea returns in a new story, so the player has to work it out again.
3. **Then check "Learned" again.** Someone who taps without reading should almost never reach it.

### Two random rewards to fix

**Fishing.** Every cast is a random prize, with a rare fish worth $100. It is limited to three casts and nothing is for sale, but finishing the book is mostly luck. Let the player choose the bait, and show what each one catches.

| Bait | Catches | Average for each fish hooked |
| --- | --- | --- |
| Worm | Perch 60%, catfish 35%, boot 5% | $20.00 |
| Fly | Trout 50%, sunfish 45%, boot 5% | $19.50 |
| Corn | Carp 50%, perch 39%, golden koi 6%, boot 5% | $19.90 |

Today's average is about $19, so pay barely moves. A koi always bites by the 12th fish hooked with corn. In a quick simulation of a player who hooks 70% of casts, the typical fish book takes 8 months instead of 14, and the unluckiest tenth take 11 or more instead of 37 or more. These are drafts.

**Delivery pay.** It is $290, $310 or $330 by pure luck, and it is the first job every child does. Tie it to something the player does, such as the route they plan. This is already the third step of promotions.

### Check every new feature

If any answer is yes, redesign it.

- Does a real clock or calendar matter?
- Does the player lose something by staying away?
- Can they run out of tries and get more by paying, waiting in real time or watching something?
- Is a prize random, with the odds hidden or no way to influence them?
- Does a character make them feel guilty for leaving?
- Would we be uncomfortable explaining to a parent why it works?

### How to know it works

Watch five children, with no tracking in the game. Three things must be true:

- At least three ask for another month.
- They can stop at the end of a month without getting upset.
- They can say what they are looking forward to, and it is a plan of their own, not a prize.

More minutes played is not a goal.

## 8. Dez's phone game

**The fun:** Dez is hooked on a silly phone game called Gem Rat. You look inside it and find out how it works on him.

**What it teaches:** how games get people to spend, and what a "small" purchase really costs. Children meet these tricks in other games, so this may be one of the most useful lessons we have.

### How it plays

1. **See it.** Dez shows you his phone: "One more chest and I'll get the dragon rat!"
2. **Find the tricks.** Tap the screen to find four: a timer, prices in gems, a chest that hides its odds, and "So close!" Each one explains itself in a sentence.
3. **Do the math.** A chest costs $5, and 1 in 20 has the dragon. The player sees 100 chests laid open, with 5 dragons. On average it takes 20 chests, or $100. About 1 in 3 people who open 20 still don't have it.
4. **Help Dez.** Decide together what he does next: stop, set a limit, or keep going. A month later you see how it went.

### Limits

- The player never opens a chest, and never spends their own money on one. All the chests are shown open at once, so there is no thrill of the reveal.
- Gems are only a picture on Dez's phone. They are not a second currency.
- Dez is not silly or bad for falling for it. The tricks are built to work on everyone, grown-ups too.
- Made-up game, name and art. No real games are named or copied.

### How to build it

Start with one event card that asks what the dragon really costs. It needs only words in `packages/content` and counts toward "Judging a deal". Build the phone screen if children talk about the card.

## 9. Choose your job

**The fun:** you pick where you work, fill in a silly little application, try the job out and get your name tag. Later you can switch.

**What it teaches:** jobs differ in more than pay. You apply for work, you tell your boss before you leave, and starting over somewhere new has a cost and a chance.

### At the start of the game

After picking a character and a goal, the player sees a Help Wanted board with one card for each job. Delivery and sorting are hiring now. Checkout says "Hiring next month".

| Job | What you do | Pay for a shift today | What decides it |
| --- | --- | --- | --- |
| Delivery | Walk the town with parcels | $290 to $330 | Luck of the day, until routes are built |
| Sorting | Match labels, spot torn boxes | $270 to $330 | How well you sort |
| Checkout | Count out change | $260 to $340 | How well you count |

No job is the best one. One is steadier, and the others pay more if you get good at them.

### Applying

It takes about a minute, and every step is something to do.

1. **Make your application.** Pick two stickers that describe you, such as "careful", "quick", "friendly" or "good with numbers". There are no wrong ones.
2. **Try it out.** Do a tiny piece of the real job, such as four parcels or one customer.
3. **Meet the boss.** They say something about your stickers and how the tryout went, then hand you a name tag with your character on it.

The first job always says yes. Nobody can be left without work.

### Switching

- The board stays up at the depot, so the player can look at any time.
- Switching takes two taps: tell your boss, then apply for the new job. You finish this month where you are and start the new job next month. That is called giving notice.
- The game shows both jobs side by side first: pay, level and what the work is like.
- Your record in the old job is kept, so you can go back to the level you had. The old boss is happy for you.
- There is no penalty and no limit, except one switch a month.

### Better jobs later

New jobs, such as the smoothie shop, look at what you have really done: shifts that went well, or skills learned. If you are not ready, the boss says exactly what is missing, such as "Come back after three good checkout shifts", and you can try again next month. It is never luck, and never a flat no.

### How to build it

1. **The board and the choice.** Pick a job at the start, and switch between months. The depot and the store show your job first. See if children care which one they have.
2. **The application.** Stickers, tryout and name tag. The tryout is the job's own mini game with fewer rounds.
3. **Promotions** (section 5) use the same record. Then jobs that ask for experience.

The job, the notice and the record live in `packages/sim`, and the save version goes up. Older saves start with the job they worked last, or delivery. Jobs, stickers and what bosses say go in `packages/content`. Tryouts pay nothing. Run `npm run balance` after the change.

### Decided on December 30, 2026

- **You can still work shifts in other jobs.** Your job is your main job, with the name tag, the record and promotions. You can help out somewhere else for a shift, at the usual starter pay.
- **Checkout still opens in month 2.** It is on the board from the start with "Hiring next month", so there is something to look forward to.
- **The application waits until the first walk into work.** Choosing a job goes right after the goal, so the start of the game stays short.

## 10. A home you can live in

**The problem:** furniture is what players save for, and it does nothing. You can't sit on the beanbag, read a book or turn on the gaming desk. The only button inside is "Decorate". The house does not look finished either: the walls are waist-high, there is no roof, and the sky shows right behind the bookshelf.

**The fun:** you come home to a real house, flop on the beanbag you saved up for, feed the fish you caught and play a game.

**What it teaches:** a thing is worth what you get out of it. A $90 beanbag you use every day can be a better buy than something bigger you never touch. And waiting for something feels good when it is worth having at the end.

### A whole house

The walls are low today so the camera can see in. A dollhouse solves that: the house is complete from outside, and opens up when you go in.

| Where you are | What you see |
| --- | --- |
| Outside | Full walls, a roof, a front door, windows and a chimney |
| Inside, walking | The roof and front wall are gone. The back and side walls are full height, with windows and somewhere to hang pictures |
| Decorating, or god view close to home | The roof lifts off, so you see the whole room |

- The room keeps its size of 10 by 8, so nobody's furniture moves.
- Later the player can choose the wall color, floor, front door and roof.
- A bigger home (section 3) is built from the same walls, roof and door.

### Everything does something

Walk up to a thing and the main button says what you can do, such as "Sit" or "Play". "Decorate" moves to a smaller button beside it.

| Item | What you do |
| --- | --- |
| Beanbag, sofa, Mrs. Park's bench | Sit down and look around. Tap to get up |
| Gaming desk | Play the mini games you have found |
| Bookshelf | Read. It holds the word book from section 6, and short funny stories |
| Plant | Water it, and it perks up. It never dies |
| Fish tank | Watch the fish from your fish book swim. Feed them |
| Keyboard | Play notes, with a song to copy if you want one |
| Speaker | Choose the music for your room |
| Lamp | Turn it on and off. Best at night, once there are nights |
| Bed | Lie down. This is a good place for "Stop for today", and later for ending the day |
| Round table | A neighbor who is your friend comes over for a snack and a chat |
| Dez's hat stand | Try on a hat |
| Rug | Do a silly dance |

### Limits

- Using things is free, uses no shift and earns nothing. If sitting paid money, children would do it for the money.
- No hunger, tiredness or mood bars. Nothing gets worse if you ignore it or stay away.
- Every item gets its action, including the cheap ones. The $40 plant should make you smile too.
- Reading is never homework: no quiz and no reward. The stories have to be good enough to read for fun.

### Where the mini games live

Not one place but three, each with its own job.

1. **Out in town, where you find them.** Each game sits where its money idea belongs, and both finished games already name their place: Debt Drag at the bank, and Unit Price Slice at the market. The game opens in the same month as the idea it goes with. Playing it there is free for everyone.
2. **On your gaming desk, where you replay them.** Any game you have played once shows up on the desk at home, with your stars and best score. The desk costs $380, so this makes it feel worth saving for.
3. **In an arcade, later.** The town builds it together as a town project (section 2), once there are at least five games to fill it. Neighbors play too and have scores to beat.

**Why not only the gaming desk:** a child who saves for the music studio would never see a mini game. The games teach, so nobody should have to buy furniture first.

**Why not only an arcade:** with two games it would be an almost empty building, and the games would lose their link to the bank and the market.

Rules for the games, wherever they are played:

- Free to play, as often as you like. No tokens, tickets or energy.
- Replays use no shift and pay nothing, as section 7 says.
- Coins and dollars inside a mini game are not the player's money. The card and the start screen say so.
- Nothing is locked behind a score. A month or a visit opens a game, so a child who finds one hard can still try the next.

### How to build it

1. **Two games in town. Built.** A card with a "Play" button sits in the bank and market screens. The island stands still while a game is open, and the save keeps the best score and stars.
2. **The whole house.** Draw full walls, a roof and a door in `packages/game/js/island.js`. The roof and front wall must be separate from the rest of the town, which is drawn once and never changes, so they can be hidden when you are inside. Check that the camera never gets stuck behind a wall at 390 px wide.
3. **Sit, play and feed.** The beanbag and sofa, the gaming desk with its list of games, and the fish tank. These three show whether children care.
4. **The rest of the furniture,** a few at a time. The bookshelf waits for the word book.
5. **The arcade,** when there are enough games.

None of this changes money, so `packages/sim` stays as it is. The words for each action and the stories go in `packages/content`.

### How to know it works

Watch what children do in the month after they reach their first goal. If they go home and use what they bought without being told, it works. If they buy it, look once and leave, make the furniture they have more fun before adding more.

### Decided on December 30, 2026

- **Debt Drag opens in month 2,** with the bank. Children see what debt does before they can borrow in month 3.

### Needs a decision first

- **Resting on "Stop for today".** If the bed ends the visit now and ends the day later (section 4), one button would mean two things. Pick one meaning before building it.

## 11. A page for grown-ups

**The goal:** a parent can see in one minute what their child understands, where they are stuck and what to talk about.

**Two different people want this.** Keep them apart, because the privacy rules are not the same.

| Who | Sees | Where |
| --- | --- | --- |
| A parent, or the grown-up running a playtest | One child's game, on that child's device | In the notebook. Needs no account |
| A parent, from their own phone | Their own children only | The parent portal, after accounts and the legal review |
| Us, as admin | Totals across families, such as which skill most players get stuck on | Not before the legal review. It means collecting data from children |

### Step 1: on the device. Built

"For grown-ups" in the notebook only reads the save. It sends nothing and changes nothing.

- **Numbers:** months finished, months with every bill paid, rooms finished, the safety jar, and anything owed.
- **Worth talking about:** a skill that went wrong at least two of its last three times. It says what happened and when, and gives one question to ask at home.
- **Still practicing, Learned, Not come up yet:** the other skills. A skill the game has not reached is never shown as a problem.

The last three times decide, so one slip is not failing, and an old "Learned" cannot hide a new problem. The numbers are in `RULES`, the words are in `packages/content` under `grownups`.

### What it cannot tell yet

Fix these before trusting it too much:

1. **Two tempting choices are not recorded.** Buying in "Only 10 minutes left!" and starting the trial in "One month free!" leave no trace, so "Judging a deal" looks better than it is. Decide if each one counts as a miss. Starting a free trial and canceling in time is a fair choice.
2. **"Try this month again" erases the first try.** That is right for the player, but the first try is often what a parent needs to see.
3. **It knows the result, not the reason.** A short month can be bad luck. A right answer can be a guess, more so on cards with two choices.
4. **It does not say which answer was picked.** Keeping the choice in the evidence would let the page show it. That changes the save, so it needs a new version number.

### Step 2: settings

None are built. Suggestions, most useful first:

| Setting | Why |
| --- | --- |
| Relaxed timing in every timed game | Each game has the option already. This sets it once |
| Copy a summary | To keep, or to compare with next month. The playtest answers already work this way |
| A reminder to stop after a number of months | It uses the natural stopping place. Never a clock, and never in the middle of a month |
| Hide the playtest questions | A family does not need them |

- Settings never give money, lower the bills or skip a lesson. Those would make the page above untrue.
- The child can always see what a grown-up has changed.

### Step 3: the parent portal

The portal from the first version shows made-up numbers, points and a study streak. Replace its Insights page with this one, using `skillReport` on the saved game, so both places always agree.

### Needs a decision first

- **A lock.** Reading needs none: the child may see everything on the page, and it is written kindly. Settings might need one. A math question will not stop a 12-year-old, so it would have to be a code, and a forgotten code needs a way out.
- **Which settings to build,** and whether "admin" means the grown-up at a playtest or us looking at many families.

### How to know it works

Show it to the parents of the five children who test the game. They can name one thing to talk about, and it matches what we saw while the child played.

## Suggested order

1. **The first month you can see and touch.** "Coming up", the other half of this step, is built. Teaching money is what the game is for, and confused children leave early.
2. **Mix up the answer buttons. Built.**
3. **"Stop for today", and the question for home.** They give a reason to come back from any point in the month.
4. **Connect the two finished mini games. Built,** at the bank and the market (section 10).
   The page for grown-ups (section 11) is built too, on the device only. Its settings can come at any time.
5. **A whole house, then furniture you can use,** starting with the beanbag, sofa, gaming desk and fish tank (section 10). Furniture is what children save for, so it should be worth reaching.
6. **Dez's phone game as a card, bait you choose, and ideas that come back with new numbers.** All are small.
7. **Choose your job, then promotions, starting with sorting.** Both use the same record of how each job is going. A better job is a reason to play another month. It also makes a trip easier to save for.
8. **Days and nights, looks only.** It changes no money rules, and makes everything after it look better.
9. **Days in the month.** Do this before trips, because trips are counted in days.
10. **One trip to one island.** It uses the goal jar, gives players a reason to save after the rooms are finished, and is the easiest to test with children.
11. **The yard and your street.** Placing furniture already works indoors. The same idea moves outside.
12. **Town projects.** The first two permission levels are in place by then.
13. **Build your own home.** It needs outdoor building and somewhere for the money to go.
14. **New land, then more islands.**

Neighbor stories can be added a little at a time alongside any of these. So can the rest of the money ideas in section 6.

**The big technical step:** the game has one island, and its shape is written into `packages/game/js/island.js`. Trips and new land both need islands described as data, so the game can load a different one. Do that once, at the start of the first trip.

## Before building the bigger ideas

This does not apply to steps 1 to 6 or to the changing sky. They are small, or part of what the children would be testing.

- Watch five children play the current game. If they do not ask for another month, a second island will not fix it.
- Test the two finished mini games with the same children. Every new island needs one.
