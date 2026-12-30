/** Everything in Debt Drag that is drawn once and reused: the ground and what stands on it. */
import { C, mix, poly, round, disc, facets, artKit, scenery } from '../shared.js';

/** Makes all the pictures for one screen size. `T` is pixels in a tile, `font` is the resolved font. */
export function makeArt(T, dpr, seed, font, level) {
  const kit = artKit(T, dpr, seed, font), { rnd, between, pick, sprite, strip, label } = kit;
  const { far, hills, town, cloud, sunDisc } = scenery(kit);

  // ---- the ground: a path on a sandy cliff, 12 tiles long
  const ground = strip(12, 3.4, () => [[0, g => {
    poly(g, '#e2b873', 0, -3, 12, -3, 12, 0, 0, 0);
    for (let x = 0; x < 12; x += 1.5) {
      const a = between(-2.2, -1.5), c = pick(['#d9aa62', '#edc887', '#e7c07c']);
      poly(g, c, x, -2.6, x + 1.5, -2.6, x + 0.9, a); poly(g, mix(c, '#a86f3c', 0.35), x, 0, x + 1.5, 0, x + 0.6, a + 0.7);
    }
    poly(g, '#c48a4c', 0, -2.75, 12, -2.75, 12, -2.5, 0, -2.5);
    for (let x = 0; x < 12; x += 0.75) poly(g, x / 0.75 % 2 ? '#5bb052' : '#4fa24b', x, -2.95, x + 0.75, -2.95, x + 0.5, -2.45 - (x * 7 % 3) * 0.05, x + 0.25, -2.62);
    poly(g, C.green, 0, -3.02, 12, -3.02, 12, -2.8, 0, -2.8); poly(g, '#8bd873', 0, -3.06, 12, -3.06, 12, -2.96, 0, -2.96);
  }]]);

  // ---- things on the road
  const coinShape = (g, r, edge, face, mark) => { disc(g, edge, 0, 0.05 * r, r); disc(g, face, 0, -0.04 * r, r * 0.86); mark(g); };
  const coin = sprite(1, 1, 0.5, 0.5, g => coinShape(g, 0.34, '#d9992b', C.sun, () => { g.strokeStyle = '#fff3b8'; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, 0.21, 2.6, 4.8); g.stroke(); round(g, '#c98a1e', -0.04, -0.15, 0.08, 0.28, 0.03); round(g, '#c98a1e', -0.14, -0.05, 0.28, 0.08, 0.03); }));
  // Coins that pay the ball are six-sided with a minus sign, so color is never the only clue.
  const payCoin = sprite(1, 1, 0.5, 0.5, g => {
    const hex = (r, y, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r); g.fill(); };
    hex(0.38, 0.04, '#1f6f61'); hex(0.33, -0.02, '#5fd0b4'); round(g, C.paper, -0.17, -0.07, 0.34, 0.11, 0.04);
  });
  const bigCoin = sprite(1.8, 1.8, 0.9, 0.9, g => { disc(g, 'rgba(255,255,255,.45)', 0, 0, 0.86); coinShape(g, 0.68, '#d9992b', C.sun, () => { g.strokeStyle = '#fff3b8'; g.lineWidth = 0.08; g.beginPath(); g.arc(0, 0, 0.5, 2.6, 4.6); g.stroke(); label(g, '5', 0, 0.02, 0.78, '#a86a10'); }); });
  const shadow = sprite(2, 0.5, 1, 0.25, g => { g.scale(1, 0.2); disc(g, 'rgba(23,50,74,.22)', 0, 0, 0.95); });
  const cone = sprite(1.4, 1.3, 0.7, 1.15, g => {
    round(g, '#a82a2c', -0.48, -0.16, 0.96, 0.18, 0.05);
    poly(g, C.red, -0.32, -0.14, -0.08, -1, 0.08, -1, 0.32, -0.14); poly(g, '#b92e30', 0.08, -0.14, 0.03, -1, 0.08, -1, 0.32, -0.14);
    poly(g, C.paper, -0.25, -0.38, -0.18, -0.64, 0.18, -0.64, 0.25, -0.38); poly(g, '#d9dfe6', 0.06, -0.38, 0.05, -0.64, 0.18, -0.64, 0.25, -0.38);
  });
  const crates = sprite(2, 1.2, 1, 1.1, g => {
    for (const x of [-0.8, 0]) {
      round(g, '#7b3f7f', x, -0.86, 0.8, 0.88, 0.05); round(g, '#b36bc0', x + 0.05, -0.82, 0.7, 0.78, 0.04); round(g, '#8f4f9c', x + 0.15, -0.72, 0.5, 0.58, 0.03);
      g.strokeStyle = '#b36bc0'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(x + 0.17, -0.18); g.lineTo(x + 0.63, -0.68); g.stroke();
      poly(g, '#d59be0', x + 0.05, -0.82, x + 0.75, -0.82, x + 0.7, -0.74, x + 0.1, -0.74);
    }
  });
  const gull = up => sprite(2, 1.8, 1, 0.9, g => {
    const y = up ? -0.7 : 0.45;
    poly(g, '#c5d3df', 0.05, -0.05, 0.55, y * 0.9, 0.4, 0.08); poly(g, C.paper, -0.5, 0, 0.1, -0.22, 0.55, -0.02, 0.75, 0.1, 0.1, 0.24);
    poly(g, '#e3ebf2', -0.15, 0, 0.3, y, 0.3, 0.05); poly(g, C.ink, 0.17, y * 0.72, 0.3, y, 0.3, y * 0.6);
    disc(g, C.paper, -0.48, -0.08, 0.2); poly(g, C.coral, -0.64, -0.14, -0.95, -0.02, -0.62, 0.04); disc(g, C.ink, -0.53, -0.12, 0.045);
    g.strokeStyle = C.red; g.lineWidth = 0.06; g.beginPath(); g.moveTo(-0.64, -0.26); g.lineTo(-0.44, -0.2); g.stroke();
  });
  const pad = sprite(2, 0.8, 1, 0.65, g => { round(g, C.ink, -0.6, -0.14, 1.2, 0.16, 0.05); g.strokeStyle = '#8fa3b3'; g.lineWidth = 0.09; for (const x of [-0.3, 0.3]) { g.beginPath(); g.moveTo(x - 0.1, -0.1); g.lineTo(x + 0.1, -0.2); g.lineTo(x - 0.1, -0.3); g.stroke(); } round(g, '#c9582f', -0.72, -0.46, 1.44, 0.2, 0.09); round(g, C.coral, -0.72, -0.52, 1.44, 0.17, 0.08); poly(g, C.paper, -0.2, -0.38, 0, -0.5, 0.2, -0.38, 0, -0.43); });
  const flag = on => sprite(1.4, 2.2, 0.3, 2.1, g => { round(g, C.ink, -0.05, -2, 0.1, 2, 0.04); const c = on ? C.green : '#b9c8d3'; poly(g, c, 0.05, -1.95, 0.95, -1.62, 0.05, -1.25); poly(g, mix(c, C.ink, 0.18), 0.05, -1.62, 0.95, -1.62, 0.05, -1.25); if (on) { g.strokeStyle = C.paper; g.lineWidth = 0.09; g.beginPath(); g.moveTo(0.18, -1.62); g.lineTo(0.3, -1.5); g.lineTo(0.52, -1.76); g.stroke(); } });
  const mark = sprite(1, 0.4, 0.5, 0.2, g => { poly(g, C.sun, -0.4, 0.1, 0, -0.16, 0.4, 0.1, 0.22, 0.1, 0, -0.03, -0.22, 0.1); });
  const balloon = sprite(1, 1.8, 0.5, 1.7, g => { g.strokeStyle = C.ink; g.lineWidth = 0.03; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.8); g.stroke(); facets(g, 0, -1.2, 0.42, 10, '#ffb39a', C.coral, C.red); });

  const deckPiece = sprite(1, 2, 0, 0, g => {
    round(g, '#1f6f61', 0, 0.08, 1.01, 0.3, 0); round(g, C.teal, 0, 0, 1.01, 0.22, 0); round(g, '#6fd6bd', 0, 0, 1.01, 0.08, 0);
    round(g, '#1f6f61', 0.49, 0, 0.03, 0.3, 0); round(g, '#2b7f70', 0.42, 0.36, 0.16, 1.5, 0.02); round(g, '#1f6f61', 0.52, 0.36, 0.06, 1.5, 0);
  });
  const ballIcon = (g, x, y, r) => { disc(g, C.ink, x, y, r); disc(g, '#5f7f9b', x - r * 0.3, y - r * 0.35, r * 0.28); g.strokeStyle = C.ink; g.lineWidth = r * 0.32; g.beginPath(); g.arc(x + r * 0.95, y - r * 1.05, r * 0.38, 0, 7); g.stroke(); };
  const bagIcon = (g, x, y, r) => { poly(g, '#a86a10', x - r * 0.4, y - r * 1.25, x + r * 0.4, y - r * 1.25, x + r * 0.22, y - r * 0.7, x - r * 0.22, y - r * 0.7); disc(g, '#a86a10', x, y + r * 0.1, r * 0.95); round(g, C.sun, x - r * 0.1, y - r * 0.35, r * 0.2, r * 0.9, 0.02); round(g, C.sun, x - r * 0.45, y, r * 0.9, r * 0.2, 0.02); };
  const board = (g, x, y, w, h, c, d) => { round(g, d, x, y + 0.09, w, h, 0.14); round(g, c, x, y, w, h, 0.14); };
  const signs = free => ({
    up: sprite(3.2, 2.2, 0.2, 2.1, g => {
      round(g, '#2b7f70', 0.3, -0.9, 0.12, 0.95, 0.03); board(g, 0, -1.95, 2.8, 1.05, free ? C.sun : '#5fd0b4', free ? '#c98a1e' : '#1f6f61');
      if (free) { bagIcon(g, 0.5, -1.36, 0.28); label(g, 'KEEP', 1.75, -1.38, 0.62, C.ink); }
      else { ballIcon(g, 0.46, -1.34, 0.28); label(g, 'PAY', 1.75, -1.38, 0.68, C.ink); }
    }),
    down: sprite(3.2, 1.5, 0.2, 0.1, g => { board(g, 0, 0, 2.8, 1.05, C.sun, '#c98a1e'); bagIcon(g, 0.5, 0.59, 0.28); label(g, 'KEEP', 1.75, 0.57, 0.62, C.ink); }),
  });

  /** The same boards without a post, for the coin trails in a flight. */
  const floating = (text, c, d, icon) => sprite(3, 1.4, 1.5, 0.7, g => { board(g, -1.4, -0.55, 2.8, 1.05, c, d); icon(g, -0.92, 0.04, 0.28); label(g, text, 0.35, 0, 0.62, C.ink); });
  const airSigns = [floating('PAY', '#5fd0b4', '#1f6f61', ballIcon), floating('KEEP', C.sun, '#c98a1e', bagIcon)];
  const storm = sprite(2.4, 2.2, 1.2, 1, g => {
    for (const [x, y, r] of [[-0.5, 0.05, 0.42], [0, -0.18, 0.56], [0.52, 0.05, 0.42]]) facets(g, x, y, r, 9, '#8f86b8', '#5d5488', '#352f5c', 0.85);
    round(g, '#453d70', -0.85, 0.05, 1.7, 0.36, 0.18);
    poly(g, C.sun, 0.12, 0.3, -0.25, 0.75, -0.02, 0.75, -0.16, 1.12, 0.3, 0.6, 0.06, 0.6, 0.26, 0.3);
  });
  const wall = sprite(1.8, 3.2, 0.9, 3.1, g => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
      const c = (x + y) % 2 ? '#e08a4c' : '#cf7440', l = -0.7 + x * 0.7, t = -0.74 * (y + 1);
      round(g, mix(c, C.ink, 0.35), l, t, 0.7, 0.76, 0.05); round(g, c, l + 0.04, t + 0.03, 0.62, 0.63, 0.04); poly(g, mix(c, C.paper, 0.35), l + 0.04, t + 0.03, l + 0.66, t + 0.03, l + 0.58, t + 0.13, l + 0.12, t + 0.13);
    }
    disc(g, C.sun, 0, -1.5, 0.3); label(g, '+3', 0, -1.48, 0.34, C.ink);
  });
  const houseIcon = (g, x, y, r) => { poly(g, C.red, x - r * 1.15, y, x, y - r, x + r * 1.15, y); round(g, C.ink, x - r * 0.8, y, r * 1.6, r * 0.95, 0.03); round(g, C.paper, x - r * 0.2, y + r * 0.35, r * 0.4, r * 0.6, 0.02); };
  const gates = (level.bills || []).map(b => sprite(5, 5.2, 2.5, 5.1, g => {
    for (const x of [-1.5, 1.3]) { round(g, '#3b5a75', x, -3.6, 0.2, 3.6, 0.04); round(g, C.ink, x - 0.08, -0.24, 0.36, 0.26, 0.05); }
    board(g, -2.1, -4.8, 4.2, 1.25, C.paper, '#9fb4c4'); houseIcon(g, -1.5, -4.2, 0.36); label(g, `BILL ${b.cost}`, 0.4, -4.13, 0.76, C.ink);
  }));
  const boom = sprite(3, 0.4, 0.1, 0.2, g => { round(g, C.paper, 0, -0.11, 2.6, 0.22, 0.08); for (let x = 0.2; x < 2.4; x += 0.75) poly(g, C.red, x, -0.11, x + 0.36, -0.11, x + 0.26, 0.11, x - 0.1, 0.11); });
  const rocket = sprite(3.2, 1.6, 1.6, 0.8, g => {
    poly(g, '#b92e30', -0.9, -0.3, -1.35, -0.7, -0.4, -0.3); poly(g, '#b92e30', -0.9, 0.3, -1.35, 0.7, -0.4, 0.3);
    round(g, '#ffffff', -1.05, -0.34, 1.7, 0.68, 0.28); round(g, '#cfd9e2', -1.05, 0.08, 1.7, 0.26, 0.13); poly(g, C.red, 0.5, -0.32, 1.25, 0, 0.5, 0.32); poly(g, '#b92e30', 0.5, 0.06, 1.25, 0, 0.5, 0.32);
    disc(g, C.ink, 0.1, -0.04, 0.19); disc(g, C.sea, 0.1, -0.04, 0.13); round(g, C.sun, -0.62, -0.34, 0.16, 0.68, 0);
  });
  const price = level.rocket && sprite(4.4, 1.5, 2.2, 0.7, g => { board(g, -2, -0.55, 4, 1.05, '#ffb39a', '#b9532c'); ballIcon(g, -1.45, 0.06, 0.28); label(g, `+${level.rocket.cost} owed`, 0.35, 0, 0.6, C.ink); });
  const bunch = sprite(2.4, 3, 1.2, 2.9, g => {
    g.strokeStyle = C.ink; g.lineWidth = 0.035; for (const [x, y] of [[-0.55, -1.35], [0.5, -1.4], [0, -1.8]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); }
    facets(g, -0.6, -1.7, 0.46, 10, '#ffb39a', C.coral, C.red); facets(g, 0.56, -1.75, 0.46, 10, '#c9b3f7', C.purple, '#6b4bb0'); facets(g, 0, -2.25, 0.52, 10, '#fff0b0', C.sun, '#d9992b');
  });
  const stars = sprite(14, 11, 0, 11, g => { for (let i = 0; i < 46; i++) disc(g, i % 5 ? '#ffffff' : C.sun, rnd() * 14, -rnd() * 10.8, between(0.02, 0.06)); }, 1);
  const moon = sprite(5, 5, 2.5, 2.5, g => { disc(g, 'rgba(220,230,255,.14)', 0, 0, 2.2); disc(g, 'rgba(220,230,255,.2)', 0, 0, 1.6); facets(g, 0, 0, 1.05, 12, '#ffffff', '#eef2ff', '#c3cdf0'); for (const [x, y, r] of [[-0.3, 0.2, 0.2], [0.35, -0.3, 0.14], [0.3, 0.4, 0.11]]) disc(g, '#cfd8f5', x, y, r); });

  const iron = sprite(2.4, 2.4, 1.2, 1.2, g => { facets(g, 0, 0, 1.15, 11, '#7f9db8', '#3b5a75', '#0f2436'); for (let i = 0; i < 6; i++) disc(g, '#8fabc4', Math.cos(i * 1.047) * 0.92, Math.sin(i * 1.047) * 0.92, 0.07); });

  const bank = sprite(9, 7.4, 3.2, 7.2, g => {
    round(g, '#d9ccb0', -2.6, -0.3, 8, 0.32, 0.05); round(g, '#fff6e2', -2.2, -4.2, 7.2, 3.9, 0.05); round(g, '#e8dabd', 3.5, -4.2, 1.5, 3.9, 0.05);
    round(g, C.ink, 0.5, -2.7, 1.8, 2.4, [0.9, 0.9, 0, 0]); round(g, '#2b5a7c', 0.65, -2.5, 0.7, 2.2, [0.6, 0, 0, 0]); disc(g, C.sun, 1.25, -1.2, 0.08);
    for (const x of [-1.8, -0.5, 2.8, 4.1]) { round(g, C.paper, x, -4.1, 0.6, 3.8, 0.06); round(g, '#d5cbb4', x + 0.4, -4.1, 0.2, 3.8, 0.04); }
    round(g, C.teal, -2.6, -4.75, 8, 0.6, 0.06); poly(g, '#4dbfa6', -2.7, -4.75, 1.4, -6.7, 1.4, -4.75); poly(g, '#2b7f70', 1.4, -4.75, 1.4, -6.7, 5.5, -4.75);
    label(g, 'BANK', 1.4, -4.42, 0.5, C.paper); disc(g, '#d9992b', 1.4, -5.4, 0.46); disc(g, C.sun, 1.4, -5.45, 0.42);
  });

  return { far, hills, town, cloud, sunDisc, ground, coin, payCoin, bigCoin, shadow, cone, crates, gulls: [gull(true), gull(false)], pad, flags: [flag(false), flag(true)], mark, balloon, deckPiece, signs: [signs(false), signs(true)], airSigns, storm, wall, gates, boom, rocket, price: price || pad, bunch, stars, moon, iron, bank };
}
