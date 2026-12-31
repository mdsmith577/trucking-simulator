// Fuel for a long haul: is there enough in the tank for the trip, and if not, which truck stop is best on the way there. The owner's choice (December 31, 2026): a small card offers it, and one tap sends the directions there first.
// No page code: main.js shows the card. tests/fuel.mjs checks it.
import * as S from './sim.js';
import * as Cost from './costs.js';
export const SPARE = 800, UP = 18, CLOSE = 1600; // meters that should be left at the end, seconds the card stays up, and how far before that truck stop it comes back once
// d: the driver. goal: a place. more: meters to drive after it, for a corn haul. Null when the tank is enough, or when no truck stop can be reached.
export function stopFor(t, d, goal, more = 0) {
  const room = d.dry - (d.odo || 0), left = S.route(t, goal).left + more; if (!(room < left + SPARE) || room <= 0) return null;
  const list = S.PUMPS.map(p => ({ p, to: S.route(t, p).left })).filter(q => q.to < room - SPARE).map(q => ({ ...q, on: S.roadBetween(q.p, goal) + more })); if (!list.length) return null;
  const least = Math.min(...list.map(q => q.to + q.on)), near = list.filter(q => q.to + q.on < least + 700), once = near.filter(q => q.on < Cost.tank(d) - SPARE); // on the way, and those where one full tank does the rest
  return { ...(once.length ? once : near).reduce((a, b) => b.to > a.to ? b : a), room, left }; // the furthest one along: the later you fill up, the more is left at the other end
}
// When the card shows. It comes once for a trip, and once more shortly before the last truck stop that can still be reached.
export class Offer {
  stop = null; end = 0; next = 0; told = ''; last = ''; key = '';
  // now: seconds. q: null when nothing may be offered, or { key, t, d, goal, more }
  see(now, q) {
    const key = q ? `${q.key} ${q.goal.id} ${q.d.dry}` : ''; if (this.stop) { if (!q || key !== this.key || now > this.end) this.stop = null; return this.stop; }
    if (!q || now < this.next) return null; this.next = now + 1; if (this.told === key && this.last === key) return null;
    const s = stopFor(q.t, q.d, q.goal, q.more); if (!s) return null; const late = s.to < CLOSE; if (this.told === key && !late) return null;
    this.told = key; if (late) this.last = key; this.key = key; this.end = now + UP; return this.stop = s;
  }
  close() { this.stop = null; }
}
