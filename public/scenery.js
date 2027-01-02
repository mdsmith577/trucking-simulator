// Everything beside the road: houses, shops, landmarks and trees. The same on every phone.
import { BRIDGES, TOWN, EDGES, NODES, OVERPASS, PIERS, medianAt, nearestRoad } from './roads.js';
import { GENESEO as G19 } from './west.js';
import { BIG_BUREAU, WEST_BUREAU, COAL, GENESEO_CREEK, MARKS, ROWS, TRACK, WEST27, WEST6, townAt } from './towns.js';
import { TRACK_M, homely } from './moline.js';
import { CITIES, all } from './cities.js';
import * as Plains from './plains.js';
import { EDGE, level, offset, wilds } from './land.js';
import { LIME, MILLS } from './north.js';
import { gap } from './citykit.js';
import { BASINS, HOMES, POOLS, RIDGE_AREA, TURN, WOODS } from './ridge.js';
const BARE = new Set(CITIES.filter(c => c.streetHomes === false).map(c => c.name)); // cities without homes along their streets
const T = (x, z) => ({ x: TOWN.x + x, z: TOWN.z + z });
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pick = a => a[Math.floor(rnd() * a.length)];

export const RAIL = [[-1290, -1190], [-354, -826], [-190, -778], [0, -778], [185, -850], [1120, -1360]].map(p => T(...p));
Plains.track(RAIL);
export const CREEK = [[-560, -1840], [-545, -1760], [-640, -1500], [-760, -1250], [-700, -900], [-760, -500], [-690, -200], [-715, 140], [-640, 420], [-560, 760]].map(p => T(...p));
export const lineGap = (L, x, z) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a.x - dx * t, z - a.z - dz * t)); } return d; };

// Landmarks: h is the way the front faces (0 south, PI north, PI/2 east, -PI/2 west)
const E = Math.PI / 2, W = -Math.PI / 2, N = Math.PI, SO = 0;
export const PLACES = {
  courthouse: { ...T(-31, 210), h: E, w: 30, d: 26 }, monument: { ...T(31, 210), h: W, w: 7, d: 7 },
  theater: { ...T(24, 57), h: W, w: 16, d: 20 }, station: { ...T(-78, -756), h: N, w: 32, d: 10 },
  school: { ...T(262, -148), h: W, w: 62, d: 34 }, track: { ...T(345, -146), h: 0, w: 66, d: 76 },
  lovejoy: { ...T(700, -34), h: SO, w: 13, d: 9 }, library: { ...T(520, 40), h: N, w: 40, d: 24 },
  bridge: { x: TOWN.x - 548, z: 0, h: SO, w: 34, d: 8 }, elevator: { ...T(-122, -868), h: E, w: 16, d: 44 },
  tower: { ...T(150, -1010), h: 0, w: 6, d: 6 }, park: { ...T(300, 500), h: 0, w: 170, d: 120 },
};
{ const b = EDGES.find(e => e.bridge), p = b.pts.reduce((a, q) => Math.abs(q.x - PLACES.bridge.x) < Math.abs(a.x - PLACES.bridge.x) ? q : a); PLACES.bridge.z = p.z; }

/* ---------- solid things, kept in a grid ---------- */
const CELL = 40, solid = new Map(), key = (x, z) => Math.floor(x / CELL) * 100003 + Math.floor(z / CELL);
function block(x, z, h, w, d, tag = 'building', low = null) {
  const b = { x, z, s: Math.sin(h), c: Math.cos(h), w: w / 2, d: d / 2, tag, low }, r = Math.hypot(w, d) / 2, seen = new Set();
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = i * 100003 + j; if (!seen.has(k)) { seen.add(k); (solid.get(k) || solid.set(k, []).get(k)).push(b); } }
}
// What is solid at this spot? `up` is true when the point belongs to a truck on the overpass.
export function solidAt(x, z, up) {
  if (wilds(x, z)) { const hit = Plains.solid(x, z, up); if (hit === 'bank') return 'rail'; if (hit && hit !== 'tree' && !(up && hit === 'rail')) return hit; }
  const list = solid.get(key(x, z)); if (!list) return null;
  for (const b of list) { if (b.low !== null && b.low === up) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.w && Math.abs(dx * b.s + dz * b.c) < b.d) return b.tag; }
  return null;
}

