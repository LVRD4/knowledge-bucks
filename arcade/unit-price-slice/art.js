/** Everything in Unit Price Slice that is drawn once and reused: packs, items, the crate, the sign and the stall. */
import { C, mix, poly, round, disc, facets, artKit, scenery } from '../shared.js';

/** One item, about 1 tile wide, centered on 0, 0. */
export const ITEMS = {
  apple: g => {
    g.fillStyle = '#7a4a2a'; g.fillRect(-0.03, -0.5, 0.07, 0.2);
    poly(g, C.green, 0.03, -0.38, 0.3, -0.52, 0.2, -0.3);
    facets(g, -0.12, 0.04, 0.33, 9, '#ff8d7a', C.red, '#a3232c'); facets(g, 0.13, 0.05, 0.32, 9, '#ff7667', '#d93436', '#94202a');
    disc(g, 'rgba(255,255,255,.55)', -0.2, -0.1, 0.07);
  },
  juice: g => {
    g.strokeStyle = C.coral; g.lineWidth = 0.08; g.beginPath(); g.moveTo(0.08, -0.3); g.lineTo(0.12, -0.55); g.lineTo(0.27, -0.6); g.stroke();
    poly(g, '#ffe28a', -0.28, -0.3, -0.18, -0.42, 0.32, -0.42, 0.22, -0.3); poly(g, '#d98a1e', 0.22, -0.3, 0.32, -0.42, 0.32, 0.36, 0.22, 0.46);
    round(g, '#ffb52e', -0.28, -0.3, 0.5, 0.76, 0.02); round(g, C.paper, -0.28, -0.08, 0.5, 0.32, 0); disc(g, C.coral, -0.03, 0.08, 0.13); disc(g, '#ffb199', -0.06, 0.05, 0.05);
  },
  cupcake: g => {
    poly(g, '#9d74e8', -0.3, 0.04, 0.3, 0.04, 0.2, 0.46, -0.2, 0.46); for (const x of [-0.17, 0.03]) poly(g, '#7b52c7', x, 0.04, x + 0.1, 0.04, x + 0.08, 0.46, x + 0.01, 0.46);
    round(g, '#ffb3cc', -0.37, -0.12, 0.74, 0.22, 0.11); round(g, '#ffc8da', -0.27, -0.29, 0.54, 0.22, 0.11); round(g, '#ffdde8', -0.15, -0.43, 0.3, 0.2, 0.1); disc(g, C.red, 0.01, -0.47, 0.085);
    for (const [x, y, c] of [[-0.22, -0.04, C.teal], [0.04, 0, C.sun], [0.24, -0.05, C.paper], [-0.08, -0.19, C.paper], [0.14, -0.2, C.teal]]) round(g, c, x, y, 0.09, 0.04, 0.02);
  },
};
const PAPER = { apple: ['#8fd3a0', '#5fb27a'], juice: ['#8fc9ee', '#5a9fd0'], cupcake: ['#ffd9a0', '#e2a75c'] };

export const packKey = p => `${p.item}-${p.count}-${p.price}-${p.sale ? 1 : 0}`;

