/** Debt Drag: pull the ball, choose where your coins go, get free. The rules are in sim.js. */
import { createSim, weightOf, TILES, STEP, DECK, BAR, TRAIL } from './sim.js';
import { makeArt, drawRunner, random, mix, C } from './art.js';
import { makeAudio } from './audio.js';

export const info = { id: 'debt-drag', name: 'Debt Drag', place: 'bank', skill: 'credit' };

const RELAXED = 0.75; // relaxed mode plays the same level at three quarters speed
const { min, max, abs, sin, cos, floor, ceil, exp, PI } = Math;
const LOOK = { skin: '#8d5a3a', hair: '#2a1d1a', top: '#ff5a4e', leg: '#2f4d8f', shoe: '#ffffff', bag: '#ffd24d' };

const BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l-2 5h-4z" fill="#a86a10"/><circle cx="12" cy="14.5" r="8.5" fill="#a86a10"/><path d="M12 10v9M7.5 14.5h9" stroke="#ffd24d" stroke-width="2.6" stroke-linecap="round"/></svg>';
const BALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18.500" cy="5" r="3.2" fill="none" stroke="#8fabc4" stroke-width="2.4"/><circle cx="10.500" cy="14" r="8.500" fill="#5f7f9b"/><circle cx="8" cy="11" r="2.300" fill="#c9dbea"/></svg>';

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.800 3.100 6.700 7.300.900-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.900z"/></svg>';
const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12 12 2l11 10z" fill="#e23d3a"/><path d="M4 12h16v10H4z" fill="#17324a"/><path d="M10 15h4v7h-4z" fill="#fff"/></svg>';
/** The sky for each time of day: three colors from top to bottom, then a tint for the scenery and how bright the stars are. */
const MOODS = {
  day: { sky: ['#57c0e2', '#a9e3ee', C.sand], tint: 'rgba(255,255,255,0)', stars: 0 },
  gold: { sky: ['#6db4da', '#ffe3b0', '#ffcf86'], tint: 'rgba(255,190,90,.14)', stars: 0 },
  sunset: { sky: ['#6a62b8', '#f58f8a', '#ffd08f'], tint: 'rgba(190,70,120,.2)', stars: 0.25 },
  night: { sky: ['#17235a', '#35488f', '#7f86c9'], tint: 'rgba(22,34,92,.5)', stars: 1 },
};

