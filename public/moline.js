// Moline as plain facts: downtown, the Mississippi and the ground they lie on. No graphics: towns.js, land.js and roads.js work with it, river.js draws the river and what stands beyond it.
// Everything north of BROW (west.js) is half size, laid out from that one point, x east and z south in game meters. Streets and shores were read off openstreetmap.org (© OpenStreetMap contributors), good to about 3 m.
import { LOW } from './citykit.js';
import { SHORE_D } from './davenport.js';
export { ashore } from './davenport.js'; // where trucks may go across the river
export const CITY_Y = LOW, WATER_Y = -25; // how high downtown and the river lie. The brow of the bluff is at about 12, so it is a real climb
const m = (px, py) => [-24645.4 + (px - 760) * 0.5594, -4734.2 + (py - 418) * 0.5594]; // a point of the map picture the streets were read from (zoom 17, 41.507199, -90.512002 in the middle) in game meters
export const CROSS7 = m(1045, 440); // where I-74 goes over 7th Ave in life. The highway ends just before it for now, and later goes on over downtown to the bridge
export const TILT = 25.8 * Math.PI / 180; // downtown follows the river, so its avenues run this far north of east
// u: meters along the avenues, to the east. v: across them, toward the bluff. Counted from 5th Ave at 17th St
const O5 = m(640, 416), C = Math.cos(TILT), S = Math.sin(TILT);
export const uv = (x, z) => ({ u: (x - O5[0]) * C - (z - O5[1]) * S, v: (x - O5[0]) * S + (z - O5[1]) * C }), at5 = (u, v) => [O5[0] + u * C + v * S, O5[1] - u * S + v * C];

// The avenues, from west to east, by the streets that cross them
const X = { // where every street crosses the avenues: [River Dr, 4th, 5th, 6th, 7th]
  12: [m(45, 475), m(95, 565), m(140, 656), m(190, 755), m(228, 830)], 14: [null, m(308, 468), m(345, 556), m(385, 657), m(425, 735)], 15: [m(350, 332), m(395, 425), m(445, 513), m(480, 612), m(490, 701)], 16: [null, m(490, 378), m(545, 464), m(580, 560), m(612, 642)],
  17: [m(540, 228), m(590, 330), m(640, 416), m(680, 512), m(725, 590)], 18: [null, m(690, 282), m(740, 367), m(775, 465), m(815, 549)], 19: [m(735, 127), m(790, 235), m(835, 322), m(875, 415), m(920, 503)], 23: [m(1135, -15), m(1172, 52), null, m(1265, 226), m(1290, 332)] };
const row = i => [12, 14, 15, 16, 17, 18, 19, 23].map(k => X[k][i]).filter(Boolean), street = k => X[k].filter(Boolean);
export const RIVER_DR = [[-25275, -4706], [-25110, -4706], ...row(0), m(1450, -122), m(1690, -205)]; // on east past 23rd St, along the river. Both ends are closed for now
const list = [['River Dr', 'highway', RIVER_DR], ['4th Ave', 'highway', row(1)], ['5th Ave', 'main', row(2)], ['6th Ave', 'highway', row(3)], ['7th Ave', 'highway', [...row(4).slice(0, -1), CROSS7, X[23][4]]],
  ...[12, 19, 23].map(k => [`${k}${k === 23 ? 'rd' : 'th'} St`, 'highway', street(k)]), ...[14, 15, 16, 17, 18].map(k => [`${k}th St`, 'street', street(k)])];
export const MOLINE = list.map(q => [...q, 'Moline']);
export const WEST_FOOT = X[19][4], EAST_FOOT = m(1160, 389); // where the two ramps of I-74 meet 7th Ave: the way onto it at 19th St, as in life, and the way off it on the other side
// The railroad between River Dr and 4th Ave. In life it touches 4th Ave here and there, and a truck needs more room than that
const beside4 = (k, o) => { const [x, z] = X[k][1]; return [x - S * o, z - C * o]; };
export const TRACK_M = [[-26050, -4690], [-25500, -4683], [-25250, -4681], [-25090, -4680], beside4(12, 28), ...[15, 17, 19, 23].map(k => beside4(k, 20)), [-24180, -4985], [-23900, -5060], [-23600, -5090]];
export const CROSS_M = [12, 15, 17, 19, 23]; // the streets that cross it, see towns.js
export const streetOf = k => street(k), corner = (k, i) => X[k][i]; // i: 0 River Dr, 1 to 4 the avenues 4th to 7th

