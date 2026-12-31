// Cab alone, backing up to a trailer, load types and split pay, without a phone. Run: node tests/hitch.mjs
const S = await import('../public/sim.js'), L = await import('../public/loads.js'), dt = 1 / 60;
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
// speed on the longest straight
const e = S.EDGES.filter(q => q.kind === 'interstate').sort((a, b) => b.len - a.len)[0], a = e.pts[4], q = e.pts[5], h = Math.atan2(q.x - a.x, q.z - a.z);
const run = solo => {
  const t = { x: a.x - Math.cos(h) * e.half / 2, z: a.z + Math.sin(h) * e.half / 2, h, th: h, v: 0, steer: 0, gear: 1, load: 0.6, solo }, from = { x: t.x, z: t.z }; let top = 0, to60 = 0;
  for (let i = 0; i < 60 * 60; i++) { S.step(t, { steer: 0, gas: 1, brake: 0 }, dt, true); t.x = from.x; t.z = from.z; t.h = t.th = h; top = Math.max(top, t.v); if (!to60 && t.v * 2.237 > 60) to60 = i / 60; }
  let stop = 0; while (t.v > 0.01) { S.step(t, { steer: 0, gas: 0, brake: 1 }, dt, true); t.x = from.x; t.z = from.z; stop += dt; } return { top: top * 2.237, to60, stop };
};
const cab = run(true), rig = run(false), say = r => `${r.top.toFixed(0)} mph, 0 to 60 in ${r.to60.toFixed(1)} s`;
ok('cab alone tops out near 95', cab.top > 93 && cab.top < 97, say(cab)); ok('with a trailer nothing changed', rig.top > 63 && rig.top < 66, say(rig)); ok('quicker pickup', cab.to60 < rig.to60 / 2);
// every yard spot can be hitched from in front, hands off the wheel, even from a bit to the side
for (const s of S.ALL) {
  const list = []; let done = 0, tries = 0;
  for (let i = 0; i < 4; i++) { const p = S.parkSpot(s, list); if (!p) break; list.push({ id: i, ...p, job: null }); }
  ok(`${s.id}: ${s.thru ? 'two' : 'four'} spots`, list.length === (s.thru ? 2 : 4) && !S.parkSpot(s, list));
  for (const r of list) for (const [side, turn] of [[0, 0], [1.6, 0.12], [-1.6, -0.12], [1.2, -0.2]]) {
    const t = { x: r.x + Math.sin(r.h) * 14 + Math.cos(r.h) * side, z: r.z + Math.cos(r.h) * 14 - Math.sin(r.h) * side, h: r.h + turn, th: r.h + turn, v: 0, steer: 0, gear: -1, solo: true }; let end = null, k = 0; tries++;
    while (k++ < 60 * 30 && !end) end = S.step(t, { steer: 0, gas: 0.6, brake: 0 }, dt, true, [], list); const q = S.hitchState(t, r); if (end?.latch && q.ok) done++; else console.log(s.id, r.id, side, turn, JSON.stringify(end), JSON.stringify(q));
  }
  ok(`${s.id}: cab lines itself up`, done === tries, `${done} of ${tries}`);
}
// from the bay it just dropped in, a cab can drive around to any spot, turn and back in
for (const s of S.SITES) for (const bay of [1, 2]) for (const i of [0, 1]) {
  const list = [], d = S.toWorld(s, S.BAYS[bay], 49.4); list.push({ id: 'left', x: d.x, z: d.z, h: S.wrap(s.h + Math.PI), job: null }); let p; for (let k = 0; k <= i; k++) { p = S.parkSpot(s, list); list.push({ id: 's' + k, ...p, job: null }); }
  const t = { x: d.x, z: d.z, h: list[0].h, th: list[0].h, v: 0, steer: 0, gear: 1, solo: true }, l = S.toLocal(s, p.x, p.z), way = [S.toWorld(s, S.BAYS[bay], 36), S.toWorld(s, S.BAYS[bay] + (l.x - S.BAYS[bay]) * 0.55, 28), S.toWorld(s, l.x, 17), S.toWorld(s, l.x, 6)]; let hits = 0, k = 0, end = null;
  for (const w of way) while (Math.hypot(w.x - t.x, w.z - t.z) > 5 && k++ < 6000) { const x = S.wrap(Math.atan2(w.x - t.x, w.z - t.z) - t.h), r = S.step(t, { steer: S.clamp(-x * 2, -1, 1), gas: t.v < 3 ? 1 : 0, brake: 0 }, dt, true, [], list); if (r) hits++; }
  while (t.v > 0) S.step(t, { steer: 0, gas: 0, brake: 1 }, dt, true, [], list); t.gear = -1; k = 0; while (k++ < 60 * 40 && !end?.latch) end = S.step(t, { steer: 0, gas: 0.6, brake: 0 }, dt, true, [], list);
  ok(`${s.id} bay ${bay} to spot ${i}`, end?.latch && !hits, `${hits} bumps, ${JSON.stringify(S.toLocal(s, t.x, t.z))}`);
}
// parked trailers are solid from the side and never trap you
{ const s = S.SITES[0], r = { id: 1, ...S.parkSpot(s, []), job: null }, c = S.trailerAt(S.asParked(r), -3, 9 * (S.toLocal(s, r.x, r.z).x > 0 ? -1 : 1)), h = Math.atan2(S.trailerAt(S.asParked(r), -3).x - c.x, S.trailerAt(S.asParked(r), -3).z - c.z), t = { x: c.x, z: c.z, h, th: h, v: 0, steer: 0, gear: 1, solo: true }; let hit = null; for (let i = 0; i < 900 && !hit; i++) hit = S.step(t, { steer: 0, gas: 1, brake: 0 }, dt, true, [], [r]); ok('driving into one stops you', hit?.hit === 'trailer', JSON.stringify(hit)); t.gear = -1; hit = null; const x = t.x, z = t.z; for (let i = 0; i < 200; i++) hit ||= S.step(t, { steer: 0, gas: 1, brake: 0 }, dt, false, [], [r]); ok('and you can back away', !hit && Math.hypot(t.x - x, t.z - z) > 3); }
// boards
for (const s of S.SITES) for (let n = 0; n < 40; n++) { const b = L.freshBoard(s.id, n), k = b => b.map(j => j.role).sort().join(), all = [...L.ROLES].sort().join(); const bays = b.filter(j => !L.bayless(j)).map(j => j.to), west = b => b.filter(j => L.siteOf(j.to).west).length, near = s.west ? [1, 1] : [3, 3]; if (k(b) !== all || new Set(bays).size !== bays.length || west(b) < near[0] || west(b) > near[1]) ok('mix', false, `${s.id} ${n} ${west(b)} far ${k(b)}`); for (let i = 0; i < 9; i++) { b.splice((n + i) % 8, 1); b.push(L.nextLoad(s.id, b, 100 + n * 9 + i)); if (k(b) !== all || b.some(j => j.to === s.id) || Math.abs(west(b) - near[0]) > 1 || b.some(j => b.filter(o => o.to === j.to).length > 3)) ok('mix after taking one', false, `${s.id} ${west(b)} far ${k(b)}`); } }
const pay = k => L.makeLoad('home', 'mill', 3, k).pay; ok('pay by type', Math.abs(pay('plain') / pay('easy') - 1.15) < 0.02 && pay('empty') < pay('easy') * 0.6, [pay('easy'), pay('plain'), pay('empty')].join()); ok('an empty trailer is light', L.makeLoad('home', 'mill', 3, 'empty').weight < 10);
ok('pay split by miles', JSON.stringify(L.shares({ d1: 3000, d2: 1000 }, 'd2', 1000)) === '{"d1":750,"d2":250}'); ok('a nudge in the yard earns nothing', L.shares({ d1: 20, d2: 1000 }, 'd2', 999).d2 === 999); ok('split always adds up', [777, 1001, 5].every(n => Object.values(L.shares({ d1: 333, d2: 712, d3: 95 }, 'd3', n)).reduce((a, b) => a + b) === n));
const yard = { id: 1, ...S.parkSpot(S.SITES[0], []), job: null }; ok('empties in a yard are taken in when you leave', L.tidy([yard], [{ x: yard.x, z: yard.z + 30 }]).length === 1 && L.tidy([yard], [{ x: yard.x + 200, z: yard.z }]).length === 0 && L.tidy([{ ...yard, job: {} }], []).length === 1);
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
