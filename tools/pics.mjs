// Takes the pictures for the features page. Start 'npx wrangler dev --port 8787' first, then: node --import ./tests/quiet.mjs tools/pics.mjs [name ...]. Needs playwright, Chrome and ffmpeg.
import { chromium } from 'playwright'; import { execFileSync } from 'child_process';
import { fresh, setup } from '../tests/helpers.mjs';
const only = process.argv.slice(2), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const open = async (width, height, shared, join = '') => { const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1280 / width, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto('http://localhost:8787/' + (join ? '#' + join : '')); if (join) { await p.click('#jWho .load >> nth=0'); await setup(p, '', 'Dave', 'Blue Jay'); } else { await fresh(p, shared ? 'nShared' : 'nSolo'); await setup(p, 'Two Brothers Freight', 'Mike', 'Big Red'); } await p.waitForTimeout(500); await p.addStyleTag({ content: '.bare #hud,.bare #toast,.bare #news{display:none!important}' }); return p; };
const keep = async (p, name) => { await p.screenshot({ path: '/tmp/pic.png' }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', '/tmp/pic.png', '-vf', 'scale=640:360:flags=lanczos', '-q:v', '4', `public/pics/${name}.jpg`]); console.log(name); };
// each one places the truck, then draws a single frame. eye and at: the camera, [across, up, ahead] of the truck. Without them the game's own view is used
const SHOTS = {
  us34: { at0: [3844, -5735, Math.PI], time: 17.6, cam: 'free', eye: [15, 9, -24], at: [-8, 1, 80] },
  west: { road: -6330, light: 'sunset', cam: 'chase' },
  sheffield: { at0: [-5775.5, -190, 0], time: 15, cam: 'free', eye: [5, 6.5, -25], at: [-1, 2, 20] },
  wyanet: { at0: [-2537, -565.7, Math.PI / 2], time: 10, cam: 'free', eye: [7, 7.5, -25], at: [-5, 2.5, 30] },
  annawan: { at0: [-9267.3, -1235, 0], time: 10, cam: 'free', eye: [9, 7.5, -25], at: [-3, 1.5, 22] },
  atkinson: { at0: [-11567.5, -2375, Math.PI], time: 10, cam: 'free', eye: [11, 9, -27], at: [-4, 4, 40] },
  geneseo: { at0: [-14452, -3612, Math.PI], time: 10, cam: 'free', eye: [3, 7.5, -26], at: [-3, 5, 30] },
  mississippi: { at0: [-21665, -5069, 1.9], time: 62.2, cam: 'free', eye: [-17, 15, -14], at: [26, -5, 14] },
  bridge: { at0: [-21994.7, -5357.7, 3.338], time: 18.2, cam: 'free', eye: [24, 9, -42], at: [-7, 8, 44], up: 1 },
  north: { at0: [-13, -5165, Math.PI], time: 17.8, cam: 'free', eye: [9, 7, -27], at: [-9, 8, 60] },
  ohio: { at0: [-14, -5995, Math.PI], time: 10, cam: 'free', eye: [0, 5, 24], at: [3, 7, 70] }, // at0 counts from the middle of Princeton (TOWN), not from the middle of the world
  ramps: { at0: [-21881.9, -4910.7, -2.959], time: 17.6, cam: 'free', eye: [44, 20, -62], at: [-4, 2, 40], up: 1 },
  overlook: { at0: [-21943.5, -5693.5, -1.515], time: 17.4, cam: 'free', eye: [-20, 8, -20], at: [30, 3, 10] },
  downtown: { at0: [-27135, -5459, -1.5708], time: 17.2, cam: 'free', eye: [9, 12, -34], at: [0, 8, 60] },
  davenport: { at0: [-24330.3, -5585.0, -0.842], time: 17.2, cam: 'free', eye: [11, 9, -40], at: [6, 5, 50] },
  moline: { at0: [-21564.20, -3552.67, -3.00], time: 10, cam: 'free', eye: [-27, 15, -24], at: [4, 0, 14] },
  rest: { lot: true, cam: 'free', eye: [24, 1.5, -26], at: [-16, -4.5, 12] },
  driving: { at0: [-3.5, 60, 0], cam: 'free', eye: [9, 5.5, 17], at: [0, 1.5, -3], bend: 0.35 },
  cab: { at0: [-3.5, 330, 0], cam: 'cab' },
  dock: { dock: 12, cam: 'free', eye: [9, 9, 17], at: [0, 1, -10] },
  corn: { corn: true, cam: 'free', eye: [17, 8, 24], at: [0, 3, -4] },
  cars: { cars: true, cam: 'free', eye: [-13, 7.5, -31], at: [1, 1.2, -13] },
  hitch: { hitch: true, cam: 'free', eye: [11, 5, 6], at: [0, 1.5, -6] },
  night: { at0: [-3.5, -60, 0], time: 21.5, cam: 'free', eye: [8, 4, 20], at: [0, 1.5, 0] },
  rain: { at0: [3.5, 138, Math.PI], time: 22, parked: true, wx: { kind: 'rain', rain: 1 }, cam: 'cab' },
  sunset: { at0: [1500, -3.5, -Math.PI / 2], time: 18.7, cam: 'free', eye: [9, 3, -21], at: [-5, 4.4, 12] },
  snow: { at0: [-3.5, 330, 0], wx: { kind: 'snow', snow: 1 }, cam: 'chase' },
  traffic: { at0: [3.5, 34, Math.PI], time: 7.6, traffic: true, cam: 'free', eye: [9, 8, -17], at: [-3, 0, 34] },
  street: { at0: [3.5, 138, Math.PI], time: 10.5, parked: true, cam: 'free', eye: [5.6, 4.6, -17], at: [-4.5, 1.2, 14] },
  loads: { at0: [3.5, 292, Math.PI], haul: 'Roof trusses', time: 14, cam: 'free', eye: [9.4, 4.8, -13.6], at: [-0.6, 1.9, -5.4] },
  stop: { pump: true, cam: 'free', eye: [-20, 7, 15], at: [0, 3, -2] },
};
const want = n => !only.length || only.includes(n);
for (const [name, q] of Object.entries(SHOTS)) {
  if (!want(name)) continue; const p = await open(640, 360); await p.evaluate(() => { document.body.classList.add('bare'); document.querySelector('#loads .load').click(); }); await p.waitForTimeout(700);
  await p.evaluate(async q => {
    const S = rig.S, T = S.TOWN, G = rig.G, t = rig.t, wait = ms => new Promise(r => setTimeout(r, ms));
    if (q.traffic) rig.setWorld('traffic', true); if (q.parked) rig.setWorld('parked', true); if (q.wx) { rig.setWorld('weather', true); rig.tryWx = { ...rig.Wx.CLEAR, ...q.wx }; } G.time = 1440 * 2 + (q.time ?? 10) * 60; G.job = null;
    if (q.road) { const L = await import('/land.js'), p = L.beside(q.road, -L.median(q.road) - 8.2); Object.assign(t, { x: p.x, z: p.z, h: p.h + Math.PI, th: p.h + Math.PI }); G.light = q.light; }
    if (q.lot) { const s = S.RESTS[1], h = S.wrap(s.h + Math.PI / 2); Object.assign(t, { ...S.toWorld(s, -9, S.PUMP_LANES[0]), h, th: h }); }
    if (q.at0) Object.assign(t, { x: T.x + q.at0[0], z: T.z + q.at0[1], h: q.at0[2], th: q.at0[2] - (q.bend || 0), ...(q.up ? { up: 1 } : {}) });
    if (q.dock !== undefined) { const s = S.SITES[0], h = S.wrap(s.h + Math.PI); G.job = { id: 'x', to: 'home', bay: 1, kind: 'reload', cargo: 'Pine lumber', weight: 20, health: 100, used: 0, pay: 1 }; Object.assign(t, { ...S.toWorld(s, S.BAYS[1] + 0.8, 62 - 12.6 - q.dock), h: h + 0.25, th: h + 0.06, gear: -1 }); }
    if (q.corn) { const s = S.THRU[0], h = S.wrap(s.h + Math.PI / 2); G.job = { id: 'c', to: 'plant', bay: 0, kind: 'corn', cargo: 'Corn', weight: 40, health: 100, used: 0, pour: 0.6, pay: 1 }; Object.assign(t, { ...S.toWorld(s, 5.5, S.LANE), h, th: h, grain: true }); }
    if (q.cars) { const s = S.SITES[0], h = S.wrap(s.h + Math.PI / 2); G.job = { id: 'a', to: 'home', bay: 0, kind: 'cars', cargo: 'New cars', weight: 14, health: 100, used: 0, pay: 1 }; Object.assign(t, { ...S.toWorld(s, S.CARS.x + 5.5, S.CARS.z), h, th: h, v: 0 }); await wait(1500); if (rig.rolls.get('me')) rig.rolls.get('me').age = 8.6; }
    if (q.hitch) { const s = S.SITES[0], h = S.wrap(s.h + Math.PI); G.trailers = [{ id: 'k', ...S.toWorld(s, 26.5, 46), h, job: null, legs: {}, paint: '#1f5fa8' }]; Object.assign(t, { ...S.toWorld(s, 26.5, 38), h, th: h, solo: true, gear: -1 }); }
    if (q.haul) G.job = { id: 'h', to: 'home', bay: 1, kind: 'reload', cargo: q.haul, weight: 20, health: 100, used: 0, pay: 1 };
    if (q.pump) { const s = S.PUMPS[1], h = S.wrap(s.h + Math.PI / 2); Object.assign(t, { ...S.toWorld(s, -1, S.PUMP_LANES[0]), h, th: h }); }
    rig.setTarget(); rig.cam = q.cam === 'free' ? 'chase' : q.cam; await wait(q.traffic ? 14000 : q.parked ? 5000 : 1500); window.rigHold = true; await wait(400);
    if (q.cam === 'free') { const c = Math.cos(t.h), s = Math.sin(t.h), up = q.up ? S.deck(t.x, t.z, t.h, 1) : (await import('/land.js')).hill(t.x, t.z), f = a => [t.x + a[0] * c + a[2] * s, a[1] + up, t.z - a[0] * s + a[2] * c]; rig.shot(f(q.eye), f(q.at)); }
  }, q); await p.waitForTimeout(300); await keep(p, name); await p.context().close();
}
if (want('arrival')) { // the home screen at sunset
  const p = await open(640, 360); await p.click('#bExit'); await p.evaluate(() => { rig.G.light = 'sunset'; rig.arrival.start(18.6, true); }); await p.waitForTimeout(3000); await keep(p, 'arrival'); await p.context().close();
}
if (want('scenic')) { // the scenic drive at sunset, from beside the truck
  const p = await open(640, 360); await p.click('#bExit'); await p.waitForFunction(() => !document.querySelector('#home').hidden); await p.evaluate(() => rig.startTour('sunset')); await p.waitForFunction(() => rig.tour && !rig.gliding); await p.addStyleTag({ content: '#hud,#toast{display:none!important}' }); await p.evaluate(() => { const T = rig.tour; T.shot = 3; T.shotAge = -99; T.swing = 1; T.cam = null; rig.moments.stop(); }); await p.waitForTimeout(6000); await keep(p, 'scenic'); await p.context().close();
}
if (want('hq')) { // inside, with everything bought
  const p = await open(640, 360); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, q = S.toWorld(S.BASE, -13, S.PARK[0].z), now = Date.now(); rig.G.time = 1440 * 2 + 600; Object.assign(rig.t, { x: q.x, z: q.z, v: 0 }); rig.G.hq = { got: { coffee: now, trophies: now, tv: now, kitchen: now }, tv: 2, pot: { at: rig.G.time - 100, left: 4 } }; rig.goInside(); for (const [i, b] of rig.Goal.BADGES.entries()) if (i % 3) rig.G.badges[b.id] = now; }); await p.addStyleTag({ content: '#hq,#hqTags span,#toast{visibility:hidden!important}' }); await p.waitForTimeout(1500); await keep(p, 'hq'); await p.context().close();
}
if (want('cornhole')) { // the moose at the line, with a few bags down
  const p = await open(640, 360); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, q = S.toWorld(S.BASE, -13, S.PARK[0].z); rig.G.time = 1440 * 2 + 900; Object.assign(rig.t, { x: q.x, z: q.z, v: 0 }); rig.G.hq = { got: { cornhole: Date.now() }, tv: 0 }; rig.goInside(); rig.goOut(); const bags = [[0, -0.2, 0.55], [1, 0.12, 0.8], [0, 0.24, 1.3], [1, -0.1, 0.25]].map(([s, x, y]) => ({ s, x, y, w: 1 })); rig.G.toss = { ...rig.Toss.begin([['me'], ['moose']], Date.now(), { level: 'easy' }, 1), thrown: 4, bags }; rig.patio.lying = bags; }); await p.addStyleTag({ content: '#ptHead,#ptQuit,#ptIn,#ptCard,#toast{visibility:hidden!important}' }); await p.waitForTimeout(700); await p.evaluate(() => { const q = rig.patio; window.rigHold = true; q.play({ by: 'moose', side: 1, x: 0.1, y: 1, was: rig.G.toss.bags }, false); q.film.t = 0.36; q.pose = null; const look = q.camera.lookAt.bind(q.camera); q.camera.lookAt = () => { q.camera.fov = 30; q.camera.updateProjectionMatrix(); q.camera.position.set(1.35, 2.1, -10.9); look(-0.12, 0.62, -4.6); }; }); await p.waitForTimeout(300); await p.evaluate(() => rig.drawPatio(0.001)); await p.waitForTimeout(200); await keep(p, 'cornhole'); await p.context().close();
}
if (want('garage')) { // a long nose on the turntable
  const p = await open(640, 360); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, q = S.toWorld(S.BASE, S.MARK.x - 2.5, 51.5), h = S.wrap(S.BASE.h + Math.PI / 2); Object.assign(rig.t, { x: q.x, z: q.z, h, th: h, v: 0 }); rig.G.money = 90000; rig.goGarage(); document.querySelector('[data-tab=sale]').click(); document.querySelector('[data-truck=long]').click(); document.querySelector('#gaPaint button:nth-child(6)').click(); }); await p.addStyleTag({ content: '#gaTop,#gaSide,#gaLow,#toast{visibility:hidden!important}#gaLow{width:0!important;right:0!important}' }); await p.waitForTimeout(1500); await keep(p, 'garage'); await p.context().close();
}
if (want('trucks')) { // the five others in a row on the headquarters lot
  const p = await open(640, 360); await p.evaluate(() => { document.body.classList.add('bare'); document.querySelector('#loads .load').click(); }); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, at = (x, z) => S.toWorld(S.BASE, x, z), q = at(-60, 20); rig.G.time = 1440 * 2 + 840; Object.assign(rig.t, { x: q.x, z: q.z, h: 0, th: 0, v: 0 }); }); await p.waitForTimeout(1200); await p.evaluate(() => { window.rigHold = true; }); await p.waitForTimeout(400);
  await p.evaluate(() => { const S = rig.S, at = (x, z) => S.toWorld(S.BASE, x, z), h = S.wrap(S.BASE.h + Math.PI + 0.42); [['long', '#7a3f8f'], ['slope', '#1f5fa8'], ['flat', '#e8a317'], ['stubby', '#2c7a4b'], ['sleeper', '#c8322b']].forEach(([id, c], i) => { const r = rig.makeRig(), q = at(10.5 - i * 5.2, 45 + i * 1.1); r.dress(c, 'Two Brothers Freight', rig.truckOf(id).short, id); r.pose({ x: q.x, z: q.z, h, th: h, v: 0, steer: 0, solo: true }, 0, false); }); const e = at(1.2, 27.5), a = at(0.3, 46); rig.shot([e.x, 4.6, e.z], [a.x, 1.9, a.z]); });
  await p.waitForTimeout(300); await keep(p, 'trucks'); await p.context().close();
}
if (want('parts')) { // three dressed-up trucks on the headquarters lot
  const p = await open(640, 360); await p.evaluate(() => { document.body.classList.add('bare'); document.querySelector('#loads .load').click(); }); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, at = (x, z) => S.toWorld(S.BASE, x, z), q = at(-60, 20); rig.G.time = 1440 * 2 + 840; Object.assign(rig.t, { x: q.x, z: q.z, h: 0, th: 0, v: 0 }); }); await p.waitForTimeout(1200); await p.evaluate(() => { window.rigHold = true; }); await p.waitForTimeout(400);
  await p.evaluate(() => { const S = rig.S, at = (x, z) => S.toWorld(S.BASE, x, z), h = S.wrap(S.BASE.h + Math.PI + 0.42); [['flat', '#7a3f8f', { style: 'stripes', second: '#e8a317', stacks: 'fat', bumper: 'slab', lights: 'marker', tint: '#ff5fb0', wheels: 'discs' }], ['long', '#26292e', { style: 'flames', second: '#e8651a', trim: 'extra', stacks: 'tall', wheels: 'holes', visor: 'drop' }], ['stubby', '#2c7a4b', { style: 'racing', grille: 'grin', visor: 'lashes', wheels: 'white' }]].forEach(([id, c, look], i) => { const r = rig.makeRig(), q = at(10.5 - i * 5.2, 45 + i * 1.1); r.dress(c, 'Two Brothers Freight', rig.truckOf(id).short, id, look); r.pose({ x: q.x, z: q.z, h, th: h, v: 0, steer: 0, solo: true }, 0, false); }); const e = at(7.4, 31.5), a = at(5.6, 46); rig.shot([e.x, 3.6, e.z], [a.x, 1.9, a.z]); });
  await p.waitForTimeout(300); await keep(p, 'parts'); await p.context().close();
}
if (want('design')) { // decals on a long nose, and a company trailer
  const p = await open(640, 360); await p.evaluate(() => { document.body.classList.add('bare'); document.querySelector('#loads .load').click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { const S = rig.S, T = S.TOWN, G = rig.G; G.time = 1440 * 2 + 840; Object.assign(rig.t, { x: T.x - 3.5, z: T.z + 330, h: 0, th: 0.12, v: 0 }); G.trailer = { base: '#e8a317', style: 'rays', ink: '#e8651a', decals: [{ k: 'art', v: 'moose', p: 'side', x: -5, y: 0, s: 2.1, r: 0, c: '#7a3f8f' }] }; Object.assign(G, { type: 'long', paint: '#26292e', truckName: 'Longhorn', company: 'Moose Lines', look: { trim: 'extra', decals: [{ k: 'art', v: 'flame', p: 'side', x: 1.4, y: 0.1, s: 1, r: 90, c: '#e8651a' }, { k: 'word', v: 'MOOSE 1', f: 'outline', p: 'side', x: 0.1, y: -0.4, s: 0.26, r: 0, c: '#e8a317' }] } }); rig.dress(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.rigHold = true; }); await p.waitForTimeout(400); await p.evaluate(() => { const t = rig.t; rig.shot([t.x + 12, 4.4, t.z + 11], [t.x + 0.4, 2.1, t.z - 1.5]); }); await p.waitForTimeout(300); await keep(p, 'design'); await p.context().close();
}
if (want('board') || want('map')) { const p = await open(820, 461); if (want('board')) await keep(p, 'board'); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { Object.assign(rig.t, { x: rig.S.TOWN.x + 3.5, z: rig.S.TOWN.z + 145, h: Math.PI, th: Math.PI, v: 0 }); document.querySelector('#map').onclick(); }); await p.waitForTimeout(1200); if (want('map')) await keep(p, 'map'); await p.context().close(); }
if (want('nearest')) { // the map with only the gas stations and their list
  const p = await open(820, 461); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { Object.assign(rig.t, { x: rig.S.TOWN.x + 3.5, z: rig.S.TOWN.z + 145, h: Math.PI, th: Math.PI, v: 0 }); rig.G.job = null; rig.setTarget(); document.querySelector('#map').onclick(); rig.lookFor('pump'); }); await p.waitForTimeout(1200); await keep(p, 'nearest'); await p.context().close();
}
if (want('directions')) { // the green sign and the small map before two quick turns
  const p = await open(820, 461); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, T = S.TOWN; rig.G.time = 1440 * 2 + 600; rig.goTo(S.spotAt(T.x + 410, T.z + 100)); Object.assign(rig.t, { x: T.x + 3.5, z: T.z + 300, h: Math.PI, th: Math.PI, v: 0 }); rig.snap = true; }); await p.addStyleTag({ content: '#toast,#acts{display:none!important}' }); await p.waitForTimeout(1500); await keep(p, 'directions'); await p.context().close();
}
if (want('parcel')) { // a package on its way to a porch
  const p = await open(640, 360); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { document.body.classList.add('bare'); rig.G.time = 1440 * 2 + 17.4 * 60; rig.G.job = null; rig.cut(); Object.assign(rig.G, { type: 'parcel', paint: '#2c7a4b', truckName: 'Van 1', look: null, round: { area: 'town', n: 3, by: 'me', got: {} } }); rig.dress(); const s = rig.houses()[1], h = s.pad.h; Object.assign(rig.t, { x: s.pad.x - Math.sin(h) * 2.5, z: s.pad.z - Math.cos(h) * 2.5, h, th: h, v: 0 }); rig.snap = true; });
  await p.waitForFunction(() => rig.errand?.age > 1.9, null, { timeout: 60000 }); await p.evaluate(() => { window.rigHold = true; }); await p.waitForTimeout(400); await p.evaluate(() => { rig.snap = true; rig.render(0); }); await p.waitForTimeout(200); await keep(p, 'parcel'); await p.context().close();
}
if (want('quiet')) { // the quiet screen on US 6 at sunset
  const p = await open(820, 461); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, T = S.TOWN, road = () => Object.assign(rig.t, { x: T.x + 1650, z: T.z - 3.5, h: -Math.PI / 2, th: -Math.PI / 2, steer: 0 }); rig.G.seen.quiet = 1; rig.G.time = 1440 * 2 + 18.55 * 60; rig.G.job = { id: 'q', from: 'home', to: 'market', kind: 'reload', cargo: 'Roof trusses', bay: 1, pay: 1240, weight: 20, health: 100, used: 0, rough: 0 }; rig.setTarget(); road(); rig.snap = true; setInterval(() => { if (rig.t.x < T.x + 1400) road(); rig.t.v = 24; }, 30); }); await p.addStyleTag({ content: '#toast{display:none!important}' }); await p.waitForFunction(() => rig.fade.on, null, { timeout: 60000 }); await p.waitForTimeout(3000); await keep(p, 'quiet'); await p.context().close();
}
if (want('moments')) { // the balloon in the evening
  const p = await open(640, 360); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { document.body.classList.add('bare'); window.rigHold = true; }); await p.waitForTimeout(400); await p.evaluate(() => { rig.tryMoment('balloon'); rig.moments.age = 8; rig.t.x += 160; rig.cam = 'chase'; rig.snap = true; rig.render(0.03); rig.render(0.03); }); await p.waitForTimeout(300); await keep(p, 'moments'); await p.context().close();
}
if (want('refuel')) { // the card that offers a truck stop, on I-80
  const p = await open(820, 461); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(async () => { const L = await import('/land.js'), G = rig.G, q = L.beside(-6900, -L.median(-6900) - 8.2); G.time = 1440 * 2 + 600; G.job = { id: 'r', from: 'home', to: 'maple', kind: 'reload', cargo: 'Roof trusses', bay: 1, pay: 7400, weight: 20, health: 100, used: 0, rough: 0 }; G.dry = Math.round(G.odo + rig.Cost.RANGE * 0.4); G.spot = null; Object.assign(rig.t, { x: q.x, z: q.z, h: q.h + Math.PI, th: q.h + Math.PI, v: 0, solo: false }); rig.setTarget(); rig.snap = true; }); await p.addStyleTag({ content: '#toast{display:none!important}' }); await p.waitForFunction(() => !document.querySelector('#refuel').hidden); await p.waitForTimeout(1500); await keep(p, 'refuel'); await p.context().close();
}
if (want('facts')) { // the load card on the road
  const p = await open(820, 461); await p.click('#loads .load >> nth=0'); await p.waitForTimeout(500); await p.evaluate(() => { const S = rig.S, T = S.TOWN; rig.G.time = 1440 * 2 + 600; rig.G.job = { id: 'f', from: 'timber', to: 'home', kind: 'reload', cargo: 'Roof trusses', bay: 1, pay: 1240, par: 200, weight: 20, health: 100, used: 0, rough: 0 }; Object.assign(rig.t, { x: T.x + 3.5, z: T.z + 300, h: Math.PI, th: Math.PI, v: 0 }); rig.setTarget(); rig.snap = true; }); await p.addStyleTag({ content: '#toast,#acts{display:none!important}' }); await p.waitForTimeout(1500); await p.evaluate(() => rig.showFacts()); await p.waitForTimeout(500); await keep(p, 'facts'); await p.context().close();
}
if (want('together')) { // two real phones on one road
  const a = await open(640, 360, true), code = await a.evaluate(() => rig.G.code); const c = await open(640, 360, true, code), at = (p, z) => p.evaluate(z => { const S = rig.S; document.querySelector('#bGo').click(); Object.assign(rig.t, { x: S.TOWN.x - 3.5, z: S.TOWN.z + z, h: 0, th: 0, v: 0 }); rig.report(true); }, z);
  await c.evaluate(() => document.querySelectorAll('#paint button')[1]?.click()); await at(a, 330); await at(c, 306); await a.evaluate(() => document.body.classList.add('bare')); await a.waitForTimeout(3000); await a.evaluate(() => { window.rigHold = true; const t = rig.t; }); await a.waitForTimeout(400); await a.evaluate(() => { const t = rig.t; rig.shot([t.x + 10, 5.5, t.z + 17], [t.x - 1, 1.5, t.z - 12]); }); await a.waitForTimeout(300); await keep(a, 'together');
}
await b.close();
