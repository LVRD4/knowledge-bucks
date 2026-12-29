/** Plays many games with different money habits. Run after changing any price or event: npm run balance */
import { apply, canSpendOn, goalMissing, newGame, type Command, type GameState } from "../packages/sim/src/index.ts";
import { content as c } from "../packages/content/src/index.ts";
const GAMES = 3000, MONTHS = 6;
const go = (s: GameState, x: Command) => { const r = apply(s, x, c); return r.ok ? r.state : s; };
const habits: Record<string, { save: number; safety: number; pick: number }> = {
  "Spends most of it": { save: 0.2, safety: 0, pick: 1 },
  "Saves half, no safety jar": { save: 0.5, safety: 0, pick: 0 },
  "Saves half, safety jar first": { save: 0.5, safety: 250, pick: 0 },
  "Saves 80%, safety jar first": { save: 0.8, safety: 250, pick: 0 },
};
for (const [name, h] of Object.entries(habits)) {
  const months: number[] = []; let short = 0;
  for (let g = 0; g < GAMES; g++) {
    let s = newGame(g * 7919 + 3, "gaming", c), done = 99, bad = false;
    for (let m = 1; m <= MONTHS; m++) {
      while (s.shiftsLeft) { s = go(s, { type: "finishShift" }); if (s.event) { const ch = c.events[s.event]!.choices; s = go(s, { type: "answerEvent", choice: ch[Math.min(h.pick, ch.length - 1)]!.id }); } }
      s = go(s, { type: "fillBills" });
      const spare = s.cash; let keep = Math.floor(spare * h.save / 10) * 10;
      const safe = Math.min(keep, Math.max(0, h.safety - s.jars.safety)); keep -= safe;
      s = go(s, { type: "setJar", jar: "safety", amount: s.jars.safety + safe });
      s = go(s, { type: "setJar", jar: "goal", amount: s.jars.goal + keep });
      s = { ...s, cash: 0 }; // the rest is spent on fun
      if (done === 99 && s.jars.goal >= goalMissing(s, c).reduce((a, i) => a + c.items[i]!.price, 0)) { for (const i of goalMissing(s, c)) if (canSpendOn(s, c, i) >= c.items[i]!.price) s = go(s, { type: "buyItem", item: i }); done = m; }
      s = go(s, { type: "endMonth" }); if (s.report!.goalUsed || s.report!.short) bad = true;
    }
    months.push(done); if (bad) short++;
  }
  months.sort((a, b) => a - b); const mid = months[GAMES / 2]!;
  console.log(`${name.padEnd(30)} goal reached: ${mid === 99 ? "not within 6 months" : "month " + mid}   lost goal money to a surprise: ${(short / GAMES * 100).toFixed(1)}%`);
}
