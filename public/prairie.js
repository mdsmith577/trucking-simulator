// Draws the land west of Princeton: hills with fields, I-80 with its shoulders, ditches and the grass in the middle, trees and farms. The height of the ground is in land.js, what stands on it in plains.js.
// Everything here is worked out for one map square at a time, only when pieces.js builds that square. So a longer road costs nothing at the start.
import { BEDS, DECK, EDGE, END, FLAT, bedGap, beside, hill, inGap, level, line, median, offset, over80, rise, road80, under80, wideAt } from './land.js';
import { EXIT19, EXIT27, EXIT33, EXIT45, OVERS, REST } from './west.js';
import { CELL, FIELD, RAILING, STREAMS, cell, dice, railed, stream } from './plains.js';
import { OVERPASS, PIERS } from './roads.js';
import { townAt } from './towns.js';
import { SIZE, Spot } from './shapes.js';

const CROPS = [0xd9bf62, 0xc4a94f, 0xa9b95c, 0x8fae58, 0xd2b75a, 0xb7a865, 0x7fa04e], GRASS = 0x8db05a, ROAD = 0x565b5f, WHITE = 0xf4f4ee, YELLOW = 0xf2c230, PAVED = 0x74797b;
const shade = (hex, k) => [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.round((hex >> b & 255) * k)) << b, 0), TONES = new Map(), tone = (hex, n) => { let l = TONES.get(hex); if (!l) TONES.set(hex, l = [0.97, 0.99, 1.008, 1.025].map(k => shade(hex, k))); return l[n]; };
// Is there an exit lane beside I-80 here? The same on both sides, see ramps in roads.js. The painted edge is a broken line there.
export const lane80 = x => [[OVERPASS.x, 215, 400], [EXIT33.x, 215, 392], [EXIT27.x, 215, 392], [EXIT19.x, 215, 392], [REST, 155, 296]].some(([c, a, b]) => Math.abs(x - c) > a && Math.abs(x - c) < b) || [[-707, -520], [-205, -58]].some(([a, b]) => x - EXIT45.x > a && x - EXIT45.x < b);
const SOUTH = [[EDGE, 420], [-4300, 250], [-5300, 0], [-6900, -150], [-8000, 330], [-8900, 330], [-11300, -640], [-12400, -640], [-13500, -1150], [END, -1150]], south = x => { for (let i = 1; i < SOUTH.length; i++) { const [a, z] = SOUTH[i - 1], [b, y] = SOUTH[i]; if (x >= b) return z + (y - z) * Math.min(1, Math.max(0, (a - x) / (a - b))); } return -640; }; // how far south there is something to drive to
const north = x => x < -15900 ? -4620 : x < -13000 ? -3500 : 1e9; // how far north the land is drawn at least: there is a town there
const FINE = SIZE / 13, SLAB = SIZE / 40; // meters between two points of the land, and between two of I-80

