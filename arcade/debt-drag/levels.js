/**
 * Levels as plain data. Times are beats of the music and heights are tiles.
 *
 * parts  Stretches that play differently. roll: downhill, the ball pulls you, `pace` times as fast. fly: hold to rise.
 * run    [beat, kind, extra]. You tap on that beat for cone, crates and pit. Nothing to tap for the rest:
 *        gull (run under it), pad (launches you), wall (the ball smashes it), storm (a cloud at height `extra`).
 *        extra: 'arc' puts three coins over the jump, 'sky' hangs a 5-coin that takes a double jump.
 * guide  Single coins that show the way through a flight: [beat, height, worth].
 * forks  The road splits. Up pays the ball, down goes in the bag. `cones` are taps on the upper road. `air`: in a flight.
 * bills  Coins that must be in the bag at that beat. What is missing goes on the ball, with the late fee.
 * rocket Jump to take it. It costs coins you do not have, so it goes on the ball.
 * checks Where you restart after a crash.
 * moods  The time of day from that beat: day, gold, sunset, night.
 * owe    Coins borrowed at the start. rate is the interest added every four beats.
 * stars  Coins of your own at the end for one, two and three stars. One star beats the level.
 * par    Coins kept that earn full marks. The test proves it can be reached.
 */
export const levels = [
  {
    id: 'first-loan', name: 'First Loan', bpm: 124, owe: 20, rate: 0.04, fee: 8, finish: 138, par: 54, stars: [15, 30, 50],
    parts: [{ kind: 'roll', from: 27, to: 47, pace: 1.35 }, { kind: 'fly', from: 54, to: 76 }, { kind: 'fly', from: 113, to: 126 }],
    moods: [[0, 'day'], [50, 'gold'], [77, 'sunset'], [106, 'night']],
    checks: [0, 18, 26, 38, 49, 53, 60.9, 77.5, 96, 106.5, 112.5, 127.5],
    run: [
      [4, 'cone', 'arc'], [7, 'cone', 'sky'],
      [20, 'cone'], [22, 'crates', 'arc'],
      [29, 'wall'], [31, 'pit'], [33, 'wall'], [34.5, 'cone'], [36, 'wall'],
      [59, 'storm', 1.1], [59.3, 'storm', 5.3], [64, 'storm', 2.95], [68, 'storm', 0.9], [68, 'storm', 5.6], [72.4, 'storm', 2.95],
      [79.5, 'gull'], [81.5, 'cone', 'sky'],
      [87, 'cone', 'arc'], [89, 'crates'], [91, 'cone', 'arc'], [93, 'pit'],
      [108, 'pad', 'sky'], [111, 'cone'],
      [116.8, 'storm', 0.9], [117.8, 'storm', 5.6], [121.4, 'storm', 2.95],
      [129, 'cone', 'sky'], [131, 'pit', 'sky'], [133.5, 'pad', 'sky'],
    ],
    guide: [[56, 2.2], [57, 2.9], [58, 3.4], [59, 3.5], [60, 3.2], [67.2, 2.8], [68, 3.2], [68.8, 3.2], [115.5, 2.4], [116.5, 3.1], [117.4, 3.2], [125, 5.7, 5]],
    forks: [
      { at: 11, coins: 10 },
      { at: 40, coins: 10, cones: [3] },
      { at: 61, coins: 10, air: true },
      { at: 69.5, coins: 10, air: true },
      { at: 98, coins: 10, cones: [2, 4] },
      { at: 118.5, coins: 10, air: true },
    ],
    bills: [{ at: 51, cost: 22 }, { at: 105, cost: 20 }],
    rocket: { at: 84, cost: 14, beats: 9.5, coins: 9 },
  },
];
