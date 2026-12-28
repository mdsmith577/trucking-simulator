// Manual shifting. No graphics. t.cog is the forward gear, 1 to 7. 0 or missing means the automatic, which this file leaves alone.
// t.gap: seconds left of the shift under way. The engine does not pull until it is over.
export const TOPS = [8, 11, 15.2, 21, 29, 40, 55]; // top speed of each gear in m/s. The road diesel shifts at the same ones when it picks its own gears
export const GAP = 0.3, SWEET = 0.62; // SWEET: from this share of a gear's top speed up, it pulls like the automatic
export const NAMES = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
export const topOf = t => t.cog && t.gear > 0 ? TOPS[t.cog - 1] : Infinity;
// The gear for a speed, for when manual is turned on while rolling.
export const fit = v => { const i = TOPS.findIndex(q => Math.abs(v) < q * 0.97); return i < 0 ? TOPS.length : i + 1; };
// How much of the pull is left: 1 in the right gear, weak in one too high, never nothing. First always pulls away.
export function bite(t, speed) {
  if (!t.cog || t.gear < 0) return 1; if (t.gap > 0) return 0; if (t.cog === 1) return 1;
  const low = 0.15 + 0.6 / t.cog; return low + (1 - low) * Math.min(1, speed / TOPS[t.cog - 1] / SWEET) ** 1.5;
}
// What the arrows say: 1 time to shift up, -1 time to shift down, 0 fine. top: how fast the truck can go at all right now.
export function hint(t, top) {
  if (!t.cog || t.gear < 0) return 0; const v = Math.abs(t.v), now = TOPS[t.cog - 1];
  if (t.cog < TOPS.length && now < top - 0.1 && v > now * 0.9) return 1;
  return t.cog > 1 && v < now * 0.5 && v < TOPS[t.cog - 2] * 0.9 ? -1 : 0;
}
// One tap. way: 1 up, -1 down. Returns 'up', 'down', 'grind' (too fast for the lower gear), 'turn' (between first and reverse) or ''.
export function tap(t, way) {
  if (t.gear < 0) return way > 0 ? 'turn' : ''; if (way < 0 && t.cog === 1) return 'turn';
  if (way > 0 && t.cog >= TOPS.length) return ''; if (way < 0 && Math.abs(t.v) > TOPS[t.cog - 2] + 0.05) return 'grind';
  t.cog += way; t.gap = GAP; return way > 0 ? 'up' : 'down';
}
