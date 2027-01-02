// Two things the owner found on his phone in Ohio and Kasbeer (January 2, 2027), looked for on every road and in every town:
// grass that comes up through the pavement, and a park, cemetery or yard of a landmark that is painted over a street. New towns are found by themselves.
// Run: node --import ./tests/quiet.mjs tests/pavement.mjs
const S = await import('../public/sim.js'), R = await import('../public/roads.js'), L = await import('../public/land.js'), T = await import('../public/towns.js'), { Prairie } = await import('../public/prairie.js'), { hamlets } = await import('../public/hamlet.js'), { Spot } = await import('../public/shapes.js');
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };

/* the land as it is drawn, against the road as it is drawn: 0.09 above the ground */
{ const land = new Prairie(), up = []; let n = 0;
  for (const e of R.EDGES) { if (e.high || e.kind === 'interstate' || e.kind === 'ramp') continue; e.pts.forEach((p, i) => { if (!L.wilds(p.x, p.z)) return; const q = e.pts[i + 1] || e.pts[i - 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1; n++; for (const k of [-1, -0.5, 0, 0.5, 1]) { const x = p.x + (q.z - p.z) / l * k * e.half, z = p.z - (q.x - p.x) / l * k * e.half, y = land.face(x, z) - L.hill(x, z) - 0.09; if (y > 0) { up.push(`${e.name} ${x | 0},${z | 0} ${y.toFixed(2)} m`); break; } } }); }
  ok('no grass comes up through a road', n > 10000 && !up.length, `${n} places${up.length ? ', ' + up.length + ' wrong: ' + up.slice(0, 5).join(' | ') : ''}`); }

/* what a landmark paints and builds. A lawn may run under the edge of a street, where the pavement hides it, but not come out on the other side, and nothing may stand on a street */
{ const split = new Map(), stands = new Map(); let now = null, n = 0; const over = (x, z) => S.nearestRoad(x, z).over;
  const across = (x, z) => { const l = Math.hypot(x - now.x, z - now.z); for (let d = 3; d < l; d += 2) if (over(now.x + (x - now.x) * d / l, now.z + (z - now.z) * d / l) < -3) return true; return false; };
  const layer = kind => ({ quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }, tri(a, b, c) { n++;
    if (kind === 'flat') { if (!split.has(now)) for (let i = 0; i <= 6; i++) for (let j = 0; i + j <= 6; j++) { const x = a[0] + (b[0] - a[0]) * i / 6 + (c[0] - a[0]) * j / 6, z = a[2] + (b[2] - a[2]) * i / 6 + (c[2] - a[2]) * j / 6; if (over(x, z) > 0.5 && across(x, z)) return split.set(now, 1); } }
    else if (Math.min(a[1], b[1], c[1]) < 4) for (const p of [a, b, c]) { const o = over(p[0], p[2]); if (o < -0.6 /* up to the curb is fine */) stands.set(now, Math.min(o, stands.get(now) ?? 0)); } } });
  const solid = layer('solid'), pads = layer('flat'), lines = layer('flat'); Spot.prototype.group ||= function (l) { for (const [m, ...a] of l) this[m](...a); };
  const marks = new Set(T.MARKS), at = (l, q) => { if (marks.has(q)) now = q; return Object.assign(new Spot(l, { x: q.x, z: q.z, h: q.h || 0, y: 0 }), { layer: l }); };
  hamlets({ at, solid, pads, lines, text() {}, plant(f) { if (over(f.x, f.z) < 0.5) stands.set(now, over(f.x, f.z)); } });
  const say = m => `${m.size ? m.size + ': ' : ''}${[...m.keys()].map(q => `${q.kind} ${T.townAt(q.x, q.z) || ''} ${q.x | 0},${q.z | 0}${m.get(q) < 0.5 ? " by " + (-m.get(q)).toFixed(1) + " m" : ""}`).join(' | ')}`;
  ok('no street runs through a park, cemetery or yard', n > 1000 && !split.size, say(split)); ok('nothing that belongs to a landmark stands on a street', !stands.size, say(stands)); }
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
