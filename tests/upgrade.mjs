// Proves a company survives a server update. Run the live version with 'npx wrangler dev --port 8787 --persist-to /tmp/up' and run this with 'before'.
// Stop it, run the new version with the same --persist-to folder, and run this with 'after'. Needs Node 22.
import fs from 'fs';
const U = 'http://localhost:8787/api/', F = '/tmp/upgrade.json', post = (p, b) => fetch(U + p, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const live = (code, id) => new Promise((yes, no) => { const ws = new WebSocket(`${U.replace('http', 'ws')}company/${code}/live?driver=${id}`), got = []; ws.onmessage = e => { const m = JSON.parse(e.data); got.push(m); if (m.t === 'hello') yes({ ws, got, c: m.c, v: m.v, say: m => ws.send(JSON.stringify(m)) }); }; ws.onerror = no; }), w = ms => new Promise(r => setTimeout(r, ms));
const last = q => q.got.findLast(m => m.c)?.c;
if (process.argv[2] === 'before') {
  const s = await post('company', { company: 'Old Co', driver: 'Mike', truckName: 'Red', solo: { money: 5000, runs: 4, perfect: 2, at: 'grain' } }); await post(`company/${s.code}/join`, { driver: 'Dave' });
  const a = await live(s.code, 'd1'), b = await live(s.code, 'd2'); a.say({ t: 'accept', id: a.c.offers.grain[0].id }); b.say({ t: 'accept', id: b.c.offers.home[0].id }); await w(400);
  b.say({ t: 'deliver', id: last(b).drivers[1].job.id, health: 90, side: 0, angle: 0 }); a.say({ t: 'pos', p: [1, 2, 0.5, 0.5, 0, 0, 1, 4, 88], s: 1, keep: 1 }); b.say({ t: 'hold', id: b.c.offers.mill[1].id, from: 'mill' }); await w(600);
  const c = last(b); fs.writeFileSync(F, JSON.stringify({ code: s.code, c })); ok('old company saved', c.money > 5000 && c.drivers[0].job); process.exit();
}
const { code, c: old } = JSON.parse(fs.readFileSync(F)), a = await live(code, 'd1'), b = await live(code, 'd2'), same = k => JSON.stringify(a.c[k]) === JSON.stringify(old[k]);
for (const k of ['name', 'money', 'runs', 'perfect', 'log']) ok('kept: ' + k, same(k)); ok('boards kept, or new ones with every load type if MAP went up', same('offers') || Object.entries(a.c.offers).every(([id, o]) => ['farm', 'plant'].includes(id) ? o.length === 1 && o[0].kind === 'corn' : ['easy', 'empty', 'corn', 'plain', 'rush', 'special', 'hard'].every(k => o.some(j => j.role === k)))); { const h = old.offers.mill.find(o => o.by), n = a.c.offers.mill.find(o => o.by); if (h) ok('kept: held load', n?.id === h.id && n.by === h.by && n.pay === h.pay, JSON.stringify(n)); } ok('still hitched, no parked trailers', !a.c.drivers.some(d => d.solo) && !a.c.trailers?.length || !!old.trailers); ok('kept: load on the truck', JSON.stringify(a.c.drivers[0].job) === JSON.stringify(old.drivers[0].job)); ok('kept: truck position', a.c.drivers[0].pos.join() === '1,2,0.5,0.5,0,0,1,4,88');
a.say({ t: 'pos', p: [1, 2, 0.5, 0.5, 0, 0, 1, 4, 88], s: 2 }); await w(200); ok('a phone on the old version is still heard', b.got.some(m => m.t === 'pos' && m.p.length === 9));
a.say({ t: 'kit', horn: 'cow', engine: '<bad>' }); a.say({ t: 'pos', p: [1, 2, 0.5, 0.5, 0, 0, 1, 4, 88, 1234], s: 3, keep: 1 }); a.say({ t: 'fx', id: 'boing' }); a.say({ t: 'deliver', id: old.drivers[0].job.id, health: 100, side: 0, angle: 0 }); await w(600);
const d = last(b).drivers[0]; ok('new choices and miles work', d.horn === 'cow' && d.engine === old.drivers[0].engine && d.odo === 1234, JSON.stringify([d.horn, d.engine, d.odo])); ok('surprise and delivery passed on', b.got.some(m => m.t === 'fx') && b.got.some(m => m.t === 'drop' && m.pay > 0)); ok('paid once, on top of the old money', last(b).money === old.money + b.got.find(m => m.t === 'drop').pay);
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
