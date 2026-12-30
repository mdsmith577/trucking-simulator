// The colors of the menus. They follow the sky on this phone: pale blue by day, peach at sunset, lavender at night, never dark.
// No page code: main.js says what time the sky shows and puts the colors on the page, tests/tint.mjs checks that every hour can be read.
import { hourOf } from './clock.js';
// ink: words. soft: small words. a, b, c: a card from top to bottom. deep: what is picked, and links. warm: the main button. glow: a note that stands out. land: the ground on the full map
const NIGHT = { ink: '#23264a', soft: '#4c5078', a: '#c9d0f2', b: '#d8d2ef', c: '#ecd9e5', deep: '#3d4592', warm: '#f0a53c', glow: '#ffe9bd', land: '#d9dbee' };
const DAWN = { ink: '#3a2838', soft: '#69505f', a: '#ffe7da', b: '#fbdcd8', c: '#ecd9ea', deep: '#7d3c63', warm: '#d4593a', glow: '#fff0d2', land: '#f4e6e0' };
const DAY = { ink: '#1d3440', soft: '#46606c', a: '#d9eefa', b: '#e4f3ee', c: '#f4f3dc', deep: '#1c6a72', warm: '#d8601f', glow: '#fff0c9', land: '#e3eee0' };
const SUNSET = { ink: '#3d2430', soft: '#6e4c57', a: '#ffe6c8', b: '#fdd8c0', c: '#f3cdd0', deep: '#8a3a55', warm: '#d4532f', glow: '#fff0d2', land: '#f6e6d2' };
const GRAY = { ink: '#25333c', soft: '#4a5a64', a: '#d5e0e8', b: '#dde4e8', c: '#e6e6e6', deep: '#33586c', warm: '#cc6234', glow: '#f6ecd4', land: '#dde4e2' };
const HOURS = [[0, NIGHT], [5.2, NIGHT], [6.6, DAWN], [8.4, DAY], [16.4, DAY], [18.6, SUNSET], [20.4, NIGHT], [24, NIGHT]];
export const NAMES = Object.keys(NIGHT);
const split = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
export const hex = p => '#' + p.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const light = p => { const [r, g, b] = p.map(v => { const q = v / 255; return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (p, q) => { const [lo, hi] = [light(p), light(q)].sort((x, y) => x - y); return (hi + 0.05) / (lo + 0.05); };
// The colors for a time (game minutes) and the weather this phone shows. Each is [red, green, blue].
export function tintAt(m, w = {}) {
  const h = hourOf(m); let i = HOURS.length - 2; while (i > 0 && HOURS[i][0] > h) i--;
  const [from, a] = HOURS[i], [to, b] = HOURS[i + 1], k = (h - from) / (to - from), dark = a === NIGHT && b === NIGHT ? 1 : a === NIGHT ? 1 - k : b === NIGHT ? k : 0;
  const gray = Math.min(1, (w.rain || 0) + (w.snow || 0) + (w.fog || 0)) * (0.8 - dark * 0.45);
  return Object.fromEntries(NAMES.map(n => [n, mix(mix(split(a[n]), split(b[n]), k), split(GRAY[n]), n === 'warm' ? 0 : gray)]));
}
const WHITE = [255, 255, 255], DARK = split('#2f1e05');
export const wordsOn = p => contrast(WHITE, p) >= 3 ? WHITE : DARK; // the words on the main button: white, or dark once it is as light as a lamp
// Eases toward the colors of the moment, so picking another Light does not jump. Gives what to put on the page, or null when nothing changed.
export class Tint {
  now = null; key = '';
  step(dt, m, w, jump = false) {
    const goal = tintAt(m, w), k = jump || !this.now ? 1 : 1 - Math.exp(-dt * 7);
    this.now = Object.fromEntries(NAMES.map(n => { const p = this.now?.[n] || goal[n]; return [n, p.every((v, i) => Math.abs(v - goal[n][i]) < 0.6) ? goal[n] : mix(p, goal[n], k)]; }));
    const out = Object.fromEntries(NAMES.map(n => [n, hex(this.now[n])])); out.on = hex(wordsOn(this.now.warm)); const key = Object.values(out).join();
    if (key === this.key) return null; this.key = key; return out;
  }
}
