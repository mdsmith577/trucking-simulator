// Small moments: little things to notice on the open road, one at a time, about every 2 minutes. Which one comes, when, and where it is. No graphics and no page code: nature.js draws them, tests/moments.mjs checks them.
// Nothing here can be hit, and nothing is sent. It follows from the shared game clock and the company's weather number, so two trucks side by side with the same Light see the same one.
import { ALL, hill, inLot, nearestRoad, scenery, toLocal } from './sim.js';
export const SLOT = 120, GAP = 75; // game minutes, which are real seconds of driving: one moment in every SLOT, and never two starts closer than GAP
const siteOf = id => ALL.find(s => s.id === id);
// Never rename an id. at: the hours it fits, by the light on this phone. much: how likely, 1 is normal. secs: how long it lasts. sky: clear (no rain, snow or fog), dry (haze is fine) or any.
export const MOMENTS = [
  { id: 'geese', name: 'Geese in a V', at: [[5.4, 19.3]], secs: 26, sky: 'dry' },
  { id: 'flock', name: 'Birds lifting off a field', at: [[5.4, 18.9]], secs: 30, sky: 'dry' },
  { id: 'leaves', name: 'Drifting leaves', at: [[6.4, 19.2]], secs: 24, sky: 'dry' },
  { id: 'deer', name: 'Deer in a far field', at: [[5.2, 19.6]], secs: 34, sky: 'any' },
  { id: 'balloon', name: 'Hot air balloon', at: [[6.2, 9.8], [16.2, 19.1]], secs: 46, sky: 'clear' },
  { id: 'rainbow', name: 'Rainbow after rain', at: [[6.3, 9.5], [15.2, 18.9]], secs: 50, sky: 'clear', after: 'rain' },
  { id: 'hawk', name: 'Hawk circling', at: [[7, 18.7]], secs: 32, sky: 'dry' },
  { id: 'tractor', name: 'Tractor in a far field', at: [[6.4, 19.2]], secs: 36, sky: 'dry' },
  { id: 'stars', name: 'Shooting stars', at: [[20.3, 28.6]], secs: 14, sky: 'clear' },
  { id: 'fireflies', name: 'Fireflies', at: [[19.4, 25]], secs: 40, sky: 'dry' },
  { id: 'mist', name: 'Mist in the low fields', at: [[4.8, 7.2], [18.4, 21.4]], secs: 44, sky: 'dry' },
  { id: 'owl', name: 'Owl gliding past', at: [[19.8, 29.4]], secs: 11, sky: 'any' },
  { id: 'aurora', name: 'Northern lights', at: [[20.9, 28.4]], secs: 70, sky: 'clear', much: 0.3 }, // only seen when headed north, so rarer still
  { id: 'train', name: 'Far-off night train', at: [[20, 29]], secs: 34, sky: 'any' },
  { id: 'bats', name: 'Bats at dusk', at: [[18.9, 21], [4.6, 5.9]], secs: 14, sky: 'dry' },
];
export const momentOf = id => MOMENTS.find(q => q.id === id);
const dice = (seed, n) => { let h = Math.imul((seed ^ Math.imul(n + 1, 0x9e3779b1)) | 0, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const chain = seed => { let n = 0; return () => dice(seed, ++n); }; // the same numbers on every phone
// now: hour (the light), w (the weather shown), rained (it rained the day before)
export function fits(q, { hour, w, rained }) {
  if (!q.at.some(([a, b]) => (hour >= a && hour < b) || (hour + 24 >= a && hour + 24 < b))) return false; if (q.after === 'rain' && !rained) return false;
  const wet = Math.max(w.rain, w.snow); return q.sky === 'any' ? w.fog < 0.5 : q.sky === 'dry' ? wet < 0.1 && w.fog < 0.3 : wet < 0.05 && w.fog < 0.08;
}
// Everything that fits, the best one first. not: the last one seen, which never comes twice in a row. A rainbow goes first, because it has only one day.
export function rank(n, seed, now, not = '') {
  const list = MOMENTS.map((q, i) => ({ q, key: q.after ? -1 : -Math.log(Math.max(1e-6, dice(seed ^ 0x2f6b1d, n * 31 + i))) / (q.much || 1) })).filter(({ q }) => q.id !== not && fits(q, now)); return list.sort((a, b) => a.key - b.key).map(({ q }) => q);
}
/* ---------- where ---------- */
const ring = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], RIVER = [['port', 140, 700], ['plant', 130, 300]]; // the river beside two yards: from and to, straight out from the yard, see world.js
const wet = (x, z, r) => RIVER.some(([id, a, b]) => { const p = toLocal(siteOf(id), x, z); return Math.abs(p.x) < 750 + r && p.z > a - r && p.z < b + r; });
// Open ground: off every road, lot, stream and railroad, with no building or tree within r.
export function clear(x, z, r) {
  const S = scenery(); if (!ring.every(([a, b]) => !inLot(x + a * r, z + b * r) && nearestRoad(x + a * r, z + b * r).over > 4) || S.lineGap(S.CREEK, x, z) < r + 11 || S.lineGap(S.RAIL, x, z) < r + 7 || wet(x, z, r) || S.treesNear(x, z, r + 2).length) return false;
  const step = r < 9 ? 1 : 2; for (let a = -r; a <= r; a += step) for (let b = -r; b <= r; b += step) if (S.solidAt(x + a, z + b, false)) return false; return true;
}
const from = (p, along, across) => ({ x: p.x + Math.sin(p.h) * along + Math.cos(p.h) * across, z: p.z + Math.cos(p.h) * along - Math.sin(p.h) * across });
const FIELD = { flock: [24, 42, 12], deer: [30, 54, 6], tractor: [44, 80, 20] }; // meters from the edge of the road: nearest and farthest, and how much room it needs
// p: { x, z, h, v } of the truck it is for. Returns what nature.js needs, or null when this is not the place for it.
export function place(id, p, seed, sun = null) {
  const r = chain(seed), side = r() < 0.5 ? 1 : -1, far = Math.max(130, Math.min(330, 90 + Math.abs(p.v) * 9)), base = { id, seed, side, x: p.x, z: p.z, h: p.h, v: Math.max(0, p.v), far };
  if (['tractor', 'mist', 'train'].includes(id) && [0, far, far + 200].some(a => { const q = from(p, a, 0); return hill(q.x, q.z); })) return null; // these three need flat ground
  if (FIELD[id]) {
    const [lo, hi, room] = FIELD[id]; for (const more of [0, 45, 90, 135]) for (const s of [side, -side]) for (const k of [0.35, 0.8, 0.1]) { const q = from(p, far + more, s * (lo + (hi - lo) * k + 6)), n = nearestRoad(q.x, q.z); if (n.over > lo && n.over < hi + 12 && clear(q.x, q.z, room)) return { ...base, side: s, spot: q }; }
    return null;
  }
  if (id === 'train') { // it runs beside your way, and its whole path stays off every road
    const end = 460 + 34 * (Math.max(0, p.v) * 0.45 + 5); for (const out of [75, 95, 120, 150]) for (const s of [side, -side]) { let ok = true; for (let a = 290; ok && a <= end; a += 15) { const q = from(p, a, s * out); ok = clear(q.x, q.z, 8); } if (ok) return { ...base, side: s, out }; } return null;
  }
  if (id === 'leaves' || id === 'bats') { const q = from(p, 70, 0), S = scenery(), near = id === 'bats' ? 90 : 60; if (S.treesNear(q.x, q.z, near).length > 1) return base; return id === 'bats' && S.farmsNear(q.x, q.z, near).length ? base : null; }
  if (id === 'aurora') return Math.cos(p.h) < -0.35 ? base : null; // north is where z gets smaller
  if (id === 'rainbow') { if (!sun) return null; const l = Math.hypot(sun.x, sun.z) || 1, a = [-sun.x / l, -sun.z / l], d = [Math.sin(p.h), Math.cos(p.h)]; return Math.sin(p.h) * a[0] + Math.cos(p.h) * a[1] > 0.7 ? { ...base, a: [a[0] * 0.35 + d[0] * 0.65, a[1] * 0.35 + d[1] * 0.65] } : null; } // across from the sun, pulled toward the road so an upright phone sees it too
  return base;
}
// Whose way counts: with teammates close by on the same road, the one with the lowest id, so everybody gets the same picture.
export function leader(me, others) { return others.filter(o => Math.hypot(o.x - me.x, o.z - me.z) < 400 && Math.cos(o.h - me.h) > 0.6).reduce((a, o) => String(o.id) < String(a.id) ? o : a, me); }

export class Moments {
  on = null; age = 0; last = ''; slot = -1; began = -1e9; sunny = -1; // on: what place() gave. sunny: the day a rainbow was seen
  clear() { this.on = null; this.age = 0; this.slot = -1; this.began = -1e9; }
  stop() { this.on = null; this.age = 0; }
  begin(id, p, seed, sun) { const spot = place(id, p, seed, sun); if (!spot) return false; this.on = spot; this.age = 0; this.last = id; return true; }
  // q: use (the switch), open (country road), next (meters to the next turn), steer, gear, time (game clock), hour, w, rained, seed, me, others, sun
  step(dt, q) {
    if (this.on) { this.age += dt; if (!q.use || this.age >= momentOf(this.on.id).secs) this.stop(); return; }
    if (!q.use || !q.open || q.gear < 0 || Math.abs(q.steer) > 0.25 || q.next < Math.max(260, q.me.v * 15)) return; // never in a turn, or right before one
    const n = Math.floor(q.time / SLOT); if (n === this.slot || q.time - n * SLOT < 8 + dice(q.seed, n) * 40) return; if (q.time < this.began) this.began = -1e9; if (q.time - this.began < GAP) return;
    if (this.tried !== undefined && Math.abs(q.time - this.tried) < 2) return; this.tried = q.time; // look for a place every 2 seconds, not every frame
    const day = Math.floor(q.time / 1440), list = rank(n, q.seed, q, this.last).filter(m => !m.after || this.sunny !== day), p = leader(q.me, q.others || []);
    for (const m of list.slice(0, 4)) if (this.begin(m.id, p, q.seed ^ Math.imul(n + 7, 0x51ed27), q.sun)) { this.slot = n; this.began = q.time; if (m.after) this.sunny = day; return; }
  }
}
// Birds, crickets and wind while driving: 1 when parked or rolling slowly, gone at about 20 mph.
export const hush = v => { const k = Math.max(0, Math.min(1, (9 - Math.abs(v)) / 5.5)); return k * k * (3 - 2 * k); };
