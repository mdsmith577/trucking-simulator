// Every sound in the game, made in code. No recordings, so nothing to license.
// Each sound is drawn once into a short buffer at R samples a second, then played like a clip.
import { Diesel, prepare, ready } from './diesel.js';
export const R = 22050;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- what drivers can pick ---------- */
export const GROUPS = ['Big rigs', 'Funny vehicles', 'Animals', 'Rude and silly'];
// lo and hi are playback speeds at idle and full revs. Ids are saved and sent to the server, so never rename one.
export const ENGINES = {
  stock: { name: 'Road diesel', group: 0 }, rattler: { name: 'Old rattler', group: 0, lo: 0.85, hi: 2.1, vol: 0.5 },
  mower: { name: 'Lawn mower', group: 1, lo: 0.75, hi: 1.9, vol: 0.32 }, racer: { name: 'Race car', group: 1, lo: 0.55, hi: 2.7, vol: 0.3 },
  purr: { name: 'Purring cat', group: 2, lo: 0.9, hi: 1.7, vol: 0.55 }, burper: { name: 'Burp machine', group: 3, lo: 0.8, hi: 1.9, vol: 0.4 },
};
// hold: sounds for as long as the button is down. The rest play through once, and repeat while it is held.
export const HORNS = {
  air: { name: 'Air horn', group: 0, hold: true }, train: { name: 'Train horn', group: 0, hold: true }, ship: { name: 'Foghorn', group: 0, hold: true },
  clown: { name: 'Clown horn', group: 1 }, bell: { name: 'Bike bell', group: 1 }, ahooga: { name: 'Ahooga', group: 1 },
  cow: { name: 'Cow', group: 2 }, goat: { name: 'Goat', group: 2 }, duck: { name: 'Duck', group: 2 }, rooster: { name: 'Rooster', group: 2 },
  fart: { name: 'Fart', group: 3 }, burp: { name: 'Burp', group: 3 }, whistle: { name: 'Slide whistle', group: 3 },
  yodel: { name: 'Yodel', group: -1 }, // a weird unlock, so it is not in the shop
};
// Surprises over the backup beeps: every horn, plus a few that are only heard backing up.
export const SURPRISES = [...Object.keys(HORNS).filter(id => HORNS[id].group >= 0), 'boing', 'cuckoo', 'trombone', 'squeak'];

/* ---------- drawing sounds ---------- */
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const level = (b, rms = 0.2) => { let s = 0, n = 0, top = 0; for (const v of b) { if (Math.abs(v) > 1e-4) { s += v * v; n++; } top = Math.max(top, Math.abs(v)); } const k = Math.min(rms / Math.sqrt(s / (n || 1)), 0.95 / (top || 1)); for (let i = 0; i < b.length; i++) b[i] *= k; return b; };
const path = pts => t => { let i = 1; while (i < pts.length - 1 && pts[i][0] < t) i++; const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * clamp((t - a) / (b - a), 0, 1); }; // straight lines through [time, value]
const saw = (p, dp) => { let v = 2 * p - 1; if (p < dp) { const q = p / dp; v -= q + q - q * q - 1; } else if (p > 1 - dp) { const q = (p - 1) / dp; v -= q * q + q + q + 1; } return v; }; // without the harsh digital edge
const clip = (sec, f) => { const b = new Float32Array(sec * R | 0); for (let i = 0; i < b.length; i++) b[i] = f(i / R, i); return level(b); };

// A throat: a buzz at a moving pitch, through resonances that move as the mouth opens. shape(t) gives [hertz, width, loudness] rows.
function voice(sec, pitch, shape, loud, { rough = 0, breath = 0, seed = 7 } = {}) {
  const r = dice(seed), low = [], band = []; let p = 0, wob = 0, now;
  return clip(sec, (t, i) => {
    if (i % 32 === 0) { now = shape(t).map(([f, w, g]) => [2 * Math.sin(Math.PI * Math.min(f, 3500) / R), w / f, g]); wob += (r() * 2 - 1 - wob) * 0.25; }
    const dp = Math.max(8, pitch(t) * (1 + wob * rough)) / R; p = (p + dp) % 1;
    const x = saw(p, dp) + (r() * 2 - 1) * breath; let y = 0;
    now.forEach(([f, q, g], k) => { low[k] = (low[k] || 0) + f * (band[k] || 0); band[k] = (band[k] || 0) + f * (x - low[k] - q * (band[k] || 0)); y += band[k] * q * g; });
    return y * loud(t);
  });
}
// A bird: whistles that slide, each [when, how long, from hertz, to hertz].
const chirp = (sec, notes) => { let p = 0; return clip(sec, t => { const n = notes.find(([at, long]) => t >= at && t < at + long); if (!n) { p = 0; return 0; } const u = (t - n[0]) / n[1]; p += (n[2] + (n[3] - n[2]) * u) / R; return Math.sin(TAU * p) * Math.sin(Math.PI * u) ** 1.2; }); };
// A held horn: a short attack, then exactly one second of whole-number notes, which loops without a click.
const ATTACK = 0.25;
const held = (notes, cut, swell = 0.05) => { const ph = notes.map(() => 0), k = 1 - Math.exp(-TAU * cut / R); let a = 0, b = 0; return clip(ATTACK + 1, t => { let v = 0; notes.forEach((f, i) => { ph[i] = (ph[i] + f / R) % 1; v += saw(ph[i], f / R); }); a += (v - a) * k; b += (a - b) * k; return b * Math.min(1, t / swell); }); };
// A loop of knocks that ring past the end and into the start. ring rows are [hertz, seconds to fade, loudness].
function knocks(sec, count, ring, { uneven = 0.2, noise = 0, seed = 11, skip } = {}) {
  const b = new Float32Array(sec * R | 0), r = dice(seed);
  for (let h = 0; h < count; h++) {
    const at = Math.round((h + (r() - 0.5) * uneven * 0.3) / count * b.length), g = (1 - r() * uneven) * (skip ? skip(h) : 1);
    for (const [f, fade, loud] of ring) for (let i = 0, n = Math.min(b.length, fade * 6 * R), w = 0; i < n; i++) { const e = Math.exp(-i / R / fade); if (noise) w += (r() * 2 - 1 - w) * 0.4; b[(at + i + b.length) % b.length] += (Math.sin(TAU * f * i / R) + w * noise) * e * g * loud; }
  }
  return level(b);
}
const hump = (t, a, b, edge = 0.03) => clamp(Math.min(t - a, b - t) / edge, 0, 1); // on between a and b, soft at both ends

