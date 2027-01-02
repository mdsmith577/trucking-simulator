// What stands on the land west of Princeton: trees, farms, rows of trees between fields, and what is solid there. No graphics: prairie.js draws it. The same on every phone.
// It is worked out one map square at a time, when somebody first comes near. Every square has its own chain of random numbers, so changing one never moves anything in another, or in Princeton.
import { DECK, LOW, SHUT, ramp2, EDGE, END, FLAT, BANK, LEVEL, SIDE, bedGap, beside, foot, hill, inGap, level, median, offset, rise, spot80, wideAt, EAST_X, NORTH_Z, wilds } from './land.js';
import { EXIT10, EXIT19, EXIT27, EXIT33, EXIT45, EXIT5, STREAMS as RUNS, overAt } from './west.js';
import { afloat } from './moline.js';
import { fenced } from './cities.js';
import { IL26, LIME, MILLS, NORTH_CREEK } from './north.js';
import { BUREAU_EAST, LAMOILLE_RD, PIKE_CREEK, US34 } from './east.js';
import { BIG_BUREAU, COAL, GENESEO_CREEK, WEST_BUREAU } from './towns.js';
export const wet = afloat;
export const STREAMS = [...RUNS, COAL, GENESEO_CREEK, WEST_BUREAU, BIG_BUREAU, NORTH_CREEK, ...LIME, BUREAU_EAST, PIKE_CREEK];
export const CELL = 260, FIELD = [260, 173.34]; // how big a field is, east to west and north to south: the land there is laid out square to the compass
const gapTo = (L, x, z) => { let d = 1e9; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
const BOX = STREAMS.map(s => [0, 1].flatMap(k => [Math.min(...s.map(p => p[k])) - 80, Math.max(...s.map(p => p[k])) + 80])); // asked for every point of the ground, so streams far away are passed over
export const stream = (x, z) => { let d = 1e9; for (let i = 0; i < BOX.length; i++) { const b = BOX[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.min(d, gapTo(STREAMS[i], x, z)); } return d; };
export const dice = (a, b, c = 0) => { let h = Math.imul(a ^ 0x5bd1e995, 0x9e3779b1) ^ Math.imul(b ^ 0x2545f491, 0x85ebca6b) ^ Math.imul(c + 1, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x9e3779b1); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
// Clear of I-80 and its ramps, the leveled ground around them, the towns, and the other roads, the railroad and the canal
const open = (x, z, r) => { if (afloat(x, z) > -22 - r) return false; const o = Math.abs(offset(x, z)), w = wideAt(spot80(x, z)); return (x < EDGE - r || (x >= EDGE && z < NORTH_Z - r - 8 && x < EAST_X - r)) && o > Math.max(FLAT + 24, w > 1 ? w + 14 : 0) + r && bedGap(x, z) > 9 + r && level(x, z) < 0.6; };
let rail = []; export const track = l => { rail = l.map(p => [p.x, p.z]); }; // the railroad, handed over by scenery.js
const cells = new Map();
export function cell(i, j) {
  const k = i * 100003 + j; let c = cells.get(k); if (c) return c; if (cells.size > 400) cells.clear(); c = { trees: [], farms: [], boxes: [] }; cells.set(k, c); const up = (i + 1) * CELL > EDGE; /* north of Princeton */ if (up && !wilds((i + 0.5) * CELL, (j + 0.5) * CELL)) return c;
  let n = 0; const rnd = () => dice(i, j, ++n), x0 = i * CELL, z0 = j * CELL, inside = (x, z) => x >= x0 && x < x0 + CELL && z >= z0 && z < z0 + CELL, dry = (x, z, r) => stream(x, z) > 7 + r && gapTo(rail, x, z) > 9 + r;
  const tree = (x, z, size, kind) => { if (inside(x, z) && open(x, z, 2) && dry(x, z, 1) && !c.boxes.some(b => Math.abs(b.x - x) < b.r + 3 && Math.abs(b.z - z) < b.r + 3)) c.trees.push({ x, z, size, kind, tint: rnd() }); };
  const block = (x, z, h, w, d) => c.boxes.push({ x, z, s: Math.sin(h), c: Math.cos(h), w: w / 2, d: d / 2, r: Math.hypot(w, d) / 2 });
  // the cities: no farms or fields. Woods on the sides of the bluff and on Arsenal Island, and trees between the homes across the river
  if (x0 < -23300 && z0 < -4150) { for (let k = 0; k < 75; k++) { const x = x0 + rnd() * CELL, z = z0 + rnd() * CELL, y = hill(x, z), isle = z < -4900 && z > -5620 && x < -24700, side = z > -5300 && y > -17 && y < 9, t = rnd(); if (t < (isle ? 0.8 : side ? 0.9 : z < -5500 ? 0.3 : 0.22)) tree(x, z, 0.8 + rnd() * 0.7, rnd() < 0.15 ? 'pine' : 'elm'); } return c; }
  // a farm in some squares, facing I-80, or IL 26 in the north, or US 34 and La Moille Rd
  if (rnd() < 0.42) for (let g = 0; g < 6; g++) {
    const x = x0 + 45 + rnd() * (CELL - 90), z = z0 + 45 + rnd() * (CELL - 90), o = offset(x, z), h = (up ? (x < roadX(x0 < -1800 ? IL26 : EAST_ROAD, z) ? 1 : -1) * Math.PI / 2 : o > 0 ? Math.PI : 0) + (rnd() < 0.3 ? Math.PI / 2 : 0); if (Math.abs(o) < 112 || !open(x, z, 32) || stream(x, z) < 60 || !dry(x, z, 40) || Math.abs(hill(x + 20, z) - hill(x - 20, z)) + Math.abs(hill(x, z + 20) - hill(x, z - 20)) > 4.5) continue;
    const at = (a, b) => ({ x: x + a * Math.cos(h) + b * Math.sin(h), z: z - a * Math.sin(h) + b * Math.cos(h) }), look = Math.floor(rnd() * 3); c.farms.push({ x, z, h, look }); let q = at(0, 0); block(q.x, q.z, h, 11, 15); q = at(11, -4); block(q.x, q.z, h, 5, 5); q = at(-17, 6); block(q.x, q.z, h, 10, 9);
    for (let k = 0; k < 14; k++) { const p = at(-36 + rnd() * 66, -17 - rnd() * 14); tree(p.x, p.z, 0.9 + rnd() * 0.5, rnd() < 0.45 ? 'pine' : 'elm'); } break;
  }
  // rows of trees on some of the lines between fields
  for (let a = Math.floor(x0 / FIELD[0]); a <= Math.ceil((x0 + CELL) / FIELD[0]); a++) for (let b = Math.floor(z0 / FIELD[1]) - 1; b <= Math.ceil((z0 + CELL) / FIELD[1]); b++) for (const way of [0, 1]) {
    if (dice(a, b, 700 + way) > 0.2) continue; const long = FIELD[way ? 1 : 0], kind = dice(a, b, 710 + way) < 0.35 ? 'pine' : 'elm'; for (let s = 6; s < long; s += 9) { const u = dice(a * 64 + s, b, 720 + way); if (u < 0.22) continue; tree(a * FIELD[0] + (way ? 0 : s) + (u - 0.5) * 4, b * FIELD[1] + (way ? s : 0) + (dice(b * 64 + s, a, 730 + way) - 0.5) * 4, 0.75 + u * 0.55, kind); }
  }
  // woods along the streams
  for (const L of STREAMS) for (let s = 1; s < L.length; s++) { const [ax, az] = L[s - 1], [bx, bz] = L[s], l = Math.hypot(bx - ax, bz - az); if (Math.min(ax, bx) > x0 + CELL + 60 || Math.max(ax, bx) < x0 - 60 || Math.min(az, bz) > z0 + CELL + 60 || Math.max(az, bz) < z0 - 60) continue;
    for (let k = 0; k < 15; k++) { const t = dice(s, k, 40 + L.length), w = dice(s, k, 41 + L.length), o = (w < 0.5 ? -1 : 1) * (9 + (w * 2 % 1) ** 1.4 * 40), kind = dice(s, k, 42) < 0.2 ? 'pine' : 'elm'; tree(ax + (bx - ax) * t + (bz - az) / l * o, az + (bz - az) * t - (bx - ax) / l * o, 0.85 + dice(s, k, 43) * 0.7, kind); } }
  // and a few on their own
  for (let k = 0; k < 5; k++) tree(x0 + rnd() * CELL, z0 + rnd() * CELL, 0.9 + rnd() * 0.6, 'elm'); return c;
}
const EAST_ROAD = [...US34, ...LAMOILLE_RD], roadX = (L, z) => { let i = 1; while (i < L.length - 1 && L[i][1] > z) i++; const [a, b] = L[i - 1], [c, d] = L[i]; return a + (c - a) * Math.max(0, Math.min(1, (z - b) / (d - b || 1))); }; // where that road is at z
export const around = (x, z, r, f) => { for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) f(cell(i, j)); };
export function treesNear(x, z, r) { const out = []; if (x - r < EDGE || wilds(x, z - r)) around(x, z, r, c => { for (const t of c.trees) if (Math.hypot(t.x - x, t.z - z) < r) out.push(t); }); return out; }
export const farmsNear = (x, z, r) => { const out = []; if (x - r < EDGE || wilds(x, z - r)) around(x, z, r, c => { for (const t of c.farms) if (Math.hypot(t.x - x, t.z - z) < r) out.push(t); }); return out; };
/* guard rails, where I-80 stands on a high bank */
export const RAILING = FLAT - 0.6;
export const railed = (x, side) => { if (rise(x) > 1.4) return !inGap(x); if (x > EDGE - 30 || LEVEL.some(q => x > q.x + q.lanes[0] && x < q.x + q.lanes[1])) return false; const a = beside(x, side * FLAT), b = beside(x, side * (SIDE - 6)); return hill(a.x, a.z, false) - hill(b.x, b.z, false) > 3.2; };
// Where the sides under I-74 are closed by a wall, because it is too low to go under it
export const skirted = at => { const O = overAt(at); return !!O.long && Math.abs(at - O.x) < O.half && rise(at) < 6.2; };
// What is solid here: a farm, a tree or a guard rail. Null for nothing
export function solid(x, z, up = false) {
  if (!wilds(x, z)) return null; let hit = null; around(x, z, 12, c => { for (const b of c.boxes) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.c - dz * b.s) < b.w && Math.abs(dx * b.s + dz * b.c) < b.d) hit = 'building'; } if (!hit) for (const t of c.trees) if (Math.abs(t.x - x) < 0.8 && Math.abs(t.z - z) < 0.8) hit = 'tree'; }); if (hit || x >= EDGE) return hit;
  const o = offset(x, z), a = Math.abs(o), at = spot80(x, z);
  // I-74 over Moline: the low walls that close the space under it near both ends, for a truck on the ground. See arches.js
  if (at < -25400 && !up && Math.abs(a - DECK) < 0.7 && skirted(at)) return 'bank';
  // The raised ramps of Exit 2: a wall along both sides, for a truck on the ramp and for one on the ground. Where they are too low to go under, the space below is closed
  const q = at < -25400 ? ramp2(x, z) : null; if (q && !(q.open && a < DECK - 1)) {
    if (up || q.lift < LOW) { if (q.lift > 0.25 && Math.abs(Math.abs(q.u) - q.w + 0.1) < 0.5 && (q.u > 0 ? Math.abs(a) > DECK - 0.5 : !q.open)) return 'bank'; if (Math.abs(q.u) < q.w) return null; } else if (q.lift < SHUT && Math.abs(q.u) < q.w + 0.2) return 'bank';
  }
  // The bridge of I-80 itself: its rails, the barrier in the grass in front of the hole between the decks, and the walls for a truck on the road below
  if (a < FLAT + (overAt(at).bank || BANK) && rise(at) + rise(at + 40) + rise(at - 40) > 0) { const f = foot(x, z, o), O = overAt(f), d = Math.abs(f - O.x) - O.half; if (rise(f) > 0) { if (d < 0) return up && (Math.abs(a - DECK) < 0.5 || Math.abs(a - median(f) + 1.4) < 0.5) ? 'bank' : null; if (d < 1.6 && (up ? a < median(f) - 0.9 : true)) return 'bank'; return a > RAILING - 0.45 && a < RAILING + 0.45 && railed(f, 1) ? 'bank' : null; } }
  return Math.abs(Math.abs(o) - RAILING) < 0.45 && railed(at, Math.sign(o)) ? 'rail' : null;
}
// How far a truck may go: the fields beside I-80, more room at an exit, the towns, and the fields beside the other roads.
// Is it level ground here, on purpose? Asked for every corner of a truck in every step, so the answer is kept for each 4 by 4 meters (version 53: a city has many pads, and working it out each time made driving there three times as much work)
const kept = new Map(), even = (x, z) => { const i = Math.floor(x / 4), j = Math.floor(z / 4), k = i * 100003 + j; let q = kept.get(k); if (q === undefined) { if (kept.size > 20000) kept.clear(); kept.set(k, q = level(i * 4 + 2, j * 4 + 2) > 0.3); } return q; };
// up: a truck on a bridge. Only it may be over the river, between the rails of I-74. Across the river there is only the highway, the overlook and River Dr
// North of Princeton: 80 m to both sides of IL 26, US 34 and La Moille Rd, and level ground
export const past = (x, z, up = false) => x >= EDGE - 40 && z < NORTH_Z ? z < -1880 && !(x < EAST_X && (bedGap(x, z, 'road') < 80 || even(x, z))) : (spot80(x, z) < END + 3 && !even(x, z)) || (x < -22700 && z < -4700 && afloat(x, z) > -3 && !(up && Math.abs(offset(x, z)) < DECK)) /* nor into the Mississippi */ || (fenced(x, z) && !(Math.abs(offset(x, z)) < DECK + 2 && spot80(x, z) > END + 1)) || (x < -20800 && z > -4800 && bedGap(x, z, 'river') < -2 && Math.abs(offset(x, z)) > DECK) /* nobody drives into the Rock River */ || !((up && x < -24000) || Math.abs(offset(x, z)) < ([EXIT45, EXIT33, EXIT27, EXIT19, EXIT10, EXIT5].some(q => Math.abs(spot80(x, z) - q.x) < 400) ? 350 : 215) || even(x, z) || bedGap(x, z) < 80);
