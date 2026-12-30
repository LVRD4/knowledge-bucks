/** Music and sounds for Unit Price Slice, made in code. A streak of good choices adds instruments. */
import { makeSynth, hz } from '../shared.js';

const ROOT = [41, 48, 50, 46];
const CHORD = [[60, 65, 69], [60, 64, 67], [62, 65, 69], [58, 62, 65]];
// Eighth notes for four bars. 0 is a rest.
const TUNE = [
  77, 0, 81, 0, 84, 81, 0, 77, 79, 0, 76, 0, 72, 0, 76, 79,
  77, 0, 81, 84, 0, 86, 84, 0, 82, 0, 81, 79, 77, 0, 79, 0,
];
const SCALE = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89];

export function makeAudio(random) {
  const synth = makeSynth(random), { music, tone, fx, note, hiss } = synth;
  tone.frequency.value = 5200;

  /** Sixteenth note number n of the song. `heat` runs from 0 to 1 with the streak. `rest` is the calm between two crates. */
  const tick = (n, at, heat, rest) => {
    const bar = n >> 4, s = n & 15, c = bar & 3;
    // A wooden marimba keeps time, and everything else joins in as the streak grows.
    if ([0, 3, 6, 10, 12, 14].includes(s)) { const m = CHORD[c][(s >> 1) % 3]; note(music, 'triangle', hz(m), at, 0.16, 0.34); note(music, 'sine', hz(m + 24), at, 0.05, 0.12); }
    if (s % 8 === 0 || s === 6) note(music, 'triangle', hz(ROOT[c] + (s === 6 ? 7 : 0)), at, 0.26, 0.55);
    if (rest) { if (s % 4 === 2) hiss(music, 'highpass', 8000, at, 0.04, 0.1); return; }
    if (s % 4 === 0) note(music, 'sine', 140, at, 0.15, 0.7, 45);
    if (s % 2 === 0) hiss(music, 'highpass', 8000, at, 0.04, s % 4 ? 0.2 : 0.09);
    if (s === 4 || s === 12) hiss(music, 'bandpass', 1900, at, 0.11, 0.34);
    if (heat > 0.3 && s % 2 === 1) hiss(music, 'highpass', 9500, at, 0.03, 0.1);
    if (heat > 0.15 && s % 2 === 0) { const m = TUNE[c * 8 + s / 2]; if (m) note(music, 'square', hz(m), at, 0.15, 0.04 + heat * 0.05); }
    if (heat > 0.6 && s % 2 === 0) { const m = TUNE[c * 8 + s / 2]; if (m) note(music, 'triangle', hz(m + 12), at, 0.22, 0.13); }
    if (heat > 0.8 && s % 2 === 1) note(music, 'triangle', hz(CHORD[c][(n >> 1) % 3] + 12), at, 0.08, 0.1);
  };

  const run = (t, list, gap, len, vol, kind = 'triangle') => list.forEach((m, i) => note(fx, kind, hz(m), t + i * gap, len, vol));
  const sounds = {
    up: (t, i) => { note(fx, 'triangle', 200 + i * 45, t, 0.2, 0.26, 520 + i * 70); hiss(fx, 'lowpass', 900, t, 0.1, 0.2); },
    swish: t => hiss(fx, 'bandpass', 2600, t, 0.1, 0.16),
    // A good deal rings, higher with every one in a row. A bad deal lands with a thud.
    good: (t, streak) => { const k = Math.min(streak, 7); hiss(fx, 'highpass', 2600, t, 0.16, 0.5); note(fx, 'sine', 170, t, 0.14, 0.5, 55); run(t + 0.02, [SCALE[k], SCALE[k + 2], SCALE[k + 3] + 12], 0.045, 0.26, 0.27); },
    bad: t => { hiss(fx, 'lowpass', 1300, t, 0.2, 0.6); note(fx, 'sine', 120, t, 0.24, 0.55, 48); run(t + 0.05, [58, 53], 0.13, 0.22, 0.09, 'square'); },
    double: t => run(t + 0.1, [77, 81, 84, 89], 0.05, 0.3, 0.26),
    drop: (t, i) => note(fx, 'triangle', hz(SCALE[i % 8] + 12), t, 0.07, 0.13),
    bounce: t => note(fx, 'triangle', 340, t, 0.12, 0.16, 170),
    phew: t => note(fx, 'sine', 520, t, 0.16, 0.12, 330),
    missed: t => run(t, [69, 65], 0.1, 0.18, 0.13),
    poor: t => run(t, [55, 55], 0.1, 0.09, 0.09, 'square'),
    full: t => { note(fx, 'sine', 100, t, 0.2, 0.7, 42); hiss(fx, 'lowpass', 1100, t, 0.12, 0.6); run(t + 0.12, [72, 77, 81, 84], 0.07, 0.34, 0.25); },
    pay: t => run(t, [84, 79], 0.07, 0.12, 0.14),
    order: t => { hiss(fx, 'bandpass', 700, t, 0.35, 0.3); run(t + 0.1, [65, 72], 0.1, 0.2, 0.2); },
    count: t => note(fx, 'sine', hz(77), t, 0.12, 0.25),
    win: t => run(t, [65, 69, 72, 77, 72, 77, 81, 84], 0.095, 0.36, 0.25),
    end: t => run(t, [65, 67, 69], 0.14, 0.4, 0.24),
  };
  return { ...synth, tick, play: synth.player(sounds) };
}
