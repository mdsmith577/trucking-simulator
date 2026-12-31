// Spoken directions: what is said and when (Caller, no page code, tests/speech.mjs drives it), and the phone's own voice (Speaker).
// w is a way from path() in roads.js, in game meters. Miles are shown and spoken at 4 times the size, like on the sign.
import { SOON } from './guide.js';
export const RATE = 0.8, PITCH = 1, LANG = 'en-US'; // picked by the owner on his iPhone, with the phone's default voice
export const ODDS = 0.25; // how often a trucker line follows. Never on the call right before a turn
export const ASK = { id: 'spoken', name: 'Spoken directions', ask: 'Want spoken directions?', on: 'A voice calls out your turns, with some trucker talk mixed in. Music from another app gets quieter while it talks.', off: 'You get the green sign and the map, like before.', no: 'No, just the sign' };
export const HELLO = 'Directions are on. Keep the shiny side up, driver.';
const SAY = { Ave: 'Avenue', St: 'Street', Dr: 'Drive', Ln: 'Lane', Rd: 'Road', Blvd: 'Boulevard', Pl: 'Place', E: 'East', S: 'South', US: 'U S', IL: 'Illinois' };
export const words = name => name.replace(/^I-(\d)/, 'I $1').replace(/\b(Ave|St|Dr|Ln|Rd|Blvd|Pl|E|S|US|IL)\b/g, q => SAY[q]);
export function far(m) { // the same distance the sign shows, the way people say it
  const ft = m * 4 * 3.28, mi = m * 4 / 1609; if (ft < 975) return `${Math.max(1, Math.round(ft / 100)) * 100} feet`;
  if (mi < 0.38) return 'a quarter mile'; if (mi < 0.63) return 'half a mile'; if (mi < 0.88) return 'three quarters of a mile'; if (mi < 1.25) return 'one mile';
  const h = Math.round(mi * 2) / 2, n = Math.floor(h); return h === 1.5 ? 'a mile and a half' : `${n}${h > n ? ' and a half' : ''} miles`;
}
const way = b => (b > 0 ? 'left' : 'right'), turn = q => /^Exit/.test(q.on) ? `take ${q.on}` : q.on === 'Rest Area' ? 'take the exit for the rest area' : q.on === 'I-80' && Math.abs(q.bend) < 2.9 ? 'merge onto I 80' : /^I-80 /.test(q.on) ? `take the ramp on the ${way(q.bend)} to ${words(q.on)}` : Math.abs(q.bend) > 2.9 ? 'turn around when it is safe' : `${Math.abs(q.bend) < 0.8 ? 'bear ' + way(q.bend) : Math.abs(q.bend) > 2.2 ? 'take a sharp ' + way(q.bend) : 'turn ' + way(q.bend)} on ${words(q.on)}`;
const big = s => s[0].toUpperCase() + s.slice(1), AROUND = 'Turn around when it is safe.';
export const QUIPS = {
  early: ['Plenty of time to finish that sandwich.', 'Go ahead and tell the trailer. It likes to be included.', 'No rush. Well, a little rush.', 'Get your blinker finger ready, good buddy.', 'The moose on the dash already knew that.', 'Sit up straight. People are watching.'],
  start: ['Breaker breaker, we are rolling.', 'Ten four, good buddy. Hammer down, politely.', 'Wheels turning, coffee burning.', 'Let us go make some honest money.', 'Mirrors, seat belt, snacks. In that order.'],
  new: ['Whoa there, big rig. That was your turn.', 'We will call that the scenic route.', 'Happens to the best of us. And to you.', 'I will not tell dispatch.', 'The moose is shaking his head.'],
  arrive: ['Set the brake and look important.', 'Somebody put the coffee on.', 'Not a scratch. That I know of.', 'That is how the pros do it.', 'You may now brag on the CB.'],
};
export const near = v => Math.max(25, Math.min(100, Math.abs(v) * 4 + 10)), early = v => Math.max(120, Math.min(420, Math.abs(v) * 14 + 40)); // meters before a turn, by speed: about 4 seconds, and about 14

