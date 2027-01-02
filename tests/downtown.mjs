// Downtown Davenport: level ground, every street joined, nothing built where a truck may go, and the river out of reach. node --import ./tests/quiet.mjs tests/downtown.mjs
const S = await import('../public/sim.js'), R = await import('../public/roads.js'), D = await import('../public/davenport.js'), M = await import('../public/moline.js'), L = await import('../public/land.js'), T = await import('../public/towns.js');
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const way = R.EDGES.filter(e => e.town === 'Davenport'), site = id => S.SITES.find(s => s.id === id), stop = S.PUMPS.find(s => s.id === 'heron');
ok('downtown has its streets', new Set(way.map(e => e.name)).size === 15, [...new Set(way.map(e => e.name))].join());
const off = []; for (const e of way) for (const p of e.pts) if (!D.ashore67(p.x, p.z) || L.level(p.x, p.z) <= 0.999) off.push(`${e.name} ${p.x | 0},${p.z | 0}`);
ok('every street can be driven, and is level', !off.length, off.slice(0, 4).join(' '));
const ids = ['cornet', 'saw', 'dist', 'muddy'], lost = []; for (const a of ids) for (const b of ids) if (a !== b && !R.path(S.newTruck(a), site(b))?.legs?.length) lost.push(a + '>' + b); ok('directions there and back', !lost.length, lost.join());
const shops = D.ROWS_D.flatMap(([[x, z], , n]) => [-1, 0, 1].map(k => [x + k * n * 6, z])); ok('shops stand behind the streets', shops.every(([x, z]) => !D.ashore67(x, z)), JSON.stringify(shops.filter(([x, z]) => D.ashore67(x, z))));
ok('and the middle of every block is out of reach', D.BX.every(x => D.BZ.slice(1).every(z => !D.ashore67(x, z))));
const yards = [[site('cornet'), [-35, 0, 35, 70, 100], [6, 30, 70]], [stop, [-45, 0, 45], [10, 36, 51]]];
ok('both yards can be driven, and lie beside each other', yards.every(([s, xs, zs]) => xs.every(x => zs.every(z => { const p = S.toWorld(s, x, z); return D.ashore67(p.x, p.z); }))) && S.toWorld(site('cornet'), -43, 0).x < S.toWorld(stop, 60, 0).x);
const wet = []; for (let x = -27930; x < -27050; x += 10) for (let z = -5440; z < -5300; z += 5) if (D.ashore67(x, z) && M.afloat(x, z) > -14) wet.push([x, z]); ok('nowhere near the water can a truck go', !wet.length, wet.slice(0, 3).join(' '));
ok('no house stands downtown', T.MARKS && S.scenery().HOUSES.every(h => !(h.x < -27060 && h.x > -27960 && D.ashore67(h.x, h.z))));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
