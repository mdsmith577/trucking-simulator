// The pause screen: what it shows, and its switches. main.js hands over the game through pauseScreen, and opens it with openPause.
import * as S from './sim.js';
import * as Snd from './sounds.js';
import * as Cost from './costs.js';
import * as Wx from './weather.js';
import * as Talk from './speech.js';
import { LIGHTS, dateText, lightOf, timeText } from './clock.js';
import { UNLOCKS } from './unlocks.js';
import { WORLD } from './living.js';
const $ = id => document.getElementById(id), el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
let m = null; // what main.js gave. G, drill and the like are replaced over there, so always read them from m
let more = false; // the settings are showing. Every switch opens the screen again, which keeps that and where it is scrolled to
// back: from a screen that was opened from the settings, so they show again
export function pauseScreen(given) { m = given; return back => { if ($('pause').hidden) { more = back === true; $('flipNote').textContent = ''; open(); $('pause').scrollTop = 0; } else open(); }; }
const turn = on => { more = on; open(); $('pause').scrollTop = 0; };
const flip = (id, name, on) => { const b = $(id); b.setAttribute('aria-pressed', !!on); b.replaceChildren(el('span', '', name), ' ', el('em', '', on ? 'on' : 'off')); }, place = (id, text) => { $(id).querySelector('span').textContent = text; };
const NOTES = { easy: 'Slide toward where the trailer should go. The cab steers itself to get it there.', lines: 'You steer the front wheels. Yellow marks show where the trailer is heading.', pro: 'You steer the front wheels with no marks.' };
function open() {
  $('pTime').textContent = `${dateText(m.G.time)}, ${timeText(m.G.time)}`; $('pSky').hidden = !m.worldOn('weather'); $('pSky').textContent = Wx.forecast(m.seed(), m.G.time); $('pStats').textContent = `${m.G.company}: ${m.money(m.G.money)} in the bank, ${m.G.runs} delivered. You have driven ${m.driven(m.G.odo)}. Fuel ${m.pc(Cost.fuel(m.G))}, truck ${m.pc(Cost.shape(m.G))}.${m.bonusText()}`;
  { const b = $('napGo'), left = Cost.rested(m.G), stopped = Math.abs(m.t.v) < 0.3 && !m.waitFor; b.disabled = !stopped || left > 26; place('napGo', !stopped ? 'Stop the truck first' : left > 26 ? 'Wide awake' : '10 seconds'); }
  { const s = m.nearPump(); $('pumpGo').hidden = !!S.inStop(m.t.x, m.t.z); place('pumpGo', `${s.name}, ${(S.route(m.t, s).left / 1609 * 4).toFixed(1)} mi`); }
  { const n = S.route(m.t, S.BASE).left; place('hqGo', S.inBase(m.t.x, m.t.z) ? Math.abs(m.t.v) < 0.3 ? 'Go inside' : 'Stop the truck to go in' : `${(n / 1609 * 4).toFixed(1)} mi${m.chiliNote()}`); $('hqGo').disabled = S.inBase(m.t.x, m.t.z) && Math.abs(m.t.v) >= 0.3; }
  $('boxRow').hidden = !!m.drill?.lesson.manual; for (const b of $('box').children) b.setAttribute('aria-pressed', (b.dataset.v === 'manual') === !!m.G.manual); $('boxNote').textContent = m.G.manual ? 'Let go of Gas, tap an arrow, then Gas again. Shift up when the arrow turns green. How to play has a lesson.' : 'The truck picks its own gears.';
  for (const b of $('assist').children) b.setAttribute('aria-pressed', b.dataset.v === m.G.assist);
  $('assistNote').textContent = NOTES[m.G.assist]; flip('sound', 'Sound', m.G.sound); flip('spoken', 'Spoken directions', m.G.spoken); if (!Talk.can()) $('spoken').textContent = 'No voice on this phone for directions'; $('spoken').disabled = !Talk.can();
  for (const [id, name] of [['silly', 'Silly sounds'], ['odd', 'Weird stuff'], ['voice', 'Voice messages'], ['cargo', 'Loads you can see'], ['dome', 'Cab light'], ['quiet', 'Quiet screen'], ['moments', 'Small moments'], ['saver', 'Battery saver']]) flip(id, name, m.G[id]);
  $('weirdOpen').textContent = `Weird stuff: ${Object.keys(m.owned()).length} of ${UNLOCKS.length} unlocked`;
  drawLight(); drawVolume(); m.drawVersion(); m.checkVersion(); $('exit').textContent = m.drill ? 'Leave practice' : 'Save and exit'; if (m.drill) { $('pTime').textContent = `Practice: ${m.drill.lesson.name}`; $('pStats').textContent = 'Nothing here touches your real game.'; m.keepSettings(); }
  drawWorld(); $('goalsOpen').textContent = m.goalLine() || 'Goals'; $('lotOpen').hidden = !m.waiting().length; $('lotOpen').textContent = `Parked trailers (${m.waiting().length})`;
  $('team').hidden = !m.G.code && !m.server; $('team').textContent = m.G.code ? 'Company and crew' : 'Play with a teammate';
  $('pHead').textContent = more ? 'Settings' : 'Paused'; for (const id of ['pTime', 'pStats']) $(id).hidden = more; if (more) $('pSky').hidden = true; $('pMain').hidden = more; $('pMore').hidden = !more;
  m.save(); m.show('pause');
}
// The light on this phone. The look changes right away behind the card, and the clock does not.
function drawLight() { const q = lightOf(m.G.light); $('light').replaceChildren(...LIGHTS.map(({ id, name }) => { const b = el('button', '', name); b.type = 'button'; b.dataset.v = id; b.setAttribute('aria-pressed', id === q.id); b.onclick = () => { m.G.light = id; if (m.drill && !lightOf(id).rain) m.drill.light = id; open(); }; return b; })); $('lightNote').textContent = q.id === 'game' ? '' : `${q.say || `It stays ${q.name.toLowerCase()} until you change it.`} ${q.note || 'Only on your phone, and only the look.'}`; }
// How loud the engine is. A tap plays a short rev at the new level.
function drawVolume() { $('volume').replaceChildren(...Snd.VOLUMES.map(([name], i) => { const b = el('button', '', name); b.type = 'button'; b.dataset.v = i; b.setAttribute('aria-pressed', i === m.G.rumble); b.onclick = () => { m.G.rumble = i; Snd.setPower(i); Snd.wake(); if (m.G.sound) m.rev(); open(); }; return b; })); $('volNote').textContent = m.G.sound ? 'Tap one to hear it. Normal is how the engine was tuned.' : 'Sound is off, so you will not hear it yet.'; }
$('prefsOpen').onclick = () => turn(true); $('prefsBack').onclick = () => turn(false);
$('box').onclick = e => { const v = e.target.dataset.v; if (v) { m.G.manual = v === 'manual'; m.t.cog = 0; m.minding(); m.showGear(); open(); } };
$('assist').onclick = e => { const v = e.target.dataset.v; if (v) { m.G.assist = v; open(); } };
$('sound').onclick = () => { m.G.sound = !m.G.sound; Snd.wake(); open(); };
$('voice').onclick = () => { m.G.voice = !m.G.voice; if (!m.G.voice) Snd.hush(); open(); };
$('cargo').onclick = () => { m.G.cargo = !m.G.cargo; open(); };
$('dome').onclick = () => { m.G.dome = !m.G.dome; open(); };
$('quiet').onclick = () => { m.G.quiet = !m.G.quiet; open(); };
$('moments').onclick = () => { m.G.moments = !m.G.moments; open(); };
$('spoken').onclick = () => { m.setSpoken(!m.G.spoken); open(); if (m.G.spoken) m.say(Talk.HELLO); };
$('silly').onclick = () => { m.G.silly = !m.G.silly; open(); };
$('odd').onclick = () => { m.G.odd = !m.G.odd; m.sendWeird(); open(); };
$('saver').onclick = () => { m.G.saver = !m.G.saver; m.resize(); open(); };
// Traffic and weather are one tap away. What a tap changed is told in a line below. The rest of the Living world is in the settings, with its words on the switch.
function drawWorld() {
  const sky = () => { $('pSky').hidden = more || !m.worldOn('weather'); $('pSky').textContent = Wx.forecast(m.seed(), m.G.time); }, quick = ['traffic', 'weather'];
  $('worldMain').replaceChildren(...WORLD.filter(q => quick.includes(q.id)).map(q => { const b = el('button', ''), on = m.worldOn(q.id); b.type = 'button'; b.dataset.world = q.id; b.setAttribute('aria-pressed', on); b.append(el('span', '', q.name), ' ', el('em', '', on ? 'on' : 'off')); b.onclick = () => { m.setWorld(q.id, !on); $('flipNote').textContent = `${q.name} ${on ? 'off' : 'on'}. ${on ? q.off : q.on}`; drawWorld(); sky(); }; return b; }));
  $('worldMore').replaceChildren(...WORLD.filter(q => !quick.includes(q.id)).map(q => { const b = el('button', 'weird'), text = el('span', ''), on = m.worldOn(q.id); b.type = 'button'; b.dataset.world = q.id; b.setAttribute('aria-pressed', on); text.append(el('b', '', q.name), el('i', '', on ? q.on : q.off)); b.append(text, el('em', '', on ? 'On' : 'Off')); b.onclick = () => { m.setWorld(q.id, !on); drawWorld(); }; return b; }), ...(window.TAMARACK_PREVIEW ? [m.tryWeather()] : []));
}
