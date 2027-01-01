// Cars and stoplights: where they are and what they do. No graphics. Runs on the company server in a shared game,
// and on the phone in a solo game or with no signal. The phone draws what it is told either way (see cars.js).
import { EDGES, NODES, TOWN, bridge, medianAt, nearestRoad } from './roads.js';
import { DAY, hourOf } from './clock.js';
import { townAt } from './towns.js';

export const LONG = 2.25, WIDE = 0.95, STEP = 0.15; // half a car, and seconds between two moves
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- stoplights ---------- */
// They follow the game clock, where a minute is one real second, so every phone shows the same.
export const LINE = 24, IN = 13; // meters from the middle of the crossing: the painted line, set back so trailers can turn, and where running a red counts
const GREEN = [16, 10], YELLOW = 4.5, CLEAR = 1.5, CYCLE = GREEN[0] + GREEN[1] + 2 * (YELLOW + CLEAR);
const outward = (n, e) => { const a = e.a === n, q = e.pts[a ? Math.min(4, e.pts.length - 1) : Math.max(0, e.pts.length - 5)]; return Math.atan2(q.x - n.x, q.z - n.z); }; // the way a road leaves a crossing
export const LIGHTS = [[0, 0], [0, -701], [-132, -1346], [-212, -1686], [205, 0], [610, 0]].map(([x, z], i) => {
  const n = NODES.reduce((a, q) => Math.hypot(q.x - TOWN.x - x, q.z - TOWN.z - z) < Math.hypot(a.x - TOWN.x - x, a.z - TOWN.z - z) ? q : a), big = n.edges.find(e => e.name === (i < 4 ? 'Main St' : 'US 6')), h0 = outward(n, big);
  return { i, n, x: n.x, z: n.z, wide: Math.max(...n.edges.map(e => e.half)), ways: n.edges.map(e => { const h = outward(n, e); return { e, h, side: e.kind !== 'ramp' && Math.abs(Math.cos(h - h0)) > 0.7 ? 0 : 1 }; }) }; // side: which half of the cycle a road gets its green in
});
const lightAt = new Map(LIGHTS.map(l => [l.n, l]));
// 2 green, 1 yellow, 0 red. m: game minutes. age: seconds since it changed.
export function signal(l, side, m) {
  let t = ((m + l.i * 7) % CYCLE + CYCLE) % CYCLE; if (side) t = (t - GREEN[0] - YELLOW - CLEAR + CYCLE) % CYCLE;
  return t < GREEN[side] ? { on: 2, age: t } : t < GREEN[side] + YELLOW ? { on: 1, age: t - GREEN[side] } : { on: 0, age: t - GREEN[side] - YELLOW };
}
// Did the front of a truck just go into a crossing on red? was and now: where it was and is, { x, z }.
export function ranRed(was, now, m) {
  for (const l of LIGHTS) {
    const a = Math.hypot(was.x - l.x, was.z - l.z), b = Math.hypot(now.x - l.x, now.z - l.z); if (a <= IN || b > IN || a > IN + 8) continue;
    const h = Math.atan2(was.x - l.x, was.z - l.z), way = l.ways.reduce((p, q) => Math.cos(q.h - h) > Math.cos(p.h - h) ? q : p), s = signal(l, way.side, m);
    return Math.cos(way.h - h) > 0.7 && s.on === 0 && s.age > 0.4;
  }
  return false;
}
// Where the poles stand: on the far right corner for each road that comes in, clear of the pavement, or nearer where another road is in the way. h: the way the lamps face. arm: how far it reaches over the road.
export const POLES = LIGHTS.flatMap(l => l.ways.map(w => {
  const s = Math.sin(w.h), c = Math.cos(w.h), lane = w.e.half / 2; let best = null;
  for (let far = l.wide + 4; far >= -l.wide - 14; far -= 2) for (let side = w.e.half + 3; side <= w.e.half + 13; side += 2) { const x = l.x - s * far + c * side, z = l.z - c * far - s * side, cost = l.wide - far + side * 1.5; if (nearestRoad(x, z).over > 1.5 && (!best || cost < best.cost)) best = { x, z, side, cost }; }
  return { l, side: w.side, h: w.h, x: best.x, z: best.z, arm: best.side - lane + 1 };
}));

