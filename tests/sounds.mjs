// Sound shop, surprises, brakes, miles and the delivery pop-up, on two simulated phones. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import { chromium } from 'playwright';
import { fresh, go } from './helpers.mjs';
import * as Snd from '../public/sounds.js';
const U = process.env.GAME || 'http://localhost:8787/';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, w = ms => new Promise(r => setTimeout(r, ms));
for (const id of Snd.ids) { const b = Snd.draw(id), top = b.reduce((a, v) => Math.max(a, Math.abs(v)), 0); if (!(top > 0.2 && top <= 0.96) || b.some(v => !Number.isFinite(v))) ok('sound ' + id, false, top); }
ok('every pick has a sound', [...Object.keys(Snd.HORNS), ...Object.keys(Snd.ENGINES).filter(e => e !== 'stock'), ...Snd.SURPRISES].every(i => Snd.ids.includes(i)));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server', '--autoplay-policy=no-user-gesture-required'] });
const phone = async (n, width, height) => { const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => ok(n + ' no page errors', false, e.message)); return p; };
const until = async (p, f, arg, ms = 15000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 60 }); return true; } catch { return false; } };
const A = await phone('A', 852, 393), B = await phone('B', 956, 440), text = (p, q) => p.evaluate(q => document.querySelector(q).textContent, q);
await A.goto(U); await fresh(A,'nShared');
await A.fill('#fCo', 'Two Brothers Freight'); await A.fill('#fDr', 'Mike'); await A.fill('#fTr', 'Big Red'); await A.click('#sGo'); await until(A, () => rig.link.up);
await B.goto(U + '#' + await A.evaluate(() => rig.G.code)); await until(B, () => window.rig && !document.querySelector('#jWhoBox').hidden);
await B.click('#jWho .load >> nth=0'); await B.fill('#fDr', 'Dave'); await B.fill('#fTr', 'Blue Jay'); await B.click('#sGo'); await until(B, () => rig.link.up);
for (const p of [A, B]) { await until(p, () => rig.online.length === 2); await p.click('#loads .load >> nth=0'); await until(p, () => rig.playing); await p.touchscreen.tap(400, 200); }
await A.evaluate(() => rig.Snd.wake());
// the road diesel
ok('silly sounds are off to start with', !await A.evaluate(() => rig.G.silly)); await B.click('#menu'); await B.click('#prefsOpen'); await B.click('#silly'); ok('and can be turned on', /on/.test(await text(B, '#silly')) && await B.evaluate(() => rig.G.silly)); await B.click('#resume');
ok('the diesel is ready and running', await until(A, () => rig.Snd.heard.diesel && rig.Snd.heard.engine.vol > 0.5));
{ const r = await A.evaluate(async () => { // a drive of its own, away from the game: pull to 60 mph, then lift
    const { Diesel } = await import('/diesel.js'), T = 24, ac = new OfflineAudioContext(1, T * 44100, 44100), e = new Diesel(ac, ac.destination), at = [], gears = []; let v = 0; const real = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime'); let now = 0; Object.defineProperty(ac, 'currentTime', { get: () => now });
    for (let i = 0; i < T * 60; i++) { now = i / 60; const gas = now > 2 && now < 20 ? 1 : 0; v = Math.max(0, v + (gas ? 2.6 * (1 - v / 34) : -0.5 * (now > 2)) / 60); e.drive(v, gas, 1 / 60); at.push(e.rpm); gears.push(e.gear); }
    delete ac.currentTime; const d = (await ac.startRendering()).getChannelData(0), loud = (a, b) => { let s = 0; for (let i = a * 44100; i < b * 44100; i++) s += d[i] ** 2; return Math.sqrt(s / ((b - a) * 44100)); };
    return { idle: loud(0.5, 1.8), pull: loud(14, 19), lift: loud(21, 23.5), top: d.reduce((a, q) => Math.max(a, Math.abs(q)), 0), shifts: gears.filter((g, i) => i && g > gears[i - 1]).length, max: Math.max(...at), min: Math.min(...at) }; });
  ok('it idles, pulls louder and stays quiet with the foot off', r.idle > 0.008 && r.pull > r.idle * 1.5 && r.lift < r.pull * 0.6 && r.top < 0.98 && Number.isFinite(r.pull), JSON.stringify(r)); ok('it shifts up and never over-revs', r.shifts >= 3 && r.max < 2230 && r.min >= 690, r.shifts); }
