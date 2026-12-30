import test from 'node:test';
import assert from 'node:assert/strict';
import { levels } from '../unit-price-slice/levels.js';
import { createSim, worth, PACK, WIDE, HIGH } from '../unit-price-slice/sim.js';
import { random } from '../shared.js';
import { shop, shortcuts, good, bad } from './shopper.js';

const seeds = [1, 2, 3, 4, 5, 6, 7, 8], RELAXED = 0.75;
/** Steps until something is true, then returns the rules. */
const until = (s, f) => { for (let i = 0; !f(s); i++) { assert.ok(i < 9999 && s.phase === 'run'); s.step(1 / 32); } return s; };
const hanging = s => s.packs.length > 0 && s.packs.every(p => Math.abs(p.y - p.top) < 1e-6);
/** A level with one order, for checking one rule at a time. */
const small = (need, ...waves) => ({ ...levels[0], orders: [{ item: 'apple', need, usual: 3, hang: 8, waves }] });

for (const level of levels) {
  test(`${level.id}: working out the price of one earns every star, on any seed, relaxed or not`, () => {
    for (const seed of seeds) for (const relaxed of [false, true]) {
      const r = shop(level, good, { seed, relaxed });
      assert.deepEqual([r.score, r.stars, r.s.missed.length, r.topped], [100, 3, 0, 0], `seed ${seed}, relaxed ${relaxed}`);
    }
  });

  test(`${level.id}: no way of playing that skips the price of one beats the level`, () => {
    for (const [name, buy] of Object.entries(shortcuts)) for (const relaxed of [false, true]) {
      const r = shop(level, buy, { relaxed });
      assert.equal(r.stars, 0, `"${name}" kept $${r.kept}`);
    }
  });

  test(`${level.id}: a few mistakes still win, and careless play does not`, () => {
    const average = right => {
      const rnd = random(5), all = [...Array(40)].map((_, i) => shop(level, p => rnd() < right ? p.good : !p.good, { seed: i }).kept);
      return all.reduce((a, b) => a + b) / all.length;
    };
    const careful = average(0.85), careless = average(0.5);
    assert.ok(careful > level.stars[0], `85% right keeps $${careful}`);
    assert.ok(careless < level.stars[0] / 2, `a coin flip keeps $${careless}`);
  });

  test(`${level.id}: the good deals fill each crate exactly, and every pack is clearly good or bad`, () => {
    for (const o of level.orders) {
      const packs = o.waves.flat().map(([count, price]) => ({ count, price }));
      assert.equal(packs.filter(p => worth(p, o.usual) > 0).reduce((n, p) => n + p.count, 0), o.need, o.item);
      for (const p of packs) {
        assert.notEqual(worth(p, o.usual), 0, `a ${o.item} pack costs exactly the usual price`);
        assert.equal(p.price % p.count, 0, `a ${o.item} pack does not divide into whole dollars`);
      }
    }
  });

  test(`${level.id}: SALE stickers sit on good and bad deals`, () => {
    const sale = level.orders.flatMap(o => o.waves.flat().filter(w => w[2]).map(([count, price]) => worth({ count, price }, o.usual) > 0));
    assert.ok(sale.includes(true) && sale.includes(false));
  });

  test(`${level.id}: a stroke through one pack never touches another, and packs stay on the screen`, () => {
    for (const seed of seeds) for (const buy of [good, bad]) {
      const { s, log } = shop(level, buy, { seed }), waves = log.filter(e => e.type === 'wave').map(e => e.a);
      const want = waves.flat().filter(p => buy(p)).map(p => p.id);
      for (const p of s.bought) assert.ok(want.includes(p.id), `seed ${seed}: sliced ${p.count} for $${p.price} by accident`);
      for (const packs of waves) packs.forEach((p, i) => {
        assert.ok(Math.abs(p.x) + PACK.w <= WIDE / 2 && p.top + PACK.h <= HIGH, `seed ${seed}: a pack at ${p.x}, ${p.top}`);
        for (const q of packs.slice(i + 1)) assert.ok(Math.abs(p.x - q.x) >= PACK.w * 2 || Math.abs(p.top - q.top) >= PACK.h * 2, `seed ${seed}: two packs overlap`);
      });
    }
  });

  test(`${level.id}: the money adds up, and the live number is the final number`, () => {
    for (const buy of [good, bad, ...Object.values(shortcuts)]) {
      const { s, kept, budget, spent, topped, missing, log } = shop(level, buy);
      assert.equal(s.purse, budget - spent - topped);
      if (!missing) assert.equal(kept, s.purse);
      assert.equal(kept, s.bought.reduce((n, p) => n + p.gain, 0));
      assert.ok(s.purse >= 0 && log.at(-1).type === 'done');
    }
  });

  test(`${level.id}: a round lasts 30 to 90 seconds, relaxed too`, () => {
    for (const relaxed of [false, true]) {
      const seconds = shop(level, good, { relaxed }).beats / level.bpm * 60 / (relaxed ? RELAXED : 1);
      assert.ok(seconds >= 30 && seconds <= 90, `${seconds} seconds`);
    }
  });

  test(`${level.id}: there is always one tip and one sentence`, () => {
    for (const buy of [good, bad, ...Object.values(shortcuts)]) {
      const r = shop(level, buy);
      assert.ok(r.tip.length > 20 && r.line.length > 20 && !/undefined|NaN/.test(r.tip + r.line));
    }
  });
}