/* ---------- how busy it is ---------- */
export const inTown = (x, z) => { const a = x - TOWN.x, b = z - TOWN.z; return a > -340 && a < 660 && b > -730 && b < 440; };
export const rush = m => { const h = hourOf(m); return Math.floor(m / DAY) % 7 < 5 && ((h >= 7 && h < 9) || (h >= 16 && h < 18)); }; // the calendar starts on a Monday
export function busy(x, z, m) { const h = hourOf(m), town = inTown(x, z); return rush(m) ? town ? 18 : 7 : h < 5 || h >= 22 ? 3 : town ? 8 : 5; } // cars to keep near one driver
const reach = t => inTown(t.x, t.z) ? 190 : 320; // how far that is. Closer in town, where buildings hide the rest

/* ---------- the roads cars use ---------- */
const RANK = { interstate: 3, highway: 2, main: 2, loop: 2, ramp: 1, street: 1 }, runs = e => !!RANK[e.kind];
const laneOf = (e, id) => e.kind === 'interstate' ? id % 2 ? 8.2 : 2.9 : e.half / 2;
const limit = (e, x, z) => { const town = inTown(x, z) || townAt(x, z); return { interstate: 28, ramp: 13, loop: 19, street: 9.5, main: town ? 11.5 : 17, highway: town ? 12.5 : 21 }[e.kind]; }; // m/s
// The place s meters along a road for a car going dir, off meters right of the middle.
function spot(e, dir, s, off) {
  const n = e.pts.length - 1, q = clamp(dir > 0 ? s : e.len - s, 0, e.len); let i = clamp(Math.ceil(q / e.len * n), 1, n); while (i > 1 && e.pts[i - 1].s > q) i--; while (i < n && e.pts[i].s < q) i++;
  const a = e.pts[i - 1], b = e.pts[i], k = (q - a.s) / (b.s - a.s || 1), a0 = e.pts[Math.max(0, i - 2)], b1 = e.pts[Math.min(n, i + 1)], dx = (b.x - a0.x) * (1 - k) + (b1.x - a.x) * k, dz = (b.z - a0.z) * (1 - k) + (b1.z - a.z) * k, h = Math.atan2(dx * dir, dz * dir); if (e.kind === 'interstate') off += medianAt(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k); // past the grass in the middle
  return { x: a.x + (b.x - a.x) * k - Math.cos(h) * off, z: a.z + (b.z - a.z) * k + Math.sin(h) * off, h };
}
const cutOf = e => Math.min(e.kind === 'ramp' ? 20 : 12, e.len * 0.3); // where a car leaves its road to cross or turn
const end = (e, dir) => dir > 0 ? e.b : e.a;
const curveAt = (c, u) => {
  const v = 1 - u, [p, q, r, s] = c.p, x = v * v * v * p.x + 3 * v * v * u * q.x + 3 * v * u * u * r.x + u * u * u * s.x, z = v * v * v * p.z + 3 * v * v * u * q.z + 3 * v * u * u * r.z + u * u * u * s.z;
  const dx = v * v * (q.x - p.x) + 2 * v * u * (r.x - q.x) + u * u * (s.x - r.x), dz = v * v * (q.z - p.z) + 2 * v * u * (r.z - q.z) + u * u * (s.z - r.z); return { x, z, h: Math.atan2(dx, dz) };
};
const CELL = 100, cells = new Map(), cell = (x, z) => Math.floor(x / CELL) * 10007 + Math.floor(z / CELL); // places a car can start
for (const e of EDGES) if (runs(e) && e.len > 50) for (const p of e.pts) if (p.s > 20 && p.s < e.len - 20) { const k = cell(p.x, p.z); (cells.get(k) || cells.set(k, []).get(k)).push({ e, s: p.s, x: p.x, z: p.z }); }

// The two parts of a truck as lines, from the front to the back. bare: a parked trailer.
const bodies = t => { const at = (h, f) => ({ x: t.x + Math.sin(h) * f, z: t.z + Math.cos(h) * f }); return [...(t.bare ? [] : [[at(t.h, 6.2), at(t.h, -1.3)]]), ...(t.solo ? [] : [[at(t.th, 1), at(t.th, -12)]])]; };
const lineGap = (p, [a, b]) => { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k); };