// sound shop
await B.tap('#menu'); await B.click('#prefsOpen'); await B.screenshot({ path: '/tmp/s1.png' }); await B.click('#shopOpen'); await B.screenshot({ path: '/tmp/s2.png' });
await B.click('#horns [data-id=cow]'); ok('horn plays when picked', await until(B, () => rig.sample.src && rig.Snd.running())); ok('other phone gets the horn', await until(A, () => [...rig.mates.values()][0].sound.kind === 'cow'));
await B.click('#engines [data-id=mower]'); ok('engine revs when picked', await until(B, () => rig.Snd.heard.engine?.kind === 'mower' && rig.Snd.heard.engine.vol > 0.1)); await B.screenshot({ path: '/tmp/s3.png' });
ok('engine goes quiet after the sample', await until(B, () => rig.Snd.heard.engine.vol < 0.01, 0, 8000));
await B.setViewportSize({ width: 440, height: 956 }); await w(200); await B.screenshot({ path: '/tmp/s4.png' }); await B.setViewportSize({ width: 956, height: 440 });
await B.evaluate(() => { rig.link.hang(); }); await B.click('#horns [data-id=goat]'); ok('choice made with no signal waits', await B.evaluate(() => rig.G.kit && rig.G.horn === 'goat'));
await B.evaluate(() => rig.link.dial()); ok('and is sent on reconnect', await until(A, () => [...rig.mates.values()][0].sound.kind === 'goat') && await until(B, () => !rig.G.kit && rig.G.horn === 'goat'));
await B.click('#shopBack'); await B.click('#resume');
const put = (p, i, v = 0, gear = 1) => p.evaluate(([i, v, gear]) => { const R = rig.S.EDGES.filter(e => e.name === 'Tamarack Loop').flatMap(e => e.pts.slice(1)), a = R[i], q = R[i + 1], h = Math.atan2(q.x - a.x, q.z - a.z); Object.assign(rig.t, { x: a.x - Math.cos(h) * 3, z: a.z + Math.sin(h) * 3, h, th: h, v, steer: 0, gear }); }, [i, v, gear]);
await put(A, 40); await put(B, 49); await w(1200);
await B.evaluate(() => { rig.press.horn = true; }); ok('a quick tap is heard on the other phone', await until(A, () => [...rig.mates.values()][0].sound.level > 0.3)); await B.evaluate(() => { rig.press.horn = false; });
ok('and plays to its end', await until(A, () => { const s = [...rig.mates.values()][0].sound; return s.level === 0 && s.src && !s.src.loop; }));
// backing up
await A.evaluate(() => { window.got = []; const f = rig.Snd; const on = rig.link.on; rig.link.on = m => { if (m.t === 'fx') got.push(m.fx); on(m); }; });
await put(B, 49, -1.5, -1); await B.evaluate(() => { rig.press.gas = true; rig.hurry(); }); ok('a surprise plays while backing up', await until(B, () => !!rig.surprise)); const first = await B.evaluate(() => rig.surprise);
ok('and reaches the other phone', await until(A, f => got.includes(f), first), first); // Slow computers draw few frames, so count the game's own seconds. The truck is put back often so it never backs into a tree.
await B.evaluate(() => { window.away = { ...rig.t }; window.secs = 0; let l = performance.now(); window.going = true; const count = n => { if (!going) return; if (Math.abs(rig.t.v) > 0.15) secs += Math.min(0.1, Math.max(0, n - l) / 1000); l = n; requestAnimationFrame(count); }; requestAnimationFrame(count); /* the game counts at most 0.1 s a frame */ window.back = setInterval(() => { if (Math.hypot(rig.t.x - away.x, rig.t.z - away.z) > 6) Object.assign(rig.t, away); }, 50); });
const two = await until(B, f => rig.surprise !== f, first, 40000), secs = await B.evaluate(() => { clearInterval(back); going = false; return secs; }); ok('the next one is different, 4 to 12 seconds later', two && secs > 3 && secs < 16, `${await B.evaluate(() => rig.surprise)} after ${secs.toFixed(1)} s`); await B.evaluate(() => { rig.press.gas = false; });
// the silly sounds switch
await B.click('#menu'); await B.click('#prefsOpen'); await B.click('#silly'); ok('silly sounds can be turned off', /off/.test(await text(B, '#silly')) && !(await B.evaluate(() => rig.G.silly))); await B.click('#resume'); const was = await B.evaluate(() => { Object.assign(rig.t, away); rig.t.gear = -1; rig.press.gas = true; window.quiet = setInterval(() => { rig.hurry(); if (Math.hypot(rig.t.x - away.x, rig.t.z - away.z) > 6) Object.assign(rig.t, away); }, 50); return rig.surprise; }), n0 = await A.evaluate(() => got.length); await w(4000);
ok('off: no surprises on either phone', await B.evaluate(q => rig.t.v < -0.15 && rig.surprise === q, was) && await A.evaluate(() => got.length) === n0); await B.evaluate(() => { clearInterval(quiet); rig.press.gas = false; }); ok('the switch is kept for every game', await B.evaluate(() => rig.Saves.settings().silly === false));
// coasting is quiet: no extra sound when the gas is let go (the old Jake brake is gone for good)
await put(B, 49, 20); ok('no Jake brake', await B.evaluate(() => !rig.Snd.jakeBrake && !('jake' in rig.Snd.heard))); await B.evaluate(() => { rig.press.brake = true; });
ok('stops', await until(B, () => rig.t.v === 0)); await B.evaluate(() => { rig.press.brake = false; });
// miles
const odo = await B.evaluate(() => rig.odo); ok('miles add up', odo > 10, odo.toFixed(0) + ' m'); ok('and reach the other phone', await until(A, o => Math.abs(([...rig.mates.values()][0].odo || 0) - o) < 2, odo));
// delivery pop-up
const dock = p => p.evaluate(() => { const S = rig.S, s = S.SITES.find(q => q.id === rig.G.job.to), q = S.toWorld(s, (S.PLACES?.[rig.G.job.bay] || { x: S.BAYS[rig.G.job.bay] }).x, (S.PLACES?.[rig.G.job.bay]?.back || 62) - 12.7), h = S.wrap(s.h + Math.PI); Object.assign(rig.t, { x: q.x, z: q.z, h, th: h, v: 0, steer: 0, gear: -1 }); });
await A.evaluate(() => rig.press.gas = false); await dock(B); ok('pop-up on the other phone', await until(A, () => document.querySelector('#news.on'))); await w(300); await A.screenshot({ path: '/tmp/s5.png' });
ok('pop-up says who, what and how', /Dave delivered/.test(await text(A, '#nWho')) && /Perfect dock at/.test(await text(A, '#nHow')) && /^\+\$/.test(await text(A, '#nPay')), await text(A, '#news')); ok('not on the driver\'s own phone', !/delivered/.test(await text(B, '#nWho')), await text(B, '#nWho')); // a badge may pop up there
await w(400); await B.screenshot({ path: '/tmp/s6.png' }); ok('pop-up goes away', await until(A, () => !document.querySelector('#news.on'), 0, 9000));
await A.tap('#menu'); await A.click('#team'); await w(200); await A.screenshot({ path: '/tmp/s7.png' }); ok('miles on the crew screen', / mi driven/.test(await text(A, '#cSub')), await text(A, '#cSub'));
// sound off means silent
await A.click('#cBack'); if (!await A.locator('#pause').isVisible()) await A.evaluate(() => document.querySelector('#menu').onclick()); await A.click('#sound'); await A.click('#prefsOpen'); await A.click('#shopOpen'); await A.click('#horns [data-id=train]'); await w(200);
ok('sound off stays silent', await A.evaluate(() => !rig.sample.level && !rig.Snd.running() && rig.G.horn === 'train')); ok('and says so', /Sound is off/.test(await text(A, '#shopNote')));
await B.reload(); await go(B); await until(B, () => rig.link.up); ok('choices and miles survive a restart', await B.evaluate(o => rig.G.horn === 'goat' && rig.G.engine === 'mower' && rig.odo >= o, odo));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
