// Draws the roads and everything beside them. Nothing is built here right away: every shape is noted down, and pieces.js builds the map squares near the truck.
import * as T from './three.module.min.js';
import { BRIDGES, EDGES, NODES, OVERPASS, TOWN, bridge, deck, from80, hill, median, on80 } from './roads.js';
import { BEDS, EAST_X, EDGE, NORTH_Z, level, spot80, wilds } from './land.js';
import { hamlets, victorian } from './hamlet.js';
import { Prairie, lane80, restArea } from './prairie.js';
import { LIGHTS, LINE, POLES } from './traffic.js';
import { Pieces } from './pieces.js';
export { Layer, Spot } from './shapes.js';
import { PAVED } from './wet.js';
import { riverside } from './river.js';
import { drawCities } from './cityart.js';
import { Arches, overlook } from './arches.js';
import { CROSSINGS, WATERS } from './towns.js';
import { CURB, street } from './street.js';
import { SIGNS } from './signs.js';
import { BASINS, BED, COURT, DRIVES, HOMES, POOLS, TURN } from './ridge.js';

export function buildWorld(scene, S, label) { // label: painted lettering, see words in main.js
  const posts = []; // the street name signs, which can be knocked over. See props.js
  const C = S.scenery(), land = new Pieces(scene, label), text = (rows, f, x, y, ...more) => land.text(rows, f, x, y + hill(f.x, f.z), ...more), strip = (L, pts, o1, o2, y, color, lift) => land.strip(L, pts, o1, o2, y, color, lift === true ? deck : lift || null);
  // order: what is painted over what. The last two numbers: how white it gets in snow and how wet in rain.
  const fields = land.layer(-9, false, [0.96, 0.15]), lawns = land.layer(-8.5, false, [0.96, 0.15]), water = land.layer(-8, false, [0.2, 0.3]), pads = land.layer(-7, false, [0.82, 0.7], PAVED), road = land.layer(-6, false, [0.2, 1], PAVED), lines = land.layer(-5, false, [0, 0.4]), solid = land.layer(0, true, [0.92, 0.3]), windows = land.layer(0, true, [0.92, 0.3], null, 0xffc56a), white = land.layer(0, true, [0.3, 0.2], null, 0xa9bbd6); white.real.calm = true; // white: the arches of the I-74 bridge, which are lit up at night. calm: no windows // PAVED: lights are reflected on these when it rains at night
  // West of EDGE the ground has hills, so what lies flat on it needs depth to be hidden behind them. These lie a hair closer to you than the land, and are still painted one over the other
  const over = n => ({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 * n }), pads2 = land.layer(0.1, false, [0.9, 0.5], over(1)), road2 = land.layer(0.2, false, [0.2, 1], over(2)), lines2 = land.layer(0.3, false, [0, 0.4], over(3));
  solid.real.lit = windows.real;
  const at = (L, f) => land.at(L, wilds(f.x, f.z) ? { ...f, y: (f.y || 0) + hill(f.x, f.z) } : f), P = C.PLACES, [padsAt, roadAt, linesAt] = [[pads, pads2], [road, road2], [lines, lines2]].map(([a, b]) => q => at(wilds(q.x, q.z) ? b : a, q)); // the flat layers that fit the ground at q

  /* prairie: a patchwork of fields with a green town in the middle */
  { let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647), crops = [0xd9bf62, 0xc4a94f, 0xa9b95c, 0x8fae58, 0xd2b75a, 0xb7a865, 0x7fa04e];
    for (let x = -3900; x < -620; x += 190) for (let z = -2100; z < 1000; z += 160) { const cx = x + 95 - TOWN.x, cz = z + 80 - TOWN.z; if (cx > -420 && cx < 720 && cz > -1020 && cz < 560) continue; const crop = crops[Math.floor(rnd() * 7)], from = Math.max(x + 3, EDGE), to = x + 187; const up = from < EAST_X ? Math.max(z + 3, NORTH_Z) : z + 3, deep = z + 157 - up; /* nor north of NORTH_Z */ if (to > from + 1 && deep > 1) at(fields, { x: (from + to) / 2, z: up + deep / 2 }).flat(0, 0, to - from, deep, crop, 0.03); } // west of EDGE the land has fields of its own
    const a = (x, z, w, d, c) => at(fields, { x, z }).flat(0, 0, w, d, c, 0.03); a(-190, -80, 210, 130, 0xd9bf62); a(40, -110, 170, 110, 0xc4a94f); a(190, 90, 190, 120, 0xb7c46a); a(-250, 130, 160, 130, 0xd2b75a); a(40, 90, 150, 90, 0x86a552);
    for (let x = -2900; x < 200; x += 190) for (let z = 1000; z < 3200; z += 160) if (x < -1100 || z > 1100) at(fields, { x: x + 95, z: z + 80 }).flat(0, 0, 184, 154, crops[Math.floor(rnd() * 7)], 0.03);
    for (let x = -330; x < 900; x += 190) for (let z = 2440; z < 3500; z += 160) if (x > 180 || z >= 3200) at(fields, { x: x + 95, z: z + 80 }).flat(0, 0, 184, 154, crops[Math.floor(rnd() * 7)], 0.03);
    a(TOWN.x + 150, TOWN.z - 230, 1130, 1570, 0x8db364); a(TOWN.x + 780, TOWN.z + 70, 250, 300, 0x8db364); }
  for (let x = 0; x < 22; x++) for (let z = 0; z < 22; z++) at(lawns, { x: TOWN.x + 1587.5 + x * 45, z: TOWN.z + 1982 + z * 43.6 }).flat(0, 0, 45, 43.6, 0x86ad5c, 0.035); // Timber Ridge. In small pieces on its own layer, or the fields show through
  { const p = S.SITES.find(s => s.id === 'port'), q = S.toWorld(p, 0, 420); at(water, { ...q, h: p.h }).flat(0, 0, 1500, 560, 0x4d9db5, 0.04); }

  const NORTH_CREEK_END = (() => { const b = BEDS.find(q => q.kind === 'creek' && q.north).pts.at(-1); return { x: b.x, z: b.z }; })(); // where the creek comes down from the north
  strip(water, [NORTH_CREEK_END, ...C.CREEK], -9, 9, 0.05, 0x5f9fae);
  { const fine = []; for (let i = 1; i < C.RAIL.length; i++) { const a = C.RAIL[i - 1], b = C.RAIL[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 20); for (let k = 0; k < n; k++) fine.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n }); } fine.push(C.RAIL.at(-1)); const all = fine.splice(0), up = all.filter(p => p.x < EDGE + 20); fine.push(...all.filter(p => p.x > EDGE - 20)); strip(pads, fine, -5.5, 5.5, 0.06, 0x8d877c); for (const o of [-2.6, 2.6]) { strip(lines, fine, o - 0.85, o - 0.65, 0.16, 0x5a4038); strip(lines, fine, o + 0.65, o + 0.85, 0.16, 0x5a4038); }
    strip(solid, up, 5.5, -5.5, 0.35, 0x8d877c, hill); for (const o of [-2.6, 2.6]) for (const k of [-0.75, 0.75]) strip(solid, up, o + k + 0.1, o + k - 0.1, 0.5, 0x5a4038, hill); }

  // The railroad and the canal west of there. On level ground they are painted on it, and prairie.js gives them a bank everywhere else
  { const runs = (b, f, more) => { let l = []; const end = () => { if (l.length > 1) f(l); l = []; }; b.pts.forEach((p, i) => { const on = level(p.x, p.z) > 0.999 === more; if (on) { if (!l.length && i) l.push(b.pts[i - 1]); l.push(p); } else { if (l.length && more) l.push(p); end(); } }); end(); };
    for (const b of BEDS) if (b.kind === 'canal') runs(b, l => { strip(pads2, l, -12, -8, 0.05, 0x9aa378, hill); strip(pads2, l, 8, 12, 0.05, 0x9aa378, hill); strip(pads2, l, -8, 8, 0.05, 0x5f9fae, hill); }, true); else if (b.kind === 'rail') { runs(b, l => strip(pads2, l, -5.5, 5.5, 0.06, 0x8d877c, hill), true); runs(b, l => strip(solid, l, 5.5, -5.5, 0.3, 0x8d877c, hill), false); for (const o of [-2.6, 2.6]) for (const k of [-0.75, 0.75]) { runs(b, l => strip(lines2, l, o + k - 0.1, o + k + 0.1, 0.16, 0x5a4038, hill), true); runs(b, l => strip(solid, l, o + k + 0.1, o + k - 0.1, 0.45, 0x5a4038, hill), false); } } }

  /* roads */
  const straight = n => n.edges.length === 2 && n.edges.some(e => ['IL 26', 'US 34'].includes(e.name)), /* Main St goes on as IL 26, Elm Pl as US 34 and that as La Moille Rd: one road, no crossing */ gray = 0x565b5f, wide = n => Math.max(...n.edges.map(e => e.half));
  // An exit lane beside I-80, and the wedge at both ends of it: only what sticks out past the white line, so the lines of I-80 stay in sight
  function apron(e) {
    const L = e.a.x < EDGE ? road2 : road, M = L === road ? lines : lines2; let was = null, last = 99; e.pts.forEach((p, i) => { const c = from80(p.x, p.z), m = median(p.x), k = Math.sign(c), near = Math.abs(c) < m + 17.5 && i && i < e.pts.length - 1; if (!near) { was = null; return; }
      const n = e.pts[Math.min(i + 1, e.pts.length - 2)], q = e.pts[Math.max(i - 1, 1)], l = Math.hypot(n.x - q.x, n.z - q.z) || 1, u = [(n.z - q.z) / l, -(n.x - q.x) / l], out = Math.sign(from80(p.x + u[0] * 5, p.z + u[1] * 5) - c) === k ? 1 : -1, side = (o, y) => { const [x, z] = Math.abs(c) > m + 9 ? [p.x + u[0] * out * o, p.z + u[1] * out * o] : on80(spot80(p.x, p.z), k * Math.max(m + 10.7, Math.abs(c) + o)); return [x, hill(x, z) + y, z]; }, a = on80(spot80(p.x, p.z), k * (m + 10.6)), now = [[a[0], hill(...a) + 0.09, a[1]], side(5.5, 0.09), side(4.78, 0.13), side(5, 0.13)]; if (was) { L.quad(was[0], was[1], now[1], now[0], gray); if (Math.abs(c) > m + 9 && Math.min(last, Math.abs(c)) < m + 16.01) M.quad(was[2], was[3], now[3], now[2], 0xf4f4ee); } was = now; last = Math.abs(c); }); // up to the first point of the ramp itself, so the white line has no gap
  }
  const parts = []; for (const e of EDGES) { let l = null; if (e.high) continue; /* the raised ramps in Moline are drawn in arches.js */ if (e.a.x >= EDGE && Math.min(e.a.z, e.b.z) < NORTH_Z) { const l = e.pts.filter(p => p.z > NORTH_Z - 12); if (l.length > 1) parts.push([e, l]); let on = null; e.pts.forEach((p, i) => { if (p.z < NORTH_Z && level(p.x, p.z) > 0.999) { if (!on) parts.push([e, on = i ? [e.pts[i - 1]] : []]); on.push(p); } else { on?.push(p); on = null; } }); continue; } /* flat in Princeton, painted in a town, and on a bank in between */ if (!(e.a.x < EDGE) || e.kind === 'interstate' || e.kind === 'ramp') { parts.push([e, e.pts]); continue; } e.pts.forEach((p, i) => { if (level(p.x, p.z) > 0.999) { if (!l) parts.push([e, l = i ? [e.pts[i - 1]] : []]); l.push(p); } else { l?.push(p); l = null; } }); } // one point further than level, or a stripe of grass shows across the road where the two meet. Out in the hills a road is drawn with its bank, in prairie.js
  for (const [e, own] of parts) {
    const big = e.kind === 'interstate', pts = big ? e.pts.filter(p => p.x > EDGE - 5) : e.kind === 'ramp' ? e.pts.filter(p => Math.abs(from80(p.x, p.z)) > median(p.x) + 16) : own; if (e.kind === 'ramp') apron(e); if (pts.length < 2) continue; // west of there I-80 is drawn in prairie.js
    const west = !big && (e.a.x < EDGE || own[0].z < NORTH_Z - 12), high = own.some(p => bridge(p.x, p.z) > 0) && ['Main St', 'IL 40', 'IL 78', 'S State St', 'Big X', 'Airport Rd', 'US 34'].includes(e.name), lift = high || (west && hill), L = high ? solid : west ? road2 : road, M = high ? solid : west ? lines2 : lines, lit = high ? 0.05 : 0;
    strip(L, high ? [...pts].reverse() : pts, high ? e.half : -e.half, high ? -e.half : e.half, 0.09, ['street', 'lane', 'local'].includes(e.kind) ? 0x62676a : gray, lift);
    const gap = n => n.edges.length > 1 && !straight(n) && !n.edges.some(q => q.kind === 'interstate') ? wide(n) + 5 : 0, ga = gap(e.a), gb = e.len - gap(e.b), mid = pts.filter(p => p.s >= ga && p.s <= gb), rev = high ? [...mid].reverse() : mid, flip = high ? -1 : 1; if (mid.length < 2) continue;
    const mark = (a, b, c) => strip(M, rev, a * flip, b * flip, 0.13 + lit, c, lift);
    // The white line on both edges. Beside an exit lane it is broken, and the lane has none of its own where it runs over I-80
    if (big || e.kind === 'ramp') { const o = e.half - 0.61; for (const k of [-1, 1]) { let run = []; const end = () => { if (run.length > 1) strip(M, run, k * o - 0.11, k * o + 0.11, 0.13, 0xf4f4ee, lift); run = []; }; mid.forEach((p, i) => { const q = mid[i + 1] || p, n = mid[i ? i - 1 : 0], l = Math.hypot(q.x - n.x, q.z - n.z) || 1, x = p.x + (q.z - n.z) / l * k * o, z = p.z - (q.x - n.x) / l * k * o; const skip = big ? lane80(p.x) && i % 4 > 1 : Math.abs(from80(x, z)) < median(x) + 11.4; run.push(p); if (skip) { run.pop(); if (big) run.push(p); end(); } }); end(); } if (big) { mark(-0.45, -0.2, 0xf2c230); mark(0.2, 0.45, 0xf2c230); } }
    else if (!['street', 'lane', 'local'].includes(e.kind)) { mark(-e.half + 0.5, -e.half + 0.72, 0xf4f4ee); mark(e.half - 0.72, e.half - 0.5, 0xf4f4ee); }
    for (let i = 0; i + 1 < mid.length; i += 2) for (const o of e.kind === 'interstate' ? [-5.4, 5.4] : e.kind === 'ramp' || e.kind === 'local' ? [] : [0]) { const a = [mid[i], mid[i + 1]], q = high ? a.reverse() : a; strip(M, q, (o - 0.14) * flip, (o + 0.14) * flip, 0.13 + lit, o ? 0xf4f4ee : 0xf2c230, lift); }
  }
  for (const n of NODES) if (n.edges.length > 1 && !straight(n) && !n.edges.some(e => e.kind === 'interstate')) { const quiet = n.edges.every(e => e.ridge); const w = wide(n) * (quiet && n.edges.length < 3 ? 2 : 2.9); at(wilds(n.x, n.z) ? road2 : road, n).over('oval', 0, 0, w, w, quiet ? 0x62676a : gray, 0.09); }
  for (const n of C.BULBS) at(road, n).oval(0, 0, 38, 38, 0x62676a, 0.09);
  for (const s of C.STOPS) { const f = at(solid, s); for (let i = -Math.ceil(s.half / 2); i <= s.half / 2; i++) f.box(i * 2, 0.7, 0, 2, 0.9, 0.3, i % 2 ? 0xf0651f : 0xf4f4ee); for (const x of [-s.half, 0, s.half]) f.box(x, 0, 0, 0.2, 1.7, 0.6, 0x444444); }

  /* Main Street over I-80, IL 40 at Exit 45, IL 78 at Exit 33 and State St at Exit 27. I-80's own bridge is in prairie.js. B: how far from the middle the bank begins, G: the ground */
  for (const O of BRIDGES) { const B = O.bank, h = Math.atan2(O.ux, O.uz), G = hill(O.x, O.z + (B > 14 ? 40 : 0));
    // The end of each bank that faces I-80 is closed by a concrete wall of its own shape. It was open until version 47: you looked into hollows beside the bridge (the owner's screenshot)
    { const y = bridge(O.x + O.ux * B, O.z + O.uz * B), w = 8.4 + y * 1.3; for (const k of [1, -1]) for (const g of [1, -1]) for (const [s, c] of [[B - 0.05, 0xb9b8b0], [B + 0.6, 0xa9a89f]]) { const q = (o, up) => [O.x + O.ux * k * s + O.uz * o * g, G + up, O.z + O.uz * k * s - O.ux * o * g], a = q(7.9, -1.5), b = q(w + 2, -1.5), d = q(w + 2, 0.02), e = q(8.4, y + 0.45), f = q(7.9, y + 0.45); for (const t of [[a, b, d], [a, d, e], [a, e, f]]) { solid.tri(...t, c); solid.tri(t[0], t[2], t[1], c); } }
      // the top of that wall, and the underside of the bridge: boxes have none, so you looked up into the bank
      const put = (s, o, up) => [O.x + O.ux * s + O.uz * o, G + up, O.z + O.uz * s - O.ux * o], both = (a, b, c, d, col) => { solid.quad(a, b, c, d, col); solid.quad(d, c, b, a, col); }; for (const k of [1, -1]) for (const g of [1, -1]) { const s1 = k * (B - 0.05), s2 = k * (B + 0.6), l = [[7.9, y + 0.45], [8.4, y + 0.45], [w + 2, 0.02]]; for (let i = 0; i < 2; i++) both(put(s1, l[i][0] * g, l[i][1]), put(s2, l[i][0] * g, l[i][1]), put(s2, l[i + 1][0] * g, l[i + 1][1]), put(s1, l[i + 1][0] * g, l[i + 1][1]), 0xc4c3bb); }
      both(put(-B, -8.5, O.top - 1.1), put(B, -8.5, O.top - 1.1), put(B, 8.5, O.top - 1.1), put(-B, 8.5, O.top - 1.1), 0xd9dcf4); }
    for (const k of [1, -1]) for (let s = B; s < O.end; s += 7) { const s2 = Math.min(s + 7, O.end), c = q => ({ x: O.x + O.ux * k * q, z: O.z + O.uz * k * q }), a = c(s), b = c(s2), ya = G + bridge(a.x, a.z), yb = G + bridge(b.x, b.z), nx = O.uz * k, nz = -O.ux * k, pt = (q, o, y) => [q.x + nx * o, y, q.z + nz * o];
      for (const g of [1, -1]) { const A = pt(a, g * 8.4, ya + 0.02), B = pt(b, g * 8.4, yb + 0.02), D = pt(a, g * (8.4 + (ya - G) * 1.3), G), F = pt(b, g * (8.4 + (yb - G) * 1.3), G); solid.quad(A, D, F, B, 0x86a85e); solid.quad(B, F, D, A, 0x86a85e); const u = 0.95; for (const [y0, y1] of [[0.55, u]]) { const R1 = pt(a, g * 8, ya + y0), R2 = pt(b, g * 8, yb + y0), R3 = pt(b, g * 8, yb + y1), R4 = pt(a, g * 8, ya + y1); solid.quad(R1, R2, R3, R4, 0xcfd6da); solid.quad(R2, R1, R4, R3, 0xcfd6da); } }
      const l = pt(a, 8.4, ya + 0.02), r = pt(a, -8.4, ya + 0.02), r2 = pt(b, -8.4, yb + 0.02), l2 = pt(b, 8.4, yb + 0.02); solid.quad(r, l, l2, r2, 0x9a9f9c); solid.quad(l, r, r2, l2, 0x9a9f9c); } // both ways around: the bank is built from the middle to either end, and one of them would be open on top
    const f = land.at(solid, { x: O.x, z: O.z, h, y: G }), W = B * 2 + 1; f.box(0, O.top - 1.1, 0, 17, 1.1, W, 0xb9b8b0); for (const x of [-8.3, 8.3]) f.box(x, O.top, 0, 0.4, 1, W, 0xcfcfc8); for (const x of [-6, 0, 6]) f.box(x, 0, 0, 1, O.top - 1, 1, 0xc9c8c0); for (const z of [-B - 0.4, B + 0.4]) f.box(0, 0, z, 17, O.top - 1, 1, 0xb9b8b0); }

  /* homes */
  for (const q of [...C.HOUSES, ...C.TOWNS.HOUSES]) {
    const f = at(solid, q); if (q.old) { victorian(f, q, padsAt(q)); continue; } f.box(0, 0, 0, q.w, q.ht, q.d, q.c); f.roof(0, q.ht, 0, q.w, q.d, 2.6, q.roof, q.c, q.turn);
    f.box(0, 0, q.d / 2 + 1, q.w * 0.6, 0.4, 2, 0xb9b2a4); f.box(0, 2.5, q.d / 2 + 1, q.w * 0.64, 0.2, 2.2, q.roof); for (const x of [-1, 1]) f.box(x * q.w * 0.28, 0.4, q.d / 2 + 1.8, 0.2, 2.1, 0.2, 0xf4f4ee);
    f.box(0, 0.4, q.d / 2 + 0.03, 1, 2, 0.06, 0x5b3a2c); for (let y = 1.1; y < q.ht - 1; y += 2.9) for (const x of [-1, 1]) f.box(x * q.w * 0.33, y, q.d / 2 + 0.03, 1.2, 1.3, 0.06, 0x3f5560);
    padsAt(q).flat(q.w * 0.32, q.d / 2 + 6, 1.1, 10, 0xc9c5b8, 0.06);
  }
  /* Timber Ridge: the real homes, driveways and pools, see ridge.js. The colors of the walls are made up */
  { const here = (x, z, h = 0) => ({ x: TOWN.x + x, z: TOWN.z + z, h }), lawn = 0x7fae5c, stone = 0xcfcabd, blue = 0x58b3cf;
    const walls = [0xf3efe4, 0xe6ddc8, 0xb9c4c8, 0xa9b59d, 0xdcc9a4, 0xa65f4a, 0x9fb0bd, 0xf7f5ef, 0x8f5a48, 0xc9b79a, 0x7d8a86];
    for (const [w, dark, line] of DRIVES) { const c = dark ? 0x74787a : stone, p = line.map(([x, z]) => here(x, z)); strip(pads, p, -w / 2, w / 2, 0.07, c); for (const q of p.slice(1, -1)) at(pads, q).oval(0, 0, w, w, c, 0.07); at(pads, p.at(-1)).oval(0, 0, w * 1.5, w * 1.5, c, 0.07); }
    for (const n of C.BULBS) if (n.edges[0].ridge) { const f = at(solid, n); f.oval(0, 0, 10.4, 10.4, stone, 0.12); f.oval(0, 0, 9.6, 9.6, lawn, 0.15); } // the grass in the middle. Trucks can drive over it
    HOMES.forEach(([x, z, h, two, shed, roof, garage, boxes], n) => {
      const f = at(solid, here(x, z, h)), wall = shed ? 0xb8a78c : walls[n * 7 % walls.length], covered = (i, u, v) => boxes.some((b, j) => j !== i && Math.abs(u - b[0]) < b[2] / 2 + 0.2 && Math.abs(v - b[1]) < b[3] / 2 + 0.2);
      boxes.forEach(([u, v, w, d], i) => {
        const tall = i || shed ? (shed ? 2.5 : 3) : two ? 5.8 : 3.3, side = d > w, rise = Math.min(w, d) * (two && !i ? 0.3 : 0.27);
        f.box(u, 0, v, w, tall, d, wall); f.roof(u, tall, v, w, d, rise, roof, wall, side); if (!shed) f.box(u, 0, v, w + 0.12, 0.45, d + 0.12, 0x9c978c);
        for (let k = 0; k < 4; k++) { // the four sides: front, right, back, left
          const long = k % 2 ? d : w, deep = k % 2 ? w : d, sx = [0, 1, 0, -1][k], sz = [1, 0, -1, 0][k], put = (o, y, a, b, c, out = 0.05) => f.pane(u + sx * (deep / 2 + out) + sz * o, y, v + sz * (deep / 2 + out) - sx * o, a, b, k, c), clear = o => !covered(i, u + sx * (deep / 2 + 0.4) + sz * o, v + sz * (deep / 2 + 0.4) - sx * o);
          const car = garage % 100 === i * 4 + k, gw = Math.min(long - 0.7, 4.4), go = car && long > 7.5 ? ((long - gw) / 2 - 0.6) * (garage > 99 ? -1 : 1) : 0; if (car) { put(go, 0, gw + 0.4, 2.65, 0xf7f5ef, 0.05); put(go, 0, gw, 2.45, 0xd9d6cc, 0.1); for (const y of [0.8, 1.6]) put(go, y, gw, 0.06, 0xa9a69c, 0.13); }
          if (shed) { if (!k) put(0, 0, Math.min(1.8, w - 0.5), 1.9, 0x6b4a36, 0.08); continue; }
          const count = Math.max(1, Math.floor(long / 3.1)), gone = o => !clear(o), low = o => car && Math.abs(o - go) < gw / 2 + 0.8, door = !i && !k ? (car && go ? -Math.sign(go) * long * 0.12 : 0) : null;
          if (door !== null && clear(door) && !low(door)) { put(door, 0.3, 1.05, 2.05, n % 3 ? 0x5b3a2c : 0x8c2f28, 0.1); const pw = n % 4 === 1 ? Math.min(long * 0.6, 5) : 2.4; f.box(u + door, 0, v + d / 2 + 0.8, pw, 0.3, 1.6, 0xb9b2a4); f.box(u + door, 2.65, v + d / 2 + 0.85, pw + 0.3, 0.18, 1.8, roof); for (const s of [-1, 1]) f.box(u + door + s * (pw / 2 - 0.1), 0.3, v + d / 2 + 1.55, 0.16, 2.4, 0.16, 0xf4f4ee); }
          for (let y = 1.1; y < tall - 1; y += 2.8) for (let j = 0; j < count; j++) { const o = (j - (count - 1) / 2) * long / count; if (gone(o) || (y < 2 && (low(o) || (door !== null && Math.abs(o - door) < 1.3)))) continue; put(o, y - 0.1, 1.45, 1.5, 0xf7f5ef, 0.04); put(o, y, 1.2, 1.3, 0x3f5560, 0.08); }
        }
        if (!shed && !i && n % 3 !== 1) f.box(u + w * 0.3, tall, v - d * 0.12, 0.9, rise + 0.9, 0.9, 0x8a5a48);
      });
    });
    for (const [x, z, r] of POOLS) { const f = at(solid, here(x, z)); f.tube(0, 0, 0, r, r, 0.85, 14, 0xe4e8e8, blue); }
    for (const [x, z, w, d] of BASINS) { const q = here(x, z, TURN); at(pads, q).flat(0, 0, w + 2.4, d + 2.4, 0xe2ded2, 0.075); at(solid, q).flat(0, 0, w, d, blue, 0.12); }
    { const q = here(...COURT, TURN), f = at(lines, q); at(pads, q).flat(0, 0, 9, 14, 0x4f8a5a, 0.07); for (const x of [-3, 3]) f.flat(x, 0, 0.14, 11, 0xf4f4ee, 0.1); for (const z of [-5.5, -2.8, 2.8, 5.5]) f.flat(0, z, 6, 0.14, 0xf4f4ee, 0.1); at(solid, q).box(0, 0.1, 0, 6.6, 0.8, 0.06, 0xf4f4ee); }
    { const f = at(solid, here(...BED)); f.oval(0, 0, 5, 5, lawn, 0.12); f.tube(0, 0, 0, 1.1, 1.1, 0.45, 12, stone, blue); f.tube(0, 0.4, 0, 0.18, 0.12, 0.9, 6, stone); } }
  /* storefronts */
  for (const q of [...C.SHOPS, ...C.TOWNS.SHOPS]) {
    const f = at(solid, q), z = q.d / 2; f.box(0, 0, 0, q.w, q.ht, q.d, q.c, 0x77736c); f.box(0, q.ht, z - 0.25, q.w, 0.7, 0.8, 0xe4dccb); f.box(0, 0.5, z + 0.03, q.w - 1.6, 2.4, 0.08, 0x35505e); f.box(0, 3, z + 0.7, q.w - 0.8, 0.35, 1.5, q.aw); f.box(0, 0, z + 0.05, 1.2, 2.8, 0.1, 0x3b2a22);
    if (q.ht > 7) { const n = Math.max(2, Math.floor(q.w / 3)); for (let i = 0; i < n; i++) f.box((i - (n - 1) / 2) * (q.w - 2) / n, 4.8, z + 0.03, 1.1, 2, 0.08, 0x3f5560); }
    padsAt(q).flat(0, z + 3.5, q.w + 0.6, 7, 0xc4c0b4, 0.07);
    if (q.name) text(q.name, q, 0, 3.95, z + 0.16, Math.min(q.w - 1, 9), 0.9, '#f3ead6', '#3b2a22');
  }

  /* landmarks */
  { let f = at(solid, P.courthouse), stone = 0xd9c7a3, w = P.courthouse.w, d = P.courthouse.d; at(pads, P.courthouse).flat(0, 0, 44, 50, 0x7fae5c, 0.06); f.box(0, 0, 0, w, 1, d, 0xb9a988); f.box(0, 1, 0, w - 1.4, 9, d - 1.4, stone, 0xa89a80); f.box(0, 1, d / 2 - 1.5, 13, 11, 3.4, 0xe3d3b2); f.box(0, 12, d / 2 - 1.5, 8, 0.8, 3, stone);
    for (const x of [-3.6, -1.2, 1.2, 3.6]) f.box(x, 1.4, d / 2 + 0.23, 0.9, 8.6, 0.12, 0x35505e); for (const y of [2.2, 6]) for (const x of [-12, -9.4, 9.4, 12]) f.box(x, y, d / 2 - 0.66, 1.4, 2.5, 0.12, 0x35505e); for (const y of [2.2, 6]) for (const z of [-8, -4, 0, 4, 8]) for (const k of [-1, 1]) f.box(k * (w / 2 - 0.66), y, z, 0.12, 2.5, 1.4, 0x35505e); f.box(0, 0, d / 2 + 1.4, 9, 0.6, 2.6, 0xc9bb9c); text('BUREAU COUNTY COURTHOUSE', P.courthouse, 0, 11, d / 2 + 0.26, 11.6, 1.1, '#e3d3b2', '#4a4030'); }
  { const f = at(solid, P.monument); at(pads, P.monument).flat(0, 0, 44, 46, 0x7fae5c, 0.06); at(pads, P.monument).oval(0, 0, 15, 15, 0xd5cfc0, 0.07); f.box(0, 0, 0, 7, 1, 7, 0xb9b3a6); f.box(0, 1, 0, 4.6, 4.4, 4.6, 0xd7d2c6); f.tube(0, 5.4, 0, 1.2, 0.9, 7.4, 10, 0xe2ddd2); f.box(0, 12.8, 0, 2.2, 0.6, 2.2, 0xcfc9bb); f.tube(0, 13.4, 0, 0.7, 0.25, 2.1, 6, 0x5f7a66); for (const k of [-1, 1]) { f.box(k * 0.9, 14.2, -0.2, 1.3, 0.8, 0.16, 0x5f7a66); f.tube(k * 2.7, 1, 2.7, 0.4, 0.25, 2, 6, 0x5f7a66); f.tube(k * 2.7, 1, -2.7, 0.4, 0.25, 2, 6, 0x5f7a66); } }
  { const f = at(solid, P.theater); f.box(0, 0, 0, 16, 9.5, 20, 0xb98a5c, 0x77736c); f.box(0, 9.5, 9.6, 16, 1.2, 0.8, 0xe4dccb); f.box(0, 3.6, 11.4, 9, 1.7, 3, 0x9b2f2a); f.box(0, 5.3, 10.3, 1.4, 6, 0.8, 0x9b2f2a); f.box(0, 0.3, 10.03, 8, 3, 0.1, 0x2b3a42); at(pads, P.theater).flat(0, 13.4, 16.6, 6.4, 0xc4c0b4, 0.07); text('MOVIES', P.theater, 0, 4.45, 12.94, 7, 1.2, '#fff6df', '#9b2f2a'); }
  { const f = at(solid, P.station); at(pads, P.station).flat(0, 4, 46, 14, 0xc4bfb2, 0.08); f.box(0, 0, 0, 32, 4.2, 10, 0x9c4a38); f.box(0, 0, 0, 32.2, 1.1, 10.2, 0xcabfa6); f.roof(0, 4.2, 0, 37, 15, 3.4, 0x6d4a3c, 0x9c4a38); f.box(0, 0, 5.4, 7, 5.4, 2, 0x9c4a38); f.roof(0, 5.4, 5.6, 7, 3, 1.8, 0x6d4a3c, 0x9c4a38, true); for (const x of [-12, -8.5, 8.5, 12]) f.box(x, 1.4, 5.04, 1.6, 2, 0.1, 0x35505e); text('PRINCETON', P.station, 0, 4.6, 6.45, 6.4, 1, '#f4f0e4', '#2b2b2b'); text('PRINCETON', { ...P.station, h: P.station.h + Math.PI }, 0, 3.4, 5.06, 6.4, 1, '#f4f0e4', '#2b2b2b'); }
  { const f = at(solid, P.school); at(pads, P.school).flat(0, 6, 78, 66, 0x86b15e, 0.055); f.box(0, 0, 0, 62, 9, 24, 0xa65a44, 0x8b857a); f.box(0, 0, 13, 15, 11, 5, 0xb96e54); f.box(0, 11, 15, 15.4, 0.7, 1.4, 0xe9e0cb); f.box(0, 0.4, 15.55, 6, 4, 0.1, 0x35505e); for (const y of [1.6, 5.4]) for (let x = -28; x <= 28; x += 4) if (Math.abs(x) > 8) f.box(x, y, 12.05, 2.2, 2.4, 0.1, 0x3f5560); f.box(22, 0, -13, 18, 7, 8, 0x9c5240); text('PRINCETON HIGH SCHOOL', P.school, 0, 8.6, 15.58, 13, 1.3, '#e9e0cb', '#26405e');
    const g = at(pads, P.track); g.oval(0, 0, 58, 88, 0xb35a42, 0.06); g.oval(0, 0, 42, 70, 0x5f9f4f, 0.065); for (let z = -24; z <= 24; z += 8) at(lines, P.track).flat(0, z, 30, 0.3, 0xf4f4ee, 0.1); for (const k of [-1, 1]) { const s = at(solid, P.track); s.box(0, 0, k * 28, 0.3, 3, 0.3, 0xf2c230); s.box(0, 3, k * 28, 5.6, 0.25, 0.25, 0xf2c230); for (const x of [-2.8, 2.8]) s.box(x, 3, k * 28, 0.25, 5, 0.25, 0xf2c230); } }
  { const f = at(solid, P.lovejoy), white = 0xf7f5ee; at(pads, P.lovejoy).flat(0, 0, 42, 40, 0x86b15e, 0.055); f.box(0, 0, 0, 13, 6, 8, white); f.roof(0, 6, 0, 13, 8, 2.8, 0x55524c, white); f.box(0, 0, -6, 7, 3.6, 5, white); f.roof(0, 3.6, -6, 7, 5, 1.8, 0x55524c, white, true); for (const y of [1.2, 4]) for (const x of [-4.8, -2.4, 2.4, 4.8]) { f.box(x, y, 4.03, 1, 1.5, 0.08, 0x3f5560); for (const k of [-0.75, 0.75]) f.box(x + k, y, 4.03, 0.35, 1.5, 0.1, 0x2f4f3f); } f.box(0, 0, 4.03, 1.2, 2.3, 0.1, 0x2f4f3f); for (const x of [-5.6, 5.6]) f.box(x, 6, 0, 1, 3.8, 1, 0x9c4a38); sign(['LOVEJOY', 'HOMESTEAD'], S.toWorld({ ...P.lovejoy }, 11, 17), P.lovejoy.h, 5, 2, 1, '#6b4a2f'); }
  { const f = at(solid, P.library); f.box(0, 0, 0, 40, 5, 22, 0xc2a27a); f.roof(0, 5, 0, 41, 23, 4, 0x5f6f66, 0xc2a27a); f.box(0, 0, 12, 9, 7, 4, 0xe3d6bd); for (const x of [-16, -11, 11, 16]) f.box(x, 1, 11.05, 3, 3, 0.1, 0x35505e); text('PUBLIC LIBRARY', P.library, 0, 5.8, 14.05, 8.4, 1, '#e3d6bd', '#3b4a42'); }
  { const f = at(solid, P.bridge), red = 0xa5342a; f.box(0, 0, 0, 34, 0.4, 8, 0x7a5c40); for (const z of [-3.7, 3.7]) f.box(0, 0.4, z, 34, 4, 0.4, red); f.roof(0, 4.4, 0, 35, 8, 3, 0x5f554b, red); for (const x of [-17.2, 17.2]) { f.box(x, 3.6, 0, 0.4, 1, 8.4, 0xf4f0e4); for (const z of [-3.9, 3.9]) f.box(x, 0.2, z, 0.4, 4, 0.7, 0xf4f0e4); }
    const b = P.bar, g = at(solid, b); for (const x of [-6, 6]) g.box(x, 0, 0, 0.3, 4.2, 0.3, 0x444444); for (let i = -5; i <= 5; i++) g.box(i * 1.1, 3.4, 0, 1.1, 0.5, 0.2, i % 2 ? 0x1d1d1d : 0xf2c230); sign(['RED COVERED BRIDGE', 'TOO LOW FOR TRUCKS'], S.toWorld(b, 9, -1), b.h + Math.PI, 7.5, 2.2, 1.6, '#c8322b'); }
  { const f = at(solid, P.elevator), c = 0xe3e0d6; for (let z = -16; z <= 16; z += 8) for (const x of [-4, 4]) f.tube(x, 0, z, 4, 4, 22, 12, c, 0xcfcabc); f.box(0, 22, 0, 9, 4, 40, 0xd6d2c6); f.box(0, 0, 0, 8, 31, 9, 0xd6d2c6); f.box(9, 0, 10, 6, 5, 12, 0xb9bec0); text('PRINCETON', P.elevator, 0, 27.6, 4.56, 8, 2.4, '#d6d2c6', '#8a3f36'); }
  { const f = at(solid, P.tower), c = 0xf0f2f0; for (const x of [-3.4, 3.4]) for (const z of [-3.4, 3.4]) f.box(x, 0, z, 0.5, 20, 0.5, 0xb9c4c8); f.tube(0, 0, 0, 0.8, 0.8, 20, 8, 0xc9d2d4); f.tube(0, 19, 0, 1.5, 6, 3, 14, c); f.tube(0, 22, 0, 6, 6, 5, 14, c); f.tube(0, 27, 0, 6, 0.01, 3, 14, 0xd4dcdc); for (let i = 0; i < 4; i++) text('PRINCETON', { ...P.tower, h: i * Math.PI / 2 }, 0, 24.5, 6.1, 8.4, 2, '#f0f2f0', '#26405e'); }
  { const g = at(pads, P.park), f = at(solid, P.park); g.flat(0, 0, 176, 128, 0x7fae5c, 0.055); g.flat(-48, 10, 44, 60, 0x4e8fa0, 0.06); for (const x of [-60, -48, -36]) at(lines, P.park).flat(x, 10, 0.3, 56, 0xf4f4ee, 0.1); g.oval(38, 8, 74, 74, 0xc79a6b, 0.06); g.oval(38, 14, 62, 60, 0x6fa552, 0.065); f.box(0, 3, -36, 12, 0.3, 8, 0x7a4a3c); for (const x of [-5.4, 5.4]) for (const z of [-3.5, 3.5]) f.box(x, 0, z - 36, 0.3, 3, 0.3, 0xf4f4ee); sign(['ZEARING PARK'], S.toWorld(P.park, 0, -58), Math.PI, 7, 1.4, 1, '#6b4a2f'); }

  /* the farm elevator on US 6 */
  const face = (s, x, z) => ({ ...S.toWorld(s, x, z), h: s.h + Math.PI }), lanes = (s, lot) => { padsAt(s).flat(0, s.d / 2, s.w * 2 - 4, s.d - 2, lot, 0.055); const g = roadAt(s); for (const x of [-38, 38]) g.flat(x, s.west ? 27.6 : 24, 12, s.west ? 42.8 : 50, 0x7d8183, 0.07); g.flat(0, S.LANE, 88, 11.5, 0x7d8183, 0.07); };
  { const s = S.THRU[0], f = at(solid, s), tin = 0xc9d0d3, roof = 0xaeb7ba, wall = 0xdcd8cb; lanes(s, 0xb7ab90);
    for (const [x, z, r, h] of [[-39, 67, 8.6, 17], [-20, 67, 8.6, 17], [20, 67, 8.6, 17], [39, 67, 8.6, 17], [-30, 87, 8.4, 23], [30, 87, 8.4, 23]]) { f.tube(x, 0, z, r + 0.4, r + 0.4, 0.8, 18, 0x9a968a); for (let y = 0; y < h; y += h / 6) { f.tube(x, y + 0.8, z, r, r, h / 6 - 0.3, 18, tin); f.tube(x, y + 0.5 + h / 6, z, r + 0.12, r + 0.12, 0.3, 18, roof); } f.tube(x, h + 0.8, z, r + 0.3, 1.2, 4.2, 18, roof); f.box(x, h + 4.8, z, 2, 1.2, 2, 0x8f989b); f.pipe([0, 36, z > 80 ? 82 : 68], [x, h + 5.4, z], 0.45, 0x8f989b); }
    f.box(0, 0, 70, 11, 34, 14, wall, 0xb8b3a5); f.box(0, 34, 72, 8, 7, 9, wall, 0x7a4a3c); for (const y of [36.5, 38.8]) for (const x of [-2.4, 0, 2.4]) f.box(x, y, 67.45, 1.1, 1.3, 0.12, 0x35505e); f.box(0, 0, 62.9, 4, 5, 0.2, 0x7a4a3c);
    text(['HOMESTEAD'], face(s, 0, 62.9), 0, 29.5, 0, 10.4, 2.6, '#dcd8cb', '#7a2f22'); text(['FARM', 'ELEVATOR'], face(s, 0, 62.9), 0, 25, 0, 8.4, 4.6, '#dcd8cb', '#7a2f22');
    for (const z of [38.6, 49.4]) f.box(0, 0, z, 0.8, 9, 0.8, 0xe0a51f); f.box(0, 8.6, 44, 0.8, 0.8, 11.6, 0xe0a51f); f.pipe([0, 24, 63], [0, 9.6, 44.6], 0.6, 0x8f989b, 8); f.tube(0, 6.6, 44, 0.42, 0.75, 3.2, 8, 0x6d7679);
    f.box(-23.5, 0, 23, 6, 3.2, 7, 0xf3efe4); f.roof(-23.5, 3.2, 23, 6, 7, 1.6, 0x7a4a3c, 0xf3efe4); f.box(-23.5, 1.2, 19.45, 3, 1.3, 0.1, 0x35505e); f.box(-20.45, 0.2, 23, 0.1, 2.2, 1.1, 0x5b3a2c); text(['SCALE'], face(s, -23.5, 19.4), 0, 2.85, 0, 3, 0.6, '#7a2f22', '#ffffff'); }
  /* the ethanol plants: one by the river at Hennepin, one in the fields east of Annawan */
  for (const s of S.THRU.slice(1)) { const river = s.id === 'plant', f = at(solid, s), name = s.name.toUpperCase(), steel = 0xd2d9dc, gray2 = 0x9aa5aa, blue = s.color, hex = '#' + new T.Color(blue).getHexString(), white = 0xeef1f0; lanes(s, 0xaaaea9); if (river) at(water, s).flat(0, 215, 1500, 170, 0x4d8fa0, 0.05);
    for (const z of [38, 50]) f.box(0, 0, z, 18, 1.3, 0.8, 0xe0a51f); linesAt(s).flat(0, S.LANE, 12, 4, 0x2f3437, 0.1); for (let x = -5.6; x <= 5.6; x += 0.8) linesAt(s).flat(x, S.LANE, 0.22, 4, 0x868f92, 0.12);
    for (const x of [-9, 9]) { for (const z of [37.4, 50.6]) f.box(x, 0, z, 0.6, 7, 0.6, blue); f.box(x, 6.6, 44, 0.7, 0.9, 13.8, blue); }
    for (const x of [-50, -31]) { f.tube(x, 0, 71, 9, 9, 32, 20, 0xdedacd); f.box(x, 32, 71, 5, 3, 5, 0xc9c4b5); } f.box(-40.5, 33.4, 71, 24, 2, 2.4, gray2); f.pipe([-31, 34.5, 71], [-9, 15, 79], 0.6, gray2);
    f.box(-4, 0, 86, 26, 15, 22, white, 0xc4cac9); f.box(-4, 12.4, 74.95, 26.1, 1.6, 0.2, blue); for (const y of [2, 6.4]) for (let x = -14; x <= 6; x += 4) f.box(x, y, 74.95, 2.4, 1.6, 0.12, 0x35505e); text([name], face(s, -4, 74.9), 0, 10.4, 0, 20, 2.6, '#eef1f0', hex);
    for (const x of [16, 28, 40]) { f.tube(x, 1.6, 67, 5, 5, 12, 16, steel); f.tube(x, 13.6, 67, 5, 0.6, 2.2, 16, gray2); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) f.box(x + a, 0, 67 + b, 0.5, 1.8, 0.5, 0x6d7679); } f.box(28, 14.6, 67, 26, 0.6, 1.4, 0xe0a51f);
    for (const [x, h, r] of [[16, 40, 1.7], [22, 34, 1.4], [28, 27, 1.9]]) { f.tube(x, 0, 80, r, r, h, 12, steel); for (let y = 6; y < h; y += 7) f.tube(x, y, 80, r + 0.8, r + 0.8, 0.4, 12, 0xe0a51f); f.pipe([x, h - 1, 80], [x + 6, h - 8, 80], 0.35, gray2); }
    f.tube(47, 0, 78, 1.8, 1.3, 43, 12, 0xd9d5c8); for (const y of [33, 38]) f.tube(47, y, 78, 1.62, 1.56, 2.4, 12, 0xb5432f); f.box(47, 0, 84, 14, 9, 9, 0xb9c1c3);
    for (const x of [18, 38]) { f.tube(x, 0, 98, 8.6, 8.6, 8, 20, white); f.tube(x, 8, 98, 8.6, 1, 1.8, 20, 0xd5dad9); } text(['ETHANOL'], face(s, 38, 89.3), 0, 4.6, 0, 7, 1.6, '#eef1f0', hex);
    f.box(24, 0, 23, 7, 3.4, 7, white); f.box(24, 3.4, 23, 8, 0.4, 8, blue); f.box(24, 1.3, 19.45, 4, 1.4, 0.1, 0x35505e); text(['SCALE'], face(s, 24, 19.4), 0, 3, 0, 3, 0.6, hex, '#ffffff');
    if (!river) continue; for (const x of [-44, 6]) { f.box(x, -0.2, 143, 44, 2.6, 10, 0x7a3f30, 0x5b3026); f.box(x, 2.4, 143, 38, 0.9, 7, 0xb9c1c3); } f.box(-14, 0, 127, 3, 8, 3, gray2); f.pipe([-31, 30, 80], [-14, 8, 127], 0.7, gray2); }

  /* stoplights: poles, the backs of the lamps and the painted lines. The lamps themselves are in cars.js. Nothing here is solid */
  for (const p of POLES) { const f = at(solid, p), dark = 0x2a3034; f.tube(0, 0, 0, 0.24, 0.17, 7.4, 6, 0x8f989b); f.pipe([0, 7, 0], [-p.arm - 0.3, 7.25, 0], 0.1, 0x8f989b); for (const [x, y] of [[-p.arm, 6.1], [-0.1, 3.4]]) f.box(x, y - 1.35, 0, 1.05, 2.7, 0.5, dark); }
  for (const l of LIGHTS) for (const w of l.ways) { const s = Math.sin(w.h), c = Math.cos(w.h), d = Math.min(LINE, w.e.len * 0.45), o = -w.e.half / 2 - 0.1; at(lines, { x: l.x + s * d - c * o, z: l.z + c * d + s * o, h: w.h }).flat(0, 0, w.e.half - 0.9, 0.7, 0xf4f4ee, 0.14); }

  /* truck stops: a store and a repair shop behind two lanes of pumps under a roof */
  for (const s of S.PUMPS) {
    const f = at(solid, s), g = roadAt(s), l = linesAt(s), c = s.color, hex = '#' + new T.Color(c).getHexString(), cream = 0xf1ece0, tin = 0xc3cacd; padsAt(s).flat(0, s.d / 2 + 3, s.w * 2 - 4, s.d - 8, 0xb4b1a7, 0.055);
    for (const x of [-38, 38]) g.flat(x, s.west ? 27.6 : 24, 13, s.west ? 42.8 : 50, 0x7d8183, 0.07); g.flat(0, S.LANE, 89, 27, 0x7d8183, 0.07);
    for (const z of S.PUMP_LANES) for (const k of [-1, 1]) l.flat(0, z + k * 2.6, 18, 0.22, 0xf2c230, 0.1);
    f.box(0, 0, 44, 10, 0.35, 1.6, 0xd8d5ca); for (const x of [-3, 3]) { f.box(x, 0.35, 44, 1.5, 2.3, 0.9, c); for (const k of [-1, 1]) { f.box(x, 1.6, 44 + k * 0.46, 1, 0.7, 0.04, 0x35505e); f.box(x + 0.55, 0.7, 44 + k * 0.5, 0.14, 1.1, 0.1, 0x22262a); } } // pumps
    for (const x of [-4.6, 4.6]) f.box(x, 0, 44, 0.5, 6, 0.5, cream); f.box(0, 6, 44, 13, 0.9, 25, c, 0xe6e2d6); f.box(0, 5.9, 44, 12.4, 0.12, 24.4, cream);
    f.box(-17, 0, 71.5, 44, 5.4, 17, cream, 0x9a968a); f.box(-17, 4.6, 71.4, 44.6, 1.3, 17.4, c, 0x9a968a); for (const x of [-35, -30, -25, -9, -4, 1]) f.box(x, 0.9, 62.95, 4, 2.6, 0.12, 0x35505e); f.box(-17, 0, 62.95, 4, 3, 0.14, 0x2b3a42); f.box(-17, 3.3, 61.9, 7, 0.3, 2.4, c); // store
    f.box(23, 0, 71.5, 34, 7.6, 17, tin, 0x8f989b); f.box(23, 6.8, 71.4, 34.5, 1, 17.4, c, 0x8f989b); for (const x of [15, 31]) { f.box(x, 0, 62.93, 8, 5.4, 0.14, 0x6d7679); for (const y of [1.3, 2.6, 3.9]) f.box(x, y, 62.85, 8, 0.12, 0.1, 0x55595c); f.box(x, 3.1, 62.83, 5, 0.6, 0.08, 0x35505e); } f.tube(6.6, 0, 60.6, 0.7, 0.7, 1.4, 10, 0x1b1d1f); // repair shop, with a stack of tires
    f.box(0, 0, 11.5, 1.5, 9.4, 1.3, 0x55595c); f.box(0, 9.3, 11.5, 13, 5.6, 0.9, c); // tall sign
    text(s.name.toUpperCase(), face(s, -17, 62.6), 0, 5.25, 0, 24, 1.15, hex, '#ffffff'); text('REPAIRS', face(s, 23, 62.6), 0, 7.3, 0, 12, 0.95, hex, '#ffffff');
    for (const k of [0, 1]) text([s.name, 'Fuel, repairs, food'], { ...S.toWorld(s, 0, 11.5 + (k ? 0.5 : -0.5)), h: s.h + (k ? 0 : Math.PI) }, 0, 12.1, 0, 12.4, 5, hex, '#ffffff'); for (const k of [-1, 1]) text(s.name, { ...S.toWorld(s, k * 6.55, 44), h: s.h + k * Math.PI / 2 }, 0, 6.45, 0, 16, 0.8, hex, '#ffffff');
    if (s.id === 'moose') { const m = at(solid, { ...S.toWorld(s, -21, 11), h: s.h + Math.PI }), fur = 0x7a5236, horn = 0xe2cda0; m.box(0, 0, 0, 6, 0.8, 3.4, 0xb9b3a6); for (const x of [-0.7, 0.7]) for (const z of [-1, 1]) m.box(x, 0.8, z, 0.5, 2.6, 0.5, 0x5b3d29); m.box(0, 3.2, 0, 2.2, 2.2, 3.4, fur); m.box(0, 4.6, 1.8, 1.3, 1.8, 1.4, fur); m.box(0, 5.7, 2.6, 1.3, 1.3, 1.6, fur); m.box(0, 5.5, 3.7, 1.1, 0.9, 0.9, 0xb98a5c); for (const k of [-1, 1]) { m.box(k * 1.5, 7, 2.4, 1.9, 0.35, 0.5, horn); for (const x of [1.2, 1.8, 2.4]) m.box(k * x, 7.2, 2.4, 0.28, 1, 0.4, horn); m.box(k * 0.66, 6.2, 3.1, 0.05, 0.25, 0.25, 0x1b1d1f); } }
    if (s.id === 'lug') { f.tube(0, 15, 11.5, 2, 2, 1.5, 6, tin, 0x8f989b); f.tube(0, 16.5, 11.5, 0.9, 0.9, 0.1, 12, 0x22262a); f.box(0, 14, 11.5, 0.8, 1, 0.8, 0x55595c); } // a giant lug nut
  }

  /* the headquarters on US 34: a lodge with a garage, a patio and a place to park four trucks. The company's name on it is drawn in main.js */
  { const s = S.BASE, f = at(solid, s), g = at(road, s), l = at(lines, s), p = at(pads, s), logs = 0xb98a5c, dark = 0x8a6440, green = 0x2f5d50, cream = 0xf1ece0, stone = 0xa9a498; p.flat(0, s.d / 2 + 3, s.w * 2 - 4, s.d - 8, 0x8fae66, 0.055); p.flat(0, 44, 92, 34, 0xb4b1a7, 0.06);
    for (const x of [-38, 38]) g.flat(x, 24, 13, 50, 0x7d8183, 0.07); g.flat(0, S.LANE, 89, 29, 0x7d8183, 0.07);
    for (const q of S.PARK) { for (const k of [-1, 1]) l.flat(q.x, q.z + k * 2.6, 22, 0.2, 0xf4f4ee, 0.1); for (const k of [-1, 1]) l.flat(q.x + k * 11, q.z, 0.2, 5.2, 0xf4f4ee, 0.1); }
    f.box(0, 0, 44, 10, 0.45, 2.6, 0xd8d5ca, 0x7fae5c); f.tube(0, 0.4, 44, 0.12, 0.08, 13, 6, 0xe6e9ea); f.box(1.5, 11.2, 44, 2.9, 1.8, 0.06, green); f.box(1.5, 11.95, 44, 2.92, 0.3, 0.08, 0xf2c230); for (const x of [-3.4, 3.4]) { f.tube(x, 0.4, 44, 0.9, 0.5, 0.8, 7, 0x5b8a50); f.tube(x, 1, 44, 0.55, 0.1, 0.6, 7, 0x6b9a48); } // the island and its flag
    f.box(-10, 0, 72, 40, 0.9, 15, stone); f.box(-10, 0.9, 72, 39.6, 4.3, 14.6, logs); for (let y = 1.6; y < 5; y += 0.72) f.box(-10, y, 72, 39.9, 0.12, 14.9, dark); f.roof(-10, 5.2, 72, 42, 17, 4.6, green, logs); // the lodge
    { const w = at(solid, face(s, -10, 63.4)); w.box(0, 5, 0, 13, 0.3, 3.4, dark); w.roof(0, 5.2, -1.6, 13, 6.4, 3.4, green, cream, true); for (const x of [-6, -2.6, 2.6, 6]) { w.box(x, 0.9, 1.2, 0.42, 4.2, 0.42, dark); w.box(x, 0, 1.2, 0.8, 0.95, 0.8, stone); } w.box(0, 0, 0.9, 13, 0.35, 3, 0xb08a5e); w.box(0, 0.35, -1.15, 1.7, 2.7, 0.14, 0x9b2f2a); w.box(0, 1.7, -1.05, 0.9, 0.9, 0.1, 0x35505e); for (const x of [-4.2, 4.2]) { w.box(x, 1.2, -1.14, 2.5, 1.9, 0.12, cream); w.box(x, 1.35, -1.06, 2.2, 1.6, 0.1, 0x35505e); w.box(x, 1.35, -1, 0.1, 1.6, 0.08, cream); } for (const x of [-15, -10.5, 10.5, 15]) { w.box(x, 1.7, -1.14, 2.4, 2, 0.12, cream); w.box(x, 1.85, -1.06, 2.1, 1.7, 0.1, 0x35505e); w.box(x, 1.85, -1, 0.1, 1.7, 0.08, cream); } }
    f.box(-24, 0, 77, 2.6, 12.4, 2.2, 0x9c5a44, 0x6d4a3c); f.box(-24, 12.4, 77, 3, 0.4, 2.6, stone); // chimney
    f.box(22, 0, 75.1, 24, 6.4, 23, 0xc3b79c, 0x8f989b); f.box(22, 5.9, 75, 24.5, 0.9, 23.5, green, 0x8f989b); f.box(16, 0, 63.5, 8, 4.9, 0.14, cream); for (const y of [1.2, 2.4, 3.6]) f.box(16, y, 63.42, 8, 0.1, 0.1, 0xb9b2a0); f.box(16, 3.7, 63.4, 6, 0.6, 0.08, 0x35505e); // the garage. The other door moves, so it is in main.js
    { const { x, z, w, d } = S.MARK, y = 0.105, c = 0xf2c230; for (const k of [-1, 1]) { l.flat(x + k * w / 2, z, 0.3, d, c, y); l.flat(x, z + k * d / 2, w + 0.3, 0.3, c, y); } for (const k of [-1, 1]) f.box(x + k * 4.45, 0, 62.5, 0.4, 1.1, 0.4, c); } // the box to stop in, and two posts
    p.flat(43.5, 70, 14, 13, 0xc4a77e, 0.07); f.box(43, 0.75, 70, 4.2, 0.14, 1.7, 0xa06f42); for (const k of [-1, 1]) { f.box(43, 0.42, 70 + k * 1.35, 4.2, 0.12, 0.5, 0xa06f42); f.box(43 + k * 1.6, 0, 70, 0.2, 0.8, 2.6, dark); } f.box(47.8, 0, 74, 1.7, 1, 0.9, 0x2b2f33); f.tube(47.8, 1, 74, 0.55, 0.5, 0.5, 8, 0xc8322b); for (const [x, z] of [[38, 65], [49, 65], [38, 75.4], [49, 75.4]]) f.box(x, 0, z, 0.18, 3.4, 0.18, dark); for (const z of [65, 75.4]) f.box(43.5, 3.3, z, 11.2, 0.08, 0.08, 0x22262a); for (let i = 0; i < 9; i++) for (const z of [65, 75.4]) f.box(38.8 + i * 1.18, 3.1, z, 0.2, 0.22, 0.2, 0x3f5560); // the patio, with a grill and a string of lights
    for (const x of [-4.55, 4.55]) f.box(x, 0, 11.5, 0.5, 4.7, 0.5, dark); f.box(0, 1.7, 11.5, 8.6, 3, 0.4, cream); f.box(0, 4.7, 11.5, 10, 0.3, 0.8, green); } // the sign by the road

  /* rail crossing on Main Street */
  function crossbuck(q) { const f = at(solid, q); f.box(0, 0, 0, 0.25, 4.4, 0.25, 0xcfd6da); f.box(0, 3.4, 0.2, 2.6, 0.4, 0.1, 0xf4f4ee); f.box(0, 2.6, 0.2, 0.4, 2, 0.1, 0xf4f4ee); for (const k of [-0.8, 0.8]) f.tube(k, 2.1, 0.1, 0.35, 0.35, 0.5, 8, 0xc8322b); f.box(1.2, 1, 0, 0.4, 6.5, 0.3, 0xf4f4ee); }
  { const z = C.RAIL[3].z; for (const [x, dz, h] of [[-9.5, 9, 0], [9.5, -9, Math.PI]]) crossbuck({ x: TOWN.x + x, z: z + dz, h });
    const f = at(pads, { x: TOWN.x, z }); f.over('flat', 0, 0, 16, 12, 0x7a7d7c, 0.085);
    const a = C.RAIL[1], b = C.RAIL[2], h = Math.atan2(b.x - a.x, b.z - a.z), l = Math.hypot(b.x - a.x, b.z - a.z); let i = 0; for (let s = -330; s < 78; s += 17) { const g = at(solid, { x: b.x - (b.x - a.x) / l * (90 - s), z: b.z - (b.z - a.z) / l * (90 - s), h }); if (s < -160 && i > 9) break; const c = i > 21 ? 0xf0651f : [0x8a4a34, 0x9aa0a0, 0x6d7a55, 0x8a4a34, 0xc0a24a][i % 5]; g.box(2.6, 1, 0, 3, 3.6, 15.5, c); g.box(2.6, 0.3, 0, 2.2, 0.7, 14, 0x2b2b2b); i++; } }

  /* farms */
  function farm(f, q) { const barn = [0xa83c2e, 0xf1ece0, 0x8f3a30][q.look || 0]; f.box(0, 0, 0, 11, 6, 15, barn); f.roof(0, 6, 0, 11, 15, 3.8, 0xb9bec0, barn, true); f.box(0, 0, 7.55, 4, 4, 0.1, 0xf4f0e4); f.tube(11, 0, -4, 2.4, 2.4, 13, 10, 0xc6cdd0); f.tube(11, 13, -4, 2.4, 0.01, 1.8, 10, 0xaeb7ba); f.box(-17, 0, 6, 9, 5.6, 8, 0xf3efe4); f.roof(-17, 5.6, 6, 9, 8, 2.6, 0x54504c, 0xf3efe4);
    f.box(-17, 0, 11, 6.4, 0.4, 2, 0xb9b2a4); f.box(-17, 2.6, 11, 6.8, 0.2, 2.2, 0x54504c); for (const x of [-19.9, -14.1]) f.box(x, 0.4, 11.8, 0.2, 2.2, 0.2, 0xf4f4ee); f.box(-17, 0.4, 10.03, 1, 2, 0.06, 0x7a2f28); for (const x of [-19.6, -14.4]) for (const y of [1.1, 3.9]) f.box(x, y, 10.03, 1.2, 1.3, 0.06, 0x3f5560); f.box(-17, 3.9, 10.03, 1.2, 1.3, 0.06, 0x3f5560); } // the front of the farmhouse
  for (const q of C.FARMS) { const f = at(solid, q); farm(f, q);
    const gate = f.p(-17, 0, 25), n = S.nearestRoad(gate[0], gate[2]); if (n.e.label === 'US 6') { const g = at(pads, q), far = 25 + n.over; g.flat(-17, (24 + far) / 2, 4.6, far - 24, 0xcdbf9f, 0.07); g.oval(-17, 23, 19, 19, 0xcdbf9f, 0.07); g.flat(-17, 14.2, 1.2, 4.5, 0xc9c5b8, 0.075); } } // a gravel lane with room to turn a van around

  /* trees */
  const c2 = new T.Color(), leaf = [];
  for (let i = 0; i < 6; i++) { c2.setHSL(0.3 + i * 0.018, 0.34, 0.25 + i * 0.015); leaf.push(c2.getHex()); }
  const elm = [0x5f8f42, 0x6b9a48, 0x54823e, 0x7aa24a, 0x8da84c, 0x5b8a50], maple = [0x9c3a2e, 0xb0452f, 0x8a3336, 0xc0603a, 0x7f8f3e, 0xa63c34]; // maple: the red ones, which are red from spring on
  function plant(f, k) { // null: no lid on a part that another part covers
    const s = k.size, i = Math.floor(k.tint * 5.99), green = k.kind === 'maple' ? maple : elm;
    if (k.kind === 'pine') { f.tube(0, 0, 0, 0.45 * s, 0.35 * s, 2.2 * s, 4, 0x8a6a48, null); f.tube(0, 1.5 * s, 0, 2.7 * s, 0, 5.5 * s, 6, leaf[i]); f.tube(0, 5.2 * s, 0, 1.9 * s, 0, 4.8 * s, 6, leaf[i]); }
    else { f.tube(0, 0, 0, 0.4 * s, 0.3 * s, 4.4 * s, 4, 0x7a5f45, null); f.tube(0, 3.4 * s, 0, 1.5 * s, 3.5 * s, 2.3 * s, 6, green[i], null); f.tube(0, 5.7 * s, 0, 3.5 * s, 2.6 * s, 1.9 * s, 6, green[i], null); f.tube(0, 7.6 * s, 0, 2.6 * s, 0, 1.4 * s, 6, green[i]); }
  }
  for (const k of [...C.TREES, ...C.TOWNS.TREES]) plant(at(solid, { x: k.x, z: k.z, h: k.tint * 6 }), k);
  restArea.plant = plant; new Prairie(land, solid, farm, plant).note(); hamlets({ at, solid, pads: pads2, lines: lines2, text, plant }); riverside({ land, at, solid, wet: road2, text, plant }); drawCities({ land, at, solid, road: road2, lines: lines2, pads: pads2, text, plant });
  for (const [x, z, h] of CROSSINGS) for (const k of [0, 1]) crossbuck({ x: x + (k ? 1 : -1) * (Math.cos(h) * 9.5 + Math.sin(h) * 11), z: z + (k ? 1 : -1) * (Math.cos(h) * 11 - Math.sin(h) * 9.5), h: h + (k ? 0 : Math.PI) }); // where a road crosses the tracks
  for (const [x, z, h = 0, long = 22] of WATERS) for (const k of [-1, 1]) { const f = at(solid, { x: x + k * 7.6 * Math.cos(h), z: z - k * 7.6 * Math.sin(h), h }); f.box(0, 0, 0, 0.4, 0.95, long, 0xcfcfc8); f.box(0, -0.2, 0, 0.7, 0.4, long + 0.6, 0xb9b8b0); if (h) { f.box(k * 0.75, -3, 0, 0.5, 3.05, long + 3, 0xb9b8b0); f.box(k * 1.02, -3, 0, 0.1, 2.5, long * 0.5, 0x2f3a38); } } // the low walls where a road crosses the canal
  new Arches(land, solid, white).note();
  for (const s of S.RESTS) (s.view ? overlook : restArea)(s, { solid, road: road2, lines: lines2, pads: pads2, at, S, face, text, plant });

  /* signs */
  function sign(rows, p, h, w, hh, up, color = '#0a6248') { const f = at(solid, { ...p, h }); for (const x of [-w * 0.36, w * 0.36]) f.box(x, 0, -0.15, 0.2, up + hh, 0.2, 0x55595c); f.box(0, up - 0.08, -0.1, w + 0.2, hh + 0.16, 0.1, 0xf4f4ee); text(rows, { ...p, h }, 0, up + hh / 2, 0, w, hh, color, '#ffffff'); }
  const W = (x, z) => ({ x: TOWN.x + x, z: TOWN.z + z }), PI = Math.PI;
  for (const q of SIGNS) sign(q.rows, q, q.h, q.w, q.tall, q.up, q.color); // where they stand is in signs.js
  for (const [name, x] of [['7th St', 680], ['8th St', 736], ['9th St', 792], ['10th St', 848], ['IL 26', 610]]) { const p = W(x - 8, 9.5), labels = [PI / 2, -PI / 2].map(h => label(name, { ...p, h }, 0, 3.3, 0.1, 3.6, 0.9, '#0a6248', '#ffffff')); posts.push({ ...p, h: 0, labels }); }
  for (const [name, z] of [['Thompson St', 414], ['Park Ave', 175], ['Marion St', 80], ['Peru St   US 6', 0], ['Crown St', -100], ['Central Ave', -198], ['Farnham St', -303], ['Washington St', -399], ['Hudson St', -550], ['Elm Pl   US 34', -701]]) { const p = W(10.5, z + 9.5), labels = [0, PI].map(h => label(name, { ...p, h }, 0, 3.3, 0.1, 4.4, 0.8, '#0a6248', '#ffffff')); posts.push({ ...p, h: 0, labels }); }

  /* sidewalks, parking and crosswalks. Where they are is in street.js, the lampposts and the rest in props.js */
  { const Q = street(S), walk = 0xcac6ba, stone = 0xe2dfd6, white = 0xf4f4ee, ribbon = (L, [a, b], y, c) => { for (let i = 1; i < a.length; i++) L.quad([a[i - 1][0], y, a[i - 1][1]], [b[i - 1][0], y, b[i - 1][1]], [b[i][0], y, b[i][1]], [a[i][0], y, a[i][1]], c); };
    for (const q of Q.walks) ribbon(pads, q, 0.075, walk);
    for (const q of Q.bays) { const h = q.along, f = at(road, { x: q.x, z: q.z, h }), l = at(lines, { x: q.x, z: q.z, h }); f.flat(0, 0, q.wide + 0.1, q.long + (q.n ? 0.6 : 0), 0x62676a, 0.095); for (let i = 0; q.n && i <= q.n; i++) l.flat(0, (i / q.n - 0.5) * q.long, q.wide - 0.2, 0.14, white, 0.12); }
    for (const q of Q.curbs) ribbon(lines, q, 0.11, stone);
    for (const q of Q.zebras) { const f = at(lines, { x: q.x, z: q.z, h: q.along }), n = Math.floor((q.half - 0.4) / 0.6); for (let i = -n; i <= n; i += 1) if ((i + n) % 2 === 0) f.flat(i * 0.6, 0, 0.6, 2.4, white, 0.14); } }

  const near = (x, z, far) => land.near(x, z, far); // far: how far you can see, less in bad weather
  return Object.assign(near, { land, windows: windows.real.material, white: white.real.material, posts });
}