export class Traffic {
  constructor() { this.cars = []; this.claims = new Map(); this.next = 1; this.was = new Map(); this.m = 0; this.ease = 1; } // ease: slower in bad weather, see weather.js. // claims: who is in or about to enter each crossing. was: where each driver was last time

  /* one move. m: game minutes. trucks: { id, x, z, h, th, v, gear, solo, busy }, busy: this driver is driving and wants cars around. parked: trailers left on the road */
  step(dt, m, trucks, parked = []) {
    this.m = m; const near = trucks.filter(t => t.busy); if (!near.length) { this.cars = []; this.claims.clear(); this.was.clear(); return; }
    this.solid = [...trucks, ...parked].map(t => ({ t, v: t.v || 0, lines: bodies(t), light: LIGHTS.some(l => Math.hypot(l.x - t.x, l.z - t.z) < 45) }));
    for (const c of this.cars) c.at = this.place(c);
    for (const c of this.cars) this.drive(c, dt);
    for (const c of this.cars) if (!near.some(t => Math.hypot(t.x - c.at.x, t.z - c.at.z) < reach(t) + 25)) c.gone = true;
    for (const c of this.cars) if (c.gone) this.release(c); this.cars = this.cars.filter(c => !c.gone);
    for (const id of this.was.keys()) if (!near.some(t => t.id === id)) this.was.delete(id);
    for (const t of near) this.fill(t, near);
  }
  // What phones are told: [id, x, z, heading, speed, flags]. flags: 1 braking, 2 hit and not solid, 4 turning left, 8 turning right
  list(x, z, far = 330) { return this.cars.filter(c => Math.hypot(c.at.x - x, c.at.z - z) < far).map(c => [c.id, Math.round(c.at.x * 100) / 100, Math.round(c.at.z * 100) / 100, Math.round(c.at.h * 1000) / 1000, Math.round(c.v * 10) / 10, (c.brake ? 1 : 0) | (c.hit ? 2 : 0) | (c.turn > 0 ? 4 : c.turn < 0 ? 8 : 0)]); }
  // A truck hit this car while going vx, vz.
  strike(id, vx, vz) { const c = this.cars.find(q => q.id === id); if (!c || c.hit) return false; const k = Math.min(1, 9 / (Math.hypot(vx, vz) || 1)); c.hit = { t: 0, vx: vx * k, vz: vz * k, x: 0, z: 0, h: 0, spin: (vx * Math.cos(c.at.h) - vz * Math.sin(c.at.h) > 0 ? 1 : -1) * 0.9 }; return true; }

  /* ---------- where a car is ---------- */
  route(c) { // picks the road after this one, and the curve that leads to it
    const n = end(c.e, c.dir), lane = laneOf(c.e, c.id), cut = cutOf(c.e), p = spot(c.e, c.dir, c.e.len - cut, lane), ways = []; c.to = null; c.waited = 0;
    for (const e of n.edges) {
      if (e === c.e || !runs(e)) continue; const dir = e.a === n ? 1 : -1; if (e.one && (e.one !== dir || (dir < 0 && c.id % 2 === 0))) continue; // ramps are one-way, and only cars for the outside lane join I-80
      const r = cutOf(e), q = spot(e, dir, r, laneOf(e, c.id)), bend = wrap(q.h - p.h), slip = e.kind !== c.e.kind && (e.kind === 'interstate' || c.e.kind === 'interstate');
      if (Math.abs(bend) > 2.3 || (slip && (bend > 0.1 || bend < -1.4 || c.id % 2 === 0))) continue; // ramps only on the right, from the outside lane
      ways.push({ e, dir, r, q, bend, w: (Math.abs(bend) < 0.5 ? 4 : 1) * (slip ? 0.4 : RANK[e.kind] ** 3.5) });
    }
    if (!ways.length) return; let k = Math.random() * ways.reduce((a, w) => a + w.w, 0); const w = ways.find(q => (k -= q.w) <= 0) || ways[0], d = Math.hypot(w.q.x - p.x, w.q.z - p.z), g = d * (0.36 + Math.abs(w.bend) * 0.05), at = (o, f) => ({ x: o.x + Math.sin(o.h) * f, z: o.z + Math.cos(o.h) * f });
    const curve = { p: [p, at(p, g), at(w.q, -g), w.q] }; let len = 0, a = p; for (let i = 1; i <= 8; i++) { const b = curveAt(curve, i / 8); len += Math.hypot(b.x - a.x, b.z - a.z); a = b; }
    c.to = { n, e: w.e, dir: w.dir, r: w.r, bend: w.bend, straight: Math.abs(w.bend) < 0.5, curve, len, cut };
  }
  ahead(c, d) { // where the car will be d meters from now
    const to = c.to; if (c.q !== null) { const u = c.q + d; return u < to.len ? curveAt(to.curve, u / to.len) : spot(to.e, to.dir, to.r + u - to.len, laneOf(to.e, c.id)); }
    const s = c.s + d, out = to ? c.e.len - to.cut : c.e.len; if (s <= out || !to) return spot(c.e, c.dir, s, laneOf(c.e, c.id));
    const u = s - out; return u < to.len ? curveAt(to.curve, u / to.len) : spot(to.e, to.dir, to.r + u - to.len, laneOf(to.e, c.id));
  }
  place(c) { const p = this.ahead(c, 0), k = c.aside || 0; if (k) { p.x -= Math.cos(p.h) * k; p.z += Math.sin(p.h) * k; } if (c.hit) { p.x += c.hit.x; p.z += c.hit.z; p.h += c.hit.h; } return p; }
  release(c) { for (const [n, l] of this.claims) if (l.delete(c.id) && !l.size) this.claims.delete(n); }

