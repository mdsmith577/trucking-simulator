// Proves the three saved games of the live version open in the new one with nothing lost. Same steps as upgrade.mjs:
// run the live version with 'npx wrangler dev --port 8787 --persist-to /tmp/up' and this with 'before', then the new version with the same folder and this with 'after'.
import { chromium } from 'playwright';
import fs from 'fs';
import { fresh, setup, go, list } from './helpers.mjs';
const U = 'http://localhost:8787/', F = '/tmp/slot-upgrade.json'; let bad = 0, asked = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const until = async (p, f, arg, ms = 20000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 60 }); return true; } catch { return false; } };
const before = process.argv[2] === 'before', was = before ? null : JSON.parse(fs.readFileSync(F)), c = await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.4, serviceWorkers: 'block', storageState: was?.state }), p = await c.newPage(); p.on('pageerror', e => ok('no page errors', false, e.message)); await p.goto(U); await p.waitForFunction('window.rig');
const dock = async () => { await p.evaluate(() => { const S = rig.S, s = S.SITES.find(q => q.id === rig.G.job.to), q = S.toWorld(s, (S.PLACES?.[rig.G.job.bay] || { x: S.BAYS[rig.G.job.bay] }).x, (S.PLACES?.[rig.G.job.bay]?.back || 62) - 12.7), h = S.wrap(s.h + Math.PI); Object.assign(rig.t, { x: q.x, z: q.z, h, th: h, v: 0, steer: 0, gear: -1 }); }); return until(p, () => !rig.G.job && !rig.G.pending); };
const take = async () => { await p.click('#loads .load:not(:disabled) >> nth=0'); await until(p, () => rig.playing && rig.G.job); }, move = () => p.evaluate(() => { rig.t.x += 1.25; rig.t.v = 0; rig.G.odo += 5000; rig.G.job.health = 77; if (!rig.G.code) { rig.G.hq = { got: { coffee: 5, trophies: 6, tv: 7, kitchen: 8 }, tv: 2, pot: { at: 480, left: 3 } }; rig.G.tally.corn = 4; } }), G = () => p.evaluate(() => ({ ...JSON.parse(JSON.stringify(rig.G)), spot: [rig.t.x, rig.t.z] })), leave = async () => { await p.evaluate(() => rig.exit()); await until(p, () => !document.querySelector('#home').hidden); };
if (before) {
  const out = []; await fresh(p, 'nSolo'); await setup(p, 'Solo Road', 'Mike', 'Big Red'); await p.click('#loads .load:not(:disabled) >> nth=0'); if (await until(p, () => !document.querySelector('#ask').hidden, null, 3000)) await p.click('#askNo'); await until(p, () => rig.playing && rig.G.job); await dock(); await take(); await move(); await p.waitForTimeout(300); out.push(await G()); await leave();
  await fresh(p, 'nShared'); await setup(p, 'Shared Road', 'Mike', 'Big Red'); await until(p, () => rig.link.up); await take(); await dock(); await take(); await move(); await p.waitForTimeout(300); out.push(await G()); await leave();
  await fresh(p, 'nSolo'); await setup(p, 'At The Dock', 'Mike', 'Big Red'); await take(); await dock(); out.push(await G()); await leave(); ok('three games saved', out[0].job && out[1].job && !out[2].job);
  fs.writeFileSync(F, JSON.stringify({ out, state: await c.storageState() }));
} else for (const [i, o] of was.out.entries()) {
  await list(p); await p.click(`.slot[data-slot="${i + 1}"] .go`); await until(p, n => rig.slot === n, i + 1); if (o.code) await until(p, () => rig.link.up); await p.waitForTimeout(700); if (await p.evaluate(() => !document.querySelector('#ask').hidden)) { asked++; await p.click('#askNo'); await p.waitForTimeout(300); } const g = await G();
  ok(`${o.company}: money, deliveries and miles`, g.money === o.money && g.runs === o.runs && g.perfect === o.perfect && g.odo >= o.odo, `$${g.money}, ${g.runs}`); ok('trailer still on', await p.evaluate(() => !rig.t.solo && !rig.lot().length));
  ok('truck, paint, names, fuel and repairs', ['paint', 'truckName', 'driver', 'company', 'dry', 'breaks', 'horn', 'engine'].every(k => g[k] === o[k]) && g.type === 'tamarack' && !g.ride && await p.evaluate(() => rig.mine.body.type === 'tamarack' && rig.ours().length === 1), JSON.stringify([g.paint, g.truckName, g.type, g.dry, o.dry]));
  if (o.hq) ok('everything bought for the headquarters is kept', JSON.stringify(g.hq) === JSON.stringify(o.hq) && g.tally.corn === 4 && !g.toss, JSON.stringify(g.hq));
  if (o.job) { ok('load, damage and place', g.job?.id === o.job.id && g.job.health === 77 && await p.evaluate(q => rig.playing && Math.hypot(rig.t.x - q[0], rig.t.z - q[1]) < 1, o.spot), g.job?.health); ok('old load is delivered as before', await dock() && (await G()).money > o.money && await p.evaluate(() => !rig.t.solo)); } else ok('opens on the board', await p.evaluate(() => !document.querySelector('#board').hidden));
  ok('then the new load types', await until(p, () => document.querySelectorAll('#loads .kind.drop').length === 1)); await leave();
}
if (!before) ok('asked about weather once, not in every game', asked === 1, asked);
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
