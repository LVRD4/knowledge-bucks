/**
 * The rules of Debt Drag, with no drawing, sound or clock, so the test plays exactly what a child plays.
 * Time is in beats and distance is in tiles. The runner moves TILES tiles per beat, faster downhill.
 */
export const TILES = 3.1, STEP = 1 / 64, DECK = 1.8, BAR = 4, RIDE = 5;
export const TRAIL = { up: 4.7, down: 1.2 }; // the two coin trails in a flight
const AHEAD = 0.62;           // an obstacle sits this many beats after its tap, so taps land on the beat
const HALF = 0.22, TALL = 1;  // the runner's hit box, smaller than the drawing on purpose
const BUFFER = 0.28, COYOTE = 0.16;
const HOP = 1.7;              // how much higher a second tap in the air takes you, however heavy the ball is
const HELP_AFTER = 3;         // the same obstacle steps aside after this many crashes
const WALL_COINS = 3;

const BOX = {
  cone: { half: 0.25, low: 0, high: 0.75 },
  crates: { half: 0.7, low: 0, high: 0.8 },
  gull: { half: 0.4, low: 1.55, high: 2.2 },
  storm: { half: 0.65, low: -0.4, high: 0.4 },
};
const TAPPED = ['cone', 'crates', 'pit'];

/** 0 with no debt, 1 when the ball is as heavy as it gets. */
export const weightOf = owe => Math.min(1, owe / 50);
export const jumpHeight = w => 3.2 - w;
export const jumpBeats = w => 1.4 - 0.25 * w;
export const ceiling = w => 6.8 - 2.6 * w;

/** Turns level data into things with positions. */
export function build(level) {
  const { parts = [], guide = [], bills = [], rocket } = level;
  const place = beat => {
    let far = beat;
    for (const p of parts) if (p.pace) far += (p.pace - 1) * Math.max(0, Math.min(beat, p.to) - p.from);
    return far * TILES;
  };
  const things = [], pits = [], pads = [], walls = [], decks = [], trails = [], coins = [], marks = [];
  let ids = 0;
  const coin = (beat, y, worth = 1, pay = false) => coins.push({ x: place(beat), y, worth, pay });
  const thing = (kind, beat, base = 0) => things.push({ id: ids++, kind, x: place(beat), base });
  for (const [at, kind, extra] of level.run) {
    const over = at + AHEAD;
    if (kind === 'pit') pits.push({ id: ids++, from: place(over) - 1, to: place(over) + 1 });
    else if (kind === 'pad') pads.push({ x: place(at) });
    else if (kind === 'wall') walls.push({ at, x: place(at) + 2.9 });
    else thing(kind, TAPPED.includes(kind) ? over : at, kind === 'storm' ? extra : 0);
    if (TAPPED.includes(kind)) marks.push(place(at));
    if (extra === 'arc') { coin(over - 0.35, 2.3); coin(over, 2.8); coin(over + 0.35, 2.3); }
    if (extra === 'sky') coin(at + (kind === 'pad' ? 1.05 : 0.95), kind === 'pad' ? 5.5 : 4.6, 5);
  }
  for (const [beat, y, worth] of guide) coin(beat, y, worth);
  for (const { at, coins: n, cones = [], air } of level.forks) {
    const gap = 0.4, first = at + 1.05;
    if (air) trails.push({ x: place(first - 0.5) });
    else { decks.push({ from: place(at + 0.35), to: place(first + n * gap) + 0.3 }); marks.push(place(at)); }
    for (const c of cones) thing('cone', at + c + AHEAD, DECK);
    for (let i = 0; i < n; i++) {
      const b = first + i * gap, hop = cones.some(c => Math.abs(b - at - c - AHEAD) < 0.42);
      coin(b, air ? TRAIL.down : 0.6);
      coin(b, air ? TRAIL.up : DECK + (hop ? 2.2 : 0.6), 1, true);
    }
  }
  if (rocket) for (let i = 0; i < rocket.coins; i++) coin(rocket.at + 1.6 + i * 0.8, RIDE + 1.5);
  coins.sort((a, b) => a.x - b.x);
  return {
    place, things, pits, pads, walls, decks, trails, coins, marks,
    bills: bills.map(b => ({ ...b, x: place(b.at) })),
    rocket: rocket && { ...rocket, x: place(rocket.at + 0.6), y: 2.75 },
  };
}

