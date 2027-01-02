// Draws I-74 over downtown Moline and the Mississippi (version 54): the raised highway, its pillars, the two white arches, and the overlook across the river in Bettendorf.
// How high the road is and who may be where is in land.js (deck74, over80), plains.js and sim.js (tier). The facts are OVER74 and ARCH in west.js.
// The real bridge: two bridges side by side, each with one white basket-handle arch, a true arch that springs from just above the water and leans in at the top. 795 feet from foot to foot and 245 feet from the river to the top, here at half size. The path for walkers is on the downstream side, with a lookout in the middle of the span.
import { DECK, FLAT, RAMPS2, RAMP_W, SHUT, mid2, opening, top2, beside, hill, median, over80, rise, road80, spot80 } from './land.js';
import { ARCH, EXIT2, OVER74 as O } from './west.js';
import { skirted } from './plains.js';
import { PIERS } from './roads.js';
import { CITY_Y, WATER_Y } from './moline.js';
import { SIZE, Spot } from './shapes.js';

const ROAD = 0x565b5f, WHITE = 0xf4f4ee, YELLOW = 0xf2c230, PAVED = 0x74797b, PALE = 0xdad9d2, STONE = 0xb9b8b0, UNDER = 0xb9bfd0, STEEL = 0xf3f5f5, WALK = 0xc9c6bb, GLASS = 0x35505e;
const SLAB = 6.5, top = f => road80(f) + rise(f), at = (f, o, y) => { const p = beside(f, o); return [p.x, y, p.z]; };
// The arches. MID: their middle along the road, HALF: from there to the feet, FOOT and CROWN: how high they begin and end, C: the middle of a deck. rib: where the middle of a rib is, t from -1 to 1 along it, side 1 or -1 of its deck
const HALF = 60.5, FOOT = -22, CROWN = WATER_Y + 37.3, C = 13.2, WIDE = 12.4, NARROW = 1.7;
export const rib = (mid, t, deck, side) => { const k = 1 - t * t; return { f: mid + t * HALF, y: FOOT + (CROWN - FOOT) * k, o: deck * C + side * (WIDE + (NARROW - WIDE) * k), k }; };
const PATH = [22, 26.4], WALKS = [EXIT2.x - 318, O.x - O.half]; // the path for walkers: from and to, meters from the middle and places along the road

// The pieces of the outer wall of I-74 between two places, without the opening where a raised ramp leaves. lane: is a ramp still in the outer lane there?
const GAPS = RAMPS2.map(r => opening(r)), shut = (side, f, g) => { const [a, b] = GAPS[side > 0 ? 0 : 1].map(s => EXIT2.x - s); return f >= a || g <= b ? [[f, g]] : [[f, b], [a, g]].filter(([p, q]) => q - p > 0.05); }, lane = (side, f) => { const r = RAMPS2[side > 0 ? 0 : 1], s = EXIT2.x - f; return s < r.to + 60 && mid2(r, s) < 21.8; };

