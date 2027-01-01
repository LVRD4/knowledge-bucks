/** Debt Drag: pull the ball, choose where your coins go, get free. The rules are in sim.js. */
import { createSim, weightOf, TILES, STEP, DECK, BAR, TRAIL } from './sim.js';
import { makeArt } from './art.js';
import { makeAudio } from './audio.js';
import { C, MOODS, random, drawRunner, dress, makeBits, shell, signed, warm } from '../shared.js';

export const info = { id: 'debt-drag', name: 'Debt Drag', place: 'bank', skill: 'credit' };

const RELAXED = 0.75; // relaxed mode plays the same level at three quarters speed
const { min, max, abs, sin, cos, floor, ceil, exp, PI } = Math;

const BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l-2 5h-4z" fill="#a86a10"/><circle cx="12" cy="14.5" r="8.5" fill="#a86a10"/><path d="M12 10v9M7.5 14.5h9" stroke="#ffd24d" stroke-width="2.6" stroke-linecap="round"/></svg>';
const BALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18.500" cy="5" r="3.2" fill="none" stroke="#8fabc4" stroke-width="2.4"/><circle cx="10.500" cy="14" r="8.500" fill="#5f7f9b"/><circle cx="8" cy="11" r="2.300" fill="#c9dbea"/></svg>';

const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12 12 2l11 10z" fill="#e23d3a"/><path d="M4 12h16v10H4z" fill="#17324a"/><path d="M10 15h4v7h-4z" fill="#fff"/></svg>';
const CSS = `
.mg-owe{background:${C.ink};color:#fff}
.mg-pips{display:flex;gap:4px;margin-left:3px}
.mg-pips i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.28)}
.mg-pips i.on{background:${C.coral}}
`;

const TOP = `
  <div class="mg-pill" data-id="bagPill">${BAG}<span data-id="bag">0</span></div>
  <div class="mg-pill mg-owe" data-id="owePill">${BALL}<span data-id="owe">0</span><span class="mg-pips"><i></i><i></i><i></i><i></i></span></div>`;
const GOAL = `<div class="mg-chip" data-id="bill" hidden>${HOUSE}<span data-id="billText"></span></div>`;

