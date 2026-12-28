// Cornhole: how a bag flies and slides, the score, the turns, the moose and what happens when someone leaves. No graphics. Shared by the phone (solo) and the company server.
// The game: c.toss on the server, G.toss in a solo game. Missing means nobody is playing.
// { open: true, size: 1 or 2, sides } while drivers are still joining. Then { sides, score, round, first, thrown, bags, k, last, since, level, swap, over }.
// sides: [red ids, blue ids], 'moose' for the moose. first: the side that began the round. thrown: bags so far this round. k: goes up with every throw. since: when this turn began. away: { id: when that driver left }.
// swap: the moose took over for someone, so no win is counted. last: the newest throw, so every phone can show it. over: { side } or { side: null } when it was ended early.
// Only + - * / and square roots are used once a bag is in the air, so every phone and the server work out exactly the same throw.
export const TO = 21, BAGS = 4, HOLD = 60000, REACH = 6; // HOLD: how long a place is kept, in ms. REACH: meters from the throwing line to the front of the board
export const WIDE = 0.8, LONG = 1.5, HOLE = { y: 1.16, r: 0.115 }, BAG = 0.088; // the board, seen from the front edge: x to the right, y toward the back. BAG: half a bag
export const LEVELS = [ // side and far: how far the moose misses by, in meters. lazy: how often he forgets what he is doing
  { id: 'easy', name: 'Easy', side: 0.2, far: 0.42, lazy: 0.14 }, { id: 'medium', name: 'Medium', side: 0.116, far: 0.27, lazy: 0.05 }, { id: 'hard', name: 'Hard', side: 0.102, far: 0.235, lazy: 0.03 },
];
const r3 = v => Math.round(v * 1000) / 1000 || 0, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ENOUGH = 1400, SPOT = HOLE.y - 0.3; // ENOUGH: a swipe of this many points a second is just right

/* ---------- one throw ---------- */
// Where a swipe lands. lean: how far it leaned to the right for every point it went up. fast: points a second. Twice as fast is about 0.8 m farther, so small differences are forgiven.
export const aimed = (lean, fast) => { const y = clamp(SPOT + 1.15 * Math.log(clamp(fast, 60, 9000) / ENOUGH), -4.2, 3.2); return { x: r3(clamp(clamp(lean, -1.3, 1.3) * 0.37 * (REACH + y) / (REACH + HOLE.y) * REACH, -4, 4)), y: r3(y) }; };
export const power = fast => clamp(0.5 + Math.log(clamp(fast, 60, 9000) / ENOUGH) / 2.4, 0, 1); // for the gauge: 0.5 is just right
export const LIMITS = [power(ENOUGH * 0.55), power(ENOUGH * 1.3)]; // the green part of it
const bell = rnd => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return (s - 3) * 1.414; };
export function mooseAim(level, rnd = Math.random) { const q = LEVELS.find(l => l.id === level) || LEVELS[1], wild = rnd() < q.lazy ? 3 : 1; return { x: r3(clamp(bell(rnd) * q.side * wild, -2, 2)), y: r3(clamp(SPOT + bell(rnd) * q.far * wild, -3, 3)) }; }

