// The clock, day and night, and headlights, on two simulated phones. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import { chromium } from 'playwright';
import { fresh, setup, go, seeTeam } from './helpers.mjs';
import * as K from '../public/clock.js';
const U = process.env.GAME || 'http://localhost:8787/';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, w = ms => new Promise(r => setTimeout(r, ms));
ok('calendar', K.dateText(K.START) === 'Monday, March 1' && K.timeText(K.START) === '8:00 AM' && K.dateText(1439.9) === 'Monday, March 1' && K.dateText(1440, true) === 'Tue, Mar 2' && K.dateText(31 * 1440) === 'Thursday, April 1' && K.timeText(0) === '12:00 AM' && K.timeText(12 * 60 + 5) === '12:05 PM');
ok('lights at night only', K.lightsOn(23 * 60) && K.lightsOn(3 * 60) && !K.lightsOn(12 * 60) && K.lightsOn(1440 * 3 + 60));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const phone = async n => { const c = await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.4, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => ok(n + ' no page errors', false, e.message)); await p.goto(U); await p.waitForFunction('window.rig'); return p; };
const until = async (p, f, arg, ms = 15000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 60 }); return true; } catch { return false; } };
const time = p => p.evaluate(() => rig.G.time), take = async p => { await p.click('#loads .load:not(:disabled) >> nth=0'); await until(p, () => rig.playing); }, passed = async (p, ms) => { const a = await time(p), t0 = Date.now(); await w(ms); return (await time(p) - a) / ((Date.now() - t0) / 1000); };
const A = await phone('A'), B = await phone('B');

