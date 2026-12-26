// World layout and truck physics. No graphics in here, so it can be tested on its own.
// Headings: forward = (sin h, cos h) in x,z. Turning right makes h smaller.

import { CORNERS, EDGES, TOWN, deck, nearestRoad, distance, route as findRoute } from './roads.js';
import * as Scene from './scenery.js';
export { deck, nearestRoad, EDGES, TOWN };
export const WHEELBASE = 5, TRAILER = 9.5, TRAILER_REAR = 12, DOCK_Z = 62;
const JACKKNIFE = 1.3;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- depots, each beside a straight piece of road ---------- */
const loop = (id, name, edge, color) => {
  const p = CORNERS[edge], q = CORNERS[(edge + 1) % CORNERS.length];
  const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
  let nx = q[1] - p[1], nz = -(q[0] - p[0]); const l = Math.hypot(nx, nz); nx /= l; nz /= l;
  if (nx * (x - 40) + nz * (z - 20) < 0) { nx = -nx; nz = -nz; }
  return { id, name, x, z, h: Math.atan2(nx, nz), color };
};
const town = (id, name, x, z, east, color) => { const n = nearestRoad(TOWN.x + x, TOWN.z + z), k = (n.dz > 0 ? 1 : -1) * (east ? 1 : -1); return { id, name, place: 'Princeton', x: n.x, z: n.z, h: Math.atan2(n.dz * k, -n.dx * k), color }; };
export const SITES = [
  loop('home', 'Pine Hollow Depot', 0, 0x3d6f8e), loop('mill', 'Copper Ridge Mill', 2, 0xb5532f), loop('port', 'Port Ansel Cold Dock', 4, 0x2f7f86),
  town('grain', 'Prairie Grain Elevator', -36, -972, false, 0xc08a2e), town('dist', 'I-80 Freight Center', -104, -1228, true, 0x4a5d8a), town('market', 'Main Street Market', 103, 146, true, 0x8a3f36),
  town('timber', 'Timber Ridge Supply', 2083, 2383, false, 0x5d7a3a),
];
export const BAYS = [-18, -6, 6, 18];
export const toWorld = (s, x, z) => ({ x: s.x + x * Math.cos(s.h) + z * Math.sin(s.h), z: s.z - x * Math.sin(s.h) + z * Math.cos(s.h) });
export const toLocal = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return { x: dx * Math.cos(s.h) - dz * Math.sin(s.h), z: dx * Math.sin(s.h) + dz * Math.cos(s.h) }; };
for (const s of SITES) { const n = nearestRoad(s.x, s.z), p = toWorld(s, 0, 30); s.e = n.e; s.off = n.off; s.ix = p.x; s.iz = p.z; }

// Solid boxes inside a depot: [minX, maxX, minZ, maxZ]
export const BOXES = [
  [-30, 30, DOCK_Z, 86],                 // warehouse
  [-19.4, -16.6, 48, DOCK_Z], [16.6, 19.4, 48, DOCK_Z], // parked trailers
  [-42, -41, 9, 88], [41, 42, 9, 88],    // fences
  [-39, -35, 14, 19],                    // gatehouse
];
export const inYard = (x, z) => { for (const s of SITES) { const p = toLocal(s, x, z); if (Math.abs(p.x) < 42 && p.z > -2 && p.z < 88) return s; } return null; };

let ready = false; // scenery is only worked out when a truck needs it, so the server starts fast
export const scenery = () => { if (!ready) { ready = true; Scene.build(SITES, toLocal); } return Scene; };