  /* ---------- driving ---------- */
  drive(c, dt) {
    if (c.hit && this.shoved(c, dt)) return;
    const at = c.at, v = c.v, want = limit(c.q === null ? c.e : c.to.e, at.x, at.z) * c.pace * this.ease, look = Math.min(75, v * v / 5 + 14); let top = want, acc = 1.9 * (1 - (v / want) ** 4), why = null;
    const slow = (gap, lead, room, w) => { const need = room + Math.max(0, v * 1.15 + v * (v - lead) / 4.4), a = 1.9 * (1 - (v / want) ** 4 - (need / Math.max(0.2, gap)) ** 2); if (a < acc) { acc = a; why = w; } };
    // bends, in the road or at a corner
    let last = at.h; for (const d of [5, 12, 20, 30]) { const p = this.ahead(c, d), k = Math.abs(wrap(p.h - last)) / (d === 5 ? 5 : d === 12 ? 7 : d === 20 ? 8 : 10); last = p.h; if (k > 0.004) top = Math.min(top, Math.sqrt(2.8 / k + 2 * 2 * Math.max(0, d - 8))); } if (v > top) acc = Math.min(acc, (top - v) * 1.5);
    // whatever is in the way: trucks, trailers and other cars
    const cars = this.cars.filter(o => o !== c && !o.hit && Math.abs(o.at.x - at.x) < look + 6 && Math.abs(o.at.z - at.z) < look + 6), y = bridge(at.x, at.z, at.h), big = this.solid.filter(b => Math.abs(b.t.x - at.x) < look + 22 && Math.abs(b.t.z - at.z) < look + 22 && Math.abs(bridge(b.t.x, b.t.z, b.t.h, b.t.up) - y) < 5); /* nobody makes way for a truck on another level */ let inside = false;
    if (cars.length || big.length) for (let d = 0, stop = false; d <= look && !stop; d += 2.5) {
      const p = this.ahead(c, d);
      for (const b of big) if (Math.abs(bridge(b.t.x, b.t.z, b.t.h, b.t.up) - y) < 3) for (const l of b.lines) { const g = lineGap(p, l); if (g > 2.6) continue; if (d < 2 && g < 1.6) inside = true; slow(d - LONG - 0.6, Math.max(0, b.v * Math.cos(b.t.h - p.h)), b.t.gear < 0 ? 9 : 4, b); stop = true; }
      if (d > 2) for (const o of cars) if (Math.hypot(o.at.x - p.x, o.at.z - p.z) < 1.9 && Math.abs(bridge(o.at.x, o.at.z, o.at.h) - y) < 3) { if (o.near === c.id && o.id > c.id) continue; const lead = o.v * Math.cos(o.at.h - p.h); slow(d - LONG * 2, Math.max(0, lead), 2.2, null); if (d < 9) c.near = o.id; stop = true; }
      if (d > 8) c.near = 0;
    }
    // a truck coming the other way or swinging wide: move over toward the edge of the road
    let room = 0; if (c.q === null) for (const b of big) if (Math.cos(b.t.h - at.h) < 0.8 || Math.cos(b.t.th - at.h) < 0.8) for (const l of b.lines) for (const d of [0, 6, 14]) { const g = lineGap(d ? this.ahead(c, d) : at, l); if (g < 5) room = Math.max(room, 1.7); }
    c.aside = (c.aside || 0) + clamp(room - (c.aside || 0), -0.7 * dt, 2.2 * dt);
    // the next crossing: a red light, a road that goes first, or someone in it
    const to = c.to; if (to && c.q === null && c.claim && !lightAt.has(to.n)) { const gap = c.e.len - Math.min(16, c.e.len * 0.45) - LONG - c.s; if (gap > v * v / 6 && !this.may(c, null, gap)) { c.claim = false; const l = this.claims.get(to.n); l?.delete(c.id); if (l && !l.size) this.claims.delete(to.n); } }
    if (to && c.q === null && !c.claim) {
      const light = lightAt.get(to.n), back = Math.min(light ? LINE : 16, c.e.len * 0.45), gap = c.e.len - back - LONG - c.s;
      if (gap < v * v / 4 + 7) { if (this.may(c, light, gap)) { c.claim = true; (this.claims.get(to.n) || this.claims.set(to.n, new Map()).get(to.n)).set(c.id, { from: c.e, straight: to.straight, h: at.h }); } else { slow(Math.max(0.3, gap + 1.5), 0, 1.5, null); c.waited += dt; } }
      if (c.waited > 45 && v < 0.5) c.gone = true;
    }
    c.turn = to && !to.straight && (c.q !== null || c.e.len - c.s < 50) ? to.bend : 0;
    acc = clamp(acc, -8.5, 1.9); c.brake = acc < -0.8 || (v < 0.2 && acc < 0.3); c.v = Math.max(0, v + acc * dt); this.roll(c, c.v * dt);
    // stuck behind a truck, or a truck was put down on top of it
    if (inside) { c.under = (c.under || 0) + dt; if (c.under > 0.9) c.gone = true; } else c.under = 0;
    if (why && c.v < 0.4) { c.stuck = (c.stuck || 0) + dt * (why.t.gear < 0 ? 2 : 1); if (c.stuck > (why.light && why.t.gear > 0 ? 35 : 13)) c.gone = true; } else if (c.v > 1) c.stuck = 0;
  }
  roll(c, d) { // moves it along, from road to curve to road
    if (c.q !== null) { c.q += d; if (c.q >= c.to.len) { const t = c.to; c.s = t.r + c.q - t.len; c.e = t.e; c.dir = t.dir; c.q = null; c.left = t.n; c.claim = false; this.route(c); } }
    else { c.s += d; if (c.to && c.s >= c.e.len - c.to.cut) { c.q = c.s - c.e.len + c.to.cut; } else if (!c.to && c.s > c.e.len - 22) c.gone = true; }
    if (c.left && c.q === null && c.s > cutOf(c.e) + 3) { const l = this.claims.get(c.left); if (l) { l.delete(c.id); if (!l.size) this.claims.delete(c.left); } c.left = null; }
  }
  may(c, light, gap) { // can it go into the crossing?
    const { n, straight } = c.to, at = c.at;
    if (light) { const s = signal(light, light.ways.find(w => w.e === c.e).side, this.m); if (s.on === 0 || (s.on === 1 && gap > c.v * c.v / 6)) return false; }
    for (const [id, o] of this.claims.get(n) || []) if (id !== c.id && o.from !== c.e && !(straight && o.straight && Math.cos(o.h - at.h) < -0.7)) return false;
    if (this.cars.some(o => o !== c && !o.hit && o.q === null && o.e === c.to.e && o.dir === c.to.dir && o.s < c.to.r + 7 && o.v < 1.5)) return false; // no room on the other side
    if (!light) { const first = (e, s) => RANK[e.kind] * 2 + (s ? 1 : 0), mine = first(c.e, straight); for (const o of this.cars) if (o !== c && !o.hit && o.to?.n === n && o.q === null && o.e !== c.e && first(o.e, o.to.straight) > mine && o.e.len - o.s < o.v * 4.5 + 8) return false; }
    for (const { t, v, lines } of this.solid) {
      if (Math.hypot(t.x - n.x, t.z - n.z) > 160) continue; if (lines.some(l => lineGap(n, l) < 11)) return false; if (t.bare || v < 2) continue;
      const dx = n.x - t.x, dz = n.z - t.z, d = Math.hypot(dx, dz), same = Math.cos(t.h - at.h); if ((dx * Math.sin(t.h) + dz * Math.cos(t.h)) / d < 0.7 || same > 0.7 || (straight && same < -0.7)) continue; if (d < v * (light ? 2 : 7.5) + 12) return false;
    }
    return true;
  }
  shoved(c, dt) { // after a hit: pushed aside, stops at the side of the road with its flashers on, then drives off. Returns false once it is driving off.
    const q = c.hit, was = q.t; q.t += dt; const e = Math.exp(-dt * 3);
    if (q.t < 1) { q.x += q.vx * dt; q.z += q.vz * dt; q.vx *= e; q.vz *= e; q.h += q.spin * dt * (1 - q.t); c.v = 0; return true; }
    const ready = q.t > 10.5, blocked = ready && !q.go && (this.solid.some(b => b.lines.some(l => lineGap(this.ahead(c, 4), l) < 5)) || this.cars.some(o => o !== c && !o.hit && o.v > 1 && Math.hypot(o.at.x - c.at.x, o.at.z - c.at.z) < 14)); if (ready && !blocked) q.go = true; if (q.t > 25 && !q.go) c.gone = true;
    const base = this.ahead(c, 0), out = q.go ? 0 : c.e.half - laneOf(c.e, c.id) + 1.3, k = 1 - Math.exp(-dt * (q.go ? 1.6 : 1.3)), x = -Math.cos(base.h) * out, z = Math.sin(base.h) * out; q.x += (x - q.x) * k; q.z += (z - q.z) * k; q.h += (0 - q.h) * k;
    if (q.go) { if (Math.hypot(q.x, q.z) < 0.5) c.hit = null; return false; }
    c.v = c.q !== null ? 4 : was < 3.5 ? 2.6 : Math.max(0, c.v - 3 * dt); this.roll(c, c.v * dt); c.brake = true; c.turn = 0; return true;
  }

