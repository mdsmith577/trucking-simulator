// World layout and truck physics. No graphics in here, so it can be tested on its own.
// Headings: forward = (sin h, cos h) in x,z. Turning right makes h smaller.

import { AWAY, CORNERS, EDGES, TOWN, bridge, deck, hill, medianAt, nearestRoad, distance, route as findRoute } from './roads.js';
import { EDGE, beside, stacked } from './land.js';
import { OVERLOOK } from './moline.js';
import { CORNET, HERON, SAWMILL } from './davenport.js';
import { ANNAWAN, ATKINSON, EXIT5, GENESEO, REST, WYANET } from './west.js';
import { past } from './plains.js';
import * as Scene from './scenery.js';
import * as Gears from './gears.js';
export { bridge, deck, hill, nearestRoad, EDGES, TOWN };
export const WHEELBASE = 5, TRAILER = 9.5, TRAILER_REAR = 12, DOCK_Z = 62, CAB_TOP = 42.5, LIMP = 9; // LIMP: 20 mph, with an empty tank or a broken truck
const JACKKNIFE = 1.3;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Solid boxes inside a depot: [minX, maxX, minZ, maxZ]
export const BOXES = [
  [-30, 30, DOCK_Z, 86],                 // warehouse
  [-19.4, -16.6, 48, DOCK_Z], [16.6, 19.4, 48, DOCK_Z], // parked trailers
  [-42, -41, 9, 88], [41, 42, 9, 88],    // fences
  [-39, -35, 14, 19],                    // gatehouse
  [34.4, 37.6, 83.2, 83.7], [-37.6, -34.4, 83.2, 83.7], // concrete stops behind the painted spots
];
/* ---------- depots, each beside a straight piece of road ---------- */
const loop = (id, name, edge, color) => {
  const p = CORNERS[edge], q = CORNERS[(edge + 1) % CORNERS.length];
  const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2;
  let nx = q[1] - p[1], nz = -(q[0] - p[0]); const l = Math.hypot(nx, nz); nx /= l; nz /= l;
  if (nx * (x - 40) + nz * (z - 20) < 0) { nx = -nx; nz = -nz; }
  return { id, name, x, z, h: Math.atan2(nx, nz), color };
};
const town = (id, name, x, z, east, color) => { const n = nearestRoad(TOWN.x + x, TOWN.z + z), k = (n.dz > 0 ? 1 : -1) * (east ? 1 : -1); return { id, name, place: 'Princeton', x: n.x, z: n.z, h: Math.atan2(n.dz * k, -n.dx * k), color }; };
// A place beside a road, on the side that h points to. The small towns
const out = (id, name, place, x, z, h, color, more = {}) => { const n = nearestRoad(x, z), k = Math.sin(h) * -n.dz + Math.cos(h) * n.dx > 0 ? 1 : -1; return { id, name, place, x: n.x, z: n.z, h: Math.atan2(-n.dz * k, n.dx * k), color, west: true, ...more }; };
const wide = s => ({ ...s, side: 64, car: { x: 66, z: 24 }, boxes: [...BOXES.filter(b => b[0] !== 41), [41, 42, 41, 88], [42, 106, 40.5, 41.5], [105.5, 106.5, 11, 41]] });
export const SITES = [
  loop('home', 'Pine Hollow Depot', 0, 0x3d6f8e), loop('mill', 'Copper Ridge Mill', 2, 0xb5532f), loop('port', 'Port Ansel Cold Dock', 4, 0x2f7f86),
  town('grain', 'Prairie Grain Elevator', -36, -972, false, 0xc08a2e), town('dist', 'I-80 Freight Center', -104, -1228, true, 0x4a5d8a), town('market', 'Main Street Market', 103, 146, true, 0x8a3f36),
  town('timber', 'Timber Ridge Supply', 2083, 2383, false, 0x5d7a3a),
  // The small towns on I-80 west. west: farther than the rest, see loads.js. side: more yard to the right of the building, with the painted spot for car haulers in it (car), clear of the bays and of trucks swinging in to back up (the owner, December 31, 2026)
  wide(out('creek', 'Coal Creek Farm Supply', 'Sheffield', -8772, -300, 0, 0x7a8f3a)), wide(out('canal', 'Canal Town Freight', 'Annawan', ANNAWAN.x, ANNAWAN.z + 173, Math.PI / 2, 0x2f6f9a)),
  wide(out('seed', 'Golden Row Seed Company', 'Atkinson', ATKINSON.x + 470, ATKINSON.z, Math.PI, 0xc28a1f)),
  wide(out('twin', 'Twin Windmill Freight', 'Geneseo', GENESEO.x, GENESEO.z + 330, -Math.PI / 2, 0x3f7f9a)), wide(out('maple', 'Maple City Cold Storage', 'Geneseo', GENESEO.x + 302, GENESEO.z - 1117, Math.PI, 0xa8432f)),
  wide(out('air', 'River Bend Air Freight', 'Moline', EXIT5.x - 230, EXIT5.z + 475, Math.PI, 0x5a6f9e)), // by the airport, on US 6
  wide(out('towpath', 'Towpath Freight', 'Wyanet', WYANET.x - 135, WYANET.z, 0, 0x4f7a5a)),
  // Moline, both on River Dr with the river behind them: the tractor works west of downtown, across from the tracks, and the river freight east of I-74
  wide(out('plow', 'Plow City Tractor Works', 'Moline', -25112, -4706, Math.PI, 0x3f7f45)), wide(out('muddy', 'Big Muddy River Freight', 'Moline', -24259, -5036, Math.PI, 0x8a6a3f)),
  // Davenport, on River Dr just east of downtown, across from the tracks
  wide(out('saw', 'Sawmill Bend Lumber', 'Davenport', SAWMILL.x, SAWMILL.z, SAWMILL.h, 0xb07a35)),
  wide(out('cornet', 'Cornet Cold Storage', 'Davenport', CORNET.x, CORNET.z, CORNET.h, 0x4a86a8)),
];
// Drive-through places for corn: the elevator fills, the plant takes the dump. The lane runs along the building, z = LANE in the yard, with the spout or grate at x = 0.
// w and d: half the width and the depth of the yard. boxes: what is solid in it, like BOXES. Names here are made up.
export const LANE = 44, THRU = [
  { id: 'farm', name: 'Homestead Farm Elevator', place: 'Princeton', x: TOWN.x + 830, z: TOWN.z, h: Math.PI, color: 0x8a6a1f, thru: true, w: 60, d: 100, boxes: [[-0.6, 0.6, 38, 39.2], [-0.6, 0.6, 48.8, 50], [-49, 49, 57, 97], [-27, -20, 19, 27]] },
  { id: 'plant', name: 'Baron Ethanol', place: 'Hennepin', x: TOWN.x + 3140, z: TOWN.z + 3010, h: 0, color: 0x1f5f8a, thru: true, w: 70, d: 110, boxes: [[-9, 9, 37.6, 38.4], [-9, 9, 49.6, 50.4], [-62, 62, 59, 108], [20, 28, 19, 27]] },
  out('mud', 'Mud Creek Ethanol', 'Annawan', ANNAWAN.x + 660, ANNAWAN.z - 65, 0, 0x3f7a4a, { thru: true, w: 70, d: 110, boxes: [[-9, 9, 37.6, 38.4], [-9, 9, 49.6, 50.4], [-62, 62, 59, 108], [20, 28, 19, 27]] }),
];
export const ALL = [...SITES, ...THRU];
// Truck stops: fuel, repairs and food. Drive-through, with a lane on each side of the pumps. They have no loads, so they are not in ALL. Names are made up.
const pumps = (id, name, place, { x, z, h, color }, boxes = []) => ({ id, name, place, x, z, h, color, w: 60, d: 86, boxes: [[-5, 5, 43.2, 44.8], [-0.9, 0.9, 10.6, 12.4], [-40, 40, 63, 80], ...boxes] }); // the pumps, the tall sign and the building
export const PUMPS = [
  pumps('lug', 'Loose Lug Truck Stop', 'I-80 Exit 56', town('', '', -95, -1200, false, 0xb5432f)),
  pumps('elm', 'Elm City Fuel', 'US 6', { x: TOWN.x + 975, z: TOWN.z, h: 0, color: 0x2c7a4b }),
  pumps('rat', 'River Rat Fuel', 'Hennepin', { x: TOWN.x + 3060, z: TOWN.z + 3010, h: Math.PI, color: 0x1f5f8a }),
  pumps('moose', 'Moose Juice Fuel', 'Tamarack Loop', loop('', '', 3, 0x7a4a1f), [[-24, -18, 9.5, 13]]), // and a moose
  { ...pumps('frank', "Full Tank Frank's", 'I-80 Exit 33', out('', '', '', ANNAWAN.x, ANNAWAN.z - 149, -Math.PI / 2, 0x2f5fa0)), west: true },
  { ...pumps('wind', 'Second Wind Travel Stop', 'I-80 Exit 27', out('', '', '', ATKINSON.x, ATKINSON.z + 205, -Math.PI / 2, 0x2f8f7a)), west: true },
  { ...pumps('leaf', 'Leaf Peeper Fuel', 'I-80 Exit 19', out('', '', '', GENESEO.x + 60, GENESEO.z - 319, -2.045, 0xb0552a)), west: true },
  { ...pumps('jet', 'Jet Lag Fuel', 'I-74 Exit 5', out('', '', '', EXIT5.x, EXIT5.z + 335, -Math.PI / 2, 0x6a4fa0)), west: true },
  { ...pumps('heron', 'Blue Heron Fuel', 'Davenport', out('', '', '', HERON.x, HERON.z, HERON.h, 0x3a6f8a)), west: true },
];
export const PUMP_LANES = [36.5, 51.5];
// The headquarters: a lot of its own with four pull-through parking places, two in each lane. No loads and no pumps, so it is in neither list above. The rules for it are in hq.js, the inside in room.js.
export const BASE = { id: 'hq', name: 'Headquarters', place: 'US 34', x: TOWN.x + 308, z: TOWN.z - 701, h: Math.PI, color: 0x2f5d50, w: 58, d: 90, boxes: [[-5, 5, 42.6, 45.4], [-0.9, 0.9, 10.6, 12.4], [-34, 10, 63, 80], [9.7, 34.3, 63, 86.8], [37, 50, 64, 76]] }; // the island, the sign, the lodge, the garage and the patio
export const PARK = PUMP_LANES.flatMap(z => [-13, 13].map(x => ({ x, z }))); // the middle of each parking place
export const DOOR = { x: 28, z: 63.4 }, MARK = { x: 28, z: 55.2, w: 7, d: 14 }; // the garage door that opens, and the painted box in front of it
// Is the middle of the cab in the painted box? Pulling through with a trailer or nosing in with just the cab both work.
export function atGarage(t) { const x = t.x + Math.sin(t.h) * 2.5, z = t.z + Math.cos(t.h) * 2.5; if (!inBase(x, z)) return false; const p = toLocal(BASE, x, z); return Math.abs(p.x - MARK.x) < MARK.w / 2 + 1 && Math.abs(p.z - MARK.z) < MARK.d / 2 + 0.8; }
export const BAYS = [-18, -6, 6, 18];
// Where a trailer can be left: the four bays, then the painted spots on both sides of the building. back: where its rear end belongs.
export const SPOT = 4, PLACES = [...BAYS.map(x => ({ x, back: DOCK_Z })), { x: 36, back: 82 }, { x: -36, back: 82 }];
export const toWorld = (s, x, z) => ({ x: s.x + x * Math.cos(s.h) + z * Math.sin(s.h), z: s.z - x * Math.sin(s.h) + z * Math.cos(s.h) });
export const toLocal = (s, x, z) => { const dx = x - s.x, dz = z - s.z; return { x: dx * Math.cos(s.h) - dz * Math.sin(s.h), z: dx * Math.sin(s.h) + dz * Math.cos(s.h) }; };
// The rest area on I-80, the real one at mile 51: one for each direction, like the truck stops but with parking places instead of pumps. In none of the lists above. The road past it is the front of the lot.
const stopover = (id, place, side) => { const p = beside(REST, side * AWAY); return { id, name: 'Great Sauk Trail Rest Area', place, x: p.x, z: p.z, h: p.h + (side > 0 ? -1 : 1) * Math.PI / 2, color: 0x7a4a2f, w: 60, d: 86, boxes: [[-13, 13, 64, 76], [-36.5, -27.5, 65, 72], [27.5, 36.5, 65, 72], [-0.5, 0.5, 60, 61]] }; }; // the building, two picnic shelters and the flagpole
export const RESTS = [stopover('resteast', 'I-80 East', 1), stopover('restwest', 'I-80 West', -1),
  // The overlook across the river in Bettendorf (version 54): the same snack and nap. view: drawn in arches.js, with places to park along the river and room to turn a trailer around the snack bar
  { id: 'overlook', name: 'White Arch Overlook', place: 'Bettendorf', view: true, ...OVERLOOK, h: Math.atan2(0.056, 0.9984), color: 0x2c5a8a, boxes: [[-15, 15, 19, 31], [-58, 58, 95.2, 96.2], [-58, -57, 12, 96], [57, 58, 12, 96], [-24.5, -23.5, 25.5, 26.5], ...[[-52, 20], [52, 20], [-52, 92], [52, 92]].map(([x, z]) => [x - 0.4, x + 0.4, z - 0.4, z + 0.4])] }];
