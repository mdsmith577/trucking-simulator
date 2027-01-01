// The garage screen at the headquarters: trucks to buy, switch, paint and sell, parts and designs (the rules are in fleet.js, the picture in garage.js, the Design tab in desk.js). Moved out of main.js on December 31, 2026, with no change.
// Others read inBay, bay, bayTab, bayTry and bayWait from here, and only the functions here change them.
import * as S from './sim.js';
import * as Cost from './costs.js';
import * as Fleet from './fleet.js';
import { blip } from './sounds.js';
import { FIRST, PAINT, PAINTS, SALE, about as truckOf } from './trucks.js';
import { AREAS, Desk } from './desk.js';
import { mind } from './touch.js';
import { COLORS, PARTS, SLOTS, lookKey, partsIn, secondOf, tintOf } from './parts.js';
import { Garage } from './garage.js';
const $ = id => document.getElementById(id), el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
let m = null, wakeSound, report, spark, show, sendRoom, save, dress, money, pc, renderer, driven, openShop; // what main.js gave. G, t, drill and the like are replaced over there, so they are always read from m
export function garageScreen(given) { m = given; ({ wakeSound, report, spark, show, sendRoom, save, dress, money, pc, renderer, driven, openShop } = given); }
export function leaveBay() { inBay = false; bay.held = false; sendRoom(null); }
export function closeBay() { inBay = false; clearTimeout(bayWait?.timer); bayWait = null; } // another game is opened
export function againBay() { bayKey = ''; drawBay(); } // back from another screen
export function refuseBay(why) { if (!bayWait) return; clearTimeout(bayWait.timer); bayWait = null; bayKey = ''; baySaid = why; } // the server said no
export function lookAtBay(tab, id) { bayTab = tab; if (id !== undefined) bayPick = id; } // the lessons
export const bayColor = () => bayPaint;
export const BAY = ['garage', 'shop']; export let inBay = false, bay = null, bayTab = 'ours', bayWait = null, bayTry = null; let bayPick = 'own', bayPaint = PAINT[0], baySaid = '', baySure = false, bayKey = '', baySlot = 'style'; // baySlot: the kind of part being looked at. bayTry: { id, second, tint }, a part tried on before paying. bayPick: own, a truck's id or, for sale, a type. baySure: Sell was tapped once
export const fleetOf = () => m.G.code ? m.C : m.G, meNow = () => m.G.code ? { ...m.G, id: m.G.me } : m.G, gone = id => { const o = m.C?.drivers.find(d => d.id === id); return !o || (!m.online.includes(id) && !o.job); };
export const ours = () => [{ id: 'own', type: FIRST, ...Fleet.own(m.G) }, ...Fleet.owned(fleetOf()).map(k => k.id === m.G.ride ? { ...k, paint: m.G.paint, look: m.G.look, name: m.G.truckName, fuel: Cost.fuel(m.G), shape: Cost.shape(m.G) } : k)], riding = () => m.G.ride || 'own';
export function goGarage() {
  if (!S.atGarage(m.t) || Math.abs(m.t.v) > 0.3 || m.waitFor) return; wakeSound(); m.t.v = 0; report(true); bay ||= new Garage(spark); desk.stop(); desk.at = 'truck'; bay.enter(); inBay = true; bayTab = 'ours'; bayTry = null; baySlot = 'style'; bayPick = riding(); baySaid = bayKey = ''; baySure = false; m.roomTold = null; show('garage'); sendRoom('garage'); drawBay(); save(); [0, 90, 180, 270].forEach(ms => setTimeout(() => blip(78 + ms * 0.12, 0.09, 0.09, 'square'), ms)); // the door rolls up
}
const baySig = () => [m.G.ride, m.G.paint, Fleet.owned(fleetOf()).length, lookKey(m.G.look), Fleet.parts(fleetOf()).length].join('|');
const bayWearing = () => bayTry ? { ...m.G.look, ...(bayTry.second && { second: bayTry.second }), ...(bayTry.tint && { tint: bayTry.tint }), [baySlot]: bayTry.id } : m.G.look; // the look on the turntable
export const desk = new Desk({ // the Design tab, see desk.js
  look: () => m.G.look, paint: () => m.G.paint, house: () => { const c = fleetOf(); return { trailer: c?.trailer || null, art: c?.art || {} }; }, designs: () => fleetOf()?.designs || [], online: () => !m.G.code || m.link.up, bay: () => bay, blip: f => blip(f, 0.05, 0.03), redraw: () => { bayKey = ''; if (inBay) drawBay(); },
  send(q) { // in a shared game what is on the truck or the trailer shows right away, and the server's answer follows
    if (m.G.code) { if (!m.link.up || !m.C || !m.link.send({ t: 'fleet', ...q, o: Math.ceil(m.G.odo), k: m.G.knocks })) return false; if (['decals', 'trailer'].includes(q.do) && Fleet.act(m.C, m.G, q, 0)) dress(); return true; }
    if (Fleet.act(m.G, m.G, q, 0)) { dress(); save(); } return true; } });
