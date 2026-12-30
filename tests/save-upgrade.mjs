// Proves saves made by the one-game version (commit 62043bc) move into the three slots with nothing lost. Same steps as upgrade.mjs:
// run the old version with 'npx wrangler dev --port 8787 --persist-to /tmp/up' and this with 'before', then the new version with the same folder and this with 'after'.
import { chromium } from 'playwright'; import { list } from './helpers.mjs';
import fs from 'fs';
const U = 'http://localhost:8787/', F = '/tmp/save-upgrade.json', K = 'tamarack-haul-1';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const until = async (p, f, arg, ms = 20000) => { try { await p.waitForFunction(f, arg, { timeout: ms, polling: 60 }); return true; } catch { return false; } };
const phone = async (storageState, noSignal) => { const c = await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 0.4, serviceWorkers: 'block', storageState }), p = await c.newPage(); p.on('pageerror', e => ok('no page errors', false, e.message)); await p.addInitScript(() => setInterval(() => { const a = document.querySelector('#ask'); if (a && !a.hidden) document.querySelector('#askNo').click(); }, 50)); if (noSignal) await p.route('**/api/**', r => r.abort()); await p.goto(U); await p.waitForFunction('window.rig'); return p; };
const raw = p => p.evaluate(() => ({ ...localStorage }));
if (process.argv[2] === 'before') {
  const fill = async (p, co, dr, tr) => { if (co) await p.fill('#fCo', co); await p.fill('#fDr', dr); await p.fill('#fTr', tr); await p.click('#sGo'); };
  const deliver = async p => { await p.evaluate(() => { const S = rig.S, s = S.SITES.find(q => q.id === rig.G.job.to), q = S.toWorld(s, (S.PLACES?.[rig.G.job.bay] || { x: S.BAYS[rig.G.job.bay] }).x, (S.PLACES?.[rig.G.job.bay]?.back || 62) - 12.7), h = S.wrap(s.h + Math.PI); if (!rig.playing) document.querySelector('#resume').onclick(); Object.assign(rig.t, { x: q.x, z: q.z, h, th: h, v: 0, steer: 0, gear: -1 }); }); await until(p, () => !rig.G.job); };
  const load = async p => { await p.click('#loads .load:not(:disabled) >> nth=0'); await until(p, () => rig.playing && rig.G.job); };
  const move = p => p.evaluate(() => { Object.assign(rig.t, { x: rig.t.x + 1.25, v: 0 }); rig.G.odo = Math.max(rig.G.odo, 4321); });
  const solo = async (co, busy) => { const p = await phone(undefined, true); await fill(p, co, 'Mike', 'Big Red'); await load(p); await deliver(p); if (busy) { await load(p); await move(p); } return p; };
  const shared = async (co, dr) => { const p = await phone(); await until(p, () => !document.querySelector('#sJoin').hidden); await fill(p, co, dr, 'Rig'); await until(p, () => rig.link.up); return p; };
  const joinTo = async (p, code) => { await p.unroute('**/api/**'); await p.goto(U + '#' + code); await p.reload(); await until(p, () => !document.querySelector('#jWhoBox').hidden); await p.click('#jWho .load >> nth=0'); await fill(p, '', 'Mike', 'Blue Jay'); await until(p, () => rig.link.up); };
  const out = {}, keep = async (n, p) => { await p.evaluate(() => { rig.G.assist = 'pro'; rig.G.saver = true; }); const ram = await p.evaluate(() => ({ C: rig.C })); await p.evaluate(() => dispatchEvent(new Event('pagehide'))); out[n] = { state: await p.context().storageState(), ls: await raw(p), ...ram }; await p.context().close(); };
  await keep('solo with a load', await solo('Solo Co', true));
  const host = await shared('Shared Co', 'Dave'), code = await host.evaluate(() => rig.G.code); await load(host); await deliver(host); await until(host, () => !rig.G.pending);
  const c = await solo('Aside Co', true); await joinTo(c, code); await load(c); await move(c); await c.waitForTimeout(500); await keep('shared with a load, solo set aside', c);
  const d = await solo('Older Co', false); await joinTo(d, code); await until(d, () => rig.link.up); await d.evaluate(() => { document.querySelector('#team').onclick(); document.querySelector('#cLeave').click(); document.querySelector('#cLeave').click(); }); await until(d, () => window.rig && !rig.G.code && rig.G.company === 'Older Co'); await keep('solo again after leaving', d);
  await load(host); await host.route('**/api/**', r => r.abort()); await host.evaluate(() => { rig.link.stopped = true; rig.link.hang(); }); await deliver(host); await keep('shared with unsent pay', host);
  const e = await solo('Turned Co', false); await e.unroute('**/api/**'); await e.reload(); await until(e, () => window.rig); await e.waitForTimeout(800); await e.evaluate(() => { document.querySelector('#menu').onclick(); }); await e.click('#team'); await e.click('#sGo'); await until(e, () => rig.link.up); await keep('solo turned into shared', e);
  const f = await phone(); await keep('never played', f);
  for (const [n, q] of Object.entries(out)) console.log(n, '|', Object.keys(q.ls).filter(k => k.startsWith(K)).join(' '));
  fs.writeFileSync(F, JSON.stringify(out)); await b.close(); process.exit(bad ? 1 : 0);
}
const old = JSON.parse(fs.readFileSync(F)), strip = g => { const { sound, silly, saver, assist, seen, ...q } = g; return JSON.stringify(Object.entries(q).sort()); };
for (const [name, was] of Object.entries(old)) {
  const p = await phone(was.state), now = await raw(p), get = (o, k) => o[K + k] ? JSON.parse(o[K + k]) : null, cur = get(was.ls, ''), solo = get(was.ls, '-solo'), s = [1, 2, 3].map(n => get(now, '-slot-' + n));
  console.log('\n' + name);
  ok('opens on the home screen, not connected', await p.evaluate(() => !document.querySelector('#home').hidden && !rig.link.ws && !rig.slot));
  ok('old saves still there', ['', '-company', '-solo'].every(k => now[K + k] === was.ls[K + k]));
  if (name === 'never played') { ok('three empty slots', s.every(q => !q) && await p.locator('.slot.empty').count() === 3); await p.context().close(); continue; }
  ok('current game is slot 1, every value kept', strip(cur) === strip(s[0]), `${s[0].company} $${s[0].money}`);
  ok('company copy kept', (was.ls[K + '-company'] || '') === (now[K + '-slot-1-company'] || '') || !cur.code);
  ok(cur.code && solo ? 'set-aside solo game is slot 2, every value kept' : 'no extra games', cur.code && solo ? strip(solo) === strip(s[1]) : !s[1] && !s[2], s[1]?.company || '');
  await p.click('#hGo'); await until(p, () => rig.slot === 1);
  ok('settings kept', await p.evaluate(() => rig.G.assist === 'pro' && rig.G.saver));
  if (cur.job) await until(p, () => rig.playing); // the one-time questions come first
  if (cur.job) ok('load and truck where they were', await p.evaluate(c => rig.G.job.id === c.job.id && rig.playing && Math.hypot(rig.t.x - c.truck.x, rig.t.z - c.truck.z) < 1, cur));
  if (cur.code) ok('connects as the same driver', await until(p, () => rig.link.up) && await p.evaluate(c => rig.G.me === c.me && rig.G.code === c.code, cur));
  if (cur.pending) ok('unsent pay arrives', await until(p, () => !rig.G.pending) && await p.evaluate(c => rig.C.money >= c.money, cur), `$${cur.pending.total}`);
  if (cur.code && solo) { await p.evaluate(() => rig.exit()); await list(p); await p.click('.slot[data-slot="2"] .go'); ok('set-aside game plays, not connected', await until(p, () => rig.slot === 2) && await p.evaluate(g => rig.G.money === g.money && rig.G.job?.id === g.job?.id && !rig.link.ws, solo)); }
  const before = await p.evaluate(() => { rig.G.odo += 50; rig.exit(); return ['1', '2', '3'].map(n => localStorage['tamarack-haul-1-slot-' + n] || ''); }); await p.reload(); await p.waitForFunction('window.rig'); ok('not moved in a second time', JSON.stringify(before) === await p.evaluate(() => JSON.stringify(['1', '2', '3'].map(n => localStorage['tamarack-haul-1-slot-' + n] || ''))));
  await p.context().close();
}
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
