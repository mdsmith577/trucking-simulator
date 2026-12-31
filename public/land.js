// The ground west of Princeton: how high it is at any point. No graphics. Shared by phone and server. The facts are in west.js, plains.js puts trees and farms on it, prairie.js draws it.
// East of EDGE everything is flat at 0, as Princeton always was. The hills are where they are in life. The owner wants them easy to notice, larger than their real grade (December 31, 2026), so they are taller too, see UP.
import { EXIT45, GRID, REST } from './west.js';
export const EDGE = -3380, END = -7748; // where the flat part ends (also the edge of a map square), and where I-80 ends
export const UP = 2.4, MOST = 24; // gentle rises are 2.4 times as tall as in life, and nothing gets much over MOST meters up or down, so the deep valleys stay about as they are
export const FLAT = 21, SIDE = 82; // meters from the middle of I-80: level up to here, and from here on the land is as it was. In between are the ditch and the slope
export const STEEP = 0.075; // the steepest I-80 gets. Real interstates stop at about 0.04
export const MEDIAN = 6; // half of the grass between the two directions of I-80
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// Half of the grass in the middle of I-80 at x. 0 in Princeton, where both directions share one road.
export const median = x => x > -3400 ? 0 : MEDIAN * smooth((-3400 - x) / 240);

/* the real land, smooth between the measured points */
const { rows, step } = GRID, W = rows[0].length, H = rows.length;
const curve = (a, b, c, d, k) => b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
export function wild(x, z) {
  const u = Math.max(0, Math.min(W - 1.001, (x - GRID.x) / step)), v = Math.max(0, Math.min(H - 1.001, (z - GRID.z) / step)), i = Math.floor(u), j = Math.floor(v), at = (a, b) => rows[Math.max(0, Math.min(H - 1, b))][Math.max(0, Math.min(W - 1, a))];
  const row = b => curve(at(i - 1, b), at(i, b), at(i + 1, b), at(i + 2, b), u - i); const y = curve(row(j - 1), row(j), row(j + 1), row(j + 2), v - j) / 10; return Math.tanh(y * UP / MOST) * MOST;
}

/* I-80, looked up by x, because it never turns back on itself */
const STEP = 4, N = Math.ceil((EDGE - END) / STEP) + 1, mid = new Float64Array(N), lean = new Float64Array(N), high = new Float64Array(N); let laid = false;
const look = (list, x) => { const k = Math.max(0, Math.min(N - 1.001, (x - END) / STEP)), i = Math.floor(k); return list[i] + (list[i + 1] - list[i]) * (k - i); };
// Where the ground is leveled wider than usual, for ramps and yards: the middle, how far to both sides along I-80 it is level, over how many meters that ends, and how wide.
export const LEVEL = [{ x: EXIT45.x, long: 270, fade: 160, wide: 340, ramps: 445 }, { x: REST, long: 135, fade: 95, wide: 145, ramps: 345 }]; // ramps: how far the exit lanes reach
const near = (q, x) => 1 - smooth((Math.abs(x - q.x) - q.long) / q.fade);
// roads.js hands over the line it draws I-80 along, once.
export function lay(pts) {
  const l = [...pts].sort((a, b) => a[0] - b[0]); let j = 1; for (let i = 0; i < N; i++) { const x = END + i * STEP; while (j < l.length - 1 && l[j][0] < x) j++; const a = l[j - 1], b = l[j]; mid[i] = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); }
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2); lean[i] = Math.atan2(mid[b] - mid[a], (b - a) * STEP); }
  // The road is never as steep as the land: it cuts through the tops and stands on a bank in the valleys, at most STEEP, and then it is rounded off.
  const raw = [...mid].map((z, i) => { const x = END + i * STEP; return wild(x, z) * smooth((EDGE - x) / 170); }), g = STEEP * STEP, soft = (l, r) => i => { let s = 0, n = 0; for (let k = -Math.ceil(r * 2.5); k <= r * 2.5; k++) { const w = Math.exp(-k * k / (2 * r * r)); s += l[Math.max(0, Math.min(N - 1, i + k))] * w; n += w; } return s / n; }, first = soft(raw, 14);
  const want = raw.map((_, i) => { let y = first(i); for (const q of LEVEL) { const k = near(q, END + i * STEP); if (k > 0) y += (first(Math.round((q.x - END) / STEP)) - y) * k; } return y; }), up = [...want], down = [...want];
  for (let i = 1; i < N; i++) { up[i] = Math.max(up[i], up[i - 1] - g); down[i] = Math.min(down[i], down[i - 1] + g); } for (let i = N - 2; i >= 0; i--) { up[i] = Math.max(up[i], up[i + 1] - g); down[i] = Math.min(down[i], down[i + 1] + g); }
  const last = soft(up.map((v, i) => (v + down[i]) / 2), 7); for (let i = 0; i < N; i++) { const most = g * (Math.hypot(N - 1 - i, 12) - 12); high[i] = Math.max(-most, Math.min(most, last(i))); } // it leaves Princeton at 0
  laid = true;
}
export const line = x => look(mid, x), slant = x => look(lean, x); // the middle of I-80 at x, and how far it is turned there
// A place beside I-80: x along the map, o meters to the south of its middle (north is below 0). h: the way I-80 runs there, to the east
export const beside = (x, o) => { const a = slant(x); return { x: x - Math.sin(a) * o, z: line(x) + Math.cos(a) * o, h: Math.PI / 2 - a }; };
// How far south of the middle of I-80 a point is.
export const offset = (x, z) => { const o = (z - line(x)) * Math.cos(slant(x)), x2 = x + Math.sin(slant(x)) * o; return (z - line(x2)) / Math.cos(slant(x2)) * (1 - Math.sin(slant(x2)) ** 2) + (x - x2) * -Math.sin(slant(x2)); };
export const wideAt = x => { let w = 0; for (const q of LEVEL) w = Math.max(w, near(q, x) * q.wide); return w; };
// The height of the ground. trim: false leaves out the ditches and the dip in the median, for the big shapes only
export function hill(x, z, trim = true) {
  if (x >= EDGE || !laid) return 0; const b = smooth((EDGE - x) / 170), side = offset(x, z), o = Math.abs(side), f = Math.abs(side) < 500 ? x + Math.sin(slant(x)) * side : x; // f: the point of I-80 it lies beside
  let flat = FLAT; for (const q of LEVEL) flat += 10 * smooth((q.ramps + 60 - Math.abs(f - q.x)) / 50); // room for an exit lane
  const k = smooth((o - flat) / (SIDE - FLAT)), road = look(high, f); let y = road, w = 0; if (k > 0) y += (wild(x, z) * b - y) * k;
  for (const q of LEVEL) { const n = near(q, f) * (1 - smooth((o - q.wide) / 70)); if (n > 0) { w = Math.max(w, n); y += (road - y) * n; } }
  if (trim && b) { const m = median(x), open = 1 - smooth(w * 3); if (o < m - 1) y -= 0.4 * b * smooth((m - 1 - o) / 3); if (open > 0 && o > flat) y -= 1.3 * b * open * smooth((o - flat) / 5) * (1 - smooth((o - flat - 7) / 8)); }
  return y;
}