const CSS = `
.dd{position:absolute;inset:0;overflow:hidden;background:#bfeaf0;font-family:var(--font-fredoka,"Trebuchet MS"),"Trebuchet MS",sans-serif;font-weight:500;color:${C.ink};touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.dd *{box-sizing:border-box}
.dd canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dd [hidden]{display:none!important}
.dd-top{position:absolute;inset:0 0 auto;padding:calc(10px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));display:flex;gap:8px;align-items:center;pointer-events:none}
.dd-pill{display:flex;align-items:center;gap:7px;height:44px;padding:0 14px 0 9px;border-radius:22px;background:#fff;font-size:23px;font-weight:600;font-variant-numeric:tabular-nums;box-shadow:0 3px 0 rgba(23,50,74,.18)}
.dd-pill svg{width:27px;height:27px}
.dd-owe{background:${C.ink};color:#fff}
.dd-pips{display:flex;gap:4px;margin-left:3px}
.dd-pips i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.28)}
.dd-pips i.on{background:${C.coral}}
.dd-goal{position:absolute;left:calc(12px + env(safe-area-inset-left));right:calc(12px + env(safe-area-inset-right));top:calc(62px + env(safe-area-inset-top));display:flex;gap:8px;pointer-events:none}
.dd-stars{display:flex;gap:2px}
.dd-stars svg{width:19px;height:19px;fill:none;stroke:#8aa0b1;stroke-width:2.2;stroke-linejoin:round}
.dd-stars .on svg{fill:${C.sun};stroke:#a86a10}
.dd-bill{display:flex;align-items:center;gap:7px;height:36px;padding:0 11px 0 9px;border-radius:18px;background:#fff;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;box-shadow:0 3px 0 rgba(23,50,74,.18)}
.dd-bill svg{width:21px;height:21px}
.dd-bill.ok{background:#c9f0c2}
.dd-road{position:relative;flex:1;height:10px;border-radius:5px;background:rgba(255,255,255,.65);overflow:hidden;min-width:30px}
.dd-road b{display:block;height:100%;background:${C.green};border-radius:5px;transform-origin:0 0;transform:scaleX(0)}
.dd-road i{position:absolute;top:0;width:4px;height:100%;margin-left:-2px;background:${C.red}}
.dd button{font:inherit;font-weight:600;color:${C.ink};border:0;border-radius:16px;background:#e9f1f5;min-height:52px;min-width:44px;padding:0 20px;font-size:19px;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 0 rgba(23,50,74,.16)}
.dd button:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(23,50,74,.16)}
.dd button:focus-visible{outline:3px solid ${C.ink};outline-offset:3px}
.dd button.hot{background:${C.sun};box-shadow:0 4px 0 #d9992b}
.dd .dd-pause{pointer-events:auto;width:44px;min-height:44px;height:44px;padding:0;border-radius:22px;background:#fff;display:grid;place-items:center}
.dd-tip{text-wrap:balance;position:absolute;left:50%;top:21%;transform:translateX(-50%);width:max-content;max-width:88%;text-align:center;font-size:23px;line-height:1.25;font-weight:600;background:#fff;border-radius:18px;padding:10px 18px;box-shadow:0 4px 0 rgba(23,50,74,.16);pointer-events:none}
.dd-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:calc(66px + env(safe-area-inset-top));gap:12px;text-align:center;pointer-events:none}
.dd-start h1{margin:0;font-size:clamp(44px,14vmin,84px);line-height:1;font-weight:600;color:#fff;text-shadow:0 4px 0 ${C.ink},0 -2px 0 ${C.ink},2px 0 0 ${C.ink},-2px 0 0 ${C.ink},2px 3px 0 ${C.ink},-2px 3px 0 ${C.ink}}
.dd-start p{text-wrap:balance;margin:0;font-size:19px;line-height:1.3;font-weight:600}
.dd-goals{background:#fff;border-radius:20px;padding:12px 18px;max-width:330px;box-shadow:0 4px 0 rgba(23,50,74,.16);display:grid;gap:9px}
.dd-marks{display:flex;justify-content:center;gap:20px;font-size:17px;font-weight:600}
.dd-marks span{display:grid;justify-items:center;gap:2px}
.dd-marks svg{width:32px;height:32px;fill:${C.sun};stroke:#a86a10;stroke-width:1.6;stroke-linejoin:round}
.dd-card .dd-marks svg{width:40px;height:40px;fill:#eef3f6;stroke:#8aa0b1}
.dd-card .dd-marks .on svg{fill:${C.sun};stroke:#a86a10}
.dd-card .next{background:#fff3cf;border-radius:14px;padding:10px 13px}
.dd-start b{margin-top:6px;background:${C.sun};border-radius:18px;padding:13px 28px;font-size:23px;font-weight:600;box-shadow:0 5px 0 #d9992b}
.dd-shade{touch-action:pan-y;position:absolute;inset:0;display:grid;place-items:center;background:rgba(23,50,74,.34);padding:16px calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));overflow:auto}
.dd-card{width:100%;max-width:360px;background:#fff;border-radius:26px;padding:22px;box-shadow:0 8px 0 rgba(23,50,74,.2);display:grid;gap:12px}
.dd-card h2{margin:0;font-size:29px;line-height:1.15;font-weight:600;text-align:center}
.dd-card dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:5px 0;font-size:18px}
.dd-card dd{margin:0;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.dd-card .sum{border-top:2px solid #dfe8ee;padding-top:7px;font-weight:600;font-size:21px}
.dd-card p{margin:0;font-size:18px;line-height:1.4}
.dd-card .best{text-align:center;color:#4b647a;font-size:16px}
.dd-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media (max-height:480px){.dd-card{max-width:560px;padding:14px 20px;gap:8px}.dd-start{padding-top:calc(58px + env(safe-area-inset-top));gap:9px}.dd-start h1{font-size:44px}.dd-goals{max-width:560px;padding:9px 16px;gap:5px}.dd-start p{font-size:18px}.dd-marks svg{width:24px;height:24px}.dd-start b{padding:9px 26px;margin:0}
.dd-end{max-width:760px;grid-template-columns:1fr 1fr;column-gap:26px;align-items:start}.dd-end h2,.dd-end .dd-marks{grid-column:1}.dd-end h2{font-size:25px}.dd-end .dd-marks svg{width:30px;height:30px}.dd-end dl{grid-column:1;grid-row:3/7;font-size:17px;gap:3px 0}.dd-end p,.dd-end .dd-row{grid-column:2;font-size:16px;line-height:1.3}.dd-end p[data-id=line]{grid-row:1/3}.dd-end .dd-row{align-self:end}.dd-tip{top:19%}}
`;

