// Writes down everything about the map that must not move: roads, ground, depots, loads, signs, scenery, where trucks may go. For changes that only reorganize the code.
//   git worktree add /some/folder COMMIT          the version to compare with
//   node tools/same.mjs /some/folder              compares it with this one, and says what differs. Ends with 1 when something does
// After adding a city some lines must say MOVED (roads, depots, boards, signs). Look at 'first at': lists that only grew differ from their old length on.
import path from 'path'; import { createHash } from 'crypto'; import { Worker, isMainThread, parentPort, workerData } from 'worker_threads'; import { fileURLToPath } from 'url';
const plain = v => JSON.stringify(v, (k, q) => typeof q === 'function' ? undefined : q?.edges && 'x' in q ? [q.x, q.z] : q?.pts && q.a?.edges ? [q.name, q.len, q.a.x, q.a.z] : q === Infinity ? 'inf' : q instanceof Map || q instanceof Set ? [...q] : q);
async function facts(root) {
  const at = f => import(path.join(path.resolve(root), 'public', f)), S = await at('sim.js'), R = await at('roads.js'), L = await at('land.js'), T = await at('towns.js'), P = await at('plains.js'), O = await at('loads.js'), C = await at('costs.js'), G = await at('signs.js'), N = await at('scenery.js'), M = await at('moline.js'), H = await at('help.js'), X = await at('traffic.js');
  const edge = e => [e.name, e.label, e.kind, e.town, e.exit, e.one, e.rest, e.half, e.len, R.NODES.indexOf(e.a), R.NODES.indexOf(e.b), e.pts.map(p => [p.x, p.z, p.s])], site = ({ e, ...s }) => ({ ...s, e: R.EDGES.indexOf(e) }), out = {};
  const grid = (x0, x1, z0, z1, d, f) => { const l = []; for (let x = x0; x <= x1; x += d) for (let z = z0; z <= z1; z += d) l.push(f(x, z)); return l; }, r6 = v => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v;
  out.crossings = R.NODES.map(n => [n.x, n.z, n.edges.map(e => R.EDGES.indexOf(e))]); out.roads = R.EDGES.map(edge); out.pillars = R.PIERS.map(({ O, ...p }) => p); out.beds = L.BEDS.map(b => ({ ...b }));
  out.depots = S.SITES.map(site); out['corn places'] = S.THRU?.map(site) ?? S.ALL.filter(s => s.thru).map(site); out['truck stops'] = S.PUMPS.map(site); out['rest areas'] = [S.BASE, ...S.RESTS].map(site); out.food = Object.entries(C.MENU).sort();
  out.cargo = O.ALL_CARGO; out.boards = S.ALL.flatMap(s => Array.from({ length: 120 }, (_, n) => O.freshBoard(s.id, n))); out.distances = S.ALL.flatMap(a => S.ALL.map(b => S.roadBetween(a, b)));
  out.signs = G.SIGNS; out.landmarks = T.MARKS; out.shops = T.ROWS; out['railroad crossings'] = T.CROSSINGS; out['level places'] = T.PADS; const sc = S.scenery(); for (const k of ['HOUSES', 'TREES', 'BULBS', 'PLACES', 'TOWNS']) if (sc[k]) out['scenery ' + k] = typeof sc[k][Symbol.iterator] === 'function' ? [...sc[k]] : Object.entries(sc[k]);
  // the ground every 97 m everywhere, and closer around every town street and along the river
  out.ground = grid(-28600, 3600, -6800, 3600, 97, (x, z) => [r6(L.hill(x, z)), r6(L.level(x, z))]); out['ground in the cities'] = grid(-28100, -23900, -6200, -4300, 13, (x, z) => [r6(L.hill(x, z)), r6(L.level(x, z))]);
  out['where trucks may go'] = [false, true].map(up => grid(-28600, 3600, -6800, 3600, 83, (x, z) => +P.past(x, z, up))); out['where trucks may go in the cities'] = [false, true].map(up => grid(-28100, -23900, -6200, -4300, 5, (x, z) => +P.past(x, z, up)));
  out['camera under bridges'] = grid(-28100, -23900, -6200, -4300, 11, (x, z) => r6(L.shade(x, z, L.hill(x, z)))); out['towns by name'] = grid(-28600, 3600, -6800, 3600, 31, (x, z) => T.townAt(x, z)); out.river = grid(-28600, -22000, -6400, -4000, 29, (x, z) => r6(M.afloat(x, z)));
  out['directions'] = S.ALL.flatMap(a => S.ALL.filter(b => b !== a).map(b => { const w = S.path(S.newTruck(a.id), b); return [w.left, w.back, w.road, w.turns.map(q => ({ ...q, e: undefined })), w.legs.map(l => [R.EDGES.indexOf(l.e), l.d, l.from, l.to])]; }));
  out.words = [H.FEATURES, H.LESSONS.map(l => [l.id, l.name])]; out['traffic lights'] = X.LIGHTS ? [...X.LIGHTS] : [];
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { n: v.length, all: createHash('sha256').update(plain(v)).digest('hex'), each: v.slice(0, 40000).map(q => createHash('md5').update(plain(q) ?? '').digest('hex').slice(0, 10)) }]));
}
if (!isMainThread) parentPort.postMessage(await facts(workerData));
else {
  const old = process.argv[2], here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), run = d => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: d }); w.on('message', ok); w.on('error', no); });
  const [a, b] = await Promise.all([run(old), run(here)]); let bad = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[k], q = b[k], same = p?.all === q?.all, i = same ? -1 : p && q ? p.each.findIndex((h, i) => h !== q.each[i]) : 0; if (!same) bad++; console.log(same ? 'same ' : 'MOVED', k, p?.n, same ? '' : `now ${q?.n}, first at ${i < 0 ? p?.n : i}`); }
  console.log(bad ? `${bad} MOVED` : 'NOTHING MOVED'); process.exit(bad ? 1 : 0);
}
