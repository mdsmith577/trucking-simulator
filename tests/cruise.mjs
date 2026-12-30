// Cruise control, with real touches. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome. SHOTS=folder saves pictures.
import { chromium } from 'playwright';
import { fresh, setup } from './helpers.mjs';
const U = process.env.GAME || 'http://localhost:8787/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
for (const [name, width, height] of [['sideways', 852, 393], ['Pro Max sideways', 956, 440], ['upright', 393, 852], ['small upright', 375, 667]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', e => ok('no page errors', false, e.message));
  await p.goto(U); await fresh(p, 'nSolo'); await setup(p, 'Test', 'T', 'T'); await p.waitForFunction('rig.slot');
  await p.evaluate(() => { document.querySelector('#menu').onclick(); document.querySelector('#resume').onclick(); }); await p.waitForFunction('rig.playing');
  // The test steps the truck itself, so the page's own loop is stopped.
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    const S = rig.S, e = S.EDGES.filter(q => q.kind === 'interstate').sort((a, b) => b.len - a.len)[0], i = Math.floor(e.pts.length * 0.3), a = e.pts[i], n = e.pts[i + 1], h = Math.atan2(n.x - a.x, n.z - a.z);
    window.road = { x: a.x - Math.cos(h) * e.half / 2, z: a.z + Math.sin(h) * e.half / 2, h, th: h, steer: 0 };
    window.on = v => { Object.assign(rig.t, road, { v }); rig.input.gas = rig.input.brake = 0; };
    window.run = (secs, stay = true) => { const seen = []; for (let k = 0; k < secs * 60; k++) { if (stay) Object.assign(rig.t, road); rig.tick(1 / 60, performance.now() + k * 17); seen.push(rig.t.v); } rig.render(0); return seen; };
  });
  const cdp = await c.newCDPSession(p), touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const tap = async () => { const q = await p.locator('#cruise').boundingBox(); await touch('touchStart', [q.x + q.width / 2, q.y + q.height / 2, 7]); await touch('touchEnd'); }, hold = id => p.evaluate(id => { const q = document.querySelector('#' + id).getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2, 3]; }, id);
  const state = () => p.evaluate(() => ({ cruise: rig.cruise, v: rig.t.v, hidden: document.querySelector('#cruise').hidden, text: document.querySelector('#cruise').textContent }));
  const mph = 2.237, say = t => `${name}: ${t}`;

throw new Error('broken on purpose');
  await p.evaluate(() => { on(4); run(0.1); }); ok(say('hidden at low speed'), (await state()).hidden);
  await p.evaluate(() => { on(55 / 2.237); run(0.05); }); let s = await state(); ok(say('shows above 15 mph'), !s.hidden && s.text === 'Cruise' && !s.cruise);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name}-ready.png` });
  await tap(); await p.evaluate(() => run(0.02)); s = await state(); ok(say('one tap sets the speed'), Math.abs(s.cruise * mph - 55) < 1 && s.text === 'Cruise55', JSON.stringify(s));
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${name}-on.png` });
  // nothing else may sit on top of it, and it may not cover anything
  const over = await p.evaluate(() => { const $ = q => document.querySelector(q); for (const [q, say] of [['#time', '12:58 PM'], ['#date', 'Wed, Mar 28'], ['#left', 'Early 12:58'], ['#cold', 'Frozen 100%']]) { $(q).hidden = false; $(q).textContent = say; } const r = q => document.querySelector(q).getBoundingClientRect(), a = r('#cruise'); return ['#gas', '#brake', '#horn', '#gear', '#speed', '#needs', '#clock', '#tools', '#track', '#beam'].filter(q => { const el = document.querySelector(q), was = el.hidden; el.hidden = false; const b = r(q); el.hidden = was; return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; }).concat(a.right > innerWidth || a.top < 0 ? ['screen'] : []); }); await p.evaluate(() => { document.querySelector('#left').hidden = document.querySelector('#cold').hidden = true; }); ok(say('covers no other control'), !over.length, over.join());
  let v = await p.evaluate(() => run(20)); ok(say('holds the speed'), v.slice(60).every(q => Math.abs(q - s.cruise) * mph < 0.6), `${(Math.min(...v) * mph).toFixed(2)} to ${(Math.max(...v) * mph).toFixed(2)} mph`);
  // steering keeps cruise on
  const w = await p.evaluate(() => { const q = document.querySelector('#track').getBoundingClientRect(); return [q.x + 90, q.y + 30, 1]; }); await touch('touchStart', w); await touch('touchMove', [w[0] + 20, w[1], 1]); await p.evaluate(() => run(0.3)); ok(say('steering keeps it on'), (await state()).cruise > 0 && await p.evaluate(() => rig.input.steer > 0.2)); await touch('touchEnd');
  // gas goes faster, letting go settles back
  await touch('touchStart', await hold('gas')); await p.evaluate(() => run(4)); const fast = (await state()).v; await touch('touchEnd'); v = await p.evaluate(() => run(12)); s = await state(); ok(say('gas goes faster, then it settles back'), fast > s.cruise + 0.8 && Math.abs(v.at(-1) - s.cruise) < 0.2 && Math.min(...v) > s.cruise - 0.3, `${(fast * mph).toFixed(1)}, back to ${(v.at(-1) * mph).toFixed(1)}`);
  await tap(); ok(say('a second tap turns it off'), !(await state()).cruise); const coast = await p.evaluate(() => run(3)); ok(say('and the truck coasts'), coast.at(-1) < coast[0] - 1.5);
  const again = () => p.evaluate(() => { on(20); rig.t.gear = 1; run(0.05); rig.setCruise(); return rig.cruise; });
  ok(say('sets again'), await again()); await touch('touchStart', await hold('brake')); await p.evaluate(() => run(0.1)); await touch('touchEnd'); ok(say('the brake turns it off'), !(await state()).cruise);
  await again(); await p.evaluate(() => { const S = rig.S, step = rig.t; Object.assign(step, { x: S.BOUND?.x ?? 1e5, z: 1e5 }); for (let k = 0; k < 60 && rig.cruise; k++) rig.tick(1 / 60, performance.now()); }); ok(say('a bump turns it off'), !(await state()).cruise);
  await again(); await p.evaluate(() => { document.querySelector('#menu').onclick(); document.querySelector('#resume').onclick(); }); ok(say('pausing turns it off'), !(await state()).cruise);
  await again(); await p.evaluate(() => { rig.t.gear = -1; run(0.02); }); s = await state(); ok(say('reverse turns it off and hides it'), !s.cruise && s.hidden);
  // extra heavy, and the cab alone at 90
  for (const [kind, set, load, solo] of [['extra heavy', 20, 1.6, false], ['empty', 28.5, 0, false], ['cab alone', 40, 0, true]]) { const r = await p.evaluate(([set, load, solo]) => { rig.t.gear = 1; Object.assign(rig.t, { load, solo }); on(set); run(0.02); rig.setCruise(); const at = rig.cruise, l = run(25); rig.t.solo = false; rig.setCruise(); return { at, lo: Math.min(...l), hi: Math.max(...l) }; }, [set, load, solo]); ok(say(kind + ' holds too'), r.at > set - 0.5 && (r.at - r.lo) * mph < 1.2 && (r.hi - r.at) * mph < 0.6, `${(r.at * mph).toFixed(1)}: ${(r.lo * mph).toFixed(1)} to ${(r.hi * mph).toFixed(1)}`); }
  await c.close();
}
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
