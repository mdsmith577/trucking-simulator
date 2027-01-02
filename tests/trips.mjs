// Drives every trip between two depots once, side by side on all processors, and saves what happened. routes.mjs, speech.mjs and guide.mjs then check it.
// Run: node tests/trips.mjs, always before those three (run.mjs does it by itself). Nothing is driven again while the game's code is the same. AGAIN=1 drives anyway.
import fs from 'fs'; import os from 'os'; import { Worker, isMainThread, parentPort } from 'worker_threads'; import { fileURLToPath } from 'url';
import { FILE, LIMIT, PAIRS, STUCK, drive, save, saved } from './drive.mjs';
if (!isMainThread) { parentPort.on('message', i => i < 0 ? process.exit(0) : parentPort.postMessage([i, drive(...PAIRS[i])])); parentPort.postMessage(null); }
else {
  let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); }, began = Date.now();
  if (fs.existsSync(FILE) && !process.env.AGAIN) console.log('this version of the game has been driven already');
  else { const got = Array(PAIRS.length); let next = 0, n = Math.max(1, Number(process.env.AT) || os.availableParallelism());
    await Promise.all(Array.from({ length: n }, () => new Promise((done, stop) => { const w = new Worker(fileURLToPath(import.meta.url)); w.on('error', stop); w.on('exit', done);
      w.on('message', m => { if (m) got[m[0]] = m[1]; w.postMessage(next < PAIRS.length ? next++ : -1); }); })));
    save(got.filter(Boolean)); console.log(`driven on ${n} processors in ${Math.round((Date.now() - began) / 1000)} s`); }
  const trips = saved(); ok(`all ${PAIRS.length} trips are driven and saved`, trips.length === PAIRS.length); ok('every one of them is a real drive', trips.every(q => q.steps > 60 && q.seen > 0 && q.said.length), trips.filter(q => !(q.steps > 60 && q.seen > 0 && q.said.length)).slice(0, 4).map(q => `${q.a} > ${q.b}`).join());
  const lost = trips.filter(q => q.steps >= LIMIT || q.stuck > STUCK); ok('and every one arrives', !lost.length, lost.slice(0, 6).map(q => `${q.a} > ${q.b}`).join());
  console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
}