// solo
await fresh(A, 'nSolo'); await setup(A, 'Night Owls', 'Mike', 'Big Red'); ok('starts Monday, March 1 at 8', Math.abs(await time(A) - 480) < 1);
ok('stopped on the board', Math.abs(await passed(A, 1500)) < 0.01); await take(A); let r = await passed(A, 4000); ok('one second is one minute while driving', Math.abs(r - 1) < 0.15, r.toFixed(2));
ok('no light button by day', await A.evaluate(() => document.querySelector('#beam').hidden && rig.sky.lamps[0].intensity === 0));
await A.click('#menu'); ok('stopped while paused', Math.abs(await passed(A, 1500)) < 0.01); ok('pause screen shows the date', /^Monday, March 1, 8:\d\d AM$/.test(await A.textContent('#pTime')), await A.textContent('#pTime')); await A.click('#resume');
await A.evaluate(() => { rig.G.time = 22 * 60; }); ok('lights come on by themselves', await until(A, () => !document.querySelector('#beam').hidden && rig.beams() === 1 && rig.sky.lamps[0].intensity > 0 && rig.sky.night === 1)); ok('clock on screen', /^10:0\d PM$/.test(await A.textContent('#time')));
const cdp = await A.context().newCDPSession(A), touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }), mid = async s => { const q = await A.locator(s).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
const gas = await mid('#gas'), beam = await mid('#beam'); await touch('touchStart', [...gas, 1]); await touch('touchStart', [...gas, 1], [...beam, 2]); await w(80); ok('brights with the gas held', await A.evaluate(() => rig.beams() === 2 && rig.press.gas)); await touch('touchEnd', [...beam, 2]); await touch('touchEnd');
await touch('touchStart', [...beam, 3]); await touch('touchEnd'); ok('tap again for low beams', await A.evaluate(() => rig.beams() === 1)); await A.evaluate(() => rig.flip()); await A.evaluate(() => { rig.G.time = 1440 + 7.5 * 60; }); ok('off in the morning, brights too', await until(A, () => rig.beams() === 0 && document.querySelector('#beam').hidden)); await A.evaluate(() => { rig.G.time = 1440 + 20 * 60; }); await w(200); ok('low beams the next night', await A.evaluate(() => rig.beams()) === 1);
await A.evaluate(() => rig.exit()); const kept = await A.evaluate(() => rig.Saves.game(1).time); ok('saved with the game', kept > 1440 + 1200); await A.reload(); await go(A); ok('comes back at the same time', Math.abs(await time(A) - kept) < 3); await A.evaluate(() => rig.exit());
ok('an old save starts at 8', await A.evaluate(() => { const K = 'tamarack-haul-1-slot-1', g = JSON.parse(localStorage[K]); delete g.time; localStorage[K] = JSON.stringify(g); rig.play(1); const t = rig.G.time; g.time = 1700; rig.exit(); localStorage[K] = JSON.stringify(g); return Math.abs(t - 480) < 1; }));

// sharing it keeps the time, and both phones share one clock
await go(A); if (!await A.evaluate(() => rig.playing)) await take(A); await A.click('#menu'); await seeTeam(A); await A.click('#team'); await A.click('#sGo'); await until(A, () => rig.link.up); ok('sharing keeps the time', await time(A) >= 1700 && await time(A) < 1710, (await time(A)).toFixed(1));
await B.goto(U + '#' + await A.evaluate(() => rig.G.code)); await until(B, () => window.rig && !document.querySelector('#jWhoBox').hidden); await B.click('#jWho .load >> nth=0'); await B.fill('#fDr', 'Dave'); await B.fill('#fTr', 'Blue Jay'); await B.click('#sGo'); await until(B, () => rig.link.up); await until(A, () => rig.online.length === 2);
const same = async n => { const [x, y] = await Promise.all([time(A), time(B)]); ok(n, Math.abs(x - y) < 1.2, `${x.toFixed(1)} ${y.toFixed(1)}`); };
await w(500); await same('a new driver gets the same time'); ok('stopped while both are on the board', Math.abs(await passed(B, 1500)) < 0.01);
await take(A); await w(400); r = await passed(B, 4000); ok('runs for both while one drives', Math.abs(r - 1) < 0.2, r.toFixed(2)); await same('same time on both phones');
await take(B); await w(1500); await same('and with both driving'); await A.click('#menu'); await w(2500); await same('and with one paused'); await B.click('#menu'); await w(500); r = await passed(A, 1500); ok('stops when both pause', Math.abs(r) < 0.01, r.toFixed(2));
await A.click('#resume'); await B.click('#resume'); await w(300);

// a teammate's lights
const put = (p, i) => p.evaluate(i => { const R = rig.S.EDGES.filter(e => e.name === 'Tamarack Loop').flatMap(e => e.pts.slice(1)), a = R[i], q = R[i + 1], h = Math.atan2(q.x - a.x, q.z - a.z); Object.assign(rig.t, { x: a.x - Math.cos(h) * 3, z: a.z + Math.sin(h) * 3, h, th: h, v: 0, steer: 0, gear: 1 }); }, i); await put(A, 40); await put(B, 49);
await A.evaluate(() => rig.flip()); ok('your brights show on the other phone', await until(B, () => [...rig.mates.values()][0].lit === 2 && rig.sky.lamps[1].intensity > 0 && rig.sky.lamps[1].position.distanceTo(rig.sky.lamps[0].position) > 5)); if (process.env.SHOT) { await B.evaluate(() => { rig.t.h += Math.PI; rig.t.th += Math.PI; rig.snap = true; }); await w(900); await B.screenshot({ path: process.env.SHOT }); }
await A.evaluate(() => rig.flip()); ok('and going back to low', await until(B, () => [...rig.mates.values()][0].lit === 1));

// no signal: the phone keeps its own time and the company catches up
await B.click('#menu'); await w(300); const at = await time(A); await A.context().setOffline(true); await A.evaluate(() => rig.link.hang()); await w(5000); const alone = await time(A); ok('keeps running with no signal', alone > at + 4); ok('and is stopped for the other phone', await time(B) < alone - 3, (await time(B)).toFixed(1));
await A.context().setOffline(false); await A.evaluate(() => rig.link.dial()); await until(A, () => rig.link.up); await w(600); ok('time does not jump back', await time(A) >= alone); await same('the company catches up');
await A.evaluate(() => rig.link.send({ t: 'drive', on: true, m: 9e6 })); await w(500); ok('a wrong clock cannot jump ahead', await time(B) < alone + 60);
await A.evaluate(() => rig.exit()); await B.evaluate(() => rig.exit()); await w(300); const end = await A.evaluate(() => rig.Saves.game(1).time); await w(3000); await go(A); await until(A, () => rig.link.up); await w(300); ok('no time passes while nobody plays', Math.abs(await time(A) - end) < 2);
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
