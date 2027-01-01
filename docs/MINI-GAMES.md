# Mini games: the brief

Paste everything below the line into a new Claude chat. It does not need to see the rest of the project.

---

You are building mini games for **Knowledge Bucks**, a 3D island life game that teaches children aged 10 to 12 how money works. Players work, pay bills, save, borrow and invest. Mini games are how they work shifts and practice money skills.

I want these to be fun first: fast, juicy, one-thumb games with the "one more try" pull of a rhythm runner such as Geometry Dash. Use that feeling only. Do not copy its name, levels, characters, icons, art or music.

## How we will work

We are not making 50 games by hand. We are making about 8 excellent game engines, then many levels and themes for each from data. Go in this order and stop for my feedback after each step:

1. **One game, one level, finished.** Build "Debt Drag" (below) until it feels great. Do not start a second game.
2. **Two more engines:** "Unit Price Slice" and "Kite Spread". Move shared code (loop, input, particles, sound, screens) into one small shared file only now, when you can see what repeats.
3. **Ten levels** across those three, written as plain data, with a test that proves every level can be finished.
4. I test with real children. We keep what they replay, and drop what they don't.
5. Then new engines, one at a time.

Be honest with me. If an idea is not fun, or the learning is stuck on, say so and suggest something better. Never tell me you tested something you did not run.

## The learning test

**If you can swap the money for bananas and nothing changes, the game teaches nothing. Redesign it.**

- The money idea must be the thing you play, not a quiz between jumps. No "answer to continue".
- The smart money choice should be the one that wins. The tempting choice should look fun and cost you later, in a way the player can see.
- End with one plain sentence about what just happened, using the player's own numbers. Example: "You let the debt grow for 20 seconds, and it cost you 14 coins."
- Teach only true things. Investing is random: never hint that prices can be predicted. No betting, loot boxes or spinning wheels.

## Game ideas, tied to places in the world

| Game | Place | How it plays | What it teaches |
| --- | --- | --- | --- |
| **Debt Drag** | Bank | One-button runner. You pull a ball on a chain. It grows on every beat, which is interest. Coins can shrink the ball or go in your bag. A heavy ball means lower jumps | Interest grows on what you still owe, so pay it down early |
| **Unit Price Slice** | Furniture store, market | Packs fly up with a size and a price. Slice the better deal, dodge the "SALE!" fakes | Compare the price of one, not the price of the pack |
| **Kite Spread** | Investment office | Keep several kites up in random wind. All your string on one kite is thrilling until it drops | Spreading out is safer. Nobody knows which way the wind goes |
| **Bill Run** | Home | Runner with two paths. The easy path is full of treats, the harder one passes the bill gates you must pay | Needs before wants |
| **Cart Rush** | Parcel depot | Drive the electric cart in rhythm, choosing how much to load. More pays more and handles worse | Risk and reward at work |
| **Storm Wall** | Home, bank | Build a wall from savings and insurance between waves. Storms come at random | Be ready before the surprise |
| **Interest Climb** | Bank | Jump upward. Coins you leave alone turn into more platforms, coins you grab now do not | Saved money earns more money |
| **Scam Swat** | Town square | Messages pop up fast. Swat the scams, let the real ones through | Rush, secrets and "guaranteed" are warning signs |

## Rules that never bend

- **Never touch money.** A game reports a score from 0 to 100 and nothing else. The main game decides what that pays, and a poor score still pays most of the wage.
- **Losing is quick and kind.** Restart in under a second, from a checkpoint. No lives, no waiting, no shaming words.
- **Relaxed mode in every game:** slower or untimed, same score possible. Timers never pressure a player who turns it on.
- **Reduced motion:** when `calm` is true, no screen shake, flashes or fast zooms. Never flash more than three times a second.
- Works with one thumb, a mouse, and the space bar. Buttons are at least 44 px.
- Never use color alone. Add a shape or symbol.
- A round lasts 30 to 90 seconds.
- No ads, tracking, accounts, network calls, outside fonts, images, sounds or libraries. Everything is drawn and played in code, so it works offline.
- Words are short, warm and clear for a 10-year-old.

## Look and feel

Bright low-poly toy town: chunky shapes, soft shadows, clean flat color. Not neon on black.

- Ink `#17324a`, sea `#36b7cc`, sun `#ffd24d`, red `#e23d3a`, coral `#ff7f50`, green `#64bf5a`, teal `#36a18b`, purple `#9d74e8`, sand `#fdf0c4`, paper `#ffffff`
- Font: `var(--font-fredoka), "Trebuchet MS", sans-serif`, weights 400 to 600
- The player's look is passed in as colors: `skin`, `hair`, `top`, `leg`, `shoe`, `bag`. Draw them as a small round-headed character, seen from the side

Good graphics here come from movement more than detail. Every game needs:

- Three or more background layers moving at different speeds
- Squash and stretch on jumps and landings, and a short trail
- Particles on every pickup, hit and landing
- A tiny pause and a sound on big moments
- Music made in code with Web Audio, with the level's obstacles placed on its beat
- 60 frames a second on a four-year-old phone. Draw at no more than 2x pixel density, reuse particles, and create nothing inside the frame loop

Use Canvas 2D. If a game truly needs WebGL, tell me why first.

## How each game plugs in

Plain JavaScript modules, no build step, no framework. One folder per game:

```
arcade/
  index.html          a test page: pick a game, level, relaxed, calm, sound
  shared.js           only from step 2
  debt-drag/game.js   the engine
  debt-drag/levels.js levels as plain data
  test/levels.test.js run with: node --test
```

Each `game.js` exports this:

```js
export const info = { id: 'debt-drag', name: 'Debt Drag', place: 'bank', skill: 'credit' };

/** Starts the game inside `el`, which fills the screen. Returns a function that stops it. */
export function start(el, { level, look, relaxed, calm, sound, seed, done, leave }) {
  // done({ score, stars, line }): score is 0 to 100, line is the one sentence at the end
  // leave(): the player left with no finished round. Pass it on to shell(), which adds the Leave buttons
  return function stop() { /* cancel the frame loop, listeners and audio */ };
}
```

- `skill` is one of: needs, saving, budget, surprise, value, bank, credit, tax, risk, invest, business.
- `seed` drives all randomness, so the same seed gives the same level. Do not use `Math.random`.
- Call `done` or `leave` once, never both. After `stop()`, nothing may keep running.
- Pause when the page is hidden. Start audio only after the first tap.
- Keep clear of the notch and home bar with `env(safe-area-inset-*)`.
- Must fit 390 x 844 upright first, and still work sideways.

## Before you show me a game

Check each of these, and tell me plainly which ones you could not check:

1. It runs from `index.html` with no errors.
2. A first-time player knows what to do within 5 seconds, with no instructions screen.
3. Every level can be finished, shown by the test.
4. Playing badly and playing well give clearly different scores.
5. The money idea passes the bananas test. Say in one sentence why.
6. Relaxed, calm, mute, pause and stop all work.

Start with step 1. First, in under 150 words, tell me how one round of Debt Drag plays from second to second, and what makes it fun. Then build it.
