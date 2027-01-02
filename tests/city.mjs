// Every city of public/cities.js, checked by the same rules. A new city is found here by itself: nothing to add. What is special about one city has a test of its own (bridge, ramps, river, downtown).
// Run: node --import ./tests/quiet.mjs tests/city.mjs
import fs from 'fs';
const S = await import('../public/sim.js'), R = await import('../public/roads.js'), L = await import('../public/land.js'), P = await import('../public/plains.js'), D = await import('../public/loads.js'), C = await import('../public/costs.js'), T = await import('../public/towns.js'), G = await import('../public/signs.js'), M = await import('../public/moline.js'), { CITIES, all } = await import('../public/cities.js');
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, some = l => `${l.length ? l.length + ': ' : ''}${l.slice(0, 5).join(' | ')}`, read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const shut = (x, z) => P.past(x, z, L.over80(x, z, null) > 0), spot = p => `${p.x | 0},${p.z | 0}`, SC = S.scenery();
// A box that stands at x, z and is turned by h: its corners, its middle and the middles of its sides
const around = (x, z, h, w, d) => [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => ({ x: x + i * w / 2 * Math.cos(h) + j * d / 2 * Math.sin(h), z: z - i * w / 2 * Math.sin(h) + j * d / 2 * Math.cos(h) })));
const onRoad = p => S.nearestRoad(p.x, p.z).over < 0; // over: meters from the edge of the pavement, below zero on it

/* all of them together */
const ids = [...S.SITES, ...S.THRU, ...S.PUMPS].map(s => s.id); ok('no two places have the same id', new Set(ids).size === ids.length);
ok('the cities are in the order they were added', CITIES.map(c => c.name).join().startsWith('Moline,Davenport'), CITIES.map(c => c.name).join()); // the order decides what is on every board
ok('every depot and truck stop of a facts file is in the game', all('depots').every(d => S.SITES.some(s => s.id === d.id)) && all('stops').every(d => S.PUMPS.some(s => s.id === d.id)), `${all('depots').length} depots, ${all('stops').length} truck stops`);
{ const list = read('public/sw.js'), lost = fs.readdirSync(new URL('../public', import.meta.url)).filter(f => /\.js$/.test(f) && f !== 'sw.js' && !list.includes(`"${f}"`)); ok('every file of the game works with no signal', !lost.length, lost.join()); }
{ const wrong = S.SITES.filter(s => !D.freshBoard(s.id, 0).some(o => o.from === s.id || o.cargo)).map(s => s.id); ok('every depot has a board', !wrong.length, wrong.join()); }

