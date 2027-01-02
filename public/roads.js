// The road network: every road is drawn as a line, and crossings are found automatically.
// Princeton follows the real street layout at half scale (from OpenStreetMap data).
import { RIDGE_ROADS } from './ridge.js';
import { DECK, LOW, RAMPS2, SHUT, TURN, mid2, ramp2, top2, beside, hill, lay, lie, median, medianAt, offset, over80, spot80, stacked, NORTH_Z } from './land.js';
import { NORTH_CREEK } from './north.js';
import { BUREAU_EAST, PIKE_CREEK } from './east.js';
import { CITIES, all } from './cities.js';
import { RIVER_67 } from './davenport.js';
import { EAST_FOOT, OVERLOOK_DR, TILT, TRACK_M, WEST_FOOT } from './moline.js';
import { ATKINSON, EXIT10, EXIT19, EXIT2, EXIT27, EXIT33, EXIT45, EXIT5, GENESEO, OVER19, OVER6, OVER74, REST, ROAD, ROCK } from './west.js';
import { BIG_BUREAU, CANAL, HEAD, IL82, LATHROP, ROCK_RIVER, STREETS, TAIL, TRACK, US6, US6E, US6W, WEST_BUREAU } from './towns.js';
export { hill, median, medianAt };
export const TOWN = { x: -2600, z: 35 };            // Main St and Peru St, Princeton
const P = (x, z) => [TOWN.x + x, TOWN.z + z];       // east, south, in game meters
const KIND = { loop: 6.5, highway: 6.5, main: 7, street: 5.5, interstate: 11, ramp: 5.5, lane: 5, local: 5 };
const R = (x, y) => P(1964 + (x - 652) * 0.964, 2461 + (y - 487) * 0.964); // Timber Ridge, read off the real map
export const CORNERS = [[-420, -260], [260, -300], [480, -40], [330, 320], [-60, 250], [-380, 330]];

function round(pts, R, closed) {
  const out = [], n = pts.length;
  const toward = (a, b, r) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(r, d * 0.48) / d; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  for (let i = 0; i < n; i++) {
    if (!closed && (i === 0 || i === n - 1)) { out.push(pts[i]); continue; }
    const c = pts[i], a = toward(c, pts.at(i - 1), R), b = toward(c, pts[(i + 1) % n], R);
    for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); }
  }
  if (closed) out.push(out[0]);
  return out;
}

/* ---------- where Main Street passes over I-80 ---------- */
const m1 = P(-60, -1040), m2 = P(-240, -1805), i1 = P(-800, -1440), i2 = P(400, -1585);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const cut = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-9) return null; return { t: ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u: ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k }; };
const X = cut(m1, m2, i1, i2).t;
const uM = unit(m1, m2), uI = unit(i1, i2);
export const OVERPASS = { x: m1[0] + (m2[0] - m1[0]) * X, z: m1[1] + (m2[1] - m1[1]) * X, ux: uM[0], uz: uM[1], top: 6.4, flat: 22, end: 140, bank: 14 }; // bank: how far from the middle the bridge ends and the grass bank begins
// IL 40 over I-80 at Exit 45. It runs straight north and south there, as in life. flat is longer, because I-80 has grass in the middle here
export const OVER45 = { ...EXIT45, ux: 0, uz: -1, top: 6.4, flat: 27, end: 150, bank: 21 };
const O = OVERPASS, onM = s => [O.x + uM[0] * s, O.z + uM[1] * s], onI = s => [O.x + uI[0] * s, O.z + uI[1] * s];
// I-80 as it is drawn, with its bends, and I-74 after it. on80: the point where x crosses it (west of TURN x is the place along the road, see land.js), o meters to its south (north is below 0)
const I80 = [...ROAD, i1, i2, P(1100, -1480), P(1700, -1010), P(2050, -500), P(2203, -275)], LINE80 = round(I80, 260, false);
lay(LINE80.slice(0, LINE80.findIndex(p => p[0] >= -3000))); // the land follows it, see land.js
export const on80 = (x, o = 0) => { if (x < TURN) { const p = beside(x, o); return [p.x, p.z]; } let i = 1; while (i < LINE80.length - 1 && LINE80[i][0] < x) i++; const a = LINE80[i - 1], b = LINE80[i], u = unit(a, b), k = (x - a[0]) / (b[0] - a[0]); return [x - u[1] * o, a[1] + (b[1] - a[1]) * k + u[0] * o]; };
// IL 78 over I-80 at Exit 33. I-80 runs on the slant there, so the bridge is longer
export const OVER33 = { x: EXIT33.x, z: on80(EXIT33.x)[1], ux: 0, uz: -1, top: 6.4, flat: 33, end: 158, bank: 27 }, OVER27 = { ...OVER33, x: EXIT27.x, z: on80(EXIT27.x)[1] }, OVER10 = { ...OVER45, x: EXIT10.x, z: on80(EXIT10.x)[1] }, OVER5 = { ...OVER45, x: EXIT5.x, z: on80(EXIT5.x)[1] }, OVER34 = { x: -1717, z: on80(-1717)[1], ux: 0.2394, uz: -0.9709, top: 6.4, flat: 22, end: 140, bank: 14 }, /* US 34, no exit there. bank must be 14, as at Main St */ BRIDGES = [OVERPASS, OVER45, OVER33, OVER27, OVER10, OVER5, OVER34]; // OVER27: State St over I-80 at Exit 27
// How far south of the middle of I-80 a point is, anywhere along it
export const from80 = (x, z) => { if (x < TURN) return offset(x, z); const a = on80(x - 2), b = on80(x + 2); return (z - (a[1] + b[1]) / 2) * 4 / Math.hypot(4, b[1] - a[1]); };
// Ramps on I-80 have a lane of their own beside it first (the owner chose real exit lanes, December 31, 2026). LANE: from the middle of I-80 to the middle of that lane
const LANE = 13.7, ramp = (i, m) => { const a = onI(i), b = onM(m), s = Math.sign(i), k = Math.sign(m); return [on80(O.x + s * 440), on80(O.x + s * 340, -k * LANE), on80(O.x + s * 225, -k * LANE), [a[0] * 0.4 + b[0] * 0.4 + O.x * 0.2, a[1] * 0.4 + b[1] * 0.4 + O.z * 0.2], b]; };
// The exit for trucks coming from the Loop. It meets Main St squarely, because the way into town is a left turn there and a trailer cannot make a sharper one.
const at80 = (i, m) => [O.x + uI[0] * i + uM[0] * m, O.z + uI[1] * i + uM[1] * m], square = (i, m) => { const s = Math.sign(i), k = Math.sign(m); return [on80(O.x + s * 440), on80(O.x + s * 340, -k * LANE), on80(O.x + s * 230, -k * LANE), at80(s * 150, k * 58), at80(s * 82, m), onM(m)]; }; // square: it meets Main St squarely, for left turns there
// Exit 45 as it is in life: all four ramps are west of IL 40. On each side a loop close to the bridge and a longer ramp around it. The north side is the way off and onto I-80 West, the south side the same, mirrored, for I-80 East.
// All of them from I-80 to IL 40. k: 1 north, -1 south. e: meters east of IL 40, o: meters from the middle of I-80
const X45 = EXIT45.x, L45 = LANE + median(X45), TURN45 = 86, p45 = (k, e, o) => on80(X45 + e, -k * o), arc = (k, r, from, to) => { const l = []; for (let a = from; a <= to; a += 15) { const t = a * Math.PI / 180; l.push(p45(k, -215 - r * Math.sin(t), L45 + TURN45 - r * Math.cos(t))); } return l; };
const loop45 = k => [p45(k, -20, 0), p45(k, -120, L45), p45(k, -200, L45), ...arc(k, TURN45, 10, 170), p45(k, -200, L45 + 2 * TURN45), p45(k, 0, L45 + 2 * TURN45)];
const long45 = k => [p45(k, -745, 0), p45(k, -645, L45), p45(k, -530, L45), p45(k, -440, 27), p45(k, -385, 45), p45(k, -346, 76), ...arc(k, TURN45 + 19, 90, 175), p45(k, 0, L45 + 2 * TURN45 + 19)];
// Exit 10, the Big X, is a whole cloverleaf, as in life: the same two ramps in all four corners. j: -1 west, 1 east
const leaf = (k, j, long) => { const p = (e, o) => on80(EXIT10.x - j * e, -k * o), r = TURN45 + (long ? 19 : 0), bow = []; for (let a = long ? 90 : 10; a <= (long ? 175 : 170); a += 15) { const t = a * Math.PI / 180; bow.push(p(-215 - r * Math.sin(t), L45 + TURN45 - r * Math.cos(t))); }
  return long ? [p(-745, 0), p(-645, L45), p(-530, L45), p(-440, 27), p(-385, 45), p(-346, 76), ...bow, p(0, L45 + 2 * TURN45 + 19)] : [p(-20, 0), p(-120, L45), p(-200, L45), ...bow, p(-200, L45 + 2 * TURN45), p(0, L45 + 2 * TURN45)]; };