const HTML = `
<canvas></canvas>
<div class="dd-top">
  <div class="dd-pill" data-id="bagPill">${BAG}<span data-id="bag">0</span></div>
  <div class="dd-pill dd-owe" data-id="owePill">${BALL}<span data-id="owe">0</span><span class="dd-pips"><i></i><i></i><i></i><i></i></span></div>
  <div class="dd-road"><b data-id="road"></b></div>
  <button class="dd-pause" data-do="pause" aria-label="Pause"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2v14M13 2v14" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/></svg></button>
</div>
<div class="dd-goal" data-id="goal"><div class="dd-bill" data-id="minePill"><span data-id="mine"></span><span class="dd-stars" data-id="stars"></span></div><div class="dd-bill" data-id="bill" hidden>${HOUSE}<span data-id="billText"></span></div></div>
<div class="dd-tip" data-id="tip" hidden></div>
<div class="dd-start" data-id="start"><h1>Debt Drag</h1><div class="dd-goals"><p data-id="startLine"></p><p data-id="goalLine"></p><div class="dd-marks" data-id="goalMarks"></div></div><b>Tap to run</b></div>
<div class="dd-shade" data-id="menu" hidden><div class="dd-card"><h2>Paused</h2><button class="hot" data-do="resume">Keep going</button><button data-do="again">Start over</button><button data-do="sound" data-id="sound"></button></div></div>
<div class="dd-shade" data-id="end" hidden><div class="dd-card dd-end"><h2 data-id="endTitle"></h2><div class="dd-marks" data-id="endMarks"></div><dl data-id="sums"></dl><p data-id="line" aria-live="polite"></p><p class="next" data-id="next"></p><p class="best" data-id="best"></p><div class="dd-row"><button data-do="done">Done</button><button class="hot" data-do="again">Go again</button></div></div></div>`;