const DRAW = {
  // horns
  air: () => held([174, 220, 261, 311], 2600), train: () => held([277, 330, 370, 440, 554], 3200, 0.12), ship: () => held([65, 98, 131], 700, 0.2),
  clown: () => voice(0.75, path([[0, 330], [0.05, 390], [0.22, 300], [0.32, 330], [0.37, 400], [0.62, 285]]), () => [[750, 260, 1], [1500, 400, 0.7], [2700, 600, 0.3]], t => Math.max(hump(t, 0, 0.24, 0.02), hump(t, 0.3, 0.66, 0.02)), { rough: 0.03 }),
  bell: () => clip(1.3, t => { let v = 0; for (const s of [0, 0.07, 0.14, 0.21, 0.5, 0.57, 0.64, 0.71]) if (t > s) { const u = t - s; v += Math.sin(TAU * 2100 * u) * Math.exp(-u * 7) + 0.6 * Math.sin(TAU * 3370 * u) * Math.exp(-u * 11) + 0.35 * Math.sin(TAU * 5230 * u) * Math.exp(-u * 18); } return v * clamp((1.3 - t) * 20, 0, 1); }),
  ahooga: () => voice(1.25, path([[0, 170], [0.16, 210], [0.24, 400], [0.7, 470], [0.82, 230], [1.2, 150]]), () => [[600, 250, 1], [1250, 350, 0.9], [2400, 500, 0.5]], t => Math.max(hump(t, 0, 0.18) * 0.7, hump(t, 0.2, 1.2, 0.05)) * (0.8 + 0.2 * Math.sin(TAU * 28 * t)), { rough: 0.03 }),
  cow: () => { const open = path([[0, 0], [0.25, 0.1], [0.55, 1], [1.2, 0.8], [1.6, 0.1]]); return voice(1.65, path([[0, 112], [0.4, 150], [0.9, 158], [1.6, 98]]), t => { const o = open(t); return [[230 + 330 * o, 110, 1], [700 + 350 * o, 160, 0.2 + 0.6 * o], [2300, 400, 0.15 * o]]; }, t => hump(t, 0, 1.62, 0.16), { rough: 0.035, breath: 0.05 }); },
  goat: () => voice(1.15, t => 330 + 45 * Math.sin(TAU * 8.5 * t) - 60 * t, () => [[820, 200, 1], [1650, 300, 0.9], [2700, 450, 0.5]], t => hump(t, 0, 1.1, 0.07) * (0.55 + 0.45 * Math.sin(TAU * 8.5 * t)), { rough: 0.06, breath: 0.15 }),
  duck: () => { const at = [0, 0.27, 0.5]; return voice(0.75, t => { const u = t - at.findLast(a => t >= a); return 265 - 380 * u; }, t => { const u = t - at.findLast(a => t >= a); return [[1150 - 1500 * u, 220, 1], [2350, 350, 0.9], [3200, 500, 0.4]]; }, t => Math.max(...at.map((a, i) => hump(t, a, a + 0.18, 0.025) * (1 - i * 0.15))), { rough: 0.12, breath: 0.25 }); },
  rooster: () => voice(1.75, path([[0, 480], [0.13, 640], [0.2, 600], [0.28, 720], [0.38, 640], [0.48, 820], [0.62, 760], [0.75, 960], [1.15, 900], [1.7, 520]]), () => [[1100, 350, 1], [2100, 450, 0.8], [3300, 600, 0.35]], t => Math.max(hump(t, 0, 0.17), hump(t, 0.2, 0.35), hump(t, 0.4, 0.62), hump(t, 0.67, 1.7, 0.08)), { rough: 0.05, breath: 0.12 }),
  fart: () => voice(1.05, path([[0, 95], [0.12, 72], [0.5, 60], [0.75, 82], [1, 42]]), path2([[0, 260], [0.5, 210], [0.8, 330], [1, 180]]), t => hump(t, 0, 1, 0.04) * (0.7 + 0.3 * Math.sin(TAU * (13 - 4 * t) * t)), { rough: 0.4, breath: 0.25, seed: 23 }),
  burp: () => voice(0.95, path([[0, 72], [0.15, 98], [0.55, 84], [0.9, 52]]), t => { const o = path([[0, 0], [0.2, 1], [0.6, 0.7], [0.9, 0]])(t); return [[330 + 330 * o, 130, 1], [850 + 300 * o, 180, 0.8], [2300, 400, 0.25]]; }, t => hump(t, 0, 0.92, 0.06), { rough: 0.3, breath: 0.12, seed: 5 }),
  whistle: () => { let p = 0; const r = dice(3), f = path([[0, 520], [0.55, 1750], [0.68, 1750], [1.25, 430]]); return clip(1.3, t => { p += f(t) * (1 + 0.012 * Math.sin(TAU * 6 * t)) / R; return (Math.sin(TAU * p) + 0.12 * Math.sin(TAU * 3 * p) + (r() - 0.5) * 0.12) * hump(t, 0, 1.28, 0.05); }); },
  yodel: () => { const steps = [[0, 262], [0.28, 440], [0.44, 330], [0.6, 523], [0.8, 392], [0.96, 587], [1.2, 440], [1.36, 659]]; return voice(2.1, t => { const [, f] = steps.findLast(q => t >= q[0]); return f * (1 + 0.012 * Math.sin(TAU * 6 * t)); }, t => steps.findLastIndex(q => t >= q[0]) % 2 ? [[430, 130, 1], [900, 200, 0.5], [2600, 400, 0.3]] : [[700, 150, 1], [1150, 200, 0.8], [2600, 400, 0.35]], t => hump(t, 0, 2.05, 0.05) * (t > 1.36 ? 1 : 0.85), { rough: 0.02, breath: 0.04, seed: 13 }); },
  rocket: () => { const r = dice(61); let a = 0, b = 0; return clip(3.2, t => { const n = r() * 2 - 1; a += (n - a) * (0.1 + 0.12 * Math.min(1, t * 3)); b += (a - b) * 0.02; return (a - b) * hump(t, 0, 3.15, 0.35) * (0.85 + 0.15 * Math.sin(TAU * 17 * t)); }); },
  // only while backing up
  boing: () => { let p = 0; return clip(1, t => { p += (150 + 90 * Math.sin(TAU * 11 * t) * Math.exp(-t * 2) + 130 * t) / R; return (Math.sin(TAU * p) + 0.5 * Math.sin(TAU * 2.01 * p) + 0.3 * Math.sin(TAU * 4.03 * p)) * Math.exp(-t * 3.6) * hump(t, 0, 1, 0.01); }); },
  cuckoo: () => { let p = 0; return clip(1.7, t => { const u = t % 0.85, f = u < 0.3 ? 784 : 622; p += f / R; return (Math.sin(TAU * p) + 0.15 * Math.sin(TAU * 2 * p)) * Math.max(hump(u, 0, 0.2, 0.03), hump(u, 0.3, 0.62, 0.04)); }); },
  trombone: () => voice(2.3, t => (t < 0.4 ? 233 : t < 0.8 ? 220 : t < 1.2 ? 208 : 196 + 7 * Math.sin(TAU * 5.5 * t) - 14 * Math.max(0, t - 1.8)), t => { const w = t % 0.4 < 0.1 || t > 1.2 ? 0.7 + 0.3 * Math.sin(TAU * 5.5 * t) : 1; return [[480 * w + 120, 180, 1], [1050 * w + 100, 250, 0.7], [2000, 400, 0.25]]; }, t => t < 1.2 ? hump(t % 0.4, 0, 0.36, 0.04) : hump(t, 1.2, 2.25, 0.1), {}),
  squeak: () => { let p = 0; const f = path([[0, 900], [0.09, 1900], [0.16, 1500], [0.24, 950], [0.34, 2100], [0.46, 1300]]); return clip(0.5, t => { p += f(t) / R; return (Math.sin(TAU * p) + 0.4 * Math.sin(TAU * 2 * p)) * Math.max(hump(t, 0, 0.18, 0.02), hump(t, 0.23, 0.47, 0.02)); }); },
  beep: () => clip(0.8, t => (saw(t * 392 % 1, 392 / R) + saw(t * 494 % 1, 494 / R)) * Math.max(hump(t, 0, 0.16, 0.015), hump(t, 0.24, 0.78, 0.02))), // a car horn
  // brakes
  hiss: () => { const r = dice(9); let a = 0; return clip(0.95, t => { const n = r() * 2 - 1; a += (n - a) * 0.35; return (n - a) * Math.min(1, t * 60) * Math.exp(-t * 4.2) * clamp((0.95 - t) * 12, 0, 1); }); },
  grain: () => { const r = dice(17); let a = 0, b = 0; return clip(1.3, t => { const n = r() * 2 - 1; a += (n - a) * 0.5; b += (a - b) * 0.12; return (a - b + (r() < 0.006 ? n * 2 : 0)) * hump(t, 0, 1.28, 0.3); }); }, // corn pouring
  rain: () => { const r = dice(23), n = 3 * R, b = new Float32Array(n + R); let a = 0, c = 0, d = 0; for (let i = 0; i < b.length; i++) { const x = r() * 2 - 1; a += (x - a) * 0.42; c += (a - c) * 0.05; if (r() < 0.0011) d = 0.9 + r(); d *= 0.982; b[i] = (a - c) * 0.6 + d * (r() * 2 - 1) * 0.45; } const o = b.slice(0, n); for (let i = 0; i < R; i++) { const k = i / R; o[i] = b[i] * Math.sqrt(k) + b[n + i] * Math.sqrt(1 - k); } return level(o, 0.12); }, // a loop: the end flows into the start
  roof: () => { const r = dice(29), n = 4 * R, b = new Float32Array(n); let a = 0; for (let i = 0; i < n * 2; i++) { a += ((r() * 2 - 1) - a) * 0.03; b[i % n] += a * 0.5 * (i < n ? i / n : 2 - i / n); } for (let k = 0; k < 520; k++) { const at = r() * n | 0, f = 260 + 900 * r() ** 1.6, v = 0.05 + 0.5 * r() ** 4, long = 0.008 + 0.014 * r(); for (let i = 0; i < long * 6 * R; i++) { const t = i / R; b[(at + i) % n] += Math.sin(TAU * f * t) * v * Math.min(1, t * 900) * Math.exp(-t / long); } } return level(b, 0.1); }, // soft drops on the roof of the cab, a loop
  breeze: () => { const r = dice(37), n = 6 * R, b = new Float32Array(n + R); let a = 0, c = 0; for (let i = 0; i < b.length; i++) { a += ((r() * 2 - 1) - a) * 0.05; c += (a - c) * 0.012; b[i] = (a - c) * (0.6 + 0.4 * Math.sin(TAU * i / n) * Math.sin(TAU * 2 * i / n + 1)); } const o = b.slice(0, n); for (let i = 0; i < R; i++) { const k = i / R; o[i] = b[i] * Math.sqrt(k) + b[n + i] * Math.sqrt(1 - k); } return level(o, 0.1); }, // a light wind over a field, a loop
  crickets: () => { const n = 5 * R, b = new Float32Array(n), r = dice(41); for (const [f, gap, at, v] of [[4150, 0.625, 0.05, 1], [4420, 5 / 7, 0.31, 0.6], [3900, 5 / 6, 0.52, 0.45]]) for (let t = at; t < 5; t += gap) { const g = v * (0.8 + 0.2 * r()); for (let k = 0; k < 3; k++) { const from = (t + k * 0.052) * R | 0; for (let i = 0; i < 0.034 * R; i++) { const u = i / R / 0.034; b[(from + i) % n] += Math.sin(TAU * f * i / R) * Math.sin(Math.PI * u) ** 2 * g; } } } return level(b, 0.1); }, // three of them, a loop
  tweet: () => chirp(0.62, [[0, 0.1, 3300, 4100], [0.17, 0.09, 4000, 3300], [0.33, 0.24, 3700, 2700]]), warble: () => chirp(0.9, [0, 1, 2, 3, 4, 5].map(i => [i * 0.12, 0.09, i % 2 ? 3000 : 3500, i % 2 ? 3500 : 2900])), peep: () => chirp(0.75, [[0, 0.3, 2900, 2850], [0.38, 0.32, 2450, 2400]]), // three birds
  honks: () => { const at = [0, 0.34, 0.52, 0.95, 1.22, 1.6, 1.78, 2.2], f0 = [430, 560, 410, 450, 575, 420, 540, 440]; return voice(2.6, t => { const i = at.findLastIndex(a => t >= a), u = t - at[i]; return f0[i] * (u < 0.07 ? 0.8 + u * 3.6 : 1.05 - (u - 0.07) * 0.9); }, () => [[900, 260, 1], [1700, 380, 0.6], [2700, 500, 0.2]], t => Math.max(...at.map((a, i) => hump(t, a, a + 0.2, 0.05) * (0.55 + 0.45 * ((i * 7) % 5) / 4))), { rough: 0.05, breath: 0.12, seed: 71 }); }, // geese going over
  farhorn: () => { const f = [277, 330, 415, 494], p = f.map(() => 0); let a = 0, b = 0; return clip(5.4, t => { const g = Math.max(hump(t, 0, 1.5, 0.3), hump(t, 1.75, 4.9, 0.7)); let v = 0; f.forEach((q, i) => { p[i] += q * (1 - 0.012 * t / 5) / R; v += Math.sin(TAU * p[i]) + 0.35 * Math.sin(TAU * 2 * p[i]); }); a += (v * g - a) * 0.12; b += (a - b) * 0.12; return b; }); }, // a train a long way off
  swish: () => { const r = dice(33); let a = 0, c = 0; return clip(0.5, t => { a += ((r() * 2 - 1) - a) * (0.1 + 0.16 * hump(t, 0, 0.5, 0.25)); c += (a - c) * 0.04; return (a - c) * hump(t, 0, 0.48, 0.2) ** 2; }); }, // a wiper going over once
  thunder: () => { const r = dice(37), rolls = Array.from({ length: 9 }, (_, i) => [0.5 + i * 0.62 + r() * 0.5, 0.35 + r() * 0.65, 0.45 + r() * 0.5]); let a = 0, c = 0, d = 0; return clip(8, t => { a += ((r() * 2 - 1) - a) * 0.09; c += (a - c) * 0.09; d += (c - d) * 0.012; let v = 0; for (const [at, much, wide] of rolls) v += much * Math.exp(-(((t - at) / wide) ** 2)); return (c - d) * v * Math.exp(-t * 0.28) * hump(t, 0, 7.9, 0.7); }); }, // far away, so it only rolls and never cracks
  tick: () => { const r = dice(3); return clip(0.05, t => ((r() * 2 - 1) * 0.5 * Math.exp(-t * 900) + Math.sin(TAU * 2350 * t) * Math.exp(-t * 240) + 0.6 * Math.sin(TAU * 940 * t) * Math.exp(-t * 150))); }, // blinkers: the relay closing and opening
  tock: () => { const r = dice(4); return clip(0.05, t => ((r() * 2 - 1) * 0.4 * Math.exp(-t * 900) + Math.sin(TAU * 1650 * t) * Math.exp(-t * 220) + 0.7 * Math.sin(TAU * 690 * t) * Math.exp(-t * 130))); },
  lever: () => { const r = dice(6); return clip(0.12, t => ((r() * 2 - 1) * 0.35 * Math.exp(-t * 260) + Math.sin(TAU * 210 * t) * Math.exp(-t * 60) + 0.5 * Math.sin(TAU * 620 * t) * Math.exp(-t * 110))); }, // a gear going in
  clang: () => { const r = dice(14); return clip(0.7, t => (r() * 2 - 1) * 0.4 * Math.exp(-t * 90) + [[410, 1, 9], [1030, 0.7, 13], [1690, 0.45, 18], [2480, 0.3, 26]].reduce((a, [f, v, d]) => a + v * Math.sin(TAU * f * t) * (Math.exp(-t * d) + (t > 0.42 ? 0.35 * Math.exp(-(t - 0.42) * d * 1.6) : 0)), 0)); }, // a lamppost going down
  grind: () => { const r = dice(12); let a = 0; return clip(0.42, t => { const n = r() * 2 - 1; a += (n - a) * 0.3; const teeth = 0.5 + 0.5 * saw(t * 74 % 1, 74 / R); return (a * 1.4 + 0.35 * Math.sin(TAU * 410 * t) + 0.25 * Math.sin(TAU * 655 * t)) * teeth * hump(t, 0, 0.4, 0.05); }); }, // too fast for the lower gear
  snore: () => voice(2.4, path([[0, 62], [0.9, 88], [1.1, 70], [1.3, 150], [2.3, 105]]), t => t < 1.15 ? [[360, 160, 1], [900, 300, 0.25]] : [[300, 120, 0.8], [900, 400, 0.15]], t => Math.max(hump(t, 0, 1.1, 0.45), hump(t, 1.3, 2.35, 0.45) * 0.3), { rough: 0.12, breath: 0.35, seed: 41 }), // taking a nap
  // the CB
  squelch: () => { const r = dice(52); let a = 0; return clip(0.16, t => { const n = r() * 2 - 1; a += (n - a) * 0.55; return (a + (t < 0.006 ? n * 2 : 0)) * hump(t, 0, 0.155, 0.012); }); }, // the click and hiss as someone lets go of the button
  static: () => { const r = dice(53), b = new Float32Array(2 * R); let a = 0, c = 0, pop = 0; for (let i = 0; i < b.length; i++) { const n = r() * 2 - 1; a += (n - a) * 0.4; c += (a - c) * 0.08; if (r() < 0.0007) pop = 1 + r() * 2; pop *= 0.96; b[i] = (a - c) * 0.5 + pop * (r() * 2 - 1) * 0.6; } return level(b, 0.12); },
  // engines, one loop each
  rattler: () => knocks(2, 44, [[62, 0.022, 1], [118, 0.014, 0.7], [410, 0.005, 0.35], [1350, 0.004, 0.22]], { uneven: 0.6, noise: 0.35, skip: h => h % 11 === 5 ? 0.3 : h % 4 ? 0.8 : 1 }),
  mower: () => knocks(2, 92, [[140, 0.009, 1], [390, 0.005, 0.9], [980, 0.003, 0.6]], { uneven: 0.35, noise: 0.3 }),
  racer: () => knocks(1, 110, [[220, 0.006, 1], [440, 0.004, 0.8], [1100, 0.002, 0.6]], { uneven: 0.12, noise: 0.1 }),
  purr: () => { const b = knocks(2, 50, [[85, 0.012, 0.8], [240, 0.006, 0.6]], { uneven: 0.4, noise: 1.4, seed: 31 }); for (let i = 0; i < b.length; i++) { const u = i / b.length * 2 % 1; b[i] *= (i < b.length / 2 ? 1 : 0.7) * (0.12 + 0.88 * Math.sin(Math.PI * u) ** 0.6); } return level(b); },
  burper: () => { const b = new Float32Array(2 * R), one = DRAW.burp(); [[0, 1.6], [0.52, 2.1], [1.02, 1.5], [1.6, 2.4]].forEach(([at, fast]) => { for (let i = 0; i * fast < one.length - 1; i++) b[(at * R + i | 0) % b.length] += one[i * fast | 0]; }); return level(b); },
};
function path2(pts) { const f = path(pts); return t => [[f(t), 120, 1], [f(t) * 2.7, 250, 0.45], [f(t) * 6, 500, 0.15]]; }
export const draw = id => DRAW[id]();
export const ids = Object.keys(DRAW);