// Exits 33 and 27 are plain diamonds on the slant, as in life. O: the bridge there, e: to the east, m: to the north
const X33 = EXIT33.x, diamond = (O, e, m) => { const s = Math.sign(e), k = Math.sign(m), l = -k * (LANE + median(O.x)); return [on80(O.x + s * 430), on80(O.x + s * 330, l), on80(O.x + s * 225, l), on80(O.x + s * 145, -k * 60), [O.x + s * 76, O.z - m], [O.x, O.z - m]]; };
// The one exit in Moline, at 7th Ave: a way off for trucks going north and a way on for trucks going back south, both south of the avenue, as in life. They come down the bluff beside I-74 and meet the avenue squarely. side: -1 east, 1 west
const down2 = (side, [x, z]) => { const l = side * (LANE + median(EXIT2.x)), s = Math.sin(TILT), c = Math.cos(TILT); return [on80(EXIT2.x + 430), on80(EXIT2.x + 330, l), on80(EXIT2.x + 205, l), on80(EXIT2.x + 110, side * 52), [x + s * 34, z + c * 34], [x, z]]; };
// The second pair (version 58): a way off for trucks coming south and a way on for trucks going north, between 6th Ave and the raised highway. They are as high as I-74 and cross over the streets, so they meet only I-74 and 6th Ave. Where they run and how high is in land.js (RAMPS2)
const up2 = r => { const l = [on80(EXIT2.x - 450), on80(EXIT2.x - 400, r.side * mid2(r, r.to))]; for (let s = r.to; s > r.foot + 4; s -= 10) l.push(on80(EXIT2.x - s, r.side * mid2(r, s))); return [...l, on80(EXIT2.x - r.foot, r.side * mid2(r, r.foot))]; };
// The rest areas: off I-80, past the parking, and back on. side: 1 south, for trucks going east, -1 north, for trucks going west
export const AWAY = 52, rest = side => [[-330, 0], [-240, 1], [-165, 1], [-100, 2], [100, 2], [165, 1], [240, 1], [330, 0]].map(([a, o]) => on80(REST + a * side, side * [0, LANE + median(REST), AWAY][o]));
// Height of a bridge above the ground, under a truck at x,z facing h. Zero anywhere else, including on I-80 below it.
// up: the level a truck remembers where I-74 runs over Moline, see tier in sim.js
export function bridge(x, z, h = null, up = null) {
  for (const O of BRIDGES) {
    const dx = x - O.x, dz = z - O.z, s = Math.abs(dx * O.ux + dz * O.uz);
    if (s > O.end || Math.abs(dx * O.uz - dz * O.ux) > 9.5) continue;
    if (h !== null && Math.abs(Math.sin(h) * O.ux + Math.cos(h) * O.uz) < 0.7) return 0;
    const k = Math.min(1, (O.end - s) / (O.end - O.flat)); return O.top * k * k * (3 - 2 * k);
  }
  return over80(x, z, h, up); // I-80 on its own bridge, see land.js
}
// How high a truck stands there: the hill, and the bridge when it is on one.
export const deck = (x, z, h = null, up = null) => { const b = bridge(x, z, h, up); return hill(x, z, !b) + b; }; // on a bridge the ditch and the dip below it do not count

