// The home screen: the three games, what is new on each, and leaving one for good. main.js hands over the game through homeScreen.
import * as Net from './net.js';
import * as Saves from './saves.js';
import { named, siteOf } from './loads.js';
import { hello } from './arrival.js';
import { contrast } from './tint.js';
const $ = id => document.getElementById(id), el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
let m = null; // what main.js gave. slot, G, drill and the like are replaced over there, so always read them from m
export const homeScreen = given => { m = given; };

const status = {}; // what the server last said about each shared game
export async function check() { // asks about the shared games without going online in them
  if (m.slot || m.drill || document.hidden) return;
  Net.ping().then(ok => { m.server = ok; m.heardVersion(ok); if (!$('fresh').hidden) drawFresh(); });
  for (const n of Saves.SLOTS) { const g = Saves.game(n); if (!g?.code) { delete status[n]; continue; } Net.lookUp(g.code).then(q => { status[n] = { ...q, code: g.code }; }).catch(() => { delete status[n]; }).then(() => { if (!m.slot && !$('home').hidden) drawHome(); }); }
}
setInterval(() => { if (!m.slot && !$('home').hidden) check(); }, 20000);
function about(n, g) { // the lines on a game's card
  const q = status[n]?.code === g.code ? status[n] : null, on = q ? q.drivers.filter(d => d.id !== g.me && q.online?.includes(d.id)).map(d => d.name) : [];
  const now = q && !g.pending ? q : g, load = g.job ? `Hauling ${named(g.job.cargo)} to ${siteOf(g.job.to).name}` : g.truck?.solo ? `Driving just the cab, last at ${siteOf(g.at).name}` : `Parked at ${siteOf(g.at).name}`;
  const gone = q && !q.drivers.some(d => d.id === g.me);
  return { sum: `${m.money(now.money ?? g.money)}, ${now.runs ?? g.runs} delivered`, load, on: on.length ? `${on.join(' and ')} ${on.length > 1 ? 'are' : 'is'} driving now` : '', warn: gone ? 'Your driver is no longer in this company' : g.pending ? `${m.money(g.pending.total)} is waiting. Open with signal to send it.` : '' };
}
export function drawHome() {
  const last = Saves.last(), top = $('slots').scrollTop;
  const games = Saves.SLOTS.map(n => [n, Saves.game(n)]).filter(([, g]) => g).map(([n, g]) => ({ n, g, ...about(n, g) })), where = q => q.n === last ? '' : ` in ${q.g.company}`;
  $('hGo').querySelector('span').textContent = last ? 'Continue' : 'Start or join a game'; $('hGo').onclick = () => last ? m.play(last) : openFresh(); $('hName').textContent = last ? Saves.game(last).company : '';
  $('hHello').textContent = last ? hello(new Date().getHours(), Saves.game(last).driver) : 'Welcome'; $('hAll').hidden = !open; $('home').classList.toggle('open', open); $('hHello').hidden = open; $('hTour').hidden = open; $('hMore').setAttribute('aria-expanded', open); $('hMore').textContent = open ? 'Back' : last ? 'Games and more' : 'More';
  $('hLive').replaceChildren(...(open ? [] : [...games.filter(q => q.on).map(q => el('p', 'live', q.on + where(q))), ...games.filter(q => q.warn).map(q => el('p', 'warn', q.warn + where(q)))])); // what should not wait behind the button
  $('slots').replaceChildren(...Saves.SLOTS.map(n => {
    const g = Saves.game(n), row = el('div', 'slot'), go = el('button', 'go'); row.dataset.slot = n; row.append(go);
    if (!g) { row.classList.add('empty'); go.append(el('b', '', 'Empty slot'), el('span', '', 'Start or join a game')); go.onclick = openFresh; return row; }
    const a = about(n, g), more = el('button', 'more'); row.style.setProperty('--paint', g.paint);
    const name = el('b', '', g.company); go.append(name, el('i', '', g.code ? 'Shared' : 'Solo'), el('span', '', a.sum), el('span', '', a.load)); if (a.on) go.append(el('span', 'live', a.on)); if (a.warn) go.append(el('span', 'warn', a.warn));
    go.onclick = () => m.play(n); more.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>'; more.setAttribute('aria-label', `Options for ${g.company}`); more.onclick = () => openManage(n); row.append(more); return row;
  }));
  $('slots').scrollTop = top; m.drawVersion();
  $('hNote').hidden = !m.invited; if (m.invited) $('hNote').textContent = `You have an invite, but all three slots are full. Use the dots to free one and you can join.`;
}
let open = false, ink = ''; // open: the games, the lessons and the version show
export const foldHome = () => { open = !!m.invited; $('home').classList.add('arriving'); }; // on arriving: just the title and Continue, unless an invite waits for a free slot
export const stayHome = () => $('home').classList.remove('arriving');
$('hMore').onclick = () => { open = !open; drawHome(); };
// The title stands right on the sky, so its words are light or dark, whichever is easier to read there. u: the colors of the sky now
export function paintHome(u) {
  const [top, mid] = ['top', 'mid'].map(k => { const h = u[k].value.getHex(); return [h >> 16, h >> 8 & 255, h & 255]; }), sky = top.map((v, i) => v * 0.65 + mid[i] * 0.35), least = c => contrast(c, sky), next = least([255, 255, 255]) * (ink === 'light' ? 1.25 : 1) > least([29, 40, 58]) ? 'light' : 'dark';
  if (next !== ink) { ink = next; $('home').dataset.ink = ink; }
}
export function openFresh() { drawFresh(); m.show('fresh'); check(); }
export function drawFresh() { for (const id of ['nShared', 'nJoin']) $(id).disabled = m.server === false; $('nNote').textContent = m.server === false ? 'Shared games need a signal to start.' : 'You can open a solo game to a teammate later.'; }