/* ---------- playing them ---------- */
let ac = null, out = null, enabled = () => true, power = 1, muted = false, dip = 1, under = 1; // muted: silent while the microphone is open. dip: how far the engine and rain are turned down under a voice message. under: the same while directions are spoken
// How loud your engine is, set on the pause screen. Middle is 1, the level it was tuned at. Double is the most that stays clean.
export const VOLUMES = [['Quiet', 0.25], ['Low', 0.5], ['Normal', 1], ['Loud', 1.5], ['Max', 2]];
export const setPower = i => { power = VOLUMES[i]?.[1] ?? 1; };
// The last stop before the speaker. Nothing changes up to 0.85. Above that, peaks bend instead of clipping, for the moment a loud engine and the horn land together.
export const soft = v => { const a = Math.abs(v); return a <= 0.85 ? v : Math.sign(v) * (0.85 + 0.15 * Math.tanh((a - 0.85) / 0.15)); };
function guard() { const s = ac.createWaveShaper(), g = ac.createGain(), N = 4001, c = new Float32Array(N); for (let i = 0; i < N; i++) c[i] = soft((i / (N - 1) * 2 - 1) * 2); g.gain.value = 0.5; s.curve = c; g.connect(s).connect(ac.destination); return g; } // the curve covers -2 to 2
export const useSetting = f => { enabled = f; };
export const lower = on => { under = on ? 0.29 : 1; }; // as much as on the page where the owner could easily follow the words
export const running = () => !!ac && enabled() && ac.state === 'running';
export const time = () => ac ? ac.currentTime : 0;
export const sleep = () => ac?.suspend();
const made = new Map();
function clipOf(id) { let b = made.get(id); if (!b) { const d = draw(id); b = ac.createBuffer(1, d.length, R); b.getChannelData(0).set(d); made.set(id, b); } return b; }
// Draws the rest one at a time in the background, so the first surprise never costs a frame.
function warm() { const id = ids.find(q => !made.has(q)); if (!id || !ac) return; clipOf(id); setTimeout(warm, 180); }
export const hold = on => { muted = on; if (on) sleep(); else if (typeof document === 'undefined' || !document.hidden) wake(); };
export function wake() {
  if (!enabled() || muted) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 8; out.connect(guard()); setTimeout(warm, 600); }
    if (ac.state !== 'running') ac.resume();
  } catch { ac = null; }
}
export function blip(f, len, vol = 0.05, type = 'square') { if (!running()) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len); o.connect(g).connect(out); o.start(); o.stop(ac.currentTime + len); }