/* ---------- truck ---------- */
export function newTruck(siteId = 'home', lane = 0) {
  const s = SITES.find(q => q.id === siteId), p = toWorld(s, lane, 38), h = wrap(s.h + Math.PI);
  return { x: p.x, z: p.z, h, th: h, v: 0, steer: 0, gear: 1, load: 0.6 };
}
export const trailerAt = (t, along, side = 0) => ({
  x: t.x + Math.sin(t.th) * along + Math.cos(t.th) * side,
  z: t.z + Math.cos(t.th) * along - Math.sin(t.th) * side,
});
const cabAt = (t, along, side) => ({
  x: t.x + Math.sin(t.h) * along + Math.cos(t.h) * side,
  z: t.z + Math.cos(t.h) * along - Math.sin(t.h) * side,
});
const POINTS = t => [
  cabAt(t, 6.2, 1.2), cabAt(t, 6.2, -1.2), cabAt(t, 2.5, 1.2), cabAt(t, 2.5, -1.2),
  trailerAt(t, 1, 1.25), trailerAt(t, 1, -1.25), trailerAt(t, -4, 1.25), trailerAt(t, -4, -1.25),
  trailerAt(t, -8, 1.25), trailerAt(t, -8, -1.25), trailerAt(t, -TRAILER_REAR, 1.25), trailerAt(t, -TRAILER_REAR, -1.25), trailerAt(t, -TRAILER_REAR, 0),
];
export function hits(t) {
  scenery();
  const up = [deck(t.x, t.z, t.h) > 1, deck(t.x, t.z, t.th) > 1], pts = POINTS(t);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.x < -3620 || p.x > 770 || p.z < -1880 || p.z > 2930) return 'edge';
    const s = inYard(p.x, p.z);
    if (s) { const q = toLocal(s, p.x, p.z); for (const b of BOXES) if (q.x > b[0] && q.x < b[1] && q.z > b[2] && q.z < b[3]) return 'building'; }
    const hit = Scene.solidAt(p.x, p.z, up[i < 4 ? 0 : 1]); if (hit) return hit;
    if (Scene.treeAt(p.x, p.z)) return 'tree';
  }
  return null;
}

// Do two trucks overlap? Used so teammates can bump each other.
const inside = (t, p) => {
  const dx = p.x - t.x, dz = p.z - t.z;
  const part = (h, a, b) => { const f = dx * Math.sin(h) + dz * Math.cos(h), s = dx * Math.cos(h) - dz * Math.sin(h); return Math.abs(s) < 1.2 && f > a && f < b; };
  return part(t.h, 1.5, 6.2) || part(t.th, -TRAILER_REAR, 1);
};
export const overlap = (a, b) => Math.abs(deck(a.x, a.z, a.h) - deck(b.x, b.z, b.h)) < 3 && Math.hypot(a.x - b.x, a.z - b.z) < 30 && (POINTS(a).some(p => inside(b, p)) || POINTS(b).some(p => inside(a, p)));

// Turns the thumb position (-1 left, 1 right) into a front wheel angle.
export function wheelAngle(t, thumb, easy) {
  const s = Math.sign(thumb) * Math.abs(thumb) ** 1.35;
  if (t.gear < 0 && easy) {
    // Easy backing: the thumb aims the back of the trailer and the cab steers itself to get it there.
    const bend = wrap(t.h - t.th), want = -s * 0.62;
    const tan = WHEELBASE * (0.55 * (bend - want) + Math.sin(bend) / TRAILER);
    return clamp(Math.atan(tan), -0.72, 0.72);
  }
  const grip = Math.atan(WHEELBASE * 5 / Math.max(1, t.v * t.v));
  return -s * Math.min(0.66, grip);
}