export function createSim(level) {
  const map = build(level), parts = level.parts || [];
  const crashes = new Map();
  const s = {
    map, level,
    t: 0, x: 0, y: 0, lastY: 0, vy: 0, g: 0, ground: true, floor: 0,
    mode: 'run', roll: false, held: false, safe: false,
    owe: level.owe, bag: 0, part: 0, grown: 0, freeAt: -1, got: 0,
    billed: 0, fees: 0, short: 0, rode: 0, paid: 0, nextBill: 0, nextWall: 0, hopped: false,
    check: 0, falls: 0, phase: 'run',
    taken: new Uint8Array(map.coins.length),
    gone: new Set(),
    events: [],
  };
  let buffer = 0, coyote = 0, rising = false, firstCoin = 0, rideEnds = 0;
  const KEEP = ['owe', 'bag', 'part', 'grown', 'freeAt', 'got', 'billed', 'fees', 'short', 'rode', 'paid', 'nextBill', 'nextWall'];
  let saved;
  const save = () => { saved = { t: s.t, y: s.mode === 'fly' ? s.y : 0, taken: s.taken.slice() }; for (const k of KEEP) saved[k] = s[k]; };
  save();

  const emit = (type, a, b) => s.events.push({ type, a, b });
  const partAt = t => parts.find(p => t >= p.from && t < p.to);

  const launch = (height, beats) => {
    s.vy = 4 * height / beats; s.g = 8 * height / beats ** 2;
    s.ground = s.hopped = false; buffer = coyote = 0; rising = s.floor < DECK;
  };
  const fallG = () => { const w = weightOf(s.owe); return 8 * jumpHeight(w) / jumpBeats(w) ** 2; };

  const overPit = x => !s.safe && map.pits.find(p => !s.gone.has(p.id) && x - HALF > p.from && x + HALF < p.to);
  const onDeck = x => map.decks.some(d => x + HALF > d.from && x - HALF < d.to);

  const crash = id => {
    const n = (crashes.get(id) || 0) + 1;
    crashes.set(id, n);
    if (n >= HELP_AFTER) s.gone.add(id);
    s.falls++; s.phase = 'crashed';
    emit('crash', id, n >= HELP_AFTER);
  };

  const take = i => {
    const c = map.coins[i];
    s.taken[i] = 1; s.got += c.worth;
    if (c.pay && s.owe > 0) {
      s.owe -= c.worth; s.paid += c.worth; emit('pay', i);
      if (s.owe === 0) { s.freeAt = s.t; s.part = 0; emit('free'); }
    } else { s.bag += c.worth; emit('keep', i); }
  };

  /** More debt. If the ball was gone, it is back. */
  const borrow = n => { const wasFree = s.owe === 0; s.owe += n; if (wasFree) { s.freeAt = -1; emit('chained'); } };

  /** The thumb goes down (true) or comes up (false). */
  s.press = down => {
    s.held = down;
    if (!down) return;
    if (s.mode === 'fly') s.vy = Math.max(s.vy, 0.7); else buffer = BUFFER;
  };

  /** Moves on by one STEP. */
  s.step = () => {
    if (s.phase !== 'run') return;
    const before = s.t;
    s.t += STEP; s.lastY = s.y;
    const x = s.x = map.place(s.t), w = weightOf(s.owe);

    if (Math.floor(s.t / BAR) > Math.floor(before / BAR) && s.owe > 0) {
      // Interest on what is still owed. Parts of a coin wait until they make a whole one.
      s.part += s.owe * level.rate;
      const add = Math.floor(s.part);
      s.part -= add; s.owe += add; s.grown += add;
      emit('grow', add);
    }

    const part = partAt(s.t), rolling = part?.kind === 'roll';
    if (rolling !== s.roll) { s.roll = rolling; emit(rolling ? 'roll' : 'level'); }
    if (part?.kind === 'fly' && s.mode === 'run') { s.mode = 'fly'; s.ground = false; s.floor = 0; s.vy = Math.max(s.vy, 2); emit('fly'); }
    if (part?.kind !== 'fly' && s.mode === 'fly') { s.mode = 'run'; s.g = fallG(); s.floor = 0; s.safe = true; emit('drop'); }
    if (s.mode === 'ride' && s.t >= rideEnds) { s.mode = 'run'; s.g = fallG(); s.vy = 0; s.floor = 0; emit('rideOver'); }

    if (s.mode === 'fly') fly(w);
    else if (s.mode === 'ride') s.y += (RIDE - s.y) * 0.045;
    else if (!run(x, w)) return;

    if (map.rocket && s.mode === 'run' && !s.rode && Math.abs(map.rocket.x - x) < 0.6 && map.rocket.y < s.y + 1.5) {
      s.rode = map.rocket.cost; s.mode = 'ride'; s.ground = false; s.safe = true; rideEnds = s.t + map.rocket.beats;
      borrow(map.rocket.cost); emit('ride', map.rocket.cost);
    }

    if (!s.safe) for (const o of map.things) {
      const b = BOX[o.kind];
      if (Math.abs(o.x - x) > b.half + HALF || s.gone.has(o.id)) continue;
      if (o.base === DECK && rising) continue; // coming up from below through the upper road
      if (s.y < o.base + b.high && s.y + TALL > o.base + b.low) return crash(o.id);
    }

    while (firstCoin < map.coins.length && map.coins[firstCoin].x < x - 1) firstCoin++;
    for (let i = firstCoin; i < map.coins.length && map.coins[i].x < x + 0.6; i++) {
      const c = map.coins[i];
      if (!s.taken[i] && c.x > x - 0.6 && c.y > s.y - (c.worth > 1 ? 0.95 : 0.4) && c.y < s.y + 1.7) take(i);
    }

    const wall = map.walls[s.nextWall];
    if (wall && s.t >= wall.at) { s.nextWall++; s.got += WALL_COINS; s.bag += WALL_COINS; emit('smash', wall.x, WALL_COINS); }

    const bill = map.bills[s.nextBill];
    if (bill && s.t >= bill.at) {
      s.nextBill++; s.billed += bill.cost;
      const missing = Math.max(0, bill.cost - s.bag);
      s.bag -= bill.cost - missing;
      if (missing) { s.short += missing; s.fees += level.fee; borrow(missing + level.fee); }
      emit('bill', bill.cost, missing);
    }

    const next = level.checks[s.check + 1];
    if (next !== undefined && s.t >= next && (s.mode === 'fly' || (s.mode === 'run' && s.ground && s.floor === 0))) { s.check++; save(); emit('check'); }
    if (s.t >= level.finish && s.ground) { s.phase = 'done'; emit('done'); }
  };

  /** Hold to rise, let go to sink. A heavy ball climbs slowly, sinks fast and keeps you low. The ground is safe. */
  function fly(w) {
    s.vy += (s.held ? 10 - 3 * w : -8 - 2 * w) * STEP;
    s.vy = Math.max(-2.4 - 0.8 * w, Math.min(2.8 - 0.7 * w, s.vy));
    s.y += s.vy * STEP;
    const top = ceiling(w);
    if (s.y > top) { s.y += (top - s.y) * 0.1; s.vy = Math.min(s.vy, 0); }
    if (s.y < 0) { s.y = 0; s.vy = 0; }
  }

  /** Is the runner about to touch down? Then a tap waits for the ground instead of using the second jump. */
  function landing(x) {
    const gap = s.y - (s.y >= DECK && onDeck(x) ? DECK : 0);
    return s.vy < 0 && gap >= 0 && gap < -s.vy * 0.2 + s.g * 0.02 && !(gap === s.y && overPit(map.place(s.t + 0.2)));
  }

  /** Running and jumping. False means this step ended in a crash. */
  function run(x, w) {
    coyote = s.ground ? COYOTE : coyote - STEP;
    if (buffer > 0 && coyote > 0) { launch(jumpHeight(w), jumpBeats(w)); emit('jump'); }
    else if (buffer > 0 && !s.ground && !s.hopped && !s.safe && !landing(x)) {
      s.vy = Math.sqrt(2 * s.g * HOP); s.hopped = true; buffer = 0; rising = s.y < DECK; emit('hop');
    }
    buffer -= STEP;
    if (s.ground && (s.floor === DECK ? !onDeck(x) : overPit(x))) { s.ground = false; s.vy = 0; s.g = fallG(); }
    if (!s.ground) {
      s.y += s.vy * STEP - s.g * STEP * STEP / 2;
      s.vy -= s.g * STEP;
      if (s.vy <= 0) {
        rising = false;
        if (s.lastY >= DECK - 1e-6 && s.y <= DECK && onDeck(x)) land(DECK);
        else if (s.y <= 0 && s.lastY > -0.35 && !overPit(x)) land(0);
        else if (s.y < -1.4) { crash(map.pits.find(p => x < p.to + 3).id); return false; }
      }
    }
    for (const p of map.pads) if (Math.abs(p.x - x) < 0.5 && s.y <= 0.25 && s.vy <= 0) {
      s.floor = 0; launch(jumpHeight(w) * 1.45, jumpBeats(w) * 1.2); emit('pad');
    }
    return true;
  }

  function land(at) {
    const speed = -s.vy;
    s.y = at; s.floor = at; s.vy = 0; s.ground = true; s.safe = s.hopped = false; emit('land', speed);
  }

  /** Back to the last flag, with the coins and debt you had there. */
  s.retry = () => {
    s.t = saved.t; s.x = map.place(s.t); s.taken.set(saved.taken);
    for (const k of KEEP) s[k] = saved[k];
    const part = partAt(s.t);
    s.mode = part?.kind === 'fly' ? 'fly' : 'run'; s.roll = part?.kind === 'roll';
    s.y = s.lastY = saved.y; s.vy = s.floor = 0; s.ground = s.mode === 'run'; s.safe = s.held = s.hopped = false; s.phase = 'run';
    buffer = coyote = 0; rising = false; firstCoin = 0;
  };

  /** What the round was worth. `beatsPerSecond` turns beats into real seconds for the sentence. */
  s.result = beatsPerSecond => {
    const kept = s.bag - s.owe;
    const money = Math.max(0, Math.min(1, kept / level.par));
    const clean = Math.max(0, 1 - s.falls * 0.2);
    return {
      kept, borrowed: level.owe, grown: s.grown, got: s.got, billed: s.billed, fees: s.fees, rode: s.rode,
      score: Math.round(10 + 70 * money + 20 * clean),
      stars: level.stars.filter(n => kept >= n).length, tip: advice(s, level, kept),
      line: sentence(s, kept, Math.round((s.freeAt < 0 ? s.t : s.freeAt) / beatsPerSecond)),
    };
  };
  return s;
}