// Loudness by distance in meters: full beside you, fading to nothing at 900 m. Far sounds are also duller.
export const hornLevel = d => d >= 900 ? 0 : (1 - d / 900) / (1 + (d / 90) ** 2);
const dull = d => 500 + 7500 / (1 + d / 120);
export class Horn { // one per truck, so another driver's horn uses the same code
  constructor() { this.kind = 'air'; this.level = 0; }
  set(on, distance = 0) {
    const now = on && running() ? hornLevel(distance) : 0;
    if (!this.out && !now) return;
    if (!this.out) { this.out = ac.createGain(); this.tone = ac.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.connect(this.out).connect(out); this.out.gain.value = 0; }
    if (now) {
      this.tone.frequency.setTargetAtTime(dull(distance), ac.currentTime, 0.05); this.out.gain.setTargetAtTime(now * 0.75, ac.currentTime, 0.02);
      if (!this.level) this.start();
    } else if (this.level) this.end();
    if (!enabled()) this.cut();
    this.level = now;
  }
  start() {
    this.cut(); const id = HORNS[this.kind] ? this.kind : 'air', s = ac.createBufferSource(), g = ac.createGain(); s.buffer = clipOf(id); s.loop = true; s.hold = HORNS[id].hold;
    if (s.hold) { s.loopStart = ATTACK; s.loopEnd = ATTACK + 1; }
    s.connect(g).connect(this.tone); s.fade = g; s.start(); this.src = s;
  }
  end() { if (this.src?.hold) this.cut(); else if (this.src) this.src.loop = false; } // a quick tap still plays the whole moo
  cut() { const s = this.src; if (!s) return; this.src = null; s.fade.gain.setTargetAtTime(0, ac.currentTime, 0.04); s.stop(ac.currentTime + 0.3); }
}
// One sound, once. Horns that are normally held get a short blast.
export function shot(id, vol = 0.6, distance = 0) {
  const loud = vol * hornLevel(distance); if (!running() || !DRAW[id] || loud < 0.002) return false;
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = clipOf(id); f.type = 'lowpass'; f.frequency.value = dull(distance); g.gain.value = loud;
  if (HORNS[id]?.hold) { g.gain.setTargetAtTime(0, ac.currentTime + 0.75, 0.06); }
  s.connect(f).connect(g).connect(out); s.start(); if (HORNS[id]?.hold) s.stop(ac.currentTime + 1.2); return true;
}

