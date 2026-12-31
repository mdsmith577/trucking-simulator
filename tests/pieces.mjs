// The map is built in pieces around the truck (pieces.js). Rules only: node tests/pieces.mjs
import { performance } from 'perf_hooks';
const P = '../public/', S = await import(P + 'sim.js'), T = await import(P + 'three.module.min.js'), { buildWorld } = await import(P + 'world.js'), { Pieces, SHOWN, GONE } = await import(P + 'pieces.js'), { SIZE } = await import(P + 'shapes.js');
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const label = scene => (rows, f, x, y, z, w, h) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: new T.CanvasTexture({}) })), c = Math.cos(f.h || 0), n = Math.sin(f.h || 0); o.position.set(f.x + x * c + z * n, y, f.z - x * n + z * c); scene.add(o); return o; };
const fresh = () => { const scene = new T.Scene(), near = buildWorld(scene, S, label(scene)); return { scene, near, land: near.land }; }, all = l => [...l.squares.values()], made = l => all(l).filter(q => q.made), rest = l => l.work(Infinity);
const print = q => q.made.map(o => { const p = o.geometry.attributes.position.array; let s = 0; for (let i = 0; i < p.length; i++) s = (s * 31 + Math.round(p[i] * 1000)) % 1000000007; return [o.renderOrder, p.length, s].join(); }).join('|');

/* every shape is noted in every square it reaches: building square by square gives the same as building all at once */
const one = fresh(), whole = new Map(); let count = 0;
{ const seen = new Set(); for (const l of one.land.layers) l.real.only = ''; one.land.job = { signs: [] };
  for (const q of all(one.land)) for (const n of q.notes) if (n.m === 'covers') { const i = one.land.layers.findIndex(l => l.real === n.on.l), k = i + ' ' + q.k, m = n.a[0].reduce((s, l) => s + (l[0] === 'oval' ? 20 : 2), 0); whole.set(k, (whole.get(k) || 0) + m); count += m; } else if (n.m === 'cover') { const i = one.land.layers.findIndex(l => l.real === n.on.l), k = i + ' ' + q.k, m = n.a[0] === 'oval' ? 20 : 2; whole.set(k, (whole.get(k) || 0) + m); count += m; } else if (!seen.has(n.a)) { seen.add(n.a); n.on[n.m](...n.a); }
  one.land.layers.forEach((l, i) => { for (const [k, c] of l.real.cells) { whole.set(i + ' ' + k, (whole.get(i + ' ' + k) || 0) + c.p.length / 9); count += c.p.length / 9; } l.real.cells.clear(); }); one.land.job = null; }
{ const { land } = fresh(); land.x = land.z = 0; land.far = 760; land.queue = all(land); rest(land); let same = 0, off = [];
  for (const q of all(land)) land.layers.forEach((l, i) => { const o = q.made.find(m => m.material === l.real.material), n = o ? o.geometry.attributes.position.count / 3 : 0, w = whole.get(i + ' ' + q.k) || 0; if (n === w) same += n; else off.push([i, q.k, n, w].join()); });
  ok('every triangle is in its square', !off.length && same === count && count > 200000, `${count} ${off.slice(0, 4).join(' ')}`);
  ok('shapes are kept near the middle of their square', all(land).every(q => q.made.every(o => o.material.map || Math.abs(o.position.x - q.x) + Math.abs(o.position.z - q.z) < 1e-9)));
  ok('flat ground keeps its painting order', land.layers.filter(l => !l.solid).every(l => [...l.ranks.values()].every(n => n * 1e-5 < 0.4))); }

/* flat ground has no depth, so what is painted last is on top. The squares must not change what was meant to be there, from whatever side you look */
{ const { land } = fresh(), G = 2.5, wrong = [];
  for (const l of land.layers) { if (l.solid || l.order === -9) continue; const top = new Map(), tri = l.real.tri; let cell = '', now = 0, i = 0; // -9: crops that lie over each other a little, either way is fine
    l.real.tri = function (a, b, c, color) { if (!this.all && Math.floor(a[0] / SIZE) + ',' + Math.floor(a[2] / SIZE) !== cell) return; const rank = l.ranks.get(cell) * 1e6 + i++, A = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (!A) return;
      for (let u = Math.ceil(Math.min(a[0], b[0], c[0]) / G); u * G < Math.max(a[0], b[0], c[0]); u++) for (let v = Math.ceil(Math.min(a[2], b[2], c[2]) / G); v * G < Math.max(a[2], b[2], c[2]); v++) { const x = u * G + 0.013, z = v * G + 0.017, p = ((b[0] - x) * (c[2] - z) - (c[0] - x) * (b[2] - z)) / A, q = ((c[0] - x) * (a[2] - z) - (a[0] - x) * (c[2] - z)) / A; if (p < 0 || q < 0 || p + q > 1) continue; const k = u * 1e5 + v, t = top.get(k); if (!t) top.set(k, [now, color, rank, color]); else { if (now >= t[0]) { t[0] = now; t[1] = color; } if (rank >= t[2]) { t[2] = rank; t[3] = color; } } } };
    for (const q of all(land)) { cell = l.real.only = q.k; for (const n of q.notes) if (n.on === l.real || n.on.l === l.real || (n.on === land && n.a[0] === l.real)) { now = n.n; n.on[n.m](...n.a); } } l.real.tri = tri; l.real.only = ''; wrong.push([l.order, [...top.values()].filter(t => t[1] !== t[3]).length]); }
  ok('roads, lines and lawns are painted in the right order', wrong.every(([o, n]) => n === 0 || (o === -7 && n < 20)), wrong.map(q => q.join(':')).join(' ')); }