const coins = n => `${n} ${n === 1 ? 'coin' : 'coins'}`;

/** The one change that would help most next time. After three stars, how to use it in real life. */
function advice(s, level, kept) {
  if (kept >= level.stars[2]) return 'Do the same with real money. Pay back what you owe as soon as you can. Once it is paid, it stops growing.';
  if (s.paid < level.owe) return `Take the top road early. It pays the ball, and a ball that is gone stops growing. This time it grew by ${coins(s.grown)}.`;
  if (s.rode) return `Leave the rocket alone. It put ${coins(s.rode)} on the ball.`;
  if (s.fees) return `Take the bottom road just before a bill, so the coins are in your bag. Being short cost you ${coins(s.fees)} in late fees.`;
  if (s.freeAt < 0 || s.grown > level.owe / 2) return `Pay the ball sooner. It grew by ${coins(s.grown)} while you carried it.`;
  return 'You paid off the ball. Now pick up more coins, and tap twice for the 5s.';
}

/** One true sentence about the choice that mattered most. */
function sentence(s, kept, seconds) {
  const end = kept < 0 ? `you still owe ${-kept}` : `you kept ${kept}`;
  if (s.rode) return `The rocket put ${coins(s.rode)} on the ball, the ball grew by ${coins(s.grown)} in all, and ${end}.`;
  if (s.fees) return `You were ${coins(s.short)} short for a bill, so that went on the ball with ${coins(s.fees)} in late fees, and ${end}.`;
  if (s.freeAt >= 0) return `You covered your bills and paid off the ball in ${seconds} seconds, so it only grew by ${coins(s.grown)} and ${end}.`;
  return `You still owed money for all ${seconds} seconds, so the ball grew by ${coins(s.grown)} and ${end}.`;
}