const street = (name, pts, kind = 'street', more = {}) => ({ name, pts, kind, r: 60, ...more });
const roads = [
  street('Tamarack Loop', CORNERS, 'loop', { closed: true, r: 85 }),
  // state and US routes
  street('Main St', [P(-60, 645), P(-22, 480), P(0, 414), P(0, -860), P(-14, -915), m1, m2], 'main', { r: 45, over: 'I-80' }),
  street('US 6', [P(0, 0), P(620, 0), P(2203, 0)], 'highway'),
  street('Peru St', [P(0, 0), P(-420, 12), P(-620, 110), P(-800, 170)], 'main'),
  street('Elm Pl', [P(0, -701), P(400, -701), P(490, -745), P(760, -1050)], 'highway', { label: 'US 34' }),
  street('Bureau Valley Pkwy', [P(610, 0), P(610, 235), P(632, 300), P(700, 365), P(880, 600), P(1018, 883), P(1018, 1268), P(1230, 1519), R(326, 62), R(415, 147), R(515, 227), R(640, 312), R(865, 468), R(920, 520), R(1090, 715), R(1140, 760), P(2520, 2784), P(2740, 2945), P(2920, 3010), P(3290, 3010)], 'highway', { label: 'IL 26', r: 110 }),
  street('6th St', [P(646, 314), P(612, 345), P(610, 414)], 'street', { r: 30 }),
  // east side of town, off US 6
  street('7th St', [P(680, 0), P(680, 110), P(708, 110)], 'local', { r: 24 }), street('8th St', [P(736, 0), P(736, 110), P(708, 110)], 'local', { r: 24 }),
  street('9th St', [P(792, 0), P(792, 160), P(820, 160)], 'local', { r: 24 }), street('10th St', [P(848, 0), P(848, 160), P(820, 160)], 'local', { r: 24 }), street('Marion St', [P(610, 62), P(680, 62)], 'local'),
  // Timber Ridge
  ...[['Timber Ridge Rd', 'TR'], ['Timber Ridge Rd', 'LA'], ['Timber Ridge Rd', 'LB'], ['Timber Ridge Dr', 'DR'], ['Timber Ridge Rd', 'CT'], ['E Amelia Dr', 'AM'], ['Elliott Ln', 'EL']].map(([name, id]) => street(name, [...(id === 'TR' ? [R(865, 468)] : []), ...RIDGE_ROADS[id].map(q => P(...q))], 'local', { r: id[0] === 'L' ? 5 : 30, ridge: true })), // LA and LB are the two halves of the loop at the south end
  street('Ridgefield Rd', [R(865, 468), R(878, 447), R(876, 410), R(888, 375), R(868, 348), R(835, 333), R(790, 338), R(750, 297), R(722, 294), R(682, 341)], 'local', { r: 26 }), street('Ridgefield Rd', [R(878, 447), R(965, 464), R(990, 446)], 'local', { r: 20 }),
  street('Sherwood Glen Dr', [R(637, 310), R(623, 370), R(632, 405), R(623, 440), R(623, 487), R(590, 545), R(570, 595), R(566, 640), R(592, 682)], 'local'), street('Nottingham Dr', [R(623, 487), R(632, 520), R(631, 575), R(655, 614)], 'local'), street('Saxon Dr', [R(570, 595), R(631, 572)], 'local'),
  street('Fairway Dr', [R(515, 227), R(490, 255), R(493, 320), R(502, 385), R(525, 402), R(584, 402)], 'local', { r: 26 }),
  street('Deerfield Rd', [R(515, 227), R(540, 199), R(590, 217), R(675, 214), R(740, 199), R(835, 201), R(851, 180), R(821, 121)], 'local', { r: 26 }), street('Deerfield Rd', [R(678, 214), R(693, 147)], 'local'),
  street('Timberline Rd', [R(415, 147), R(460, 104), R(520, 94), R(570, 94), R(592, 116)], 'local', { r: 26 }),
  street('I-80', I80, 'interstate', { r: 260 }),
  // Ramps are one-way: one 1 leaves I-80 and one -1 joins it, always on the right side of your half of the road.
  ...[[-265, 175], [265, 175], [-215, -175], [215, -175]].map(([i, m]) => street('I-80 ramp', i > 0 && m < 0 ? ramp(i, m) : square(i, m), 'ramp', { r: 60, one: i * m > 0 ? 1 : -1, exit: 'Exit 56', label: i > 0 ? 'I-80 East' : 'I-80 West' })),
  street('Covered Bridge Rd', [onM(235), P(-420, onM(235)[1] - TOWN.z - 6), P(-640, onM(235)[1] - TOWN.z - 10)], 'lane', { bridge: true }),
  // courthouse square
  street('Park Ave', [P(0, 175), P(62, 175), P(62, 245), P(0, 245)], 'lane', { r: 16 }), street('Park Ave', [P(0, 175), P(-62, 175), P(-62, 245), P(0, 245)], 'lane', { r: 16 }),
  street('Park Ave', [P(62, 210), P(610, 210)]), street('Park Ave', [P(-62, 210), P(-305, 210)]),
  // cross streets
  street('Thompson St', [P(-103, 414), P(610, 414)]), street('Marion St', [P(-103, 80), P(205, 80)]), street('Crown St', [P(-305, -100), P(205, -100)]),
  street('Central Ave', [P(-305, -198), P(410, -198)]), street('Farnham St', [P(-305, -303), P(205, -303)]), street('Washington St', [P(-214, -399), P(205, -399)]),
  street('Hudson St', [P(-214, -550), P(205, -550)]),
  // north and south
  street('First St', [P(-103, 414), P(-103, -550)]), street('Gosse Blvd', [P(-305, 210), P(-305, -303)]), street('Knox St', [P(-214, -303), P(-214, -550)]),
  street('Church St', [P(103, 414), P(103, -701)]), street('Euclid Ave', [P(205, 414), P(205, -701)]), street('5th St', [P(410, 414), P(410, -198)]),
];
// West of Princeton. These come last, so every road before them keeps its place in the list.
roads.push(street('IL 40', [[X45, EXIT45.z - 335], [X45, US6[0][1]]], 'highway', { over: 'I-80' }),
  ...[1, -1].flatMap(k => [[loop45, k], [long45, -k]].map(([f, one]) => street('I-80 ramp', f(k), 'ramp', { r: 24, one, exit: 'Exit 45', label: k > 0 ? 'I-80 West' : 'I-80 East' }))),
  ...[1, -1].map(side => street('Rest area', rest(side), 'ramp', { r: 60, one: 1, exit: 'Rest Area', rest: true, label: 'Rest Area' })),
  // Exit 33, US 6 and the two small towns, see towns.js
  street('IL 78', [[X33, OVER33.z - 335], [X33, -737]], 'highway', { over: 'I-80' }), ...[[330, 177], [-330, -177], [-330, 177], [330, -177]].map(([e, m]) => street('I-80 ramp', diamond(OVER33, e, m), 'ramp', { r: 60, one: e * m > 0 ? 1 : -1, exit: 'Exit 33', label: e > 0 ? 'I-80 East' : 'I-80 West' })),
  street('US 6', US6, 'highway', { r: 34, over: 'I-80' }), street('Lathrop St', LATHROP, 'highway'), ...STREETS.map(([name, kind, pts, town, label]) => street(name, pts, kind, { town, ...(town === 'Moline' ? { over: 'I-80' } : {}), ...(label ? { label } : {}) })),
  // Exit 27 and State St in Atkinson
  street('S State St', [[ATKINSON.x, ATKINSON.z], [ATKINSON.x, OVER27.z + 335]], 'highway', { over: 'I-80' }), ...[[330, 177], [-330, -177], [-330, 177], [330, -177]].map(([e, m]) => street('I-80 ramp', diamond(OVER27, e, m), 'ramp', { r: 60, one: e * m > 0 ? 1 : -1, exit: 'Exit 27', label: e > 0 ? 'I-80 East' : 'I-80 West' })),
  // Exit 19 and IL 82 in Geneseo. Here I-80 is the road on top. The ramps are as big as in life and stay on the level ground
  street('S Oakwood Ave', IL82, 'highway', { over: 'I-80', label: 'IL 82', town: 'Geneseo' }), ...[[330, 177], [-330, -177], [-330, 177], [330, -177]].map(([e, m]) => street('I-80 ramp', diamond({ x: EXIT19.x, z: on80(EXIT19.x)[1] }, e, m), 'ramp', { r: 60, one: e * m > 0 ? 1 : -1, exit: 'Exit 19', label: e > 0 ? 'I-80 East' : 'I-80 West' })),
  // Exit 10, the Big X: I-80 goes north there and I-74 south. Both are closed for now, so the road over the bridge ends at barriers
  street('Big X', [[EXIT10.x, OVER10.z - 335], [EXIT10.x, OVER10.z + 335]], 'highway', { over: 'I-80' }), ...[1, -1].flatMap(k => [-1, 1].flatMap(j => [false, true].map(long => street('I-80 ramp', leaf(k, j, long), 'ramp', { r: 24, one: k * j * (long ? 1 : -1), exit: 'Exit 10', label: k > 0 ? 'I-74 West' : 'I-80 East' })))),
  // Exit 5, the airport
  street('Airport Rd', [[EXIT5.x, OVER5.z - 300], [EXIT5.x, US6W[0][1]]], 'highway', { over: 'I-80' }), ...[[330, 177], [-330, -177], [-330, 177], [330, -177]].map(([e, m]) => street('I-80 ramp', diamond(OVER5, e, m), 'ramp', { r: 60, one: e * m > 0 ? 1 : -1, exit: 'Exit 5', label: e > 0 ? 'I-74 East' : 'I-74 West' })), street('69th Ave', US6W, 'highway', { label: 'US 6' }),
  // Exit 2, downtown Moline
  ...[[-1, EAST_FOOT], [1, WEST_FOOT]].map(([side, foot]) => street('I-80 ramp', down2(side, foot), 'ramp', { r: 60, one: -side, exit: 'Exit 2', label: 'I-74 East' })),
  ...RAMPS2.map(r => street('I-80 ramp', up2(r), 'ramp', { r: 60, one: r.side, exit: 'Exit 2', high: true, label: r.side > 0 ? 'Exit 2' : 'I-74 West' })),
  // Across the river in Bettendorf: from the end of I-74 to the overlook
  street('Overlook Dr', OVERLOOK_DR, 'main', { r: 30, rest: true }),
  // and River Dr along the river toward Davenport
  street('River Dr', RIVER_67, 'highway', { iowa: true }),
  // US 6 on from IL 40 through Wyanet to the end of Peru St in Princeton
  street('US 6', US6E, 'highway', { r: 230, east: true }),
  // the streets of the cities that have a facts file, see cities.js. They stay last, in the order of that list
  ...CITIES.flatMap(c => (c.streets || []).map(([name, pts, kind, more]) => street(name, pts, kind, { town: c.name, ...more }))));
