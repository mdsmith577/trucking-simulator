// World layout and truck physics. No graphics in here, so it can be tested on its own.
// Headings: forward = (sin h, cos h) in x,z. Turning right makes h smaller.

export const REGION = 'Tamarack Basin';
export const WHEELBASE = 5, TRAILER = 9.5, TRAILER_REAR = 12, DOCK_Z = 62, ROAD_HALF = 6.5;
const JACKKNIFE = 1.3;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------- road: a closed loop with rounded corners ---------- */
const CORNERS = [[-420, -260], [260, -300], [480, -40], [330, 320], [-60, 250], [-380, 330]];
export const ROAD = [];
{
  const n = CORNERS.length, R = 85, raw = [];
  for (let i = 0; i < n; i++) {
    const p = CORNERS.at(i - 1), c = CORNERS[i], q = CORNERS[(i + 1) % n];
    const toward = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) / d * R, a[1] + (b[1] - a[1]) / d * R]; };
    const a = toward(c, p), b = toward(c, q);
    for (let k = 0; k <= 16; k++) {
      const t = k / 16, u = 1 - t;
      raw.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
  }
  // resample about every 4 m
  let s = 0;
  for (let i = 0; i < raw.length; i++) {
    const a = raw[i], b = raw[(i + 1) % raw.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m = Math.max(1, Math.round(d / 4));
    for (let k = 0; k < m; k++) ROAD.push({ x: a[0] + (b[0] - a[0]) * k / m, z: a[1] + (b[1] - a[1]) * k / m, s: s + d * k / m });
    s += d;
  }
  ROAD.length_m = s;
}
export const LOOP = ROAD.length_m;

export function nearestRoad(x, z) {
  let best = 1e9, bi = 0;
  for (let i = 0; i < ROAD.length; i++) { const p = ROAD[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = i; } }
  return { i: bi, d: Math.sqrt(best), s: ROAD[bi].s };
}

/* ---------- three depots, each beside a straight piece of road ---------- */
const site = (id, name, kind, edge, color) => {
  const p = CORNERS[edge], q = CORNERS[(edge + 1) % CORNERS.length];
  const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
  let nx = q[1] - p[1], nz = -(q[0] - p[0]); const l = Math.hypot(nx, nz); nx /= l; nz /= l;
  if (nx * (x - 40) + nz * (z - 20) < 0) { nx = -nx; nz = -nz; }
  return { id, name, kind, x, z, h: Math.atan2(nx, nz), color };
};
export const SITES = [
  site('home', 'Pine Hollow Depot', 'Home yard', 0, 0x3d6f8e),
  site('mill', 'Copper Ridge Mill', 'Lumber', 2, 0xb5532f),
  site('port', 'Port Ansel Cold Dock', 'Groceries', 4, 0x2f7f86),
];
export const BAYS = [-18, -6, 6, 18];
export const toWorld = (s, x, z) => ({ x: s.x + x * Math.cos(s.h) + z * Math.sin(s.h), z: s.z - x * Math.sin(s.h) + z * Math.cos(s.h) });
export const toLocal = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return { x: dx * Math.cos(s.h) - dz * Math.sin(s.h), z: dx * Math.sin(s.h) + dz * Math.cos(s.h) }; };
for (const s of SITES) s.s = nearestRoad(s.x, s.z).s;

// Solid boxes inside a depot: [minX, maxX, minZ, maxZ]
export const BOXES = [
  [-30, 30, DOCK_Z, 86],                 // warehouse
  [-19.4, -16.6, 48, DOCK_Z], [16.6, 19.4, 48, DOCK_Z], // parked trailers
  [-42, -41, 9, 88], [41, 42, 9, 88],    // fences
  [-39, -35, 14, 19],                    // gatehouse
];
export const inYard = (x, z) => { for (const s of SITES) { const p = toLocal(s, x, z); if (Math.abs(p.x) < 42 && p.z > -2 && p.z < 88) return s; } return null; };

/* ---------- trees, placed the same way on every phone ---------- */
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const TREES = [];
for (let tries = 0; TREES.length < 620 && tries < 6000; tries++) {
  const x = -640 + rnd() * 1340, z = -540 + rnd() * 1120, near = nearestRoad(x, z).d;
  if (near < 17) continue;
  if (near > 60 && rnd() < 0.45) continue;
  if (SITES.some(s => { const p = toLocal(s, x, z); return Math.abs(p.x) < 50 && p.z > -26 && p.z < 98; })) continue;
  TREES.push({ x, z, r: 0.8, size: 0.75 + rnd() * 0.8, tint: rnd() });
}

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
  for (const p of POINTS(t)) {
    if (Math.abs(p.x - 30) > 740 || Math.abs(p.z - 20) > 640) return 'edge';
    const s = inYard(p.x, p.z);
    if (s) {
      const q = toLocal(s, p.x, p.z);
      for (const b of BOXES) if (q.x > b[0] && q.x < b[1] && q.z > b[2] && q.z < b[3]) return 'building';
    }
    for (const k of TREES) if (Math.abs(k.x - p.x) < 1 && Math.abs(k.z - p.z) < 1) return 'tree';
  }
  return null;
}

// Do two trucks overlap? Used so teammates can bump each other.
const inside = (t, p) => {
  const dx = p.x - t.x, dz = p.z - t.z;
  const part = (h, a, b) => { const f = dx * Math.sin(h) + dz * Math.cos(h), s = dx * Math.cos(h) - dz * Math.sin(h); return Math.abs(s) < 1.2 && f > a && f < b; };
  return part(t.h, 1.5, 6.2) || part(t.th, -TRAILER_REAR, 1);
};
export const overlap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 30 && (POINTS(a).some(p => inside(b, p)) || POINTS(b).some(p => inside(a, p)));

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

  const yard = inYard(t.x, t.z), paved = yard || nearestRoad(t.x, t.z).d < ROAD_HALF + 1.2;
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

// Shortest way round the loop to a depot: distance left and which way to go.
export function route(t, s) {
  const near = nearestRoad(t.x, t.z), ahead = ((s.s - near.s) % LOOP + LOOP) % LOOP;
  const dir = ahead <= LOOP / 2 ? 1 : -1, left = dir > 0 ? ahead : LOOP - ahead;
  const j = ((near.i + dir * 12) % ROAD.length + ROAD.length) % ROAD.length;
  return { left, dir, aim: left < 45 ? toWorld(s, 0, 30) : ROAD[j] };
}
export const roadBetween = (a, b) => { const d = Math.abs(a.s - b.s); return Math.min(d, LOOP - d); };