export class Arches {
  // land: Pieces. solid: the layer for nearly all of it. white: the layer for the arches, lit up at night
  constructor(land, solid, white) { Object.assign(this, { land, solid, white, mid: spot80(ARCH.x, ARCH.z) }); }
  note() {
    const near = new Set(); for (let f = O.x - O.half - 10; f <= O.x + O.half + 10; f += 20) for (const o of [-45, 0, 45]) { const p = beside(f, o); near.add(Math.floor(p.x / SIZE) + ',' + Math.floor(p.z / SIZE)); }
    for (const k of near) { const [i, j] = k.split(',').map(Number); this.land.note(this.solid, this, 'draw', ['road', i, j], [k]); this.land.note(this.white, this, 'draw', ['arch', i, j], [k]); }
  }
  // Like in prairie.js: a triangle belongs to the square of its first corner, so every square draws a little past its edges and keeps its own
  draw(part, i, j) { const L = part === 'road' ? this.solid.real : this.white.real, lit = this.solid.real.lit, was = [L.only, lit.only]; L.only = lit.only = `${i},${j}`; this[part](L, lit, (f, r = 30) => { const p = beside(f, 0); return p.x > i * SIZE - r && p.x < (i + 1) * SIZE + r && p.z > j * SIZE - r && p.z < (j + 1) * SIZE + r; }); [L.only, lit.only] = was; }
  // One flat piece, seen from the side that n points to: [meters across, up, along]
  static face(L, a, b, c, d, color, up) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[0] * up[0] + n[1] * up[1] + n[2] * up[2] > 0) L.quad(a, b, c, d, color); else L.quad(b, a, d, c, color); }

  road(L, lit, near) {
    const face = (...a) => Arches.face(L, ...a), both = (a, b, c, d, color) => { L.quad(a, b, c, d, color); L.quad(d, c, b, a, color); }, UP = [0, 1, 0], DOWN = [0, -1, 0], out = (f, s) => { const p = beside(f, 0), q = beside(f, s); return [q.x - p.x, 0, q.z - p.z]; };
    const first = O.x - O.half, n = Math.round(O.half * 2 / SLAB);
    for (let k = 0; k < n; k += 2) {
      const f = first + k * SLAB, g = Math.min(f + 2 * SLAB, O.x + O.half); if (!near(f, 45)) continue;
      const y = top(f), z = top(g), m = median(f), deep = f < EXIT2.x - 190 && f > EXIT2.x - 850, wall = skirted((f + g) / 2), side = [out(f, 1), out(f, -1)];
      const flat = (o1, o2, up, color, n) => face(at(f, o1, y + up), at(f, o2, y + up), at(g, o2, z + up), at(g, o1, z + up), color, n), tall = (o, a, b, color, n) => face(at(f, o, y + a), at(g, o, z + a), at(g, o, z + b), at(f, o, y + b), color, n);
      for (const s of [1, -1]) {
        const away = side[s > 0 ? 0 : 1], back = side[s > 0 ? 1 : 0], i = (m - 1.6) * s, e = (DECK + 0.3) * s;
        for (const [a, b, c] of [[m - 1.2, m + 0.2, PAVED], [m + 0.2, m + 0.45, YELLOW], [m + 0.45, m + 5.26, ROAD], [m + 5.54, m + 10.28, ROAD], [m + 10.28, m + 10.5, lane(s, f) ? ROAD : WHITE], [m + 10.5, m + 11, ROAD], [m + 11, DECK, PAVED]]) flat(a * s, b * s, 0.09, c, UP);
        for (let d = 0; d < 2; d++) { const a = f + d * SLAB, b = Math.min(a + SLAB, g); if (b > a) face(at(a, (m + 5.26) * s, top(a) + 0.09), at(a, (m + 5.54) * s, top(a) + 0.09), at(b, (m + 5.54) * s, top(b) + 0.09), at(b, (m + 5.26) * s, top(b) + 0.09), Math.round(a / SLAB) % 2 ? ROAD : WHITE, UP); } // the broken line goes on in step with the road before and behind it
        if (lane(s, f)) for (let d = 0; d < 4; d += 2) { const a = f + d * SLAB / 2, b = a + 1.6; face(at(a, (m + 10.28) * s, top(a) + 0.12), at(a, (m + 10.5) * s, top(a) + 0.12), at(b, (m + 10.5) * s, top(b) + 0.12), at(b, (m + 10.28) * s, top(b) + 0.12), WHITE, UP); } // broken beside the lane of a raised ramp
        if (!wall) { flat(i, e, -1.1, UNDER, DOWN); if (deep) for (const o of [C - 4.6, C + 4.6]) { for (const q of [1, -1]) tall((o + q * 0.5) * s, -2, -1.1, 0xa9b0c2, q > 0 ? away : back); flat((o - 0.5) * s, (o + 0.5) * s, -2, 0x9aa1b4, DOWN); } } // two steel girders under each deck, over the river
        for (const [edge, lip, a, b] of [[i, (m - 1.2) * s, back, away], [e, DECK * s, away, back]]) for (const [p, q] of edge === e ? shut(s, f, g) : [[f, g]]) { const u = top(p), v = top(q), up = (o, a, b, color, n) => face(at(p, o, u + a), at(q, o, v + a), at(q, o, v + b), at(p, o, u + b), color, n); up(edge, -1.1, 0.95, PALE, a); up(lip, 0.05, 0.95, 0xe4e2da, b); face(at(p, edge, u + 0.95), at(p, lip, u + 0.95), at(q, lip, v + 0.95), at(q, edge, v + 0.95), PALE, UP); } // open where a ramp leaves
        if (wall) { const a = at(f, e, 0), b = at(g, e, 0), low = p => hill(p[0], p[2], false) - 1; face([a[0], low(a), a[2]], [b[0], low(b), b[2]], at(g, e, z - 1.1), at(f, e, y - 1.1), STONE, away); for (const u of [0.35, 0.7]) face([a[0], low(a) + (y - 1.1 - low(a)) * u, a[2]].map((v, q) => v + away[q] * 0.03), [b[0], low(b) + (z - 1.1 - low(b)) * u, b[2]].map((v, q) => v + away[q] * 0.03), [b[0], low(b) + (z - 1.1 - low(b)) * u + 0.12, b[2]].map((v, q) => v + away[q] * 0.03), [a[0], low(a) + (y - 1.1 - low(a)) * u + 0.12, a[2]].map((v, q) => v + away[q] * 0.03), 0xa5a49b, away); }
      }
      if (wall) { const i = m - 1.6; for (const s of [1, -1]) { const a = at(f, i * s, 0), b = at(g, i * s, 0), low = p => hill(p[0], p[2], false) - 1; face([a[0], low(a), a[2]], [b[0], low(b), b[2]], at(g, i * s, z - 1.1), at(f, i * s, y - 1.1), STONE, side[s > 0 ? 1 : 0]); } }
      // the path for walkers and its rail
      if (g > WALKS[1] && f < WALKS[0]) { flat(PATH[0], PATH[1], 0.14, WALK, UP); flat(PATH[0], PATH[1], -0.5, UNDER, DOWN); tall(PATH[1], -0.5, 0.14, PALE, side[0]); for (const [a, b] of [[1.2, 1.3], [0.62, 0.68]]) both(at(f, PATH[1], y + a), at(g, PATH[1], z + a), at(g, PATH[1], z + b), at(f, PATH[1], y + b), 0x8fa0a8); for (const q of [f, f + SLAB]) { const p = at(q, PATH[1], top(q) + 0.1); both(p, at(q + 0.14, PATH[1], top(q) + 0.1), at(q + 0.14, PATH[1], top(q) + 1.3), [p[0], p[1] + 1.2, p[2]], 0x8fa0a8); } }
    }
    // the walls at both ends, with the barrier in front of the hole between the decks
    for (const q of [1, -1]) { const f = O.x + q * O.half; if (!near(f)) continue; const g = f + q * 0.7, m = median(f), row = [-25, -FLAT, -m + 1.2, m - 1.2, FLAT, 25], h = (o, v) => { const p = beside(f + q * 0.4, o); return (Math.abs(o) <= FLAT + 0.1 ? top(f) + (Math.abs(o) > m - 1.3 ? 0.02 : 0.12) : road80(f) + over80(p.x, p.z) + 0.1) + v; }, low = o => { const p = beside(f, o); return hill(p.x, p.z, false) - 1.5; };
      for (let k = 1; k < row.length; k++) { const a = row[k - 1], b = row[k]; both(at(f, a, low(a)), at(f, b, low(b)), at(f, b, h(b, 0)), at(f, a, h(a, 0)), STONE); both(at(f, a, h(a, 0)), at(f, b, h(b, 0)), at(g, b, h(b, 0)), at(g, a, h(a, 0)), 0xc4c3bb); }
      for (const w of [f, g]) both(at(w, -m + 1.2, top(f) + 0.12), at(w, m - 1.2, top(f) + 0.12), at(w, m - 1.2, top(f) + 0.95), at(w, -m + 1.2, top(f) + 0.95), PALE); both(at(f, -m + 1.2, top(f) + 0.95), at(f, m - 1.2, top(f) + 0.95), at(g, m - 1.2, top(f) + 0.95), at(g, -m + 1.2, top(f) + 0.95), PALE); }
    // the pillars: two under each deck with a beam across, and round footings in the river
    for (const p of PIERS) if (p.O === O && !p.r && near(p.f)) { const y = hill(p.x, p.z), wet = y < WATER_Y - 1, h = top(p.f) - (p.f < EXIT2.x - 190 ? 2 : 1.1) - 0.9 - y, s = new Spot(L, { ...p, y }); s.box(0, -0.5, 0, 1.3, h + 0.5, 1.3, 0xc9c8c0); if (wet) s.tube(0, 0, 0, 1.9, 1.9, WATER_Y - y + 0.9, 10, STONE, 0xc4c3bb); else s.box(0, 0, 0, 2, 0.8, 2, STONE); if (Math.abs(p.o) < 10) { const c = beside(p.f, Math.sign(p.o) * C); new Spot(L, { ...c, h: p.h, y: y + h }).box(0, 0, 0, 1.5, 0.9, 15, STONE, 0xa9a89f); } }
    // the feet of the arches. The two in the middle share one, as in life
    for (const q of [1, -1]) { const f = this.mid + q * HALF; if (!near(f)) continue; for (const o of [C + WIDE, 0, -C - WIDE]) { const p = beside(f, o), s = new Spot(L, { ...p, y: -28.5 }), w = o ? 5 : 8; s.box(0, 0, 0, w + 3, WATER_Y + 1.1 + 28.5, 9, STONE, 0xc4c3bb); s.box(0, WATER_Y + 1.1 + 28.5, 0, w, 2.6, 5.4, 0xcfcec6, 0xd6d5cd); } }
    // lamps along the outer edge of both decks, lit at night. None beside the arches
    for (let f = O.x + O.half - 30; f > O.x - O.half; f -= 39) if (Math.abs(f - this.mid) > HALF - 8 && near(f)) for (const s of [1, -1]) { if (!shut(s, f - 1, f + 1).length) continue; const p = beside(f, s * (DECK + 0.1)), a = new Spot(L, { ...p, y: top(f), h: p.h }), b = new Spot(lit, { ...p, y: top(f), h: p.h }), t = -s * 1; a.box(0, 0.9, 0, 0.18, 7.6, 0.18, 0xdfe3e4); a.box(t * 1.3, 8.4, 0, 2.6, 0.12, 0.12, 0xdfe3e4); b.box(t * 2.5, 8.2, 0, 0.9, 0.16, 0.4, 0xfdf3d8); Arches.face(lit, b.p(t * 2.5 - 0.45, 8.19, -0.2), b.p(t * 2.5 + 0.45, 8.19, -0.2), b.p(t * 2.5 + 0.45, 8.19, 0.2), b.p(t * 2.5 - 0.45, 8.19, 0.2), 0xfdf3d8, DOWN); }
    this.ramps(L, lit, near);
    // where the path comes up in Moline: a small tower with stairs, and in the middle of the span the lookout with a round window in its floor
    if (near(WALKS[0])) { const f = WALKS[0] + 2.6, p = beside(f, 25), y = hill(p.x, p.z), s = new Spot(L, { ...p, y }), h = top(f) - y + 3.6; s.box(0, 0, 0, 5.4, h, 5.4, 0xe6e3d8); for (let v = 1.2; v < h - 2; v += 3) for (let k = 0; k < 4; k++) { const sx = [0, 1, 0, -1][k], sz = [1, 0, -1, 0][k]; s.pane(sx * 2.74, v, sz * 2.74, 3.4, 2, k, GLASS); } s.box(0, h, 0, 6.2, 0.35, 6.2, 0x2c5a8a); }
    if (near(this.mid)) { const f = this.mid, y = top(f), edge = [[-7, 26.4], [-5, 29.4], [-1.8, 31], [1.8, 31], [5, 29.4], [7, 26.4]], p = (a, u) => at(f + a[0], a[1], y + u), c = [0, 26.4]; for (let k = 1; k < edge.length; k++) { const a = edge[k - 1], b = edge[k], n = (() => { const m = at(f + (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), o = at(f, 26.4, 0); return [m[0] - o[0], 0, m[2] - o[2]]; })(); face(p(c, 0.14), p(a, 0.14), p(b, 0.14), p(c, 0.14), WALK, UP); L.tri(p(c, -0.5), p(a, -0.5), p(b, -0.5), UNDER); L.tri(p(b, -0.5), p(a, -0.5), p(c, -0.5), UNDER); L.tri(p(c, 0.14), p(a, 0.14), p(b, 0.14), WALK); L.tri(p(b, 0.14), p(a, 0.14), p(c, 0.14), WALK); face(p(a, -0.5), p(b, -0.5), p(b, 0.14), p(a, 0.14), PALE, n); both(p(a, 1.2), p(b, 1.2), p(b, 1.32), p(a, 1.32), 0x8fa0a8); both(p(a, 0.14), p(b, 0.14), p(b, 1.1), p(a, 1.1), 0xbcd3d8); } const g = beside(f, 28.2), s = new Spot(L, { ...g, y: y + 0.17 }); s.oval(0, 0, 3, 3, 0x2c5a8a, 0); s.oval(0, 0, 2.4, 2.4, 0x9fd0dc, 0.02); }
  }

  // The two raised ramps of Exit 2 (version 58), see RAMPS2 in land.js. Solid down to the ground where nobody gets under them, on pillars above the streets
  ramps(L, lit, near) {
    const face = (...a) => Arches.face(L, ...a), UP = [0, 1, 0], DOWN = [0, -1, 0], G = CITY_Y, BIT = 5;
    for (const r of RAMPS2) {
      const k = r.side, P = (s, u, y) => at(EXIT2.x - s, k * (mid2(r, s) + u), y), Y = s => top2(r, s), W = s => RAMP_W * Math.hypot(1, (mid2(r, s + 1) - mid2(r, s - 1)) / 2), [apart, leave] = opening(r), dir = (s, v) => { const a = P(s, 0, 0), b = P(s, v, 0); return [b[0] - a[0], 0, b[2] - a[2]]; };
      let high = r.foot; while (Y(high) - G < SHUT) high += 0.25; let rail = r.foot; while (Y(rail) - G < 0.3) rail += 0.25; // where the space under it opens, and where the walls begin
      const cuts = [...new Set([r.foot + 2, rail, high, apart, leave, r.to, ...Array.from({ length: 80 }, (_, i) => r.foot + 2 + (i + 1) * BIT)])].filter(s => s <= r.to).sort((a, b) => a - b);
      for (let i = 1; i < cuts.length; i++) {
        const a = cuts[i - 1], b = cuts[i], m = (a + b) / 2; if (b - a < 0.01 || !near(EXIT2.x - m, 45)) continue; const open = m > apart, out = m < leave, low = m < high, ya = Y(a), yb = Y(b), wa = W(a), wb = W(b), ia = open ? DECK - mid2(r, a) : -wa, ib = open ? DECK - mid2(r, b) : -wb;
        const flat = (u1, v1, u2, v2, up, color, n = UP) => face(P(a, u1, ya + up), P(a, u2, ya + up), P(b, v2, yb + up), P(b, v1, yb + up), color, n), wall = (u, v, lo, hi, color, n, ground) => face(P(a, u, ground ? G - 1 : ya + lo), P(b, v, ground ? G - 1 : yb + lo), P(b, v, yb + hi), P(a, u, ya + hi), color, n), away = dir(m, 1), back = dir(m, -1);
        if (out) flat(ia, ib, wa, wb, 0.09, PAVED); { const u = open ? Math.max(-5.4, 17 - mid2(r, a)) : -5.4, v = open ? Math.max(-5.4, 17 - mid2(r, b)) : -5.4; flat(u, v, 5.4, 5.4, 0.115, ROAD); }
        flat(4.95, 4.95, 5.17, 5.17, 0.14, WHITE); if (mid2(r, a) - 5.17 > 16.6) flat(-5.17, -5.17, -4.95, -4.95, 0.14, YELLOW); // yellow on the left and white on the right, as on every ramp in life
        if (a < rail || !out) continue;
        for (const [q, n1, n2] of open ? [[1, away, back]] : [[1, away, back], [-1, back, away]]) { wall(q * wa, q * wb, -1, 0.95, PALE, n1, low); wall(q * (wa - 0.3), q * (wb - 0.3), 0.05, 0.95, 0xe4e2da, n2); flat(q * (wa - 0.3), q * (wb - 0.3), q * wa, q * wb, 0.95, PALE); if (low) for (const u of [0.35, 0.7]) { const e = q * 0.03, h = (s, y, o) => P(s, q * W(s) + e, G + (y - G) * u + o); face(h(a, ya, 0), h(b, yb, 0), h(b, yb, 0.12), h(a, ya, 0.12), 0xa5a49b, n1); } }
        if (!low) flat(ia, ib, wa, wb, -1, UNDER, DOWN);
      }
      // the ends of the two walls at the bottom, and the wall that closes the space under it
      if (near(EXIT2.x - rail)) for (const q of [1, -1]) face(P(rail, q * (W(rail) - 0.3), G), P(rail, q * W(rail), G), P(rail, q * W(rail), Y(rail) + 0.95), P(rail, q * (W(rail) - 0.3), Y(rail) + 0.95), PALE, (() => { const a = P(rail, 0, 0), b = P(rail - 1, 0, 0); return [b[0] - a[0], 0, b[2] - a[2]]; })());
      if (near(EXIT2.x - high)) face(P(high, -W(high), G - 1), P(high, W(high), G - 1), P(high, W(high), Y(high) - 0.9), P(high, -W(high), Y(high) - 0.9), STONE, (() => { const a = P(high, 0, 0), b = P(high + 1, 0, 0); return [b[0] - a[0], 0, b[2] - a[2]]; })());
      for (let s = rail + 12; s < leave; s += 36) if (near(EXIT2.x - s)) { const p = { x: P(s, W(s) - 0.1, 0)[0], z: P(s, W(s) - 0.1, 0)[2], h: beside(EXIT2.x - s, 0).h, y: Y(s) }, a = new Spot(L, p), b = new Spot(lit, p), t = -k; a.box(0, 0.9, 0, 0.18, 7.1, 0.18, 0xdfe3e4); a.box(t * 1.3, 7.9, 0, 2.6, 0.12, 0.12, 0xdfe3e4); b.box(t * 2.5, 7.7, 0, 0.9, 0.16, 0.4, 0xfdf3d8); Arches.face(lit, b.p(t * 2.5 - 0.45, 7.69, -0.2), b.p(t * 2.5 + 0.45, 7.69, -0.2), b.p(t * 2.5 + 0.45, 7.69, 0.2), b.p(t * 2.5 - 0.45, 7.69, 0.2), 0xfdf3d8, DOWN); } // lamps like those on I-74
    }
    // one pillar under the middle, with a beam across
    for (const p of PIERS) if (p.r && near(p.f)) { const y = hill(p.x, p.z), h = top2(p.r, EXIT2.x - p.f) - 1.9 - y, s = new Spot(L, { ...p, y }); s.box(0, -0.5, 0, 1.6, h + 0.5, 1.6, 0xc9c8c0); s.box(0, 0, 0, 2.4, 0.8, 2.4, STONE); s.box(0, h, 0, 1.6, 0.9, 11, STONE, 0xa9a89f); }
  }

  arch(L, lit, near) {
    if (!near(this.mid, 80) && !near(this.mid + HALF, 50) && !near(this.mid - HALF, 50)) return; const N = 22, mid = this.mid, s2 = (a, b, c, d, color = STEEL) => { L.quad(a, b, c, d, color); };
    for (const deck of [1, -1]) {
      for (const side of [1, -1]) {
        let was = null; for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N, r = rib(mid, t, deck, side), dy = -2 * t * (CROWN - FOOT) / HALF, l = Math.hypot(1, dy), nf = -dy / l, ny = 1 / l, h = 1.05 - 0.3 * r.k, w = 0.62, p = (a, b) => at(r.f + nf * h * a, r.o + w * b, r.y + ny * h * a), now = [p(1, -1), p(1, 1), p(-1, 1), p(-1, -1)], m = at(r.f, r.o, r.y);
          if (was) for (let k = 0; k < 4; k++) { const a = was.q[k], b = was.q[(k + 1) % 4], c = now[(k + 1) % 4], d = now[k], n = [0, 1, 2].map(v => (a[v] + b[v] + c[v] + d[v]) / 4 - (was.m[v] + m[v]) / 2); Arches.face(L, a, b, c, d, k === 2 ? 0xd9dfe2 : k === 0 ? 0xfbfcfb : STEEL, n); } was = { q: now, m }; }
        // the cables that carry the deck
        for (let d = -45.5; d <= 46; d += 6.5) { const r = rib(mid, d / HALF, deck, side), f = mid + d, e = deck * C + side * 8.75, y = top(f) + 0.3, a = at(f, r.o, r.y - 0.6), b = at(f, e, y); if (r.y - y < 2) continue; for (const [u, v] of [[0.07, 0], [0, 0.07]]) { const q = (o, k) => at(f + k * u, o[0] + k * v, o[1]), A = [r.o, r.y - 0.6], B = [e, y]; L.quad(q(A, -1), q(A, 1), q(B, 1), q(B, -1), 0xe6ebec); L.quad(q(B, -1), q(B, 1), q(A, 1), q(A, -1), 0xe6ebec); } }
      }
      // three beams between the two ribs: one at the top and one on each side of it
      for (const t of [-0.45, 0, 0.45]) { const a = rib(mid, t, deck, 1), b = rib(mid, t, deck, -1), h = t ? 0.55 : 0.5, w = t ? 0.6 : 1.5, p = (r, u, v) => at(r.f + v * w, r.o, r.y + u * h), m = at(a.f, (a.o + b.o) / 2, a.y); for (const [u1, v1, u2, v2] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]) { const q = [p(a, u1, v1), p(a, u2, v2), p(b, u2, v2), p(b, u1, v1)], n = [0, 1, 2].map(v => q.reduce((s, c) => s + c[v] / 4, 0) - m[v]); Arches.face(L, ...q, STEEL, n); } }
    }
  }
}