// They lie on beds of their own through the hills, see land.js. half: to the edge of what is on it, flat: level this far
const northOf = l => { const i = l.findIndex(p => p[1] < NORTH_Z), from = i ? l.slice(i) : l.slice(0, l.findIndex(p => p[1] >= NORTH_Z)), [a, b] = i ? [l[i - 1], l[i]] : [l[from.length], l[from.length - 1]], t = (NORTH_Z - 0.01 - a[1]) / (b[1] - a[1]), edge = [a[0] + (b[0] - a[0]) * t, NORTH_Z - 0.01]; return i ? [edge, ...from] : [...from, edge]; }; // the part of a line in the hills north of Princeton
{ const by = name => roads.findLast(r => r.name === name && !r.east), way = (name, flat) => { const r = by(name); return { kind: 'road', name, line: round(r.pts, r.r), half: KIND[r.kind], flat, grade: 0.07 }; };
  lie([way('US 6', 34), way('IL 40', 13), way('IL 78', 13), way('Lathrop St', 13), { kind: 'canal', line: round(CANAL, 90), half: 13, flat: 17, grade: 0.012 }, { kind: 'rail', line: round(TRACK.slice(0, HEAD), 120), half: 6, flat: 9, grade: 0.03 }, { kind: 'rail', line: round(TRACK.slice(HEAD - 2, 1 - TAIL), 120), half: 6, flat: 9, grade: 0.03, rides: true }, { kind: 'rail', line: round(TRACK.slice(-TAIL), 120), half: 6, flat: 9, grade: 0.03 }, (() => { const r = roads.find(r => r.east); return { kind: 'road', name: 'US 6 east', line: round(r.pts, r.r), half: KIND.highway, flat: 34, grade: 0.07, home: -3420, pin: true }; })(), ...[TRACK_M, ...all('rails')].map(l => ({ kind: 'rail', line: round(l, 60), half: 6, flat: 9, grade: 0.03 })), ...[['West Bureau Creek', WEST_BUREAU], ['Big Bureau Creek', BIG_BUREAU]].map(([name, l]) => ({ kind: 'creek', name, line: round(l, 60), half: 6, flat: 12, grade: 0.06, home: 0, pin: true })), { kind: 'river', name: 'Rock River', line: round(ROCK_RIVER, 200), half: 30, flat: 36, grade: 0.012, runs: p => -25 + 6 * Math.min(1, Math.max(0, (p.x + 23700) / 1300)) },
    // north of Princeton (version 60). They begin exactly at the edge of the flat ground
    { ...way('IL 26', 13), line: northOf(way('IL 26').line), north: true, pin: true }, { kind: 'creek', name: 'Big Bureau Creek north', line: northOf(round(NORTH_CREEK, 60)), half: 6, flat: 12, grade: 0.06, north: true, pin: true },
    // and east of there (version 63)
    { ...way('US 34', 13), line: northOf(way('US 34').line), north: true, pin: true }, { ...way('La Moille Rd', 13), north: true, pin: true }, ...[['Big Bureau Creek east', BUREAU_EAST], ['Pike Creek', PIKE_CREEK]].map(([name, l]) => ({ kind: 'creek', name, line: round(l, 60), half: 6, flat: 12, grade: 0.06, north: true, pin: true }))]); }
