/** Average monthly garden profit for each crop, price and garden size. Run after changing crops: npm run garden */
import { apply, newGame, type Command, type GameState } from "../packages/sim/src/index.ts";
import { content as c } from "../packages/content/src/index.ts";
const go = (s: GameState, x: Command) => { const r = apply(s, x, c); return r.ok ? r.state : s; };
const MONTHS = 12, GAMES = 400, mixes: Record<string, string[]> = { ...Object.fromEntries(Object.keys(c.crops).map((k) => [k, [k]])), "all four": Object.keys(c.crops) };
for (const beds of [2, 6]) { console.log(`\n${beds} beds, profit per month at each price`.padEnd(48) + "60%    80%    100%   120%   140% of the usual price");
  for (const [name, mix] of Object.entries(mixes)) console.log(name.padEnd(47) + [0.6, 0.8, 1, 1.2, 1.4].map((q) => { let sum = 0;
    for (let g = 0; g < GAMES; g++) { let s: GameState = { ...newGame(g * 131 + 7, "gaming", c), beds: Array.from({ length: beds }, () => null), cash: 1e6 }; const start = s.cash;
      for (let m = 0; m < MONTHS; m++) { for (let b = 0; b < beds; b++) { s = go(s, { type: "harvest", bed: b }); s = go(s, { type: "plant", bed: b, crop: mix[b % mix.length]! }); }
        s = go(s, { type: "openStand", prices: Object.fromEntries(Object.entries(c.crops).map(([k, x]) => [k, Math.max(1, Math.round(x.fair * q))])), flyers: false }); s = go({ ...s, jars: { bills: 850, goal: 0, safety: 0 } }, { type: "endMonth" }); s = { ...s, cash: s.cash + s.jars.bills }; }
      sum += s.cash - start; } return String(Math.round(sum / GAMES / MONTHS)).padStart(4) + "   "; }).join("")); }
