// River Dr (US 67) from the end of I-74 in Bettendorf along the Mississippi to the edge of downtown Davenport, as plain facts (version 55). No graphics. The list DAVENPORT at the end is what the game reads, through cities.js. riverroad.js draws the landmarks. This file is the example for a new city, see notes/build.md.
import { LOW, inYard, level, lot, sign } from './citykit.js';
// Half size, from the same point as Moline. Read off openstreetmap.org (© OpenStreetMap contributors), good to about 3 m. In life it is two one-way streets in Bettendorf. Here it is one road for both directions, along the one closer to the river.
export const RIVER_67 = [[-24642, -5805.5], [-24705, -5805.5], [-24770, -5799], [-24818, -5790], [-24848, -5777], [-24884, -5752], [-24942, -5727], [-25014, -5722], [-25051, -5723], [-25084, -5730], [-25146, -5746], [-25180, -5757], [-25222, -5763], [-25313, -5779], [-25384, -5795], [-25465, -5812], [-25551, -5830], [-25599, -5843], [-25646, -5867], [-25694, -5900], [-25728, -5927], [-25766, -5949], [-25809, -5966], [-25885, -5987], [-25957, -6001], [-26018, -6008], [-26070, -6008], [-26104, -6003], [-26142, -5992], [-26180, -5975], [-26234, -5940], [-26301, -5912], [-26392, -5885], [-26487, -5859], [-26534, -5846], [-26558, -5838], [-26606, -5810], [-26653.4, -5777.4], [-26830, -5622.5], [-26862, -5600], [-26891, -5584], [-26914, -5560], [-26948, -5530], [-26986, -5508], [-27040, -5486]];
// On from there through downtown, painted only, until the streets are built: Iowa St to Gaines St
export const AHEAD_67 = [[-27040, -5486], [-27076, -5472], [-27114, -5463], [-27175, -5460], [-27620, -5460]];