  /* ---------- keeping the right number around each driver ---------- */
  fill(t, near) {
    const old = this.was.get(t.id), fresh = !old || Math.hypot(old.x - t.x, old.z - t.z) > 120, far = reach(t), from = fresh ? 45 : far * 0.55; this.was.set(t.id, { x: t.x, z: t.z }); // fresh: just started or towed, so cars may appear closer
    let n = this.cars.filter(c => Math.hypot(c.at.x - t.x, c.at.z - t.z) < far + 25).length; const most = busy(t.x, t.z, this.m); if (n >= most) return;
    const list = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) list.push(...cells.get(cell(t.x + i * CELL, t.z + j * CELL)) || []); if (!list.length) return;
    for (let k = 0; k < (fresh ? 160 : 24) && n < most; k++) {
      const p = list[Math.floor(Math.random() * list.length)], dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz); if (d < from || d > far || near.some(q => Math.hypot(q.x - p.x, q.z - p.z) < from) || (p.e.kind === 'street' && Math.random() < 0.9)) continue; // most start on the bigger roads
      if (!fresh && t.v > 8 && dx * Math.sin(t.h) + dz * Math.cos(t.h) < 0 && Math.random() < 0.8) continue; // mostly ahead of a truck on the move
      const id = this.next, dir = p.e.one || (Math.random() < 0.5 ? 1 : -1); if (dir < 0 && p.e.one && id % 2 === 0) continue; const c = { id, e: p.e, dir, s: dir > 0 ? p.s : p.e.len - p.s, q: null, pace: 0.88 + Math.random() * 0.2, claim: false, waited: 0 }; c.at = spot(c.e, dir, c.s, laneOf(c.e, id));
      if (c.e.len - c.s < 26 && c.e.len > 70) continue; if (this.cars.some(o => Math.hypot(o.at.x - c.at.x, o.at.z - c.at.z) < 16) || this.solid.some(b => b.lines.some(l => lineGap(c.at, l) < 30))) continue;
      c.v = limit(c.e, p.x, p.z) * 0.8; this.next++; this.route(c); this.cars.push(c); n++; if (!fresh) break;
    }
  }
}
