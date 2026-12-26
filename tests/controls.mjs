// Real touches and frame-by-frame smoothness on one simulated phone. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import { chromium } from 'playwright';
const U = process.env.GAME || 'http://localhost:8787/';
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
// iPhone 16 and iPhone 16 Pro Max, held sideways
for (const [name, width, height] of [['iPhone 16', 852, 393], ['iPhone 16 Pro Max', 956, 440]]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.5, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', e => { ok('no page errors', false, e.message); });
  await p.addInitScript(() => { window.hand = false; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => { if (window.hand) { window.nextFrame = f; return 0; } return raf(q => { if (window.hand) window.nextFrame = f; else f(q); }); }; });
  await p.goto(U); await p.waitForFunction('window.rig');
  await p.evaluate(() => { fCo.value = 'Test'; fDr.value = 'T'; fTr.value = 'T'; Object.assign(rig.G, { company: 'Test', driver: 'T', truckName: 'T' }); });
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
  // long press must be blocked on driving controls and still work as a tap up top
  s = await p.evaluate(() => { const go = q => { const el = document.querySelector(q), e = new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [] }); el.dispatchEvent(e); return e.defaultPrevented; }; return { blocked: ['#pad', '#track', '#gas', '#brake', '#horn', '#gear', '#gD', '#speed', '#view'].filter(q => !go(q)), taps: ['#cam', '#menu', '#map', '#cbs'].filter(go) }; });
  ok(name + ': long press blocked, top buttons still tap', !s.blocked.length && !s.taps.length, JSON.stringify(s));
  const g0 = await p.evaluate(() => rig.t.gear), gear = await p.locator('#gear').boundingBox(); await touch('touchStart', [gear.x + 20, gear.y + 20, 1]); await touch('touchEnd'); ok(name + ': gear shifts once per tap', await p.evaluate(() => rig.t.gear) === -g0);
  await p.touchscreen.tap(...await p.locator('#menu').boundingBox().then(q => [q.x + 20, q.y + 20])); ok(name + ': pause button works', await p.locator('#pause').isVisible()); await p.evaluate(() => document.querySelector('#resume').onclick());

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