// Level ground. turn: lies on the slant. at: this high
const pad = (u0, u1, v0, v1, fade) => { const [x, z] = at5((u0 + u1) / 2, (v0 + v1) / 2); return { x, z, w: (u1 - u0) / 2, d: (v1 - v0) / 2, fade, turn: TILT, at: CITY_Y, city: true }; };
export const CITY_PADS = [pad(-350, 440, -215, 172, 75), { x: -25165, z: -4740, w: 135, d: 112, fade: 75, at: CITY_Y, city: true }, pad(330, 690, -215, -20, 80), { x: -24600, z: -5685, w: 155, d: 92, fade: 55, at: CITY_Y, city: true }]; // downtown, the tractor works in the west, the river freight in the east, the landing in Bettendorf

// The Mississippi and its side channel, Sylvan Slough. SHORE: all around the water. ISLE: Arsenal Island in it. Each shore stands a little further out than in life where a yard needs the room
export const SHORE = [[-28400, -4990], [-27700, -4990], [-27300, -4960], [-27000, -4880], [-26700, -4800], [-25800, -4820], [-25400, -4846], [-25060, -4846], [-24985, -4838], [-24930, -4850], [-24885, -4900], [-24840, -4962], [-24780, -5010], [-24700, -5048], [-24620, -5075], [-24500, -5092], [-24400, -5112], [-24330, -5150], [-24170, -5195], [-24000, -5222], [-23700, -5250], [-22800, -5290],
  [-22800, -5540], [-23816, -5533], [-24286, -5550], [-24644, -5569], [-24711, -5565], [-24800, -5612], [-24880, -5646], ...SHORE_D];
export const ISLE = [[-24775, -5185], [-24790, -5225], [-24825, -5262], [-24965, -5343], [-25177, -5500], [-25357, -5575], [-25486, -5600], [-25677, -5629], [-26000, -5648], [-26172, -5629], [-26381, -5572], [-26533, -5524], [-26610, -5429], [-26648, -5362], [-26819, -5334], [-26990, -5230], [-27076, -5143], [-26933, -5048], [-26686, -5001], [-26400, -4975], [-25700, -4962], [-25250, -4975], [-25010, -4985], [-24930, -5010], [-24860, -5065], [-24800, -5130]];
const gap = (P, x, z) => { let d = Infinity, hit = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); d = Math.min(d, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2); if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) hit = !hit; } return (hit ? 1 : -1) * Math.sqrt(d); };
// How far out on the water a point is, in meters. Below 0 on land. -Infinity far from the river
// Every point of the ground asks for it, so it is worked out by tiles: far from a shore one answer does for a whole tile, and near one only the pieces of shore close by are looked at
const TILE = 64, REACH = TILE * Math.SQRT1_2, tiles = new Map();
const off2 = ([ax, az, bx, bz], x, z) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; };
const near = (P, x, z) => { const m = gap(P, x, z), r = (Math.abs(m) + 2 * REACH) ** 2, l = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const q = [...P[j], ...P[i]]; if (off2(q, x, z) <= r) l.push(q); } return { x, z, m, l }; };
// Inside or not: the same as the middle of the tile, unless the shore runs between the two
const inTile = (q, x, z) => { let d = Infinity, hit = q.m > 0; const ux = q.x - x, uz = q.z - z; for (const s of q.l) { d = Math.min(d, off2(s, x, z)); const [ax, az, bx, bz] = s, a = ux * (az - z) - uz * (ax - x), b = ux * (bz - z) - uz * (bx - x); if ((a > 0) !== (b > 0)) { const dx = bx - ax, dz = bz - az, e = dx * (z - az) - dz * (x - ax), g = dx * (q.z - az) - dz * (q.x - ax); if ((e > 0) !== (g > 0)) hit = !hit; } } return (hit ? 1 : -1) * Math.sqrt(d); };
let lastX = NaN, lastZ = NaN, last = 0;
export function afloat(x, z) { if (z > -4700 || z < -6080 || x > -22700) return -Infinity; if (x === lastX && z === lastZ) return last; lastX = x; lastZ = z; const i = Math.floor(x / TILE), j = Math.floor(z / TILE), k = i * 100003 + j; let q = tiles.get(k); if (q === undefined) { const X = (i + 0.5) * TILE, Z = (j + 0.5) * TILE; tiles.set(k, q = [near(SHORE, X, Z), near(ISLE, X, Z)]); q.m = Math.min(q[0].m, -q[1].m); } return last = Math.abs(q.m) > 125 ? q.m : Math.min(inTile(q[0], x, z), -inTile(q[1], x, z)); }

// The landing in Bettendorf (version 54). I-74 ends at a barrier just before US 67, and a short road leads to an overlook by the river. ashore: where trucks may go on that side, next to the highway itself. River Dr to Davenport is in davenport.js
export const JOIN = [-24680, -5744], OVERLOOK_DR = [JOIN, [-24640, -5742], [-24480, -5733]], OVERLOOK = { x: -24562, z: -5737.6, w: 58, d: 98 };

// Homes stand only up along the bluff and east of downtown. The rest is shops, offices and parks
export const homely = (x, z) => { const q = uv(x, z); return q.v > 108 || (q.u > 330 && q.v > -45); };