test('the tip names the mistake that cost the most', () => {
  const level = levels[0];
  assert.match(shop(level, p => p.good || p.price === 60).tip, /big packs.*10 cupcakes for \$60.*\$6 each.*\$5/);
  assert.match(shop(level, p => p.good || p.price === 50).tip, /SALE.*10 juices for \$50.*\$5 each.*\$4/);
  assert.match(shop(level, p => p.good && p.count !== 8).tip, /let 8 juices for \$16 fall.*\$2 each/);
  assert.match(shop(level, good).tip, /real store/);
});

test('one stroke can catch two good deals', () => {
  const s = until(createSim(small(9, [[4, 8], [5, 10]])), hanging), [p, q] = s.packs;
  assert.equal(s.slice(p.x, p.y, q.x, q.y), 2);
  assert.deepEqual([s.left, s.spare, s.streak], [0, 9, 2]);
});

test('items that do not fit are still paid for', () => {
  const s = until(createSim(small(4, [[6, 6]])), hanging);
  s.buy(s.packs[0]);
  assert.deepEqual([s.packs[0].fits, s.purse, s.spare], [4, 6, 6]);
});

test('a pack the purse cannot pay for is refused, and the round still ends', () => {
  const s = until(createSim(small(4, [[2, 40]])), hanging);
  assert.equal(s.buy(s.packs[0]), false);
  assert.equal(s.purse, 12);
  until(s, () => s.phase === 'done' || s.events.some(e => e.type === 'close'));
  assert.deepEqual([s.purse, s.spare, s.missing], [0, 0, 0]);
});

test('after a slice the rest leave soon, right or wrong, but a relaxed player keeps all the time', () => {
  for (const pick of [good, bad]) for (const relaxed of [false, true]) {
    const s = until(createSim(small(8, [[4, 8], [4, 16]]), 1, relaxed), hanging);
    const other = s.packs.find(p => !pick(p)), before = other.drop;
    s.buy(s.packs.find(pick));
    assert.equal(other.drop, relaxed ? before : Math.min(before, s.t + 3));
  }
});

test('packs behind the counter cannot be sliced', () => {
  const s = until(createSim(levels[0]), s => s.packs.length > 0);
  assert.equal(s.slice(-9, s.packs[0].y, 9, s.packs[0].y), 0);
});
