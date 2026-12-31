// The quiet screen: on a calm stretch of country road the extra buttons fade away. No page code: main.js says what is going on and draws it, touch.js brings the buttons back, tests/fade.mjs checks it.
import { TOWN, nearestRoad, inLot } from './sim.js';
import { LIGHTS, inTown } from './traffic.js';
import { townAt } from './towns.js';
export const CALM = 6, FAST = 9, SLOW = 6; // seconds of steady driving before it goes quiet. It starts above FAST and ends below SLOW, in meters a second (20 and 13 mph)
const OPEN = ['loop', 'highway', 'main', 'interstate', 'lane'], NEAR_LIGHT = 140; // kinds of road that can be quiet, outside town and this far from a stoplight
export function country(x, z) {
  if (inTown(x, z) || townAt(x, z) || inLot(x, z) || LIGHTS.some(l => Math.hypot(l.x - x, l.z - z) < NEAR_LIGHT)) return false;
  const n = nearestRoad(x, z); return OPEN.includes(n.e.kind) && !n.e.ridge && n.over < 0;
}
// How far ahead the next thing to do is, in game meters: a turn, or the end of the way. w is a way from path() in roads.js.
export const ahead = w => !w || w.back ? 0 : w.turns[0]?.in ?? w.left;
export const signAt = v => Math.max(260, v * 14), backAt = v => Math.max(120, v * 6); // the sign comes back this far before a turn, and everything else this far
export class Fade {
  on = false; sign = true; calm = 0; hard = 0; // on: the extras are gone. sign: the green sign shows
  wake() { this.on = false; this.sign = true; this.calm = 0; }
  // q: use (the driver's switch), country, v, gear, brake (held), busy (anything that needs the buttons), next (from ahead), news (the sign has something to say), lesson (true: quiet now, false: never in a lesson)
  step(dt, q) {
    this.hard = q.brake ? this.hard + dt : 0;
    const ok = q.lesson ?? (q.use && q.country && q.gear > 0 && q.v > (this.on ? SLOW : FAST) && this.hard < 0.6 && !q.busy && q.next > backAt(q.v) * (this.on ? 1 : 1.3));
    if (!ok) return this.wake();
    this.calm += dt; if (this.calm >= (q.lesson ? 0.8 : CALM)) this.on = true;
    this.sign = !this.on || !!q.news || q.next < signAt(q.v) * (this.sign ? 1.2 : 1);
  }
}