export class Prairie {
  // land: Pieces. solid: the layer for all of it. farm and plant: how world.js draws those
  constructor(land, solid, farm, plant) { this.land = land; this.solid = solid; this.farm = farm; this.plant = plant; }
  note() { // one small note for each part of each square. The order in time matters little, because all of it has depth
    for (let i = Math.floor((END - 860) / SIZE); (i + 1) * SIZE <= EDGE + 1; i++) { const z = line(Math.max(END, Math.min(EDGE, (i + 0.5) * SIZE))); for (let j = Math.floor(Math.min(z - 980, north((i + 0.5) * SIZE)) / SIZE); j <= Math.floor(Math.max(z + 980, south((i + 0.5) * SIZE) + 780) / SIZE); j++) for (const part of ['ground', 'road', 'beds', 'things']) this.land.note(this.solid, this, 'draw', [part, i, j], [`${i},${j}`]); }
  }
  // A triangle belongs to the square of its first corner, so each square draws a little past its edges and keeps only its own.
  draw(part, i, j) { const L = this.solid.real, lit = L.lit, was = [L.only, lit.only]; L.only = lit.only = `${i},${j}`; this[part](L, i, j); [L.only, lit.only] = was; }
  // Under I-80 the land is pushed down, out of sight below the road that is drawn there
  low(x, z) { const o = Math.abs(line(x) - z) < 160 ? Math.abs(offset(x, z)) : 999; const gap = o < 60 ? under80(x, z) : 0; /* 1 where US 6 goes under I-80 */ let down = x > END - 6 && o < 41 ? 2.6 * (1 - gap) * (1 - Math.max(0, Math.min(1, (o - 27) / 14))) : 0; const g = bedGap(x, z); if (g < 28) down = Math.max(down, 2.6 * (1 - Math.max(0, (g - 13) / 15)) * Math.min(1, (1 - level(x, z)) * 6) * Math.min(1, Math.max(0, (o - 47) / 30, gap))); return hill(x, z) - down; }
  // The other roads, the canal and the bare part of the railroad: like I-80, each is one strip of touching colors with a grass bank on both sides. In the towns and at the exits the ground is level, and world.js paints them on it
  beds(L, i, j) {
    if (!this.where) { this.where = new Map(); BEDS.forEach((b, n) => b.pts.forEach((p, k) => { if (k) for (const a of [-60, 60]) for (const c of [-60, 60]) { const s = Math.floor((p.x + a) / SIZE) + ',' + Math.floor((p.z + c) / SIZE); let m = this.where.get(s); if (!m) this.where.set(s, m = new Map()); (m.get(n) || m.set(n, new Set()).get(n)).add(k); } })); } // which parts of which bed are near a square
    for (const [n, list] of this.where.get(`${i},${j}`) || []) {
      const b = BEDS[n], h = b.half, p = b.pts, creek = b.kind === 'creek', water = creek || b.kind === 'canal', rows = new Map(), high = (m, i, w, side) => { const key = i * 1000 + w * 10 + side; let q = rows.get(key); if (!q) { const x = m.x + m.u * w * side, z = m.z + m.v * w * side; rows.set(key, q = [x, hill(x, z), z]); } return q; }; for (const k of list) { const q = p[k - 1], r = p[k]; if (level(q.x, q.z) > 0.999 && level(r.x, r.z) > 0.999) continue; if (water && Math.min(Math.abs(offset(q.x, q.z)), Math.abs(offset(r.x, r.z))) < 58) continue;
        if (b.rides) continue; // beside US 6 it lies on the bank of the road
        const dash = k % 2, edge = [[h + 1.6, PAVED, 0.06]], cut = (b.kind === 'road' ? [[dash ? 0.14 : 0, YELLOW, 0.09], [h - 0.72, ROAD, 0.09], [h - 0.5, WHITE, 0.09], [h, ROAD, 0.09], ...edge] : creek ? [[4.2, 0x5f9fae, -0.5], [4.8, 0xa79a72, 0.1], [6, 0x7ba052, 0.25]] : water ? [[8, 0x5f9fae, -0.7], [11, 0x8f9a72, 0.35], [13, 0xb9ad8c, 0.4]] : [[4.4, 0x8d877c, 0.24], [6, 0x8d877c, 0.1]]).concat([[h + 8, GRASS, 0.05], [h + 15, GRASS, 0.05], [h + 23, GRASS, 0.05], [h + 30, GRASS, -0.5]]);
        for (const side of [1, -1]) { let o1 = 0, up1 = cut[0][2]; for (const [o, color, up] of cut) { if (o <= o1) { up1 = up; continue; } const at = (m, i, w, y) => { const p = high(m, i, w < h ? 0 : w, side); return w < h ? [m.x + m.u * w * side, p[1] + y, m.z + m.v * w * side] : [p[0], p[1] + y, p[2]]; }, a = at(q, k - 1, o1, up1), c = at(q, k - 1, o, up), d = at(r, k, o, up), e = at(r, k, o1, up1), t = color === GRASS ? tone(GRASS, 1 + (dice(k, o | 0, side + 5) * 3 | 0)) : color; if (water && [a, c, d, e].some(v => bedGap(v[0], v[2], 'road') < 3)) { o1 = o; up1 = up; continue; } /* never over a road that crosses it */ if (b.pin && !water && color === GRASS && o1 > h && [a, c, d, e].some(v => Math.min(bedGap(v[0], v[2], 'creek'), bedGap(v[0], v[2], 'canal')) < 0)) { o1 = o; up1 = up; continue; } /* and its grass bank is open where the water comes up to the bridge */ side > 0 ? L.quad(a, c, d, e, t) : L.quad(c, a, e, d, t); o1 = o; up1 = up; } }
      }
      if (water) for (const k of list) { const q = p[k - 1], r = p[k], a = Math.abs(offset(q.x, q.z)), c = Math.abs(offset(r.x, r.z)); if ((a < 58) === (c < 58) || a > 200) continue; const m = a > c ? q : r, f = new Spot(L, { x: m.x, z: m.z, h: Math.atan2(r.x - q.x, r.z - q.z), y: hill(m.x, m.z) }); f.box(0, -2, a > c ? 1.2 : -1.2, 24, 4, 1, 0xb9b8b0); f.box(0, -1, a > c ? 0.65 : -0.65, 15, 1.9, 0.2, 0x2f3a38); } // the concrete tunnel under I-80
    }
  }
  ground(L, i, j) {
    const n = 13, P = []; for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) { const x = i * SIZE + a * FINE, z = j * SIZE + b * FINE; P.push([x, this.low(x, z), z]); }
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const p = P[a * (n + 1) + b], q = P[(a + 1) * (n + 1) + b], r = P[(a + 1) * (n + 1) + b + 1], s = P[a * (n + 1) + b + 1], x = p[0] + FINE / 2, z = p[2] + FINE / 2, o = Math.abs(offset(x, z)), fi = Math.floor(x / FIELD[0]), fj = Math.floor(z / FIELD[1]);
      const near = o < 56 || Math.min(Math.abs(x - EXIT45.x + 180) < 230 ? 235 : 190, wideAt(x)) > o - 16 || bedGap(x, z) < 24 || townAt(x, z), wet = stream(x, z) < 26, edge = (z - fj * FIELD[1] < 9 || x - fi * FIELD[0] < 9) && dice(fi, fj, 5) < 0.6, c = near || edge ? GRASS : wet ? 0x7ba052 : CROPS[Math.floor(dice(fi, fj, 3) * 7)], row = near || wet || edge ? Math.floor(dice(a + i * 13, b + j * 13, 9) * 4) : (dice(fi, fj, 4) < 0.5 ? a : b) % 2 ? 1 : 2;
      L.quad(p, s, r, q, tone(c, row)); // p first: it is always inside this square. Starting at s left out the last row of every square (fixed in version 46)
    }
  }
  road(L, i, j) {
    const y0 = line((i + 0.5) * SIZE); if (y0 < j * SIZE - 170 || y0 > (j + 1) * SIZE + 170) return;
    for (const O of OVERS) this.span(L, i, O);
    for (let k = -4; k < 44; k++) {
      const x = i * SIZE + k * SLAB, x2 = x + SLAB; if (x < END - 1 || x2 > EDGE + 0.1 || inGap((x + x2) / 2)) continue; const up80 = rise(x) + rise(x2) > 0, tall = p => { if (!up80) return hill(p.x, p.z); const b = over80(p.x, p.z), y = hill(p.x, p.z); return y + b + (hill(p.x, p.z, false) - y) * Math.min(1, b); }; /* tall: the ground, and the bank up to the bridge over US 6 on it */ const n = Math.round(x / SLAB), on = n % 2 === 0, m = median(x), m2 = median(x2), w = m / 2, w2 = m2 / 2, broken = lane80(x) && !on;
      // [from the middle, there and at the next slab, what is painted up to here, how much above the ground]
      const cut = [[0, 0], [Math.max(0, m - 1.2), Math.max(0, m2 - 1.2), GRASS, 0.04], [m, m2, PAVED], [m + 0.2, m2 + 0.2, ROAD], [m + 0.45, m2 + 0.45, YELLOW], [m + 5.26, m2 + 5.26, ROAD], [m + 5.54, m2 + 5.54, on ? WHITE : ROAD], [m + 10.28, m2 + 10.28, ROAD], [m + 10.5, m2 + 10.5, broken ? ROAD : WHITE], [m + 11, m2 + 11, ROAD], [m + 11 + w, m2 + 11 + w2, PAVED], [FLAT, FLAT, GRASS, 0.05], [24.5, 24.5, GRASS, 0.03], [28, 28, GRASS, 0.03], [32, 32, GRASS, 0.03], [36, 36, GRASS, 0.03], [41, 41, GRASS, 0.04], [47, 47, GRASS, -0.5]];
      for (const side of [1, -1]) { let a = null, b = null; for (const [o, o2, color, up = 0.09] of cut) { if (a && o - a.o < 0.001 && o2 - b.o < 0.001) continue; const p = beside(x, o * side), q = beside(x2, o2 * side), A = { o, v: [p.x, tall(p) + up, p.z] }, B = { o: o2, v: [q.x, tall(q) + up, q.z] }; if (a) side > 0 ? L.quad(a.v, A.v, B.v, b.v, color === GRASS ? tone(GRASS, 1 + (dice(n, o * 4 | 0, 2) * 3 | 0)) : color) : L.quad(A.v, a.v, b.v, B.v, color === GRASS ? tone(GRASS, 1 + (dice(n, o * 4 | 0, 6) * 3 | 0)) : color); a = A; b = B; }
        if (railed(x, side) && railed(x2, side)) { const p = beside(x, side * RAILING), q = beside(x2, side * RAILING), y = tall(p), y2 = tall(q), v = [[p.x, y + 0.45, p.z], [q.x, y2 + 0.45, q.z], [q.x, y2 + 0.82, q.z], [p.x, y + 0.82, p.z]]; L.quad(...v, 0xcfd6da); L.quad(v[1], v[0], v[3], v[2], 0xb7bfc3); new Spot(L, { ...p, y }).box(0, 0, side * 0.15, 0.16, 0.8, 0.16, 0x8a6a48); } }
    }
  }
  // A bridge that I-80 itself is on: one deck for each direction with a hole between them, the walls at both ends and the pillars. Everything is drawn from both sides, because you drive over it and under it
  span(L, i, O) {
    if ((i + 1) * SIZE < O.x - 75 || i * SIZE > O.x + 75) return; const both = (a, b, c, d, col) => { L.quad(a, b, c, d, col); L.quad(d, c, b, a, col); }, STONE = 0xb9b8b0, PALE = 0xcfcfc8, UNDER = 0xc9cee6, w = O.half, at = (x, o, y) => { const p = beside(x, o); return [p.x, y, p.z]; }, top = x => road80(x) + rise(x), n = Math.round(w * 2 / SLAB);
    for (let k = 0; k < n; k++) { const x = O.x - w + k * SLAB, x2 = x + SLAB, y = top(x), y2 = top(x2), m = median(x), on = Math.round(x / SLAB) % 2 === 0, cut = [[m - 1.2], [m, PAVED], [m + 0.2, ROAD], [m + 0.45, YELLOW], [m + 5.26, ROAD], [m + 5.54, on ? WHITE : ROAD], [m + 10.28, ROAD], [m + 10.5, WHITE], [m + 11, ROAD], [DECK, PAVED]];
      for (const s of [1, -1]) { for (let c = 1; c < cut.length; c++) { const a = cut[c - 1][0] * s, b = cut[c][0] * s; both(at(x, a, y + 0.09), at(x, b, y + 0.09), at(x2, b, y2 + 0.09), at(x2, a, y2 + 0.09), cut[c][1]); }
        const a = (m - 1.6) * s, b = (DECK + 0.3) * s; both(at(x, a, y - 1.1), at(x, b, y - 1.1), at(x2, b, y2 - 1.1), at(x2, a, y2 - 1.1), UNDER);
        for (const [o, p] of [[a, (m - 1.2) * s], [b, DECK * s]]) { both(at(x, o, y - 1.1), at(x2, o, y2 - 1.1), at(x2, o, y2 + 1), at(x, o, y + 1), PALE); both(at(x, p, y), at(x2, p, y2), at(x2, p, y2 + 1), at(x, p, y + 1), 0xdad9d2); both(at(x, o, y + 1), at(x2, o, y2 + 1), at(x2, p, y2 + 1), at(x, p, y + 1), PALE); } } } // the low walls on both edges of a deck
    for (const g of [1, -1]) { const x = O.x + g * w, xb = x + g * 0.8, m = median(x), row = []; for (let o = -40; o <= 40; o += 2) row.push(o); row.push(-FLAT, FLAT, -m + 1.2, m - 1.2); row.sort((a, b) => a - b); const lid = o => Math.abs(o) < FLAT + 0.1 && Math.abs(o) > m - 1.3 ? 0.02 : 0.12; /* below the road, or it shows as a line across it */
      const up = (o, q) => { const p = beside(x + g * 0.4, o); return road80(x) + (Math.abs(o) < FLAT + 0.1 ? rise(x) : over80(p.x, p.z)) + q; }, low = o => { const p = beside(x, o); return hill(p.x, p.z, false) - 1.5; };
      for (let k = 1; k < row.length; k++) { const a = row[k - 1], b = row[k]; both(at(x, a, low(a)), at(x, b, low(b)), at(x, b, up(b, lid(b))), at(x, a, up(a, lid(a))), STONE); both(at(x, a, up(a, lid(a))), at(x, b, up(b, lid(b))), at(xb, b, up(b, lid(b))), at(xb, a, up(a, lid(a))), 0xc4c3bb); }
      for (const [q, h] of [[1, 0.95]]) { const y = top(x), a = -m + 1.2, b = m - 1.2; for (const f of [x, xb]) both(at(f, a, y + 0.12), at(f, b, y + 0.12), at(f, b, y + h), at(f, a, y + h), 0xdad9d2); both(at(x, a, y + h), at(x, b, y + h), at(xb, b, y + h), at(xb, a, y + h), PALE); } } // the barrier in the grass, in front of the hole
    const rows = PIERS.filter(p => p.O === O); for (const p of rows) { const f = new Spot(L, { ...p, y: hill(p.x, p.z) }); f.box(0, -0.5, 0, 1.3, O.top - 1.4, 1.3, 0xc9c8c0); f.box(0, 0, 0, 2, 0.8, 2, STONE); } for (let k = 0; k < rows.length; k += 2) { const a = rows[k], b = rows[k + 1], f = new Spot(L, { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, h: a.h, y: hill(a.x, a.z) }); f.box(0, O.top - 2, 0, 1.5, 0.9, Math.hypot(a.x - b.x, a.z - b.z) + 5, STONE); }
  }
  things(L, i, j) {
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const c = cell(a, b), far = (p, r) => p.x < i * CELL - r || p.x > (i + 1) * CELL + r || p.z < j * CELL - r || p.z > (j + 1) * CELL + r; for (const k of c.trees) if (!far(k, 7)) this.plant(new Spot(L, { ...k, h: k.tint * 6, y: hill(k.x, k.z) - 0.25 }), k); for (const q of c.farms) if (!far(q, 34)) this.farm(new Spot(L, { ...q, y: hill(q.x, q.z) }), q); }
    // the streams: a strip of water in the lowest ground, and a concrete tunnel where I-80 crosses
    for (const S of STREAMS) for (let s = 1; s < S.length; s++) { const [ax, az] = S[s - 1], [bx, bz] = S[s], n = 5; for (let k = 0; k < n; k++) { const at = t => { const x = ax + (bx - ax) * t, z = az + (bz - az) * t, l = Math.hypot(bx - ax, bz - az), u = (bz - az) / l, v = -(bx - ax) / l; return [1, -1].map(o => { const X = x + u * o * 4.2, Z = z + v * o * 4.2; return [X, this.flat(x, z) + 0.22, Z]; }); }, p = at(k / n), q = at((k + 1) / n); if (Math.abs(offset(p[0][0], p[0][2])) < 50 || bedGap(p[0][0], p[0][2]) < 34 || bedGap(q[0][0], q[0][2]) < 34 || p[0][0] > EDGE - 60) continue; L.quad(p[1], p[0], q[0], q[1], 0x5f9fae); L.quad(q[1], q[0], p[0], p[1], 0x5f9fae); } }
  }
  // The land as it is drawn, straight between its points. Something thin lying on it needs this
  flat(x, z) { const a = Math.floor(x / FINE), b = Math.floor(z / FINE), u = x / FINE - a, v = z / FINE - b, h = (i, j) => this.low((a + i) * FINE, (b + j) * FINE); return Math.max(h(0, 0) * (1 - u) * (1 - v) + h(1, 0) * u * (1 - v) + h(0, 1) * (1 - u) * v + h(1, 1) * u * v, hill(x, z) - 0.1); }
}

