// The colors of the menus (tint.js), no browser. Run: node tests/tint.mjs
import { NAMES, Tint, contrast, hex, tintAt, wordsOn } from '../public/tint.js';
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const least = { ink: 9, soft: 9, deep: 9, on: 9, pick: 9 }, where = {}, low = (n, v, at) => { if (v < least[n]) { least[n] = v; where[n] = at; } }; let jump = 0, dark = 1, last = {};
for (const [name, w] of [['clear', {}], ['rain', { rain: 1 }], ['snow', { snow: 1 }], ['fog', { fog: 1 }], ['half', { rain: 0.5 }]]) for (let m = 0; m <= 1440; m += 2) {
  const q = tintAt(m, w), at = `${name} ${(m / 60).toFixed(1)}`;
  for (const s of ['a', 'b', 'c', 'glow', 'land']) { low('ink', contrast(q.ink, q[s]), at); low('soft', contrast(q.soft, q[s]), at); dark = Math.min(dark, ...q[s].map(v => v / 255)); }
  for (const s of ['a', 'b', 'c']) low('deep', contrast(q.deep, q[s]), at); low('pick', contrast([255, 255, 255], q.deep), at); low('on', contrast(wordsOn(q.warm), q.warm), at);
  if (last[name]) for (const n of NAMES) jump = Math.max(jump, ...q[n].map((v, i) => Math.abs(v - last[name][n][i]))); last[name] = q;
}
const say = n => `${least[n].toFixed(2)} at ${where[n]}`;
ok('words are easy to read at every hour and in any weather', least.ink >= 7, say('ink')); ok('small words too', least.soft >= 4.5, say('soft')); ok('links and pay too', least.deep >= 4.5, say('deep')); ok('white on what is picked', least.pick >= 4.5, say('pick')); ok('the big button', least.on >= 3, say('on'));
ok('never dark', dark > 0.7, dark.toFixed(2)); ok('no color jumps as time passes', jump < 8, jump.toFixed(1));
ok('midnight joins up', NAMES.every(n => hex(tintAt(0)[n]) === hex(tintAt(1439.9)[n]))); ok('day is blue, sunset is peach, night is lavender', tintAt(780).a[2] > tintAt(780).a[0] && tintAt(1116).a[0] > tintAt(1116).a[2] + 30 && tintAt(1320).a[2] > tintAt(1320).a[1] + 20);
{ const t = new Tint(), one = t.step(0.016, 780, {}); ok('the first colors come at once', one.a === hex(tintAt(780).a)); ok('nothing to do while nothing changes', t.step(0.016, 780, {}) === null); const two = t.step(0.05, 1320, {}); ok('another light eases in', two.a !== one.a && two.a !== hex(tintAt(1320).a)); let n = 0; while (t.step(0.05, 1320, {}) && n++ < 100); ok('and settles in about a second', n > 4 && n < 30 && hex(t.now.a) === hex(tintAt(1320).a), n); ok('opening a menu takes the right colors at once', t.step(0.016, 780, {}, true).a === one.a); }
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