for (const s of [...ALL, ...PUMPS, BASE, ...RESTS]) { const n = nearestRoad(s.x, s.z), p = toWorld(s, 0, 30); s.e = n.e; s.off = n.off; s.ix = p.x; s.iz = p.z; }

const within = (list, x, z) => { for (const s of list) { if (Math.abs(x - s.x) > 140 || Math.abs(z - s.z) > 140) continue; const p = toLocal(s, x, z), w = s.w || 42; if (p.x > -w && p.x < w + (s.side || 0) && p.z > -2 && p.z < (s.d || 88)) return s; } return null; };
export const inYard = (x, z) => within(ALL, x, z), inStop = (x, z) => within(PUMPS, x, z); // a depot with loads, or a truck stop
export const inBase = (x, z) => within([BASE], x, z); // on the headquarters lot
export const inRest = (x, z) => within(RESTS, x, z);
export const inLot = (x, z) => inYard(x, z) || inStop(x, z) || inBase(x, z) || inRest(x, z);
// Any pavement of a depot, a corn place or a truck stop within this many meters. Odd physics stays off there.
export const nearLot = (x, z, gap = 40) => [...ALL, ...PUMPS, BASE, ...RESTS].some(s => { const p = toLocal(s, x, z); return p.x > -(s.w || 42) - gap && p.x < (s.w || 42) + (s.side || 0) + gap && p.z > -2 - gap && p.z < (s.d || 88) + gap; });
// The truck stop where this truck stands beside the pumps, on either side of them.
export function atPump(t) { const x = t.x + Math.sin(t.h) * 2.5, z = t.z + Math.cos(t.h) * 2.5, s = inStop(x, z); if (!s) return null; const p = toLocal(s, x, z); return Math.abs(p.x) < 9 && PUMP_LANES.some(l => Math.abs(p.z - l) < 5.5) ? s : null; }