// Remembers what was already said. next() hands out one line, or null, and counts it as said. undo() takes that back when it was cut off.
export class Caller {
  constructor(random = Math.random) { this.random = random; this.used = {}; this.reset(); }
  reset() { this.s = { id: null, at: null, on: '', stage: 0, around: false, called: [] }; this.was = null; } // at: how far before the end the turn is, which stays the same on the way there. stage: 1 called early, 2 called right before it. called: the last few turns that were, because the nearest road can jump back and forth at a ramp
  undo() { if (this.was) this.s = this.was; this.was = null; }
  quip(kind) { if (this.random() >= ODDS) return ''; const all = QUIPS[kind]; let left = all.filter(q => !this.used[kind]?.includes(q)); if (!left.length) { this.used[kind] = [this.used[kind].at(-1)]; left = all.filter(q => q !== this.used[kind][0]); } const q = left[Math.floor(this.random() * left.length)]; (this.used[kind] ||= []).push(q); return ' ' + q; }
  say(kind, text, change = {}) { this.was = { ...this.s }; Object.assign(this.s, change); return { kind, text }; }
  arrive(name) { const line = this.say('arrive', `You have arrived at ${words(name)}.`); line.text += this.quip('arrive'); return line; }
  // id, name: where to. w: the way, null in a yard. v: meters a second. missed: the driver just missed a turn. only: 'near' while something else is being said
  next({ id, name, w, v, missed = false, only = '' }) {
    const s = this.s; if (!w || !id) return null; const [a, b] = w.turns, lead = near(v), at = a ? w.left - a.in : null;
    if (a && (s.at === null || Math.abs(at - s.at) > 15 || a.on !== s.on)) { const soon = s.then && s.then.on === a.on && Math.abs(s.then.at - at) < 15; Object.assign(s, { at, on: a.on, stage: s.called.some(q => q.on === a.on && Math.abs(q.at - at) < 15) ? 2 : soon ? 1 : 0, then: null }); } // a turn not heard about yet, unless it was the Then of the last one
    if (!a) Object.assign(s, { at: null, on: '', stage: 0, then: null }); if (!w.back) s.around = false;
    const then = b && b.in - a.in < SOON ? { on: b.on, at: w.left - b.in } : null, close = a && a.in < lead, tail = !then ? '' : `, then ${b.on === a.on && !/^(Exit|I-80|Rest)/.test(b.on) ? `turn ${way(b.bend)} to stay on ${words(b.on)}` : turn(b)}`, call = w.back ? AROUND : a ? close ? `${big(turn(a))}${tail}.` : `In ${far(a.in)}, ${turn(a)}.` : '', heard = w.back ? { around: true } : a ? { stage: close ? 2 : 1, then: close ? then : null, ...(close ? { called: [...s.called, { on: a.on, at }].slice(-4) } : {}) } : {};
    if (!only && (missed || s.id !== id)) { heard.called = heard.stage === 2 ? heard.called.slice(-1) : []; } // a new way there: turns may come around again
    if (!only && missed) { const l = this.say('new', `New route.${call ? ' ' + call : ''}`, { id, ...heard }); if (!close) l.text += this.quip('new'); return l; }
    if (!only && s.id !== id) { if (Math.abs(v) < 1) return null; const l = this.say('start', `Headed for ${words(name)}.${call ? ' ' + call : ''}`, { id, ...heard }); if (!close) l.text += this.quip('start'); return l; }
    if (s.id !== id) return null;
    if (w.back) return only || s.around || !w.steady || Math.abs(v) < 1 ? null : this.say('around', AROUND, { around: true });
    if (!a) return null;
    if (close) return s.stage < 2 ? this.say('near', call, heard) : null;
    if (only || s.stage || a.in > early(v) || a.in < lead + Math.abs(v) * 5 + 15) return null; // too close to the last call: wait for that one
    const l = this.say('early', call, heard); if ((a.in - lead) / Math.max(3, Math.abs(v)) > 8) l.text += this.quip('early'); return l;
  }
}

/* ---------- the phone's own voice ---------- */
export const can = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
export class Speaker {
  // low(true) turns the engine down while it talks. An iPhone only lets a page talk once it did so in a tap, which is what prime() is for.
  constructor(low) { this.low = low; this.now = null; this.primed = false; this.last = ''; }
  get busy() { return !!this.now; }
  make(text) { const u = new SpeechSynthesisUtterance(text); u.lang = LANG; u.rate = RATE; u.pitch = PITCH; return u; }
  prime() { if (this.primed || !can()) return; this.primed = true; try { const u = this.first = this.make(' '); u.volume = 0; speechSynthesis.speak(u); } catch { /* no voice on this phone */ } }
  say(text) {
    if (!can()) return; this.hush(true); this.primed = true; this.last = text; const u = this.now = this.make(text), end = () => { if (this.now !== u) return; this.now = null; clearTimeout(this.timer); this.low(false); }; // now also keeps the browser from forgetting it half way
    u.onstart = () => { if (this.now === u) this.low(true); }; u.onend = u.onerror = end; this.timer = setTimeout(() => { if (this.now === u) this.hush(); }, 4000 + text.length * 130); // some phones never say that it ended
    try { speechSynthesis.speak(u); } catch { end(); }
  }
  hush(always = false) { const was = this.now; this.now = null; clearTimeout(this.timer); if (was) this.low(false); if ((was || always) && can() && (was || speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }
}