// A voice message, played like a CB: a narrow, slightly rough voice over crackle, with the engine and rain turned down. Everyone comes out about equally loud.
let air = null;
export const decode = bytes => ac ? ac.decodeAudioData(bytes) : Promise.reject(new Error('No sound yet'));
export const airing = () => !!air;
export const loudness = d => { let s = 0, n = 0; const W = 1024, l = []; for (let i = 0; i + W <= d.length; i += W) { let q = 0; for (let k = i; k < i + W; k++) q += d[k] * d[k]; l.push(q / W); } l.sort((a, b) => b - a); for (const q of l.slice(0, Math.max(1, l.length * 0.4 | 0))) { s += q; n++; } return Math.sqrt(s / (n || 1)); }; // of the loudest parts, so pauses do not count
export function radio(clip, done) { // done(true) when it was heard to the end
  if (!running()) return done(false); hush();
  const pass = (type, f, q, boost = 0) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = boost; return b; }, gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const play = (buffer, to, at, loop) => { const s = ac.createBufferSource(); s.buffer = buffer; s.loop = !!loop; s.connect(to); s.start(at); return s; };
  const at = ac.currentTime + 0.05, talk = at + 0.14, end = talk + clip.duration, rough = ac.createWaveShaper(), c = new Float32Array(513); for (let i = 0; i < 513; i++) c[i] = Math.tanh((i / 256 - 1) * 2.2) / Math.tanh(2.2); rough.curve = c;
  const loud = gain(clamp(0.16 / (loudness(clip.getChannelData(0)) || 1), 0.4, 9)), last = gain(0.62), low = gain(0.05), parts = [loud, pass('highpass', 380, 0.7), pass('peaking', 1500, 0.9, 5), rough, pass('lowpass', 3100, 0.8), last]; parts.reduce((a, b) => (a.connect(b), b)); last.connect(out); low.connect(last);
  const voice = play(clip, loud, talk), noise = play(clipOf('static'), low, at, true); noise.stop(end + 0.05); const on = play(clipOf('squelch'), last, at), off = play(clipOf('squelch'), last, end);
  dip = 0.22; const me = air = { end(all) { if (air !== me) return; air = null; dip = 1; off.onended = null; for (const s of [voice, noise, on, off]) try { s.stop(); } catch { /* done */ } last.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => last.disconnect(), 200); done(all); } }; off.onended = () => me.end(true);
}
export function hush() { if (air) air.end(false); }

