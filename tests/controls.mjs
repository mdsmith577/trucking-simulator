// Real touches and frame-by-frame smoothness on one simulated phone. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import { chromium } from 'playwright';
import { fresh, setup } from './helpers.mjs';
const U = process.env.GAME || 'http://localhost:8787/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
// iPhone 16 and iPhone 16 Pro Max, held sideways
for (const [name, width, height] of [['iPhone 16', 852, 393], ['iPhone 16 Pro Max', 956, 440]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', e => { ok('no page errors', false, e.message); });
  await p.addInitScript(() => { window.hand = false; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { if (window.hand) { window.nextFrame = f; return 0; } return raf(q => { if (window.hand) window.nextFrame = f; else f(q); }); }; });
  await p.goto(U); await p.waitForFunction('window.rig');
  await fresh(p, 'nSolo'); await setup(p, 'Test', 'T', 'T'); await p.waitForFunction('rig.slot');
  await p.evaluate(() => { document.querySelector('#menu').onclick(); document.querySelector('#resume').onclick(); }); await p.waitForFunction('rig.playing');
  const cdp = await c.newCDPSession(p), touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const thumb = () => p.evaluate(() => ({ on: rig.thumb.on, v: +rig.thumb.value.toFixed(2) })), y = height - 60;

  await touch('touchStart', [150, y, 1]); await touch('touchMove', [186, y, 1]); let s = await thumb(); ok(name + ': half slide is half turn', s.v === 0.5, JSON.stringify(s));
  await touch('touchMove', [330, y, 1]); await touch('touchMove', [294, y, 1]); s = await thumb(); ok(name + ': eases off right away after sliding too far', s.v === 0.5, JSON.stringify(s));
  await touch('touchEnd'); s = await thumb(); ok(name + ': lifting centers the wheel', !s.on && s.v === 0, JSON.stringify(s));
  // the end of the touch goes missing
  const lose = () => p.evaluate(() => { for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'touchend', 'touchcancel']) window.addEventListener(n, window.eat = e => { if (window.eating) e.stopImmediatePropagation(); }, true); window.eating = true; });
  await touch('touchStart', [150, y, 1]); await touch('touchMove', [222, y, 1]); await lose(); await touch('touchEnd'); await p.evaluate(() => { window.eating = false; });
  s = await thumb(); ok(name + ': (setup) wheel is left turned', s.v === 1, JSON.stringify(s));
  await touch('touchStart', [width / 2, 150, 2]); s = await thumb(); await touch('touchEnd'); ok(name + ': any next touch frees a stuck wheel', !s.on && s.v === 0, JSON.stringify(s));
  await touch('touchStart', [150, y, 1]); await touch('touchMove', [222, y, 1]); await p.evaluate(() => { window.eating = true; }); await touch('touchEnd'); await p.evaluate(() => { window.eating = false; });
  await touch('touchStart', [200, y, 2]); await touch('touchMove', [164, y, 2]); s = await thumb(); await touch('touchEnd'); ok(name + ': a new thumb takes over a stuck wheel', s.v === -0.5, JSON.stringify(s));
  // two hands
  const gas = await p.locator('#gas').boundingBox(), gx = gas.x + 30, gy = gas.y + 40;
  await touch('touchStart', [150, y, 1]); await touch('touchStart', [150, y, 1], [gx, gy, 2]); await touch('touchMove', [186, y, 1], [gx, gy, 2]);
  s = await p.evaluate(() => rig.press.gas && rig.thumb.value); ok(name + ': steer and gas together', s === 0.5, s);
  await touch('touchEnd', [186, y, 1]); s = await p.evaluate(() => [rig.press.gas, rig.thumb.on]); ok(name + ': lifting the steering thumb keeps the gas on', s[0] && !s[1], s.join()); await touch('touchEnd');
  ok(name + ': gas lets go', !(await p.evaluate(() => rig.press.gas)));
  // fingers the phone loses track of, and thumbs that land beside a pedal
  await touch('touchStart', [gx, gy, 2]); await touch('touchStart', [gx, gy, 2], [150, y, 1]); await touch('touchMove', [gx + 9, gy - 30, 2], [186, y - 40, 1]); s = await p.evaluate(() => [rig.press.gas, rig.thumb.value]); ok(name + ': gas first, then steer, with both thumbs drifting', s[0] && s[1] === 0.5, s.join());
  await p.evaluate(() => { for (const q of ['#gas', '#pad']) document.querySelector(q).dispatchEvent(new PointerEvent('pointercancel', { pointerId: 2, pointerType: 'touch', bubbles: true })); dispatchEvent(new Event('blur')); }); s = await p.evaluate(() => rig.press.gas); await touch('touchMove', [gx + 8, gy - 30, 2], [187, y - 40, 1]); await touch('touchMove', [gx + 8, gy - 30, 2], [223, y - 40, 1]); const s2 = await p.evaluate(() => [rig.press.gas, rig.thumb.value]); ok(name + ': dropped fingers that are still down are picked up again', !s && s2[0] && s2[1] === 0.5, s2.join());
  await touch('touchStart', [gx + 8, gy - 30, 2], [223, y - 40, 1], [120, y, 3]); await touch('touchMove', [gx + 8, gy - 30, 2], [223, y - 40, 1], [84, y, 3]); s = await p.evaluate(() => rig.thumb.value); await touch('touchEnd', [84, y, 3]); const s3 = await p.evaluate(() => [rig.press.gas, rig.thumb.value]); ok(name + ': a stray second touch on the steering side does not lose the first', s === -0.5 && s3[0] && s3[1] === 0.5, [s, ...s3].join()); await touch('touchEnd');
  const brake = await p.locator('#brake').boundingBox(), hits = []; for (const [n, x, q] of [['gas', gas.x + gas.width + 6, gas.y + 50], ['gas', gas.x + 40, gas.y - 9], ['gas', gas.x + 40, height - 26], ['brake', brake.x + 30, height - 26], ['brake', brake.x + 30, brake.y + 50]]) { await touch('touchStart', [x, q, 4]); hits.push(await p.evaluate(n => rig.press[n] && !rig.gaze.on && Object.values(rig.press).filter(Boolean).length === 1, n)); await touch('touchEnd'); } ok(name + ': a thumb just off a pedal still presses it', hits.every(Boolean), hits.join());
  s = await p.evaluate(() => ['#track', '#gas', '#brake', '#gear'].map(q => Math.round(innerHeight - document.querySelector(q).getBoundingClientRect().bottom))); ok(name + ': controls stay clear of the swipe-up strip', s.every(q => q >= 40), s.join());
  // long press must be blocked on driving controls and still work as a tap up top
  s = await p.evaluate(() => { const go = q => { const el = document.querySelector(q), e = new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [] }); el.dispatchEvent(e); return e.defaultPrevented; }; return { blocked: ['#pad', '#track', '#gas', '#brake', '#horn', '#gear', '#gD', '#speed', '#view', '#cam', '#menu', '#map'].filter(q => !go(q)) }; });
  ok(name + ': long press blocked everywhere', !s.blocked.length, JSON.stringify(s));
  const g0 = await p.evaluate(() => rig.t.gear), gear = await p.locator('#gear').boundingBox(); await touch('touchStart', [gear.x + 20, gear.y + 20, 1]); await touch('touchEnd'); ok(name + ': gear shifts once per tap', await p.evaluate(() => rig.t.gear) === -g0);
  await p.touchscreen.tap(...await p.locator('#menu').boundingBox().then(q => [q.x + 20, q.y + 20])); ok(name + ': pause button works', await p.locator('#pause').isVisible()); await p.evaluate(() => document.querySelector('#resume').onclick());
  // pausing with a thumb still on the gas, held sideways and upright, then opening the CB list once per tap
  for (const [say, w, h] of [['sideways', width, height], ['upright', height, width]]) {
    await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { document.querySelector('#resume').onclick(); }); await p.waitForFunction('rig.playing'); await p.waitForTimeout(150);
    const at = async q => { const r = await p.locator(q).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; }, g = await at('#gas'), m = await at('#menu');
    if (say === 'sideways') ok(name + ': Pause is clear of the top edge', m[1] - 24 >= 50, m[1]);
    await touch('touchStart', [...g, 1]); await touch('touchStart', [...g, 1], [...m, 2]); await touch('touchEnd', [...g, 1]);
    ok(`${name}: pauses ${say} with the gas held`, await p.evaluate(() => !rig.playing && !document.querySelector('#pause').hidden && !rig.press.gas)); await touch('touchEnd');
    await p.waitForTimeout(400); ok(`${name}: stays paused ${say}`, await p.evaluate(() => !document.querySelector('#pause').hidden));
  }
  await p.setViewportSize({ width, height }); await p.evaluate(() => { document.querySelector('#resume').onclick(); document.querySelector('#cb').hidden = false; });
  { const r = await p.locator('#cam').boundingBox(), was = await p.evaluate(() => rig.cam); await touch('touchStart', [r.x + 24, r.y + 24, 1]); await touch('touchEnd'); await p.waitForTimeout(400); ok(name + ': one tap changes the camera once', await p.evaluate(w => { const o = ['chase', 'cab', 'top']; return rig.cam === o[(o.indexOf(w) + 1) % 3]; }, was), was); }

  // smoothness: hold a steady speed on the open highway and step the screen by hand
  // 59.5 drifts past the game's 60 steps a second, which is what made the truck jitter now and then
  const run = (kind, hz) => p.evaluate(async ([kind, hz]) => {
    window.hand = true; while (!window.nextFrame) await new Promise(r => setTimeout(r, 20));
    const S = rig.S, e = S.EDGES.filter(q => q.kind === 'interstate').sort((a, b) => b.len - a.len)[0], a = e.pts[Math.floor(e.pts.length * 0.3)], n = e.pts[Math.floor(e.pts.length * 0.3) + 1], h = Math.atan2(n.x - a.x, n.z - a.z);
    Object.assign(rig.t, { x: a.x - Math.cos(h) * e.half / 2, z: a.z + Math.sin(h) * e.half / 2, h, th: h, v: 24, steer: 0, gear: 1 }); rig.cam = 'chase';
    const from = [rig.t.x, rig.t.z]; let clock = window.fake || performance.now() + 100, moves = [], was = null; const drops = new Set([150, 151, 190, 230]);
    for (let i = 0; i < 300; i++) {
      clock += 1000 / hz * (kind === 'drops' && drops.has(i) ? 2 : 1); rig.t.v = 24; rig.press.gas = false;
      const f = window.nextFrame; window.nextFrame = null; f(Math.floor(clock)); // Safari rounds to whole milliseconds
      const o = rig.onScreen(); if (i > 120) { if (was) moves.push(Math.hypot(o[0] - was[0], o[1] - was[1])); } was = o;
    }
    window.fake = clock;
    return { worst: Math.max(...moves), far: Math.hypot(rig.t.x - from[0], rig.t.z - from[1]), playing: rig.playing, v: rig.t.v, trace: moves.map(m => +m.toFixed(2)).join(' ') };
  }, [kind, hz]);
  for (const [kind, hz] of [['steady', 59.5], ['steady', 120], ['drops', 60]]) { const j = await run(kind, hz); ok(`${name}: ${kind} ${hz} Hz, biggest jump of the truck on screen`, j.far > 40 && j.worst < 0.6, `${j.worst.toFixed(2)} px over ${j.far.toFixed(0)} m`); if (process.env.TRACE) console.log(j.playing, j.v, j.trace); }
  await c.close();
}
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
