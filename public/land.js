// The ground west of Princeton: how high it is at any point. No graphics. Shared by phone and server. The facts are in west.js, plains.js puts trees and farms on it, prairie.js draws it.
// East of EDGE everything is flat at 0, as Princeton always was. The hills are where they are in life. The owner wants them easy to notice, larger than their real grade (December 31, 2026), so they are taller too, see UP.
import { EXIT10, EXIT19, EXIT2, EXIT27, EXIT33, EXIT45, EXIT5, OVER6, OVER74, REST, ROCK, overAt } from './west.js';
import { PADS } from './towns.js';
import { CITY_GRID, EAST_GRID, GRID, NORTH_GRID } from './heights.js';
import { CITY_Y, WATER_Y, afloat } from './moline.js';
import { bridged } from './cities.js';
export const EDGE = -3380, END = -26884, TURN = -23699; // where the flat part ends (also the edge of a map square), and where the highway ends. TURN: east of here a place on the highway is its x. West of here the road turns north, so it is counted in meters along the road instead, on from the same number (it is a whole slab, see prairie.js)
// The land also has height north of Princeton (version 60): north of NORTH_Z, as far east as EAST_X (version 63: past Sublette, it was -1300). Both are edges of a map square. Everything about the hills asks wilds, never x < EDGE alone
export const NORTH_Z = -1820, EAST_X = 3380, wilds = (x, z) => x < EDGE || (z < NORTH_Z && x < EAST_X);
export const UP = 2.4, MOST = 24; // gentle rises are 2.4 times as tall as in life, and nothing gets much over MOST meters up or down, so the deep valleys stay about as they are
export const FLAT = 21, SIDE = 82; // meters from the middle of I-80: level up to here, and from here on the land is as it was. In between are the ditch and the slope
export const STEEP = 0.075; // the steepest I-80 gets. Real interstates stop at about 0.04
export const MEDIAN = 6; // half of the grass between the two directions of I-80
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// Half of the grass in the middle of I-80 at x. 0 in Princeton, where both directions share one road. medianAt: the same for a point of the map
export const median = x => x > -3400 ? 0 : MEDIAN * smooth((-3400 - x) / 240) * smooth((x - END - 48) / 56); // and it closes again at the landing in Bettendorf, where the road ends

/* the real land, smooth between the measured points */
const curve = (a, b, c, d, k) => b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
let wildX = NaN, wildZ = NaN, wildY = 0;
export function wild(x, z) { if (x !== wildX || z !== wildZ) { wildY = measured(x, z); wildX = x; wildZ = z; } return wildY; }
function measured(x, z) { // around the cities the land is half size, so it has points of its own. It goes over from one to the other near the brow of the bluff
  const k = x < -23100 && z < -4080 ? smooth((-23100 - x) / 300) * smooth((-4080 - z) / 150) : 0; return k <= 0 ? read(GRID, x, z) : k >= 1 ? read(CITY_GRID, x, z) : read(GRID, x, z) * (1 - k) + read(CITY_GRID, x, z) * k;
}
// North of Princeton the heights are the real ones, not taller and with no limit: the climb to Ohio is 70 m, and at a quarter of the distance that is four times as steep as in life already (the owner approved it January 1, 2027)
let northX = NaN, northZ = NaN, northY = 0;
export function north(x, z) { if (x !== northX || z !== northZ) { northY = upNorth(x, z); northX = x; northZ = z; } return northY; }
function upNorth(x, z) { const g = smooth((z + 2200) / 119) * smooth((-2600 - x) / 150); return g <= 0 ? read(NORTH_GRID, x, z, true) : g >= 1 ? read(GRID, x, z, true) : read(NORTH_GRID, x, z, true) * (1 - g) + read(GRID, x, z, true) * g; } // GRID knows only the part by the creek
const ours = (x, z) => smooth((-2200 - z) / 200) * smooth((x + 4700) / 500); // 0 to 1: west of EDGE, how much the real heights count. Nobody gets there, and the land beside I-80 stays as it is
const eastern = (x, z) => { const k = smooth((x + 1572) / 200); return k <= 0 ? north(x, z) : k >= 1 ? read(EAST_GRID, x, z, true) : north(x, z) * (1 - k) + read(EAST_GRID, x, z, true) * k; }; // from one list of heights to the other. north stays as it was for the windmills seen from IL 26
function upland(x, z) { if (x < EDGE) return north(x, z) * ours(x, z); return eastern(x, z) * smooth((NORTH_Z - z) / 170) * smooth((EAST_X - x) / 300) * Math.max(smooth((x - EDGE) / 170), ours(x, z)); } // it comes up from 0 along Princeton
function read(GRID, x, z, real = false) {
  const { rows, step } = GRID, W = rows[0].length, H = rows.length, u = Math.max(0, Math.min(W - 1.001, (x - GRID.x) / step)), v = Math.max(0, Math.min(H - 1.001, (z - GRID.z) / step)), i = Math.floor(u), j = Math.floor(v), at = (a, b) => rows[Math.max(0, Math.min(H - 1, b))][Math.max(0, Math.min(W - 1, a))];
  const row = b => curve(at(i - 1, b), at(i, b), at(i + 1, b), at(i + 2, b), u - i); const y = curve(row(j - 1), row(j), row(j + 1), row(j + 2), v - j) / 10; return real ? y : Math.tanh(y * UP / MOST) * MOST;
}