// Moves the truck by dt seconds. Returns { hit, speed, jack } when something happened.
export function step(t, input, dt, easy, mates = []) {
  const target = wheelAngle(t, input.steer, easy), rate = (t.gear < 0 && easy ? 1.6 : 1.3) * dt;
  t.steer += clamp(target - t.steer, -rate, rate);

  const yard = inYard(t.x, t.z), paved = yard || nearestRoad(t.x, t.z, t.h).over < 1.8;
  const heavy = 1 - 0.25 * t.load, speed = Math.abs(t.v), dir = Math.sign(t.v) || t.gear;
  let a = 0;
  const wrongWay = t.v * t.gear < -0.05;
  if (input.gas > 0 && !wrongWay) {
    const top = t.gear < 0 ? 3.4 : paved ? 29 : 9;
    if (speed < top) a += t.gear * input.gas * (t.gear < 0 ? 1.3 : Math.min(2.9, 42 / Math.max(speed, 1))) * heavy;
  }
  let drag = 0.35 + 0.0009 * speed * speed;
  if (input.brake > 0 || (wrongWay && input.gas > 0)) drag += 6.5 * Math.max(input.brake, wrongWay ? input.gas : 0);
  if (!paved && speed > 8) drag += 5;
  if (t.gear < 0 && !input.gas) drag += 1.6;
  let v = t.v + a * dt;
  const slow = drag * dt;
  if (!(input.gas > 0 && !wrongWay && !input.brake)) v = Math.abs(v) <= slow ? 0 : v - Math.sign(v) * slow;
  else v -= dir * Math.min(slow, Math.abs(a) * dt * 0.98 + (speed > 8 && !paved ? slow : 0));

  const old = { x: t.x, z: t.z, h: t.h, th: t.th };
  const bend = wrap(t.h - t.th);
  t.v = v;
  t.x += Math.sin(t.h) * v * dt; t.z += Math.cos(t.h) * v * dt;
  t.h = wrap(t.h + v / WHEELBASE * Math.tan(t.steer) * dt);
  t.th = wrap(t.th + v / TRAILER * Math.sin(bend) * dt);
  const next = wrap(t.h - t.th);
  if (Math.abs(next) > JACKKNIFE && Math.abs(next) > Math.abs(bend)) { Object.assign(t, old); t.v = 0; return { jack: true }; }
  if (v) {
    let hit = hits(t);
    if (!hit) for (const m of mates) if (overlap(t, m) && !overlap(old, m)) hit = 'truck';
    if (hit) { Object.assign(t, old); t.v = 0; return { hit, speed: Math.abs(v) }; }
  }
  return null;
}

/* ---------- docking ---------- */
export function dockState(t, s, bay) {
  const p = trailerAt(t, -TRAILER_REAR), q = toLocal(s, p.x, p.z);
  const side = q.x - BAYS[bay], gap = DOCK_Z - q.z, angle = wrap(t.th - s.h - Math.PI) * 180 / Math.PI;
  return { side, gap, angle, ok: Math.abs(side) < 1.1 && Math.abs(angle) < 7 && gap < 1.1 && gap > -0.2 };
}
export function gradeDock(d) {
  const side = Math.abs(d.side), a = Math.abs(d.angle);
  if (side < 0.3 && a < 2) return { name: 'Perfect dock', bonus: 250 };
  if (side < 0.65 && a < 4) return { name: 'Clean dock', bonus: 120 };
  return { name: 'Docked', bonus: 0 };
}

export const route = (t, s) => findRoute(t, s);
export const roadBetween = (a, b) => distance(a, b);
// A clear spot on the nearest road, facing the right way.
export function towSpot(t, goal) {
  const n = nearestRoad(t.x, t.z), fits = (e, off, dir) => { let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < off) i++; const a = e.pts[i - 1], b = e.pts[i], h = Math.atan2((b.x - a.x) * dir, (b.z - a.z) * dir), o = e.half / 2; const c = { x: a.x - Math.cos(h) * o, z: a.z + Math.sin(h) * o, h, th: h, v: 0, steer: 0, gear: 1 }; return hits(c) ? null : c; };
  const dir = goal ? route({ ...t, v: 0 }, goal).dir : 1, tries = [];
  for (let k = 0; k < 40; k++) for (const g of [1, -1]) tries.push([n.e, n.off + g * k * 6, dir]);
  for (const e of [...EDGES].filter(e => e !== n.e && !e.bridge).sort((a, b) => Math.hypot(a.pts[0].x - t.x, a.pts[0].z - t.z) - Math.hypot(b.pts[0].x - t.x, b.pts[0].z - t.z)).slice(0, 12)) for (let k = 14; k < e.len - 14; k += 9) tries.push([e, k, 1]);
  for (const [e, off, d] of tries) { if (off < 8 || off > e.len - 8 || e.bridge) continue; const c = fits(e, off, d); if (c) return c; }
  return newTruck(goal?.id || 'home');
}