// Rain on the truck, 0 to 1. inside: heard from the cab, where it is duller. Lets go of its parts once it has been quiet for a moment.
const wet = { src: null };
const roof = { src: null }; // drops on the roof, only heard in the cab
function onRoof(now) {
  if (!roof.src) { if (now <= 0.02) return; roof.src = ac.createBufferSource(); roof.src.buffer = clipOf('roof'); roof.src.loop = true; roof.gain = ac.createGain(); roof.gain.gain.value = 0; roof.src.connect(roof.gain).connect(out); roof.src.start(); }
  if (now <= 0.02) { roof.gain.gain.setTargetAtTime(0, ac.currentTime, 0.15); roof.src.stop(ac.currentTime + 1); roof.src = null; return; }
  roof.gain.gain.setTargetAtTime(now * 0.26 * dip * under, ac.currentTime, 0.3);
}
export const hushed = () => dip * under; // how far quiet sounds go down while someone talks
export function rain(much, inside = false) {
  const now = running() ? much : 0; if (ac) onRoof(inside ? now : 0); if (!wet.src) { if (now <= 0.02) return; wet.src = ac.createBufferSource(); wet.src.buffer = clipOf('rain'); wet.src.loop = true; wet.tone = ac.createBiquadFilter(); wet.tone.type = 'lowpass'; wet.gain = ac.createGain(); wet.gain.gain.value = 0; wet.src.connect(wet.tone).connect(wet.gain).connect(out); wet.src.start(); }
  if (now <= 0.02) { wet.gain.gain.setTargetAtTime(0, ac.currentTime, 0.15); wet.src.stop(ac.currentTime + 1); wet.src = null; return; }
  wet.tone.frequency.setTargetAtTime(inside ? 1100 : 5200, ac.currentTime, 0.1); wet.gain.gain.setTargetAtTime(now * (inside ? 0.18 : 0.2) * dip * under, ac.currentTime, 0.3);
}