/* I-80, and I-74 after it, looked up by x as far as TURN and by the meters along the road from there. Every x below that is handed to line, slant, beside, rise, median and so on is such a place. For a point of the map use foot(x, z) or spot80(x, z) */
const STEP = 4, N = Math.ceil((EDGE - END) / STEP) + 1, mid = new Float64Array(N), lean = new Float64Array(N), high = new Float64Array(N), east = new Float64Array(N), BACK = Math.ceil((TURN - END) / STEP); let laid = false;
const look = (list, x) => { const k = Math.max(0, Math.min(N - 1.001, (x - END) / STEP)), i = Math.floor(k); return list[i] + (list[i + 1] - list[i]) * (k - i); };
// Where the ground is leveled wider than usual, for ramps and yards: the middle, how far to both sides along I-80 it is level, over how many meters that ends, and how wide.
export const LEVEL = [{ x: EXIT45.x, long: 345, fade: 160, wide: 340, lanes: [-760, 40] }, { x: EXIT33.x, long: 270, fade: 160, wide: 340, lanes: [-445, 445] }, { x: EXIT27.x, long: 270, fade: 160, wide: 340, lanes: [-445, 445], y: -11 }, { x: EXIT19.x, long: 290, fade: 160, wide: 360, lanes: [-445, 445], y: -8 }, { x: EXIT10.x, long: 345, fade: 160, wide: 340, lanes: [-760, 760] }, { x: EXIT5.x, long: 270, fade: 160, wide: 340, lanes: [-445, 445] }, { x: REST, long: 135, fade: 95, wide: 145, lanes: [-345, 345] }, { x: EXIT2.x, long: 455, fade: 80, wide: 95, lanes: [-3000, 445], slope: true }]; // lanes: how far the exit lanes reach, to the west and to the east. y: the height, when the land in the middle would not do: Atkinson lies in the valley and its exit on the hill above it, and both are on one level here. It also has to be high enough that the hills beside it, at STEEP, do not reach into the level part, or the crossing road is tilted and grass covers its edge
const MOLINE = LEVEL.find(q => q.slope); // slope: level from side to side only. The road goes on down the bluff there, and the ramps beside it lie as high as it does
const BLUFF = { from: EXIT2.x + 100, to: EXIT2.x + 555, y: 12 }; // the way down into Moline: one steady slope, from the brow to the town. The real land has a dip half way
const CALM = [{ x: EXIT2.x + 625, long: 70, fade: 90, y: BLUFF.y }, { x: OVER6.x, long: 45, fade: 150 }, { x: ROCK.x, long: 60, fade: 110 }]; // where I-80 runs level because its bridge is there, without leveling the land beside it
const near = (q, x) => 1 - smooth((Math.abs(x - q.x) - q.long) / q.fade);
// roads.js hands over the line it draws I-80 along, once.
export function lay(pts) {
  const first1 = pts.findLastIndex(p => p[0] < TURN) + 1, l = pts.slice(first1 - 1); let j = 1; // pts: from west to east
  for (let i = 0; i < N; i++) east[i] = END + i * STEP; { const q = pts[first1 - 1], r = pts[first1], k = (TURN - q[0]) / (r[0] - q[0]), way = [[TURN, q[1] + (r[1] - q[1]) * k], ...pts.slice(0, first1).reverse()]; let n = 1, s0 = 0, d = Math.hypot(way[1][0] - way[0][0], way[1][1] - way[0][1]); // back along the road from TURN
    for (let i = BACK - 1; i >= 0; i--) { const s = TURN - (END + i * STEP); while (n < way.length - 1 && s0 + d < s) { s0 += d; n++; d = Math.hypot(way[n][0] - way[n - 1][0], way[n][1] - way[n - 1][1]); } const t = (s - s0) / (d || 1); east[i] = way[n - 1][0] + (way[n][0] - way[n - 1][0]) * t; mid[i] = way[n - 1][1] + (way[n][1] - way[n - 1][1]) * t; } } for (let i = BACK; i < N; i++) { const x = END + i * STEP; while (j < l.length - 1 && l[j][0] < x) j++; const a = l[j - 1], b = l[j]; mid[i] = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); }
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2); lean[i] = Math.atan2(mid[b] - mid[a], east[b] - east[a]); }
  // The road is never as steep as the land: it cuts through the tops and stands on a bank in the valleys, at most STEEP, and then it is rounded off.
  const raw = [...mid].map((z, i) => { const x = END + i * STEP; return wild(east[i], z) * smooth((EDGE - x) / 170); }), g = STEEP * STEP, soft = (l, r) => i => { let s = 0, n = 0; for (let k = -Math.ceil(r * 2.5); k <= r * 2.5; k++) { const w = Math.exp(-k * k / (2 * r * r)); s += l[Math.max(0, Math.min(N - 1, i + k))] * w; n += w; } return s / n; }, first = soft(raw, 14);
  const want = raw.map((_, i) => { let y = first(i); for (const q of [...LEVEL.filter(q => !q.slope), ...CALM]) { const k = near(q, END + i * STEP); if (k > 0) y += ((q.y ?? first(Math.round((q.x - END) / STEP))) - y) * k; } const f = END + i * STEP; return f < BLUFF.to ? CITY_Y + (BLUFF.y - CITY_Y) * Math.max(0, (f - BLUFF.from) / (BLUFF.to - BLUFF.from)) : y; }), up = [...want], down = [...want];
  for (let i = 1; i < N; i++) { up[i] = Math.max(up[i], up[i - 1] - g); down[i] = Math.min(down[i], down[i - 1] + g); } for (let i = N - 2; i >= 0; i--) { up[i] = Math.max(up[i], up[i + 1] - g); down[i] = Math.min(down[i], down[i + 1] + g); }
  const last = soft(up.map((v, i) => (v + down[i]) / 2), 7); for (let i = 0; i < N; i++) { const most = g * (Math.hypot(N - 1 - i, 12) - 12); high[i] = Math.max(-most, Math.min(most, last(i))); } // it leaves Princeton at 0
  laid = true;
}
export const line = x => look(mid, x), slant = x => look(lean, x); // the middle of I-80 at x, and how far it is turned there
// A place beside I-80: x along the map, o meters to the south of its middle (north is below 0). h: the way I-80 runs there, to the east
export const beside = (x, o) => { const a = slant(x); return { x: (x < TURN ? look(east, x) : x) - Math.sin(a) * o, z: line(x) + Math.cos(a) * o, h: Math.PI / 2 - a }; };
// How far south of the middle of I-80 a point is.
// West of TURN: the closest point of the road. o: how far to its right when driving east, f: the place along it
const ROOM80 = 60, coarse = new Map(); let lastX = NaN, lastZ = NaN, last80 = null;
function close80(x, z) {
  if (x === lastX && z === lastZ) return last80; const d2 = i => (east[i] - x) ** 2 + (mid[i] - z) ** 2, k = Math.floor(x / ROOM80) * 100003 + Math.floor(z / ROOM80); let c = coarse.get(k);
  if (c === undefined) { const X = (Math.floor(x / ROOM80) + 0.5) * ROOM80, Z = (Math.floor(z / ROOM80) + 0.5) * ROOM80; let m = Infinity; for (let i = 0; i < BACK + 40; i += 5) { const d = (east[i] - X) ** 2 + (mid[i] - Z) ** 2; if (d < m) { m = d; c = i; } } coarse.set(k, c); }
  while (c > 0 && d2(c - 1) < d2(c)) c--; while (c < N - 2 && d2(c + 1) < d2(c)) c++;
  let out = null; for (const i of [c - 1, c]) { if (i < 0) continue; const ux = (east[i + 1] - east[i]) / STEP, uz = (mid[i + 1] - mid[i]) / STEP, t = (x - east[i]) * ux + (z - mid[i]) * uz, in0 = i ? Math.max(0, t) : t, s = Math.min(STEP, in0), o = (z - mid[i]) * ux - (x - east[i]) * uz, d = Math.hypot(o, t - s); if (!out || d < out.d - 1e-9) out = { o, f: END + i * STEP + s, d }; }
  lastX = x; lastZ = z; return last80 = out;
}
export const offset = (x, z) => { if (x < TURN) return close80(x, z).o; const o = (z - line(x)) * Math.cos(slant(x)), x2 = x + Math.sin(slant(x)) * o; return (z - line(x2)) / Math.cos(slant(x2)) * (1 - Math.sin(slant(x2)) ** 2) + (x - x2) * -Math.sin(slant(x2)); };
// The point of I-80 a place lies beside, as x along the map, and how high the road is there without its bridge
export const foot = (x, z, o = offset(x, z)) => { if (x < TURN) return close80(x, z).f; let f = x + Math.sin(slant(x)) * o; f = x + Math.sin(slant(f)) * o; return f; }, road80 = x => look(high, x);