/** Starts the game inside `el`, which fills the screen. Returns a function that stops it. */
export function start(el, { level, look = LOOK, relaxed = false, calm = false, sound = true, seed = 1, done = () => {} }) {
  const root = document.createElement('div');
  root.className = 'dd'; root.innerHTML = `<style>${CSS}</style>${HTML}`;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(root);
  const ui = {}; for (const n of root.querySelectorAll('[data-id]')) ui[n.dataset.id] = n;
  const canvas = root.querySelector('canvas'), g = canvas.getContext('2d', { alpha: false });
  const marks = level.stars.map(n => `<span>${STAR}${n}</span>`).join('');
  ui.goalMarks.innerHTML = ui.endMarks.innerHTML = marks; ui.stars.innerHTML = level.stars.map(() => `<span>${STAR}</span>`).join('');
  const pips = [...root.querySelectorAll('.dd-pips i')];
  const face = getComputedStyle(root).fontFamily;
  const chance = random(seed ^ 0x5bd1), soundChance = random(seed ^ 0x77);
  const colors = { ...LOOK, ...look };
  colors.dark = Object.fromEntries(['skin', 'top', 'leg', 'shoe', 'bag'].map(k => [k, mix(colors[k], C.ink, 0.24)]));
  const speed = level.bpm / 60 * (relaxed ? RELAXED : 1); // beats in a second

  const moods = level.moods || [[0, 'day']];

  // ---- the state of this round, apart from the rules
  let sim, mode = 'ready', paused = false, spare = 0, song = 0, nextNote = 0, clock = 0, hold = 0, wait = 0;
  let audio = null, muted = !sound, best = null, sent = false, frame = 0, last = 0;
  let W = 0, H = 0, T = 30, heroX = 0, groundY = 0, art = null, skies = {}, unit = 1;
  let squash = 0, squashV = 0, ballY = 0, ballV = 0, ballR = 0.6, ballHit = 0, ballSpin = 0, shake = 0, coast = 0;
  let streak = 0, streakAt = -9, rewindFrom = 0, showBag = 0, showOwe = 0, moved = 0, toMove = 0, free = false, cheer = false, tipText = '';
  let label = '';
  let ballOff = -1.4, tilt = 0, camLift = 0, thumb = false, flip = 0;

  // Everything that comes and goes is reused, so nothing is created while running.
  const bits = Array.from({ length: 170 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1, size: 0, color: '', kind: 0, spin: 0, fall: 0 })); let bit = 0;
  const words = Array.from({ length: 8 }, () => ({ on: false, x: 0, y: 0, age: 0, life: 1, text: '', color: '', size: 1 })); let word = 0;
  const flying = Array.from({ length: 24 }, () => ({ on: false, x: 0, y: 0, age: 0, pay: false, big: false })); let fly = 0;
  const trail = Array.from({ length: 9 }, () => ({ x: 0, y: -99 })); let trailAt = 0, trailBeat = 0;

  const spray = (n, x, y, vx, vy, spread, color, size, life, kind = 0, fall = 14) => {
    for (n = ceil(calm ? n / 3 : n); n > 0; n--) {
      const b = bits[bit++ % bits.length];
      b.on = true; b.x = x; b.y = y; b.vx = vx + (chance() - 0.5) * spread; b.vy = vy + (chance() - 0.5) * spread; b.age = 0;
      b.life = life * (0.6 + chance() * 0.6); b.size = size * (0.6 + chance() * 0.7); b.color = typeof color === 'string' ? color : color[chance() * color.length | 0]; b.kind = kind; b.spin = chance() * 6; b.fall = fall;
    }
  };
  const say = (text, x, y, color, size = 0.8, life = 0.9) => Object.assign(words[word++ % words.length], { on: true, x, y, age: 0, life, text, color, size });
  const play = (name, value) => { if (audio && !muted) audio.play(name, value); };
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
    mode = 'ready'; spare = song = nextNote = hold = wait = 0; squash = squashV = ballY = ballV = ballHit = shake = coast = 0;
    ballR = radius(level.owe); showBag = 0; showOwe = level.owe; label = String(level.owe); free = cheer = false; streak = 0; trailBeat = 0; ballOff = -0.75 - ballR; tilt = camLift = 0;
    for (const list of [bits, words, flying]) for (const o of list) o.on = false;
    for (const p of trail) p.y = -99;
    ui.start.hidden = false; ui.end.hidden = ui.menu.hidden = true; flip = 0;
    ui.startLine.textContent = `You owe ${level.owe} coins. The ball grows until you pay it off.`; ui.goalLine.textContent = `To win, finish with ${level.stars[0]} that are yours.`;
    tip(''); hud(true); ui.goal.hidden = true;
  };
  // Phones only allow sound after a tap, so this waits for one. A muted game never asks for it.
  const openAudio = () => {
    if (muted) return;
    audio ??= makeAudio(soundChance);
    audio.ctx.resume(); audio.mute(false); audio.duck(1); audio.open(light());
  };
  const begin = () => {
    openAudio();
    ui.start.hidden = true; ui.goal.hidden = false; mode = 'run';
  };

  const tip = text => { if (text === tipText) return; tipText = text; ui.tip.textContent = text; ui.tip.hidden = !text; };
  let hudShow = false, hudNeed = -1, hudBill = null, hudBag = -1, hudOwe = -1, hudPip = -1, hudMine = null;
  const hud = force => {
    if (force || hudBag !== showBag) { hudBag = showBag; ui.bag.textContent = showBag; ui.bagPill.setAttribute('aria-label', `${showBag} coins in your bag`); }
    if (force || hudOwe !== showOwe) { hudOwe = showOwe; label = String(showOwe); ui.owe.textContent = showOwe || 'Free'; pips[0].parentNode.hidden = !showOwe; ui.owePill.setAttribute('aria-label', `You owe ${showOwe} coins`); }
    const mine = showBag - showOwe;
    if (force || mine !== hudMine) {
      hudMine = mine; ui.mine.textContent = `Yours ${mine < 0 ? '−' : ''}${Math.abs(mine)}`; let lit = 0;
      for (let i = 0; i < level.stars.length; i++) { const on = mine >= level.stars[i]; lit += on; ui.stars.children[i].className = on ? 'on' : ''; }
      ui.minePill.setAttribute('aria-label', `${mine} coins are really yours: your bag take away what you owe. ${lit} of 3 stars`);
    }
    const p = showOwe && mode === 'run' ? floor(sim.t) % BAR : -1;
    if (force || p !== hudPip) { hudPip = p; for (let i = 0; i < 4; i++) pips[i].className = i <= p ? 'on' : ''; }
    const bill = level.bills?.[sim.nextBill], show = !!bill && mode !== 'card' && mode !== 'ready', need = bill ? max(0, bill.cost - showBag) : 0;
    if (force || show !== hudShow || (show && (need !== hudNeed || bill !== hudBill))) {
      hudShow = show; hudNeed = need; hudBill = bill; ui.bill.hidden = !show;
      if (show) { ui.billText.textContent = need ? `Bill ${bill.cost}: need ${need}` : `Bill ${bill.cost}: ready ✓`; ui.bill.className = need ? 'dd-bill' : 'dd-bill ok'; }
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
      audio?.open(light());
    } else if (type === 'grow') {
      ballHit = -1; play('grow', w); audio?.open(light());
      if (a) { say(`+${a}`, ballX(), ballY + ballR * 2 + 1.1, C.coral, 0.95 + w * 0.4, 1); if (!calm) shake = max(shake, 0.1 + w * 0.25); spray(4 + w * 6, ballX(), ballY + 0.1, 0, 1, 6, ['#d9aa62', '#f3dcae'], 0.2, 0.45, 1, 5); }
    } else if (type === 'free') freed();
    else if (type === 'chained') { free = false; ballR = 0.1; ballY = max(0, y); }
    else if (type === 'roll') { play('roll'); spray(16, x, 0.1, 4, 3, 6, ['#d9aa62', '#f3dcae'], 0.24, 0.6, 1, 5); }
    else if (type === 'fly') { play('fly'); squashV = 5; spray(12, x, 2.4, 0, 2, 6, PARTY, 0.18, 0.7); }
    else if (type === 'drop') { play('drop'); spray(18, x, y + 3, 0, 1, 9, [C.coral, C.purple, C.sun], 0.22, 0.6); }
    else if (type === 'smash') {
      play('smash'); if (!calm) shake = max(shake, 0.6); ballHit = 1; if (a) spray(26, a, 1.4, 8, 6, 13, ['#e08a4c', '#cf7440', '#8f4a2a', '#ffc79e'], 0.42, 0.9);
      for (let i = 0; i < b; i++) launchCoin(a + i * 0.4, 1 + i * 0.7, false, false); say(`+${b}`, a, 3.4, C.sun, 1, 0.8); audio?.open(light());
    } else if (type === 'bill') {
      play(b ? 'late' : 'paid'); for (let i = 0; i < min(8, a - b); i++) launchCoin(x + 1.4 + i * 0.12, 3.6 + i * 0.12, 'bill', false);
      if (b) { say(`${b} short!`, x + 4.6, y + 2.6, C.paper, 0.95, 1.5); say(`+${b + level.fee} owed`, x + 4.6, y + 1.5, C.coral, 1, 1.7); ballHit = -1; } else { say('Paid!', x + 4.2, y + 2, '#8bd873', 1.2, 1.2); spray(14, x + 1.4, 3, 0, 4, 8, PARTY, 0.18, 0.8); }
    } else if (type === 'ride') { play('ride'); if (!calm) shake = 0.5; say(`+${a} owed`, x, y + 3, C.coral, 1.1, 1.5); spray(24, x - 0.5, y, -6, 0, 8, [C.sun, C.coral, C.paper], 0.3, 0.7, 1, 2); audio?.open(1); }
    else if (type === 'rideOver') { spray(16, x, y, 0, 2, 9, ['#b9c8d3', C.paper], 0.3, 0.6, 1, 3); audio?.open(light()); }
    else if (type === 'check') { play('check'); spray(8, x, y + 1.6, 1, 3, 5, PARTY, 0.16, 0.6); }
    else if (type === 'crash') {
      mode = 'crash'; wait = 0.36; play('crash'); audio?.duck(0); if (!calm) { shake = 0.55; }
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
    mode = 'card'; audio?.duck(0);
    const r = sim.result(speed), n = v => v < 0 ? `−${-v}` : `${v}`; cheer = r.stars > 0; play(r.stars ? 'win' : 'end');
    if (cheer) spray(26, heroWorld(), 2, 0, 9, 12, PARTY, 0.24, 1.2);
    const old = best; if (!best || r.score > best.score || (r.score === best.score && r.kept > best.kept)) best = r;
    ui.endTitle.textContent = r.stars ? 'Level beaten!' : `${level.stars[0] - r.kept} more to beat it`;
    [...ui.endMarks.children].forEach((m, i) => { m.className = i < r.stars ? 'on' : ''; }); ui.endMarks.setAttribute('role', 'img'); ui.endMarks.setAttribute('aria-label', `${r.stars} of 3 stars. They need ${level.stars.join(', ')} coins.`);
    ui.next.hidden = !r.tip; ui.next.textContent = `Next time: ${r.tip}`;
    const rows = [['Coins you picked up', r.got], ['Coins you borrowed', -r.borrowed], ['How much the ball grew', -r.grown], ['Bills', -r.billed], ['Late fees', -r.fees], ['Rocket ride', -r.rode]];
    ui.sums.innerHTML = rows.filter(([, v], i) => i < 3 || v).map(([k, v]) => `<dt>${k}</dt><dd>${n(v)}</dd>`).join('') + `<dt class="sum">Yours</dt><dd class="sum">${n(r.kept)}</dd>`;
    ui.line.textContent = r.line;
    ui.best.textContent = `Score ${r.score} of 100${!old ? '' : best === r ? '. Your best yet!' : `. Your best is ${best.score}`}`;
    ui.end.hidden = false;
    // A tap meant for the game should not press a button that has just appeared.
    const buttons = [...ui.end.querySelectorAll('button')]; for (const b of buttons) b.disabled = true;
    later(() => { for (const b of buttons) b.disabled = false; buttons[1].focus({ preventScroll: true }); }, 450);
  };
  const timers = new Set();
  const later = (f, ms) => { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); };

  // ---- time
  const update = dt => {
    if (hold > 0) { hold -= dt; return; }
    if (mode === 'count') {
      const before = ceil(wait / 0.4); wait -= dt; const now = ceil(wait / 0.4);
      if (now !== before && now > 0) { tip(String(now)); play('count'); }
      if (wait <= 0) { tip(''); mode = 'run'; audio?.duck(1); }
      return;
    }
    if (mode === 'run') {
      spare += dt * speed;
      while (spare >= STEP && mode === 'run') {
        spare -= STEP; sim.step();
        for (const e of sim.events) happen(e);
        sim.events.length = 0;
      }
      if (mode === 'run') { song = sim.t + spare; showBag = sim.bag; showOwe = sim.owe; clock = 0; tips(); }
    } else if (mode === 'crash') {
      if ((wait -= dt) <= 0) { sim.retry(); showBag = sim.bag; showOwe = sim.owe; free = sim.owe === 0; ballV = 0; ballY = max(0, sim.y - 1.3 - 2 * ballR); ballOff = ballSpot(); mode = 'rewind'; wait = calm ? 0.12 : 0.3; }
    } else if (mode === 'rewind') {
      if ((wait -= dt) <= 0) { mode = 'run'; if (sim.mode === 'fly') sim.held = thumb; spare = 0; song = sim.t; nextNote = ceil(song * 4); streak = 0; audio?.duck(1); audio?.open(light()); }
    } else if (mode === 'settle') { song += dt * speed; settling(dt); }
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
    for (const b of bits) if (b.on) { b.age += dt; if (b.age > b.life) b.on = false; b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += dt * 7; }
    for (const s of words) if (s.on && (s.age += dt) > s.life) s.on = false;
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

  // ---- music: notes are lined up just ahead of the beat the game is on
  const compose = () => {
    if (!audio || paused || muted || audio.ctx.state !== 'running' || (mode !== 'run' && mode !== 'settle')) return;
    const beat = song + min(0.05, (performance.now() - last) / 1000) * speed, now = audio.ctx.currentTime;
    while (nextNote / 4 < beat + 0.13 * speed) {
      const at = now + (nextNote / 4 - beat) / speed;
      if (at > now - 0.02) audio.tick(nextNote, max(now, at), light(), sim.owe === 0, sim.mode !== 'run' ? sim.mode : sim.roll ? 'roll' : 'run');
      nextNote++;
    }
  };
  const beatTimer = setInterval(compose, 25);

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
    const beat = viewBeat(), t = clockNow(), pulse = calm || mode !== 'run' ? 0 : (1 - (song % 1)) ** 3;
    let cam = heroWorld(), heroY = sim.y;
    if (mode === 'run') heroY = sim.lastY + (sim.y - sim.lastY) * min(1, spare / STEP);
    if (mode === 'rewind' && !calm) { const k = max(0, wait / 0.3); cam += (sim.map.place(rewindFrom) - sim.map.place(sim.t)) * k * k; }
    const right = cam + (W - heroX) / T + 2, left = cam - heroX / T - 3, X = x => heroX + (x - cam) * T, Y = y => groundY - y * T;

    g.setTransform(unit, 0, 0, unit, 0, 0);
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
    for (const b of bits) if (b.on) {
      const k = 1 - b.age / b.life, r = b.size * T * (b.kind === 1 ? 1.3 - k * 0.6 : 0.4 + k * 0.6), x = X(b.x), y = Y(b.y);
      g.globalAlpha = min(1, k * 2); g.fillStyle = b.color; g.beginPath();
      if (b.kind === 1) g.arc(x, y, r, 0, 7);
      else if (b.kind === 2) { g.moveTo(x, y - r * 1.5); g.lineTo(x + r * 0.4, y); g.lineTo(x, y + r * 1.5); g.lineTo(x - r * 0.4, y); }
      else { const c = cos(b.spin) * r, s = sin(b.spin) * r; g.moveTo(x + c, y + s); g.lineTo(x - s, y + c); g.lineTo(x - c * 0.8, y - s * 0.8); }
      g.fill();
    }
    g.globalAlpha = 1;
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

    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const s of words) if (s.on) {
      const k = s.age / s.life, pop = calm ? 1 : min(1, k * 7) * (1 + max(0, 0.3 - k) * 0.7), x = max(T * 1.2, min(W - T * 2, X(s.x))), y = Y(s.y + (calm ? 0 : k * 0.9)) + lift;
      g.globalAlpha = min(1, (1 - k) * 4); g.font = fonts(s.size * pop); g.lineWidth = T * 0.2 * s.size; g.strokeStyle = C.ink; g.strokeText(s.text, x, y); g.fillStyle = s.color; g.fillText(s.text, x, y);
    }
    g.globalAlpha = 1;
    hud(false);
  };
  const pose = { swing: 0, lean: 0, air: false, bag: 0, cheer: false };
  const fontNames = new Map();
  const fonts = size => { const px = max(1, Math.round(size * T)); let f = fontNames.get(px); if (!f) fontNames.set(px, f = `600 ${px}px ${face}`); return f; };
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

  // ---- size, input and the loop
  let began = 0; const clockNow = () => began;
  // Never sharper than 2x. A phone that cannot keep up gets fewer pixels, not fewer frames.
  let quality = 1, slow = 0, seen = 0;
  const setSharpness = () => { unit = max(1, min(2, devicePixelRatio || 1) * quality); canvas.width = Math.round(W * unit); canvas.height = Math.round(H * unit); };
  const keepUp = ms => {
    if (mode !== 'run' || ms > 250) return;
    slow += ms;
    if (++seen < 90) return;
    if (slow / seen > 19.5 && unit > 1) { quality *= 0.8; setSharpness(); }
    slow = seen = 0;
  };
  const resize = () => {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h || (w === W && h === H && art)) return;
    W = w; H = h; setSharpness();
    T = max(20, min(W / 11.6, H / 10)); heroX = max(3.7 * T, W * 0.27); groundY = Math.round(H * (H > W ? 0.66 : 0.74));
    fontNames.clear(); art = makeArt(T, unit, seed, face, level);
