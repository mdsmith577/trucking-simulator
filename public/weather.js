// The weather: what it is at any minute, and what it does to driving. No graphics. Shared by the phone and the company server.
// It all follows from one number, the seed, and the game clock, so every phone in a company has the same weather and nothing needs sending.
// The server picks the seed (c.wx). A solo game keeps its own (G.wx). Changing anything here changes the weather of every game under way.
import { DAY, hourOf } from './clock.js';

export const newSeed = () => 1 + Math.floor(Math.random() * 2e9);
export const CLEAR = Object.freeze({ kind: 'clear', rain: 0, snow: 0, fog: 0 });
const FADE = 60, clamp = v => Math.max(0, Math.min(1, v)); // FADE: game minutes for one kind to give way to the next. That is a real minute.
const dice = (seed, n) => { let h = Math.imul((seed ^ Math.imul(n + 1, 0x9e3779b1)) | 0, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

// Spells of 1 to 3 whole days, from midnight to midnight: clear, then rain or snow, then clear again. So about half of all days are clear.
let known = { seed: 0, list: [] };
function spellAt(seed, day) {
  if (known.seed !== seed) known = { seed, list: [] }; const l = known.list;
  while (!l.length || l.at(-1).to <= day) { const i = l.length, from = i ? l.at(-1).to : 0; l.push({ i, kind: i % 2 ? dice(seed, i * 3) < 0.55 ? 'rain' : 'snow' : 'clear', from, to: from + 1 + Math.floor(dice(seed, i * 3 + 1) * 3) }); }
  let a = 0, b = l.length - 1; while (a < b) { const m = (a + b) >> 1; if (l[m].to > day) b = m; else a = m + 1; } return l[a];
}
// One day: its kind, and whether it starts in fog. Only clear days do.
export function dayOf(seed, day) { const d = Math.max(0, day), s = spellAt(seed, d); return { kind: s.kind, fog: s.kind === 'clear' && dice(seed ^ 0x5bd1e995, d) < 0.35 }; }
// Fog comes in between 3 and 5 in the morning, is thickest until 7 and burns off slowly until noon.
const fogAt = h => Math.min(clamp((h - 3) / 2), clamp((12 - h) / 5));
// How much of each there is at a minute, 0 to 1.
export function weatherAt(seed, m) {
  if (!seed || !(m >= 0)) return CLEAR;
  const day = Math.floor(m / DAY), s = spellAt(seed, day), was = s.i ? known.list[s.i - 1].kind : s.kind, k = s.i ? clamp((m - s.from * DAY) / FADE) : 1, w = { kind: s.kind, rain: 0, snow: 0, fog: 0 };
  if (s.kind !== 'clear') w[s.kind] = k; if (was !== s.kind && was !== 'clear') w[was] = 1 - k; if (dayOf(seed, day).fog) w.fog = fogAt(hourOf(m)); if (w.fog > 0.1) w.kind = 'fog'; return w;
}
export const isBad = w => w.rain > 0.5 || w.snow > 0.5 || w.fog > 0.3; // counts for the bonus
export const gloomy = w => w.rain > 0.3 || w.snow > 0.3 || w.fog > 0.25; // headlights come on
// What is left of the brakes, and of the grip that turns the truck at speed. Fog only hides the road.
export const brakes = w => 1 - 0.21 * w.rain - 0.39 * w.snow, bite = w => 1 - 0.12 * w.rain - 0.25 * w.snow;
export const slower = w => 1 - 0.12 * w.rain - 0.3 * w.snow - 0.35 * w.fog; // how fast traffic goes
export const NAMES = { clear: 'Clear', rain: 'Rain', snow: 'Snow', fog: 'Fog' };
// For the pause screen.
export function forecast(seed, m) {
  const say = q => q.fog ? 'fog in the morning, then clear' : q.kind, now = weatherAt(seed, m), next = dayOf(seed, Math.floor(m / DAY) + 1);
  return `${NAMES[now.kind]} now. Tomorrow: ${say(next)}.`;
}