const over = (x, y) => Math.abs(x) <= WIDE / 2 && y >= 0 && y <= LONG;
// A bag is { s: side, x, y, w }. w is what it is worth where it lies: 0 on the ground, 1 on the board, 3 in the hole.
// Lands one at spot and lets everything slide until it lies still. Returns the bags after it. film: gets the bags 60 times a second, for showing it.
export function land(bags, side, spot, film) {
  const all = bags.map(b => ({ ...b, u: 0, v: 0 })), on = over(spot.x, spot.y), me = { s: side, x: spot.x, y: spot.y, w: on ? 1 : 0, u: spot.x / (REACH + 1) * (on ? 1.5 : 0.9), v: on ? 1.5 : 0.9 }, dt = 1 / 120; all.push(me);
  for (let n = 0; n < 720; n++) {
    let busy = false;
    for (const b of all) {
      if (b.w === 3) continue; const v = Math.sqrt(b.u * b.u + b.v * b.v), wasOn = b.w === 1;
      if (v > 0) { const left = Math.max(0, v - (wasOn ? 2.6 : 5) * dt), k = left / v; b.u *= k; b.v *= k; const y0 = b.y; b.x += b.u * dt; b.y += b.v * dt; if (left > 0) busy = true; if (!wasOn && over(b.x, b.y)) { if (y0 <= 0) b.y = Math.min(y0, -0.01); else b.x = (b.x < 0 ? -1 : 1) * (WIDE / 2 + 0.01); b.u = b.v = 0; } } // a bag on the ground stops at the board
      if (wasOn && !over(b.x, b.y)) { b.w = 0; b.u *= 0.5; b.v *= 0.5; }
      if (b.w === 1) { const x = b.x, y = b.y - HOLE.y; if (x * x + y * y < HOLE.r * HOLE.r * 0.9) { b.w = 3; b.x = 0; b.y = HOLE.y; b.u = b.v = 0; } }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { // bags push each other
      const a = all[i], b = all[j]; if (a.w !== b.w || a.w === 3) continue; let x = b.x - a.x, y = b.y - a.y, d = Math.sqrt(x * x + y * y); if (d >= BAG * 2) continue; if (d < 1e-6) { x = 0; y = 1; d = 1; } x /= d; y /= d;
      const deep = BAG * 2 - (d === 1 ? 0 : d), hit = (a.u - b.u) * x + (a.v - b.v) * y; if (hit > 0) { const q = hit * 0.58; a.u -= q * x; a.v -= q * y; b.u += q * x; b.v += q * y; }
      if (deep > 0.001) { const p = Math.min(deep, 0.012) / 2; a.x -= x * p; a.y -= y * p; b.x += x * p; b.y += y * p; busy = true; }
    }
    if (film && n % 2 === 0) film(all.map(b => ({ s: b.s, x: b.x, y: b.y, w: b.w }))); if (!busy) break;
  }
  const out = all.map(b => ({ s: b.s, x: r3(b.x), y: r3(b.y), w: b.w })); film?.(out); return out;
}
export const points = bags => bags.reduce((a, b) => { a[b.s] += b.w; return a; }, [0, 0]);

/* ---------- the game ---------- */
export const sideOf = (g, id) => g?.sides ? g.sides.findIndex(s => s.includes(id)) : -1;
export const people = g => g.sides.flat().filter(id => id !== 'moose');
export const playing = g => !!g?.sides && !g.open && !g.over;
export function turn(g) { if (!playing(g)) return null; const side = (g.first + g.thrown) % 2, team = g.sides[side]; return { side, id: team[Math.floor(g.thrown / 2) % team.length] }; } // teammates take every other bag
export function begin(sides, now, more = {}, first = Math.random() < 0.5 ? 0 : 1) { return { sides, score: [0, 0], round: 1, first, thrown: 0, bags: [], k: 0, last: null, since: now, away: {}, ...more }; }
// Throws the next bag. Changes g and returns true, or false when nobody can throw.
export function toss(g, spot, now) {
  const t = turn(g); if (!t) return false; const was = g.bags, after = land(was, t.side, spot), last = { by: t.id, side: t.side, x: spot.x, y: spot.y, was, bags: after, round: g.round }; g.k++; g.thrown++; g.bags = after; g.last = last; g.since = now;
  if (g.thrown >= BAGS * 2) { const p = points(after), gain = Math.abs(p[0] - p[1]), side = p[0] > p[1] ? 0 : 1; last.end = { p, gain, side: gain ? side : null }; if (gain) { g.score[side] += gain; g.first = side; } last.score = [...g.score]; g.thrown = 0; g.bags = []; if (gain && g.score[side] >= TO) g.over = { side }; else g.round++; }
  return true;
}
// Who gets a win counted, and of which kind: 'toss' against teammates, 'moose' against the moose. Nobody when it was ended early or the moose stood in.
export function winners(g) { if (!g?.over || g.over.side === null || g.swap) return null; const team = g.sides[g.over.side].filter(id => id !== 'moose'); return team.length ? { ids: team, kind: g.sides[1 - g.over.side].includes('moose') ? 'moose' : 'toss' } : null; }
// The driver everyone has waited a minute for: gone, or here but not throwing. here: who is on the patio.
export function missing(g, here, now) { if (!playing(g)) return null; const t = turn(g).id, gone = people(g).find(id => !here.includes(id) && now - (g.away?.[id] ?? g.since) >= HOLD); return gone || (t !== 'moose' && now - Math.max(g.since, g.back?.[t] || 0) >= HOLD ? t : null); }

/* ---------- everything a driver can ask for. The server uses all of it, a solo game only the moose ---------- */
// c: { toss, drivers }. id: who asks. q: { do, ... }. here: who is on the patio. Changes c.toss and returns true, or false when it cannot be done.
export function ask(c, id, q, here, now) {
  const g = c.toss, mine = g && people(g).includes(id), idle = !g || g.over || (g.open ? !people(g).some(p => here.includes(p)) : !people(g).some(p => here.includes(p) || now - (g.away?.[p] ?? now) < HOLD)); if (!here.includes(id)) return false;
  if (q.do === 'moose') { if (!LEVELS.some(l => l.id === q.level) || !(idle || (g.open && people(g).every(p => p === id)))) return false; c.toss = begin([[id], ['moose']], now, { level: q.level, k: g?.k || 0 }); return true; }
  if (q.do === 'open') { if (![1, 2].includes(q.size) || !(idle || (g.open && people(g).every(p => p === id)))) return false; c.toss = { open: true, size: q.size, sides: [[id], []], k: g?.k || 0 }; return true; }
  if (q.do === 'join') { if (!g?.open || ![0, 1].includes(q.side)) return false; const to = g.sides[q.side]; if (to.length >= g.size || to.includes(id)) return false; g.sides = g.sides.map(s => s.filter(p => p !== id)); g.sides[q.side].push(id); if (g.sides.every(s => s.length === g.size)) c.toss = begin(g.sides, now, { k: g.k }); return true; }
  if (q.do === 'throw') { const t = turn(g || {}); if (!t || t.id !== id || q.k !== g.k || ![q.lean, q.fast].every(Number.isFinite)) return false; return toss(g, aimed(q.lean, q.fast), now); } // k: so a throw sent twice counts once
  if (q.do === 'sub') { const who = mine && missing(g, here, now); if (!who || who === id) return false; g.sides = g.sides.map(s => s.map(p => p === who ? 'moose' : p)); g.swap = true; g.level ||= 'medium'; g.since = now; return true; }
  if (q.do === 'end') { if (g?.open && mine) { leave(c, id); return true; } const who = mine && playing(g) && missing(g, here, now); if (!mine || !playing(g) || !(people(g).length === 1 || (who && who !== id))) return false; g.over = { side: null }; return true; }
  return false;
}
function leave(c, id) { const g = c.toss; g.sides = g.sides.map(s => s.filter(p => p !== id)); if (!people(g).length) delete c.toss; }
// Notes who came and who left. Returns true when something changed.
export function attend(c, here, now) {
  const g = c.toss; if (!g || g.over) return false; let did = false;
  if (g.open) { for (const id of people(g)) if (!here.includes(id)) { leave(c, id); did = true; } return did; }
  g.away ||= {}; g.back ||= {}; for (const id of people(g)) if (here.includes(id)) { if (g.away[id]) { delete g.away[id]; g.back[id] = now; did = true; } } else if (!g.away[id]) { g.away[id] = now; did = true; } return did;
}
// A driver who quit the company for good.
export function quitToss(c, id) { const g = c.toss; if (!g || !people(g).includes(id)) return; if (g.open) return leave(c, id); if (g.over) { delete c.toss; return; } if (people(g).length === 1) delete c.toss; else { g.sides = g.sides.map(s => s.map(p => p === id ? 'moose' : p)); g.swap = true; g.level ||= 'medium'; } }