// The place along the highway a point belongs to: just its x as far as TURN. gap80: about how far away the highway is, quick
export const spot80 = (x, z) => x < TURN ? close80(x, z).f : x, gap80 = (x, z) => x < TURN ? Math.abs(close80(x, z).o) : Math.abs(z - line(x)), medianAt = (x, z) => median(spot80(x, z));

/* I-80 on a bridge of its own: over US 6 and the railroad, and over IL 82 at Exit 19 (OVERS in west.js). The ground stays low there: the banks and the two decks are added on top, like at the other bridges */
// I-74 over Moline and the river (OVER74): the height of the road itself. s: meters north of 7th Ave. It leaves the slope of the bluff before Exit 2, stays up over the streets, climbs a little to the arches and comes down in Bettendorf
const soft2 = (a, b) => (a + b) / 2 + Math.hypot((a - b) / 2, 0.35), ARCH_S = 721;
export const deck74 = x => { const s = EXIT2.x - x, hill = CITY_Y + (BLUFF.y - CITY_Y) * Math.max(0, (x - BLUFF.from) / (BLUFF.to - BLUFF.from)), d = s - ARCH_S, up = s < 0 ? 1.6 - 0.0115 * s /* low until the ramps of Exit 2 are clear of it */ : d < 0 ? 1.6 * (d / ARCH_S) ** 2 : d < 150 ? 0.00018 * d * d : 4.05 + 0.054 * (d - 150); return soft2(hill, -12.1 - up); };
export const rise = x => { const O = overAt(x), d = Math.abs(x - O.x); if (d >= O.end) return 0; if (O.long) return Math.max(0, deck74(x) - road80(x) - 0.03); const k = Math.min(1, (O.end - d) / (O.end - O.flat)); return O.top * k * k * (3 - 2 * k); };
/* The second pair of ramps at Exit 2 (version 58): raised ramps of their own, beside I-74 and over 4th Ave, the railroad and River Dr. They lie along I-74, so a point on them is s, meters north of 7th Ave, and how far it is from the middle of the ramp. side: 1 west, the way off for trucks coming south, -1 east, the way on for trucks going north.
   foot: where the ramp meets 6th Ave. from, to: between these it moves away from I-74, from IN, in the outer lane, to OUT. A ramp is as high as I-74 until it is clear of it, then it comes down. w: half its width, with the walls */
