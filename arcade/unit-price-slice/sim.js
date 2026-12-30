/**
 * The rules of Unit Price Slice, with no drawing, sound or clock, so the test plays exactly what a child plays.
 * Time is in beats. Distance is in tiles: x runs from the middle, y up from the counter.
 */
import { random } from '../shared.js';

export const WIDE = 9, HIGH = 9.4;                // the space packs fly in
export const PACK = { w: 1.3, h: 1.2 };           // half the size of a pack
const TOUCH = 0.82;                               // a blade has to go a little way in
const BELOW = -2.2, RISE = 1.5, FALL = 1.5;       // where packs come from, and beats going up and coming down
const LINGER = 3;                                 // beats the rest of a wave stays up after your last slice
const REST = 4;                                   // beats between two crates
/** Where the packs of a wave hang: [x, y]. */
const PLACES = {
  1: [[0, 6]],
  2: [[-2.1, 5.2], [2.1, 6.8]],
  3: [[-2.95, 4.4], [0, 7.6], [2.95, 4.4]],
  4: [[-2.95, 7.6], [-1.1, 3.9], [1.1, 7.6], [2.95, 3.9]],
};
export const NAMES = { apple: ['apple', 'apples'], juice: ['juice', 'juices'], cupcake: ['cupcake', 'cupcakes'] };

export const each = p => { const n = p.price / p.count; return `$${n % 1 ? n.toFixed(2) : n}`; };
/** Dollars better than the usual price. Below zero is a bad deal. */
export const worth = (p, usual) => p.count * usual - p.price;
const sum = (list, f) => list.reduce((a, b) => a + f(b), 0);

export function createSim(level, seed = 1, relaxed = false) {
  const rnd = random(seed), budget = sum(level.orders, o => o.need * o.usual);
  const s = {
    level, t: 0, phase: 'run', budget, purse: budget, spare: 0,
    at: -1, order: null, left: 0, resting: true, // the crate being filled
    packs: [], events: [], streak: 0,
    spent: 0, topped: 0, missing: 0, short: 0, bought: [], missed: [], dodged: 0,
  };
  let wave = 0, wakes = 2, ids = 0;
  const emit = (type, a, b) => s.events.push({ type, a, b });

  /** What is left if everything still on the list costs the usual price. */
  const count = () => { s.spare = s.purse - s.short - (s.order ? s.left * s.order.usual : 0) - sum(level.orders.slice(s.at + 1), o => o.need * o.usual); };

  const launch = () => {
    const packs = s.order.waves[wave++], spots = PLACES[packs.length], flip = rnd() < 0.5 ? -1 : 1, drift = (rnd() - 0.5) * 0.4;
    s.packs = packs.map(([n, price, sale], i) => ({
      id: ids++, count: n, price, sale: !!sale, item: s.order.item, good: worth({ count: n, price }, s.order.usual) > 0,
      x: spots[i][0] * flip + drift, y: BELOW, top: spots[i][1], high: BELOW, at: s.t + i * 0.5, drop: s.t + i * 0.5 + s.order.hang - FALL,
      state: 'up', fits: 0, gain: 0,
    }));
    emit('wave', s.packs);
  };

  /** Moves a pack along its path. True once it is back under the counter. */
  const move = p => {
    if (s.t < p.drop) { const up = Math.min(1, Math.max(0, (s.t - p.at) / RISE)); p.y = p.high = BELOW + (p.top - BELOW) * (1 - (1 - up) ** 3); return false; }
    const down = (s.t - p.drop) / FALL;
    p.y = p.high - (p.high - BELOW) * down * down;
    return down >= 1;
  };
  /** Can this pack be sliced now? */
  s.open = p => p.state === 'up' && p.y > 0.2 && s.left > 0;

  const nextOrder = () => {
    s.at++; s.order = level.orders[s.at]; s.left = s.order.need; s.resting = false; wave = 0; wakes = s.t + 2;
    emit('order', s.at);
  };
  /** The crate is full, or there are no more packs. The stall sells what is missing at the usual price. */
  const close = () => {
    const more = s.left, can = Math.min(more, Math.floor(s.purse / s.order.usual)), cost = can * s.order.usual, lost = more - can;
    s.purse -= cost; s.topped += cost; s.missing += lost; s.short += lost * s.order.usual; s.left = 0; s.resting = true; s.packs = [];
    count(); emit('close', can, lost); wakes = Math.ceil((s.t + REST) / 4) * 4;
  };

  /** Moves on by `beats`. */
  s.step = beats => {
    if (s.phase !== 'run') return;
    s.t += beats;
    for (const p of s.packs) if (p.state === 'up' && move(p)) {
      p.state = 'gone';
      if (!s.left) continue;
      if (p.good) { s.missed.push(p); s.streak = 0; } else { s.dodged++; s.streak++; }
      emit('fell', p);
    }
    if (s.resting) {
      if (s.t < wakes) return;
      if (s.at + 1 < level.orders.length) nextOrder(); else { s.phase = 'done'; emit('done'); }
    } else if (s.packs.every(p => p.state !== 'up')) {
      if (!s.left || wave >= s.order.waves.length) close();
      else if (s.packs.length) { s.packs = []; wakes = Math.ceil(s.t); }
      else if (s.t >= wakes) launch();
    }
  };

  /** Slicing a pack buys it. */
  s.buy = p => {
    if (!s.open(p)) return false;
    if (p.price > s.purse) { emit('poor', p); return false; }
    const before = s.spare;
    p.state = 'cut'; p.fits = Math.min(p.count, s.left);
    s.purse -= p.price; s.spent += p.price; s.left -= p.fits; s.bought.push(p); count();
    p.gain = s.spare - before; s.streak = p.good ? s.streak + 1 : 0;
    // The rest fall soon after, right or wrong, so quick players keep moving. Relaxed players keep all their time.
    for (const q of s.packs) if (q.state === 'up') q.drop = !s.left ? Math.min(q.drop, s.t) : relaxed ? q.drop : Math.min(q.drop, s.t + LINGER);
    emit('cut', p);
    if (!s.left) emit('full', p.count - p.fits);
    return true;
  };

  /** The blade moved from one point to another. Buys every pack it went through. */
  s.slice = (x0, y0, x1, y1) => {
    let hits = 0;
    for (const p of s.packs) if (s.open(p) && crosses(p, x0, y0, x1, y1) && s.buy(p)) hits++;
    return hits;
  };

  /** What the round was worth. */
  s.result = () => {
    const kept = s.spare;
    return {
      kept, budget, spent: s.spent, topped: s.topped, missing: s.missing,
      score: Math.round(10 + 90 * Math.max(0, Math.min(1, kept / level.par))),
      stars: level.stars.filter(n => kept >= n).length, tip: advice(s), line: sentence(s, kept),
    };
  };
  return s;
}