// A point s meters along a line and o meters to its river side (south for a line that runs west). Lines beside the road are made with it
const along = P => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S; }, RUN = along(RIVER_67);
export const LONG_67 = RUN.at(-1);
const raw = s => { let i = 1; while (i < RUN.length - 1 && RUN[i] < s) i++; const [ax, az] = RIVER_67[i - 1], [bx, bz] = RIVER_67[i], k = (s - RUN[i - 1]) / (RUN[i] - RUN[i - 1]); return [ax + (bx - ax) * k, az + (bz - az) * k]; };
export function by67(s, o = 0) { const p = raw(s), a = raw(Math.max(0, s - 22)), b = raw(Math.min(LONG_67, s + 22)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l; return { x: p[0] + v * o, z: p[1] - u * o, h: Math.atan2(u, v), u, v }; } // h: the way the road runs there, to the west. o above 0: toward the river
const row = (from, to, step, o) => { const l = []; for (let s = from; s <= to; s += step) { const p = by67(s, o); l.push([Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]); } return l; };

// How far a point is from the middle of River Dr. Quick, because every corner of a truck asks for it: the road never turns back on itself, so its pieces are sorted by x
const BIN = 50, bins = new Map(); for (let i = 1; i < RIVER_67.length; i++) for (let b = Math.floor((RIVER_67[i][0] - 60) / BIN); b <= Math.floor((RIVER_67[i - 1][0] + 60) / BIN); b++) (bins.get(b) || bins.set(b, []).get(b)).push(i);
export function gap67(x, z) { let d = Infinity; for (const i of bins.get(Math.floor(x / BIN)) || []) { const [ax, az] = RIVER_67[i - 1], [bx, bz] = RIVER_67[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); d = Math.min(d, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2); } return Math.sqrt(d); }

// The railroad between the road and the river, and the shore. In life they are closer to the road than a truck and a bank need
export const RAIL_67 = 20, SHORE_67 = 50, TRACK_67 = [...row(215, LONG_67, 40, RAIL_67), [-27117, -5440], [-27239, -5432], [-27425, -5419], [-27605, -5410], [-27900, -5404]];
export const SHORE_D = [...row(330, LONG_67 - 30, 60, SHORE_67), [-27143, -5409], [-27291, -5385], [-27520, -5344], [-27637, -5323], [-27846, -5266], [-27932, -5240], [-28400, -5130]]; // the Iowa shore, going west

// Sawmill Bend Lumber, where a lumber works stood in life, just east of downtown. h: the way from the road into the yard
export const SAWMILL = { x: -26748, z: -5694.4, h: Math.atan2(-0.6594, -0.7518) };
// Downtown Davenport (version 57): River Dr on west to Marquette St, and a square grid north of it. All streets are two-way here
const AVE = [-5521, -5582, -5644, -5706], AVE_NAMES = ['2nd St', '3rd St', '4th St', '5th St'];
export const STREETS_X = [['Gaines St', -27606], ['Western Ave', -27544], ['Ripley St', -27420], ['Harrison St', -27358], ['Main St', -27297], ['Brady St', -27236], ['Perry St', -27175], ['Pershing Ave', -27114], ['Iowa St', -27053]];
export const DOWN_67 = [...AHEAD_67.slice(0, 5), [-27606, -5460], [-27937, -5444]];
const onDown = x => { for (let i = 1; i < DOWN_67.length; i++) { const [ax, az] = DOWN_67[i - 1], [bx, bz] = DOWN_67[i]; if (x >= bx) return az + (bz - az) * (ax - x) / (ax - bx); } return -5444; };
export const MARQUETTE = [[-27937, -5444], [-27937, -5566]];
export const STREETS_D = [...STREETS_X.map(([name, x]) => [name, [[x, Math.round(onDown(x) * 10) / 10], [x, AVE[3]]]]), ...AVE.map((z, i) => [AVE_NAMES[i], [[-27606, z], [-27053, z]]]), ['Marquette St', MARQUETTE]];
// Cornet Cold Storage and the truck stop, both on the land side of River Dr west of Gaines St. Each stands on the road, its yard running north
export const CORNET = { x: -27818, z: onDown(-27818), h: Math.PI }, HERON = { x: -27684, z: onDown(-27684), h: Math.PI };
const inLot = (s, x, z, u0, u1, v1) => { const u = s.x - x, v = s.z - z; return u > u0 && u < u1 && v > -2 && v < v1; }; // for a yard that faces south
export const WIDE_D = 13; // from the middle of a street to where a truck must stop: the buildings begin behind this
function down(x, z) {
  if (x > -27030 || x < -27960) return false;
  if (Math.abs(z - onDown(x)) < WIDTH_67 && x > -27950) return true;
  if (x > -27619 && x < -27040 && z > AVE[3] - WIDE_D && z < onDown(x) && (AVE.some(a => Math.abs(z - a) < WIDE_D) || STREETS_X.some(([, s]) => Math.abs(x - s) < WIDE_D))) return true;
  if (Math.abs(x + 27937) < WIDE_D && z > -5572 && z < -5430) return true;
  return inLot(CORNET, x, z, -43, 108, 90) || inLot(HERON, x, z, -62, 62, 88);
}

// The blocks between those streets. BX: the middle of each one from west to east, BZ: from River Dr north. A block is 61 m, so a building up to 35 m wide clears the streets
export const BX = [-27575, -27482, -27389, -27327.5, -27266.5, -27205.5, -27144.5, -27083.5], BZ = [-5490.5, -5551.5, -5613, -5675];
const N = Math.PI; // a row of shops: the middle, the way it faces (0 south, PI north), how many side by side
export const ROWS_D = [
  [[BX[0], -5494], 0, 2], [[BX[1], -5494], 0, 6],
  ...[[0, 2], [1, 7], [7, 2]].map(([i, n]) => [[BX[i], -5559], N, n]),
  ...[[0, 2], [1, 7], [4, 2], [7, 2]].map(([i, n]) => [[BX[i], -5605], 0, n]),
  [[BX[1], -5667], 0, 7], [[BX[5], -5667], 0, 2],
];

// Where trucks may go on the Iowa side: the road with its shoulders, and the yard. iowa: is this across the river?
export const iowa = (x, z) => x < -22700 && (z < -5560 || (x < -26420 && z < -5290));
export const WIDTH_67 = 15;
export function ashore67(x, z) { if (x > -24630) return false; if (down(x, z)) return true; if (x < -27060) return false; if (gap67(x, z) < WIDTH_67) return true; return inYard(SAWMILL, x, z, -43, 108, 90); }

// Level ground, as wide as the road, the tracks and the bank need. Each piece lies along its own stretch. more: wider on the land side, for the shops of the Village
const KEYS = [[-24632, -5805], [-24790, -5796], [-24850, -5775], [-24942, -5727], [-25060, -5724], [-25222, -5763], [-25551, -5830], [-25646, -5867], [-25766, -5949], [-25885, -5987], [-26018, -6009, 62], [-26104, -6004, 62], [-26234, -5940], [-26487, -5859], [-26558, -5838], [-26653, -5777], [-26862, -5600], [-26914, -5560], [-26986, -5508], [-27110, -5464]];
export const PADS_67 = [...KEYS.slice(1).map(([ax, az, more = 34], i) => { const [bx, bz] = KEYS[i], l = Math.hypot(bx - ax, bz - az); return lot(-18, l + 18, -more, 58, ax, az, Math.atan2(-(bz - az), bx - ax), 60); }),
  lot(-52, 116, -6, 102, SAWMILL.x, SAWMILL.z, SAWMILL.h, 60), lot(0, 675, -270, 62, -27700, -5460, 0, 90), lot(0, 420, -170, 62, -28080, -5460, 0, 80)]; // downtown, and the yards west of it

// The Government Bridge: over the road on its way from downtown to Arsenal Island. In life it has trains above and cars below, and its span over the lock turns aside for the barges. Nobody drives on it here
export const GOV = { from: [-27019, -5557], to: [-26810, -5177], at: [-26990.6, -5506], low: 6.6, deck: 7.6, half: 4.2 };
{ const dx = GOV.to[0] - GOV.from[0], dz = GOV.to[1] - GOV.from[1]; GOV.len = Math.hypot(dx, dz); GOV.u = dx / GOV.len; GOV.v = dz / GOV.len; GOV.h = Math.atan2(GOV.u, GOV.v); }
// 0 to 1: how much a truck at x, z is under it, or right before or behind it. The camera comes down there
export const under67 = (x, z) => { if (x > -26900 || x < -27060 || z > -5440 || z < -5560) return 0; const d = Math.abs((x - GOV.from[0]) * GOV.v - (z - GOV.from[1]) * GOV.u), k = Math.max(0, Math.min(1, 1 - (d - 24) / 24)); return k * k * (3 - 2 * k); };

/* homes and trees on the land side, up the bluff. The dice come from where each one stands, so nothing moves when something is added */
const roll = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export const VILLAGE = [-26062, -6036], HOMES_67 = [], TREES_67 = [];
{ const park = (x, z) => x < -25762 && x > -26022, shops = x => x <= -26022 && x > -26118, works = x => x < -26560, yard = (x, z, r) => { const a = x - SAWMILL.x, b = z - SAWMILL.z, c = Math.cos(SAWMILL.h), s = Math.sin(SAWMILL.h), u = a * c - b * s, v = a * s + b * c; return u > -52 - r && u < 118 + r && v > -6 && v < 100 + r; };
  for (let n = 0; n < 7; n++) for (let s = 300 + n * 7; s < LONG_67 - 480; s += 23) { const o = -(25 + n * 33 + roll(s, n) * 4), p = by67(s + roll(n, s) * 6, o); if (roll(s + 0.5, n) < 0.14 + n * 0.03 || (n < 4 && park(p.x, p.z)) || (n < 2 && shops(p.x)) || works(p.x) || HOMES_67.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 17)) continue; HOMES_67.push({ slope: true, x: p.x, z: p.z, h: Math.atan2(p.v, -p.u), n, w: 8.5 + roll(s, n + 9) * 3, d: 7.5 + roll(s, n + 19) * 2, ht: roll(s, n + 29) < 0.45 ? 6 : 3.4, c: Math.floor(roll(s, n + 39) * 9), roof: Math.floor(roll(s, n + 49) * 4), turn: roll(s, n + 59) < 0.5 }); }
  for (let s = 250; s < LONG_67 - 60; s += 9) for (let n = 0; n < 5; n++) { const o = -(18 + n * 27 + roll(s, n + 70) * 24), p = by67(s + roll(s, n + 80) * 9, o), dense = park(p.x, p.z) ? 0.28 : works(p.x) ? 0.16 : 0.4; if (roll(s, n + 90) > dense || yard(p.x, p.z, 6) || (shops(p.x) && o > -62) || (p.x < -26940) || (park(p.x, p.z) && o < -52 && o > -112 && p.x > -25930 && p.x < -25830) || HOMES_67.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 8.5) || TREES_67.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 5.5)) continue; TREES_67.push({ x: p.x, z: p.z, size: 0.8 + roll(s, n + 100) * 0.5, kind: roll(s, n + 110) < 0.16 ? 'pine' : 'elm', tint: roll(s, n + 120) }); } }

