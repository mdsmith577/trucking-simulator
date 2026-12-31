// What the green sign says and when a turn was missed. No graphics and no page code: main.js draws it, tests/guide.mjs drives it.
// w is a way from path() in roads.js. Distances are game meters, shown at 4 times the size like every other mile on screen.
export const SOON = 200, NEAR = 250, LATE = 22; // a second turn this close after the first gets a Then line; the bar fills over this distance; this far from the way means a missed turn
export const far = m => { const ft = m * 4 * 3.28; return ft < 975 ? `${Math.max(50, Math.round(ft / 50) * 50)} ft` : `${(m / 1609 * 4).toFixed(1)} mi`; };
export function sign(w, name) { // big: the large words, sub: the street or place under them, bend: the arrow (0 straight, left above zero, null for turning around)
  if (w.back) return { bend: null, big: 'Turn around', sub: 'when safe', fill: 0, then: null };
  const [a, b] = w.turns; if (!a) return { bend: 0, big: w.left < 60 ? 'Almost there' : far(w.left), sub: name, fill: fill(w.left), then: null };
  return { bend: round(a.bend), big: a.in < 15 ? 'Now' : far(a.in), sub: a.on, fill: fill(a.in), then: b && b.in - a.in < SOON ? { bend: round(b.bend), on: b.on } : null };
}
export const round = b => Math.abs(b) > 2.9 ? null : b; // coming back the same way: the arrow for turning around
const fill = m => Math.max(0, Math.min(1, 1 - (m - 10) / NEAR));
// The two pieces of an arrow that bends like the turn, in a 34 by 34 box: the line and the head.
export function arrow(bend) {
  if (bend === null) return ['M10 31V14a7 7 0 0 1 14 0v5', 'M16 18h16l-8 11z'];
  const x = -Math.sin(bend), y = -Math.cos(bend), ex = 17 - x * 8, ey = 17 + Math.max(0, -y) * 2, at = (a, b) => `${(ex + x * a - y * b).toFixed(1)} ${(ey + y * a + x * b).toFixed(1)}`;
  return [`M${ex.toFixed(1)} 32V${ey.toFixed(1)}L${at(10, 0)}`, `M${at(9, 8)}L${at(19, 0)}L${at(9, -8)}z`];
}
const after = (a, b) => b.length <= a.length && b.every((q, i) => { const p = a[a.length - b.length + i]; return p.e === q.e && p.d === q.d; }); // the same way, only further along
export function off(legs, x, z) { let d = Infinity; for (const { e, from, to } of legs) { const lo = Math.min(from, to) - 4, hi = Math.max(from, to) + 4; for (const p of e.pts) if (p.s >= lo && p.s <= hi) d = Math.min(d, Math.hypot(p.x - x, p.z - z)); } return d; }
// Remembers the way the driver was given. see() is true once when the truck has left it and the directions had to change.
export class Follow {
  see(id, w, t) {
    const step = this.x === undefined ? 0 : Math.hypot(t.x - this.x, t.z - this.z), jump = step > 40; this.hush = Math.max(0, (this.hush || 0) - step); this.x = t.x; this.z = t.z; // towed, or put somewhere else
    if (!w || id !== this.id || jump) { this.id = w ? id : null; this.legs = null; if (!w || jump) this.hush = 0; }
    if (!w?.steady) return false; // in a yard, on the grass or half way around a corner: nothing to judge yet
    if (!this.legs || after(this.legs, w.legs)) { this.legs = w.legs; return false; }
    if (off(this.legs, t.x, t.z) < LATE) return false;
    this.legs = w.legs; if (this.hush) return false; this.hush = 150; return true; // the way can change again right after, and once is enough
  }
}
