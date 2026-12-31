// Where Princeton's flat ground meets the hills: I-80 has to look like road all the way, from a real picture. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
// Flat ground writes no depth, so without the sheet under it (brink in main.js) the valley behind is painted over the road. That happened in version 45.
import { chromium } from 'playwright';
import { fresh, setup } from './helpers.mjs';
const U = process.env.GAME || 'http://localhost:8787/', SHOTS = process.env.SHOTS;
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, w = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--no-proxy-server'] });
const c = await b.newContext({ viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => ok('no page errors', false, e.message));
await p.goto(U); await fresh(p, 'nSolo'); await setup(p, 'Two Brothers', 'Mike', 'Big Red');
await p.evaluate(() => { Object.assign(rig.G, { world: Object.fromEntries(['traffic', 'weather', 'parked'].map(k => [k, false])), spoken: false, moments: false }); }); await w(500);
await p.tap('#loads .load >> nth=0'); await p.waitForFunction(() => rig.playing, 0, { timeout: 15000 });
await p.addStyleTag({ content: '#hud,#toast,#coach,#guide{visibility:hidden!important}' });
// Puts the truck on I-80 going west and looks at the dots where the road must be, left and right of the truck
for (const [name, light, spots] of [['by day', 'day', [-3010, -3150, -3260, -3310, -3345]], ['on a rainy night', 'rainy', [-3260, -3310, -3330, -3345, -3360]]]) for (const x of spots) {
  await p.evaluate(async ([x, light]) => { const L = await import('/land.js'), { on80 } = await import('/roads.js'), q = on80(x, -3), n = on80(x - 5, -3), h = Math.atan2(n[0] - q[0], n[1] - q[1]); rig.G.job = null; rig.G.light = light; rig.cam = 'chase'; Object.assign(rig.t, { x: q[0], z: q[1], h, th: h, v: 0, steer: 0, gear: 1, solo: true }); }, [x, light]);
  await w(3000); if (SHOTS) await p.screenshot({ path: `${SHOTS}/edge-${light}${x}.png` });
  const png = (await p.screenshot()).toString('base64'), out = await p.evaluate(async ([png, x, dark]) => {
    const { on80, deck, median } = await import('/roads.js'), im = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), k = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = k.getContext('2d'); g.drawImage(im, 0, 0); let n = 0; const green = [];
    for (let s = 24; s < 130; s += 3) for (const o of [4.2, 8.6, -8.6]) { const a = x - s; if (a < -3452) continue; const q = on80(a, o + Math.sign(o) * median(a)), v = rig.see([q[0], deck(q[0], q[1], 0) + 0.1, q[1]]), X = (v[0] + 1) / 2 * im.width, Y = (1 - v[1]) / 2 * im.height; if (Math.abs(v[0]) > 0.98 || Math.abs(v[1]) > 0.98 || v[2] > 1) continue; const d = g.getImageData(X, Y, 1, 1).data; n++; if (dark ? d[1] > d[2] + 6 : d[1] > d[2] + 40 && d[0] < d[1] * 1.05) green.push(`${a | 0}/${o} ${d.slice(0, 3)}`); }
    return { n, green }; }, [png, x, light === 'rainy']);
  ok(`${name}, from ${x}: no grass on I-80`, out.n > 40 && out.green.length === 0, `${out.green.length} of ${out.n} ${out.green.slice(0, 3).join(' | ')}`);
}
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