/** Makes all the pictures for one screen size. `T` is pixels in a tile, `font` is the resolved font. */
export function makeArt(T, dpr, seed, font, level) {
  const kit = artKit(T, dpr, seed, font), { sprite, label, rnd } = kit, art = scenery(kit);

  // ---- packs: how many on the bag, what it costs on the tag, and never which one is better
  const pack = (item, count, price, sale) => sprite(3.8, 3.5, 1.9, 1.85, g => {
    const [light, dark] = PAPER[item], tops = Math.min(count, 5);
    for (let i = 0; i < tops; i++) { g.save(); g.translate((i - (tops - 1) / 2) * 0.46, -0.98 - (i % 2) * 0.12); g.scale(0.72, 0.72); ITEMS[item](g); g.restore(); }
    round(g, C.paper, -1.4, -0.92, 2.8, 2.28, 0.28); round(g, mix(dark, C.ink, 0.35), -1.3, -0.72, 2.6, 1.98, 0.2); round(g, dark, -1.3, -0.82, 2.6, 1.98, 0.2); round(g, light, -1.3, -0.82, 2.36, 1.98, 0.2);
    for (let i = 0; i < 7; i++) poly(g, mix(light, C.paper, 0.45), -1.22 + i * 0.35, -0.8, -0.87 + i * 0.35, -0.8, -1.045 + i * 0.35, -0.62);
    label(g, String(count), -0.42, -0.18, 1.02, C.ink);
    g.save(); g.translate(0.56, -0.2); g.scale(0.92, 0.92); ITEMS[item](g); g.restore();
    round(g, 'rgba(23,50,74,.25)', -1.08, 0.36, 2.16, 0.8, 0.14); round(g, C.paper, -1.08, 0.3, 2.16, 0.8, 0.14); label(g, `$${price}`, 0, 0.73, 0.78, C.ink);
    if (sale) {
      g.save(); g.translate(0.98, -0.95); g.rotate(0.2); g.fillStyle = mix(C.red, C.ink, 0.25); g.beginPath();
      for (let i = 0; i < 24; i++) { const r = i % 2 ? 0.58 : 0.74, a = i / 24 * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.86 + 0.05); } g.fill();
      g.fillStyle = C.red; g.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 0.58 : 0.74, a = i / 24 * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.86); } g.fill();
      label(g, 'SALE!', 0, 0.02, 0.38, C.paper); g.restore();
    }
  });
  art.packs = {};
  for (const o of level.orders) for (const [count, price, sale] of o.waves.flat()) art.packs[packKey({ item: o.item, count, price, sale })] ??= pack(o.item, count, price, sale);

  art.items = {}; for (const item in ITEMS) art.items[item] = sprite(1.1, 1.2, 0.55, 0.62, ITEMS[item]);

  // ---- the crate, back and front, so the items sit inside it
  const plank = (g, x, y, w, h, c) => { round(g, mix(c, C.ink, 0.3), x, y + 0.05, w, h, 0.06); round(g, c, x, y, w, h, 0.06); round(g, mix(c, C.paper, 0.25), x + 0.05, y + 0.03, w - 0.1, 0.06, 0.03); };
  art.crateBack = sprite(5, 3.4, 2.5, 3.2, g => { round(g, '#8a5530', -2.2, -2.75, 4.4, 2.7, 0.08); for (const x of [-2.2, 1.95]) round(g, '#a56b3b', x, -2.85, 0.25, 2.85, 0.05); });
  art.crateFront = sprite(5, 2.2, 2.5, 2, g => { for (const y of [-1.2, -0.63]) plank(g, -2.3, y, 4.6, 0.54, y < -1 ? '#e0a563' : '#d3934f'); for (const x of [-2.3, 2]) plank(g, x, -1.32, 0.3, 1.32, '#c17f40'); });
  art.lid = sprite(5.4, 1.1, 2.7, 0.8, g => { plank(g, -2.5, -0.5, 5, 0.42, '#e0a563'); round(g, C.teal, -0.3, -0.56, 0.6, 0.56, 0.05); });
  art.stamp = sprite(3.4, 1.5, 1.7, 0.75, g => { g.rotate(-0.09); round(g, C.paper, -1.45, -0.5, 2.9, 1, 0.16); g.strokeStyle = C.teal; g.lineWidth = 0.1; g.beginPath(); g.roundRect(-1.33, -0.38, 2.66, 0.76, 0.1); g.stroke(); label(g, 'FULL!', 0, 0.03, 0.62, C.teal); });

  // ---- the sign with the price to beat. It is the one thing to remember, so it is big.
  art.signs = {};
  for (const o of level.orders) art.signs[o.item] = sprite(3.6, 4.3, 1.8, 4.2, g => {
    round(g, '#8a5530', -0.1, -1.2, 0.2, 1.2, 0.04); round(g, '#9fb4c4', -1.6, -3.92, 3.2, 2.86, 0.22); round(g, C.paper, -1.6, -4, 3.2, 2.86, 0.22); round(g, C.sun, -1.6, -4, 3.2, 0.72, [0.22, 0.22, 0, 0]);
    label(g, 'Usual price', 0, -3.61, 0.5, C.ink);
    label(g, `$${o.usual}`, -0.5, -2.5, 1.3, C.ink); g.save(); g.translate(0.88, -2.55); g.scale(1.1, 1.1); ITEMS[o.item](g); g.restore();
    label(g, 'each', 0, -1.5, 0.5, C.ink);
  });

  // ---- the stall: a counter with a striped cloth
  art.stall = sprite(10.4, 2.2, 5.2, 0.3, g => {
    round(g, 'rgba(23,50,74,.16)', -4.9, 1.6, 9.8, 0.24, 0.1); round(g, '#a56b3b', -4.75, 0.1, 9.5, 1.6, 0.05);
    for (let i = 0; i < 14; i++) { const x = -4.9 + i * 0.7; g.fillStyle = i % 2 ? C.paper : C.coral; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 0.7, 0); g.lineTo(x + 0.7, 0.85); g.lineTo(x + 0.35, 1.12); g.lineTo(x, 0.85); g.fill(); }
    round(g, 'rgba(23,50,74,.1)', -4.9, 0.1, 9.8, 0.2, 0); round(g, '#c98a4b', -5.1, -0.14, 10.2, 0.3, 0.08); round(g, '#eebb7d', -5.1, -0.2, 10.2, 0.2, 0.08);
  });
  art.flags = sprite(6, 1.1, 0, 0.15, g => {
    g.strokeStyle = C.ink; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, 0.7, 6, 0); g.stroke();
    for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, y = 1.4 * k * (1 - k); poly(g, [C.coral, C.sun, C.teal, C.purple, C.paper, C.green][i], i + 0.2, y - 0.02, i + 0.8, y - 0.02, i + 0.5, y + 0.55); }
  });
  art.boat = sprite(2, 2, 1, 1.8, g => { poly(g, C.paper, 0.05, -1.6, 0.05, -0.35, 0.8, -0.35); poly(g, '#dbe6ee', -0.05, -1.3, -0.05, -0.35, -0.6, -0.35); round(g, C.ink, -0.04, -1.65, 0.07, 1.4, 0.02); poly(g, C.red, -0.8, -0.28, 0.9, -0.28, 0.6, 0.08, -0.55, 0.08); });
  art.shadow = sprite(2, 0.5, 1, 0.25, g => { g.scale(1, 0.2); disc(g, 'rgba(23,50,74,.22)', 0, 0, 0.95); });
  art.glow = sprite(4.4, 4.2, 2.2, 2.1, g => { g.strokeStyle = C.ink; g.lineWidth = 0.26; g.beginPath(); g.roundRect(-1.6, -1.5, 3.2, 3.05, 0.35); g.stroke(); g.strokeStyle = C.sun; g.lineWidth = 0.14; g.stroke(); });
  art.finger = sprite(1.4, 1.8, 0.4, 0.3, g => { g.rotate(-0.35); round(g, C.ink, -0.24, -0.24, 0.48, 1.2, 0.24); round(g, C.paper, -0.17, -0.17, 0.34, 1.1, 0.17); round(g, C.ink, -0.32, 0.5, 0.96, 0.9, 0.3); round(g, C.paper, -0.25, 0.55, 0.82, 0.78, 0.25); });
  /** Where each item lies in the crate: rows of ten, each a little untidy. */
  art.pile = Array.from({ length: Math.max(...level.orders.map(o => o.need)) }, (_, i) => ({ x: -1.86 + (i % 10) * 0.41 + (i / 10 & 1) * 0.08, y: 1.36 + (i / 10 | 0) * 0.5, turn: (rnd() - 0.5) * 0.7 }));
  return art;
}
