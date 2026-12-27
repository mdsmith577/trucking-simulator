// Pay rules, and proof that every hard delivery can be done, without a phone. Run: node tests/hard.mjs
const S = await import('../public/sim.js'), L = await import('../public/loads.js'), dt = 1 / 60;
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
/* pay */
const none = { side: 1, angle: 6 }, job = (role, type) => { for (let n = 0; n < 500; n++) { const j = L.makeLoad('home', 'timber', n, role); if (!type || j.type === type || j.hard === type) return j; } }, pay = (j, h, u) => L.payFor(j, h, none, u);
const e = job('easy'); ok('early pay is 20%, then shrinks to nothing', pay(e, 100, e.par * 0.5).total === e.pay + Math.round(e.pay * 0.2) && pay(e, 100, e.par * 0.8).early < e.pay * 0.13 && pay(e, 100, e.par).total === e.pay); ok('a late normal load still pays in full', pay(e, 100, 1e5).total === e.pay);
const r = job('rush'); ok('rush pays half again', Math.abs(r.rush / r.pay - 0.5) < 0.01 && pay(r, 100, r.par).total === r.pay + r.rush); ok('late loses only the rush bonus', pay(r, 100, r.par + 1).total === r.pay && pay(r, 100, r.par + 1).late);
const f = job('special', 'fragile'); ok('fragile pays extra with no damage', pay(f, 100, 1e5).care === Math.round(f.pay * 0.15) && !pay(f, 99, 1e5).care);
const z = job('special', 'frozen'); ok('frozen thaws after half the time, down to 60%', L.frozen(z, z.par * 0.5) === 100 && L.frozen(z, z.par) < 90 && L.frozen(z, 1e6) === 60 && pay(z, 100, 1e6).total === z.pay - Math.round(z.pay * 0.4));
ok('an old load pays as before', L.payFor({ pay: 1000 }, 90, { side: 0, angle: 0 }, 500).total === 1150); ok('pay is never below the bonuses', pay(z, 20, 1e6).total >= 0);
const board = L.freshBoard('home', 3), held = { ...board.find(o => o.hard), by: 'd1' }, again = L.keepHeld(L.freshBoard('home', 50), held); ok('a held load survives a new board', again.some(o => o.by === 'd1' && o.id === held.id) && again.map(o => o.role).sort().join() === [...L.ROLES].sort().join());
/* extra heavy */
const e80 = S.EDGES.filter(q => q.kind === 'interstate').sort((a, b) => b.len - a.len)[0], a = e80.pts[4], q = e80.pts[5], hh = Math.atan2(q.x - a.x, q.z - a.z);
const run = tons => { const t = { x: a.x - Math.cos(hh) * e80.half / 2, z: a.z + Math.sin(hh) * e80.half / 2, h: hh, th: hh, v: 0, steer: 0, gear: 1, load: tons / 42 }, from = [t.x, t.z]; let to40 = 0, top = 0; for (let i = 0; i < 5400; i++) { S.step(t, { steer: 0, gas: 1, brake: 0 }, dt, true); [t.x, t.z] = from; t.h = t.th = hh; if (!to40 && t.v * 2.237 > 40) to40 = i / 60; } top = t.v * 2.237; t.v = 20; let stop = 0; while (t.v > 0.01) { S.step(t, { steer: 0, gas: 0, brake: 1 }, dt, true); [t.x, t.z] = from; stop += dt; } return { to40, top, stop }; };
const n = run(30), w = run(60); ok('extra heavy is slower to go and to stop', w.to40 > n.to40 * 1.3 && w.stop > n.stop * 1.15 && w.top > 48, `0 to 40 in ${w.to40.toFixed(1)} s, not ${n.to40.toFixed(1)}. Stops in ${w.stop.toFixed(1)} s, not ${n.stop.toFixed(1)}. Tops out at ${w.top.toFixed(0)} mph, not ${n.top.toFixed(0)}`);
/* backing in, with a simple driver in Easy mode who never pulls forward */
const back = (t, s, bay, list, far, job) => {
  const { x: X, back: Z } = S.PLACES[bay];
  for (let k = 0; k < 5400; k++) {
    if (S.dockState(t, s, bay).ok) return true; if (job && S.leftSide(t, job)) return false;
    const e = S.trailerAt(t, -S.TRAILER_REAR), p = S.toLocal(s, e.x, e.z), want = Math.atan2(X - p.x, Math.max(far * 0.6, Math.min(far, Z - p.z))), off = S.wrap(want - S.wrap(t.th - s.h - Math.PI));
    if (S.step(t, { steer: S.clamp(off * 2.2, -1, 1), gas: Math.abs(t.v) < 1.6 ? 0.6 : 0, brake: 0 }, dt, true, [], list)) return false;
  } return false;
};
const can = (make, s, bay, list, job) => { if (S.hits(make())) return false; return [8, 12, 16, 20, 24].some(far => back(make(), s, bay, list, far, job)); };
const start = (s, x, z, turn = 0) => () => { const p = S.toWorld(s, x, z), h = S.wrap(s.h + Math.PI + turn); return { x: p.x, z: p.z, h, th: h, v: 0, steer: 0, gear: -1, load: 0.6 }; };
for (const s of S.SITES) {
  let good = 0, all = 0; const tryIt = v => { all++; if (v) good++; };
  for (const bay of [1, 2]) { const list = S.props({ id: 'x', to: s.id, bay, hard: 'squeeze' }); for (const side of [0, 1.5, -1.5]) tryIt(can(start(s, S.BAYS[bay] + side, 16), s, bay, list)); }
  ok(`${s.id}: between two trailers`, good === all, `${good} of ${all}`); good = all = 0;
  for (const bay of [S.SPOT, S.SPOT + 1]) { const k = S.PLACES[bay].x > 0 ? -1 : 1; for (const [side, turn] of [[6, 0], [8, -0.1], [10, 0]]) tryIt(can(start(s, S.PLACES[bay].x + k * side, 15, turn * k), s, bay, [])); }
  ok(`${s.id}: painted spots`, good === all, `${good} of ${all}`); good = all = 0;
  for (const bay of [1, 2]) { const job = { to: s.id, bay, hard: 'blind' }, b = S.boxAt(job); for (const [f, c, turn] of [[0, 0, 0], [3, 0, 0], [-3, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 0.25], [0, 0, -0.25]]) { const make = () => ({ x: b.x + Math.sin(b.h) * f + Math.cos(b.h) * c, z: b.z + Math.cos(b.h) * f - Math.sin(b.h) * c, h: b.h + turn, th: b.h + turn, v: 0, steer: 0, gear: -1, load: 0.6 }); tryIt(S.inBox(make(), job) && can(make, s, bay, [], job)); } }
  ok(`${s.id}: blind side from anywhere in the box`, good === all, `${good} of ${all}`);
  // from the road into the box
  for (const bay of [1, 2]) { const job = { to: s.id, bay, hard: 'blind' }, b = S.boxAt(job), l = S.toLocal(s, b.x, b.z), p = S.toWorld(s, -22, 9), t = { x: p.x, z: p.z, h: S.wrap(s.h + 1.1), th: S.wrap(s.h + 1.1), v: 0, steer: 0, gear: 1, load: 0.6 }; let hit = null, k = 0; while (k++ < 3600 && !hit) { const q = S.toLocal(s, t.x, t.z); if (q.x > l.x - 0.5) break; const w = S.toWorld(s, q.x + 9, l.z); hit = S.step(t, { steer: S.clamp(-S.wrap(Math.atan2(w.x - t.x, w.z - t.z) - t.h) * 2, -1, 1), gas: t.v < 3 ? 1 : 0, brake: 0 }, dt, true); } while (t.v > 0) S.step(t, { steer: 0, gas: 0, brake: 1 }, dt, true); ok(`${s.id} bay ${bay}: into the box from the road`, !hit && S.inBox(t, job), JSON.stringify(hit || S.inBox(t, job))); }
}
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
