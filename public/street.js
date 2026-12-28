// Street life in Princeton: where the sidewalks, crosswalks, parking spaces, parked cars and small things are. No graphics (see props.js), the same on every phone.
// It has its own chain of random numbers, so nothing in scenery.js moves when something changes here.
import { EDGES, NODES, TOWN, nearestRoad } from './roads.js';
import { POLES } from './traffic.js';
let seed = 26; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export const CURB = 9.35, FRONT = 14, LAWN = 4.5, PATH = 1.7; // on Main St: where the parking ends and the storefronts start, in meters from the middle. On other streets: from the pavement to the sidewalk, and how wide it is
const CLEAR = 25, SPACE = 5.8; // no parking this close to a crossing, so trailers can turn. The length of a space
const downtown = (x, z) => { x -= TOWN.x; z -= TOWN.z; return Math.abs(x) < 3 && ((z > -2 && z < 247) || (z > -703 && z < -548)); };
export const isDowntown = e => e.name === 'Main St' && downtown(e.a.x, e.a.z) && downtown(e.b.x, e.b.z);
const inTown = (x, z) => { x -= TOWN.x; z -= TOWN.z; return x > -335 && x < 640 && z > -712 && z < 470; };
// The place s meters along a road and o meters to its side. h: the way something there faces when it looks at the road.
export function beside(e, s, o) {
  let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < s) i++; const a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, k = (s - a.s) / (b.s - a.s || 1), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l, n = Math.sign(o) || 1;
  return { x: a.x + (b.x - a.x) * k + dz * o, z: a.z + (b.z - a.z) * k - dx * o, h: Math.atan2(-dz * n, dx * n), along: Math.atan2(dx, dz) };
}
const straight = (e, s, r) => Math.cos(beside(e, Math.max(0, s - r), 0).along - beside(e, Math.min(e.len, s + r), 0).along) > 0.97;

