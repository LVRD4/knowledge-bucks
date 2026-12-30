import assert from 'node:assert/strict';
import { createSim } from '../unit-price-slice/sim.js';

/**
 * Plays a level of Unit Price Slice with real strokes of the blade.
 * buy(pack, wave, order): slice this one? think: beats before the first slice, then `gap` beats between slices.
 */
export function shop(level, buy, { seed = 1, relaxed = false, think = 3, gap = 0.6 } = {}) {
  const s = createSim(level, seed, relaxed), log = [];
  let list = [], at = 0, steps = 0;
  while (s.phase !== 'done') {
    assert.ok(++steps < 50_000, 'the level never ends');
    s.step(1 / 32);
    for (const e of s.events) {
      log.push(e);
      if (e.type === 'wave') { list = e.a.filter(p => buy(p, e.a, s.order)); at = s.t + think; }
    }
    s.events.length = 0;
    if (list.length && s.t >= at) {
      const p = list.shift(); at = s.t + gap;
      s.slice(p.x - 0.5, p.y + 1.6, p.x + 0.5, p.y - 1.6);
    }
  }
  return { ...s.result(), s, log, beats: s.t };
}

const top = f => (p, wave) => p === wave.reduce((a, b) => f(b) > f(a) ? b : a);
/** Ways to play that never work out the price of one. None of them should beat a level. */
export const shortcuts = {
  'slice everything': () => true,
  'slice nothing': () => false,
  'the biggest pack': top(p => p.count),
  'the smallest pack': top(p => -p.count),
  'the lowest price': top(p => -p.price),
  'the highest price': top(p => p.price),
  'only SALE packs': p => p.sale,
  'never SALE packs': p => !p.sale,
  'packs of 4 or fewer': p => p.count <= 4,
  'packs of 5 or more': p => p.count >= 5,
  'anything up to $10': p => p.price <= 10,
  'anything up to $15': p => p.price <= 15,
};
export const good = p => p.good, bad = p => !p.good;