const IN = 14, OUT = 36, UP_G = 0.073, UP_B = 24, START = 9.5; // UP_G: how steep they are. UP_B: how long the curve at the bottom is. START: from the middle of 6th Ave to where a ramp begins to climb
export const RAMPS2 = [{ side: 1, foot: 42.4, from: 200, to: 320 }, { side: -1, foot: 65.2, from: 215, to: 345 }], RAMP_W = 6.6, LOW = 1.5, SHUT = 5.4; // LOW: up to this height a ramp is open to everybody, above it only to who came up on it. SHUT: lower than this nobody gets under it, and it stands on solid walls
export const mid2 = (r, s) => OUT + (IN - OUT) * smooth((s - r.from) / (r.to - r.from)); // the middle of a ramp, meters from the middle of I-74
export const top2 = (r, s) => { const d = s - r.foot - START, a = CITY_Y + (d <= 0 ? 0 : d < UP_B ? UP_G * d * d / (2 * UP_B) : UP_G * (d - UP_B / 2)), b = deck74(EXIT2.x - s), h = Math.max(1.2 - Math.abs(a - b), 0) / 1.2; return Math.min(a, b) - h * h * 0.3; }; // how high it is
// Between these two the wall of I-74 is open for a ramp: where the ramp begins to stick out of it, and where the two are apart
export const opening = r => { const at = f => { let a = r.from, b = r.to; for (let k = 0; k < 30; k++) { const s = (a + b) / 2; if (f(mid2(r, s), RAMP_W * Math.hypot(1, (mid2(r, s + 1) - mid2(r, s - 1)) / 2))) a = s; else b = s; } return a; }; return [at((c, w) => c - w > DECK + 0.3), at((c, w) => c + w > DECK)]; };
// The ramp a point is on or right beside, or null. u: from its middle, above 0 away from I-74. w: half its width there. lift: how high above the ground. open: still one piece with I-74, with no wall between them
export function ramp2(x, z) {
  if (x > -24300 || x < -24720 || z > -4600 || z < -5130) return null; const o = offset(x, z), r = RAMPS2[o > 0 ? 0 : 1], s = EXIT2.x - spot80(x, z), a = Math.abs(o); if (s < r.foot + START || s > r.to || a < IN - 8 || a > OUT + 9) return null;
  const c = mid2(r, s), w = RAMP_W * Math.hypot(1, (mid2(r, s + 1) - mid2(r, s - 1)) / 2), u = a - c; return Math.abs(u) > w + 1.5 ? null : { r, s, u, w, lift: top2(r, s) - CITY_Y, open: c - w < DECK + 0.3 };
}
export const inGap = f => { const O = overAt(f); return Math.abs(f - O.x) < O.half; }, DECK = 21.6, BANK = 18; // inGap: between the two walls, where the road below goes through. DECK: from the middle of I-80 to the edge of a deck. BANK: how wide the grass slope of the bank is
// 0 to 1: how much the ground belongs to the road below instead of I-80, near such a bridge. far: how far from I-80 this is asked
function gapAt(x, z, far) { const at = spot80(x, z), O = overAt(at); if (Math.abs(at - O.x) > O.half + 237 || gap80(x, z) > 320) return 0; const o = offset(x, z); return Math.abs(o) > far ? 0 : 1 - smooth((Math.abs(foot(x, z, o) - O.x) - O.half - 5) / 30); }
export const under80 = (x, z) => gapAt(x, z, 60);
// How far above the ground a truck on I-80 stands there. 0 for one on the road below, which is told apart by the way it points, h
// up: for I-74 over Moline a truck remembers its level, 1 on the bridge and 0 below it (tier in sim.js), because there are four streets under it and room to turn around on both levels. Without it the heading decides, as at the other bridges
export function over80(x, z, h = null, up80 = null) {
  const q = ramp2(x, z); if (q && Math.abs(q.u) <= q.w + 0.3 && Math.abs(offset(x, z)) > DECK + 0.6) { if (q.lift < LOW || h === null && typeof up80 !== 'number') return q.lift; if (typeof up80 === 'number') return up80 ? q.lift : 0; const s = slant(spot80(x, z)); return Math.abs(Math.sin(h) * Math.cos(s) + Math.cos(h) * Math.sin(s)) < OVER74.bar ? 0 : q.lift; }
  const at = spot80(x, z), O = overAt(at); if (Math.abs(at - O.x) > O.end + 40 || gap80(x, z) > 90) return 0; const o = offset(x, z), a = Math.abs(o), bank = O.bank || BANK; if (a >= FLAT + bank) return 0;
  const f = foot(x, z, o), up = rise(f); if (up <= 0) return 0; const s = slant(f), gap = inGap(f); if (gap && (a > DECK + 0.6 || (O.long && typeof up80 === 'number' ? !up80 : O.long && afloat(x, z) > 0 ? false : h !== null && Math.abs(Math.sin(h) * Math.cos(s) + Math.cos(h) * Math.sin(s)) < O.bar))) return 0;
  return Math.max(0, (road80(f) + up - hill(x, z, false)) * (gap ? 1 : 1 - smooth((a - FLAT) / bank)));
}
// Is this a place where a truck can be on I-74, or on a ramp of its own height, or on a street of Moline below it? Not over the river: there is only the bridge
export const stacked = (x, z) => { if (x > -24300 || z > -4500 || z < -5750) return false; if ((ramp2(x, z)?.lift ?? 0) >= LOW) return true; const f = spot80(x, z); return Math.abs(f - OVER74.x) < OVER74.half && Math.abs(offset(x, z)) < DECK + 1.5 && afloat(x, z) < -2; };
// 0 to 1: how much a truck on the road below is under such a bridge, or right before or behind it. The camera comes down there, or the decks would hide the truck
export function shade(x, z, h, up = null) { const k = bridged(x, z); if (k !== null) return k; /* in a city with a bridge of its own, see cities.js */ if (x < TURN) { if (z > -4500 || z < -5150 || up || gap80(x, z) > 80 || over80(x, z, h, up) > 0) return 0; const o = offset(x, z), f = foot(x, z, o); return (1 - smooth((Math.abs(o) - 46) / 28)) * (1 - smooth((Math.abs(f - OVER74.x) - OVER74.half) / 40)) * smooth(rise(f) - 5.7) /* not beside the walls, where nobody goes under it */; } const O = overAt(x); if (O.river || Math.abs(x - O.x) > 160 || Math.abs(z - line(x)) > 160 || over80(x, z, h) > 0) return 0; const o = offset(x, z), f = foot(x, z, o); return inGap(f) || Math.abs(o) > DECK ? (1 - smooth((Math.abs(o) - 46) / 28)) * (1 - smooth((Math.abs(f - O.x) - 60) / 40)) : 0; }
export const wideAt = x => { let w = 0; for (const q of LEVEL) w = Math.max(w, near(q, x) * q.wide); return w; };
// The land with I-80 and its exits on it, before the towns and the other roads. trim: false leaves out the ditches and the dip in the median, for the big shapes only
function bare(x, z, trim) {
  if (!laid || !wilds(x, z)) return 0; if (x >= EDGE) return upland(x, z); const up = z < -2200 ? ours(x, z) : 0; if (up >= 1) return upland(x, z); const b = smooth((EDGE - x) / 170), side = offset(x, z), o = Math.abs(side), f = x < TURN ? foot(x, z) : Math.abs(side) < 500 ? x + Math.sin(slant(x)) * side : x; // f: the point of I-80 it lies beside
  let flat = FLAT; for (const q of LEVEL) { const m = (q.lanes[0] + q.lanes[1]) / 2; flat += 10 * smooth(((q.lanes[1] - q.lanes[0]) / 2 + 60 - Math.abs(f - q.x - m)) / 50); } // room for an exit lane
  const k = smooth((o - flat) / (SIDE - FLAT)), road = look(high, f); let y = road, w = 0; if (k > 0) y += (wild(x, z) * b - y) * k;
  for (const q of LEVEL) { const n = near(q, f) * (1 - smooth((o - q.wide) / 70)); if (n > 0) { w = Math.max(w, n); y += (road - y) * n; } }
  if (trim && b) { const m = median(f), open = 1 - smooth(w * 3); if (o < m - 1) y -= 0.4 * b * smooth((m - 1 - o) / 3) * (1 - gapAt(x, z, 60)); if (open > 0 && o > flat) y -= 1.3 * b * open * smooth((o - flat) / 5) * (1 - smooth((o - flat - 7) / 8)); }
  return up ? y * (1 - up) + upland(x, z) : y;
}