/** Starts the game inside `el`, which fills the screen. Returns a function that stops it. */
export function start(el, { level, look, relaxed = false, calm = false, sound = true, seed = 1, done = () => {}, leave }) {
  const speed = level.bpm / 60 * (relaxed ? RELAXED : 1); // beats in a second
  const sh = shell(el, { title: info.name, cta: 'Tap to run', top: TOP, goal: GOAL, css: CSS, level, speed, sound, seed, done, leave, makeAudio });
  const { root, ui, g, face, play, tip } = sh, pips = [...root.querySelectorAll('.mg-pips i')];
  const chance = random(seed ^ 0x5bd1), colors = dress(look), bits = makeBits(calm, chance), { spray, say } = bits;

  const moods = level.moods || [[0, 'day']];

  // ---- the state of this round, apart from the rules
  let sim, mode = 'ready', spare = 0, clock = 0, hold = 0, wait = 0;
  let W = 0, H = 0, T = 30, heroX = 0, groundY = 0, art = null, skies = {};
  let squash = 0, squashV = 0, ballY = 0, ballV = 0, ballR = 0.6, ballHit = 0, ballSpin = 0, shake = 0, coast = 0;
  let streak = 0, streakAt = -9, rewindFrom = 0, showBag = 0, showOwe = 0, moved = 0, toMove = 0, free = false, cheer = false;
  let label = '';
  let ballOff = -1.4, tilt = 0, camLift = 0, thumb = false, flip = 0;

  // Everything that comes and goes is reused, so nothing is created while running.
  const flying = Array.from({ length: 24 }, () => ({ on: false, x: 0, y: 0, age: 0, pay: false, big: false })); let fly = 0;
  const trail = Array.from({ length: 9 }, () => ({ x: 0, y: -99 })); let trailAt = 0, trailBeat = 0;

  const IRON = ['#3b5a75', '#5f7f9b', '#17324a'], PARTY = [C.sun, C.coral, C.teal, C.purple, C.green, C.paper];

  const viewBeat = () => mode === 'run' ? max(0, sim.t - STEP + spare) : sim.t;
  const heroWorld = () => sim.map.place(viewBeat()) + coast;
  const ballX = () => heroWorld() + ballOff;
  const radius = owe => owe <= 0 ? 0 : 0.3 + 0.0155 * min(owe, 54);
  /** Behind you on the road, ahead of you downhill, under you in the air. */
  const ballSpot = () => sim.mode !== 'run' ? -0.12 : sim.roll ? 1.15 + ballR : -0.75 - ballR;
  const light = () => sim.owe === 0 ? 1 : max(0, 0.72 - weightOf(sim.owe) * 0.9);

  // ---- a round
  const reset = () => {
    sim = createSim(level);
    mode = 'ready'; spare = sh.song = sh.next = hold = wait = 0; squash = squashV = ballY = ballV = ballHit = shake = coast = 0;
    ballR = radius(level.owe); showBag = 0; showOwe = level.owe; label = String(level.owe); free = cheer = false; streak = 0; trailBeat = 0; ballOff = -0.75 - ballR; tilt = camLift = 0;
    bits.clear(); for (const o of flying) o.on = false;
    for (const p of trail) p.y = -99;
    flip = 0;
    ui.startLine.textContent = `You owe ${level.owe} coins. The ball grows until you pay it off.`; ui.goalLine.textContent = `To win, finish with ${level.stars[0]} that are yours.`;
    hud(true);
  };
  let hudShow = false, hudNeed = -1, hudBill = null, hudBag = -1, hudOwe = -1, hudPip = -1, hudMine = null;
  const hud = force => {
    if (force || hudBag !== showBag) { hudBag = showBag; ui.bag.textContent = showBag; ui.bagPill.setAttribute('aria-label', `${showBag} coins in your bag`); }
    if (force || hudOwe !== showOwe) { hudOwe = showOwe; label = String(showOwe); ui.owe.textContent = showOwe || 'Free'; pips[0].parentNode.hidden = !showOwe; ui.owePill.setAttribute('aria-label', `You owe ${showOwe} coins`); }
    const mine = showBag - showOwe;
    if (force || mine !== hudMine) {
      hudMine = mine; ui.mine.textContent = `Yours ${signed(mine)}`; const lit = sh.light(mine);
      ui.minePill.setAttribute('aria-label', `${mine} coins are really yours: your bag take away what you owe. ${lit} of 3 stars`);
    }
    const p = showOwe && mode === 'run' ? floor(sim.t) % BAR : -1;
    if (force || p !== hudPip) { hudPip = p; for (let i = 0; i < 4; i++) pips[i].className = i <= p ? 'on' : ''; }
    const bill = level.bills?.[sim.nextBill], show = !!bill && mode !== 'card' && mode !== 'ready', need = bill ? max(0, bill.cost - showBag) : 0;
    if (force || show !== hudShow || (show && (need !== hudNeed || bill !== hudBill))) {
      hudShow = show; hudNeed = need; hudBill = bill; ui.bill.hidden = !show;
      if (show) { ui.billText.textContent = need ? `Bill ${bill.cost}: need ${need}` : `Bill ${bill.cost}: ready ✓`; ui.bill.className = need ? 'mg-chip' : 'mg-chip ok'; }
    }
    ui.road.style.transform = `scaleX(${min(1, sim.t / level.finish).toFixed(3)})`;
  };

  const launchCoin = (x, y, pay, big) => Object.assign(flying[fly++ % flying.length], { on: true, x, y, age: 0, pay, big });

  const happen = ({ type, a, b }) => {
    const x = sim.x, y = sim.y, w = weightOf(sim.owe);
    if (type === 'jump' || type === 'pad') {
      squashV = 7; play(type); spray(type === 'pad' ? 12 : 6, x - 0.1, y + 0.05, -2, 1.6, 3, type === 'pad' ? PARTY : ['#f3dcae', '#fff4d8'], 0.16, 0.4, 1, 5);
    } else if (type === 'hop') {
      squashV = 6; play('hop'); if (!calm) flip = 1;
      spray(9, x, y + 0.05, -1, -2, 6, [C.paper, '#d9f3f8', C.sun], 0.2, 0.4, 1, 3);
    } else if (type === 'land') {
      flip = 0;
      const hard = min(1, a / 14); squashV = -5 - hard * 4 - w * 3; play('land', w);
      spray(5 + w * 7, x, y + 0.05, -1, 1.2, 4 + w * 3, ['#f3dcae', '#fff4d8', '#d9aa62'], 0.17, 0.42, 1, 5); if (!calm) shake = max(shake, 0.12 + w * 0.3);
    } else if (type === 'pay' || type === 'keep') {
      const c = sim.map.coins[a];
      streak = sim.t - streakAt < 0.9 ? streak + 1 : 0; streakAt = sim.t;
      launchCoin(c.x, c.y, type === 'pay', c.worth > 1);
      if (type === 'pay') { ballHit = 1; play('pay', streak); spray(4, ballX() + ballR * 0.5, ballY + ballR * 1.3, 1, 5, 7, IRON, 0.24, 0.6); }
      else { play(c.worth > 1 ? 'big' : 'keep', streak); spray(c.worth > 1 ? 12 : 4, c.x, c.y, 2, 2, 6, [C.sun, '#fff3b8', C.paper], c.worth > 1 ? 0.24 : 0.15, 0.45, 2, 6); if (c.worth > 1) say('+5', c.x + 0.4, c.y + 0.5, C.sun, 1.1); }
      sh.audio?.open(light());
    } else if (type === 'grow') {
      ballHit = -1; play('grow', w); sh.audio?.open(light());
      if (a) { say(`+${a}`, ballX(), ballY + ballR * 2 + 1.1, C.coral, 0.95 + w * 0.4, 1); if (!calm) shake = max(shake, 0.1 + w * 0.25); spray(4 + w * 6, ballX(), ballY + 0.1, 0, 1, 6, ['#d9aa62', '#f3dcae'], 0.2, 0.45, 1, 5); }
    } else if (type === 'free') freed();
    else if (type === 'chained') { free = false; ballR = 0.1; ballY = max(0, y); }
    else if (type === 'roll') { play('roll'); spray(16, x, 0.1, 4, 3, 6, ['#d9aa62', '#f3dcae'], 0.24, 0.6, 1, 5); }
    else if (type === 'fly') { play('fly'); squashV = 5; spray(12, x, 2.4, 0, 2, 6, PARTY, 0.18, 0.7); }
    else if (type === 'drop') { play('drop'); spray(18, x, y + 3, 0, 1, 9, [C.coral, C.purple, C.sun], 0.22, 0.6); }
    else if (type === 'smash') {
      play('smash'); if (!calm) shake = max(shake, 0.6); ballHit = 1; if (a) spray(26, a, 1.4, 8, 6, 13, ['#e08a4c', '#cf7440', '#8f4a2a', '#ffc79e'], 0.42, 0.9);
      for (let i = 0; i < b; i++) launchCoin(a + i * 0.4, 1 + i * 0.7, false, false); say(`+${b}`, a, 3.4, C.sun, 1, 0.8); sh.audio?.open(light());
    } else if (type === 'bill') {
      play(b ? 'late' : 'paid'); for (let i = 0; i < min(8, a - b); i++) launchCoin(x + 1.4 + i * 0.12, 3.6 + i * 0.12, 'bill', false);
      if (b) { say(`${b} short!`, x + 4.6, y + 2.6, C.paper, 0.95, 1.5); say(`+${b + level.fee} owed`, x + 4.6, y + 1.5, C.coral, 1, 1.7); ballHit = -1; } else { say('Paid!', x + 4.2, y + 2, '#8bd873', 1.2, 1.2); spray(14, x + 1.4, 3, 0, 4, 8, PARTY, 0.18, 0.8); }
    } else if (type === 'ride') { play('ride'); if (!calm) shake = 0.5; say(`+${a} owed`, x, y + 3, C.coral, 1.1, 1.5); spray(24, x - 0.5, y, -6, 0, 8, [C.sun, C.coral, C.paper], 0.3, 0.7, 1, 2); sh.audio?.open(1); }
    else if (type === 'rideOver') { spray(16, x, y, 0, 2, 9, ['#b9c8d3', C.paper], 0.3, 0.6, 1, 3); sh.audio?.open(light()); }
    else if (type === 'check') { play('check'); spray(8, x, y + 1.6, 1, 3, 5, PARTY, 0.16, 0.6); }
    else if (type === 'crash') {
      mode = 'crash'; wait = 0.36; play('crash'); sh.audio?.duck(0); if (!calm) { shake = 0.55; }
      spray(16, x, max(0.4, y + 0.6), 0, 5, 9, [colors.top, colors.hair, colors.bag, C.paper], 0.24, 0.6); say(b ? 'We moved it!' : 'Oops!', x, max(1.6, y + 2), C.paper, 0.95, 0.7); rewindFrom = sim.t;
    } else if (type === 'done') settle();
  };
  const freed = () => {
    free = true; play('free'); if (!calm) { hold = 0.08; shake = 0.4; }
    spray(26, ballX(), ballY + 0.5, 1, 7, 11, IRON, 0.36, 0.9); spray(30, heroWorld(), sim.y + 1, 3, 8, 12, PARTY, 0.22, 1.1);
    say('FREE!', heroWorld() + 1.6, sim.y + 3.2, C.sun, 1.7, 1.5);
  };

  // ---- the end: what you owe comes out of your bag
  const settle = () => { mode = 'settle'; wait = sim.owe ? 0.9 : 0.5; toMove = min(sim.bag, sim.owe); moved = 0; };
  const settling = dt => {
    coast = 1.7 * (1 - exp(-(clock += dt) * 3.2));
    if (wait > 0) { wait -= dt; return; }
    if (moved < toMove) {
      moved = min(toMove, moved + max(18, toMove / 1.9) * dt);
      const whole = floor(moved + 1e-6), before = sim.bag - showBag;
      if (whole > before) { showBag = sim.bag - whole; showOwe = sim.owe - whole; ballHit = 1; play('chip', whole); launchCoin(heroWorld() - 0.3, 0.8, true, false); spray(2, ballX(), ballY + ballR, 1, 5, 6, IRON, 0.22, 0.5); }
      if (moved >= toMove) { wait = 0.5; if (!showOwe && sim.owe) freed(); }
      return;
    }
    finish();
  };
  const finish = () => {
    mode = 'card'; sh.audio?.duck(0);
    const r = sim.result(speed); cheer = r.stars > 0; play(r.stars ? 'win' : 'end');
    if (cheer) spray(26, heroWorld(), 2, 0, 9, 12, PARTY, 0.24, 1.2);
    const rows = [['Coins you picked up', r.got], ['Coins you borrowed', -r.borrowed], ['How much the ball grew', -r.grown], ['Bills', -r.billed], ['Late fees', -r.fees], ['Rocket ride', -r.rode]];
    sh.finish(r, { heading: r.stars ? 'Level beaten!' : `${level.stars[0] - r.kept} more to beat it`, unit: 'coins', rows: rows.filter(([, v], i) => i < 3 || v).map(([k, v]) => [k, signed(v)]), total: ['Yours', signed(r.kept)] });
  };

  // ---- time
  const update = dt => {
    if (hold > 0) { hold -= dt; return; }
    if (mode === 'count') {
      const before = ceil(wait / 0.4); wait -= dt; const now = ceil(wait / 0.4);
      if (now !== before && now > 0) { tip(String(now)); play('count'); }
      if (wait <= 0) { tip(''); mode = 'run'; sh.audio?.duck(1); }
      return;
    }
    if (mode === 'run') {
      spare += dt * speed;
      while (spare >= STEP && mode === 'run') {
        spare -= STEP; sim.step();
        for (const e of sim.events) happen(e);
        sim.events.length = 0;
      }
      if (mode === 'run') { sh.song = sim.t + spare; showBag = sim.bag; showOwe = sim.owe; clock = 0; tips(); }
    } else if (mode === 'crash') {
      if ((wait -= dt) <= 0) { sim.retry(); showBag = sim.bag; showOwe = sim.owe; free = sim.owe === 0; ballV = 0; ballY = max(0, sim.y - 1.3 - 2 * ballR); ballOff = ballSpot(); mode = 'rewind'; wait = calm ? 0.12 : 0.3; }
    } else if (mode === 'rewind') {
      if ((wait -= dt) <= 0) { mode = 'run'; if (sim.mode === 'fly') sim.held = thumb; spare = 0; sh.song = sim.t; sh.next = ceil(sh.song * 4); streak = 0; sh.audio?.duck(1); sh.audio?.open(light()); }
    } else if (mode === 'settle') { sh.song += dt * speed; settling(dt); }
    else if (mode === 'card') clock += dt;

    // The runner's squash is a spring. The ball falls, bounces and is hauled up by its chain.
    flip = max(0, flip - dt / 0.36);
    squashV += (-squash * 260 - squashV * 17) * dt; squash += squashV * dt;
    const goal = radius(showOwe); ballR += (goal - ballR) * min(1, dt * 12); ballHit *= exp(-dt * 7);
    if (mode === 'run' || mode === 'settle') {
      ballSpin += dt * speed * TILES / max(0.3, ballR);
      ballOff += (ballSpot() - ballOff) * min(1, dt * 6);
      const bx = ballX(), hy = sim.y, base = ballFloor(bx);
      if (sim.mode !== 'run') { ballY += (max(0, hy - 1.15 - 2 * ballR) - ballY) * min(1, dt * 10); ballV = 0; }
      else {
        // Downhill the ball hops over what is in its way by itself.
        if (sim.roll && ballY < 0.1) for (const list of [sim.map.pits, sim.map.things]) for (const o of list) { const gap = (o.from ?? o.x) - bx - ballR; if (gap > 0 && gap < 0.9) ballV = 13; }
        ballV -= 46 * dt; ballY += ballV * dt;
      }
      if (sim.mode === 'run' && hy - ballY > 0.95) { ballY = hy - 0.95; ballV = max(ballV, 0); }
      if (sim.mode === 'run' && ballY <= base) {
        if (ballV < -5 && !free) { spray(5, bx, base + 0.05, 0, 1.5, 5, ['#d9aa62', '#f3dcae'], 0.2, 0.4, 1, 5); if (!calm) shake = max(shake, weightOf(sim.owe) * 0.3); }
        ballY += (base - ballY) * min(1, dt * 40); ballV = ballV < -5 ? -ballV * 0.28 : 0;
      }
    }
    shake *= exp(-dt * 9);
    tilt += ((sim.roll ? (calm ? 0.07 : 0.2) : 0) - tilt) * min(1, dt * 4);
    const up = sim.mode === 'run' ? min(2, sim.y * 0.18) + (W > H ? max(0, sim.y - 3.5) * 0.6 : 0) : min(2.7, sim.y * 0.42); camLift += (up - camLift) * min(1, dt * (sim.mode === 'run' ? 14 : 5));
    if (mode === 'run' && sim.mode === 'ride') spray(1, heroWorld() - 1.3, sim.y - 0.1, -7, 0, 3, [C.sun, C.coral, '#fff3b8'], 0.34, 0.35, 1, 0);
    bits.update(dt);
    for (const f of flying) if (f.on && (f.age += dt * 4.2) > 1) f.on = false;
    if (mode === 'run' && sim.t - trailBeat > 0.09) { trailBeat = sim.t; const p = trail[trailAt++ % trail.length]; p.x = heroWorld(); p.y = sim.y; }
  };
  const ballFloor = x => {
    if (sim.roll) return 0;
    for (const d of sim.map.decks) if (x > d.from && x < d.to && ballY > DECK - 0.5) return DECK;
    for (const p of sim.map.pits) if (x > p.from + 0.2 && x < p.to - 0.2 && !sim.gone.has(p.id)) return -0.8;
    return 0;
  };
  // Short hints, each shown the first time something new comes up: [from beat, to beat, words].
  const high = level.run.find(r => r[2] === 'sky')?.[0], fork = level.forks[0].at, bill = level.bills?.[0], roll = level.parts?.find(p => p.kind === 'roll'), air = level.parts?.find(p => p.kind === 'fly');
  const HINTS = [
    [1, level.run[0][0] + 0.2, 'Tap to jump!'],
    ...(high ? [[high - 2.4, high + 1, 'Tap again in the air!']] : []),
    [fork - 2.9, fork + 1.6, 'Top road pays the ball. Bottom road fills your bag.'],
    ...(roll ? [[roll.from - 1.5, roll.from + 2, 'Hold on, it’s rolling!']] : []),
    ...(bill ? [[bill.at - 14.4, bill.at - 10.6, `Bill ahead! Will you have ${bill.cost} in your bag?`]] : []),
    ...(air ? [[air.from - 1, air.from + 4, 'Hold to float up. Let go to sink.']] : []),
    ...(level.rocket ? [[level.rocket.at - 3.2, level.rocket.at + 0.4, `Jump for a rocket ride? It adds ${level.rocket.cost} to the ball.`]] : []),
  ];
  const tips = () => { let text = ''; for (const h of HINTS) if (sim.t > h[0] && sim.t < h[1]) text = h[2]; tip(text); };

  // ---- drawing
  const put = (s, x, y, sx = 1, sy = sx) => g.drawImage(s.c, x - s.ox * T * sx, y - s.oy * T * sy, s.w * T * sx, s.h * T * sy);
  const band = (s, at, bottom, grow = 1) => {
    const w = s.w * T, h = s.h * T * grow;
    for (let x = -(((at * T) % w) + w) % w; x < W; x += w) g.drawImage(s.c, x, bottom - h, w + 0.5, h);
  };
  const groundPart = (from, to, cam) => {
    const s = art.ground, k = s.c.width / s.w, top = groundY - 0.06 * T;
    let a = max(from, cam - heroX / T - 1); const end = min(to, cam + (W - heroX) / T + 1);
    while (a < end) {
      const inside = ((a % s.w) + s.w) % s.w, len = min(end - a, s.w - inside);
      if (len < 1e-4) break;
      // The strip is 3.4 tall with its surface 3.06 up, so the grass lines up with the feet.
      g.drawImage(s.c, inside * k, 0.34 * k, len * k, 3.06 * k, heroX + (a - cam) * T, top, len * T + 0.6, 3.06 * T);
      a += len;
    }
  };
  /** One row of sea, `deep` pixels from its lowest dip down, so rows do not paint over each other. */
  const waves = (y, color, height, at, deep) => {
    const step = T * 1.1, off = -((at * T) % (step * 2)); let x = off - step;
    if (y - height * T > H) return;
    g.fillStyle = color; g.fillRect(0, y - 0.5, W, deep + 1); g.beginPath(); g.moveTo(x, y);
    for (let i = 0; x < W + step * 2; i++, x += step) g.lineTo(x, y + (i % 2 ? -height : 0) * T);
    g.lineTo(x, y); g.fill();
  };

  const draw = () => {
    if (!art) return;
    const beat = viewBeat(), t = sh.time, pulse = calm || mode !== 'run' ? 0 : (1 - (sh.song % 1)) ** 3;
    let cam = heroWorld(), heroY = sim.y;
    if (mode === 'run') heroY = sim.lastY + (sim.y - sim.lastY) * min(1, spare / STEP);
    if (mode === 'rewind' && !calm) { const k = max(0, wait / 0.3); cam += (sim.map.place(rewindFrom) - sim.map.place(sim.t)) * k * k; }
    const right = cam + (W - heroX) / T + 2, left = cam - heroX / T - 3, X = x => heroX + (x - cam) * T, Y = y => groundY - y * T;

    g.setTransform(sh.unit, 0, 0, sh.unit, 0, 0);
    let now = 0; while (now + 1 < moods.length && beat >= moods[now + 1][0]) now++;
    const turn = now ? min(1, (beat - moods[now][0]) / 4) : 1, mood = MOODS[moods[now][1]], was = MOODS[moods[max(0, now - 1)][1]], starry = was.stars + (mood.stars - was.stars) * turn;
    if (turn < 1) { g.fillStyle = skies[moods[now - 1][1]]; g.fillRect(0, 0, W, H); g.globalAlpha = turn; }
    g.fillStyle = skies[moods[now][1]]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    g.save();
    if (shake > 0.01) g.translate(sin(t * 71) * shake * T * 0.22, cos(t * 57) * shake * T * 0.22);
    const lift = camLift * T, base = groundY; g.translate(0, lift);

    if (starry > 0.02) { g.globalAlpha = starry; for (let x = -((cam * 0.02) % 14) * T; x < W; x += 14 * T) for (let y = base - 3 * T; y > -lift; y -= 11 * T) put(art.stars, x, y); g.globalAlpha = 1; }
    const high = min(11, H / T * 0.42), dusk = min(1, max(0, (beat - moods[moods.length - 1][0] + 8) / 8));
    if (dusk < 1 || moods.length < 2) put(art.sunDisc, W * 0.76, base - (high - (moods.length > 1 ? min(1, beat / moods[moods.length - 1][0]) : 0) * (high - 3.6)) * T);
    if (moods.length > 1 && dusk > 0) { g.globalAlpha = dusk; put(art.moon, W * 0.72, base - (high - (1 - dusk) * 2) * T); g.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const w = W + 6 * T; put(art.cloud, w - ((cam * 0.05 * T + t * 5 + i * w * 0.23) % w) - 3 * T, base - (6.6 + (i * 2.7) % 4.8) * T, 0.6 + (i % 3) * 0.2); }
    g.fillStyle = '#7fd0dc'; g.fillRect(-40, base - 2.5 * T, W + 80, 3 * T);
    band(art.far, cam * 0.07, base - 1.9 * T);
    g.fillStyle = '#69c6d5'; g.fillRect(-40, base - 1.92 * T, W + 80, 2 * T);
    band(art.hills, cam * 0.22, base - 0.7 * T, 1 + pulse * 0.008);
    band(art.town, cam * 0.45, base + 0.02 * T, 1 + pulse * 0.016);
    if (tilt > 0.004) { g.fillStyle = '#79c46a'; g.fillRect(-40, base - 0.02 * T, W + 80, 3 * T); g.fillStyle = '#66b05c'; g.fillRect(-40, base + 0.5 * T, W + 80, 3 * T); }
    if (now) { g.globalAlpha = turn; g.fillStyle = mood.tint; g.fillRect(-40, -lift - 40, W + 80, base + lift + 40 + (tilt > 0.004 ? 3 * T : 0)); if (turn < 1) { g.globalAlpha = 1 - turn; g.fillStyle = was.tint; g.fillRect(-40, -lift - 40, W + 80, base + lift + 40 + (tilt > 0.004 ? 3 * T : 0)); } g.globalAlpha = 1; }
    // Downhill, everything on the road leans over around the runner's feet.
    if (tilt > 0.001) { g.translate(heroX, base); g.rotate(tilt); g.translate(-heroX, -base); }

    // Sea behind the cliff shows through the gaps
    g.fillStyle = '#2b8fae'; g.fillRect(-2 * T, base + 0.02 * T, W + 4 * T, 3.4 * T);
    const { pits, decks, things, pads, coins, marks, walls, trails, bills, rocket } = sim.map;
    let from = -40;
    for (const p of pits) if (!sim.gone.has(p.id)) { groundPart(from, p.from, cam); from = p.to; }
    groundPart(from, 1e6, cam);
    for (const p of pits) if (p.to > left && p.from < right) {
      if (sim.gone.has(p.id)) { g.fillStyle = '#a56b3b'; g.fillRect(X(p.from - 0.2), Y(0.06), 2.4 * T, 0.22 * T); }
      else { g.fillStyle = 'rgba(23,50,74,.18)'; g.fillRect(X(p.from) - 0.5, Y(0), 0.16 * T, 3 * T); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X(p.from) + 0.2 * T, Y(-1 + sin(t * 3) * 0.05), 1.6 * T, 0.07 * T); }
    }
    marks.forEach((m, i) => { if ((relaxed || i < 4) && m > left && m < right) { g.globalAlpha = 0.95; put(art.mark, X(m), Y(-0.22) - pulse * 0.06 * T, 1.2); g.globalAlpha = 1; } });

    put(art.bank, X(sim.map.place(level.finish) + 4.2), Y(0));
    for (let i = 1; i < level.checks.length; i++) { const x = sim.map.place(level.checks[i]); if (x > left && x < right) put(art.flags[sim.check >= i ? 1 : 0], X(x), Y(0)); }
    for (const d of decks) if (d.to > left && d.from < right) {
      g.fillStyle = 'rgba(255,210,77,.85)'; g.fillRect(X(d.from), Y(0.03), (d.to - d.from) * T, 0.13 * T);
      for (let x = d.from; x < d.to - 0.01; x += 1) if (x > left && x < right) { const k = min(1, d.to - x), s = art.deckPiece; g.drawImage(s.c, 0, 0, s.c.width * k, s.c.height, X(x), Y(DECK), k * T + 0.6, 2 * T); }
      const s = art.signs[free ? 1 : 0]; put(s.up, X(d.from + 0.1), Y(DECK)); put(s.down, X(d.from - 0.6), Y(-0.42));
    }
    for (const q of trails) if (q.x > left && q.x - 3 < right) { put(free ? art.airSigns[1] : art.airSigns[0], X(q.x - 1), Y(TRAIL.up)); put(art.airSigns[1], X(q.x - 1), Y(TRAIL.down)); }
    for (let i = sim.nextWall; i < walls.length; i++) if (walls[i].x < right) { put(art.shadow, X(walls[i].x), Y(0), 1); put(art.wall, X(walls[i].x), Y(0), 1 + pulse * 0.02, 1 - pulse * 0.02); }
    for (let i = 0; i < bills.length; i++) { const x = bills[i].x + 1.6; if (x > left - 2 && x < right + 2) put(art.gates[i], X(x), Y(0)); }
    if (rocket && !sim.rode && rocket.x > left && rocket.x < right) { put(art.rocket, X(rocket.x), Y(rocket.y + 0.35 + (calm ? 0 : sin(t * 5) * 0.08)), 0.95 + pulse * 0.06); put(art.price, X(rocket.x), Y(rocket.y + 1.7)); }
    for (const p of pads) if (p.x > left && p.x < right) { const near = abs(p.x - cam) < 0.9 && heroY < 1.4 ? 0.7 : 1; put(art.pad, X(p.x), Y(0), 1, near); }
    for (const o of things) if (o.x > left && o.x < right) {
      if (sim.gone.has(o.id)) { put(o.kind === 'gull' ? art.gulls[0] : art[o.kind], X(o.x), Y(o.base + 5.2 + sin(t * 2) * 0.2), 0.8); put(art.balloon, X(o.x), Y(o.base + 6)); continue; }
      if (o.kind === 'storm') put(art.storm, X(o.x), Y(o.base + (calm ? 0 : sin(t * 3 + o.id) * 0.05)), 1 + pulse * 0.05);
      else if (o.kind === 'gull') put(art.gulls[floor(t * 5) % 2], X(o.x), Y(1.88 + (calm ? 0 : sin(t * 4) * 0.06)));
      else { put(art.shadow, X(o.x), Y(o.base), o.kind === 'crates' ? 1 : 0.7); put(art[o.kind], X(o.x), Y(o.base), 1 + pulse * 0.03, 1 - pulse * 0.03); }
    }
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i]; if (c.x < left) continue; if (c.x > right) break; if (sim.taken[i]) continue;
      const bob = calm ? 0 : sin(t * 4 + c.x) * 0.06, big = c.worth > 1;
      put(big ? art.bigCoin : c.pay && !free ? art.payCoin : art.coin, X(c.x), Y(c.y + bob), big ? 1 + pulse * 0.08 : 1);
    }

    const shown = mode !== 'crash', bx = X(cam + ballOff), by = Y(ballY), dirt = heroFloor(cam, heroY);
    if (shown) {
      // Trail
      for (let i = 0; i < trail.length; i++) { const p = trail[i], age = (cam - p.x) / 2.6; if (age > 0.12 && age < 1 && mode === 'run') { g.globalAlpha = (1 - age) * (free ? 0.55 : 0.28); g.fillStyle = free ? PARTY[i % 5] : colors.top; g.beginPath(); g.arc(X(p.x), Y(p.y + 0.62), (0.36 - age * 0.25) * T, 0, 7); g.fill(); } }
      g.globalAlpha = 1;
      if (dirt > -1) put(art.shadow, heroX, Y(dirt), 0.55 / (1 + (heroY - dirt) * 0.3));
    }
    if (showOwe > 0) ball(bx, by, heroX, Y(heroY + 0.55), pulse, shown);
    if (shown) {
      const s = max(-0.4, min(0.35, squash)), w = weightOf(showOwe), running = mode === 'run' || (mode === 'settle' && clock < 0.9), idle = mode === 'ready' || mode === 'count';
      const afloat = sim.mode === 'fly' && mode !== 'card', riding = sim.mode === 'ride';
      if (afloat) put(art.bunch, heroX + 0.12 * T, Y(heroY + 1.3), 1 + (sim.held ? 0.06 : 0));
      if (riding) put(art.rocket, heroX - 0.1 * T, Y(heroY - 0.05), 1.15);
      g.save(); g.translate(heroX, Y(heroY)); g.scale(T * 1.12 * (1 - s * 0.7), T * 1.12 * (1 + s));
      pose.swing = running ? sin(beat * PI * 2 + coast * 2) : 0; pose.lean = idle || mode === 'card' ? 0 : 0.08 + w * 0.3 - (sim.ground ? 0 : 0.08) - tilt * 1.4; if (afloat) pose.lean = calm ? 0 : sin(t * 2.4) * 0.12; pose.air = !sim.ground; pose.bag = min(1, showBag / 80); pose.cheer = cheer || afloat || riding;
      if (flip > 0 && mode === 'run') { const k = 1 - flip; g.translate(0, -0.7); g.rotate(PI * 2 * k * (2 - k)); g.translate(0, 0.7); }
      if (cheer && !calm) g.translate(0, -abs(sin(t * 6)) * 0.25);
      drawRunner(g, colors, pose); g.restore();
    }

    for (const f of flying) if (f.on) {
      const k = f.age * f.age * (3 - 2 * f.age), tx = f.pay === true ? bx : heroX - 0.35 * T, ty = f.pay === true ? by - ballR * T : Y(heroY + 0.75), back = f.pay === 'bill' ? 1 - k : k;
      put(f.big ? art.bigCoin : f.pay === true ? art.payCoin : art.coin, X(f.x) + (tx - X(f.x)) * back, Y(f.y) + (ty - Y(f.y)) * back - sin(k * PI) * T * 0.7, 1 - k * 0.55);
    }
    bits.draw(g, T, X, Y);
    for (let i = 0; i < bills.length; i++) {
      const x = bills[i].x + 0.2; if (x < left - 2 || x > right) continue;
      const open = min(1, max(0, (cam - bills[i].x + 1.4) / 1.3)) * 1.45; g.save(); g.translate(X(x), Y(0.95)); g.rotate(-open); put(art.boom, 0, 0); g.restore();
    }
    if (!calm && mode === 'run' && (sim.roll || sim.mode === 'ride')) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const l = (1.5 + i % 3) * T, x = W + 3 * T - ((t * (26 + i * 3) * T + i * 5.3 * T) % (W + 8 * T)); g.fillRect(x, base - (0.7 + (i * 1.37) % 8) * T, l, 0.05 * T); } }
    g.restore();

    // The sea in front moves faster than the road
    const shore = base + 2.75 * T + lift; waves(shore, '#4cc3d5', 0.16, cam * 1.12 + (calm ? 0 : sin(t) * 0.3), 0.8 * T); waves(shore + 0.8 * T, C.sea, 0.24, cam * 1.3 + 0.7, 1.1 * T); waves(shore + 1.9 * T, '#2ba5bc', 0.32, cam * 1.55 + 0.3, 1.6 * T);
    waves(shore + 3.5 * T, '#1f8fa8', 0.42, cam * 1.85, max(0, H - shore - 3.5 * T));
    if (now) { g.globalAlpha = turn; g.fillStyle = mood.tint; g.fillRect(0, shore - 0.1 * T, W, H); g.globalAlpha = 1; }

    bits.drawWords(g, T, W, X, y => Y(y) + lift, sh.font);
    hud(false);
  };
  const pose = { swing: 0, lean: 0, air: false, bag: 0, cheer: false };
  const heroFloor = (x, y) => { if (y >= DECK - 0.05) for (const d of sim.map.decks) if (x > d.from && x < d.to) return DECK; for (const p of sim.map.pits) if (x > p.from && x < p.to && !sim.gone.has(p.id)) return -9; return 0; };

  // The number on the ball, redrawn only when it changes.
  const tag = document.createElement('canvas'), tagG = tag.getContext('2d'); tag.width = 192; tag.height = 96;
  let tagText = '', tagTint = '';
  const ball = (x, y, hx, hy, pulse, chained) => {
    const r = ballR * T * (1 + pulse * 0.05), hit = ballHit, sx = 1 + hit * 0.12 - min(0, hit) * 0.3, sy = 1 - hit * 0.16 - min(0, hit) * 0.3, cy = y - r * sy;
    put(art.shadow, x, y, ballR * 1.15);
    if (chained) {
      const sag = T * max(0.04, 0.22 - abs(hy - cy) / T * 0.15), n = 5, to = Math.atan2(hy - cy, hx - x), fx = x + cos(to) * r * 0.95, fy = cy + sin(to) * r * 0.95; g.lineWidth = T * 0.075;
      for (let i = 1; i <= n; i++) {
        const k = i / (n + 1), lx = fx + (hx - fx) * k, ly = fy + (hy - fy) * k + sin(k * PI) * sag;
        g.strokeStyle = i % 2 ? '#5f7f9b' : C.ink; g.beginPath(); g.ellipse(lx, ly, T * 0.13, T * (i % 2 ? 0.09 : 0.05), to, 0, 7); g.stroke();
      }
    }
    g.save(); g.translate(x, cy); g.scale(sx, sy); g.rotate(ballSpin);
    const k = r / (T * 1.15); put(art.iron, 0, 0, k); g.restore();
    const size = max(0.52, ballR * 0.98) * T, tint = hit < -0.25 ? '#ffc2ab' : C.paper;
    if (label !== tagText || tint !== tagTint) {
      tagText = label; tagTint = tint; tagG.clearRect(0, 0, 192, 96); tagG.font = `600 64px ${face}`; tagG.textAlign = 'center'; tagG.textBaseline = 'middle'; tagG.lineJoin = 'round';
      tagG.lineWidth = 15; tagG.strokeStyle = C.ink; tagG.strokeText(label, 96, 51); tagG.fillStyle = tint; tagG.fillText(label, 96, 51);
    }
    g.drawImage(tag, x - size * 1.5, cy - size * 0.75, size * 3, size * 1.5);
  };

  // ---- size and input
  const layout = (w, h) => {
    W = w; H = h; T = max(20, min(W / 11.6, H / 10)); heroX = max(3.7 * T, W * 0.27); groundY = Math.round(H * (H > W ? 0.66 : 0.74));
    art = makeArt(T, sh.unit, seed, face, level);
    for (const [name, m] of Object.entries(MOODS)) { const k = skies[name] = g.createLinearGradient(0, 0, 0, groundY); k.addColorStop(0, m.sky[0]); k.addColorStop(0.55, m.sky[1]); k.addColorStop(0.88, m.sky[2]); }
    warm(g, art);
  };
  const press = () => { thumb = true; if (mode === 'run') sim.press(true); };
  const release = () => { thumb = false; sim.press(false); };

  for (const b of level.bills || []) { const i = document.createElement('i'); i.style.left = `${b.at / level.finish * 100}%`; ui.road.parentNode.append(i); }
  return sh.open({
    mode: () => mode, layout, reset, update, draw,
    begin() { mode = 'run'; },
    singing: () => mode === 'run' || mode === 'settle',
    note: (n, at) => sh.audio.tick(n, at, light(), sim.owe === 0, sim.mode !== 'run' ? sim.mode : sim.roll ? 'roll' : 'run'),
    tune: () => sh.audio.open(light()),
    keys: ['Space', 'ArrowUp'], down: press, up: release, key: press, keyUp: release,
    resumed() { if (mode === 'run') { mode = 'count'; wait = 1.2; tip('3'); sh.audio?.duck(0); sh.catchUp(); } },
  });
}