/* the real rest area at mile 51, one on each side. s: from RESTS in sim.js. Made up, but the parking, the brick building, the picnic tables and the playground are what is there in life */
export function restArea(s, { solid, road, lines, pads, at, S, face, text, }) {
  const f = at(solid, s), g = at(road, s), l = at(lines, s), p = at(pads, s), brick = 0x9c5a44, roof = 0x5f4a3c, cream = 0xefe6d2, wood = 0x8a6440;
  p.flat(0, 49, 118, 74, 0x86ad58, 0.03); for (const x of [-38, 38]) g.flat(x, 27, 13, 44, 0x7d8183, 0.06); g.flat(0, S.LANE, 89, 29, 0x7d8183, 0.06); p.flat(0, 61, 60, 3, 0xcfcabd, 0.05);
  for (const q of S.PARK) { for (const k of [-1, 1]) { l.flat(q.x, q.z + k * 2.6, 22, 0.2, WHITE, 0.1); l.flat(q.x + k * 11, q.z, 0.2, 5.2, WHITE, 0.1); } }
  f.box(0, 0, 70, 26, 3.6, 12, brick); f.box(0, 0, 70, 26.2, 0.7, 12.2, 0xb9b2a4); f.roof(0, 3.6, 70, 29, 15, 4.2, roof, brick); f.box(0, 0, 62.6, 7, 0.25, 3.2, 0xcfcabd); f.roof(0, 3.7, 63.4, 8, 5, 2.6, roof, cream, true); for (const x of [-3.3, 3.3]) { f.box(x, 0, 61.4, 0.5, 3.7, 0.5, wood); f.box(x, 0, 61.4, 0.9, 0.9, 0.9, 0xb9b2a4); }
  const w = at(solid, face(s, 0, 64)); w.box(0, 0.1, 0, 3.2, 2.7, 0.14, 0x35505e); for (const x of [-10, -7, 7, 10]) { w.box(x, 1, 0, 2, 1.7, 0.12, cream); w.box(x, 1.1, 0.05, 1.7, 1.5, 0.12, 0x35505e); } w.box(4.4, 0.1, 0.5, 1, 1.9, 0.8, 0xc8322b); w.box(5.5, 0.1, 0.5, 1, 1.9, 0.8, 0x2c5a8a); // two vending machines by the door
  f.tube(0, 0, 60.5, 0.12, 0.08, 11, 6, 0xe6e9ea); f.box(1.4, 9.2, 60.5, 2.7, 1.6, 0.06, 0x2c4a7e); f.box(1.4, 9.2, 60.5, 2.72, 0.5, 0.08, 0xf2c230);
  for (const x of [-32, 32]) { for (const a of [-3.6, 3.6]) for (const b of [-2.6, 2.6]) f.box(x + a, 0, 68.5 + b, 0.25, 2.7, 0.25, wood); f.roof(x, 2.7, 68.5, 8.6, 6.6, 1.9, roof, cream); f.box(x, 0.75, 68.5, 3.4, 0.12, 1.2, 0xa06f42); f.box(x, 0, 68.5, 0.3, 0.75, 0.8, wood); for (const b of [-1.1, 1.1]) f.box(x, 0.42, 68.5 + b, 3.4, 0.1, 0.42, 0xa06f42); }
  p.flat(-20, 79, 13, 9, 0xd9c08a, 0.05); for (const x of [-24, -17]) for (const k of [-1, 1]) f.box(x, 0, 79 + k * 1.2, 0.16, 2.8, 0.16, 0xc8322b); f.box(-20.5, 2.7, 79, 7.2, 0.16, 0.16, 0xf2c230); for (const x of [-22, -19.4]) { for (const k of [-0.3, 0.3]) f.box(x + k, 0.7, 79, 0.04, 2, 0.04, 0x777777); f.box(x, 0.6, 79, 0.8, 0.08, 0.4, 0x2c5a8a); } // the swings
  for (const [x, z, k] of [[-46, 63, 0.9], [-52, 74, 1.1], [-41, 78, 1], [41, 79, 1.1], [47, 66, 0.9], [53, 76, 1], [16, 81, 0.9], [-6, 83, 1], [24, 62.6, 0.6], [-22, 62.6, 0.6]]) { const q = S.toWorld(s, x, z); restArea.plant(at(solid, { ...q, h: x }), { size: k, tint: Math.abs(x * 7 % 10) / 10, kind: 'elm' }); }
  text(['REST AREA'], face(s, 0, 61.1), 0, 3.35, 0, 5.2, 0.7, '#5f4a3c', '#ffffff');
}