export const OVER80 = { x: OVER6.x, z: on80(OVER6.x)[1] }; // the middle of the bridge that I-80 itself is on
// The pillars under the bridges of I-80, two under each deck. O: the bridge, a: a point on the road below, u: the way that road runs, w: how many meters beside its middle the row stands
const row = (O, a, u, w) => [-17.5, -8.5, 8.5, 17.5].map(o => {
  const at = t => [a[0] - u[0] * t + u[1] * w, a[1] - u[1] * t - u[0] * w];
  let lo = 0, hi = 400; const up = offset(...at(hi)) > offset(...at(lo)) ? 1 : -1; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if ((offset(...at(m)) - o) * up > 0) hi = m; else lo = m; } const [x, z] = at(lo); return { x, z, o, h: Math.atan2(u[0], u[1]), O };
});
export const PIERS = [...(() => { const i = US6.findIndex(q => q[0] < OVER6.x), u = unit(US6[i], US6[i - 1]); return row(OVER6, US6[i - 1], u, 12.5); })(), // one row, 12.5 m north of US 6, between it and the tracks
  ...[13, -13].flatMap(w => row(OVER19, [GENESEO.x, GENESEO.z + 200], [0, 1], w)), // one on each side of IL 82
  ...[-22.75, 0, 22.75].flatMap(w => { const p = beside(ROCK.x, -150), q = beside(ROCK.x, 150), u = unit([p.x, p.z], [q.x, q.z]); return row(ROCK, [p.x, p.z], u.map(v => -v), w); }), // three rows in the Rock River
  // Under I-74 in Moline and in the river: a row about every 28 m, moved or left out where a street, the tracks or the channel under the arches is (version 54). The feet of the arches are drawn in arches.js
  ...(() => { const ways = [...roads.filter(r => r.town === 'Moline' || r.exit === 'Exit 2' && !r.high).map(r => [round(r.pts, r.r), KIND[r.kind] + 4.5]), [round(TRACK_M, 60), 9]], clear = (f, far = 0, across = [-17.5, -8.5, 8.5, 17.5]) => across.every(o => { const p = beside(f, o); return ways.every(([l, w]) => l.every((q, i) => { if (!i) return true; const a = l[i - 1], dx = q[0] - a[0], dz = q[1] - a[1], t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p.x - a[0] - dx * t, p.z - a[1] - dz * t) > w + far; })); }), out = [];
    for (let s = -62; s < 905; s += 28) { if (s > 652 && s < 792) continue; const d = [0, 4, -4, 8, -8, 12, -12].find(d => clear(EXIT2.x - s - d)); if (d === undefined) continue; const f = EXIT2.x - s - d, { h } = beside(f, 0); for (const o of [-17.5, -8.5, 8.5, 17.5]) { const p = beside(f, o); out.push({ x: p.x, z: p.z, o, h: h + Math.PI / 2, O: OVER74, f }); } } for (const r of RAMPS2) for (let s = r.foot + 10, last = 0; s < r.to; s++) { const c = mid2(r, s), f = EXIT2.x - s; if (top2(r, s) - hill(beside(f, 0).x, beside(f, 0).z) < SHUT + 0.8 || c < 29 || s - last < 24 || !clear(f, 0, [r.side * c - 2.6, r.side * c + 2.6])) continue; last = s; const p = beside(f, r.side * c); out.push({ x: p.x, z: p.z, o: r.side * c, h: p.h + Math.PI / 2, O: OVER74, f, r }); } return out; })()]; // r: one in the middle of a raised ramp