// Where trucks may go across the river: everything above, and the landing with the overlook in Bettendorf
export const ashore = (x, z) => x > -24672 && x < -24474 && z > -5752 && z < -5641 || ashore67(x, z);
// The plain buildings downtown, one to a block. Which block: west to east (BX), then River Dr north (BZ). w, height, d, color
const TOWERS = [[5, 0, 30, 13, 24, 0xb06a4a], [6, 0, 26, 15, 22, 0xc79a6b],
    [2, 1, 24, 25, 26, 0xe0d8c6], [4, 1, 24, 21, 24, 0xb5896a], [6, 1, 28, 27, 20, 0x9c4a38],
    [3, 2, 22, 17, 22, 0xd6c3a1], [5, 2, 26, 18, 26, 0xa85a45], [6, 2, 26, 16, 26, 0x9c4a38],
    [0, 3, 28, 11, 26, 0xc9b9a4], [2, 3, 24, 14, 26, 0xa85a45], [3, 3, 30, 10, 24, 0xd6c3a1], [4, 3, 24, 17, 24, 0xcfd3cc], [6, 3, 26, 12, 24, 0xb06a4a], [7, 3, 24, 9, 26, 0xc79a6b]];

// Everything the game reads about Davenport and the way there. What each line means is in notes/build.md. River Dr up to downtown (RIVER_67) is an old road, and has its own place in roads.js
export const DAVENPORT = {
  name: 'Davenport',
  labels: [['BETTENDORF', -24500, -6050], ['DAVENPORT', -27000, -5960]],
  places: { 'the overlook in Bettendorf': [-24562, -5713], 'River Dr to Davenport': [-26487, -5859], 'downtown Davenport': [-27297, -5582] },
  streets: [['River Dr', DOWN_67, 'highway', { iowa: true }], ...STREETS_D.map(([name, pts]) => [name, pts, 'street', { iowa: true, r: 20 }])],
  rails: [TRACK_67],
  pads: level(PADS_67, LOW),
  inside: iowa, drive: ashore, under: under67,
  depots: [
    { id: 'saw', name: 'Sawmill Bend Lumber', ...SAWMILL, color: 0xb07a35, loads: ['Pine lumber', 'Plywood', 'Roof trusses', 'Furniture'] }, // just east of downtown, across from the tracks
    { id: 'cornet', name: 'Cornet Cold Storage', ...CORNET, color: 0x4a86a8, loads: ['Frozen fish', 'Ice cream', 'Frozen pizza'] },
  ],
  stops: [{ id: 'heron', name: 'Blue Heron Fuel', ...HERON, color: 0x3a6f8a, snack: 'Blue Moon Pie', meal: 'Riverboat Catfish Basket' }],
  rows: [[VILLAGE, 0, 6], ...ROWS_D],
  streetHomes: false, homes: HOMES_67, trees: TREES_67, // no homes along the streets by themselves: it has its own, up the bluff
  towers: TOWERS.map(([i, j, ...q]) => [BX[i], BZ[j], ...q]),
  paving: BX.flatMap(x => BZ.slice(1).map(z => [x, z, x === BX[1] ? 108 : 46, 46])), // under the blocks, so downtown does not sit on grass
  signs: [ // off: to the land side below zero, to the river above. way: 1 for trucks going west
    ...[[['Welcome to', 'DAVENPORT', 'On the Mississippi'], 800, -16, 1, 9, 5, 1.4, '#2c5a8a'], [['Welcome to', 'BETTENDORF'], 740, 16, -1, 8, 4, 1.4, '#2c5a8a'], [['I-74 EAST', 'Bridge to Illinois'], 120, 13.5, -1, 9, 3.2, 1.8], [['THE VILLAGE', 'Cattail Marina'], 1290, -13, 1, 8, 3, 1.8, '#6b4a2f'], [['SAWMILL BEND', 'Lumber   1/4 mile'], 2020, -13, 1, 9, 3.2, 1.8], [['ROAD ENDS', 'Downtown coming soon'], LONG_67 - 24, -13, 1, 8, 3, 1.8, '#8a5a1f']].map(([rows, s, off, way, w, tall, up, c]) => { const p = by67(s, off); return sign(rows, p, p.h + (way > 0 ? Math.PI : 0), w, tall, up, c); }), sign(['ROAD ENDS', 'I-74 West coming later'], { x: -24689, z: -5833 }, 0, 9, 3, 2.2, '#8a5a1f'), sign(['ROAD ENDS'], { x: -24638, z: -5793.5 }, -Math.PI / 2, 6, 1.7, 2.2, '#8a5a1f'),
  ],
};