/* level ground for the towns, see PADS in towns.js */
// turn: on the slant. city: downtown Moline, where the highway comes down the bluff and keeps its own ground until it is as low as the town
const on = (q, x, z) => { let u = x - q.x, v = z - q.z; if (q.turn) { const c = Math.cos(q.turn), s = Math.sin(q.turn); [u, v] = [u * c - v * s, u * s + v * c]; } const k = (1 - smooth((Math.abs(u) - q.w) / q.fade)) * (1 - smooth((Math.abs(v) - q.d) / q.fade)); return k && q.city ? k * (1 - own80(x, z)) : k; }, reach = (q, x, z) => { if (q.rx === undefined) { const r = Math.hypot(q.w + q.fade, q.d + q.fade); q.rx = q.turn ? r : q.w + q.fade; q.rz = q.turn ? r : q.d + q.fade; } return Math.abs(x - q.x) < q.rx && Math.abs(z - q.z) < q.rz; };
// Only the ones near a point, in the order of the list: there are many since River Dr, and every point of the ground asks
const PAD_ROOM = 200, padTiles = new Map(); function padsBy(x, z) { const i = Math.floor(x / PAD_ROOM), j = Math.floor(z / PAD_ROOM), k = i * 100003 + j; let l = padTiles.get(k); if (!l) { const X = (i + 0.5) * PAD_ROOM, Z = (j + 0.5) * PAD_ROOM; padTiles.set(k, l = PADS.filter(q => { reach(q, x, z); return Math.abs(X - q.x) < q.rx + PAD_ROOM / 2 + 1 && Math.abs(Z - q.z) < q.rz + PAD_ROOM / 2 + 1; })); } return l; }
function own80(x, z) { const o = Math.abs(offset(x, z)); if (o > MOLINE.wide + 70) return 0; const f = foot(x, z); return near(MOLINE, f) * (1 - smooth((o - MOLINE.wide) / 70)) * smooth((look(high, f) - CITY_Y - 0.2) / 2); }
function padded(x, z, trim) { let y = bare(x, z, trim); for (const q of padsBy(x, z)) if (q.y !== undefined && reach(q, x, z)) y += (q.y - y) * on(q, x, z); return y; }
// How level it is on purpose here, 0 to 1: 1 in a town, at an exit and in a yard. Roads lie flat on the ground there, and on a bank of their own everywhere else
export function level(x, z) {
  let n = 0; for (const q of padsBy(x, z)) if (reach(q, x, z)) n = Math.max(n, on(q, x, z)); const o = gap80(x, z); if (o < 700) for (const q of LEVEL) { if (Math.abs(spot80(x, z) - q.x) > 800) continue; const side = offset(x, z), f = x < TURN ? foot(x, z) : x + Math.sin(slant(x)) * side; n = Math.max(n, near(q, f) * (1 - smooth((Math.abs(side) - q.wide) / 70))); } return n;
}

