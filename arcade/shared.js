/**
 * What every mini game shares: colors, drawing helpers, the island in the background, the character, sound,
 * particles, and the screens, loop and controls around a game. No game rules live here.
 */
export const C = {
  ink: '#17324a', sea: '#36b7cc', sun: '#ffd24d', red: '#e23d3a', coral: '#ff7f50', green: '#64bf5a',
  teal: '#36a18b', purple: '#9d74e8', sand: '#fdf0c4', paper: '#ffffff',
};

/** Repeatable random numbers from the seed. */
export const random = seed => () => {
  seed = seed + 0x6d2b79f5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
};

/** Mixes two hex colors. */
export const mix = (a, b, k) => '#' + [1, 3, 5].map(i => {
  const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16);
  return Math.round(p + (q - p) * k).toString(16).padStart(2, '0');
}).join('');

export const poly = (g, color, ...p) => {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.closePath(); g.fill();
};
export const round = (g, color, x, y, w, h, r) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const disc = (g, color, x, y, r) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

/** A ball made of flat facets, lit from the upper left. */
export const facets = (g, x, y, r, sides, light, mid, dark, squash = 1) => {
  for (let i = 0; i < sides; i++) {
    const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2, m = Math.cos((a + b) / 2 + 2.2);
    const c = m > 0 ? mix(mid, light, m) : mix(mid, dark, -m);
    g.fillStyle = g.strokeStyle = c; g.lineWidth = 0.02;
    g.beginPath(); g.moveTo(x - r * 0.25, y - r * 0.3 * squash);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * squash); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r * squash);
    g.closePath(); g.fill(); g.stroke();
  }
};

// ---------------------------------------------------------------- pictures