/* ---------- find crossings and split the roads into a network ---------- */
export const NODES = [], EDGES = [];
{
  const lines = roads.map(r => ({ r, p: round(r.pts, r.r, r.closed), cuts: [] }));
  const near = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), x = a[0] + dx * t, z = a[1] + dz * t; return { t, x, z, d: Math.hypot(p[0] - x, p[1] - z) }; };
  for (const l of lines) { l.s = [0]; for (let i = 1; i < l.p.length; i++) l.s.push(l.s[i - 1] + Math.hypot(l.p[i][0] - l.p[i - 1][0], l.p[i][1] - l.p[i - 1][1])); l.len = l.s.at(-1); l.box = [0, 1].map(k => [Math.min(...l.p.map(q => q[k])) - 10, Math.max(...l.p.map(q => q[k])) + 10]); }
  const apart = (a, b) => [0, 1].some(k => a.box[k][0] > b.box[k][1] || b.box[k][0] > a.box[k][1]);
  for (const a of lines) for (const b of lines) {
    if (a === b || apart(a, b)) continue;
    if (!a.r.closed) for (const end of [0, a.p.length - 1]) { // a road that ends on another road joins it
      let best = null; for (let j = 1; j < b.p.length; j++) { const q = near(a.p[end], b.p[j - 1], b.p[j]); if (q.d < 9 && (!best || q.d < best.d)) best = { ...q, s: b.s[j - 1] + (b.s[j] - b.s[j - 1]) * q.t }; }
      if (best) b.cuts.push([best.s, best.x, best.z]);
    }
    if (a.r.high || b.r.high || lines.indexOf(a) > lines.indexOf(b) || a.r.over === b.r.name || b.r.over === a.r.name) continue;
    for (let i = 1; i < a.p.length; i++) for (let j = 1; j < b.p.length; j++) { const q = cut(a.p[i - 1], a.p[i], b.p[j - 1], b.p[j]); if (q && q.t >= 0 && q.t <= 1 && q.u >= 0 && q.u <= 1) { const x = a.p[i - 1][0] + (a.p[i][0] - a.p[i - 1][0]) * q.t, z = a.p[i - 1][1] + (a.p[i][1] - a.p[i - 1][1]) * q.t; a.cuts.push([a.s[i - 1] + (a.s[i] - a.s[i - 1]) * q.t, x, z]); b.cuts.push([b.s[j - 1] + (b.s[j] - b.s[j - 1]) * q.u, x, z]); } }
  }
  const node = (x, z) => { let n = NODES.find(q => Math.hypot(q.x - x, q.z - z) < 10); if (!n) { n = { i: NODES.length, x, z, edges: [] }; NODES.push(n); } return n; };
  for (const l of lines) for (const c of l.cuts) node(c[1], c[2]);
  for (const l of lines) {
    const cuts = [[0, ...l.p[0]], ...l.cuts, [l.len, ...l.p.at(-1)]].sort((a, b) => a[0] - b[0]).filter((c, i, all) => !i || c[0] - all[i - 1][0] > 10);
    if (l.len - cuts.at(-1)[0] > 0.1) cuts[cuts.length - 1] = [l.len, ...l.p.at(-1)];
    if (l.r.closed && l.cuts.length) { cuts.pop(); cuts.shift(); cuts.push([cuts[0][0] + l.len, cuts[0][1], cuts[0][2]]); } if (0) cuts.shift();
    const at = s0 => { const s = s0 > l.len ? s0 - l.len : s0; let i = 1; while (i < l.s.length - 1 && l.s[i] < s) i++; const k = (s - l.s[i - 1]) / (l.s[i] - l.s[i - 1] || 1); return { x: l.p[i - 1][0] + (l.p[i][0] - l.p[i - 1][0]) * k, z: l.p[i - 1][1] + (l.p[i][1] - l.p[i - 1][1]) * k }; };
    for (let i = 1; i < cuts.length; i++) {
      const a = node(cuts[i - 1][1], cuts[i - 1][2]), b = node(cuts[i][1], cuts[i][2]), s0 = cuts[i - 1][0], s1 = cuts[i][0], n = Math.max(2, Math.round((s1 - s0) / 4)), pts = [];
      for (let k = 0; k <= n; k++) pts.push(at(s0 + (s1 - s0) * k / n));
      pts[0] = { x: a.x, z: a.z }; pts[n] = { x: b.x, z: b.z };
      let s = 0; pts.forEach((q, k) => { if (k) s += Math.hypot(q.x - pts[k - 1].x, q.z - pts[k - 1].z); q.s = s; });
      const e = { i: EDGES.length, a, b, pts, len: s, name: l.r.name, label: l.r.label || l.r.name, kind: l.r.kind, half: KIND[l.r.kind], bridge: l.r.bridge, ridge: l.r.ridge, town: l.r.town, one: l.r.one, exit: l.r.exit, rest: l.r.rest, east: l.r.east, high: l.r.high };
      if (e.kind === 'interstate' && Math.max(a.x, b.x) < EXIT10.x + 15) e.name = e.label = 'I-74'; // the same road, but I-80 turns off at the Big X
      EDGES.push(e); a.edges.push(e); b.edges.push(e);
    }
  }
}

/* ---------- nearest road, using a grid so it stays quick ---------- */
// How far off the pavement a point is, d meters from the middle of a road. I-80 west of town has grass in the middle
const beyond = (e, d, x, z) => { if (e.kind !== 'interstate') return d - e.half; const m = medianAt(x, z); return Math.max(d - m * 1.5 - e.half, m - d); }; // and a paved shoulder, 3 m wide

// A ramp meets I-80 at a crossing in its middle, because that is how the network is joined. Beside that point it stays in the right lane, so nobody drives over the grass
for (const e of EDGES) if (e.kind === 'ramp') { const side = Math.sign(from80(e.pts[e.pts.length >> 2].x, e.pts[e.pts.length >> 2].z)), end = Math.sign(from80(e.pts.at(-1 - (e.pts.length >> 2)).x, e.pts.at(-1 - (e.pts.length >> 2)).z)); e.pts.forEach((p, i) => { if (!i || i === e.pts.length - 1) return; const m = median(p.x) + 5.5; if (Math.abs(from80(p.x, p.z)) < m) [p.x, p.z] = on80(spot80(p.x, p.z), (i < e.pts.length / 2 ? side : end) * m); }); e.pts.forEach((p, i) => { p.s = i ? e.pts[i - 1].s + Math.hypot(p.x - e.pts[i - 1].x, p.z - e.pts[i - 1].z) : 0; }); e.len = e.pts.at(-1).s; }
// near: added to the distance when looking for the road a point is on. An exit lane runs right beside I-80, and this puts the border between them on the painted line, 11 m from the middle. The grass in the middle of I-80 is not part of the distance
const beside80 = c => Math.max(4, (c < 8.8 ? 11.6 : 10.6) - Math.abs(c - 11)); // c: how far the middle of the ramp is from the middle of its half of I-80
for (const e of EDGES) if (e.high) for (const p of e.pts) p.air = Math.abs(from80(p.x, p.z)) < DECK || (ramp2(p.x, p.z)?.lift ?? 0) >= LOW; // on a raised ramp, where only a truck on the upper level can be
for (const e of EDGES) for (const p of e.pts) p.near = e.kind === 'ramp' ? beside80(Math.abs(from80(p.x, p.z)) - median(p.x)) : e.kind === 'interstate' ? -medianAt(p.x, p.z) : 0;

