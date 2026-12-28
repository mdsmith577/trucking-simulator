// Decals, the company's trailer and saved designs: what they are and what is allowed. Shared by phone and server, no graphics. stickers.js draws them, desk.js is the screen where they are placed, fleet.js keeps them.
// A decal: { k, v, p, x, y, s, r, c, f }. k: art (ready-made), shape, word or draw (by hand). v: which one, the words, or the id of a drawing. p: where it is. x, y: the middle, in meters to the right and up as you look at it. s: its size in meters. r: degrees clockwise. c: color. f: how words look.
// On a truck x and y count from the door name (p: side) or from the middle of the hood (p: top), so a design still fits after it moves to another kind of truck. A side decal goes on both sides. On the trailer they count from the middle of the side or of the back doors.
// Drawings belong to the company: c.art = { a1: strokes }. Never rename an id.
import { SECOND, cleanLook } from './parts.js';
import { PAINT } from './trucks.js';
export const ART = { moose: 'Moose', wings: 'Wings', skull: 'Skull', flame: 'Flame', bolt: 'Lightning', pines: 'Pines', peaks: 'Mountains', corn: 'Corn', duck: 'Duck', paw: 'Paw', fish: 'Fish', banana: 'Banana', crown: 'Crown', shoe: 'Horseshoe', race: 'Race flag', stars: 'Old Glory', wrench: 'Wrench', sun: 'Sunrise' };
export const SHAPES = { circle: 'Circle', ring: 'Ring', square: 'Square', bar: 'Bar', triangle: 'Triangle', diamond: 'Diamond', star: 'Star', heart: 'Heart', arrow: 'Arrow', moon: 'Moon' };
export const FACES = { bold: 'Bold', outline: 'Outline', shadow: 'Shadow', slant: 'Slanted' };
export const MOST = { decals: 12, art: 12, designs: 12 }, WORDS = 16, INK = 1500; // INK: how long a drawing can be
// How far a decal can go in each place, [across, down, up], and how big it can be
export const PLACES = {
  truck: { side: { name: 'Sides', box: [3, 1.7, 2.7], size: [0.15, 2.6] }, top: { name: 'Hood', box: [1.3, 1.3, 3.6], size: [0.15, 2.2] } },
  trailer: { side: { name: 'Sides', box: [6.2, 1.25, 1.25], size: [0.2, 7] }, back: { name: 'Back', box: [1.2, 1.25, 1.25], size: [0.2, 2.5] } },
};
export const PATTERNS = { band: 'Band', plain: 'Plain', twotone: 'Two-tone', stripes: 'Stripes', checks: 'Checkers', rays: 'Sunrise' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), two = v => Math.round(v * 100) / 100, num = (v, d) => Number.isFinite(v) ? v : d, own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const plain = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, max) : '';
export const isArt = id => typeof id === 'string' && /^a\d{1,6}$/.test(id);
export function cleanDecal(d, on = 'truck') {
  if (!d || typeof d !== 'object') return null; const v = d.k === 'word' ? plain(d.v, WORDS) : d.k === 'art' ? own(ART, d.v) && d.v : d.k === 'shape' ? own(SHAPES, d.v) && d.v : d.k === 'draw' ? isArt(d.v) && d.v : null; if (!v) return null;
  const places = PLACES[on], p = own(places, d.p) ? d.p : 'side', { box: [w, lo, hi], size: [a, b] } = places[p], o = { k: d.k, v, p, x: two(clamp(num(d.x, 0), -w, w)), y: two(clamp(num(d.y, 0), -lo, hi)), s: two(clamp(num(d.s, 0.8), a, b)), r: ((Math.round(num(d.r, 0)) % 360) + 360) % 360, c: SECOND.includes(d.c) ? d.c : SECOND[0] };
  if (d.k === 'word') o.f = own(FACES, d.f) ? d.f : 'bold'; return o;
}
export const cleanDecals = (v, on) => Array.isArray(v) ? v.slice(0, MOST.decals).map(d => cleanDecal(d, on)).filter(Boolean) : [];
// The company's trailer: { base, style, ink, words, bare, decals }. ink: the color of the pattern, missing for the color of the truck that pulls it. words: the color of the company name. bare: no name. null: the way trailers come.
export function cleanTrailer(v) {
  if (!v || typeof v !== 'object') return null; const o = { base: SECOND.includes(v.base) ? v.base : SECOND[0], style: own(PATTERNS, v.style) ? v.style : 'band' }; if (SECOND.includes(v.ink)) o.ink = v.ink; if (SECOND.includes(v.words)) o.words = v.words; if (v.bare) o.bare = 1; const d = cleanDecals(v.decals, 'trailer'); if (d.length) o.decals = d;
  return o.base === SECOND[0] && o.style === 'band' && Object.keys(o).length === 2 ? null : o;
}
// A drawing is one line of text. Each stroke: a letter for the color, one for the width, then two for every point on a 64 by 64 grid. Strokes are split by dots.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const WIDTHS = [2, 4.5, 9];
export const pack = strokes => strokes.map(s => ABC[s.c] + ABC[s.w] + s.p.map(([x, y]) => ABC[clamp(Math.round(x), 0, 63)] + ABC[clamp(Math.round(y), 0, 63)]).join('')).join('.');
export const isDrawing = v => typeof v === 'string' && v.length <= INK && /^[\w-]{4,}(\.[\w-]{4,})*$/.test(v) && v.split('.').every(s => s.length % 2 === 0 && ABC.indexOf(s[0]) < SECOND.length && ABC.indexOf(s[1]) < WIDTHS.length);
export const unpack = v => isDrawing(v) ? v.split('.').map(s => ({ c: ABC.indexOf(s[0]), w: ABC.indexOf(s[1]), p: s.slice(2).match(/../g).map(q => [ABC.indexOf(q[0]), ABC.indexOf(q[1])]) })) : [];
export function cleanArt(v) { const o = {}; if (v && typeof v === 'object') for (const k of Object.keys(v).slice(0, MOST.art)) if (isArt(k) && isDrawing(v[k])) o[k] = v[k]; return o; }
// A saved design: { id, name, paint, look }
export const cleanDesigns = (v, parts) => { const seen = new Set(); return Array.isArray(v) ? v.slice(0, MOST.designs).filter(d => d && /^s\d{1,6}$/.test(d.id) && !seen.has(d.id) && seen.add(d.id)).map(d => ({ id: d.id, name: plain(d.name, WORDS) || 'Design', paint: PAINT.includes(d.paint) ? d.paint : PAINT[0], look: cleanLook(d.look, parts) })) : []; };
export const nameOf = v => plain(v, WORDS);
export const label = d => d.k === 'word' ? d.v : d.k === 'art' ? ART[d.v] : d.k === 'shape' ? SHAPES[d.v] : 'Drawing';
