import test from 'node:test';
import assert from 'node:assert/strict';
import { levels } from '../debt-drag/levels.js';
import { createSim } from '../debt-drag/sim.js';
import { play } from './player.js';

/** The same numbers every run. */
const random = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };

for (const level of levels) {
  const n = level.forks.length, all = 2 ** n - 1;
  const mixes = [...Array(2 ** n)].map((_, mix) => [false, true].map(rocket => ({ mix, rocket, ...play(level, { pay: i => mix >> i & 1, rocket: rocket && !!level.rocket }) }))).flat();
  const kept = (mix, rocket = false) => mixes.find(m => m.mix === mix && m.rocket === rocket).kept;

  test(`${level.id}: can be finished with no crash on every mix of roads, with and without the rocket`, () => {
    for (const m of mixes) assert.deepEqual(m.hit, [], `roads ${m.mix.toString(2)}, rocket ${m.rocket}: crashed at beats ${m.hit}`);
  });

  test(`${level.id}: can be finished at any ball weight, a little early or late`, () => {
    for (const owe of [1, 15, 30, 50, 500]) for (const off of [-0.1, 0, 0.1]) for (const up of [true, false]) for (const rocket of [true, false]) {
      const r = play(level, { owe, late: () => off, pay: () => up, rocket });
      assert.deepEqual(r.hit, [], `owing ${owe}, off by ${off}, up ${up}, rocket ${rocket}: crashed at beats ${r.hit}`);
    }
  });

  test(`${level.id}: a player who never touches the screen still reaches the end`, () => {
    const r = play(level, { still: true });
    assert.ok(r.score < 40, `scored ${r.score}`);
  });

  test(`${level.id}: the best plan is a real choice, not one road every time`, () => {
    const best = mixes.reduce((a, b) => b.kept > a.kept ? b : a);
    assert.ok(best.mix !== all && best.mix !== 0, 'one road every time is the best plan');
    assert.equal(best.score, 100);
    assert.equal(best.rocket, false);
    assert.equal(best.fees, 0, 'the best plan still pays a late fee');
    assert.ok(best.s.freeAt > 0 && best.s.freeAt < level.finish * 0.6, `free at beat ${best.s.freeAt}`);
    assert.ok(kept(all) < best.kept - 5 && kept(all) > kept(0) + 20, `best ${best.kept}, always paying ${kept(all)}, never paying ${kept(0)}`);
  });

  test(`${level.id}: the rocket always costs more than it brings`, () => {
    if (level.rocket) for (let mix = 0; mix <= all; mix++) assert.ok(kept(mix, true) < kept(mix) - 5, `roads ${mix.toString(2)}: ${kept(mix, true)} with it, ${kept(mix)} without`);
  });

  test(`${level.id}: careless play scores well below the best`, () => {
    const rnd = random(7);
    const scores = [...Array(20)].map(() => play(level, { pay: () => rnd() < 0.5, rocket: rnd() < 0.5, late: () => (rnd() - 0.5) * 0.8 }).score);
    const average = scores.reduce((a, b) => a + b) / scores.length;
    assert.ok(average < 75, `average ${average}`);
  });

  test(`${level.id}: every round ends with a tip, and three stars always mean the ball was paid off`, () => {
    for (const r of mixes) assert.ok(r.tip.length > 20, `roads ${r.mix.toString(2)}, rocket ${r.rocket}: no tip`);
    const top = mixes.filter(r => r.stars === 3);
    assert.ok(top.length > 0);
    for (const r of top) assert.ok(r.s.freeAt > 0 && r.s.owe === 0, `still owes ${r.s.owe}`);
  });

  test(`${level.id}: the coins on the last screen add up`, () => {
    for (const r of mixes) assert.equal(r.kept, r.got - r.borrowed - r.grown - r.billed - r.fees - r.rode);
  });

  test(`${level.id}: a round lasts 30 to 90 seconds, relaxed too`, () => {
    const seconds = level.finish / level.bpm * 60;
    assert.ok(seconds >= 30 && seconds / 0.75 <= 90, `${seconds} seconds`);
  });
}

test('every 5-coin can be reached with a double jump, whatever you owe', () => {
  for (const level of levels) for (const owe of [0, 1, 15, 30, 50, 500]) for (const off of [-0.1, 0, 0.1]) for (const up of [true, false]) {
    const { s } = play(level, { owe, late: () => off, pay: () => up });
    const missed = s.map.coins.filter((c, i) => c.worth === 5 && !s.taken[i]).map(c => (c.x / 3.1).toFixed(1));
    assert.deepEqual(missed, [], `owing ${owe}, off by ${off}, up ${up}: missed the coins near ${missed}`);
  }
});

test('one extra jump in the air, and no more until you land', () => {
  const s = createSim(levels[0]), seen = [];
  const step = n => { while (n--) { s.step(); seen.push(...s.events.map(e => e.type)); s.events.length = 0; } };
  s.press(true); step(20); s.press(true); step(20); s.press(true); step(20);
  assert.deepEqual(seen.filter(e => e === 'jump' || e === 'hop'), ['jump', 'hop']);
});

test('a tap just before landing still jumps from the ground', () => {
  const s = createSim(levels[0]), seen = [];
  s.press(true); s.step();
  while (!(s.vy < 0 && s.y < 1)) s.step();
  s.events.length = 0; s.press(true);
  for (let i = 0; i < 20; i++) { s.step(); seen.push(...s.events.map(e => e.type)); s.events.length = 0; }
  assert.deepEqual(seen, ['land', 'jump']);
});

test('the stars and the tip tell the player what to change', () => {
  const level = levels[0], end = o => play(level, o);
  const never = end({ pay: () => false }), always = end({ pay: () => true }), best = end({ pay: i => [0, 2, 3, 5].includes(i) }), ride = end({ pay: i => [0, 2, 3, 5].includes(i), rocket: true });
  assert.ok(never.stars === 0 && always.stars === 2 && best.stars === 3, `${never.stars}, ${always.stars}, ${best.stars}`);
  assert.match(never.tip, /top road/); assert.match(always.tip, /bill/); assert.match(ride.tip, /rocket/); assert.match(best.tip, /real money/);
});

test('a crash puts back the coins and debt from the flag', () => {
  const s = createSim(levels[0]);
  while (s.phase === 'run') s.step(); // no taps, so the first cone stops us
  assert.equal(s.falls, 1);
  s.retry();
  assert.deepEqual([s.t, s.owe, s.bag, s.grown], [0, levels[0].owe, 0, 0]);
});

test('a heavy ball climbs slower and stays lower in a flight', () => {
  const highest = owe => { const s = createSim(levels[0]); s.t = 53.9; s.gone.add = () => {}; let top = 0; for (let i = 0; i < 260 && s.phase === 'run'; i++) { s.owe = owe; if (s.mode === 'fly' && !s.held) s.press(true); s.step(); top = Math.max(top, s.y); } return top; };
  assert.ok(highest(1) > highest(50) + 1);
});