for (const c of CITIES.filter(c => !c.road)) { const say = n => `${c.name}: ${n}`, sites = S.SITES.filter(s => (c.depots || []).some(d => d.id === s.id)), stops = S.PUMPS.filter(s => (c.stops || []).some(d => d.id === s.id)), yards = [...sites, ...stops];
  ok(say('has what every city needs'), c.name && c.labels?.length && c.places && Object.keys(c.places).length && c.depots?.length && c.pads?.length);
  ok(say('every depot has at least 3 kinds of load, and every truck stop a snack and a meal'), c.depots.every(d => new Set(d.loads).size >= 3) && (c.stops || []).every(s => C.MENU[s.id]?.snack && C.MENU[s.id]?.meal));

  /* the streets. A road that only leads to the city has { town: null } and may have hills */
  const mine = new Set((c.streets || []).filter(q => q[3]?.town !== null).map(q => q[0])), way = c.streets ? R.EDGES.filter(e => e.town === c.name && mine.has(e.name)) : [];
  if (c.streets) { ok(say('every street is there'), new Set(way.map(e => e.name)).size === mine.size, `${mine.size} names, ${way.length} pieces`);
    const off = way.flatMap(e => e.pts.filter(p => shut(p.x, p.z)).map(p => `${e.name} ${spot(p)}`)); ok(say('a truck can drive every street'), !off.length, some(off));
    const hilly = way.flatMap(e => e.pts.filter(p => L.level(p.x, p.z) < 0.999).map(p => `${e.name} ${spot(p)}`)); ok(say('every street is on level ground'), !hilly.length, some(hilly));
    const lone = way.filter(e => e.a.edges.length < 2 && e.b.edges.length < 2).map(e => e.name); ok(say('every street is joined to another'), !lone.length, some(lone)); }

  /* the yards */
  const closed = yards.flatMap(s => [-34, 0, 34].flatMap(x => [6, 30].map(z => S.toWorld(s, x, z))).filter(p => shut(p.x, p.z)).map(p => `${s.id} ${spot(p)}`)); ok(say('every yard can be driven'), !closed.length, some(closed));
  const cars = sites.filter(s => s.car).map(s => S.toWorld(s, s.car.x, s.car.z)).filter(p => shut(p.x, p.z)); ok(say('also the spot for car haulers'), sites.every(s => s.car) && !cars.length, some(cars.map(spot)));
  const sloped = yards.filter(s => [[-30, 10], [30, 10], [0, 60], [60 * !!s.car, 40]].some(([x, z]) => { const p = S.toWorld(s, x, z); return L.level(p.x, p.z) < 0.99; })).map(s => s.id); ok(say('every yard is on level ground'), !sloped.length, some(sloped));
  const stuck = sites.flatMap(s => [0, -6, 6].filter(x => S.hits(S.newTruck(s.id, x))).map(x => `${s.id} ${x}`)); ok(say('a truck can start at every depot'), !stuck.length, some(stuck));
  const near = yards.flatMap(a => S.ALL.concat(S.PUMPS).filter(b => b !== a && Math.hypot(a.ix - b.ix, a.iz - b.iz) < 90).map(b => `${a.id} ${b.id}`)); ok(say('no two yards lie on each other'), !near.length, some(near));
  const lost = sites.flatMap(a => S.ALL.filter(b => b !== a).flatMap(b => [[a, b], [b, a]])).filter(([a, b]) => { const w = S.path(S.newTruck(a.id), b); return !w.legs.length || !(w.left > 0 && w.left < 1e5); }).map(([a, b]) => `${a.id} > ${b.id}`); ok(say('directions to and from every other place'), !lost.length, some(lost));

  /* what stands there */
  const rows = (c.rows || []).filter(([[x, z], h, n]) => [-1, 0, 1].some(k => onRoad({ x: x + k * n * 6 * Math.cos(h), z: z - k * n * 6 * Math.sin(h) }))).map(q => q[0].map(v => v | 0).join()); ok(say('no shop stands on a road'), !rows.length, some(rows));
  const towers = (c.towers || []).filter(([x, z, w, , d]) => around(x, z, 0, w, d).some(onRoad)).map(q => `${q[0] | 0},${q[1] | 0}`); ok(say('no building stands on a road'), !towers.length, some(towers));
  const open = (c.towers || []).filter(([x, z]) => !shut(x, z) && !SC.solidAt(x, z)).map(q => `${q[0] | 0},${q[1] | 0}`); ok(say('no truck can drive through a building'), !open.length, some(open));
  const homes = (c.homes || []).filter(q => around(q.x, q.z, q.h, q.w, q.d).some(onRoad)).map(spot); ok(say('no home stands on a road'), !homes.length, some(homes));
  const signs = (c.signs || []).filter(q => !G.SIGNS.includes(q) || [-1, 0, 1].some(k => onRoad({ x: q.x + k * q.w / 2 * Math.cos(q.h), z: q.z - k * q.w / 2 * Math.sin(q.h) }))).map(q => q.rows.join(' ')); ok(say('every sign stands beside the road'), !signs.length, some(signs));

  /* water, and the way out of the city */
  const wet = []; for (const q of c.pads) { const r = Math.hypot(q.w, q.d); for (let x = q.x - r; x < q.x + r; x += 9) for (let z = q.z - r; z < q.z + r; z += 9) if (!P.past(x, z) && M.afloat(x, z) > -2) wet.push(`${x | 0},${z | 0}`); } ok(say('no truck can get into the river'), !wet.length, some(wet));
  const places = Object.entries(c.places).filter(([, [x, z]]) => !(S.nearestRoad(x, z).over < 60)).map(q => q[0]); ok(say('its places for the free drive test lie near a road'), !places.length, some(places));
  if (c.area) ok(say('the middle of its area is in town'), T.townAt((c.area[0] + c.area[1]) / 2, (c.area[2] + c.area[3]) / 2) === c.name);
  if (c.inside) ok(say('says where trucks may go'), typeof c.drive === 'function' && (!c.under || typeof c.under === 'function'));
}
// an entry with road: true is only a road: no yards, no town. What is special about IL 26 is in north.mjs
for (const c of CITIES.filter(c => c.road)) ok(`${c.name}: a road of its own, with places for the free drive test`, c.streets?.length && !c.depots && !c.stops && !c.area && c.streets.every(q => q[3]?.town === null) && Object.values(c.places).every(([x, z]) => S.nearestRoad(x, z).over < 60));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