// The part of Timber Ridge that follows the real neighborhood, see ridge.js.
export const inRidge = (x, z) => { x -= TOWN.x; z -= TOWN.z; let hit = false; for (let i = 0, j = RIDGE_AREA.length - 1; i < RIDGE_AREA.length; j = i++) { const [a, b] = RIDGE_AREA[i], [c, d] = RIDGE_AREA[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) hit = !hit; } return hit; };
// Where a box of a home really is.
export const boxOf = ([x, z, h], [u, v, w, d]) => ({ ...T(x + u * Math.cos(h) + v * Math.sin(h), z - u * Math.sin(h) + v * Math.cos(h)), h, w, d });

/* ---------- buildings and trees ---------- */
const RIDGE = { x: 2060, z: 2430 }; // middle of Timber Ridge
export const BULBS = NODES.filter(n => n.edges.length === 1 && n.edges[0].kind === 'local'); // cul-de-sacs, wide enough to turn a truck
export const HOUSES = [], SHOPS = [], TREES = [], FARMS = [], STOPS = [];
const zones = []; // [x, z, half width, half depth] kept clear
export function build(SITES, toLocal, PUMPS = []) {
  if (HOUSES.length) return;
  const zone = (x, z, w, d) => { const p = T(x, z); zones.push([p.x, p.z, w, d]); };
  zone(0, 90, 50, 82); zone(0, -632, 50, 68); zone(0, 210, 84, 48); zone(308, -148, 92, 46); zone(300, 500, 92, 72); zone(-80, -756, 62, 22); zone(700, -40, 24, 24); zone(520, 44, 30, 24); zone(-122, -868, 26, 36);
  const free = (x, z, r, road = r) => !BULBS.some(b => Math.hypot(b.x - x, b.z - z) < 21 + r) && !zones.some(q => Math.abs(x - q[0]) < q[2] + r && Math.abs(z - q[1]) < q[3] + r) && nearestRoad(x, z).over > road && !SITES.some(s => { const p = toLocal(s, x, z); return Math.abs(p.x) < (s.w || 42) + 6 + r && p.z > -24 - r && p.z < (s.d || 88) + 6 + r; }) && lineGap(RAIL, x, z) > 12 + r && lineGap(CREEK, x, z) > 14 + r;
  const tree = (x, z, size, kind) => TREES.push({ x, z, size, kind, tint: rnd() });

  // homes and street trees along the town streets
  const paint = [0xf3efe4, 0xe6ddc8, 0xcfd9dc, 0xb9c7ad, 0xe3cfa6, 0xd8b9a0, 0xa8b7c4, 0xf7f5ef, 0xb0614e], roof = [0x54504c, 0x6b5a4c, 0x474f57, 0x7a4a3c];
  for (const e of EDGES) {
    if (e.ridge) { seed = 1665191064; continue; } // the real Timber Ridge is built below. The number is where the chain stood after the old one, so the rest of Princeton stays exactly as it was.
    if (!['street', 'main', 'highway', 'local'].includes(e.kind) || e.len < 40) continue;
    const mid = e.pts[e.pts.length >> 1], inTown = Math.abs(mid.x - TOWN.x - 150) < 480 && mid.z - TOWN.z > -690 && mid.z - TOWN.z < 470 || e.kind === 'local', woods = mid.z - TOWN.z > 1500; if (!inTown) continue;
    const at = s => { let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < s) i++; const a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b.x - a.x, b.z - a.z), k = (s - a.s) / l; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }; };
    const bend = s => { const a = at(Math.max(0, s - 15)), b = at(Math.min(e.len, s + 15)); return a.dx * b.dx + a.dz * b.dz < 0.93; }; // leave room for the trailer on tight curves
    for (const side of [1, -1]) {
      for (let s = 24 + rnd() * 6; s < e.len - 22; s += (woods ? 33 : 25) + rnd() * 9) {
        const p = at(s), back = e.half + 13 + rnd() * 3, x = p.x + p.dz * side * back, z = p.z - p.dx * side * back, big = e.name === 'Main St';
        if (!free(x, z, 8, 7) || HOUSES.some(q => Math.abs(q.x - x) < 17 && Math.abs(q.z - z) < 17)) continue;
        const w = (big || woods ? 12 : 9) + rnd() * 3, d = 8 + rnd() * 2, h = Math.atan2(p.x - x, p.z - z), ht = big || rnd() < 0.45 ? 6 : 3.4;
        HOUSES.push({ x, z, h, w, d, ht, c: pick(paint), roof: pick(roof), turn: rnd() < 0.5 }); block(x, z, h, w, d);
      }
      for (let s = 27; s < e.len - 26; s += 21 + rnd() * 6) { if (bend(s)) continue; const p = at(s), o = e.half + 3.6, x = p.x + p.dz * side * o, z = p.z - p.dx * side * o; if (free(x, z, 1, 3) && rnd() < 0.8) tree(x, z, 0.8 + rnd() * 0.5, 'elm'); }
    }
  }
  // Timber Ridge: homes, pools and trees where they really are, then woods by chance around them
  for (const q of HOMES) for (const b of q[7]) { const p = boxOf(q, b); block(p.x, p.z, p.h, p.w, p.d); }
  for (const [x, z, r] of POOLS) { const p = T(x, z); block(p.x, p.z, 0, r * 1.7, r * 1.7); }
  for (const [x, z, w, d] of BASINS) { const p = T(x, z); block(p.x, p.z, TURN, w, d); }
  for (let i = 0; i < WOODS.length; i += 2) { const p = T(WOODS[i], WOODS[i + 1]), k = (WOODS[i] * 73 + WOODS[i + 1] * 151) % 97 / 97; TREES.push({ ...p, size: 0.85 + k * 0.65, kind: (WOODS[i] * 31 + WOODS[i + 1] * 17) % 10 < 3 ? 'pine' : 'elm', tint: k }); }
  for (let i = 0, n = 0; n < 880 && i < 5000; i++) { const p = T(RIDGE.x - 470 + rnd() * 940, RIDGE.z - 430 + rnd() * 900); if (!inRidge(p.x, p.z) && free(p.x, p.z, 2, 5) && !solidNear(p.x, p.z)) { n++; tree(p.x, p.z, 0.9 + rnd() * 0.8, rnd() < 0.3 ? 'pine' : 'elm'); } }
  seed = 1172748996; // as above
  // back yards
  for (let i = 0; i < 700; i++) { const p = T(-330 + rnd() * 960, -690 + rnd() * 1140); if (free(p.x, p.z, 2, 9) && !solidNear(p.x, p.z)) tree(p.x, p.z, 0.7 + rnd() * 0.6, rnd() < 0.2 ? 'pine' : 'elm'); }

  // the two downtowns on Main Street
  const brick = [0x9c4a38, 0xb06a4a, 0x7f3b30, 0xc79a6b, 0xa85a45, 0xd6c3a1, 0x8c5a4a], awn = [0x2f5d50, 0x9b2f2a, 0x2c4a6e, 0xc48a2a, 0x54504c];
  for (const [z0, z1] of [[16, 164], [-690, -566]]) for (const side of [1, -1]) for (let z = z0; z < z1 - 8;) {
    const w = Math.min(10 + rnd() * 7, z1 - z), mid = z + w / 2; z += w + 0.4;
    if (z0 > 0 && Math.abs(mid - 80) < 18 + w / 2 || side > 0 && z0 > 0 && Math.abs(mid - PLACES.theater.z + TOWN.z) < 9 + w / 2) continue;
    const p = T(side * 24, mid), h = side > 0 ? W : E; if (nearestRoad(p.x, p.z).over < 9) continue;
    SHOPS.push({ ...p, h, w, d: 20, ht: rnd() < 0.7 ? 8.4 + rnd() * 2 : 5.2, c: pick(brick), aw: pick(awn) }); block(p.x, p.z, h, w, 20);
  }
  for (const k of ['courthouse', 'monument', 'theater', 'station', 'school', 'lovejoy', 'library', 'elevator', 'tower']) { const q = PLACES[k]; block(q.x, q.z, q.h, q.w, q.d); }
  for (const [x, z] of [[14, 192], [14, 228], [48, 192], [48, 228], [-13, 190], [-13, 230]]) { const p = T(x, z); tree(p.x, p.z, 0.75, 'elm'); }
  for (let i = 0; i < 26; i++) { const p = T(220 + rnd() * 165, 436 + rnd() * 120); if (nearestRoad(p.x, p.z).over > 6 && Math.abs(p.x - TOWN.x - 300) > 40) tree(p.x, p.z, 0.9 + rnd() * 0.5, 'elm'); }

  // creek woods
  for (let i = 1; i < CREEK.length; i++) for (let k = 0; k < 46; k++) { const a = CREEK[i - 1], b = CREEK[i], t = rnd(), side = rnd() < 0.5 ? -1 : 1, l = Math.hypot(b.x - a.x, b.z - a.z), o = side * (13 + rnd() * 34), x = a.x + (b.x - a.x) * t + (b.z - a.z) / l * o, z = a.z + (b.z - a.z) * t - (b.x - a.x) / l * o; if (nearestRoad(x, z).over > 9 && lineGap(CREEK, x, z) > 10 && lineGap(RAIL, x, z) > 8) tree(x, z, 0.8 + rnd() * 0.7, rnd() < 0.25 ? 'pine' : 'elm'); }
  for (let i = 0; i < 90; i++) { const p = i < 60 ? T(1120 + (rnd() - 0.5) * 90, -1330 + (rnd() - 0.5) * 80) : T(-1270 + rnd() * 60, -1190 + (rnd() - 0.5) * 60); if (nearestRoad(p.x, p.z).over > 9 && lineGap(RAIL, p.x, p.z) > (i < 60 && p.x > TOWN.x + 1105 ? 0 : 5)) tree(p.x, p.z, 1 + rnd() * 0.5, 'elm'); }

  // farmsteads between the towns
  for (const [x, z, h] of [[1010, -70, 0], [1250, 75, N], [1640, -80, 0], [1960, 85, N], [560, -1400, 0], [1240, -1290, 0], [1560, -880, 0.6], [-420, -1330, 0], [900, 290, N], [1180, 900, W], [860, 1080, E], [1090, 1700, E], [1560, 1640, W], [-560, -700, 1.2], [1330, -560, 0.3]]) {
    const p = T(x, z); if (nearestRoad(p.x, p.z).over < 24) continue;
    FARMS.push({ ...p, h }); const at = (a, b) => ({ x: p.x + a * Math.cos(h) + b * Math.sin(h), z: p.z - a * Math.sin(h) + b * Math.cos(h) });
    let q = at(0, 0); block(q.x, q.z, h, 11, 15); q = at(11, -4); block(q.x, q.z, h, 5, 5); q = at(-17, 6); block(q.x, q.z, h, 10, 9);
    for (let i = 0; i < 9; i++) { const g = at(-34 + rnd() * 62, -18 - rnd() * 12); if (nearestRoad(g.x, g.z).over > 6) tree(g.x, g.z, 0.9 + rnd() * 0.4, rnd() < 0.5 ? 'pine' : 'elm'); }
  }
  // the pine country around the first loop, thinning out toward the prairie
  for (let i = 0, n = 0; n < 640 && i < 6000; i++) { const x = -680 + rnd() * 1420, z = -560 + rnd() * 1160, near = nearestRoad(x, z).over; if (near < 10.5 || (near > 54 && rnd() < 0.45) || (x < -430 && rnd() < 0.6) || SITES.some(s => { const p = toLocal(s, x, z); return Math.abs(p.x) < 50 && p.z > -26 && p.z < 98; })) continue; n++; tree(x, z, 0.75 + rnd() * 0.8, 'pine'); }

  // overpass sides, road ends and the covered bridge height bar. The first numbers are where the bridge itself ends and the bank begins
  for (const O of BRIDGES) { const B = O.bank; const h = Math.atan2(O.ux, O.uz), len = O.end - B - 14, mid = B + len / 2, at = (s, o) => [O.x + O.ux * s + O.uz * o, O.z + O.uz * s - O.ux * o];
  for (const k of [1, -1]) { for (const o of [8.6, -8.6]) block(...at(k * mid, o), h, 1.2, len, 'rail'); for (const o of [8.3, -8.3]) block(...at(0, o), h, 0.7, B * 2 + 2, 'rail', false); block(...at(k * (B + 1), 0), h, 16, 1.6, 'rail', true); } if (B > 14) block(O.x, O.z, h, 16, 1.6, 'rail', true); /* the pillars in the grass */ }
  for (let i = 0; i < MILLS.length; i += 2) block(MILLS[i], MILLS[i + 1], 0, 5, 5); // the windmills beside IL 26
  for (const p of PIERS) block(p.x, p.z, p.h, 1.8, 1.8, 'rail', true); // under the bridge of I-80
  for (const n of NODES) if (n.edges.length === 1) { const e = n.edges[0], q = e.a === n ? e.pts[2] : e.pts.at(-3), f = Math.atan2(n.x - q.x, n.z - q.z); if (e.bridge || e.kind === 'local') continue; const s = { x: n.x - Math.sin(f) * 4, z: n.z - Math.cos(f) * 4, h: f, half: e.half + (e.kind === 'interstate' ? medianAt(n.x, n.z) : 0), name: e.label }; STOPS.push(s); block(s.x, s.z, f, s.half * 2 + 3, 1.4, 'closed'); }
  const b = EDGES.find(e => e.bridge), a = b.a.edges.length > 1 ? b.pts : [...b.pts].reverse(), q = a[Math.round(70 / 4)], q2 = a[Math.round(74 / 4)], f = Math.atan2(q2.x - q.x, q2.z - q.z);
  PLACES.bar = { x: q.x, z: q.z, h: f }; block(q.x, q.z, f, 13, 1.2, 'bridge');
  // Truck stops came later. Their trees are taken out at the end, so everything else stays exactly where it was.
  for (let i = TREES.length; i--;) if (PUMPS.some(s => { const p = toLocal(s, TREES[i].x, TREES[i].z); return Math.abs(p.x) < s.w + 5 && p.z > -26 && p.z < s.d + 5; })) TREES.splice(i, 1);
  settle([...SITES, ...PUMPS], toLocal);
  trees.clear(); for (const k of [...TREES, ...TOWNS.TREES]) { const c = key(k.x, k.z); (trees.get(c) || trees.set(c, []).get(c)).push(k); }
}