export const bayTruck = () => bayTab === 'design' ? { ...ours().find(k => k.id === riding()), look: desk.look() } : bayTab === 'parts' ? { ...ours().find(k => k.id === riding()), look: bayWearing() } : bayTab === 'sale' ? { id: bayPick, type: bayPick, paint: bayPaint, name: truckOf(bayPick).short, fuel: 100, shape: 100 } : ours().find(k => k.id === bayPick) || ours()[0]; // what stands on the turntable
export function bayDo(what, more = {}) {
  if (bayWait) return; wakeSound(); baySaid = ''; baySure = false; const q = { do: what, ...more };
  if (m.G.code) { const was = baySig(); if (!m.link.send({ t: 'fleet', ...q, o: Math.ceil(m.G.odo), k: m.G.knocks })) { baySaid = 'No signal. Try again when it is back.'; return drawBay(); } bayWait = { q, done: () => baySig() !== was, timer: setTimeout(() => { bayWait = null; baySaid = 'No answer. Try again.'; drawBay(); }, 6000) }; return drawBay(); }
  const out = Fleet.act(m.G, m.G, q, m.G.money, { hitched: !m.t.solo }); if (!out) return drawBay(); m.G.money -= out.cost; dress(); save(); bayDone(q);
}
function bayDone(q) {
  clearTimeout(bayWait?.timer); bayWait = null; m.lowTold = {}; m.needKey = ''; if (['part', 'wear'].includes(q.do)) bayTry = null; (['buy', 'part'].includes(q.do) ? [523, 659, 784, 1047] : ['paint', 'wear'].includes(q.do) ? [700] : q.do === 'sell' ? [784, 659, 523] : [330, 440]).forEach((f, i) => setTimeout(() => blip(f, 0.2, 0.05, 'triangle'), i * 110));
  if (!['paint', 'part', 'wear'].includes(q.do)) { bayTab = 'ours'; bayPick = riding(); } baySaid = q.do === 'buy' ? `It is yours. ${truckOf(m.G.type).name}, full tank, ready to roll.` : q.do === 'sell' ? 'Sold. The money is in the bank.' : q.do === 'part' ? 'It is on. It now works on every truck you have.' : ''; drawBay();
}
function bayCard() { // { name, kind, say, facts, paint, bars, acts: [text, what it does, look, off] }
  const waiting = m.G.code && !m.link.up, off = !!bayWait || waiting, k = bayTruck(), u = truckOf(k.type), acts = [];
  if (bayTab === 'design') return { facts: [], paint: null, desk: true, ...desk.card() };
  if (bayTab === 'parts') {
    const s = SLOTS[baySlot], on = bayTry?.id || m.G.look?.[baySlot] || '', p = PARTS[on], got = Fleet.parts(fleetOf()), mine = !p || got.includes(on), short = p && m.G.money < p.cost;
    if (bayTry) acts.push(mine ? ['Put it on', () => bayDo('wear', { slot: baySlot, ...bayTry }), 'go', off] : [bayWait ? 'Buying...' : `Buy for ${money(p.cost)}`, () => bayDo('part', bayTry), 'go', off || short]);
    return { name: p?.name || s.plain, kind: s.name, say: waiting ? 'Waiting for signal to change anything.' : !p ? 'The way this truck comes.' : !mine && short ? `${p.say} The bank has ${money(m.G.money)}.` : p.say, facts: [], paint: baySlot === 'style' ? m.G.paint : null, acts, ink: p && s.color ? [s.color, s.color === 'tint' ? tintOf(k.look) : secondOf(k.look, m.G.paint)] : null, parts: ['', ...partsIn(baySlot)].map(id => [id, id ? PARTS[id].name : s.plain, id === (m.G.look?.[baySlot] || '') ? 'On' : !id || got.includes(id) ? 'Yours' : money(PARTS[id].cost), id === on]) };
  }
  if (bayTab === 'sale') { const short = m.G.money < u.cost, full = Fleet.owned(fleetOf()).length >= Fleet.MOST; acts.push([bayWait ? 'Buying...' : `Buy for ${money(u.cost)}`, () => bayDo('buy', { type: bayPick, paint: bayPaint }), 'go', off || short || full]); const tied = u.van && !m.t.solo; if (tied) acts[acts.length - 1][3] = true; return { name: u.name, kind: u.kind, say: tied ? 'A van pulls no trailer. Unhitch yours outside, then come back in.' : waiting ? 'Waiting for signal. You can buy it when you reconnect.' : full ? `The garage holds ${Fleet.MOST} trucks. Sell one first.` : short ? `${u.say} The bank has ${money(m.G.money)}.` : u.say, facts: u.facts, paint: bayPaint, acts }; }
  const mine = k.id === riding(), who = k.by && !mine ? m.C?.drivers.find(d => d.id === k.by) : null, can = k.id === 'own' || Fleet.free(k, meNow(), gone);
  const tied = u.van && !m.t.solo && !mine; if (!mine) acts.push([bayWait ? 'One moment...' : 'Drive this one', () => bayDo('take', k.id === 'own' ? {} : { id: k.id }), 'go', off || !can || tied]);
  if (k.id !== 'own') { const price = money(Fleet.worth(k)); acts.push([baySure ? `Yes, sell it for ${price}` : `Sell for ${price}`, () => { if (baySure) return bayDo('sell', { id: k.id }); baySure = true; drawBay(); }, baySure ? 'stop' : '', off || !can]); }
  const where = tied ? 'A van pulls no trailer. Unhitch yours outside first.' : mine ? 'You are driving this one.' : who ? can ? `${who.name} left it out, so you can take it.` : `${who.name} has this one out.` : 'Parked in the garage.';
  return { name: k.name === u.short ? u.name : k.name, kind: k.name === u.short ? u.kind : u.name, say: waiting ? `${where} Waiting for signal to change anything.` : baySure ? 'Sell it for half of what it cost new? It cannot be undone.' : k.id === 'own' && !mine ? 'Your own truck. It is always here for you.' : where, facts: u.facts, paint: mine ? m.G.paint : null, bars: [k.fuel, k.shape], acts };
}
export function drawBay() {
  if ($('garage').hidden) return; if (bayTab === 'design' && desk.moving) return bayShows(); const q = bayCard(), list = bayTab === 'design' ? AREAS.map(([id, name]) => ({ id, area: true, name, paint: 'transparent', sub: id === 'truck' ? m.G.truckName : id === 'trailer' ? 'For everyone' : 'For any truck' })) : bayTab === 'parts' ? Object.entries(SLOTS).map(([id, u]) => ({ id, slot: true, name: u.name, paint: m.G.look?.[id] ? 'var(--go)' : 'transparent', sub: PARTS[m.G.look?.[id]]?.name || u.plain })) : bayTab === 'sale' ? SALE.map(id => ({ id, type: id, name: truckOf(id).short, paint: bayPaint, sub: money(truckOf(id).cost) })) : ours().map(k => ({ ...k, sub: k.id === riding() ? 'Driving' : k.by ? m.C?.drivers.find(d => d.id === k.by)?.name || 'Out' : k.id === 'own' ? 'Yours' : 'Parked' })), chosen = bayTab === 'design' ? desk.at : bayTab === 'parts' ? baySlot : bayTruck().id;
  const key = JSON.stringify([q.name, q.kind, q.say, q.facts, q.paint, q.bars?.map(Math.round), q.acts.map(a => [a[0], a[3]]), baySaid, bayTab, chosen, m.G.money, bay.inside, list.map(k => [k.id, k.name, k.paint, k.sub]), q.ink, q.parts, !!bayWait, lookKey(bayTruck().look), bayTab === 'design' && desk.key(), m.house.key]); if (key === bayKey) return; const moved = JSON.parse(bayKey || '[]')[8] !== bayTab; bayKey = key;
  $('gaBank').textContent = `${money(m.G.money)} in the bank`; $('gaName').textContent = q.name; $('gaKind').textContent = q.kind; $('gaSay').textContent = baySaid || q.say; $('gaIn').textContent = bay.inside ? 'Look outside' : 'Look inside'; for (const b of $('gaTabs').children) b.setAttribute('aria-pressed', b.dataset.tab === bayTab);
  $('gaFacts').replaceChildren(...q.facts.map(f => el('span', '', f)), ...(q.bars ? [['Fuel', q.bars[0]], ['Truck', q.bars[1]]].map(([n, v]) => el('span', v < Cost.LOW ? 'low' : '', `${n} ${pc(v)}`)) : []));
  $('gaPaint').hidden = !q.paint; for (const b of $('gaPaint').children) { b.setAttribute('aria-pressed', b.dataset.paint === q.paint); b.disabled = bayTab !== 'sale' && (!!bayWait || (m.G.code && !m.link.up)); }
  drawParts(q); $('gaDesk').hidden = !q.desk; if (q.desk) { $('gaFacts').hidden = true; desk.rows(); }
  $('gaActs').replaceChildren(...q.acts.map(([text, go, cls, off]) => { const b = el('button', cls, text); b.type = 'button'; b.disabled = off; b.onclick = go; return b; }));
  const at = $('gaRow').scrollLeft; $('gaRow').replaceChildren(...list.map(k => { const b = el('button', ''); b.type = 'button'; if (k.area) b.dataset.area = k.id; else if (k.slot) b.dataset.slot = k.id; else b.dataset.truck = k.id; b.setAttribute('aria-pressed', k.id === chosen); b.style.setProperty('--paint', k.paint); b.append(el('b', '', k.name), el('i', '', k.sub)); b.onclick = () => { if (k.area) { if (k.id !== desk.at) { desk.go(k.id); blip(520, 0.04, 0.03); drawBay(); } return; } if (k.slot) return goSlot(k.id); bayPick = k.id; baySaid = ''; baySure = false; blip(520, 0.04, 0.03); drawBay(); }; return b; })); $('gaRow').scrollLeft = moved ? 0 : at;
  const on = $('gaRow').querySelector('[aria-pressed=true]'); if (on) { const a = on.offsetLeft - $('gaRow').offsetLeft, w = $('gaRow').clientWidth; if (a < $('gaRow').scrollLeft || a + on.offsetWidth > $('gaRow').scrollLeft + w) $('gaRow').scrollLeft = Math.max(0, a - 12); }
  $('gaCard').classList.toggle('small', bay.inside); $('gaCard').classList.toggle('full', !!q.ink && !baySaid || !!q.desk && desk.sel !== -1 && desk.at !== 'saved' && !desk.said); bayShows();
  if (bay.inside) bay.sit(true);
}
function bayShows() { const name = m.G.company || 'Tamarack Haul', fine = bayTab === 'design' && desk.moving ? 64 : undefined; if (bayTab === 'design' && desk.at === 'trailer') bay.putTrailer(desk.plain(), name, m.G.paint, desk.game.house().art); else bay.put(bayTruck(), name, fleetOf()?.art, fine); } // what stands on the turntable
// The parts of one kind, and the colors that go with the one that is on
function drawParts(q) {
  const stuck = !!bayWait || (m.G.code && !m.link.up); $('gaParts').hidden = !q.parts; $('gaInk').hidden = !q.ink; $('gaFacts').hidden = !!q.parts; if (!q.parts) return; const row = $('gaParts'), at = row.scrollLeft, same = row.dataset.slot === baySlot; row.dataset.slot = baySlot;
  row.replaceChildren(...q.parts.map(([id, name, sub, on]) => { const b = el('button', ''); b.type = 'button'; b.dataset.part = id; b.setAttribute('aria-pressed', on); b.append(el('b', '', name), el('i', '', sub)); b.onclick = () => tryPart(id); return b; })); row.scrollLeft = same ? at : 0; const on = row.querySelector('[aria-pressed=true]'), a = on.offsetLeft - row.offsetLeft; if (a < row.scrollLeft || a + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, a - 12);
  if (!q.ink) return; const [kind, now] = q.ink, [all, names] = COLORS[kind], ink = $('gaInk'); if (ink.dataset.kind !== kind) { ink.dataset.kind = kind; ink.setAttribute('aria-label', kind === 'tint' ? 'Color of the lights' : 'Second color'); ink.replaceChildren(...all.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.ink = c; b.style.background = c; b.setAttribute('aria-label', names[i]); b.onclick = () => { if (bayTry) { bayTry[kind] = c; blip(700, 0.05, 0.03); drawBay(); } else bayDo('wear', { [kind]: c }); }; return b; })); ink.scrollLeft = 0; }
  for (const b of ink.children) { b.setAttribute('aria-pressed', b.dataset.ink === now); b.disabled = stuck && !bayTry; }
}
export function goSlot(slot) { baySlot = slot; bayTry = null; baySaid = ''; blip(520, 0.04, 0.03); const seat = !!SLOTS[slot].inside; if (seat !== bay.inside || seat) { bay.sit(seat); if (seat) bay.gazeAt(...(slot === 'toy' ? [0.42, -0.2] : [0.95, -0.18])); } drawBay(); }
export function tryPart(id) { // one the company has goes on right away. Any other can be looked at first
  if (bayWait) return; baySaid = ''; const now = m.G.look?.[baySlot] || ''; if (id === now) { bayTry = null; blip(520, 0.04, 0.03); return drawBay(); }
  if (!id || Fleet.parts(fleetOf()).includes(id)) { if (m.G.code && !m.link.up) return; bayTry = null; return bayDo('wear', { slot: baySlot, id }); }
  bayTry = { id, ...(bayTry?.second && { second: bayTry.second }), ...(bayTry?.tint && { tint: bayTry.tint }) }; blip(520, 0.04, 0.03); drawBay();
}
export function drawGarage(dt) {
  if (bayWait?.done()) bayDone(bayWait.q); if ($('garage').hidden) return; drawBay(); const low = $('gaLow').getBoundingClientRect(), top = $('gaTop').getBoundingClientRect(), wide = innerWidth > innerHeight, y = m.drill ? $('coach').getBoundingClientRect().bottom : wide ? bay.inside ? 0 : top.bottom - 14 : top.bottom, k = bayTruck();
  bay.draw(renderer, dt, wide ? { x: 8, y, w: Math.max(120, low.left - 16), h: innerHeight - y - 8 } : { x: 0, y, w: innerWidth, h: Math.max(120, low.top - y) }, { fuel: k.fuel, shape: k.shape, miles: driven(m.G.odo) });
}
$('gaTabs').onclick = e => { const v = e.target.dataset.tab; if (!v || v === bayTab) return; bayTab = v; bayTry = null; desk.stop(); if (v === 'design') { if (bay.inside) bay.sit(false); desk.start(); baySaid = ''; baySure = false; blip(520, 0.04, 0.03); return drawBay(); } if (v === 'parts') return goSlot(baySlot); if (SLOTS[baySlot].inside && bay.inside) bay.sit(false); bayPick = v === 'sale' ? SALE[0] : riding(); if (v === 'sale') bayPaint = m.G.paint; baySaid = ''; baySure = false; blip(520, 0.04, 0.03); drawBay(); };
$('gaPaint').replaceChildren(...PAINT.map((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.paint = p; b.style.background = p; b.setAttribute('aria-label', PAINTS[i]); b.onclick = () => { if (bayTab === 'sale') { bayPaint = p; blip(700, 0.05, 0.03); drawBay(); } else if (p !== m.G.paint) bayDo('paint', { paint: p }); }; return b; }));
$('gaIn').onclick = () => { if (bayTab === 'design') { desk.pick(-1); if (desk.at === 'trailer') desk.go('truck'); } bay.sit(!bay.inside); blip(300, 0.06, 0.05, 'triangle'); drawBay(); }; $('gaSound').onclick = () => { if (bayTab === 'design') desk.pick(-1); openShop('garage'); }; $('gaOut').onclick = () => { desk.stop(); wakeSound(); m.snap = true; show(null); };
{ // drag to turn the truck, or to look around from the seat
  const v = $('gaView'); let at = null; const lift = id => { if (desk.up({ pointerId: id })) bay.held = desk.fingers.size > 0; else if (at?.id === id) { at = null; bay.held = false; } };
  mind(v, () => [...[...desk.fingers].map(([id, q]) => [id, q.x, q.y]), ...(at ? [[at.id, at.x, at.y]] : [])], lift); v.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // no iOS magnifier
  v.addEventListener('pointerdown', e => { if (bayTab === 'design' && !bay.inside && desk.down(e)) { bay.held = true; try { v.setPointerCapture(e.pointerId); } catch { /* already lifted */ } return; } if (at) return; at = { id: e.pointerId, x: e.clientX, y: e.clientY }; bay.held = true; bay.spin = 0; wakeSound(); try { v.setPointerCapture(e.pointerId); } catch { /* already lifted */ } });
  v.addEventListener('pointermove', e => { if (desk.move(e)) return; if (at?.id !== e.pointerId) return; bay.turn(e.clientX - at.x, e.clientY - at.y); at.x = e.clientX; at.y = e.clientY; }); for (const n of ['pointerup', 'pointercancel']) v.addEventListener(n, e => lift(e.pointerId));
}