/* the overlook in Bettendorf. s: from RESTS in sim.js. Made up: a small park by the river, with a snack bar, places to park along the water and room to turn a trailer around */
export function overlook(s, { solid, road, lines, pads, at, text, plant, S }) {
  const f = at(solid, s), g = at(road, s), l = at(lines, s), p = at(pads, s), gray = 0x7d8183, white = 0xf7f5ee, navy = 0x2c5a8a, wood = 0xa06f42, grass = 0x86ad58, stone = 0xcfcabd;
  g.flat(0, 54, 114, 82, gray, 0.07); for (const x of [-40, 40]) g.flat(x, 8, 30, 14, gray, 0.07); l.flat(0, 25, 38, 18, grass, 0.09); for (const x of [-19, 19]) l.oval(x, 25, 18, 18, grass, 0.09);
  for (const z of [62, 80]) for (const x of [-15, 15]) { for (const k of [-1, 1]) { l.flat(x, z + k * 2.7, 24, 0.2, WHITE, 0.12); l.flat(x + k * 12, z, 0.2, 5.4, WHITE, 0.12); } }
  // the snack bar: white boards, a blue roof, and a counter on the side that looks at the river
  f.box(0, 0, 25, 22, 3.6, 8, white); f.box(0, 0, 25, 22.2, 0.7, 8.2, stone); f.roof(0, 3.6, 25, 24, 11, 2.8, navy, white); f.box(0, 2.75, 30.3, 15, 0.14, 2.6, 0xd9473a); for (let x = -6.5; x <= 7; x += 2.6) f.box(x, 2.77, 30.31, 1.3, 0.14, 2.62, white); for (const x of [-7.3, 7.3]) f.box(x, 0, 31.4, 0.16, 2.8, 0.16, white); f.box(0, 1, 29.3, 13, 0.14, 0.9, wood);
  { const a = at(solid, s); a.pane(0, 1.15, 29.05, 12, 1.5, 0, GLASS); for (const x of [-8, -4, 4, 8]) a.pane(x, 1.2, 20.95, 1.7, 1.5, 2, GLASS); a.pane(0, 0, 20.94, 1.5, 2.3, 2, 0x2c5a8a); } text(['WHITE ARCH SNACKS'], { x: s.x, z: s.z, h: s.h }, 0, 3.25, 29.12, 9, 0.75, '#2c5a8a', '#ffffff'); { const b = S.toWorld(s, 0, 20.88); text(['WHITE ARCH SNACKS'], { ...b, h: s.h + Math.PI }, 0, 3.2, 0, 9, 0.75, '#2c5a8a', '#ffffff'); }
  f.tube(-24, 0, 26, 0.12, 0.08, 11, 6, 0xe6e9ea); f.box(-22.6, 9.2, 26, 2.7, 1.6, 0.06, 0x2c4a7e); f.box(-22.6, 9.2, 26, 2.72, 0.5, 0.08, 0xf2f2ee);
  // the rail at the end of the pavement, a path, benches and two telescopes, and a round terrace close to the water
  for (let x = -57; x <= 57; x += 6) f.box(x, 0, 95.7, 0.24, 1, 0.24, wood); for (const y of [0.45, 0.85]) f.box(0, y, 95.7, 114, 0.14, 0.12, wood); for (const x of [-57.5, 57.5]) { for (let z = 14; z <= 94; z += 8) f.box(x, 0, z, 0.24, 1, 0.24, wood); f.box(x, 0.85, 54, 0.12, 0.14, 82, wood); }
  p.flat(0, 106, 104, 3, stone, 0.06); p.flat(0, 118, 4, 22, stone, 0.06); p.oval(0, 133, 24, 20, stone, 0.07);
  for (const x of [-9, 0, 9]) { f.box(x, 0.45, 103, 2.4, 0.1, 0.6, wood); f.box(x, 0.5, 102.7, 2.4, 0.6, 0.08, wood); for (const k of [-0.9, 0.9]) f.box(x + k, 0, 103, 0.1, 0.45, 0.5, 0x3b4043); } for (let a = -4; a <= 4; a++) { const u = a * 0.3, x = Math.sin(u) * 11.4, z = 133 + Math.cos(u) * 9.4; f.box(x, 0, z, 0.16, 1.1, 0.16, white); if (a < 4) { const v = (a + 1) * 0.3; f.pipe([x, 1.05, z], [Math.sin(v) * 11.4, 1.05, 133 + Math.cos(v) * 9.4], 0.06, white, 4); } } for (const x of [-4, 4]) { f.tube(x, 0, 139, 0.14, 0.1, 1.2, 6, 0x5b6a72); f.box(x, 1.2, 139, 0.4, 0.4, 0.8, 0x7f8f98); }
  for (const x of [-30, 30]) { for (const a of [-3.6, 3.6]) for (const b of [-2.6, 2.6]) f.box(x + a, 0, 113 + b, 0.25, 2.7, 0.25, wood); f.roof(x, 2.7, 113, 8.6, 6.6, 1.9, navy, white); f.box(x, 0.75, 113, 3.4, 0.12, 1.2, wood); f.box(x, 0, 113, 0.3, 0.75, 0.8, wood); for (const b of [-1.1, 1.1]) f.box(x, 0.42, 113 + b, 3.4, 0.1, 0.42, wood); }
  for (const [x, z] of [[-52, 20], [52, 20], [-52, 92], [52, 92], [0, 96.5]]) { f.box(x, 0, z, 0.2, 7, 0.2, 0x3b4043); f.box(x, 7, z, 1.5, 0.2, 0.6, 0x3b4043); for (let k = 0; k < 4; k++) f.pane(x + [0, 0.5, 0, -0.5][k], 6.5, z + [0.5, 0, -0.5, 0][k], 1, 0.5, k, GLASS); }
  for (const [x, z, k] of [[-53, 103, 1], [-44, 116, 1.1], [-51, 128, 0.9], [44, 104, 0.9], [51, 117, 1.1], [45, 129, 1], [-20, 122, 0.8], [20, 121, 0.8], [-16, 21.5, 0.5], [16, 21.5, 0.5]]) { const q = S.toWorld(s, x, z); plant(at(solid, { ...q, h: x }), { size: k, tint: Math.abs(x * 7 % 10) / 10, kind: 'elm' }); }
}