/** Does the line from 0 to 1 pass through the pack? */
function crosses(p, x0, y0, x1, y1) {
  let from = 0, to = 1;
  for (const [a, b, mid, half] of [[x0, x1, p.x, PACK.w * TOUCH], [y0, y1, p.y, PACK.h * TOUCH]]) {
    const d = b - a;
    if (Math.abs(d) < 1e-9) { if (Math.abs(a - mid) > half) return false; continue; }
    const one = (mid - half - a) / d, two = (mid + half - a) / d;
    from = Math.max(from, Math.min(one, two)); to = Math.min(to, Math.max(one, two));
  }
  return from <= to;
}

export const amount = (n, item) => `${n} ${NAMES[item][n === 1 ? 0 : 1]}`;

/** The one change that would help most next time, using the player's own packs. */
function advice(s) {
  const usual = p => s.level.orders.find(o => o.item === p.item).usual, gain = p => worth(p, usual(p)), most = (list, f) => list.reduce((a, b) => f(b) > f(a) ? b : a);
  const bad = s.bought.filter(p => !p.good), over = p => p.count - p.fits;
  const badLoss = -sum(bad, gain), missLoss = sum(s.missed, gain), waste = sum(s.bought, p => over(p) * usual(p));
  if (Math.max(badLoss, missLoss, waste) <= 0) return 'Try it in a real store. Divide the price by how many you get.';
  if (badLoss >= missLoss && badLoss >= waste) {
    const p = most(bad, p => -gain(p)), deal = `You bought ${amount(p.count, p.item)} for $${p.price}. That is ${each(p)} each, and the usual price was $${usual(p)}.`;
    return `${p.sale ? 'Check SALE packs too.' : p.count > 5 ? 'Check big packs too.' : 'Work out the price of one first.'} ${deal}`;
  }
  if (missLoss >= waste) {
    const p = most(s.missed, gain);
    return `Slice more good deals. You let ${amount(p.count, p.item)} for $${p.price} fall. That was only ${each(p)} each, and the usual price was $${usual(p)}.`;
  }
  const p = most(s.bought, over);
  return `Look at how much room is left. You bought ${amount(p.count, p.item)}, but only ${p.fits} fit in the crate.`;
}

/** One true sentence about the round. */
function sentence(s, kept) {
  const paid = s.spent + s.topped;
  if (s.missing) return `You paid $${paid} and still needed ${s.missing} more. At the usual prices, $${s.budget} would have bought it all.`;
  if (kept < 0) return `You paid $${paid} for everything, but at the usual prices it costs $${s.budget}.`;
  if (!kept) return `You paid $${paid} for everything. That is the usual price, so nothing was left over.`;
  return `You filled the crates for $${paid}. At the usual prices it costs $${s.budget}, so $${kept} is yours to keep.`;
}
