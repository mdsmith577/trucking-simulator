// Drives a truck from one depot to another and writes down what routes.mjs, speech.mjs and guide.mjs need to know. Not a test itself: trips.mjs drives every trip once with it, the three tests read what it saved.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const S = await import('../public/sim.js'), R = await import('../public/roads.js'), L = await import('../public/land.js'), K = await import('../public/speech.js'), G = await import('../public/guide.js');
const HERE = path.dirname(fileURLToPath(import.meta.url)), PUBLIC = path.join(HERE, '../public'), dt = 1 / 60;
export const LIMIT = 60 * 1900, STUCK = 40; // steps before a trip counts as never arriving, and steps against something before it counts as stuck

// Every trip there is, from every depot to every other one. A new depot joins by itself
export const PAIRS = S.ALL.flatMap(a => S.ALL.filter(b => b !== a).map(b => [a, b]));

// Saved under a name made from the code of the game and of this file, so what an older version did is never read by mistake
const sum = createHash('sha256'); for (const f of [...fs.readdirSync(PUBLIC).filter(f => f.endsWith('.js')).sort().map(f => path.join(PUBLIC, f)), fileURLToPath(import.meta.url)]) sum.update(path.basename(f)).update(fs.readFileSync(f));
export const FILE = path.join(os.tmpdir(), 'tamarack-trips', sum.digest('hex').slice(0, 24) + '.json');
export const save = trips => { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE + '.new', JSON.stringify(trips)); fs.renameSync(FILE + '.new', FILE); };
// The saved trips in the order of PAIRS. Stops the test when there are none for this version, or when even one is missing or there twice
export function saved() {
  if (!fs.existsSync(FILE)) throw new Error('no saved trips for this version of the game. Run first: node tests/trips.mjs');
  const list = JSON.parse(fs.readFileSync(FILE, 'utf8')), by = new Map(list.map(q => [`${q.a} > ${q.b}`, q])), lost = PAIRS.filter(([a, b]) => !by.has(`${a.id} > ${b.id}`));
  if (lost.length || list.length !== PAIRS.length) throw new Error(`${list.length} saved trips of ${PAIRS.length}, missing: ${lost.slice(0, 5).map(([a, b]) => `${a.id} > ${b.id}`).join(', ')}`);
  return PAIRS.map(([a, b]) => by.get(`${a.id} > ${b.id}`));
}

// The way points along the middle of I-80, and west of Princeton there is grass. This is the same point in the right lane
const right = (a, t) => { const o = R.from80(a.x, a.z), m = R.median(a.x); if (m < 1 || Math.abs(o) > m + 10.2 || S.nearestRoad(a.x, a.z).e.name.startsWith('IL ')) return a; const h = Math.PI / 2 - L.slant(L.spot80(a.x, a.z)), d = Math.cos(t.h - h) > 0 ? 1 : -1, k = d * (m + 8.2) - o; return { x: a.x - Math.cos(h) * k, z: a.z + Math.sin(h) * k }; };
export const length = text => 0.6 + text.length * 0.075; // about how many seconds a spoken line takes at this speed

// One trip, all the way to the yard. steps, hit, stuck, signs: for routes. said, turns: for speech. news, seen, agree, same, wrong: for guide
export function drive(a, b) {
  const t = S.newTruck(a.id), F = new G.Follow(), C = new K.Caller(() => 0.99), hit = {}, signs = [], said = [], turns = [];
  let steps = 0, stuck = 0, sign = '', busy = 0, last = null, news = 0, seen = 0, agree = 0, same = true, wrong = '';
  while (steps++ < LIMIT) {
    const r = S.route(t, b); if (r.left < 30 && Math.hypot(b.x - t.x, b.z - t.z) < 45) break;
    if (r.turn && r.turn.in < 60 && r.turn.on + r.turn.side !== sign) { sign = r.turn.on + r.turn.side; signs.push(r.turn.side[0] + ' ' + r.turn.on); }
    const w = S.inLot(t.x, t.z) ? null : S.path(t, b), missed = F.see(b.id, w, t); if (missed) news++; busy -= dt;
    // what the voice says, and which turns there really were
    const l = C.next({ id: b.id, name: b.name, w, v: t.v, missed, only: busy > 0 ? 'near' : '' }); if (l) { busy = length(l.text); said.push({ ...l, in: w.turns[0]?.in, on: w.turns[0]?.on, at: w.turns[0] && w.left - w.turns[0].in, v: t.v }); }
    if (w && !w.back) { const q = w.turns[0]; if (last && (!q || Math.abs(w.left - q.in - last.at) > 15) && last.in < 12) turns.push(last); last = q ? { on: q.on, at: w.left - q.in, in: q.in } : null; } else last = null;
    // does the sign say the same as the directions?
    if (w) { seen++; if (Math.abs(w.left - r.left) < 0.01 && w.back === r.back && (w.turns[0]?.on === r.turn?.on || !r.turn) && (!r.turn || Math.abs(w.turns[0].in - r.turn.in) < 0.01)) agree++; else wrong ||= JSON.stringify([w.turns[0], r.turn]);
      if (Math.abs(w.legs.reduce((q, l) => q + Math.abs(l.to - l.from), 0) - w.left) > 45) same = false; }
    // the driver
    const inY = S.inYard(t.x, t.z) === a && S.toLocal(a, t.x, t.z).z > 9 && !a.thru, q = inY ? S.toWorld(a, 0, 2) : right(r.aim, t), err = S.wrap(Math.atan2(q.x - t.x, q.z - t.z) - t.h), v = inY ? 4 : Math.min(20, r.turn ? 3.6 + Math.max(0, r.turn.in - 14) * 0.28 : 20) * (Math.abs(err) > 0.5 ? 0.4 : 1);
    const x = S.step(t, { steer: S.clamp(-err * (t.v > 14 ? 5 : 1.8), -1, 1), gas: t.v < v ? 1 : 0, brake: t.v > v + 1 ? 1 : 0 }, dt, true);
    if (x) { hit[x.hit || 'jack'] = (hit[x.hit || 'jack'] || 0) + 1; hit.at = [t.x - S.TOWN.x | 0, t.z - S.TOWN.z | 0]; if (++stuck > STUCK) break; }
  }
  return { a: a.id, b: b.id, steps, hit, stuck, signs, said, turns, news, seen, agree, same, wrong };
}
