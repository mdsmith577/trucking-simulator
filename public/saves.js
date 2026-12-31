// The three saved games on this phone. Each slot is one company, solo or shared.
// Keys: tamarack-haul-1-slot-N the game, tamarack-haul-1-slot-N-company the shared company as last heard,
// tamarack-haul-1-home the last game played and the settings that apply to all three.
// The version with one game used tamarack-haul-1, -company and -solo. Those are moved in once and then left alone as a backup.
const KEY = 'tamarack-haul-1', HOME = KEY + '-home', at = n => `${KEY}-slot-${n}`, crew = n => at(n) + '-company';
export const SLOTS = [1, 2, 3], SETTINGS = ['sound', 'silly', 'saver', 'assist', 'manual', 'seen', 'odd', 'world', 'rumble', 'learned', 'voice', 'cargo', 'spoken', 'light', 'dome', 'quiet', 'moments'];
const held = new Map(); // what the phone would not store. Kept until the app closes.
const get = k => { if (held.has(k)) return structuredClone(held.get(k)); try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); held.delete(k); return true; } catch { held.set(k, structuredClone(v)); return false; } };
const drop = k => { held.delete(k); try { localStorage.removeItem(k); } catch { /* storage is off */ } };
const real = g => !!g && typeof g === 'object' && !!(g.company || g.code);
const only = (g, keep) => Object.fromEntries(Object.entries(g).filter(([k, v]) => SETTINGS.includes(k) === keep && v !== undefined));

let home = get(HOME), stuck = false;
if (!home) {
  home = { v: 1, last: 0 };
  if (!real(get(at(1)))) {
    const now = get(KEY), solo = get(KEY + '-solo'), main = real(now) ? now : real(solo) ? solo : null;
    // A solo game was set aside only while a shared one was being played. Beside a solo game it is just an older copy of that same game.
    const aside = main === now && now?.code && real(solo) ? solo : null;
    let ok = true;
    if (aside) ok = put(at(2), only(aside, false)) && ok;
    if (main) {
      if (main.code) { const c = get(KEY + '-company'); if (c) ok = put(crew(1), c) && ok; }
      ok = put(at(1), only(main, false)) && ok; // last, so a move that was cut short starts over
      home.last = 1; Object.assign(home, only(main, true));
    } else if (now && typeof now === 'object') Object.assign(home, only(now, true));
    stuck = !ok; // the phone is full: try again next time, from the old saves
  } else home.last = 1;
  keep();
}
if (!home.calm) { home.calm = 1; home.silly = false; keep(); } // version 32 turned the silly sounds off once for everyone. A driver who turns them on after that keeps them
function keep() { if (stuck) held.set(HOME, structuredClone(home)); else put(HOME, home); }

export const game = n => { const g = get(at(n)); return real(g) ? g : null; };
export const company = n => get(crew(n));
export const settings = () => structuredClone(only(home, true));
export const set = more => { Object.assign(home, more); keep(); }; // settings changed while no game is open
export const free = () => SLOTS.find(n => !game(n)) || 0;
export const holding = code => SLOTS.find(n => game(n)?.code === code) || 0;
export const last = () => game(home.last) ? home.last : SLOTS.find(n => game(n)) || 0;
export function save(n, G) { put(at(n), only(G, false)); home.last = n; Object.assign(home, only(G, true)); keep(); }
export const saveCompany = (n, c) => put(crew(n), c);
export function clear(n) { drop(at(n)); drop(crew(n)); }