/* free a slot, quit a company or delete a solo game */
export function openManage(n, step = '') {
  const q = n === m.slot ? m.G : Saves.game(n), unsent = q.pending ? ` ${m.money(q.pending.total)} from your last delivery has not been sent yet and would be lost. Open the game with signal first to send it.` : '';
  $('mName').textContent = q.company; $('mSub').textContent = q.code ? 'Shared game' : 'Solo game'; $('mErr').textContent = '';
  $('mCodeBox').hidden = !q.code || step === 'quit'; $('mCode').textContent = m.pretty(q.code); $('mSend').onclick = () => m.invite(q);
  const say = $('mSay'), acts = $('mActs'), act = (cls, text, go) => { const b = el('button', cls, text); b.onclick = go; return b; };
  if (!step && q.code) { say.textContent = 'Free the slot and your driver, stats and load stay with the company. Quit for good and your driver is removed.'; acts.replaceChildren(act('plain', 'Free this slot', () => openManage(n, 'free')), act('plain danger', 'Quit for good', () => openManage(n, 'quit'))); }
  else if (!step) { say.textContent = 'This game is kept only on this phone.'; acts.replaceChildren(act('plain danger', 'Delete this game', () => openManage(n, 'delete'))); }
  else if (step === 'free') { say.textContent = `Write down the code above. To come back, join with it and tap "I am ${q.driver}".${unsent}`; acts.replaceChildren(act('main', 'Free this slot', () => empty(n))); }
  else if (step === 'delete') { say.textContent = `This deletes ${q.company} with ${m.money(q.money)} and ${q.runs} ${q.runs === 1 ? 'delivery' : 'deliveries'}. It cannot be undone.`; acts.replaceChildren(act('main stop', 'Delete for good', () => empty(n))); }
  else { say.textContent = `This removes ${q.driver} and your stats from ${q.company}. The company keeps its money. It cannot be undone, even with the code.${unsent}`; acts.replaceChildren(act('main stop', 'Quit for good', async e => {
    if (m.busy) return; m.busy = true; e.target.disabled = true; $('mErr').textContent = 'Connecting...';
    try { await Net.quit(q.code, q.me); m.busy = false; empty(n); } catch (err) { m.busy = false; e.target.disabled = false; $('mErr').textContent = m.plain(err); }
  })); }
  $('mBack').onclick = () => { if (m.busy) return; if (step) openManage(n); else if (m.slot) { m.drawCrew(); m.show('crew'); } else m.goHome(true); };
  m.show('manage');
}
function empty(n) { m.leave(); Saves.clear(n); delete status[n]; m.goHome(true); if (m.invited) m.arrive(m.invited); }
