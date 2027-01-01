/** Unit Price Slice: packs fly up, slice the ones that cost less each, keep what you do not spend. The rules are in sim.js. */
import { createSim, each, amount, NAMES, WIDE, HIGH } from './sim.js';
import { makeArt, packKey } from './art.js';
import { makeAudio } from './audio.js';
import { C, MOODS, random, drawRunner, dress, makeBits, shell, warm } from '../shared.js';

export const info = { id: 'unit-price-slice', name: 'Unit Price Slice', place: 'market', skill: 'value' };

const RELAXED = 0.75, STEP = 1 / 32;
const { min, max, abs, sin, cos, ceil, exp, hypot, atan2, PI } = Math;
const PARTY = [C.sun, C.coral, C.teal, C.purple, C.green, C.paper];
const JUICE = { apple: ['#ff8d7a', C.red, '#fff0d6'], juice: ['#ffb52e', C.sun, '#ffe9a8'], cupcake: ['#ffb3cc', '#ffdde8', '#c9b3f7'] };
const PURSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11c0-3 4-5 9-5s9 2 9 5v6c0 3-3 5-9 5s-9-2-9-5z" fill="#36a18b"/><path d="M3 11c2 2 5 3 9 3s7-1 9-3" fill="none" stroke="#1f6f61" stroke-width="2"/><circle cx="10" cy="4.500" r="2.200" fill="#ffd24d"/><circle cx="14" cy="4.500" r="2.200" fill="#d9992b"/></svg>';

const TOP = `<div class="mg-pill" data-id="pursePill">${PURSE}<span data-id="purse"></span></div>`;
const GOAL = '<div class="mg-chip" data-id="win"></div>';
const CSS = `
.mg-chip.over{background:#ffd9cf}
.mg .mg-road i{background:${C.ink}}
.mg .mg-tip{top:var(--tip-top);max-width:var(--tip-wide);font-size:21px;padding:8px 16px}
@media (max-height:480px){.mg .mg-tip{font-size:16px;padding:5px 12px}}
`;
const spareText = n => n < 0 ? `Over by $${-n}` : `To spare $${n}`;