const CELL = 50, grid = new Map(), key = (i, j) => i * 100003 + j;
for (const e of EDGES) e.pts.forEach((p, k) => { const c = key(Math.floor(p.x / CELL), Math.floor(p.z / CELL)); (grid.get(c) || grid.set(c, []).get(c)).push([e, k]); });
export function nearestRoad(x, z, h = null, line = 0, up = null) { // up: the level of the truck, so one on a street below I-74 is never told that it is on the bridge // line: how much to favor the road the truck is lined up with
  const i = Math.floor(x / CELL), j = Math.floor(z / CELL); let best = null, score = 1e9; const level = typeof up === 'number' && x < -24000 && stacked(x, z) ? up === 1 : null;
  const look = r => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (r > 1 && Math.max(Math.abs(a), Math.abs(b)) < r) continue; for (const [e, k] of grid.get(key(i + a, j + b)) || []) { const p = e.pts[k]; if (level !== null && level !== (e.kind === 'interstate' || !!e.high) || level === null && p.air && up === 0) continue; let d = Math.hypot(p.x - x, p.z - z); if (p.near) d = Math.abs(d + p.near); if (d > score) continue; if (h !== null) { const q = e.pts[k ? k - 1 : 1], l = Math.hypot(p.x - q.x, p.z - q.z) || 1, along = Math.abs((p.x - q.x) * Math.sin(h) + (p.z - q.z) * Math.cos(h)) / l; if (line) d += line * (1 - along); else if (along < 0.6) d += 9; } if (d < score) { score = d; best = [e, k]; } } } };
  look(1); for (let r = 2; !best && r < 60; r++) look(r);
  if (!best) return { e: EDGES[0], off: 0, d: 1e4, over: 1e4, x: EDGES[0].pts[0].x, z: EDGES[0].pts[0].z };
  const [e, k] = best; let out = null;
  for (const m of [k, k + 1]) { const a = e.pts[m - 1], b = e.pts[m]; if (!a || !b) continue; const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))), px = a.x + dx * t, pz = a.z + dz * t, d = Math.hypot(x - px, z - pz); if (!out || d < out.d) { const l = Math.hypot(dx, dz) || 1; out = { e, k: m, off: a.s + (b.s - a.s) * t, d, over: beyond(e, d, px, pz), x: px, z: pz, dx: dx / l, dz: dz / l }; } }
  return out;
}

