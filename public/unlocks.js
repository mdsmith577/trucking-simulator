// The weird unlocks: what there is and how it is won. Shared by the phone (solo) and the company server. weird.js draws them.
// The company owns them: weird is { id: when it was won }. Each driver turns them on or off: a list of ids.
export const KINDS = { look: 'Silly looks', odd: 'Odd physics', noise: 'Sounds and exhaust', world: 'Strange sights' };
export const UNLOCKS = [
  { id: 'eyes', kind: 'look', name: 'Googly eyes', say: 'Front and back. They wobble.' }, { id: 'wheels', kind: 'look', name: 'Giant wheels', say: 'Monster truck, same parking spot.' }, { id: 'disco', kind: 'look', name: 'Disco truck', say: 'A mirror ball and party lights.' },
  { id: 'moon', kind: 'odd', name: 'Moon gravity', say: 'Big floaty hops. Brakes are weaker.' }, { id: 'bouncy', kind: 'odd', name: 'Bouncy trailer', say: 'It wobbles, and bumps bounce you back.' }, { id: 'rocket', kind: 'odd', name: 'Rocket boost', say: 'Adds a Boost button on the road.' },
  { id: 'bubbles', kind: 'noise', name: 'Bubble exhaust', say: 'Clean air, at last.' }, { id: 'confetti', kind: 'noise', name: 'Confetti exhaust', say: 'Every mile is a parade.' }, { id: 'yodel', kind: 'noise', name: 'Yodel horn', say: 'Takes the place of your horn.' },
  { id: 'ufo', kind: 'world', name: 'UFO', say: 'Hovers by the depots and the corn elevator. It wants a cow.' }, { id: 'moose', kind: 'world', name: 'Giant moose', say: 'They wander around the depots.' }, { id: 'cows', kind: 'world', name: 'Cow rain', say: 'Cloudy, with a chance of beef.' },
];
const KNOWN = new Set(UNLOCKS.map(q => q.id));
export const fit = (list, got) => Array.isArray(list) ? [...new Set(list)].filter(id => KNOWN.has(id) && got?.[id]) : []; // only real ones the company has
export const chance = d => Math.min(0.25, 0.125 + (d.tally?.wins || 0) * 0.025); // 1 in 8 a delivery. Each daily race won helps, up to 1 in 4
// Hands out what the company is owed for weekly goals, and maybe one for the driver who just delivered. Returns what to tell the phones.
export function win(c, d = null, now = Date.now(), luck = Math.random) {
  const got = c.weird ||= {}, out = [], give = id => { const left = UNLOCKS.filter(q => !got[q.id]); if (!left.length) return false; const q = left[Math.floor(luck() * left.length)]; got[q.id] = now; out.push({ what: 'weird', ...(id ? { id } : {}), got: q.id }); return true; };
  while (c.goals?.gifts > 0 && give()) c.goals.gifts--; // with nothing left to win, it stays owed for later ones
  if (d && luck() < chance(d)) give(d.id || 'me');
  return out;
}
export const clean = got => Object.fromEntries(UNLOCKS.filter(q => got && typeof got === 'object' && got[q.id]).map(q => [q.id, Math.min(1e14, Math.max(1, Number(got[q.id]) || 1))])); // a solo game's, before the server takes them over