let ready = false; // scenery is only worked out when a truck needs it, so the server starts fast
export const scenery = () => { if (!ready) { ready = true; Scene.build(ALL, toLocal, [...PUMPS, BASE]); } return Scene; };

/* ---------- two levels ---------- */
// I-74 runs over the streets of Moline. Whoever is there keeps the level it came in on: up 1 on the bridge, 0 below it. Called for a truck before every step, and it is saved and sent with it. A truck put down somewhere else forgets it, and then its heading decides once (bridge)
const lastAt = new WeakMap(), LEAP = 14;
export function tier(t) {
  const was = lastAt.get(t); if (was && Math.hypot(was.x - t.x, was.z - t.z) > LEAP) t.up = undefined;
  if (was) { was.x = t.x; was.z = t.z; } else lastAt.set(t, { x: t.x, z: t.z });
  if (!(t.x < -24000)) t.up = 0; else if (!stacked(t.x, t.z) || typeof t.up !== 'number') t.up = bridge(t.x, t.z, t.h) > 0.15 ? 1 : 0;
  return t.up;
}

/* ---------- truck ---------- */
export function newTruck(siteId = 'home', lane = 0) {
  const s = ALL.find(q => q.id === siteId), p = toWorld(s, s.thru ? 44 : lane, s.thru ? 22 : 38), h = wrap(s.h + Math.PI);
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
// t.van: a parcel van, always solo. It is as big as a cab alone, and nothing hitches to it.
// t.solo: the cab alone. bare: a parked trailer with no cab. Neither: the two together, as in every old save.
const cabPoints = t => t.bare ? [] : [cabAt(t, 6.2, 1.2), cabAt(t, 6.2, -1.2), cabAt(t, 2.5, 1.2), cabAt(t, 2.5, -1.2), ...(t.solo ? [cabAt(t, -1.3, 0.5), cabAt(t, -1.3, -0.5)] : [])];
const trailerPoints = t => t.solo ? [] : [
  trailerAt(t, 1, 1.25), trailerAt(t, 1, -1.25), trailerAt(t, -4, 1.25), trailerAt(t, -4, -1.25),
  trailerAt(t, -8, 1.25), trailerAt(t, -8, -1.25), trailerAt(t, -TRAILER_REAR, 1.25), trailerAt(t, -TRAILER_REAR, -1.25), trailerAt(t, -TRAILER_REAR, 0), ...(t.bare ? [trailerAt(t, -5.5)] : []), // the middle, for two in exactly the same place
];
const aloft = (t, h) => t.x < -24000 && typeof t.up === 'number' ? t.up === 1 : bridge(t.x, t.z, h) > 1; // over Moline a truck that has just left the bridge still has its trailer on it
export function hits(t) {
  scenery();
  for (const [pts, up] of [[cabPoints(t), aloft(t, t.h)], [trailerPoints(t), aloft(t, t.th)]]) for (const p of pts) {
    if (p.x < EDGE - 40 ? past(p.x, p.z, up) : p.x > 770 || p.z < -1880 || p.z > (p.x > -300 ? 3190 : 2930)) return 'edge';
    const s = inLot(p.x, p.z);
    if (s) { const q = toLocal(s, p.x, p.z); for (const b of s.boxes || BOXES) if (q.x > b[0] && q.x < b[1] && q.z > b[2] && q.z < b[3]) return 'building'; }
    const hit = Scene.solidAt(p.x, p.z, up); if (hit) return hit;
    if (Scene.treeAt(p.x, p.z)) return 'tree';
  }
  return null;
}

// Is a truck or parked trailer inside a house or a tree? Only happens when an update has changed the map around it.
export const trapped = t => !inLot(t.x, t.z) && ['building', 'tree'].includes(hits(t));

const points = t => [...cabPoints(t), ...trailerPoints(t)];
// Do two trucks overlap? Used so teammates can bump each other.
const inside = (t, p) => {
  const dx = p.x - t.x, dz = p.z - t.z;
  const part = (h, a, b) => { const f = dx * Math.sin(h) + dz * Math.cos(h), s = dx * Math.cos(h) - dz * Math.sin(h); return Math.abs(s) < 1.2 && f > a && f < b; };
  return (!t.bare && part(t.h, t.solo ? -1.3 : 1.5, 6.2)) || (!t.solo && part(t.th, -TRAILER_REAR, 1));
};
export const overlap = (a, b) => Math.abs(bridge(a.x, a.z, a.h, a.up) - bridge(b.x, b.z, b.h, b.up)) < 3 && Math.hypot(a.x - b.x, a.z - b.z) < 30 && (points(a).some(p => inside(b, p)) || points(b).some(p => inside(a, p)));

// Is this truck on top of a small thing, like a lamppost or a mailbox?
export const runsOver = (t, p) => inside(t, p);
// Does this truck touch a car? c: { x, z, h }, the middle of the car.
export function strikes(t, c) {
  const dx = t.x - c.x, dz = t.z - c.z; if (dx * dx + dz * dz > 400 || Math.abs(bridge(t.x, t.z, t.h, t.up) - bridge(c.x, c.z, c.h)) > 3) return false;
  const s = Math.sin(c.h), k = Math.cos(c.h), at = (f, w) => ({ x: c.x + s * f + k * w, z: c.z + k * f - s * w });
  for (const f of [-2.2, 0, 2.2]) for (const w of [-0.9, 0.9]) if (inside(t, at(f, w))) return true;
  return points(t).some(p => { const x = p.x - c.x, z = p.z - c.z; return Math.abs(x * s + z * k) < 2.2 && Math.abs(x * k - z * s) < 0.9; });
}

/* ---------- parked trailers ---------- */
// A parked trailer is { id, x, z, h, job }: x and z are its hitch pin, h the way its nose points. job is the load on it, or null when it is empty.
export const asParked = r => ({ x: r.x, z: r.z, h: r.h, th: r.h, bare: true, ...(typeof r.up === 'number' ? { up: r.up } : {}) });
// Where the cab's hitch plate is, seen from a parked trailer. gap: how far in front of the pin.
export function hitchState(t, r) {
  const dx = t.x - r.x, dz = t.z - r.z, gap = dx * Math.sin(r.h) + dz * Math.cos(r.h), side = dx * Math.cos(r.h) - dz * Math.sin(r.h), angle = wrap(t.h - r.h) * 180 / Math.PI;
  const lined = Math.abs(side) < 0.7 && Math.abs(angle) < 35 && gap > -0.8 && Math.abs(bridge(t.x, t.z, t.h, t.up) - bridge(r.x, r.z, r.h, r.up)) < 2;
  return { side, gap, angle, lined, ok: lined && gap < 0.7 };
}
// The parked trailer a cab on its own is closest to backing up to.
export function nearHitch(t, parked, far = 35) {
  let best = null, d = far; if (t.solo && !t.van) for (const r of parked) { if (r.prop) continue; const q = Math.hypot(t.x - r.x, t.z - r.z); if (q < d && Math.abs(bridge(t.x, t.z, t.h, t.up) - bridge(r.x, r.z, r.h, r.up)) < 3) { d = q; best = r; } }
  return best;
}
const middle = t => t.solo ? cabAt(t, 2, 0) : trailerAt(t, -5.5);
const touches = (t, old, parked, skip) => parked.some(r => {
  if (r === skip || Math.hypot(t.x - r.x, t.z - r.z) > 32) return false;
  const p = asParked(r); if (!overlap(t, p)) return false; if (!overlap(old, p)) return true;
  const m = trailerAt(p, -5.5), a = middle(t), b = middle(old); return Math.hypot(a.x - m.x, a.z - m.z) < Math.hypot(b.x - m.x, b.z - m.z); // already touching: only moving away is allowed
});
// A free place in a depot's yard to park a trailer, nose toward the road, beside the docks.
const SPOTS = [26.5, -26.5, 31, -31];
export function parkSpot(s, parked, trucks = []) {
  const all = (s.thru ? [-9, 9] : SPOTS).map(x => ({ ...toWorld(s, x, s.thru ? 17 : 46), h: wrap(s.h + Math.PI) })).filter(q => !parked.some(r => overlap(asParked(q), asParked(r))));
  return all.find(q => !trucks.some(t => Math.hypot(t.x - q.x, t.z - q.z) < 11 || overlap(asParked(q), t))) || null;
}
export const nearestSite = (x, z) => ALL.reduce((a, s) => Math.hypot(s.ix - x, s.iz - z) < Math.hypot(a.ix - x, a.iz - z) ? s : a);
// A parked trailer as a place the directions can lead to.
export function placeOf(r) { const n = nearestRoad(r.x, r.z, null, 0, r.up); return { id: `trailer ${r.id} ${Math.round(r.x)} ${Math.round(r.z)}`, e: n.e, off: n.off, ix: r.x, iz: r.z }; }

// Turns the thumb position (-1 left, 1 right) into a front wheel angle.
export function wheelAngle(t, thumb, easy, hook = null) {
  const s = Math.sign(thumb) * Math.abs(thumb) ** 1.35;
  if (t.solo) {
    if (t.gear < 0 && easy && hook && Math.abs(thumb) < 0.12) { // Easy backing: with the thumb off the wheel, the cab lines itself up with the trailer behind it
      const q = hitchState(t, hook);
      if (q.gap > 0.1 && q.gap < 18 && Math.abs(q.side) < 4 && Math.abs(q.angle) < 50) {
        const far = q.gap - 3.5, dx = hook.x + Math.sin(hook.h) * far - t.x, dz = hook.z + Math.cos(hook.h) * far - t.z, off = dx * Math.cos(t.h) - dz * Math.sin(t.h);
        return clamp(Math.atan(WHEELBASE * 2 * off / (dx * dx + dz * dz)), -0.66, 0.66);
      }
    }
    return -s * Math.min(0.66, Math.atan(WHEELBASE * 7 * (t.bite || 1) / Math.max(1, t.v * t.v)));
  }
  if (t.gear < 0 && easy) {
    // Easy backing: the thumb aims the back of the trailer and the cab steers itself to get it there.
    const bend = wrap(t.h - t.th), want = -s * 0.62;
    const tan = WHEELBASE * (0.55 * (bend - want) + Math.sin(bend) / TRAILER);
    return clamp(Math.atan(tan), -0.72, 0.72);
  }
  const grip = Math.atan(WHEELBASE * 5 * (t.bite || 1) / Math.max(1, t.v * t.v)); // bite: what rain and snow leave of the grip, see weather.js
  return -s * Math.min(0.66, grip);
}

// Moves the truck by dt seconds. Returns { hit, speed, jack } when something happened.
// How hard full gas pushes right now, and what slows a rolling truck.
const heft = t => t.solo ? 1 : (1 - 0.25 * t.load) * (1 - 0.35 * Math.max(0, t.load - 1)); // only the extra heavy loads are over 1
const pull = (t, speed) => (t.gear < 0 ? 1.3 : t.solo ? Math.min(4.6, 128 / Math.max(speed, 1)) : Math.min(2.9, 42 / Math.max(speed, 1))) * heft(t) * (t.gear < 0 ? 1 : (t.perk || 1) * (t.zip || 1) * Gears.bite(t, speed)); // bite: the gear picked by hand, see gears.js. perk: a fed or rested driver, see costs.js. zip: the truck type, see trucks.js
const rolling = speed => 0.35 + 0.0009 * speed * speed;
// The gas cruise control needs to hold a speed. Zero when the truck is over it, so it coasts back down.
export const cruiseGas = (t, set) => { const v = Math.abs(t.v); return v > set + 0.01 ? 0 : clamp(rolling(v) / pull(t, v) + (set - v) * 1.2, 0, 1); };
const ROCKET = 44, CAB_ROCKET = 54; // about 100 and 120 mph, only while boosting
export const topSpeed = t => t.solo ? CAB_TOP + (t.fast || 0) : 29;

export function step(t, input, dt, easy, mates = [], parked = []) {
  tier(t); const solo = !!t.solo, hook = solo && t.gear < 0 ? nearHitch(t, parked) : null;
  const target = wheelAngle(t, input.steer, easy, hook), rate = ((t.gear < 0 && easy) || solo ? 1.6 : 1.3) * dt;
  t.steer += clamp(target - t.steer, -rate, rate);

  const yard = inLot(t.x, t.z), paved = yard || nearestRoad(t.x, t.z, t.h, 0, t.up).over < 1.8;
  const extra = solo ? 0 : Math.max(0, t.load - 1),
    speed = Math.abs(t.v), dir = Math.sign(t.v) || t.gear, perk = t.perk || 1;
  let a = 0;
  const wrongWay = t.v * t.gear < -0.05;
  if (input.gas > 0 && !wrongWay) {
    const top = t.gear < 0 ? 3.4 : t.limp ? LIMP : !paved ? 9 : topSpeed(t), geared = Math.min(top, Gears.topOf(t));
    if (speed < geared) a += t.gear * input.gas * pull(t, speed);
  }
  let drag = rolling(speed); t.gap = Math.max(0, (t.gap || 0) - dt);
  if (input.brake > 0 || (wrongWay && input.gas > 0)) drag += (solo ? 8.5 : 6.5 * (1 - 0.6 * extra)) * perk * (t.moon ? 0.65 : 1) * (t.hold || 1) * Math.max(input.brake, wrongWay ? input.gas : 0);
  if (!paved && speed > 8) drag += 5;
  if (t.gear < 0 && !input.gas) drag += 1.6;
  let v = t.v + a * dt;
  const slow = drag * dt;
  if (!(input.gas > 0 && !wrongWay && !input.brake)) v = Math.abs(v) <= slow ? 0 : v - Math.sign(v) * slow;
  else v -= dir * Math.min(slow, Math.abs(a) * dt * 0.98 + (speed > 8 && !paved ? slow : 0));

  { const most = Gears.topOf(t); if (!t.boost && v > most) v = Math.max(most, v - 2 * dt); } // too fast for this gear, after the rocket: the engine holds it back
  if (t.boost && t.gear > 0 && !input.brake && v > -0.05 && v < (solo ? CAB_ROCKET : ROCKET)) v += 8 * dt; // the rocket unlock, see unlocks.js

  const old = { x: t.x, z: t.z, h: t.h, th: t.th };
  const bend = wrap(t.h - t.th);
  t.v = v;
  t.x += Math.sin(t.h) * v * dt; t.z += Math.cos(t.h) * v * dt;
  t.h = wrap(t.h + v / WHEELBASE * Math.tan(t.steer) * dt);
  t.th = solo ? t.h : wrap(t.th + v / TRAILER * Math.sin(bend) * dt);
  const next = wrap(t.h - t.th);
  if (Math.abs(next) > JACKKNIFE && Math.abs(next) > Math.abs(bend)) { Object.assign(t, old); t.v = 0; return { jack: true }; }
  if (v) {
    const at = hook && hitchState(t, hook);
    if (at?.lined && at.gap <= 0) { Object.assign(t, old); t.v = 0; return { latch: true }; } // the plate has reached the pin
    let hit = hits(t) || (touches(t, old, parked, at?.lined ? hook : solo && !t.van && parked.find(r => !r.prop && hitchState(t, r).lined)) ? 'trailer' : null);
    if (!hit) for (const m of mates) if (overlap(t, m) && !overlap(old, m)) hit = 'truck';
    if (hit) { Object.assign(t, old); t.v = 0; return { hit, speed: Math.abs(v) }; }
  }
  return null;
}

/* ---------- docking ---------- */
export function dockState(t, s, bay) {
  const p = trailerAt(t, -TRAILER_REAR), q = toLocal(s, p.x, p.z), { x, back } = PLACES[bay], park = bay >= SPOT;
  const side = q.x - x, gap = back - q.z, angle = wrap(t.th - s.h - Math.PI) * 180 / Math.PI;
  return { side, gap, angle, ok: Math.abs(side) < (park ? 0.9 : 1.1) && Math.abs(angle) < 7 && gap < 1.1 && gap > (park ? -1.1 : -0.2) };
}
// Under the spout or over the grate. go: meters still to roll forward, side: off the middle of the lane.
export function chute(t, s) {
  const c = trailerAt(t, -5.5), p = toLocal(s, c.x, c.z), h = wrap(t.th - s.h), side = p.z - LANE, go = -p.x * (Math.sin(h) < 0 ? -1 : 1), lined = Math.abs(side) < 1.8 && Math.abs(Math.cos(h)) < 0.22;
  return { go, side, lined, ok: lined && Math.abs(go) < 2.6 };
}
// The painted spot for a car haul: pull forward along the building, from either side, with room behind for the ramps and the cars. z: how deep in the yard. x: the middle of the trailer, past the middle of the yard.
// d: 1 or -1, the way the truck points along the yard. go: meters still to roll forward, side: off the middle of the spot, angle: degrees off.
export const CARS = { z: 24, x: 8 }, carAt = (s, d) => s.car ? s.car : { x: d * CARS.x, z: CARS.z }; // carAt: the middle of the trailer in the yard. The newer depots have the spot in a part of the yard of its own, in the same place both ways
export const carWay = (t, s) => { const k = Math.sin(wrap(t.th - s.h)); return Math.abs(k) > 0.6 ? Math.sign(k) : toLocal(s, t.x, t.z).x > (s.car?.x || 0) ? -1 : 1; };
export function carSpot(t, s) {
  const d = carWay(t, s), c = trailerAt(t, -5.5), p = toLocal(s, c.x, c.z), q = carAt(s, d), side = p.z - q.z, go = (q.x - p.x) * d, angle = wrap(t.th - s.h - d * Math.PI / 2) * 180 / Math.PI, lined = Math.abs(side) < 2 && Math.abs(angle) < 15; // forgiving, because a trailer is seldom straight after the turn in
  return { d, go, side, angle, lined, ok: lined && Math.abs(go) < 2.4 };
}
// The trailers standing close to the bay of a squeeze delivery. They are there on every phone while somebody hauls that load.
export function props(job) {
  if (job?.hard !== 'squeeze') return []; const s = SITES.find(q => q.id === job.to);
  return [-1, 1].map(k => ({ id: `prop ${job.id} ${k}`, prop: true, ...toWorld(s, BAYS[job.bay] + k * 3.9, 49.6), h: wrap(s.h + Math.PI), job: null, legs: {} }));
}
// The yellow box for a blind side delivery. The cab stops in it pointing along the building, with the dock on its right.
export const BOX = { x: 24, z: 20, turn: Math.PI / 2 };
export const boxAt = job => { const s = SITES.find(q => q.id === job.to); return { ...toWorld(s, BAYS[job.bay] + BOX.x, BOX.z), h: wrap(s.h + BOX.turn) }; };
export function inBox(t, job) { const b = boxAt(job), dx = t.x - b.x, dz = t.z - b.z, f = dx * Math.sin(b.h) + dz * Math.cos(b.h), c = dx * Math.cos(b.h) - dz * Math.sin(b.h); return Math.abs(f) < 4 && Math.abs(c) < 3 && Math.abs(wrap(t.h - b.h)) < 0.6 && Math.abs(wrap(t.th - b.h)) < 0.6; }
// Swinging around to the easy side gives up the setup.
export const leftSide = (t, job) => { const s = SITES.find(q => q.id === job.to); return inYard(t.x, t.z) !== s || toLocal(s, t.x, t.z).x < BAYS[job.bay] - 7; };
export function gradeDock(d) {
  const side = Math.abs(d.side), a = Math.abs(d.angle);
  if (side < 0.3 && a < 2) return { name: 'Perfect dock', bonus: 250 };
  if (side < 0.65 && a < 4) return { name: 'Clean dock', bonus: 120 };
  return { name: 'Docked', bonus: 0 };
}

export const route = (t, s) => findRoute(t, s);
export { path } from './roads.js';
// A spot picked on the map: a depot, or a point on the closest road, kept clear of dead ends. null: only a low bridge is there.
export function spotAt(x, z) {
  const s = inLot(x, z); if (s) return { x: Math.round(s.ix), z: Math.round(s.iz) };
  const { e, off } = nearestRoad(x, z); if (e.bridge) return null;
  const end = n => n.edges.length < 2 ? Math.min(25, e.len / 2) : 0, at = clamp(off, end(e.a), e.len - end(e.b)), p = e.pts.reduce((a, q) => Math.abs(q.s - at) < Math.abs(a.s - at) ? q : a);
  return { x: Math.round(p.x), z: Math.round(p.z) };
}
// The same spot as a place to route to, with a name. Phones share only x and z.
export function spotPlace(p) { const s = inLot(p.x, p.z); if (s) return s; const n = nearestRoad(p.x, p.z); return { id: `spot ${p.x} ${p.z}`, name: n.e.label, e: n.e, off: n.off, ix: p.x, iz: p.z }; }
export const reached = (t, p) => { const s = inLot(p.x, p.z); return s ? inLot(t.x, t.z) === s : Math.hypot(t.x - p.x, t.z - p.z) < 30; };
export const roadBetween = (a, b) => distance(a, b);
// A clear spot on the nearest road, facing the right way.
export function towSpot(t, goal, parked = []) {
  const n = nearestRoad(t.x, t.z, null, 0, t.up), fits = (e, off, dir) => { let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < off) i++; const a = e.pts[i - 1], b = e.pts[i], h = Math.atan2((b.x - a.x) * dir, (b.z - a.z) * dir), o = e.kind === 'interstate' ? medianAt(a.x, a.z) + e.half / 2 : e.half / 2; /* not on the grass in the middle, or in the hole between two decks */ const c = { x: a.x - Math.cos(h) * o, z: a.z + Math.sin(h) * o, h, th: h, v: 0, steer: 0, gear: 1, solo: !!t.solo, up: e.kind === 'interstate' || e.high ? 1 : 0 }; return hits(c) || parked.some(r => overlap(c, asParked(r))) ? null : c; };
  const dir = goal ? route({ ...t, v: 0 }, goal).dir : 1, tries = [];
  for (let k = 0; k < 40; k++) for (const g of [1, -1]) tries.push([n.e, n.off + g * k * 6, dir]);
  for (const e of [...EDGES].filter(e => e !== n.e && !e.bridge).sort((a, b) => Math.hypot(a.pts[0].x - t.x, a.pts[0].z - t.z) - Math.hypot(b.pts[0].x - t.x, b.pts[0].z - t.z)).slice(0, 12)) for (let k = 14; k < e.len - 14; k += 9) tries.push([e, k, 1]);
  for (const [e, off, d] of tries) { if (off < 8 || off > e.len - 8 || e.bridge) continue; const c = fits(e, off, d); if (c) return c; }
  return newTruck(goal?.id || 'home');
}
