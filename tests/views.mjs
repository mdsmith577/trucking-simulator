// Looking around, the cab view and tire marks, on two simulated phones. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import { chromium } from 'playwright';
import { fresh } from './helpers.mjs';
const U = process.env.GAME || 'http://localhost:8787/';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, w = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const phone = async (n, width, height) => { const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.6, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => ok(n + ' no page errors', false, e.message)); const cdp = await c.newCDPSession(p); p.touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }); return p; };
const until = async (p, f, arg, ms = 15000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 60 }); return true; } catch { return false; } };
const A = await phone('A', 852, 393), B = await phone('B', 956, 440);
await A.goto(U); await fresh(A,'nShared');
await A.fill('#fCo', 'Two Brothers Freight'); await A.fill('#fDr', 'Mike'); await A.fill('#fTr', 'Big Red'); await A.click('#sGo'); await until(A, () => rig.link.up);
await B.goto(U + '#' + await A.evaluate(() => rig.G.code)); await until(B, () => window.rig && !document.querySelector('#jWhoBox').hidden);
await B.click('#jWho .load >> nth=0'); await B.fill('#fDr', 'Dave'); await B.fill('#fTr', 'Blue Jay'); await B.click('#sGo'); await until(B, () => rig.link.up);
for (const p of [A, B]) { await until(p, () => rig.online.length === 2); await p.click('#loads .load >> nth=0'); await until(p, () => rig.playing); }
const put = (p, i, v = 0) => p.evaluate(([i, v]) => { const R = rig.S.EDGES.filter(e => e.name === 'Tamarack Loop').flatMap(e => e.pts.slice(1)), a = R[i], q = R[i + 1], h = Math.atan2(q.x - a.x, q.z - a.z); Object.assign(rig.t, { x: a.x - Math.cos(h) * 3, z: a.z + Math.sin(h) * 3, h, th: h, v, steer: 0, gear: 1 }); }, [i, v]);
await put(A, 40); await put(B, 49);
// which way the camera points, compared with the truck: positive is to the right
const facing = p => p.evaluate(() => { const e = rig.camera.matrixWorld.elements; return rig.S.wrap(rig.t.h - Math.atan2(-e[8], -e[10])); });
const gas = await A.locator('#gas').boundingBox(), gx = gas.x + 30, gy = gas.y + 40;
for (const cam of ['chase', 'cab']) {
  await A.evaluate(c => { rig.cam = c; }, cam); await w(500); ok(cam + ': looks ahead at rest', Math.abs(await facing(A)) < 0.05);
  await A.touch('touchStart', [420, 170, 1]); await A.touch('touchMove', [540, 170, 1]); await w(300); let f = await facing(A); ok(cam + ': drag right looks right', f > 0.4, f.toFixed(2));
  await A.touch('touchStart', [540, 170, 1], [gx, gy, 2]); await w(100); ok(cam + ': gas works while looking', await A.evaluate(() => rig.press.gas && rig.gaze.on)); await A.touch('touchEnd', [gx, gy, 2]); await w(80); ok(cam + ': letting go of the gas keeps the look', await A.evaluate(() => !rig.press.gas && rig.gaze.on));
  await A.touch('touchMove', [300, 170, 1]); await w(300); f = await facing(A); ok(cam + ': drag left looks left', f < -0.4, f.toFixed(2)); await A.touch('touchEnd');
  ok(cam + ': springs back', await until(A, () => Math.abs(rig.gaze.yaw) < 0.01)); await A.evaluate(() => { rig.t.v = 0; }); await put(A, 40);
}
await A.evaluate(() => { rig.cam = 'top'; }); await A.touch('touchStart', [420, 170, 1]); await A.touch('touchMove', [540, 170, 1]); ok('no looking around in the overhead view', !(await A.evaluate(() => rig.gaze.on))); await A.touch('touchEnd');
// cab
await A.evaluate(() => { rig.cam = 'cab'; }); await put(A, 40, 20); const cab = await until(A, () => rig.inside.group.visible && rig.inside.needles.mph.rotation.z < 1.6); ok('speedometer needle moves', cab); ok('dash shows miles', /mi$/.test(await A.evaluate(() => rig.inside.miles)));
await put(A, 40, 4); /* slow, so it does not hit the teammate ahead and shake */ const slip = await A.evaluate(async () => { let worst = 0, first = null; for (let i = 0; i < 20; i++) { await new Promise(requestAnimationFrame); const q = rig.inside.group.parent.worldToLocal(rig.camera.position.clone()); first ||= q; worst = Math.max(worst, q.distanceTo(first)); } return worst; }); ok('camera is bolted to the cab', slip < 0.002, slip);
await A.evaluate(() => { rig.t.v = 0; rig.t.steer = 0.4; rig.thumb.on = true; rig.thumb.value = -0.8; }); ok('steering wheel turns left with the truck', await until(A, () => rig.inside.wheel.rotation.z > 0.8)); await A.evaluate(() => { rig.thumb.on = false; rig.thumb.value = 0; }); await A.screenshot({ path: '/tmp/x1.png' });
await A.evaluate(() => { rig.cam = 'chase'; }); await w(200); ok('truck looks whole again from outside', await A.evaluate(() => !rig.inside.group.visible));
// tire marks
await put(A, 40); await put(B, 49, 5); await B.evaluate(() => { rig.press.brake = true; }); await until(B, () => rig.t.v === 0); await B.evaluate(() => { rig.press.brake = false; }); ok('gentle stop leaves no marks', await B.evaluate(() => rig.skids.alive) === 0);
await w(500); await put(B, 49, 20); await B.evaluate(() => { rig.press.brake = true; }); await until(B, () => rig.t.v === 0); await B.evaluate(() => { rig.press.brake = false; });
const mine = await B.evaluate(() => rig.skids.alive); ok('hard stop leaves marks', mine > 20, mine); await w(600); const theirs = await A.evaluate(() => rig.skids.alive); ok('the other phone sees them too', theirs > mine * 0.5, theirs); await A.screenshot({ path: '/tmp/x2.png' });
ok('they fade away', await until(B, () => rig.skids.alive === 0 && !rig.skids.mesh.visible, 0, 70000));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
