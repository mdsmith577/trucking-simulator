// The Design tab in the garage: putting decals on a truck, the company's trailer, and saved designs. What is allowed is in decals.js, how it looks in stickers.js, and fleet.js keeps it.
// While something is being changed it lives here as a draft, and is sent half a second after the last change, or right away when the player moves on.
import { ART, FACES, INK, MOST, PATTERNS, PLACES, SHAPES, WIDTHS, WORDS, cleanDecal, label, nameOf, pack } from './decals.js';
import { SECOND, SECONDS, lookKey } from './parts.js';
import { scribble, thumb } from './stickers.js';
import { mind } from './touch.js';
const $ = id => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const FIRST_TINT = { moose: '#e8a317', skull: '#f6f3ea', pines: '#2c7a4b', corn: '#2c7a4b', peaks: '#1f5fa8', duck: '#e8a317', crown: '#e8a317', bolt: '#e8a317', sun: '#e8651a', flame: '#e8651a', fish: '#1f9c9a', shoe: '#b4bec3', wrench: '#b4bec3', race: '#26292e' };
export const AREAS = [['truck', 'This truck'], ['trailer', 'Trailer'], ['saved', 'Saved designs']];

export class Desk {
  // game: { look(), paint(), house(), designs(), online(), send(q), bay(), blip(f), redraw() }. send returns false when it could not be done
  constructor(game) {
    this.game = game; this.at = 'truck'; this.sel = -1; this.mode = ''; this.said = ''; this.which = 'base'; this.fingers = new Map(); this.moving = false; this.waiting = null; this.open = false; this.sure = false; this.build();
  }
  get on() { return this.at === 'trailer' ? 'trailer' : 'truck'; }
  get list() { return this.at === 'trailer' ? this.trailer.decals ||= [] : this.decals; }
  get one() { return this.at !== 'saved' && this.sel >= 0 ? this.list[this.sel] : null; }
  sync() { this.decals = structuredClone(this.game.look()?.decals || []); this.bare = !!this.game.look()?.bare; this.trailer = structuredClone(this.game.house().trailer) || { base: SECOND[0], style: 'band' }; }
  start() { this.open = true; this.sync(); this.pick(-1); this.sure = false; this.said = ''; }
  stop() { if (!this.open) return; this.flush(); this.open = false; this.sel = -1; this.fingers.clear(); this.moving = false; this.close(); this.waiting = null; const b = this.game.bay(); b.face(null); b.show3('truck'); }
  go(at) { this.flush(); this.at = at; this.sure = false; this.said = ''; this.sync(); this.pick(-1); }
  pick(i) { this.flush(); this.sel = i; this.sure = false; this.said = ''; this.aim(); }
  aim() { const b = this.game.bay(); b.show3(this.at === 'trailer' ? 'trailer' : 'truck'); b.face(this.one ? this.one.p : null); }
  // The look on the turntable
  look() { return { ...this.game.look(), decals: this.decals.length ? this.decals : undefined, bare: this.bare ? 1 : undefined }; }
  plain() { const t = this.trailer; return t.base === SECOND[0] && t.style === 'band' && !t.ink && !t.words && !t.bare && !t.decals?.length ? null : t; }
  key() { return JSON.stringify([this.at, this.sel, this.which, this.said, this.sure, !!this.waiting, this.decals, this.bare, this.trailer, this.game.designs().map(d => [d.id, d.name]), Object.keys(this.game.house().art), this.game.online()]); }
  change() { this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 500); this.game.redraw(); }
  flush() {
    clearTimeout(this.timer); if (!this.dirty) return; this.dirty = false; const ok = this.at === 'trailer' ? this.game.send({ do: 'trailer', look: this.plain() }) : this.game.send({ do: 'decals', list: this.decals, bare: this.bare ? 1 : 0 });
    if (!ok) { this.said = 'No signal, so this was not kept. Try again when it is back.'; this.sync(); this.sel = -1; this.aim(); }
  }
  heard() { // something new from the company
    if (!this.open) return; const q = this.waiting; if (q) { const id = q.find(); if (id) { clearTimeout(q.timer); this.waiting = null; q.then(id); } } if (!this.dirty && !this.moving) { const was = this.sel; this.sync(); if (was >= this.list?.length) { this.sel = -1; this.aim(); } } this.game.redraw();
  }
  wait(find, then) { const id = find(); if (id) return then(id); clearTimeout(this.waiting?.timer); this.waiting = { find, then, timer: setTimeout(() => { this.waiting = null; this.said = 'No answer. Try again.'; this.game.redraw(); }, 6000) }; }

  /* ---------- what the card says ---------- */
  card() {
    const on = this.game.online(), d = this.one, n = this.at === 'saved' ? this.game.designs().length : this.list.length, off = !on || !!this.waiting, no = on ? '' : 'Waiting for signal to change anything.';
    if (this.at === 'saved') {
      const s = this.game.designs()[this.sel]; if (!s) return { name: 'Saved designs', kind: `${n} of ${MOST.designs}`, say: this.said || no || 'Keep the paint, parts and decals of this truck, then put them on any other.', acts: [['Save this look', () => this.ask('name'), 'go', off || n >= MOST.designs]] };
      const same = s.paint === this.game.paint() && lookKey(s.look) === lookKey(this.game.look()); return { name: s.name, kind: 'Saved design', say: this.said || no || (this.sure ? 'Delete it for good? Trucks that wear it keep it.' : same ? 'This truck wears it.' : 'Put it on the truck you are driving. What it wears now is replaced.'), acts: [[this.sure ? 'Yes, delete it' : 'Delete', () => { if (!this.sure) { this.sure = true; return this.game.redraw(); } this.game.send({ do: 'forget', id: s.id }); this.pick(-1); this.game.redraw(); }, this.sure ? 'stop' : '', off], ['Put it on', () => { this.game.send({ do: 'use', id: s.id }); this.sync(); this.sure = false; this.game.blip(700); this.game.redraw(); }, 'go', off || same]] };
    }
    if (d) return { name: label(d), kind: PLACES[this.on][d.p].name, say: this.said || no || 'Drag to move it. Pinch to size and turn it.', acts: [['Remove', () => { this.list.splice(this.sel, 1); this.sel = -1; this.aim(); this.change(); }, '', off], ['Copy', () => { this.add({ ...d, y: d.y - d.s * 0.4, x: d.x + 0.3 }); }, '', off || n >= MOST.decals], ['Done', () => { this.pick(-1); this.game.redraw(); }, 'go', false]] };
    if (this.sel === -2) return { name: 'Trailer colors', kind: 'For everyone', say: this.said || no || 'Pick a pattern, then its colors.', acts: [['Done', () => { this.pick(-1); this.game.redraw(); }, 'go', false]] };
    const acts = [[this.waiting ? 'One moment...' : 'Add a decal', () => this.ask('pick'), 'go', off || n >= MOST.decals]];
    if (this.at === 'trailer') return { name: 'Company trailer', kind: `${n} of ${MOST.decals} decals`, say: this.said || no || 'Every trailer your company pulls looks like this. Any driver can change it.', acts };
    return { name: 'Decals', kind: `${n} of ${MOST.decals}`, say: this.said || no || (n ? 'Tap one to move or change it.' : 'Pictures, shapes, words, or your own drawing. All free.'), acts };
  }
  rows() { // everything between the words and the buttons
    const box = $('gaDesk'), off = !this.game.online(), art = this.game.house().art, at = box.querySelector('.chips')?.scrollLeft || 0, inkAt = box.querySelector('.inks')?.scrollLeft || 0, was = box.dataset.at, rows = [], d = this.one;
    const chip = (name, sub, on, go, pic, id) => { const b = el('button', pic ? 'pic' : ''); b.type = 'button'; if (id !== undefined) b.dataset.id = id; b.setAttribute('aria-pressed', !!on); if (pic) b.append(pic); const s = el('span'); s.append(el('b', '', name)); if (sub) s.append(el('i', '', sub)); b.append(s); b.onclick = () => { this.game.blip(520); go(); this.game.redraw(); }; return b; };
    const chips = (list, cls = '') => { const r = el('div', 'chips ' + cls); r.append(...list); rows.push(r); return r; }, inks = (now, go, first) => { const r = el('div', 'inks paint'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Color'); if (first) { const b = el('button', 'own'); b.type = 'button'; b.dataset.ink = ''; b.style.background = first; b.setAttribute('aria-label', 'Automatic'); b.setAttribute('aria-pressed', !now); b.onclick = () => go(undefined); b.append(el('span', '', 'Auto')); r.append(b); } SECOND.forEach((c, i) => { const b = el('button'); b.type = 'button'; b.dataset.ink = c; b.style.background = c; b.disabled = off; b.setAttribute('aria-label', SECONDS[i]); b.setAttribute('aria-pressed', c === now); b.onclick = () => { this.game.blip(700); go(c); }; r.append(b); }); rows.push(r); };
    if (this.at === 'saved') { const l = this.game.designs(); if (l.length) chips(l.map((s, i) => { const p = el('em'); p.style.background = `linear-gradient(135deg,${s.paint} 55%,${s.look?.second || s.paint} 55%)`; return chip(s.name, '', i === this.sel, () => this.pick(i === this.sel ? -1 : i), p, s.id); })); }
    else {
      const l = this.list.map((q, i) => chip(label(q), '', i === this.sel, () => this.pick(i === this.sel ? -1 : i), thumb(q, art, 72), i));
      if (this.at === 'trailer') l.unshift(chip('Colors', PATTERNS[this.trailer.style], false, () => this.pick(-2), null, 'colors')); else l.push(chip('Door name', this.bare ? 'Hidden' : 'Shown', false, () => { if (off) return; this.bare = !this.bare; this.change(); }, null, 'bare'));
      if (this.sel !== -2) chips(l);
      if (this.sel === -2 && this.at === 'trailer') {
        const t = this.trailer; chips([...Object.entries(PATTERNS).map(([id, n]) => chip(n, '', id === t.style, () => { if (off) return; t.style = id; this.change(); }, null, id)), chip(t.bare ? 'Name hidden' : 'Name shown', '', false, () => { if (off) return; t.bare = t.bare ? undefined : 1; if (this.which === 'words') this.which = 'base'; this.change(); }, null, 'name')], 'low');
        const seg = el('div', 'seg'); for (const [id, n] of [['base', 'Background'], ['ink', 'Pattern'], ['words', 'Name']]) { const b = el('button', '', n); b.type = 'button'; b.dataset.which = id; b.setAttribute('aria-pressed', this.which === id); b.disabled = id === 'words' && !!t.bare || id === 'ink' && t.style === 'plain'; b.onclick = () => { this.which = id; this.game.redraw(); }; seg.append(b); } rows.push(seg);
        inks(t[this.which], c => { t[this.which] = c; this.change(); }, this.which === 'base' ? '' : this.which === 'ink' ? this.game.paint() : 'linear-gradient(135deg,#26292e 50%,#f6f3ea 50%)');
      }
      if (d) {
        const r = el('div', 'tools'), b = (text, say, go, id) => { const q = el('button', '', text); q.type = 'button'; q.dataset.tool = id; q.setAttribute('aria-label', say); q.disabled = off; q.onclick = () => { this.game.blip(520); go(); }; r.append(q); return q; }, places = PLACES[this.on], names = Object.keys(places);
        b(places[names.find(p => p !== d.p)].name, 'Move it to the ' + places[names.find(p => p !== d.p)].name.toLowerCase(), () => { d.p = names.find(p => p !== d.p); Object.assign(d, d.p === 'side' && this.on === 'truck' ? START[this.on] : { x: 0, y: 0 }); this.set(d); this.aim(); }, 'place'); b('\u2212', 'Smaller', () => this.set({ ...d, s: d.s / 1.12 }), 'less'); b('+', 'Bigger', () => this.set({ ...d, s: Math.max(d.s * 1.12, d.s + 0.02) }), 'more'); b('\u21ba', 'Turn left', () => this.set({ ...d, r: d.r - 15 }), 'left'); b('\u21bb', 'Turn right', () => this.set({ ...d, r: d.r + 15 }), 'right'); if (d.k === 'word') b('Words', 'Change the words', () => this.ask('word'), 'words'); rows.push(r);
        if (d.k !== 'draw' && !['banana', 'stars'].includes(d.v)) inks(d.c, c => this.set({ ...d, c }));
      }
    }
    box.replaceChildren(...rows); const here = this.at + this.sel; if (was === here) { const c = box.querySelector('.inks'); if (c) c.scrollLeft = inkAt; } box.dataset.at = here; const c = box.querySelector('.chips'); if (c) { c.scrollLeft = at; const p = c.querySelector('[aria-pressed=true]'); if (p) { const a = p.offsetLeft - c.offsetLeft; if (a < c.scrollLeft || a + p.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollLeft = Math.max(0, a - 12); } }
  }
  set(d) { this.list[this.sel] = cleanDecal(d, this.on); this.change(); }
  add(d) { if (this.list.length >= MOST.decals) return; const q = cleanDecal({ ...d }, this.on); if (!q) return; this.list.push(q); this.sel = this.list.length - 1; this.said = ''; this.aim(); this.change(); this.game.blip(700); }
  fresh(d) { this.close(); const k = this.on, big = k === 'trailer' ? 1.9 : d.k === 'word' ? 0.42 : 0.8; this.add({ p: 'side', r: 0, s: d.k === 'word' && k === 'trailer' ? 0.9 : big, c: FIRST_TINT[d.v] || SECOND[0], ...START[k], ...this.room(START[k], k === 'trailer' ? 1.6 : 0.6), ...d }); }
  room(p, step) { const q = { ...p }; for (let i = 0; i < 6 && this.list.some(o => o.p === 'side' && Math.abs(o.x - q.x) < 0.2 && Math.abs(o.y - q.y) < 0.2); i++) { q.x -= step; q.y += i % 2 ? -0.1 : 0.1; } return { x: q.x, y: q.y }; } // not right on top of another one

  /* ---------- fingers on the picture. Returns true when a decal takes the touch ---------- */
  down(e) { if (!this.open || !this.one || !this.game.online()) return false; if (this.fingers.size < 2) this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.moving = true; this.raw = { ...this.one }; return true; }
  move(e) {
    const f = this.fingers.get(e.pointerId), d = this.raw; if (!f) return false; if (!this.one) return true; const others = [...this.fingers.entries()].filter(([id]) => id !== e.pointerId).map(q => q[1]), m = this.game.bay().meters || 0.02, share = others.length ? 0.5 : 1;
    if (others.length) { const o = others[0], a = Math.hypot(f.x - o.x, f.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (a > 8 && b > 8) { d.s *= b / a; d.r += (Math.atan2(e.clientY - o.y, e.clientX - o.x) - Math.atan2(f.y - o.y, f.x - o.x)) * 180 / Math.PI; } }
    d.x += (e.clientX - f.x) * m * share; d.y -= (e.clientY - f.y) * m * share * (d.p === 'top' ? 1.25 : 1); f.x = e.clientX; f.y = e.clientY; const q = cleanDecal(d, this.on); d.s = Math.max(q.s * 0.9, Math.min(q.s * 1.1, d.s)); d.x = Math.abs(d.x - q.x) > 0.3 ? q.x : d.x; d.y = Math.abs(d.y - q.y) > 0.3 ? q.y : d.y; if (Math.abs(((d.r % 90) + 135) % 90 - 45) < 4) q.r = cleanDecal({ ...d, r: Math.round(d.r / 90) * 90 }, this.on).r; this.list[this.sel] = q; this.said = ''; this.dirty = true; return true;
  }
  up(e) { if (!this.fingers.delete(e.pointerId)) return false; if (this.one) this.raw = { ...this.one }; if (!this.fingers.size) { this.moving = false; if (this.dirty) this.change(); else this.game.redraw(); } return true; }

  /* ---------- the panels: choosing, writing and drawing ---------- */
  build() {
    const tile = (d, name, go) => { const b = el('button'); b.type = 'button'; b.dataset.sticker = d.v; b.setAttribute('aria-label', name); b.append(thumb(d, this.game.house().art, 120)); b.onclick = go; return b; };
    this.fill = () => { // the choices
      const art = this.game.house().art, ids = Object.keys(art), mine = $('dkMine'); $('dkArt').replaceChildren(...Object.keys(ART).map(v => tile({ k: 'art', v, c: FIRST_TINT[v] || '#c8322b' }, ART[v], () => this.fresh({ k: 'art', v })))); $('dkShape').replaceChildren(...Object.keys(SHAPES).map(v => tile({ k: 'shape', v, c: '#0a6248' }, SHAPES[v], () => this.fresh({ k: 'shape', v }))));
      $('dkMineBox').hidden = !ids.length; $('dkToss').textContent = this.tossing ? 'Done' : 'Remove one'; mine.classList.toggle('toss', !!this.tossing); mine.replaceChildren(...ids.map(v => tile({ k: 'draw', v }, 'Your drawing', () => { if (!this.tossing) return this.fresh({ k: 'draw', v }); this.game.send({ do: 'undraw', id: v }); this.tossing = false; this.close(); this.said = 'Removed, also from trucks and trailers that had it.'; this.game.redraw(); }))); $('dkDraw').disabled = ids.length >= MOST.art; $('dkDraw').lastElementChild.textContent = ids.length >= MOST.art ? `You have ${MOST.art}. Remove one first.` : 'With your finger';
    };
    for (const b of document.querySelectorAll('.dkClose')) b.onclick = () => this.close(); $('dkWords').onclick = () => this.ask('word', true); $('dkDraw').onclick = () => this.ask('pad'); $('dkToss').onclick = () => { this.tossing = !this.tossing; this.fill(); };
    $('dkFaces').replaceChildren(...Object.entries(FACES).map(([id, n]) => { const b = el('button', '', n); b.type = 'button'; b.dataset.face = id; b.onclick = () => { this.face = id; this.preview(); }; return b; })); $('dkText').maxLength = WORDS; $('dkText').oninput = () => this.preview(); $('dkText').onkeydown = e => { if (e.key === 'Enter') $('dkOk').click(); };
    $('dkOk').onclick = () => { const v = nameOf($('dkText').value); if (this.mode === 'name') { const had = this.game.designs().length; this.close(); this.game.send({ do: 'save', name: v }); this.game.blip(700); this.wait(() => this.game.designs().length > had, () => { this.said = 'Saved. Tap it to put it on another truck.'; this.game.redraw(); }); return this.game.redraw(); } if (!v) return $('dkText').focus(); if (this.editing) { this.close(); this.set({ ...this.one, v, f: this.face }); } else this.fresh({ k: 'word', v, f: this.face }); };
    // the drawing pad
    const pad = $('dkPad'); $('dkInk').replaceChildren(...SECOND.map((c, i) => { const b = el('button'); b.type = 'button'; b.style.background = c; b.dataset.ink = c; b.setAttribute('aria-label', SECONDS[i]); b.onclick = () => { this.pen.c = i; this.pens(); }; return b; })); $('dkWide').replaceChildren(...WIDTHS.map((w, i) => { const b = el('button'); b.type = 'button'; b.dataset.wide = i; b.setAttribute('aria-label', ['Thin', 'Medium', 'Thick'][i]); const s = el('span'); s.style.width = s.style.height = 5 + w * 2 + 'px'; b.append(s); b.onclick = () => { this.pen.w = i; this.pens(); }; return b; }));
    this.pen = { c: 1, w: 1 }; this.strokes = []; let on = null; const spot = e => { const r = pad.getBoundingClientRect(), k = v => Math.max(0, Math.min(63, v)); return [k((e.clientX - r.left) / r.width * 63), k((e.clientY - r.top) / r.height * 63)]; }, fits = () => pack(this.strokes).length <= INK;
    let px = 0, py = 0; this.lift = () => { on = null; }; mind(pad, () => on === null ? [] : [[on, px, py]], id => { if (id === on) on = null; });
    pad.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); pad.addEventListener('pointerdown', e => { if (on !== null) return; px = e.clientX; py = e.clientY; this.strokes.push({ ...this.pen, p: [spot(e)] }); if (!fits()) { this.strokes.pop(); return this.pens(); } on = e.pointerId; try { pad.setPointerCapture(on); } catch { /* already lifted */ } this.pens(); });
    pad.addEventListener('pointermove', e => { if (e.pointerId !== on) return; px = e.clientX; py = e.clientY; const p = this.strokes.at(-1).p, q = spot(e), l = p.at(-1); if (Math.hypot(q[0] - l[0], q[1] - l[1]) < 1.7) return; p.push(q); if (!fits()) { p.pop(); on = null; } this.pens(); }); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, e => { if (e.pointerId === on) on = null; });
    $('dkUndo').onclick = () => { this.strokes.pop(); this.pens(); }; $('dkClear').onclick = () => { this.strokes = []; this.pens(); };
    $('dkUse').onclick = () => { const art = pack(this.strokes), find = () => Object.entries(this.game.house().art).reverse().find(([, v]) => v === art)?.[0]; if (!this.strokes.length) return; const had = find(); this.close(); if (had) return this.fresh({ k: 'draw', v: had }); if (!this.game.send({ do: 'draw', art })) { this.said = 'No signal, so the drawing could not be kept. It is still on the pad.'; return this.game.redraw(); } this.wait(find, id => { this.strokes = []; this.fresh({ k: 'draw', v: id, s: this.on === 'trailer' ? 2.2 : 1.2 }); }); this.game.redraw(); };
  }
  pens() { const n = pack(this.strokes).length, c = $('dkPad'), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#cfd8d3'; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2, c.height / 2); g.scale(c.width / 100, c.width / 100); if (this.strokes.length) scribble(g, pack(this.strokes)); $('dkLeft').firstElementChild.style.width = Math.max(0, 100 - n / INK * 100) + '%'; $('dkSay').textContent = n > INK - 12 ? 'That is all the ink one drawing gets.' : 'Draw with one finger.'; for (const b of $('dkInk').children) b.setAttribute('aria-pressed', b.dataset.ink === SECOND[this.pen.c]); for (const b of $('dkWide').children) b.setAttribute('aria-pressed', Number(b.dataset.wide) === this.pen.w); $('dkUse').disabled = $('dkUndo').disabled = $('dkClear').disabled = !this.strokes.length; }
  preview() { const name = this.mode === 'name', v = nameOf($('dkText').value), q = $('dkShow'); q.hidden = name; $('dkFaces').hidden = name; if (name) return; const g = q.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.width, q.height); const pic = thumb({ k: 'word', v: v || 'Your words', f: this.face, c: this.editing ? this.one.c : SECOND[0] }, null, 640); g.globalAlpha = v ? 1 : 0.4; const k = Math.min(1, 118 / (640 / Math.max(1.1, (v || 'Your words').length * 0.62))); g.drawImage(pic, 320 - 320 * k, q.height / 2 - 320 * k, 640 * k, 640 * k); g.globalAlpha = 1; for (const b of $('dkFaces').children) b.setAttribute('aria-pressed', b.dataset.face === this.face); }
  ask(mode, fresh) {
    this.flush(); this.mode = mode; this.tossing = false; for (const [id, m] of [['dkPick', 'pick'], ['dkWrite', 'word'], ['dkDrawing', 'pad']]) $(id).hidden = m !== (mode === 'name' ? 'word' : mode); if (mode === 'pick') { this.fill(); $('dkScroll').scrollTop = 0; } if (mode === 'pad') this.pens();
    if (mode === 'word' || mode === 'name') { this.editing = mode === 'word' && !fresh && this.one?.k === 'word'; this.face = this.editing ? this.one.f : 'bold'; $('dkTitle').textContent = mode === 'name' ? 'Save this look' : 'Words'; $('dkText').value = this.editing ? this.one.v : ''; $('dkText').placeholder = mode === 'name' ? 'Name it' : 'Up to 16 letters'; $('dkOk').textContent = mode === 'name' ? 'Save' : this.editing ? 'Change' : 'Put it on'; this.preview(); $('dkText').focus(); }
  }
  close() { this.mode = ''; this.lift?.(); for (const id of ['dkPick', 'dkWrite', 'dkDrawing']) $(id).hidden = true; $('dkText').blur(); }
}
const START = { truck: { x: 1.3, y: -0.02 }, trailer: { x: -4.9, y: 0 } };