// The fields behind the home screen: a light wind, crickets and now and then a bird, each 0 to 1 (outdoors in arrival.js), or null for silence. Kept quiet on purpose. Lets go of its parts like the rain.
const field = { breeze: {}, crickets: {} }, SOFT = { breeze: 0.18, crickets: 0.1, bird: 0.09 }, BIRDS = ['tweet', 'warble', 'peep']; let birdAt = 0;
export function meadow(q, much01 = 1) { // much01: 0 to 1, how much of it is heard on the road, see hush in moments.js
  if (!ac) return; const on = q && running(), part = much01 * dip * under, much = { breeze: on ? q.wind * part : 0, crickets: on ? q.crickets * part : 0 };
  for (const [id, p] of Object.entries(field)) {
    const now = much[id]; if (!p.src) { if (now <= 0.02) continue; p.src = ac.createBufferSource(); p.src.buffer = clipOf(id); p.src.loop = true; p.gain = ac.createGain(); p.gain.gain.value = 0; p.src.connect(p.gain).connect(out); p.src.start(); }
    if (now <= 0.02) { p.gain.gain.setTargetAtTime(0, ac.currentTime, 0.3); p.src.stop(ac.currentTime + 2); p.src = null; continue; }
    p.gain.gain.setTargetAtTime(now * SOFT[id], ac.currentTime, 0.8);
  }
  if (!on || q.birds * part < 0.3) { birdAt = 0; return; } if (!birdAt) birdAt = ac.currentTime + 1.2; // the first one sings soon after the first tap
  if (ac.currentTime > birdAt) { birdAt = ac.currentTime + 2.5 + Math.random() * 6; shot(BIRDS[Math.random() * BIRDS.length | 0], SOFT.bird * q.birds * part * (0.5 + Math.random() * 0.5), Math.random() * 60); }
}