for (const [name, m] of Object.entries(MOODS)) { const k = skies[name] = g.createLinearGradient(0, 0, 0, groundY); k.addColorStop(0, m.sky[0]); k.addColorStop(0.55, m.sky[1]); k.addColorStop(0.88, m.sky[2]); }
    // Draw every picture once now, so none of them has to load in the middle of a run.
    const all = Object.values(art).flatMap(a => a.c ? a : Object.values(a)).flatMap(a => a.c ? a : Object.values(a));
    for (const s of all) g.drawImage(s.c, 0, 0, 2, 2);
    draw();
  };
  const loop = now => {
    frame = 0; keepUp(now - last); const dt = max(0, min(0.05, (now - last) / 1000)); last = now; began += dt;
    update(dt); draw();
    if (!paused) frame = requestAnimationFrame(loop);
  };
  const run = () => { if (!frame && !paused) { last = performance.now(); frame = requestAnimationFrame(loop); } };

  const soundLabel = () => { ui.sound.textContent = muted ? 'Sound is off' : 'Sound is on'; ui.sound.setAttribute('aria-pressed', String(!muted)); };
  const pause = () => {
    if (paused || mode === 'ready' || mode === 'card') return;
    paused = true; release(); cancelAnimationFrame(frame); frame = 0; audio?.ctx.suspend(); ui.menu.hidden = false; soundLabel(); ui.menu.querySelector('button').focus({ preventScroll: true });
  };
  const resume = () => {
    if (!paused) return; paused = false; ui.menu.hidden = true; audio?.ctx.resume(); document.activeElement?.blur();
    if (mode === 'run') { mode = 'count'; wait = 1.2; tip('3'); audio?.duck(0); nextNote = max(nextNote, ceil(song * 4)); }
    run();
  };
  const act = {
    pause, resume,
    again() { paused = false; document.activeElement?.blur(); reset(); begin(); run(); },
    sound() { muted = !muted; if (muted) audio?.mute(true); else { openAudio(); if (paused) audio.ctx.suspend(); } nextNote = max(nextNote, ceil(song * 4)); soundLabel(); },
    // The best round counts, so playing again can only help.
    done() { if (sent || !best) return; sent = true; done({ score: best.score, line: best.line }); },
  };
  const press = () => { if (paused) return; thumb = true; if (mode === 'ready') begin(); else if (mode === 'run') sim.press(true); };
  const release = () => { thumb = false; sim.press(false); };
  const onClick = e => { const b = e.target.closest('button'); if (b && !b.disabled) act[b.dataset.do]?.(); };
  const onDown = e => { if (e.target.closest('button, .dd-shade')) return; e.preventDefault(); press(); };
  const onKey = e => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) (paused ? resume : pause)(); return; }
    if ((e.code !== 'Space' && e.code !== 'ArrowUp') || paused || mode === 'card') return;
    e.preventDefault(); if (!e.repeat) press();
  };
  const onKeyUp = e => { if (e.code === 'Space' || e.code === 'ArrowUp') release(); if (e.code === 'Space' && !paused && mode !== 'card') e.preventDefault(); };
  const onHide = () => { if (document.hidden) pause(); };
  root.addEventListener('click', onClick); root.addEventListener('pointerdown', onDown); addEventListener('pointerup', release); addEventListener('pointercancel', release); addEventListener('blur', release);
  addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp); document.addEventListener('visibilitychange', onHide);
  const watcher = new ResizeObserver(resize);

  for (const b of level.bills || []) { const i = document.createElement('i'); i.style.left = `${b.at / level.finish * 100}%`; ui.road.parentNode.append(i); }
  reset(); resize(); watcher.observe(root); run();

  return function stop() {
    cancelAnimationFrame(frame); frame = 0; paused = true; clearInterval(beatTimer); for (const id of timers) clearTimeout(id);
    watcher.disconnect(); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); removeEventListener('blur', release); removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); document.removeEventListener('visibilitychange', onHide);
    audio?.close(); audio = null; root.remove();
  };
}