let made = null;
// S: sim.js. walks: strips of sidewalk, [road points, from, to] in meters beside the middle. curbs: the same for the stone edge. bays: painted parking. zebras: crosswalks. cars and things: see below.
export function street(S) {
  if (made) return made; const C = S.scenery(); seed = 26;
  const walks = [], curbs = [], bays = [], zebras = [], cars = [], things = [], roads = EDGES.filter(e => ['street', 'main', 'highway'].includes(e.kind) && !e.ridge && inTown(...Object.values(mid(e))));
  const open = (x, z, gap = 0.4) => inTown(x, z) && nearestRoad(x, z).over > gap && !S.inLot(x, z) && !C.solidAt(x, z, false);
  const add = (kind, p, more = {}) => { if (!open(p.x, p.z, 0.5) || POLES.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 1.2) || things.some(q => Math.abs(q.x - p.x) < 1.1 && Math.abs(q.z - p.z) < 1.1)) return null; const q = { i: things.length, kind, x: p.x, z: p.z, h: p.h, ...more }; things.push(q); return q; };
  const fits = c => { const s = Math.sin(c.h), k = Math.cos(c.h); for (const f of [-2.4, 0, 2.4]) for (const w of [-1, 1]) { const x = c.x + s * f + k * w, z = c.z + k * f - s * w; if (!open(x, z, -0.05) || C.treeAt(x, z)) return false; } return true; };
  const car = p => { const c = { i: cars.length, x: p.x, z: p.z, h: p.along + (rnd() < 0.12 ? Math.PI : 0), shape: [0, 0, 1, 2, 1][Math.floor(rnd() * 5)], paint: Math.floor(rnd() * 10) }; if (fits(c)) cars.push(c); };

  for (const e of roads) for (const side of [1, -1]) {
    const down = isDowntown(e), o1 = down ? e.half : e.half + LAWN, o2 = down ? FRONT : o1 + PATH, ok = s => { const m = beside(e, s, side * (o1 + 0.3)), n = beside(e, s, side * (o2 - 0.2)); return open(m.x, m.z, 0.2) && open(n.x, n.z, 0.2); };
    // sidewalks run until another road, a yard or a wall is in the way
    for (let s = 0, from = null; s < e.len + 3; s += 3) { const good = s <= e.len && ok(s); if (good && from === null) { from = s; while (from > 0.5 && ok(from - 0.5)) from -= 0.5; } if (!good && from !== null) { let to = s - 3; while (to + 0.5 <= e.len && ok(to + 0.5)) to += 0.5; if (to - from > 5) { const cut = o => { const n = Math.max(1, Math.round((to - from) / 6)), l = []; for (let k = 0; k <= n; k++) { const p = beside(e, from + (to - from) * k / n, side * o); l.push([p.x, p.z]); } return l; }; walks.push([cut(o1), cut(o2)]); if (down) curbs.push([cut(CURB), cut(CURB + 0.28)]); } from = null; } }
    const a = CLEAR, b = e.len - CLEAR;
    if (down) {
      const n = Math.floor((b - a) / SPACE), s0 = (a + b - n * SPACE) / 2;
      if (n > 0) { const p = beside(e, (a + b) / 2, side * (e.half + CURB) / 2); bays.push({ ...p, long: n * SPACE, wide: CURB - e.half, n }); for (let i = 0; i < n; i++) if (rnd() < 0.62) car(beside(e, s0 + (i + 0.5) * SPACE + (rnd() - 0.5) * 0.7, side * (8.15 + rnd() * 0.12))); }
      const lamps = Math.max(2, Math.round((e.len - 32) / 19)), gap = (e.len - 32) / (lamps - 1); // lampposts, with a flag or a banner on every other one
      for (let i = 0; i < lamps; i++) add((i + (side > 0 ? 0 : 1)) % 2 ? 'banner' : 'flag', beside(e, 16 + i * gap, side * 10.15));
      for (let i = 0; i < lamps - 1; i++) { const s = 16 + (i + 0.5) * gap; if ((i + (side > 0 ? 1 : 0)) % 2) add('planter', beside(e, s, side * 10.3)); else { add('bench', beside(e, s, side * 12.6)); add('can', beside(e, s + 1.7, side * 12.7)); } }
      add('hydrant', beside(e, side > 0 ? 18.5 : e.len - 18.5, side * 9.95));
    } else {
      if (e.kind === 'street') for (let s = 30 + rnd() * 8; s < e.len - 30; s += 13 + rnd() * 12) { const p = beside(e, s, side * (e.half + 1.3)); if (rnd() < 0.3 && straight(e, s, 14) && !S.nearLot(p.x, p.z, 30) && nearestRoad(p.x, p.z).e === e) { const n = cars.length; car(p); if (cars.length > n) bays.push({ ...p, long: 6.6, wide: 2.5, n: 0 }); } }
      if (side > 0) for (let s = 24; s < e.len - 16; s += 95) add('hydrant', beside(e, s, e.half + 1.2));
    }
  }
  // a mailbox at the road for most homes
  for (const q of C.HOUSES) { const n = nearestRoad(q.x, q.z); if (!roads.includes(n.e) || isDowntown(n.e) || rnd() < 0.25) continue; const side = (q.x - n.x) * n.dz - (q.z - n.z) * n.dx > 0 ? 1 : -1, s = n.off + 3.4 * side; if (s < 15 || s > n.e.len - 15) continue; const p = beside(n.e, s, side * (n.e.half + 0.85)); if (!cars.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 4)) add('mailbox', p); }
  { const free = things.filter(q => !cars.some(c => { const x = q.x - c.x, z = q.z - c.z; return Math.abs(x * Math.sin(c.h) + z * Math.cos(c.h)) < 2.8 && Math.abs(x * Math.cos(c.h) - z * Math.sin(c.h)) < 1.3; })); things.length = 0; free.forEach((q, i) => things.push({ ...q, i })); } // nothing under a parked car
  // crosswalks on every road into the crossings downtown
  for (const n of NODES) if (n.edges.length > 2 && downtown(n.x, n.z) && n.edges.some(e => e.name === 'Main St')) for (const e of n.edges) { const at = e.a === n ? 11 : e.len - 11; if (e.len > 40 && !e.bridge) zebras.push({ ...beside(e, at, 0), half: e.half }); }
  return made = { walks, curbs, bays, zebras, cars, things };
}
const mid = e => { const p = e.pts[e.pts.length >> 1]; return { x: p.x, z: p.z }; };