const hum = { kind: '' };
// Fades out and lets go of the engine that is running. Stopped parts cost no battery.
function silence() {
  const { gain, parts = [], diesel } = hum; if (!gain) return; const end = ac.currentTime + 0.3; gain.gain.setTargetAtTime(0, ac.currentTime, 0.04); for (const p of parts) p.stop(end); diesel?.stop(end); Object.assign(hum, { kind: '', gain: null, parts: [], diesel: null, off: 0 });
}
function build(kind) {
  silence();
  hum.kind = kind; hum.diesel = null; hum.parts = []; hum.gain = ac.createGain(); hum.gain.gain.value = 0;
  if (kind === 'stock') { hum.gain.connect(out); hum.diesel = new Diesel(ac, hum.gain); return; }
  hum.tone = ac.createBiquadFilter(); hum.tone.type = 'lowpass'; hum.tone.connect(hum.gain).connect(out);
  hum.parts = [Object.assign(ac.createBufferSource(), { buffer: clipOf(kind), loop: true })]; hum.parts[0].connect(hum.tone); hum.parts[0].start();
}
// rpm and gas run 0 to 1. The road diesel works out its own revs from v, the speed in m/s, and dt, the seconds since the last call. cog: the gear picked by hand, 0 for the automatic.
export function engine(kind, rpm, gas, on, v = 0, dt = 0, cog = 0) {
  if (!ENGINES[kind]) kind = 'stock';
  if (!ac || (!on && !hum.gain)) return;
  if (hum.kind !== kind || !hum.gain) { if (!on) return silence(); if (kind === 'stock' && !ready()) { silence(); return prepare(); } build(kind); }
  const now = ac.currentTime, e = ENGINES[kind];
  hum.off = on ? 0 : (hum.off || 0) + dt; if (hum.off > 5) return silence();
  if (hum.diesel) { hum.diesel.drive(v, on ? gas : 0, dt, cog); hum.gain.gain.setTargetAtTime(on ? power * dip * under : 0, now, 0.1); return; }
  hum.parts[0].playbackRate.setTargetAtTime(e.lo + (e.hi - e.lo) * rpm, now, 0.1); hum.tone.frequency.setTargetAtTime(900 + rpm * 1600 + gas * 2200, now, 0.08); hum.gain.gain.setTargetAtTime(on ? e.vol * (0.55 + gas * 0.45) * power * dip * under : 0, now, 0.1);
}
export const tach = () => running() && hum.diesel ? hum.diesel.revs : null; // so the needle on the dashboard matches what is heard
if (typeof document !== 'undefined') prepare(); // on a phone, not in the tests that read this file alone
export const heard = { get diesel() { return hum.diesel; }, get engine() { return hum.gain ? { kind: hum.kind, vol: hum.gain.gain.value } : null; }, get made() { return made.size; }, get rain() { return !!wet.src; }, get roof() { return !!roof.src; }, get breeze() { return !!field.breeze.src; }, get crickets() { return !!field.crickets.src; }, get birds() { return birdAt > 0; } };