// Landmarks: kind, place, the way it faces, how much of it is solid, and what is kept clear around it. See MARKS in towns.js
const mid = (...k) => { const l = k.map(([s, i]) => X[s][i]); return [l.reduce((a, p) => a + p[0], 0) / l.length, l.reduce((a, p) => a + p[1], 0) / l.length]; }, block = (a, b, i) => mid([a, i], [a, i + 1], [b, i], [b, i + 1]), N = TILT + Math.PI, NO = TILT; // N: faces the river, NO: faces the bluff
const q = (kind, [x, z], h, w, d, cx, cz, more = {}) => ({ kind, x, z, h, w, d, cx, cz, ...more });
export const CITY_MARKS = [
  q('arena', [-24968, -4774], 0.2, 58, 38, 36, 27, { name: 'CATFISH ARENA' }), q('park', at5(-120, -164), NO, 0, 0, 27, 21, { name: 'RIVERFRONT PARK' }), q('office', at5(2, -186), NO, 30, 16, 20, 14, { name: 'RIVERSIDE HOTEL', tall: 7, c: 0xc9a27e }), q('office', at5(88, -190), NO, 26, 16, 18, 14, { name: 'MILL LOFTS', tall: 5, c: 0xa8654a }),
  q('hall', block(15, 16, 3), N, 14, 20, 15, 13, { name: 'CITY HALL' }), q('church', block(16, 17, 3), N, 10, 20, 12, 14), q('firehouse', block(17, 18, 3), N, 22, 14, 15, 14, { name: 'FIRE DEPT' }), q('square', block(18, 19, 3), NO, 0, 0, 20, 15, { name: 'STEPHENS SQUARE' }), q('office', block(14, 15, 3), N, 22, 16, 15, 13, { name: 'PLOW CITY BANK', tall: 6, c: 0xd6c3a1 }),
  q('office', at5(-262, 84), N, 26, 15, 17, 13, { name: 'RIVER BEND CLINIC', tall: 3, c: 0xcfd9dc }), q('square', at5(-210, 84), NO, 0, 0, 20, 15, { name: 'PLOWMAN SQUARE' }), q('motel', at5(296, 6), N, 46, 11, 26, 14, { name: 'RIVER INN' }), q('tower', at5(412, -62), TILT, 5, 5, 12, 12, { name: 'MOLINE' }),
  q('church', at5(292, 74), N, 10, 20, 12, 15), q('office', at5(-92, -23.5), NO, 24, 15, 16, 12, { name: 'FIFTH AVENUE BUILDING', tall: 8, c: 0xb9a58a }),
];
// Shops: in the middle of every block of 5th Ave on both sides, and a few on River Dr. n: how many side by side
const face = (a, b, i, side, n) => { const p = X[a][i], r = X[b][i], x = (p[0] + r[0]) / 2, z = (p[1] + r[1]) / 2, h = Math.atan2(r[0] - p[0], r[1] - p[1]) - Math.PI / 2, o = 23 * side; return [[x + Math.sin(h) * o, z + Math.cos(h) * o], side > 0 ? h + Math.PI : h, n]; };
export const CITY_ROWS = [...[[14, 15, 3], [15, 16, 3], [16, 17, 3], [17, 18, 3], [18, 19, 3]].flatMap(([a, b, n]) => [face(a, b, 2, 1, n), face(a, b, 2, -1, a === 18 ? 2 : n)]), face(12, 14, 2, -1, 7), face(12, 14, 2, 1, 7), face(15, 17, 0, 1, 4), face(17, 19, 0, 1, 4)].filter((r, i) => i !== 3);

// What cities.js reads about Moline. Its streets, its two-level highway, the river and its signs are one of a kind and stay where they are (roads.js, land.js, river.js, signs.js): do not copy those for another city, copy davenport.js.
export const MOLINE_KIT = {
  name: 'Moline', area: [-25260, -24130, -5140, -4575],
  labels: [['MOLINE', -25500, -4150]], places: { 'the Moline airport': [-23850, -3010], 'downtown Moline': [-24724, -4728] },
  pads: CITY_PADS, marks: CITY_MARKS, rows: CITY_ROWS,
  depots: [ // both on River Dr with the river behind them: the tractor works west of downtown, across from the tracks, and the river freight east of I-74
    { id: 'plow', name: 'Plow City Tractor Works', x: -25112, z: -4706, h: Math.PI, color: 0x3f7f45, loads: ['Tractor parts', 'Truck tires', 'Hardware', 'Appliances'] },
    { id: 'muddy', name: 'Big Muddy River Freight', x: -24259, z: -5036, h: Math.PI, color: 0x8a6a3f, loads: ['Soybeans', 'Paper rolls', 'Canned goods', 'Boat parts'] },
  ],
};