/** Starts the game inside `el`, which fills the screen. Returns a function that stops it. */
export function start(el, { level, look, relaxed = false, calm = false, sound = true, seed = 1, done = () => {}, leave }) {
  const speed = level.bpm / 60 * (relaxed ? RELAXED : 1); // beats in a second
  const sh = shell(el, { title: info.name, cta: 'Tap to start', top: TOP, goal: GOAL, css: CSS, money: '$', level, speed, sound, seed, done, leave, makeAudio });
  const { root, ui, g, play, tip } = sh;
  const chance = random(seed ^ 0x5bd1), colors = dress(look), bits = makeBits(calm, chance), { spray, say } = bits;
  const total = level.orders.reduce((n, o) => n + o.waves.length, 0), budget = level.orders.reduce((n, o) => n + o.need * o.usual, 0);

  // ---- the state of this round, apart from the rules
  let sim, mode = 'ready', spare = 0, wait = 0, hold = 0, art = null, skies = {};
  let W = 0, H = 0, T = 40, midX = 0, counterY = 0, spots = null;
  let waves = 0, inCrate = 0, full = false, stamped = 0, slide = 0, slideTo = 0, crateHit = 0, item = '', signHit = 0, moodAt = -9, mood = 'day', oldMood = 'day';
  let shake = 0, joy = 0, sad = 0, cheer = false, sway = 0, swayTo = 0, swiped = false;
  let picked = -1, keys = false, steer = false, hop = 0;

  // Everything that comes and goes is reused, so nothing is created while playing.
  const loose = Array.from({ length: 80 }, () => ({ on: false, x0: 0, y0: 0, x1: 0, y1: 0, age: 0, life: 1, lift: 0, item: '', turn: 0, fits: true, small: false })); let nextLoose = 0;
  const halves = Array.from({ length: 10 }, () => ({ on: false, x: 0, y: 0, age: 0, angle: 0, art: null, good: true })); let nextHalf = 0;
  const blade = Array.from({ length: 16 }, () => ({ x: 0, y: 0, at: -9 })); let tipOfBlade = 0;

  const reset = () => {
    sim = createSim(level, seed, relaxed);
    mode = 'ready'; spare = sh.song = sh.next = wait = hold = 0; waves = inCrate = stamped = crateHit = signHit = shake = joy = sad = sway = swayTo = 0;
    full = cheer = swiped = false; slide = slideTo = 0; item = level.orders[0].item; mood = oldMood = level.moods?.[0] || 'day'; moodAt = -9; picked = -1; keys = steer = false;
    bits.clear(); for (const list of [loose, halves]) for (const o of list) o.on = false; for (const b of blade) b.at = -9;
    const crates = level.orders.length;
    ui.startLine.textContent = `Fill ${crates} crates for a party. Your $${budget} just covers the usual prices.`;
    ui.goalLine.textContent = `Slice packs that beat the usual price of one. To win, finish with $${level.stars[0]} to spare.`;
    hud(true);
  };

  let hudPurse = -1, hudSpare = null;
  const hud = force => {
    if (force || hudPurse !== sim.purse) { hudPurse = sim.purse; ui.purse.textContent = `$${sim.purse}`; ui.pursePill.setAttribute('aria-label', `$${sim.purse} in your purse`); }
    const have = sim.at < 0 ? 0 : sim.spare;
    if (force || hudSpare !== have) {
      hudSpare = have; const lit = sh.light(have), more = level.stars[0] - have;
      ui.mine.textContent = spareText(have); ui.minePill.className = have < 0 ? 'mg-chip over' : 'mg-chip';
      ui.win.textContent = more > 0 ? `$${more} to go` : 'Winning ✓'; ui.win.className = more > 0 ? 'mg-chip' : 'mg-chip ok';
      ui.minePill.setAttribute('aria-label', `${spareText(have)} if the rest costs the usual price. ${lit} of ${level.stars.length} stars`);
    }
    ui.road.style.transform = `scaleX(${(waves / total).toFixed(3)})`;
  };

  /** Words beside a pack, kept inside the space the packs fly in. */
  const tell = (text, x, y, color, size, life) => { const room = max(0, 4.4 - text.length * size * 0.29); say(text, max(-room, min(room, x)), y, color, size, life); };

  /** Sends one item flying from a pack or the sign to its place in the crate. */
  const toss = (x, y, name, delay, slot, fits) => {
    const o = loose[nextLoose++ % loose.length], to = art.pile[min(slot, art.pile.length - 1)];
    o.on = true; o.item = name; o.age = -delay; o.life = 0.46 + chance() * 0.14; o.x0 = x + (chance() - 0.5) * 1.6; o.y0 = y + (chance() - 0.5) * 1.2; o.fits = fits; o.turn = (chance() - 0.5) * 8;
    o.x1 = spots.crate[0] + (fits ? to.x : (chance() < 0.5 ? -1 : 1) * 2.4); o.y1 = spots.crate[1] + (fits ? to.y : 2.4); o.lift = 0.6 + chance() * 1.4;
  };

  const happen = ({ type, a, b }) => {
    if (type === 'order') {
      item = sim.order.item; full = false; inCrate = 0; stamped = 0; slide = a ? 1 : 0; slideTo = 0; signHit = 1; play('order');
      const next = level.moods?.[a] || mood; if (next !== mood) { oldMood = mood; mood = next; moodAt = sim.t; }
    } else if (type === 'wave') { waves++; picked = -1; hop = sim.t; for (const p of a) p.seen = false; }
    else if (type === 'cut') cut(a);
    else if (type === 'fell') {
      if (a.good) { play('missed'); tell(`Missed! ${each(a)} each`, a.x, 1, C.paper, 0.6, 1.2); } else { play('phew'); tell(`Phew! ${each(a)} each`, a.x, 1, '#c9f0c2', 0.6, 1.2); }
    } else if (type === 'poor') { play('poor'); tell('Not enough money', a.x, a.y + 1.4, C.paper, 0.6, 1); }
    else if (type === 'full') { if (a) say(`${a} did not fit`, spots.crate[0], spots.crate[1] + 4.4, C.coral, 0.62, 1.5); }
    else if (type === 'close') {
      for (let i = 0; i < a; i++) toss(spots.sign[0], spots.sign[1] + 2.5, item, 0.1 + i * 0.04, sim.order.need - a - b + i, true);
      if (a) { signHit = 1; play('pay'); tell(`${a} more for $${a * sim.order.usual}`, spots.sign[0], spots.sign[1] + 4.6, C.paper, 0.6, 1.5); }
      if (b) { play('poor'); tell(`Out of money! ${b} short`, spots.crate[0], spots.crate[1] + 3.6, C.coral, 0.6, 2); }
      full = !b; stamped = -0.75 - a * 0.04;
    } else if (type === 'done') finish();
  };

  let stroke = 0;
  const cut = p => {
    const from = blade[(tipOfBlade + blade.length - 1) % blade.length], to = blade[tipOfBlade], h = halves[nextHalf++ % halves.length];
    h.on = true; h.x = p.x; h.y = p.y; h.age = 0; h.good = p.good; h.art = art.packs[packKey(p)]; h.angle = keys || hypot(to.x - from.x, to.y - from.y) < 0.05 ? -0.7 : atan2(to.y - from.y, to.x - from.x);
    const start = sim.order.need - sim.left - p.fits;
    for (let i = 0; i < p.count; i++) toss(p.x, p.y, p.item, i * 0.028, start + i, i < p.fits);
    spray(18, p.x, p.y, 0, 2, 13, JUICE[p.item], 0.3, 0.7); swiped = true;
    // The price of one is always shown, with a tick or a cross, so the color is never the only clue.
    tell(`${each(p)} each ${p.good ? '✓' : '✗'}`, p.x, p.y + 0.7, p.good ? C.sun : C.coral, 0.78, 1.25);
    say(p.gain < 0 ? `−$${-p.gain}` : `+$${p.gain}`, p.x, p.y - 0.4, C.paper, 0.66, 1.25);
    if (p.good) {
      play('good', sim.streak); joy = 0.7; stroke++; spray(10, p.x, p.y, 0, 3, 11, PARTY, 0.18, 0.8, 2, 6);
      if (!calm) { hold = 0.045; shake = max(shake, 0.2); }
      if (stroke > 1) { play('double'); say(stroke === 2 ? 'Double!' : 'Triple!', 0, 1.8, C.sun, 1.2, 1.1); if (!calm) hold = 0.09; }
      else if (sim.streak > 2) say(`${sim.streak} in a row!`, 0, 1.8, C.paper, 0.75, 0.9);
    } else { play('bad'); sad = 0.8; if (!calm) shake = max(shake, 0.45); }
  };

  const finish = () => {
    mode = 'card'; sh.audio?.duck(0);
    const r = sim.result(); cheer = r.stars > 0; play(r.stars ? 'win' : 'end');
    if (cheer) { spray(30, 0, 5, 0, 7, 14, PARTY, 0.26, 1.3); }
    const rows = [['You started with', `$${budget}`], ['Packs you sliced', `−$${r.spent}`]];
    if (r.topped) rows.push(['The rest, at the usual price', `−$${r.topped}`]);
    if (r.missing) rows.push(['Still needed', `${r.missing} more`]);
    sh.finish(r, { heading: r.stars ? 'Level beaten!' : `$${level.stars[0] - r.kept} more to beat it`, unit: 'to spare', rows, total: r.kept < 0 ? ['Over by', `$${-r.kept}`] : ['Yours to keep', `$${r.kept}`] });
  };

  // ---- hints, each shown the first time something new comes up
  const first = level.orders[0], teach = level.orders.findIndex(o => o.waves.some(w => w.some(p => p[2])));
  const hint = () => {
    if (sim.phase !== 'run' || !sim.order) return `The usual price is $${first.usual} for one ${NAMES[first.item][0]}.`;
    if (sim.resting) return '';
    if (!sim.packs.length) return sim.at && waves === level.orders.slice(0, sim.at).reduce((n, o) => n + o.waves.length, 0) ? `New crate! Now the usual price is $${sim.order.usual} each.` : waves ? '' : `The usual price is $${first.usual} for one ${NAMES[first.item][0]}.`;
    const p = sim.packs[0];
    if (sim.at === 0 && waves <= 2 && p.state === 'up') return p.good ? `${amount(p.count, item)} for $${p.price} is ${each(p)} each. Good deal, slice it!` : `${amount(p.count, item)} for $${p.price} is ${each(p)} each. Let it fall!`;
    if (sim.at === 0 && waves === 3) return `Slice only what costs less than $${first.usual} each.`;
    if (sim.at === teach && sim.packs.some(q => q.sale) && waves <= saleWave) return 'SALE! Is it really? Check the price of one.';
    return '';
  };
  const saleWave = 1 + level.orders.flatMap(o => o.waves).findIndex(w => w.some(p => p[2]));

  // ---- time
  const update = dt => {
    if (hold > 0) { hold -= dt; return; }
    if (mode === 'count') {
      const before = ceil(wait / 0.4); wait -= dt; const now = ceil(wait / 0.4);
      if (now !== before && now > 0) { tip(String(now)); play('count'); }
      if (wait <= 0) { mode = 'run'; sh.audio?.duck(1); }
      return;
    }
    if (mode === 'run') {
      spare += dt * speed;
      while (spare >= STEP && mode === 'run') {
        spare -= STEP; sim.step(STEP);
        for (const e of sim.events) happen(e);
        sim.events.length = 0;
      }
      if (mode === 'run') {
        sh.song = sim.t + spare; tip(hint());
        sim.packs.forEach((p, i) => { if (!p.seen && sim.t >= p.at + 0.3) { p.seen = true; play('up', i); spray(5, p.x, 0.2, 0, 4, 4, ['#f3dcae', C.paper], 0.2, 0.4, 1, 6); } });
        if (keys && !steer && sim.t - hop > (relaxed ? 2 : 1.5)) { hop = sim.t; choose(1); }
      }
    }
    if (stamped < 0 && (stamped += dt) >= 0) { stamped = 0.001; if (!full) return; play('full'); crateHit = 1; if (!calm) shake = max(shake, 0.4); spray(16, spots.crate[0], spots.crate[1] + 1.5, 0, 5, 10, PARTY, 0.22, 0.9); }
    else if (stamped > 0) { stamped += dt; if (stamped > 0.8 && sim.at + 1 < level.orders.length) slideTo = -1; }
    slide += (slideTo - slide) * min(1, dt * 9);
    crateHit *= exp(-dt * 9); signHit *= exp(-dt * 3.5); shake *= exp(-dt * 10); joy = max(0, joy - dt); sad = max(0, sad - dt); sway += (swayTo - sway) * min(1, dt * 3);
    for (const o of loose) if (o.on && (o.age += dt) > o.life) {
      if (o.fits) { o.on = false; if (inCrate < sim.order.need) inCrate++; crateHit = min(1, crateHit + 0.3); play('drop', inCrate); }
      else { o.fits = true; o.on = false; play('bounce'); spray(2, o.x1, o.y1, o.x1 > spots.crate[0] ? 3 : -3, 3, 3, JUICE[o.item], 0.3, 0.6); }
    }
    for (const h of halves) if (h.on && (h.age += dt) > 0.75) h.on = false;
    bits.update(dt);
  };

  // ---- drawing
  const put = (s, x, y, sx = 1, sy = sx) => g.drawImage(s.c, x - s.ox * T * sx, y - s.oy * T * sy, s.w * T * sx, s.h * T * sy);
  const turned = (s, x, y, turn, k = 1, ky = k) => { g.save(); g.translate(x, y); g.rotate(turn); put(s, 0, 0, k, ky); g.restore(); };
  const band = (s, at, bottom) => { const w = s.w * T, h = s.h * T; for (let x = -(((at * T) % w) + w) % w; x < W; x += w) g.drawImage(s.c, x, bottom - h, w + 0.5, h); };
  const X = x => midX + x * T, Y = y => counterY - y * T;
  const pose = { swing: 0, lean: 0, air: false, bag: 0.3, cheer: false };

  const draw = () => {
    if (!art) return;
    const t = sh.time, beat = mode === 'run' ? sim.t + spare : sim.t, pulse = calm || mode !== 'run' ? 0 : (1 - (sh.song % 1)) ** 3, heat = min(1, sim.streak / 6);
    g.setTransform(sh.unit, 0, 0, sh.unit, 0, 0);
    const turn = min(1, max(0, (sim.t - moodAt) / 4)); g.fillStyle = skies[oldMood]; g.fillRect(0, 0, W, H); if (turn > 0) { g.globalAlpha = turn; g.fillStyle = skies[mood]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    g.save();
    if (shake > 0.01) g.translate(sin(t * 71) * shake * T * 0.2, cos(t * 57) * shake * T * 0.2);

    // The island leans a little the way you swipe, far things less than near ones. The clouds and a boat keep moving.
    const land = counterY - 0.1 * T, drift = calm ? 0 : t;
    put(art.sunDisc, W * 0.8 - sway * 0.1 * T, land - (7.6 - sim.at * 1.6) * T);
    for (let i = 0; i < 5; i++) { const w = W + 6 * T; put(art.cloud, w - ((drift * 7 + sway * 0.15 * T + i * w * 0.23) % w) - 3 * T, land - (6 + (i * 2.7) % 5) * T, 0.6 + (i % 3) * 0.2); }
    g.fillStyle = '#7fd0dc'; g.fillRect(-40, land - 2.5 * T, W + 80, 3 * T); band(art.far, 3 + sway * 0.12, land - 1.9 * T);
    g.fillStyle = '#69c6d5'; g.fillRect(-40, land - 1.92 * T, W + 80, 2 * T);
    { const w = W + 4 * T; put(art.boat, ((drift * 11 + W * 0.3) % w) - 2 * T - sway * 0.2 * T, land - 1.35 * T + (calm ? 0 : sin(t * 1.7) * 0.04 * T), 0.7); }
    band(art.hills, 9 + sway * 0.3, land - 0.7 * T); band(art.town, 2 + sway * 0.6, land + 0.02 * T);
    g.fillStyle = MOODS[oldMood].tint; g.globalAlpha = 1 - turn; g.fillRect(-40, -40, W + 80, land + 42); g.fillStyle = MOODS[mood].tint; g.globalAlpha = turn; g.fillRect(-40, -40, W + 80, land + 42); g.globalAlpha = 1;
    if (spots.flags) for (let x = midX - 6 * T * ceil(midX / (6 * T)); x < W; x += 6 * T) put(art.flags, x, spots.flags + (calm ? 0 : sin(t * 1.5) * 0.05 * T), 1);

    // ---- packs
    for (let i = 0; i < sim.packs.length; i++) {
      const p = sim.packs[i]; if (p.state !== 'up' || beat < p.at) continue;
      const up = min(1, (beat - p.at) / 1.5), stretch = calm ? 0 : up < 1 ? (1 - up) * 0.16 : beat > p.drop ? 0.08 : 0, bob = calm || up < 1 ? 0 : sin(t * 2.6 + p.id) * 0.07, tempt = p.sale && !calm ? sin(t * 9) * 0.05 : 0;
      if (keys && i === picked) put(art.glow, X(p.x), Y(p.y + bob));
      turned(art.packs[packKey(p)], X(p.x), Y(p.y + bob), (calm ? 0 : sin(t * 1.9 + p.id * 2) * 0.05) + tempt, 1 - stretch * 0.6 + pulse * 0.02, 1 + stretch + pulse * 0.02);
    }
    for (const h of halves) if (h.on) {
      const k = h.age, fall = (h.good ? 2 : -1.5) * k - 15 * k * k, wide = 3 * T;
      g.globalAlpha = min(1, (0.75 - k) * 4);
      for (const side of [-1, 1]) {
        g.save(); g.translate(X(h.x + side * (h.good ? 2.6 : 1.4) * k * abs(sin(h.angle)) ), Y(h.y + fall - side * 1.2 * k * abs(cos(h.angle)))); if (!calm) g.rotate(side * k * 1.8);
        g.save(); g.rotate(-h.angle); g.beginPath(); g.rect(-wide, side * (sin(h.angle) < 0 ? -1 : 1) > 0 ? 0 : -wide, wide * 2, wide); g.restore(); g.clip();
        put(h.art, 0, 0); g.restore();
      }
      g.globalAlpha = 1;
    }

    // ---- the ground, the stall, the sign and the crate
    g.fillStyle = '#7cc968'; g.fillRect(-40, counterY + 0.6 * T, W + 80, 1.4 * T); g.fillStyle = '#f0d9a0'; g.fillRect(-40, counterY + 1.75 * T, W + 80, H); g.fillStyle = '#e6c98a'; for (let y = counterY + 2.6 * T, k = 0; y < H; y += 1.05 * T, k++) for (let x = midX % (2.4 * T) - 2.4 * T + (k % 2) * 1.2 * T; x < W; x += 2.4 * T) g.fillRect(x, y, 1.5 * T, 0.1 * T);
    put(art.stall, midX, counterY);
    const [sx, sy] = spots.sign, [cx, cy] = spots.crate, [hx, hy] = spots.hero, sk = spots.size;
    put(art.shadow, X(sx), Y(sy), 1.2 * sk); turned(art.signs[item], X(sx), Y(sy), calm ? 0 : sin(signHit * 14) * signHit * 0.12, (1 + signHit * 0.08) * sk);
    const jump = calm ? 0 : joy > 0 ? abs(sin(joy * 9)) * 0.35 : cheer ? abs(sin(t * 6)) * 0.3 : 0;
    put(art.shadow, X(hx), Y(hy), 0.75);
    g.save(); g.translate(X(hx), Y(hy + jump)); g.scale(T * 1.6, T * 1.6); pose.cheer = joy > 0 || cheer; pose.air = jump > 0.05; pose.lean = sad > 0 ? -0.16 : calm ? 0 : sin(t * 2) * 0.03; drawRunner(g, colors, pose); g.restore();
    const cxx = X(cx) + slide * (W * 0.5 + 4 * T), squash = calm ? 0 : crateHit * 0.05;
    put(art.shadow, cxx, Y(cy), 2.4); put(art.crateBack, cxx, Y(cy), 1 + squash, 1 - squash);
    for (let i = 0; i < inCrate; i++) { const o = art.pile[i]; turned(art.items[item], cxx + o.x * T, Y(cy + o.y), o.turn, 0.62); }
    put(art.crateFront, cxx, Y(cy), 1 + squash, 1 - squash);
    if (sim.order || mode === 'ready') { g.font = sh.font(0.72 * T); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 0.16 * T; g.strokeStyle = '#7a4a22'; const need = sim.order ? sim.order.need : first.need; if (need !== labelNeed || inCrate !== labelHas) { labelNeed = need; labelHas = inCrate; label = `${inCrate} of ${need}`; } g.strokeText(label, cxx, Y(cy + 0.6)); g.fillStyle = C.paper; g.fillText(label, cxx, Y(cy + 0.6)); }
    if (full && stamped > 0) { const k = calm ? 1 : 1 + max(0, 1 - stamped * 7) * 1.2; put(art.lid, cxx, Y(cy + 2.75)); put(art.stamp, cxx, Y(cy + 0.66), k); }
    for (const o of loose) if (o.on && o.age > 0) { const k = o.age / o.life, e = k * k; turned(art.items[o.item], X(o.x0 + (o.x1 - o.x0) * k), Y(o.y0 + (o.y1 - o.y0) * e + sin(k * PI) * o.lift), calm ? 0 : o.turn * k, 0.85 - k * 0.2); }

    bits.draw(g, T, X, Y);
    drawBlade(t, heat);
    // Until the first slice, a hand shows how.
    if (!swiped && sim.at === 0 && waves === 1 && mode === 'run' && sim.packs[0]?.state === 'up' && beat > sim.packs[0].at + 1) {
      const p = sim.packs[0], k = (t * 0.8) % 1, e = k * k * (3 - 2 * k), hxx = X(p.x - 2.4 + e * 4.8), hyy = Y(p.y - 1.2 + e * 2.2);
      g.globalAlpha = min(1, sin(k * PI) * 2); g.strokeStyle = C.paper; g.lineCap = 'round'; g.lineWidth = 0.16 * T; g.beginPath(); g.moveTo(X(p.x - 2.4), Y(p.y - 1.2)); g.lineTo(hxx, hyy); g.stroke(); put(art.finger, hxx, hyy); g.globalAlpha = 1;
    }
    g.restore();
    bits.drawWords(g, T, W, X, Y, sh.font);
    hud(false);
  };
  let label = '', labelNeed = -1, labelHas = -1;

  /** The blade: a white streak that narrows behind your finger and warms up with the streak. */
  const drawBlade = (t, heat) => {
    g.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < blade.length; i++) {
      const a = blade[(tipOfBlade + i) % blade.length], b = blade[(tipOfBlade + i + 1) % blade.length], age = (t - b.at) / 0.17;
      if (age > 1 || a.at < 0 || b.at < 0 || b.first) continue;
      g.strokeStyle = pass ? C.paper : heat > 0.6 ? C.coral : heat > 0.3 ? C.sun : C.sea; g.lineWidth = (pass ? 0.17 : 0.34) * T * (1 - age); g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(b.x), Y(b.y)); g.stroke();
    }
  };

  // ---- size and input
  const layout = (w, h) => {
    W = w; H = h; midX = W / 2;
    const wide = W > H * 1.15, top = ui.pursePill.getBoundingClientRect().bottom - root.getBoundingClientRect().top + (wide ? 6 : 58), under = wide ? 2.2 : 5.9;
    T = max(18, min(W / (wide ? 22 : WIDE), (H - top) / (HIGH + under)));
    // Spare room goes half above the packs and half below the crate.
    const room = H - top - (HIGH + under) * T; counterY = Math.round(top + HIGH * T + max(0, room) * 0.4);
    spots = wide ? { crate: [-8.1, -1.9], sign: [8.3, -1.9], hero: [5.75, -1.9], size: 1, flags: 0 } : { crate: [-0.75, -5.4], sign: [2.75, -5.5], hero: [-3.7, -5.5], size: 0.92, flags: top - 0.1 * T };
    root.style.setProperty('--tip-top', `${counterY + 0.15 * T}px`); root.style.setProperty('--tip-wide', wide ? `${10 * T}px` : '88%');
    art = makeArt(T, sh.unit, seed, sh.face, level);
    for (const [name, m] of Object.entries(MOODS)) { const k = skies[name] = g.createLinearGradient(0, 0, 0, counterY); k.addColorStop(0, m.sky[0]); k.addColorStop(0.55, m.sky[1]); k.addColorStop(0.88, m.sky[2]); }
    warm(g, art);
    // The marks come from another font on most phones. Finding it takes a moment, so do it now and not on the first slice.
    g.font = sh.font(0.78 * T); for (const c of ['✓', '✗']) { g.strokeText(c, 0, 0); g.fillText(c, 0, 0); }
  };

  let down = false, lastX = 0, lastY = 0, gone = 0, boxX = 0, boxY = 0, swishAt = 0;
  const mark = (x, y, isFirst) => { tipOfBlade = (tipOfBlade + 1) % blade.length; const b = blade[tipOfBlade]; b.x = x; b.y = y; b.at = sh.time; b.first = isFirst; };
  const tile = e => { lastTile.x = (e.clientX - boxX - midX) / T; lastTile.y = (counterY - (e.clientY - boxY)) / T; return lastTile; };
  const lastTile = { x: 0, y: 0 };
  const strike = (x0, y0, x1, y1) => { if (mode !== 'run') return; sim.slice(x0, y0, x1, y1); for (const e of sim.events) happen(e); sim.events.length = 0; };
  const onDown = e => {
    const box = root.getBoundingClientRect(); boxX = box.left; boxY = box.top; keys = false; stroke = 0; down = true; gone = 0;
    const p = tile(e); lastX = p.x; lastY = p.y; mark(p.x, p.y, true);
  };
  const onMove = e => {
    if (!down || e.isPrimary === false) return;
    const p = tile(e), far = hypot(p.x - lastX, p.y - lastY); if (far < 0.12) return;
    gone += far; swayTo = calm ? 0 : max(-2, min(2, p.x * 0.4)); mark(p.x, p.y, false);
    if (gone > 1.5 && sh.time - swishAt > 0.25) { swishAt = sh.time; play('swish'); }
    strike(lastX, lastY, p.x, p.y); lastX = p.x; lastY = p.y;
  };
  // A tap works too: it slices the pack under the finger.
  const onUp = () => { if (down && gone < 0.12 && mode === 'run') strike(lastX, lastY, lastX, lastY); down = false; swayTo = 0; };

  /** Keys: the ring hops from pack to pack by itself, or with the arrows, and the space bar slices. */
  const choose = way => {
    const n = sim.packs.length; for (let i = 0; i < n; i++) { picked = ((picked < 0 && way < 0 ? 0 : picked) + way + n * 2) % n; if (sim.packs[picked].state === 'up') return; }
    picked = -1;
  };
  const onKey = code => {
    if (mode !== 'run') return;
    const fresh = !keys; keys = true; stroke = 0;
    if (code === 'ArrowLeft' || code === 'ArrowRight') { steer = true; const way = sim.packs.length && sim.packs[0].x > sim.packs[sim.packs.length - 1].x ? -1 : 1; choose(code === 'ArrowRight' ? way : -way); return; }
    // The first press only shows the ring, so nothing is bought by surprise.
    if (fresh || picked < 0 || !sim.packs[picked] || sim.packs[picked].state !== 'up') { choose(1); hop = sim.t; return; }
    const p = sim.packs[picked]; sim.buy(p); for (const e of sim.events) happen(e); sim.events.length = 0; choose(1); hop = sim.t;
  };

  let passed = 0; for (const o of level.orders.slice(0, -1)) { passed += o.waves.length; const i = document.createElement('i'); i.style.left = `${passed / total * 100}%`; ui.road.parentNode.append(i); }
  return sh.open({
    mode: () => mode, layout, reset, update, draw,
    begin() { mode = 'run'; },
    singing: () => mode === 'run',
    note: (n, at) => sh.audio.tick(n, at, min(1, sim.streak / 6), sim.resting),
    keys: ['Space', 'ArrowLeft', 'ArrowRight'], down: onDown, move: onMove, up: onUp, key: onKey,
    resumed() { if (mode === 'run') { mode = 'count'; wait = 1.2; tip('3'); sh.audio?.duck(0); sh.catchUp(); } },
  });
}