/** Tools for making pictures once at the right size, so drawing them later is fast. `T` is pixels in a tile. */
export function artKit(T, dpr, seed, font) {
  const rnd = random(seed), between = (a, b) => a + rnd() * (b - a), pick = list => list[rnd() * list.length | 0];
  /** A picture w by h tiles, with its anchor at ox, oy. */
  const sprite = (w, h, ox, oy, draw, scale = dpr) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * T * scale); c.height = Math.ceil(h * T * scale);
    const g = c.getContext('2d');
    g.scale(T * scale, T * scale); g.translate(ox, oy); g.lineJoin = g.lineCap = 'round';
    draw(g);
    return { c, w, h, ox, oy };
  };
  /** A strip of scenery that repeats. Everything is drawn three times so the ends join up. */
  const strip = (w, h, draw) => sprite(w, h, 0, h, g => {
    const items = draw();
    for (const [x, f] of items) for (const k of [-w, 0, w]) { g.save(); g.translate(x + k, 0); f(g); g.restore(); }
  }, Math.min(dpr, 1.5));

  const label = (g, text, x, y, size, color) => {
    g.fillStyle = color; g.font = `600 ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y);
  };
  return { rnd, between, pick, sprite, strip, label };
}

/** Draws every picture once, so none of them has to load in the middle of a round. */
export const warm = (g, art) => { for (const a of Object.values(art)) if (a?.c) g.drawImage(a.c, 0, 0, 2, 2); else if (a && typeof a === 'object') warm(g, a); };

/** The sky for each time of day: three colors from top to bottom, then a tint for the scenery and how bright the stars are. */
export const MOODS = {
  day: { sky: ['#57c0e2', '#a9e3ee', C.sand], tint: 'rgba(255,255,255,0)', stars: 0 },
  gold: { sky: ['#6db4da', '#ffe3b0', '#ffcf86'], tint: 'rgba(255,190,90,.14)', stars: 0 },
  sunset: { sky: ['#6a62b8', '#f58f8a', '#ffd08f'], tint: 'rgba(190,70,120,.2)', stars: 0.25 },
  night: { sky: ['#17235a', '#35488f', '#7f86c9'], tint: 'rgba(22,34,92,.5)', stars: 1 },
};

/** The island behind every game, far to near, each strip paler the farther away it is. */
export function scenery({ between, pick, rnd, sprite, strip }) {
  const haze = (c, k) => mix(c, '#c9eef2', k);
  const tree = (s, k) => {
    const kind = rnd() < 0.5, c = haze(pick(['#4fa84f', C.green, '#7ccb62']), k), d = haze('#2f7d58', k), t = haze('#8a5a3a', k);
    return g => {
      round(g, t, -0.09 * s, -0.8 * s, 0.18 * s, 0.9 * s, 0.03);
      if (kind) facets(g, 0, -1.35 * s, 0.72 * s, 9, mix(c, C.paper, 0.35), c, d);
      else for (const [y, r] of [[-0.6, 0.72], [-1.15, 0.56], [-1.65, 0.38]]) {
        poly(g, c, -r * s, y * s, 0, (y - 0.9) * s, 0.1 * s, y * s); poly(g, d, 0.1 * s, y * s, 0, (y - 0.9) * s, r * s, y * s);
      }
    };
  };
  const mountain = (w, h, c) => {
    const l = haze(mix(c, C.paper, 0.35), 0.5), d = haze(c, 0.42), peak = between(-0.12, 0.12) * w;
    return g => {
      poly(g, l, -w / 2, 0, -w * 0.24, -h * 0.55, peak, -h, peak + w * 0.05, 0);
      poly(g, d, peak, -h, w * 0.28, -h * 0.5, w / 2, 0, peak + w * 0.05, 0);
      poly(g, mix(d, l, 0.5), peak, -h, peak + w * 0.12, -h * 0.45, peak + w * 0.05, 0, peak - w * 0.08, -h * 0.4);
      poly(g, '#f4fbfb', peak, -h, peak - w * 0.09, -h * 0.8, peak - w * 0.02, -h * 0.74, peak + w * 0.03, -h * 0.82, peak + w * 0.09, -h * 0.78);
    };
  };
  const hill = (w, h, c) => g => {
    const l = mix(c, C.paper, 0.22), d = mix(c, C.ink, 0.12);
    poly(g, l, -w / 2, 0, -w * 0.34, -h * 0.62, -w * 0.1, -h, w * 0.06, 0);
    poly(g, c, -w * 0.1, -h, w * 0.16, -h * 0.92, w * 0.2, 0, w * 0.06, 0);
    poly(g, d, w * 0.16, -h * 0.92, w * 0.38, -h * 0.5, w / 2, 0, w * 0.2, 0);
  };
  const house = (w, h, wall, roof, k) => {
    const a = haze(wall, k), b = haze(mix(wall, C.ink, 0.18), k), r = haze(roof, k), q = haze(mix(roof, C.ink, 0.2), k), glass = haze('#7fd3e6', k), door = haze(C.ink, k + 0.15), side = w * 0.28, tall = h > 2.3;
    return g => {
      poly(g, a, -w / 2, 0, -w / 2, -h, w / 2 - side, -h, w / 2 - side, 0);
      poly(g, b, w / 2 - side, 0, w / 2 - side, -h, w / 2, -h, w / 2, 0);
      poly(g, r, -w / 2 - 0.15, -h, -w / 2 + 0.25, -h - 0.9, w / 2 - side + 0.05, -h - 0.9, w / 2 - side + 0.12, -h);
      poly(g, q, w / 2 - side + 0.12, -h, w / 2 - side + 0.05, -h - 0.9, w / 2 + 0.12, -h);
      round(g, door, -0.22, -0.95, 0.44, 0.95, [0.2, 0.2, 0, 0]);
      for (const x of [-w / 2 + 0.25, w / 2 - side - 0.6]) for (const y of tall ? [-h + 0.3, -h + 1.2] : [-h + 0.3]) round(g, glass, x, y, 0.36, 0.46, 0.06);
    };
  };
  const lighthouse = g => {
    const w = haze(C.paper, 0.25), r = haze(C.red, 0.3);
    poly(g, w, -0.5, 0, -0.32, -3.6, 0.32, -3.6, 0.5, 0);
    poly(g, r, -0.46, -0.8, -0.41, -1.6, 0.41, -1.6, 0.46, -0.8); poly(g, r, -0.37, -2.4, -0.33, -3.2, 0.33, -3.2, 0.37, -2.4);
    poly(g, 'rgba(23,50,74,.12)', 0.12, 0, 0.12, -3.6, 0.32, -3.6, 0.5, 0);
    round(g, haze(C.sun, 0.1), -0.26, -4.1, 0.52, 0.5, 0.05); poly(g, r, -0.42, -4.1, 0, -4.7, 0.42, -4.1);
  };

  const far = strip(26, 5, () => [0, 5, 9.5, 14, 18, 22].map(x => [x + between(-1, 1), mountain(between(5, 8), between(2.2, 4.4), pick(['#3f8fa8', '#5a86b8', '#4c9a94']))]));
  const hills = strip(26, 7, () => [
    ...[0, 6, 12, 18, 23].map(x => [x + between(-1, 1), hill(between(8, 11), between(1.4, 2.6), haze(pick(['#6cbf6a', '#58ad6e', '#86cb68']), 0.34))]),
    ...[...Array(9)].map((_, i) => [i * 2.9 + between(-0.6, 0.6), tree(between(0.7, 1), 0.34)]), [15.5, lighthouse],
  ]);
  const town = strip(28, 6, () => [
    ...[1.5, 5.5, 9.5, 14, 18, 22.5].map(x => [x + between(-0.4, 0.4), house(between(2, 2.8), between(1.5, 3), pick(['#ffe2b0', '#ffc9b0', '#fff3dc', '#cfe8f5', '#e4d6fb']), pick([C.coral, C.teal, C.purple, '#4a8fc4', C.red]), 0.4)]),
    ...[3.6, 7.6, 12, 16, 20.3, 25.5].map(x => [x + between(-0.3, 0.3), tree(between(0.9, 1.25), 0.36)]),
    ...[...Array(14)].map((_, i) => [i * 2, g => { const c = haze(C.paper, 0.35); round(g, c, 0, -0.42, 2, 0.09, 0.03); for (const x of [0.1, 0.6, 1.1, 1.6]) round(g, c, x, -0.6, 0.16, 0.6, 0.04); }]),
  ]);
  const cloud = sprite(5, 2, 2.5, 1.5, g => { for (const [x, y, r] of [[-1.3, 0, 0.6], [-0.4, -0.45, 0.85], [0.7, -0.25, 0.7], [1.5, 0.05, 0.5]]) facets(g, x, y, r, 10, '#ffffff', '#f6fcfd', '#d5edf3', 0.8); round(g, '#e4f4f8', -1.85, 0, 3.8, 0.45, 0.22); });
  const sunDisc = sprite(5, 5, 2.5, 2.5, g => { disc(g, 'rgba(255,240,190,.28)', 0, 0, 2.4); disc(g, 'rgba(255,240,190,.4)', 0, 0, 1.8); facets(g, 0, 0, 1.25, 12, '#fff3b8', '#ffe07a', C.sun); });
  return { far, hills, town, cloud, sunDisc };
}

// ---------------------------------------------------------------- the character

export const LOOK = { skin: '#8d5a3a', hair: '#2a1d1a', top: '#ff5a4e', leg: '#2f4d8f', shoe: '#ffffff', bag: '#ffd24d' };
/** The player's colors, with a darker one of each for the far arm and leg. */
export const dress = look => { const c = { ...LOOK, ...look }; c.dark = Object.fromEntries(['skin', 'top', 'leg', 'shoe', 'bag'].map(k => [k, mix(c[k], C.ink, 0.24)])); return c; };

/** The runner, seen from the side with feet at 0, 0. One unit is one tile and up is negative. */
export function drawRunner(g, look, pose) {
  const { swing, lean, air, bag, cheer } = pose, dark = look.dark;
  const limb = (x, y, a, len, w, c) => { const ex = x + Math.sin(a) * len, ey = y + Math.cos(a) * len; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); limb.x = ex; limb.y = ey; };
  const shoe = c => { g.fillStyle = c; g.beginPath(); g.ellipse(limb.x + 0.05, limb.y, 0.13, 0.075, 0, 0, 7); g.fill(); };
  g.save(); g.lineCap = 'round'; g.rotate(lean);
  const a = air ? 0.75 : swing * 0.85, b = air ? -0.55 : -swing * 0.85, up = air ? 0 : Math.abs(swing) * 0.05 - 0.03;
  g.translate(0, -up);
  limb(0.02, -0.42, b, 0.36, 0.15, dark.leg); shoe(dark.shoe);
  limb(0, -0.75, cheer ? 2.7 : -b * 1.1, 0.3, 0.11, dark.top); g.fillStyle = dark.skin; g.beginPath(); g.arc(limb.x, limb.y, 0.07, 0, 7); g.fill();
  // The bag swells with what is in it.
  g.fillStyle = dark.bag; g.beginPath(); g.ellipse(-0.24 - bag * 0.14, -0.66, 0.15 + bag * 0.2, 0.19 + bag * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = look.bag; g.beginPath(); g.ellipse(-0.25 - bag * 0.14, -0.69, 0.13 + bag * 0.18, 0.16 + bag * 0.18, 0, 0, 7); g.fill();
  limb(0, -0.42, a, 0.36, 0.16, look.leg); shoe(look.shoe);
  g.fillStyle = look.top; g.beginPath(); g.roundRect(-0.19, -0.88, 0.38, 0.52, 0.15); g.fill();
  g.fillStyle = dark.top; g.beginPath(); g.roundRect(-0.19, -0.5, 0.38, 0.14, 0.07); g.fill();
  limb(0.02, -0.77, cheer ? -2.7 : air ? 1.9 : -a * 1.1, 0.3, 0.12, look.top); g.fillStyle = look.skin; g.beginPath(); g.arc(limb.x, limb.y, 0.075, 0, 7); g.fill();
  // Head
  g.fillStyle = look.hair; g.beginPath(); g.arc(-0.04, -1.13, 0.31, 0, 7); g.fill();
  if (look.puff) { g.beginPath(); g.arc(-0.27, -1.33, 0.16, 0, 7); g.fill(); }
  g.fillStyle = look.skin; g.beginPath(); g.arc(0.03, -1.08, 0.26, 0, 7); g.fill();
  g.fillStyle = look.hair; g.beginPath(); g.moveTo(-0.27, -1.1); g.quadraticCurveTo(-0.3, -1.43, 0.04, -1.42); g.quadraticCurveTo(0.27, -1.4, 0.3, -1.17); g.quadraticCurveTo(0.08, -1.28, -0.08, -1.2); g.quadraticCurveTo(-0.12, -1.05, -0.2, -1); g.fill();
  g.fillStyle = C.ink; g.beginPath(); g.ellipse(0.16, -1.08, 0.032, 0.05, 0, 0, 7); g.fill();
  g.strokeStyle = C.ink; g.lineWidth = 0.032; g.beginPath(); g.arc(0.15, -0.98, 0.06, 0.3, cheer || air ? 2.9 : 1.9); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- sound

export const hz = midi => 440 * 2 ** ((midi - 69) / 12);

/** One place for notes and noise, with a music channel and a sound effects channel. */
export function makeSynth(random) {
  const ctx = new AudioContext(), out = ctx.createDynamicsCompressor(), master = ctx.createGain();
  const music = ctx.createGain(), tone = ctx.createBiquadFilter(), fx = ctx.createGain();
  master.connect(out).connect(ctx.destination);
  music.gain.value = 0.5; fx.gain.value = 0.7; tone.type = 'lowpass'; tone.frequency.value = 1500;
  music.connect(tone).connect(master); fx.connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;

  /** One note that slides from f to `to` and fades. */
  const note = (bus, type, f, at, len, vol, to = f) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(bus); o.start(at); o.stop(at + len + 0.02);
  };
  const hiss = (bus, kind, f, at, len, vol) => {
    const o = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    o.buffer = noise; q.type = kind; q.frequency.value = f; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(q).connect(g).connect(bus); o.start(at, random() * 0.2); o.stop(at + len);
  };

  return {
    ctx, music, tone, fx, note, hiss,
    /** Plays a named sound now. Each sound gets the time and one value. */
    player: sounds => (name, value = 0) => { if (ctx.state === 'running') sounds[name](ctx.currentTime, value); },
    duck(level) { music.gain.setTargetAtTime(level * 0.5, ctx.currentTime, 0.03); },
    mute(on) { master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.02); },
    close() { ctx.close(); },
  };
}

// ---------------------------------------------------------------- particles and floating words

/** Bits that fly off things and words that pop up. All of them are reused, so nothing is created while playing. */
export function makeBits(calm, chance) {
  const bits = Array.from({ length: 170 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, age: 0, life: 1, size: 0, color: '', kind: 0, spin: 0, fall: 0 }));
  const words = Array.from({ length: 8 }, () => ({ on: false, x: 0, y: 0, age: 0, life: 1, text: '', color: '', size: 1 }));
  let bit = 0, word = 0;
  return {
    /** kind: 0 a chip, 1 a puff, 2 a sparkle. */
    spray(n, x, y, vx, vy, spread, color, size, life, kind = 0, fall = 14) {
      for (n = Math.ceil(calm ? n / 3 : n); n > 0; n--) {
        const b = bits[bit++ % bits.length];
        b.on = true; b.x = x; b.y = y; b.vx = vx + (chance() - 0.5) * spread; b.vy = vy + (chance() - 0.5) * spread; b.age = 0;
        b.life = life * (0.6 + chance() * 0.6); b.size = size * (0.6 + chance() * 0.7); b.color = typeof color === 'string' ? color : color[chance() * color.length | 0]; b.kind = kind; b.spin = chance() * 6; b.fall = fall;
      }
    },
    say: (text, x, y, color, size = 0.8, life = 0.9) => Object.assign(words[word++ % words.length], { on: true, x, y, age: 0, life, text, color, size }),
    clear() { for (const o of bits) o.on = false; for (const o of words) o.on = false; },
    update(dt) {
      for (const b of bits) if (b.on) { b.age += dt; if (b.age > b.life) b.on = false; b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += dt * 7; }
      for (const s of words) if (s.on && (s.age += dt) > s.life) s.on = false;
    },
    /** X and Y turn tiles into pixels. */
    draw(g, T, X, Y) {
      for (const b of bits) if (b.on) {
        const k = 1 - b.age / b.life, r = b.size * T * (b.kind === 1 ? 1.3 - k * 0.6 : 0.4 + k * 0.6), x = X(b.x), y = Y(b.y);
        g.globalAlpha = Math.min(1, k * 2); g.fillStyle = b.color; g.beginPath();
        if (b.kind === 1) g.arc(x, y, r, 0, 7);
        else if (b.kind === 2) { g.moveTo(x, y - r * 1.5); g.lineTo(x + r * 0.4, y); g.lineTo(x, y + r * 1.5); g.lineTo(x - r * 0.4, y); }
        else { const c = Math.cos(b.spin) * r, s = Math.sin(b.spin) * r; g.moveTo(x + c, y + s); g.lineTo(x - s, y + c); g.lineTo(x - c * 0.8, y - s * 0.8); }
        g.fill();
      }
      g.globalAlpha = 1;
    },
    drawWords(g, T, W, X, Y, font) {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const s of words) if (s.on) {
        const k = s.age / s.life, pop = calm ? 1 : Math.min(1, k * 7) * (1 + Math.max(0, 0.3 - k) * 0.7), x = Math.max(T * 1.2, Math.min(W - T * 2, X(s.x))), y = Y(s.y + (calm ? 0 : k * 0.9));
        g.globalAlpha = Math.min(1, (1 - k) * 4); g.font = font(s.size * pop * T); g.lineWidth = T * 0.2 * s.size; g.strokeStyle = C.ink; g.strokeText(s.text, x, y); g.fillStyle = s.color; g.fillText(s.text, x, y);
      }
      g.globalAlpha = 1;
    },
  };
}

// ---------------------------------------------------------------- the screens, the loop and the controls

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.800 3.100 6.700 7.300.900-5.400 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.400-5 7.300-.900z"/></svg>';
const CSS = `
.mg{position:absolute;inset:0;overflow:hidden;background:#bfeaf0;font-family:var(--font-fredoka,"Trebuchet MS"),"Trebuchet MS",sans-serif;font-weight:500;color:${C.ink};touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.mg *{box-sizing:border-box}
.mg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.mg [hidden]{display:none!important}
.mg-top{position:absolute;inset:0 0 auto;padding:calc(10px + env(safe-area-inset-top)) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));display:flex;gap:8px;align-items:center;pointer-events:none}
.mg-pill{display:flex;align-items:center;gap:7px;height:44px;padding:0 14px 0 9px;border-radius:22px;background:#fff;font-size:23px;font-weight:600;font-variant-numeric:tabular-nums;box-shadow:0 3px 0 rgba(23,50,74,.18)}
.mg-pill svg{width:27px;height:27px}
.mg-goal{position:absolute;left:calc(12px + env(safe-area-inset-left));right:calc(12px + env(safe-area-inset-right));top:calc(62px + env(safe-area-inset-top));display:flex;gap:8px;pointer-events:none}
.mg-stars{display:flex;gap:2px}
.mg-stars svg{width:19px;height:19px;fill:none;stroke:#8aa0b1;stroke-width:2.2;stroke-linejoin:round}
.mg-stars .on svg{fill:${C.sun};stroke:#a86a10}
.mg-chip{display:flex;align-items:center;gap:7px;height:36px;padding:0 11px 0 9px;border-radius:18px;background:#fff;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;box-shadow:0 3px 0 rgba(23,50,74,.18)}
.mg-chip svg{width:21px;height:21px}
.mg-chip.ok{background:#c9f0c2}
.mg-road{position:relative;flex:1;height:10px;border-radius:5px;background:rgba(255,255,255,.65);overflow:hidden;min-width:30px}
.mg-road b{display:block;height:100%;background:${C.green};border-radius:5px;transform-origin:0 0;transform:scaleX(0)}
.mg-road i{position:absolute;top:0;width:4px;height:100%;margin-left:-2px;background:${C.red}}
.mg button{font:inherit;font-weight:600;color:${C.ink};border:0;border-radius:16px;background:#e9f1f5;min-height:52px;min-width:44px;padding:0 20px;font-size:19px;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 0 rgba(23,50,74,.16)}
.mg button:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(23,50,74,.16)}
.mg button:focus-visible{outline:3px solid ${C.ink};outline-offset:3px}
.mg button.hot{background:${C.sun};box-shadow:0 4px 0 #d9992b}
.mg .mg-pause{pointer-events:auto;width:44px;min-height:44px;height:44px;padding:0;border-radius:22px;background:#fff;display:grid;place-items:center}
.mg-tip{text-wrap:balance;position:absolute;left:50%;top:21%;transform:translateX(-50%);width:max-content;max-width:88%;text-align:center;font-size:23px;line-height:1.25;font-weight:600;background:#fff;border-radius:18px;padding:10px 18px;box-shadow:0 4px 0 rgba(23,50,74,.16);pointer-events:none}
.mg-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:calc(66px + env(safe-area-inset-top));gap:12px;text-align:center;pointer-events:none}
.mg-start h1{margin:0;font-size:clamp(44px,14vmin,84px);line-height:1;font-weight:600;color:#fff;text-shadow:0 4px 0 ${C.ink},0 -2px 0 ${C.ink},2px 0 0 ${C.ink},-2px 0 0 ${C.ink},2px 3px 0 ${C.ink},-2px 3px 0 ${C.ink}}
.mg-start p{text-wrap:balance;margin:0;font-size:19px;line-height:1.3;font-weight:600}
.mg-goals{background:#fff;border-radius:20px;padding:12px 18px;max-width:330px;box-shadow:0 4px 0 rgba(23,50,74,.16);display:grid;gap:9px}
.mg-marks{display:flex;justify-content:center;gap:20px;font-size:17px;font-weight:600}
.mg-marks span{display:grid;justify-items:center;gap:2px}
.mg-marks svg{width:32px;height:32px;fill:${C.sun};stroke:#a86a10;stroke-width:1.6;stroke-linejoin:round}
.mg-card .mg-marks svg{width:40px;height:40px;fill:#eef3f6;stroke:#8aa0b1}
.mg-card .mg-marks .on svg{fill:${C.sun};stroke:#a86a10}
.mg-card .next{background:#fff3cf;border-radius:14px;padding:10px 13px}
.mg-start b{margin-top:6px;background:${C.sun};border-radius:18px;padding:13px 28px;font-size:23px;font-weight:600;box-shadow:0 5px 0 #d9992b}
.mg .mg-leave{pointer-events:auto;min-height:44px;padding:0 24px;font-size:17px;background:rgba(255,255,255,.92)}
.mg-start small{font-size:15px;line-height:1.3;font-weight:500;color:#4b647a}
.mg-shade{touch-action:pan-y;position:absolute;inset:0;display:grid;place-items:center;background:rgba(23,50,74,.34);padding:16px calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));overflow:auto}
.mg-card{width:100%;max-width:360px;background:#fff;border-radius:26px;padding:22px;box-shadow:0 8px 0 rgba(23,50,74,.2);display:grid;gap:12px}
.mg-card h2{margin:0;font-size:29px;line-height:1.15;font-weight:600;text-align:center}
.mg-card dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:5px 0;font-size:18px}
.mg-card dd{margin:0;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.mg-card .sum{border-top:2px solid #dfe8ee;padding-top:7px;font-weight:600;font-size:21px}
.mg-card p{margin:0;font-size:18px;line-height:1.4}
.mg-card .best{text-align:center;color:#4b647a;font-size:16px}
.mg-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media (max-height:480px){.mg-card{max-width:560px;padding:14px 20px;gap:8px}.mg-start{padding-top:calc(58px + env(safe-area-inset-top));gap:9px}.mg-start h1{font-size:44px}.mg-goals{max-width:560px;padding:9px 16px;gap:5px}.mg-start p{font-size:18px}.mg-marks svg{width:24px;height:24px}.mg-start b{padding:9px 26px;margin:0}
.mg-end{max-width:760px;grid-template-columns:1fr 1fr;column-gap:26px;align-items:start}.mg-end h2,.mg-end .mg-marks{grid-column:1}.mg-end h2{font-size:25px}.mg-end .mg-marks svg{width:30px;height:30px}.mg-end dl{grid-column:1;grid-row:3/7;font-size:17px;gap:3px 0}.mg-end p,.mg-end .mg-row{grid-column:2;font-size:16px;line-height:1.3}.mg-end p[data-id=line]{grid-row:1/3}.mg-end .mg-row{align-self:end}.mg-tip{top:19%}}
`;

export const signed = v => v < 0 ? `−${-v}` : `${v}`;

const page = ({ title, cta, top, goal, leave }) => `
<canvas></canvas>
<div class="mg-top">${top}
  <div class="mg-road"><b data-id="road"></b></div>
  <button class="mg-pause" data-do="pause" aria-label="Pause"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2v14M13 2v14" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/></svg></button>
</div>
<div class="mg-goal" data-id="goal"><div class="mg-chip" data-id="minePill"><span data-id="mine"></span><span class="mg-stars" data-id="stars"></span></div>${goal}</div>
<div class="mg-tip" data-id="tip" hidden></div>
<div class="mg-start" data-id="start"><h1>${title}</h1><div class="mg-goals"><p data-id="startLine"></p><p data-id="goalLine"></p><div class="mg-marks" data-id="goalMarks"></div>${leave ? '<small>This is game money, not your own.</small>' : ''}</div><b>${cta}</b>${leave ? '<button class="mg-leave" data-do="leave">Leave</button>' : ''}</div>
<div class="mg-shade" data-id="menu" hidden><div class="mg-card"><h2>Paused</h2><button class="hot" data-do="resume">Keep going</button><button data-do="again">Start over</button><button data-do="sound" data-id="sound"></button>${leave ? '<button data-do="leave">Leave</button>' : ''}</div></div>
<div class="mg-shade" data-id="end" hidden><div class="mg-card mg-end"><h2 data-id="endTitle"></h2><div class="mg-marks" data-id="endMarks"></div><dl data-id="sums"></dl><p data-id="line" aria-live="polite"></p><p class="next" data-id="next"></p><p class="best" data-id="best"></p><div class="mg-row"><button data-do="done">Done</button><button class="hot" data-do="again">Go again</button></div></div></div>`;

/**
 * Everything around a game that is not the game: the start, pause and end screens, sound, the frame loop and the controls.
 * Call `open(hooks)` last. It returns the function that stops the game.
 *
 * `leave` is called when the player leaves with no finished round. Without it there are no Leave buttons.
 *
 * hooks  mode()        'ready', 'run' and 'card' mean the same in every game. The rest are the game's own.
 *        layout(W, H)  the screen has a new size: draw the pictures again
 *        reset()       set up a new round, waiting for the first tap. begin() starts it
 *        update(dt), draw()
 *        note(n, at)   play sixteenth note n of the song. singing(): is there music now?
 *        tune()        sound has just come on
 *        down(e), move(e), up(e)   the thumb. key(code), keyUp(code) for the codes in `keys`
 *        resumed()     back from the pause menu
 */
export function shell(el, { title, cta, top = '', goal = '', css = '', money = '', level, speed, sound, seed, done, leave, makeAudio }) {
  const root = document.createElement('div');
  root.className = 'mg'; root.innerHTML = `<style>${CSS}${css}</style>${page({ title, cta, top, goal, leave })}`;
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(root);
  const ui = {}; for (const n of root.querySelectorAll('[data-id]')) ui[n.dataset.id] = n;
  const canvas = root.querySelector('canvas'), g = canvas.getContext('2d', { alpha: false });
  ui.goalMarks.innerHTML = ui.endMarks.innerHTML = level.stars.map(n => `<span>${STAR}${money}${n}</span>`).join('');
  ui.stars.innerHTML = level.stars.map(() => `<span>${STAR}</span>`).join('');
  const face = getComputedStyle(root).fontFamily, soundChance = random(seed ^ 0x77);
  let on, muted = !sound, best = null, sent = false, frame = 0, last = 0, W = 0, H = 0, tipText = '';

  // Never sharper than 2x. A phone that cannot keep up gets fewer pixels, not fewer frames.
  let quality = 1, slow = 0, seen = 0;
  const setSharpness = () => { s.unit = Math.max(1, Math.min(2, devicePixelRatio || 1) * quality); canvas.width = Math.round(W * s.unit); canvas.height = Math.round(H * s.unit); };
  const keepUp = ms => {
    if (on.mode() !== 'run' || ms > 250) return;
    slow += ms;
    if (++seen < 90) return;
    if (slow / seen > 19.5 && s.unit > 1) { quality *= 0.8; setSharpness(); }
    slow = seen = 0;
  };

  const fontNames = new Map(), timers = new Set();
  const s = {
    root, ui, g, face, unit: 1, time: 0, paused: false, audio: null,
    song: 0, next: 0, // the beat the music is on, and the next sixteenth note to line up
    font(px) { px = Math.max(1, Math.round(px)); let f = fontNames.get(px); if (!f) fontNames.set(px, f = `600 ${px}px ${face}`); return f; },
    play(name, value) { if (s.audio && !muted) s.audio.play(name, value); },
    tip(text) { if (text === tipText) return; tipText = text; ui.tip.textContent = text; ui.tip.hidden = !text; },
    later(f, ms) { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); },
    /** Phones only allow sound after a tap, so this waits for one. A muted game never asks for it. */
    openAudio() {
      if (muted) return;
      s.audio ??= makeAudio(soundChance);
      s.audio.ctx.resume(); s.audio.mute(false); s.audio.duck(1); on.tune?.();
    },
    /** Skips the notes that were missed while there was no music. */
    catchUp() { s.next = Math.max(s.next, Math.ceil(s.song * 4)); },
    /** Lights the stars the player has right now. */
    light(have) { let lit = 0; for (let i = 0; i < level.stars.length; i++) { const got = have >= level.stars[i]; lit += got; ui.stars.children[i].className = got ? 'on' : ''; } return lit; },
    /** The end screen. `r` is what the rules returned: score, kept, stars, tip and line. */
    finish(r, { heading, unit, rows, total }) {
      const old = best; if (!best || r.score > best.score || (r.score === best.score && r.kept > best.kept)) best = r;
      ui.endTitle.textContent = heading;
      [...ui.endMarks.children].forEach((m, i) => { m.className = i < r.stars ? 'on' : ''; }); ui.endMarks.setAttribute('role', 'img'); ui.endMarks.setAttribute('aria-label', `${r.stars} of ${level.stars.length} stars. They need ${level.stars.map(n => money + n).join(', ')} ${unit}.`);
      ui.next.hidden = !r.tip; ui.next.textContent = `Next time: ${r.tip}`;
      ui.sums.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('') + `<dt class="sum">${total[0]}</dt><dd class="sum">${total[1]}</dd>`;
      ui.line.textContent = r.line;
      ui.best.textContent = `Score ${r.score} of 100${!old ? '' : best === r ? '. Your best yet!' : `. Your best is ${best.score}`}`;
      ui.end.hidden = false;
      // A tap meant for the game should not press a button that has just appeared.
      const buttons = [...ui.end.querySelectorAll('button')]; for (const b of buttons) b.disabled = true;
      s.later(() => { for (const b of buttons) b.disabled = false; buttons[1].focus({ preventScroll: true }); }, 450);
    },
    open,
  };

  const reset = () => { ui.start.hidden = false; ui.end.hidden = ui.menu.hidden = true; s.tip(''); on.reset(); ui.goal.hidden = true; };
  const begin = () => { s.openAudio(); ui.start.hidden = true; ui.goal.hidden = false; on.begin(); };

  // Notes are lined up just ahead of the beat the game is on.
  const compose = () => {
    if (!s.audio || s.paused || muted || s.audio.ctx.state !== 'running' || !on.singing()) return;
    const beat = s.song + Math.min(0.05, (performance.now() - last) / 1000) * speed, now = s.audio.ctx.currentTime;
    while (s.next / 4 < beat + 0.13 * speed) {
      const at = now + (s.next / 4 - beat) / speed;
      if (at > now - 0.02) on.note(s.next, Math.max(now, at));
      s.next++;
    }
  };

  const resize = () => {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; setSharpness(); fontNames.clear();
    on.layout(W, H); on.draw();
  };
  const loop = now => {
    frame = 0; keepUp(now - last); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; s.time += dt;
    on.update(dt); on.draw();
    if (!s.paused) frame = requestAnimationFrame(loop);
  };
  const run = () => { if (!frame && !s.paused) { last = performance.now(); frame = requestAnimationFrame(loop); } };

  const soundLabel = () => { ui.sound.textContent = muted ? 'Sound is off' : 'Sound is on'; ui.sound.setAttribute('aria-pressed', String(!muted)); };
  const pause = () => {
    if (s.paused || on.mode() === 'ready' || on.mode() === 'card') return;
    s.paused = true; on.up?.(); cancelAnimationFrame(frame); frame = 0; s.audio?.ctx.suspend(); ui.menu.hidden = false; soundLabel(); ui.menu.querySelector('button').focus({ preventScroll: true });
  };
  const resume = () => {
    if (!s.paused) return; s.paused = false; ui.menu.hidden = true; s.audio?.ctx.resume(); document.activeElement?.blur();
    on.resumed(); run();
  };
  const act = {
    pause, resume,
    again() { s.paused = false; document.activeElement?.blur(); reset(); begin(); run(); },
    sound() { muted = !muted; if (muted) s.audio?.mute(true); else { s.openAudio(); if (s.paused) s.audio.ctx.suspend(); } s.catchUp(); soundLabel(); },
    // The best round counts, so playing again can only help.
    done() { if (sent || !best) return; sent = true; done({ score: best.score, stars: best.stars, line: best.line }); },
    // A finished round still counts for someone who leaves in the middle of the next one.
    leave() { if (best) act.done(); else if (!sent) { sent = true; leave(); } },
  };

  const used = e => on.keys.includes(e.code);
  const onClick = e => { const b = e.target.closest('button'); if (b && !b.disabled) act[b.dataset.do]?.(); };
  const onDown = e => { if (e.target.closest('button, .mg-shade')) return; e.preventDefault(); if (s.paused) return; if (on.mode() === 'ready') begin(); else on.down(e); };
  const onMove = e => { if (!s.paused) on.move?.(e); };
  const onUp = e => on.up?.(e);
  const onKey = e => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) { if (leave && e.code === 'Escape' && on.mode() === 'ready') act.leave(); else (s.paused ? resume : pause)(); } return; }
    if (!used(e) || s.paused || on.mode() === 'card') return;
    e.preventDefault(); if (e.repeat) return; if (on.mode() === 'ready') begin(); else on.key(e.code);
  };
  const onKeyUp = e => { if (used(e)) on.keyUp?.(e.code); if (e.code === 'Space' && !s.paused && on.mode() !== 'card') e.preventDefault(); };
  const onHide = () => { if (document.hidden) pause(); };
  const watcher = new ResizeObserver(resize);
  let beatTimer;

  function open(hooks) {
    on = hooks;
    root.addEventListener('click', onClick); root.addEventListener('pointerdown', onDown);
    const global = [['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp], ['blur', onUp], ['keydown', onKey], ['keyup', onKeyUp]];
    for (const [name, f] of global) addEventListener(name, f);
    document.addEventListener('visibilitychange', onHide);
    beatTimer = setInterval(compose, 25);
    reset(); resize(); watcher.observe(root); run();
    return function stop() {
      cancelAnimationFrame(frame); frame = 0; s.paused = true; clearInterval(beatTimer); for (const id of timers) clearTimeout(id);
      watcher.disconnect(); for (const [name, f] of global) removeEventListener(name, f);
      document.removeEventListener('visibilitychange', onHide);
      s.audio?.close(); s.audio = null; root.remove();
    };
  }
  return s;
}