/* ---------- routes ---------- */
// A way along a road is e.i * 2, plus 1 when driving from a to b. A way matters, not only a crossing, because ramps are one-way and I-80 is left and joined only on the right.
const plans = new Map(), way = (e, d) => e.i * 2 + (d > 0 ? 1 : 0); let before = null;
const may = (e, d, q, qd) => { // may a truck that comes in on e go on along q?
  if (q.bridge || (q.one && q.one !== qd)) return false; if (q === e && e.kind === 'interstate' && (qd > 0 ? q.a : q.b).edges.filter(k => k.kind === 'interstate').length > 1) return false; /* no turning around in the middle of a highway, only where it ends (version 55) */ if (!(q.one && e.kind === 'interstate') && !(e.one && q.kind === 'interstate')) return true;
  const b = bendOf(e, d, q, qd); return b < 0.1 && b > -1.6;
};
const bendOf = (e, d, q, qd) => { const inn = heading(e, d > 0 ? e.len : 0, d, -1), out = heading(q, qd > 0 ? 0 : q.len, qd, 1); return Math.atan2(Math.sin(out - inn), Math.cos(out - inn)); };
const HARD = { street: 1.35, lane: 1.8, local: 1.6 }, dear = e => e.rest ? 1.8 : HARD[e.kind] || 1, AROUND = 4000, FAR_WEST = -9300;
// US 6 is shorter than I-80 for many trips, but the owner wants it only for Wyanet and Sheffield (December 31, 2026): I-80 is the way between Princeton and Annawan, Atkinson and Geneseo. AROUND: what the piece of US 6 that would lead around I-80 costs more, in meters
const shun = (e, d, place) => place.ix < FAR_WEST ? (e.east && Math.max(e.a.x, e.b.x) > -4000 || (d && e.name === 'US 6' && !e.east && e.a.x === EXIT45.x) ? AROUND : 0) : place.ix > -3390 && ((e.exit === 'Exit 45' && e.one === 1) || (e.name === 'US 6' && Math.min(e.a.x, e.b.x) < FAR_WEST && Math.max(e.a.x, e.b.x) > FAR_WEST)) ? AROUND : 0;
// // roads the directions would rather not take. A rest area is only for going there
export function plan(place) { // from the end of every way to a place that has .e and .off: the meters, the cost, and the way to take next
  if (plans.has(place.id)) return plans.get(place.id);
  if (!before) { before = EDGES.flatMap(() => [[], []]); for (const n of NODES) for (const e of n.edges) for (const q of n.edges) { const d = e.b === n ? 1 : -1, qd = q.a === n ? 1 : -1; if (may(e, d, q, qd)) before[way(q, qd)].push(way(e, d)); } } // which ways can lead into a way
  const cost = before.map(() => Infinity), dist = before.map(() => Infinity), via = before.map(() => null), todo = new Set();
  const set = (e, d, c, m) => { for (const w of before[way(e, d)]) if (c < cost[w]) { cost[w] = c; dist[w] = m; via[w] = { e, d }; if (!EDGES[w >> 1].bridge) todo.add(w); } };
  set(place.e, 1, place.off, place.off); set(place.e, -1, place.e.len - place.off, place.e.len - place.off);
  while (todo.size) { let n = -1; for (const w of todo) if (n < 0 || cost[w] < cost[n]) n = w; todo.delete(n); const e = EDGES[n >> 1]; set(e, n & 1 ? 1 : -1, cost[n] + e.len * dear(e) + 18 + shun(e, n & 1, place), dist[n] + e.len); }
  const out = { dist, cost, via, place }; plans.set(place.id, out); return out;
}
// The closest point of one road, like nearestRoad.
function onto(e, x, z) {
  let out = null; for (let k = 1; k < e.pts.length; k++) { const a = e.pts[k - 1], b = e.pts[k], dx = b.x - a.x, dz = b.z - a.z, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))), px = a.x + dx * u, pz = a.z + dz * u, d = Math.hypot(x - px, z - pz), l = Math.hypot(dx, dz) || 1; if (!out || d < out.d) out = { e, k, off: a.s + (b.s - a.s) * u, d, over: beyond(e, d, px, pz), x: px, z: pz, dx: dx / l, dz: dz / l }; }
  return out;
}
// A truck that has just reached an exit still counts as on I-80, so the exit is offered until it is clearly behind. Without this the sign would call it missed right as you take it.
const BESIDE = 15;
function taking(n, t, p) {
  if (n.e.one && n.over > 2 && (n.off < 14 || n.e.len - n.off < 14)) { // half way around a corner a truck can line up with a ramp on the far side that it is not on: then it is on one of the other roads there
    const c = n.off < 14 ? n.e.a : n.e.b; let best = n, score = 1e9; for (const e of c.edges) if (e !== n.e) { const q = onto(e, t.x, t.z), k = q.d + 25 * (1 - Math.abs(Math.sin(t.h) * q.dx + Math.cos(t.h) * q.dz)); if (k < score) { score = k; best = q; } } return best;
  }
  if (n.e.kind !== 'interstate') return n; const d = Math.sin(t.h) * n.dx + Math.cos(t.h) * n.dz > 0 ? 1 : -1, from = d > 0 ? n.e.a : n.e.b, past = d > 0 ? n.off : n.e.len - n.off; if (past > 215) return n; // as long as an exit lane
  for (const e of from.edges) if (e.one === 1 && from.edges.some(q => q !== n.e && q.kind === 'interstate' && may(q, q.b === from ? 1 : -1, e, 1))) {
    const q = onto(e, t.x, t.z); if (q.d < BESIDE && (e.len - q.off) * dear(e) + shun(e, 1, p.place) + p.cost[way(e, 1)] < (d > 0 ? n.e.len - n.off : n.off) + p.cost[way(n.e, d)]) return q;
  }
  return n;
}
function start(t, place) { // where the truck is on the road, and which way to go from there
  const p = plan(place), { dist, cost, via } = p, n = taking(nearestRoad(t.x, t.z, t.h, 60, t.up), t, p), face = Math.sin(t.h) * n.dx + Math.cos(t.h) * n.dz, wrong = f => (face * f < -0.35 ? n.e.kind === 'interstate' && n.x < -23100 ? 3 * AROUND : 90 : 0) /* no turning around on I-74 by the cities: it is raised, so go around by Exit 5 or River Dr, up to 8 km */ + (n.e.one && n.e.one !== f ? 400 : 0), l = way(n.e, -1), r = way(n.e, 1); // the wrong way down a ramp only when there is hardly another
  const ways = [{ dir: -1, left: n.off + dist[l], cost: n.off + cost[l] + wrong(-1) }, { dir: 1, left: n.e.len - n.off + dist[r], cost: n.e.len - n.off + cost[r] + wrong(1) }];
  if (n.e === place.e) { const gap = place.off - n.off, dir = Math.sign(gap) || 1; ways.push({ dir, left: Math.abs(gap), cost: Math.abs(gap) + wrong(dir), direct: true }); }
  ways.sort((a, b) => a.cost - b.cost);
  return { n, via, ...ways[0], back: face * ways[0].dir < -0.35 && n.over < 6, steady: n.over < 2 && Math.abs(face) > 0.85 };
}
const onward = (e, d, via) => { const q = via[way(e, d)]; return q && { ...q, s: q.d > 0 ? 0 : q.e.len, bend: bendOf(e, d, q.e, q.d) }; }; // the road after this crossing, and how sharp the turn onto it is. Left is above zero
// An exit is always named, however gently it leaves.
const turnOf = (e, q, gone) => Math.abs(q.bend) > 0.45 || (q.e.one && e.kind === 'interstate') ? { in: gone, side: q.bend > 0 ? 'Left' : 'Right', on: q.e.kind === 'ramp' && e.kind === 'interstate' ? q.e.exit : q.e.label, bend: q.bend } : null;
export function route(t, place) {
  const { n, via, dir, left, direct, back } = start(t, place);
  // walk along the route to find the point to aim at and the next turn
  let e = n.e, d = dir, s = n.off, gone = 0, aim = null, turn = null;
  const AHEAD = 30 + Math.abs(t.v || 0) * 1.1;
  for (let hop = 0; hop < 30; hop++) {
    const last = direct || (hop && e === place.e && Math.abs(gone + Math.abs(place.off - s) - left) < 40), stop = last ? place.off : d > 0 ? e.len : 0, run = Math.abs(stop - s);
    if (!aim && gone + run >= AHEAD) aim = along(e, s + d * (AHEAD - gone));
    if (last) break;
    gone += run; const q = onward(e, d, via); if (!q) break;
    turn ||= turnOf(e, q, gone); ({ e, d, s } = q);
    if (aim && (turn || gone > 900)) break;
  }
  return { left, dir, aim: aim || { x: place.ix, z: place.iz }, turn, back, road: n.e.label };
}
// The whole way there, for the sign and the maps: every turn, and every stretch of road with the meters where it begins and ends.
export function path(t, place) {
  const { n, via, dir, left, direct, back, steady } = start(t, place), turns = [], legs = []; let e = n.e, d = dir, s = n.off, gone = 0;
  for (let hop = 0; hop < 200; hop++) {
    const last = direct || (hop && e === place.e && Math.abs(gone + Math.abs(place.off - s) - left) < 40), stop = last ? place.off : d > 0 ? e.len : 0;
    legs.push({ e, d, from: s, to: stop }); if (last) break;
    gone += Math.abs(stop - s); const q = onward(e, d, via); if (!q) break;
    const turn = turnOf(e, q, gone); if (turn) turns.push(turn); ({ e, d, s } = q);
  }
  return { left, back, steady, road: n.e.label, turns, legs };
}
function along(e, s) { s = Math.max(0, Math.min(e.len, s)); let i = 1; while (i < e.pts.length - 1 && e.pts[i].s < s) i++; const a = e.pts[i - 1], b = e.pts[i], k = (s - a.s) / (b.s - a.s || 1); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; }
const heading = (e, s, d, side) => { const p = along(e, s), q = along(e, s + d * side * 14); return side > 0 ? Math.atan2(q.x - p.x, q.z - p.z) : Math.atan2(p.x - q.x, p.z - q.z); };
export const distance = (a, b) => { if (a.e === b.e) return Math.abs(a.off - b.off); const p = plan(b), l = way(a.e, -1), r = way(a.e, 1), on = a.e.len - a.off; return a.off + p.cost[l] < on + p.cost[r] ? a.off + p.dist[l] : on + p.dist[r]; };