/* a drive over the whole map, 60 pictures a second */
{ const { scene, near, land } = fresh(), way = S.EDGES.filter(e => !e.bridge && e.len > 200).sort((a, b) => a.pts[0].x - b.pts[0].x).slice(0, 1)[0], from = way.pts[0], to = S.ALL.find(s => s.id === 'plant');
  near(from.x, from.z, 760); const inSight = (x, z) => all(land).every(q => q.made || Math.hypot(q.x - x, q.z - z) > 760 + SIZE * 0.7); ok('all in sight is there right away', inSight(from.x, from.z)); ok('and not the whole map', made(land).length < all(land).length / 3, `${made(land).length} of ${all(land).length} squares`);
  const d = Math.hypot(to.x - from.x, to.z - from.z), first = land.square([...land.squares.keys()].find(k => land.square(k).made)), look = print(first); let gaps = 0, most = 0, far = 0, slow = 0, times = [];
  for (let s = 0; s < d; s += 45 / 60) { const x = from.x + (to.x - from.x) * s / d, z = from.z + (to.z - from.z) * s / d, t = performance.now(); near(x, z, 760); times.push(performance.now() - t); if (!(Math.floor(s) % 20)) { if (!inSight(x, z)) gaps++; most = Math.max(most, made(land).length); far = Math.max(far, ...made(land).map(q => Math.hypot(q.x - x, q.z - z))); } }
  times.sort((a, b) => a - b); slow = times[Math.floor(times.length * 0.999)];
  ok('at 100 mph nothing in sight is ever missing', gaps === 0, gaps); ok('what is far behind is thrown away', !first.made && far < GONE + 60, `${Math.round(far)} m, at most ${most} squares`); ok('building never holds up a picture', slow < 12, `999 of 1000 under ${slow.toFixed(1)} ms`);
  let n = 0; scene.traverse(o => { if (o.isMesh) n++; }); ok('nothing is left in the scene', n === made(land).reduce((a, q) => a + q.made.length, 0) + 30, n);
  near(from.x, from.z, 760); ok('coming back it looks the same', first.made && print(first) === look);
  near(from.x, from.z, 200); ok('in fog the far squares are switched off', made(land).every(q => q.made.every(o => o.visible === (q.d < 200 + SHOWN))) && made(land).some(q => !q.made[0].visible)); }

/* a map far bigger than today: 60 km of road, trees and barns */
{ const scene = new T.Scene(), land = new Pieces(scene, label(scene)), road = land.layer(-6, false, [0, 0]), solid = land.layer(0, true, [0, 0]), pts = []; for (let i = 0; i <= 15000; i++) pts.push({ x: -i * 4, z: Math.sin(i / 200) * 300 });
  land.strip(road, pts, -11, 11, 0.09, 0x565b5f); for (let i = 0; i < 15000; i++) { const f = land.at(solid, { x: -i * 4, z: Math.sin(i / 200) * 300 + 20 + i % 90, h: i }); f.box(0, 0, 0, 1, 4, 1, 0x7a5f45); f.tube(0, 4, 0, 3, 0, 6, 6, 0x5f8f42); }
  let most = 0; for (let x = 0; x > -60000; x -= 45 / 60 * 8) { land.near(x, Math.sin(-x / 800) * 300); most = Math.max(most, made(land).length); }
  const end = made(land).flatMap(q => q.made).filter(o => o.position.x < -58000); ok('60 km on, no more is kept than at the start', most < 60 && all(land).length > 230, `${most} of ${all(land).length} squares`); ok('and shapes there are as exact as at home', end.length > 0 && end.every(o => o.geometry.attributes.position.array.every((v, i) => i % 3 === 1 || Math.abs(v) < 400))); }
console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
