/** Music and sounds for Debt Drag, made in code. The tune follows the beat the game is on. */
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const ROOT = [48, 43, 45, 41];
const CHORD = [[60, 64, 67], [59, 62, 67], [60, 64, 69], [57, 60, 65]];
// Eighth notes for four bars. 0 is a rest.
const TUNE = [
  76, 0, 79, 76, 0, 72, 74, 0, 74, 0, 79, 74, 0, 71, 74, 0,
  72, 0, 76, 79, 0, 81, 79, 76, 77, 0, 76, 74, 72, 0, 74, 0,
];
const SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];

export function makeAudio(random) {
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

  /** Sixteenth note number n of the song. `light` runs from 0 (heavy ball) to 1 (free). `scene` is run, roll, fly or ride. */
  const tick = (n, at, light, free, scene) => {
    const bar = n >> 4, s = n & 15, c = bar & 3;
    if (scene === 'fly') {
      // Up in the air the drums drop out and bells take over.
      if (s === 0) { note(music, 'sine', 120, at, 0.3, 0.5, 45); for (const m of CHORD[c]) note(music, 'triangle', hz(m), at, 1.7, 0.1); }
      if (s % 8 === 0) note(music, 'triangle', hz(ROOT[c] - 12), at, 0.6, 0.4);
      if (s % 2 === 0) note(music, 'sine', hz(CHORD[c][(n >> 1) % 3] + (s % 4 ? 24 : 12)), at, 0.4, 0.2);
      if (s % 4 === 2) hiss(music, 'highpass', 8500, at, 0.04, 0.08);
      const m = TUNE[c * 8 + s / 2]; if (s % 4 === 0 && m) note(music, 'sine', hz(m + 12), at, 0.5, 0.13 + light * 0.08);
      return;
    }
    if (scene === 'roll' && s % 4 === 2) note(music, 'sine', 110, at, 0.13, 0.6, 48);
    if (scene === 'roll' && s > 11) hiss(music, 'bandpass', 1100 + (s - 12) * 500, at, 0.06, 0.26);
    if (scene === 'ride') { free = true; if (s % 2 === 1) note(music, 'square', hz(CHORD[c][(n >> 1) % 3] + 24), at, 0.06, 0.05); }
    if (s % 4 === 0) note(music, 'sine', 150, at, 0.16, 0.8, 45);
    if (s === 4 || s === 12) hiss(music, 'bandpass', 1700, at, 0.13, 0.38);
    if (s % 4 === 2) hiss(music, 'highpass', 7500, at, 0.05, 0.2);
    if (light > 0.55 && s % 2 === 1) hiss(music, 'highpass', 9000, at, 0.03, 0.09);
    if (s % 2 === 0) note(music, 'triangle', hz(ROOT[c] - 12 + (s % 4 ? 12 : 0)), at, 0.2, 0.5);
    if (s % 8 === 6 || s % 8 === 2) for (const m of CHORD[c]) note(music, 'square', hz(m), at, 0.12, 0.045);
    if (s % 2 === 0) {
      const m = TUNE[c * 8 + s / 2];
      if (m && (light > 0.35 || bar % 4 > 1)) note(music, 'square', hz(m), at, 0.17, 0.05 + light * 0.05);
      if (m && free) note(music, 'triangle', hz(m + 12), at, 0.24, 0.16);
    }
    if (free && s % 2 === 1) note(music, 'triangle', hz(CHORD[c][(n >> 1) % 3] + 12), at, 0.09, 0.09);
  };

  const wobble = () => 1 + (random() - 0.5) * 0.12;
  const sounds = {
    jump: t => note(fx, 'triangle', 300 * wobble(), t, 0.16, 0.3, 640),
    hop: t => { note(fx, 'triangle', 480 * wobble(), t, 0.16, 0.28, 980); hiss(fx, 'highpass', 3000, t, 0.08, 0.12); },
    pad: t => { note(fx, 'triangle', 220, t, 0.34, 0.4, 1100); note(fx, 'square', 330, t + 0.03, 0.2, 0.06, 1300); },
    land: (t, hard) => { note(fx, 'sine', 130 - hard * 40, t, 0.12, 0.25 + hard * 0.35, 50); hiss(fx, 'lowpass', 500, t, 0.07, 0.2 + hard * 0.2); },
    keep: (t, run) => { const m = SCALE[Math.min(run, 10)]; note(fx, 'triangle', hz(m), t, 0.12, 0.26); note(fx, 'sine', hz(m + 12), t + 0.05, 0.2, 0.16); },
    big: t => { for (const [i, m] of [79, 84, 88, 91].entries()) note(fx, 'triangle', hz(m), t + i * 0.05, 0.26, 0.26); },
    // Paying is a hammer on iron: duller than the bag's jingle, but it climbs too.
    pay: (t, run) => { const m = SCALE[Math.min(run, 10)] - 12; note(fx, 'square', hz(m), t, 0.09, 0.12); note(fx, 'triangle', hz(m + 7), t, 0.14, 0.22); hiss(fx, 'bandpass', 3200 * wobble(), t, 0.06, 0.35); },
    grow: (t, size) => { note(fx, 'sine', 95, t, 0.32, 0.5 + size * 0.3, 40); note(fx, 'sawtooth', 70, t, 0.22, 0.06 + size * 0.08, 52); for (const d of [0, 0.05, 0.09]) hiss(fx, 'bandpass', 4200, t + d, 0.04, 0.14); },
    free: t => { hiss(fx, 'highpass', 2500, t, 0.5, 0.4); note(fx, 'square', 900, t, 0.08, 0.15, 200); for (const [i, m] of [60, 64, 67, 72, 76, 79, 84].entries()) note(fx, 'triangle', hz(m), t + 0.06 + i * 0.045, 0.6, 0.24); },
    smash: t => { hiss(fx, 'lowpass', 1400, t, 0.3, 0.8); note(fx, 'sine', 120, t, 0.25, 0.7, 38); for (const [i, m] of [79, 84, 88].entries()) note(fx, 'triangle', hz(m), t + 0.05 + i * 0.05, 0.16, 0.2); },
    roll: t => { note(fx, 'sawtooth', 90, t, 0.5, 0.12, 260); hiss(fx, 'lowpass', 700, t, 0.5, 0.35); },
    fly: t => { for (const [i, m] of [72, 76, 79, 84, 88].entries()) note(fx, 'sine', hz(m), t + i * 0.06, 0.3, 0.2); },
    drop: t => { for (const d of [0, 0.07, 0.13]) hiss(fx, 'highpass', 1800, t + d, 0.04, 0.4); note(fx, 'triangle', 700, t, 0.3, 0.2, 240); },
    ride: t => { hiss(fx, 'bandpass', 900, t, 0.9, 0.7); note(fx, 'sawtooth', 110, t, 0.8, 0.16, 880); },
    paid: t => { for (const [i, m] of [76, 81, 88].entries()) note(fx, 'triangle', hz(m), t + i * 0.07, 0.24, 0.24); },
    late: t => { for (const [i, m] of [64, 60, 55].entries()) note(fx, 'square', hz(m), t + i * 0.11, 0.2, 0.1); },
    crash: t => { note(fx, 'triangle', 420, t, 0.3, 0.35, 90); hiss(fx, 'lowpass', 900, t, 0.14, 0.45); },
    check: t => { note(fx, 'sine', hz(84), t, 0.12, 0.14); note(fx, 'sine', hz(91), t + 0.08, 0.2, 0.14); },
    count: t => note(fx, 'sine', hz(76), t, 0.12, 0.25),
    chip: (t, run) => note(fx, 'triangle', hz(60 + run % 24), t, 0.06, 0.16),
    win: t => { for (const [i, m] of [72, 76, 79, 84, 79, 84, 88].entries()) note(fx, 'triangle', hz(m), t + i * 0.1, 0.36, 0.26); },
    end: t => { for (const [i, m] of [67, 69, 72].entries()) note(fx, 'triangle', hz(m), t + i * 0.14, 0.4, 0.24); },
  };

  return {
    ctx, tick,
    play(name, value = 0) { if (ctx.state === 'running') sounds[name](ctx.currentTime, value); },
    /** The music opens up as the ball gets lighter. */
    open(light) { tone.frequency.setTargetAtTime(700 * 22 ** light, ctx.currentTime, 0.25); },
    duck(level) { music.gain.setTargetAtTime(level * 0.5, ctx.currentTime, 0.03); },
    mute(on) { master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.02); },
    close() { ctx.close(); },
  };
}
