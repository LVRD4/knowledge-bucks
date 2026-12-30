import assert from 'node:assert/strict';
import { createSim, TRAIL } from '../debt-drag/sim.js';

const TAPPED = ['cone', 'crates', 'pit'];
/**
 * Plays a level from its data: taps on the written beats, and in a flight steers along the coins.
 * pay(i): take the upper road at fork i? rocket: grab it? late: beats each tap is off by.
 * hop: tap again in the air for the 5-coins? owe: hold the ball at one weight. skip: miss this tap? still: never touch the screen.
 */
export function play(level, { pay = () => true, rocket = false, hop = true, late = () => 0, skip = () => false, owe, still = false } = {}) {
  const s = createSim(level), R = level.rocket;
  const taps = level.run.filter(([, kind]) => TAPPED.includes(kind)).map(([at]) => at);
  const way = (level.guide || []).map(([beat, y]) => [beat, y]);
  level.forks.forEach((f, i) => {
    if (f.air) for (let c = 0; c < f.coins; c++) way.push([f.at + 1.05 + c * 0.4, pay(i) ? TRAIL.up : TRAIL.down]);
    else if (pay(i)) taps.push(f.at, ...(f.cones || []).map(c => f.at + c));
  });
  if (rocket) taps.push(R.at);
  if (hop) for (const [at, kind, extra] of level.run) if (extra === 'sky') taps.push(at + (kind === 'pad' ? 0.65 : 0.6));
  taps.sort((a, b) => a - b); way.sort((a, b) => a[0] - b[0]);
  const hit = [], times = taps.map(t => t + late());
  let next = 0, steps = 0, lag = late();
  while (s.phase !== 'done') {
    assert.ok(++steps < 200_000, 'the level never ends');
    if (owe !== undefined) s.owe = owe;
    if (!still) {
      if (s.mode === 'fly') {
        const to = way.find(([beat]) => beat > s.t - lag);
        const hold = !!to && s.y + s.vy * 0.2 < Math.min(to[1], 6.8) - 0.65;
        if (hold !== s.held) s.press(hold);
      } else if (s.held) s.press(false);
      while (next < times.length && s.t >= times[next]) { if (s.mode === 'run' && !skip()) { s.press(true); s.press(false); } next++; }
    }
    s.step();
    if (s.phase === 'crashed') {
      hit.push(+s.t.toFixed(2)); s.retry(); lag = late();
      next = times.findIndex(t => t >= s.t); if (next < 0) next = times.length;
      for (let i = next; i < times.length; i++) times[i] = taps[i] + late();
    }
    s.events.length = 0;
  }
  return { ...s.result(level.bpm / 60), s, hit };
}