/* ---------- the small towns: Sheffield, Annawan, Atkinson and Geneseo ---------- */
// Every place has dice of its own, thrown from where it is, so changing one street never moves a house on another, and nothing here touches the chain Princeton comes from.
export const TOWNS = { HOUSES: [], SHOPS: [], TREES: [] };
// Where US 6 used to end the homes still count from that end, or they would all move when the road gets longer
function cutHome(e, end) {
  if (e.name !== 'US 6' || !(Math.max(e.a.x, e.b.x) > end[0] + 9 && Math.min(e.a.x, e.b.x) < end[0] - 9)) return e;
  const flip = e.a.x < e.b.x, l = flip ? [...e.pts].reverse() : e.pts, i = l.findIndex(p => p.x < end[0]), from = l[0].s, pts = [...l.slice(0, i), { x: end[0], z: end[1], s: 0 }].map(p => ({ x: p.x, z: p.z, s: Math.abs(p.s - from) })), p = pts.at(-2); pts.at(-1).s = p.s + Math.hypot(p.x - end[0], p.z - end[1]);
  return { ...e, a: flip ? e.b : e.a, b: pts.at(-1), pts, len: pts.at(-1).s };
}
function settle(SITES, toLocal) {
  const { HOUSES, SHOPS, TREES } = TOWNS, dice = Plains.dice, roll = (x, z, k) => dice(Math.round(x), Math.round(z), 900 + k), of = (list, r) => list[Math.floor(r * list.length)];
  const lady = [0xc9d8c0, 0xe8d3a2, 0xb7cbd8, 0xe3bfb0, 0xd9cbe0, 0xf2ecd8, 0xa9bfae, 0xd79f86], GRAND = [G19.x - 110, G19.x + 250];
  const paint = [0xf3efe4, 0xe6ddc8, 0xcfd9dc, 0xb9c7ad, 0xe3cfa6, 0xd8b9a0, 0xa8b7c4, 0xf7f5ef, 0xb0614e], roof = [0x54504c, 0x6b5a4c, 0x474f57, 0x7a4a3c], brick = [0x9c4a38, 0xb06a4a, 0x7f3b30, 0xc79a6b, 0xa85a45, 0xd6c3a1, 0x8c5a4a], awn = [0x2f5d50, 0x9b2f2a, 0x2c4a6e, 0xc48a2a, 0x54504c], track = TRACK.map(([x, z]) => ({ x, z })), creeks = [COAL, GENESEO_CREEK, WEST_BUREAU, BIG_BUREAU].map(l => l.map(([x, z]) => ({ x, z }))), rail = track.filter(p => p.x > -15100), rail2 = track.filter(p => p.x < -15000), rail3 = TRACK_M.map(([x, z]) => ({ x, z }));
  for (const q of MARKS) { if (q.w) block(q.x, q.z, q.h, q.w, q.d); for (const [x, z, w, d] of q.walls || []) block(q.x + x * Math.cos(q.h) + z * Math.sin(q.h), q.z - x * Math.sin(q.h) + z * Math.cos(q.h), q.h, w, d); } // walls: the parts of a landmark that is more than one box, seen from its front
  for (const q of all('homes')) { HOUSES.push({ ...q, c: paint[q.c], roof: roof[q.roof] }); block(q.x, q.z, q.h, q.w, q.d); } for (const c of CITIES) if (!c.inside) for (const [x, z, w, , d] of c.towers || []) block(x, z, 0, w, d); /* a city that says where trucks may go needs no walls */ TREES.push(...all('trees')); // of the cities, see cities.js
  for (const [[x, z], h, n, names] of ROWS) for (let i = 0, o = 0; i < n; i++) { const w = 10 + roll(x + i * 31, z, 1) * 3.5, a = o + w / 2 - n * 6; o += w + 0.4; const p = { x: x + Math.cos(h) * a, z: z - Math.sin(h) * a }; SHOPS.push({ ...p, h, w, d: 18, ht: roll(x + i * 31, z, 2) < 0.6 ? 8.2 + roll(x + i * 31, z, 3) * 2 : 5.2, c: of(brick, roll(x + i * 31, z, 4)), aw: of(awn, roll(x + i * 31, z, 5)), name: names?.[i] }); block(p.x, p.z, h, w, 18); }
  const marked = (x, z, r) => MARKS.some(q => { const [w, d] = Math.abs(Math.sin(q.h)) > 0.7 ? [q.cz, q.cx] : [q.cx, q.cz]; return Math.abs(q.x - x) < w + r && Math.abs(q.z - z) < d + r; });
  const free = (x, z, r, road = r) => !marked(x, z, r) && !LIME.some(l => gap(l, x, z) < r + 4) /* Lime Creek runs through Kasbeer */ && !(x < -23000 && (Math.abs(offset(x, z)) < (z < -4700 && z > -5080 ? 48 : 42) + r || Plains.wet(x, z) > -14 - r)) /* under I-74 and its raised ramps, and the bank of the river */ && nearestRoad(x, z).over > road && !SITES.some(s => { const p = toLocal(s, x, z); return p.x > -(s.w || 42) - 5 - r && p.x < (s.w || 42) + (s.side || 0) + 5 + r && p.z > -22 - r && p.z < (s.d || 88) + 5 + r; }) && lineGap(x < -23000 ? rail3 : x < -15050 ? rail2 : rail, x, z) > 11 + r && creeks.every(c => lineGap(c, x, z) > 9 + r) && !SHOPS.some(q => Math.abs(q.x - x) < 11 + r && Math.abs(q.z - z) < 11 + r);
  const bare = all('bare'), tree = (x, z, size, kind) => bare.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r) || TREES.push({ x, z, size, kind, tint: roll(x * 7, z * 7, 9) }), homes = EDGES.map(e => cutHome(cutHome(e, WEST6), WEST27)).filter(e => e.town || (['US 6', 'IL 78', 'Lathrop St'].includes(e.name) && townAt(e.pts[e.pts.length >> 1].x, e.pts[e.pts.length >> 1].z)));
  for (const e of homes) for (const side of [1, -1]) {
    const at = s => { let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < s) i++; const a = e.pts[i - 1], b = e.pts[i], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, k = (s - a.s) / l; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l }; }, key = [e.a.x + e.b.x, e.a.z + e.b.z + side];
    const n = Math.max(1, Math.floor((e.len - 26) / 21)); for (let i = 0; i < n; i++) {
      const s = 13 + (e.len - 26) * (i + 0.5) / n + (roll(key[0] + i, key[1], 10) - 0.5) * 3, p = at(s), back = e.half + 12.5 + roll(key[0] + i, key[1], 11) * 2.5, x = p.x + p.dz * side * back, z = p.z - p.dx * side * back; if (e.len < 40 || roll(key[0] + i, key[1], 12) < 0.12 || BARE.has(e.town) || (e.town === 'Geneseo' && (!townAt(x, z) || x < G19.x - 420)) || (e.town === 'Moline' && !(homely(x, z) && [[-7, -7], [7, -7], [7, 7], [-7, 7]].every(([a, b]) => level(x + a, z + b) > 0.9995))) || !free(x, z, 7, 6.5) || HOUSES.some(q => Math.hypot(q.x - x, q.z - z) < 16.5)) continue;
      const old = e.town === 'Geneseo' && roll(x, z, 19) < (x > GRAND[0] && x < GRAND[1] ? 0.8 : 0.3), w = 8.5 + roll(x, z, 13) * 3, d = 7.5 + roll(x, z, 14) * 2, h = Math.atan2(p.x - x, p.z - z); HOUSES.push({ x, z, h, w, d, ...(old ? { old } : {}), ht: old ? 6.2 : roll(x, z, 15) < 0.45 ? 6 : 3.4, c: of(old ? lady : paint, roll(x, z, 16)), roof: of(roof, roll(x, z, 17)), turn: roll(x, z, 18) < 0.5 }); block(x, z, h, w, d);
    }
    for (let s = 24; s < e.len - 23; s += 17 + roll(key[0] + s, key[1], 20) * 8) { const p = at(s), o = e.half + 3.4, x = p.x + p.dz * side * o, z = p.z - p.dx * side * o; if ((!['Geneseo', 'Moline'].includes(e.town) || townAt(x, z)) && (e.town !== 'Moline' || (level(x, z) > 0.999 && !(e.name === 'River Dr' && x > -25130 && x < -24860))) /* none where River Dr bends, or they hide the road */ && free(x, z, 1, 2.8) && !HOUSES.some(q => Math.hypot(q.x - x, q.z - z) < 7) && roll(x, z, 21) < 0.66) tree(x, z, 0.75 + roll(x, z, 22) * 0.45, e.town === 'Geneseo' && roll(x, z, 23) < 0.45 ? 'maple' : 'elm'); }
  }
  for (const e of homes) for (let k = 0; k < e.len / 14; k++) { const q = e.pts[Math.floor(roll(e.a.x + k, e.b.z, 30) * e.pts.length)], x = q.x + (roll(e.a.x + k, e.b.z, 31) - 0.5) * 70, z = q.z + (roll(e.a.x + k, e.b.z, 32) - 0.5) * 70; if (townAt(x, z) && free(x, z, 2, 8) && !solidNear(x, z) && !TREES.some(t => Math.hypot(t.x - x, t.z - z) < 5)) tree(x, z, 0.7 + roll(x, z, 33) * 0.7, roll(x, z, 34) < 0.2 ? 'pine' : 'elm'); }
}
const solidNear = (x, z) => { for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) if (solidAt(x + a, z + b, false)) return true; return false; };
const trees = new Map();
export function treeAt(x, z) {
  if (wilds(x, z) && Plains.solid(x, z) === 'tree') return true;
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const list = trees.get(key(x + a, z + b)); if (list) for (const k of list) if (Math.abs(k.x - x) < 0.8 && Math.abs(k.z - z) < 0.8) return true; }
  return false;
}
// Every tree and farm within r meters, in Princeton and west of it.
export const treesNear = (x, z, r) => [...(x - r < EDGE ? TOWNS.TREES : []), ...TREES].filter(t => Math.abs(t.x - x) < r && Math.hypot(t.x - x, t.z - z) < r).concat(Plains.treesNear(x, z, r)), farmsNear = (x, z, r) => [...FARMS.filter(t => Math.hypot(t.x - x, t.z - z) < r), ...Plains.farmsNear(x, z, r)];