/* the other roads, the railroad and the canal: each one lies on a bed of its own through the hills */
// BEDS: { kind, pts: [{ x, z, y, s, u, v }], half, flat, grade }. u, v: one meter to its right. flat: level this far to both sides. grade: the steepest it gets. runs: a height of its own, like a river that cuts into the land. rides: it has no bed of its own, it lies on the bank of the road beside it
export const BEDS = []; const BIT = 8, ROOM = 100, SLOPE = 58, beds = new Map(), home = (x, z) => Math.floor(x / ROOM) * 100003 + Math.floor(z / ROOM);
export function lie(list) {
  for (const q of PADS) q.y = q.at !== undefined ? q.at : q.with !== undefined ? look(high, q.with) : [[0, 0], [0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]].reduce((a, [i, j]) => a + bare(q.x + q.w * i, q.z + q.d * j, false) / 5, 0);
  const sofar = [], made = list.map(({ line: l, ...q }) => {
    const pts = []; let s = 0; for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / BIT)); if (d < 0.01) continue; for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push({ x: ax + (bx - ax) * k / n, z: az + (bz - az) * k / n }); }
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.z - a.z) || 1; p.s = i ? s += Math.hypot(p.x - a.x, p.z - a.z) : 0; p.u = -(b.z - a.z) / d; p.v = (b.x - a.x) / d; });
    // As the land is, but never steeper than grade, and exactly as high as the level ground at both ends of every stretch
    const pins = [], pinned = p => { if (!q.pin) return null; let y = null, d = 16; for (const b of sofar) if (!b.north === !q.north) for (const o of b.pts) { const k = Math.hypot(o.x - p.x, o.z - p.z); if (k < d) { d = k; y = o.y; } } return y; }; /* pin: as high as an earlier one where they cross. home: flat from here on, where Princeton begins */
    const cross = pts.map(p => gapAt(p.x, p.z, 60) > 0.999), held = pts.map((p, i) => cross[i] || level(p.x, p.z) > 0.999 || (q.north ? p.z > NORTH_Z - 22 /* level over the edge, see brink in main.js */ : p.x > (q.home ?? EDGE - 560)) || (pins[i] = pinned(p)) !== null), raw = pts.map((p, i) => pins[i] !== undefined && pins[i] !== null ? pins[i] : q.home && p.x > q.home || q.north && p.z > NORTH_Z - 22 ? 0 : cross[i] ? road80(overAt(spot80(p.x, p.z)).x) : padded(p.x, p.z, false)), /* cross: under the bridge of I-80 */ soft = (v, r) => v.map((_, i) => { let a = 0, n = 0; for (let k = -Math.ceil(r * 2.5); k <= r * 2.5; k++) { const w = Math.exp(-k * k / (2 * r * r)); a += v[Math.max(0, Math.min(v.length - 1, i + k))] * w; n += w; } return a / n; });
    const lo = raw.map(() => -1e9), hi = raw.map(() => 1e9), g = i => q.grade * (pts[i].s - pts[i - 1].s); raw.forEach((y, i) => { if (held[i]) lo[i] = hi[i] = y; if (i) { lo[i] = Math.max(lo[i], lo[i - 1] - g(i)); hi[i] = Math.min(hi[i], hi[i - 1] + g(i)); } }); for (let i = raw.length - 2; i >= 0; i--) { lo[i] = Math.max(lo[i], lo[i + 1] - g(i + 1)); hi[i] = Math.min(hi[i], hi[i + 1] + g(i + 1)); }
    const fit = v => v.map((y, i) => held[i] ? raw[i] : lo[i] > hi[i] ? (lo[i] + hi[i]) / 2 : Math.max(lo[i], Math.min(hi[i], y))), want = fit(soft(raw, 4)); // calm: rounds off what is steeper than grade
    const calm = v => { const a = [...v], b = [...v]; for (let i = 1; i < v.length; i++) { a[i] = Math.max(a[i], a[i - 1] - g(i)); b[i] = Math.min(b[i], b[i - 1] + g(i)); } for (let i = v.length - 2; i >= 0; i--) { a[i] = Math.max(a[i], a[i + 1] - g(i + 1)); b[i] = Math.min(b[i], b[i + 1] + g(i + 1)); } return a.map((y, i) => (y + b[i]) / 2); }, last = fit(calm(fit(soft(calm(want), 3)))); pts.forEach((p, i) => { p.y = q.runs ? q.runs(p) : last[i]; }); const bed = { ...q, pts }; sofar.push(bed); return bed;
  });
  made.forEach(b => { const n = BEDS.push(b) - 1; b.pts.forEach((p, i) => { if (i) for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) { const k = home(p.x + a * ROOM, p.z + c * ROOM); (beds.get(k) || beds.set(k, []).get(k)).push([n, i]); } }); }); atX = NaN;
}
// The nearest point of every bed within about 90 m: { b, d, y, i }
let atX = NaN, atZ = NaN, found = null; // the same point is asked for several times in a row
function bedsAt(x, z) { if (x !== atX || z !== atZ) { found = nearBeds(x, z); atX = x; atZ = z; } return found; }
function nearBeds(x, z) {
  const l = beds.get(home(x, z)); if (!l) return null; let out = null;
  for (const [n, i] of l) { const b = BEDS[n], p = b.pts[i - 1]; if (Math.abs(p.x - x) > 101 || Math.abs(p.z - z) > 101) continue; const q = b.pts[i], dx = q.x - p.x, dz = q.z - p.z, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - p.x - dx * t, z - p.z - dz * t); if (d > 92) continue; out ||= []; const was = out.find(o => o.b === b); if (!was) out.push({ b, d, y: p.y + (q.y - p.y) * t, i }); else if (d < was.d) Object.assign(was, { d, y: p.y + (q.y - p.y) * t, i }); }
  return out;
}
// Meters from the edge of the closest of them, Infinity when there is none within about 90 m
export const bedGap = (x, z, kind) => { let m = Infinity; for (const o of bedsAt(x, z) || []) if (!kind || o.b.kind === kind) m = Math.min(m, o.d - o.b.half); return m; };
// The height of the ground, everything on it included
export function hill(x, z, trim = true) {
  if (!laid || !wilds(x, z)) return 0; if (x >= EDGE) return land(x, z, trim) * smooth((NORTH_Z - z) / 30); /* also what a bed does to the ground begins at 0 */ const w = afloat(x, z); if (w > -SHORE_W) return shore(land(x, z, trim), w); return land(x, z, trim);
}
// The bank of the Mississippi: from the land down to the water, and the bottom under it
const SHORE_W = 20, shore = (y, w) => w > 0 ? WATER_Y - 3 * smooth(w / 14) : y + (WATER_Y - y) * smooth((w + SHORE_W) / SHORE_W);
function land(x, z, trim) {
  let y = padded(x, z, trim); const l = bedsAt(x, z); if (!l) return y;
  let most = 0, sum = 0, all = 0; for (const o of l) { const k = 1 - smooth((o.d - o.b.flat) / SLOPE); if (k <= 0 || o.b.rides) continue; const near = o.b.north && o.b.kind === 'road' ? Math.max(0, o.d - 8) /* as high as the road all the way across it, also right beside the creek */ : o.d, w = k / (near * near + 0.01); most = Math.max(most, k); sum += w * o.y; all += w; }
  if (!all) return y; const free = gap80(x, z) < 160 ? Math.max(smooth((Math.abs(offset(x, z)) - 36) / 60), level(x, z), gapAt(x, z, 160)) : 1; return y + (sum / all - y) * most * free; // I-80 keeps its own ground
}
