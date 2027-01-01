// Fingers, the mouse and the keyboard. What each finger is doing is worked out here, and main.js says what a button does.
import * as S from './sim.js';
const $ = id => document.getElementById(id);
export const keys = {}, thumb = { on: false, value: 0 }, press = { gas: false, brake: false, horn: false }, fingers = new Map(); // fingers on the screen, oldest first, and what each one is doing
// Dragging the open part of the screen looks around. It eases back when let go.
export const gaze = { on: false, id: null, x: 0, y: 0, yaw: 0, tilt: 0, fromYaw: 0, fromTilt: 0 };
// The screens that are dragged (the full map, the garage, the drawing pad, headquarters, the patio) keep their own fingers, and iOS does not always say that one has lifted.
// So mind lets go of a finger that cannot be there any more. held: the fingers the screen knows, as [id, x, y]. drop: let go of one, without counting it as a tap.
const minded = new Set();
export const dropFingers = () => { for (const clear of minded) clear(); }; // a screen opened or closed, or the app went away
export function mind(el, held, drop) {
  const clear = () => { for (const [id] of held()) drop(id); }; minded.add(clear); let later = 0;
  const match = list => { // more fingers known than the phone lists on this screen: keep the ones nearest to a listed one
    const left = held(), keep = new Set(); if (left.length <= list.length) return;
    for (const [x, y] of list) { let best = null, gap = Infinity; for (const q of left) { const d = Math.hypot(q[1] - x, q[2] - y); if (!keep.has(q[0]) && d < gap) { gap = d; best = q[0]; } } if (best !== null) keep.add(best); }
    for (const [id] of left) if (!keep.has(id)) drop(id);
  };
  const listed = e => [...e.touches].filter(q => el.contains(q.target)).map(q => [q.clientX, q.clientY]);
  el.addEventListener('pointerdown', e => { clearTimeout(later); if (e.isPrimary) clear(); }, true); // the first finger on the screen: any other one is left over
  document.addEventListener('touchstart', e => { clearTimeout(later); match(listed(e)); }, { capture: true, passive: true });
  for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, e => { const list = listed(e); clearTimeout(later); later = setTimeout(() => match(list), 80); }, { capture: true, passive: true }); // a little later, so a lift that does arrive comes first
  el.addEventListener('lostpointercapture', e => { if (e.pointerType === 'touch') setTimeout(() => drop(e.pointerId), 50); else drop(e.pointerId); });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) dropFingers(); }); addEventListener('pagehide', dropFingers);
// Starts listening. game: what main.js hands over: playing, cam and manual as they are now, and what each button does.
export function feel(game) {
  const pad = $('pad'), view = $('view'), PEDALS = ['gas', 'brake', 'horn'];
  const THROW = 72, grab = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* already lifted */ } };
  const pedal = (id, v) => { if (press[id] !== v) { press[id] = v; $(id).classList.toggle('on', v); } };
  // Past full turn the center follows the thumb, so sliding back responds right away.
  const turn = (f, x) => { f.x = S.clamp(f.x, x - THROW, x + THROW); f.value = (x - f.x) / THROW; };
  const lookFrom = (id, x, y) => Object.assign(gaze, { on: true, id, x, y, fromYaw: gaze.yaw, fromTilt: gaze.tilt });
  const lookTo = (x, y) => { const far = Math.min(innerWidth, 900), wide = game.cam === 'cab' ? 2.3 : Math.PI; gaze.yaw = S.clamp(gaze.fromYaw + (x - gaze.x) / far * 5, -wide, wide); gaze.tilt = S.clamp(gaze.fromTilt + (y - gaze.y) / innerHeight * 1.2, -0.45, 0.45); };

  // Touch. Every touch event lists all fingers on the screen, and everything held is worked out again from that list.
  // So no control depends on hearing about its own finger: a lost end lets go, and a finger that was missed or dropped is picked up on its next move.
  const nearPedal = (x, y) => { // a thumb that lands just beside a pedal, or between it and the edge of the screen, still counts
    let best = null, gap = 18; const low = $('brake').getBoundingClientRect(), corner = x > low.left && y > low.top;
    for (const id of PEDALS) { const q = $(id).getBoundingClientRect(); if (!q.width) continue; const d = Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom)); if (d < gap || (corner && !best)) { best = id; gap = d; } }
    return best;
  };
  let drove = false; // whether this touch began while driving: Leave opens a menu, and iOS would then click what is under the finger
  let tapped = null; // a top button, CB message or lesson button under a fresh finger. It is pressed at the end of read, because it can leave the driving screen
  const job = (q, fresh) => {
    const el = q.target.nodeType === 1 ? q.target : q.target.parentElement;
    if (el?.closest('#gear')) { if (fresh && !game.quiet) game.shift(); return 'none'; } // faded: the first tap only shows it, so a stray thumb never lands in reverse
    { const b = el?.closest('#shifter')?.getBoundingClientRect(); if (b) { if (fresh) game.lever(q.clientY < b.y + b.height / 2 ? 1 : -1); return 'none'; } }
    if (el?.closest('#beam')) { if (fresh) game.flip(); return 'none'; }
    if (el?.closest('#blinks')) { if (fresh) game.blinkBy(el.closest('button')?.id); return 'none'; }
    if (el?.closest('#boost')) { if (fresh) game.fire(); return 'none'; }
    if (el?.closest('#cruise')) { if (fresh) game.setCruise(); return 'none'; }
    if (el?.closest('#acts')) { if (fresh) game.act(el.closest('button')?.dataset.do); return 'none'; }
    const top = el?.closest('#tools > *, #cbs button, #facts, #refuel button, #coach button, #mic button, #tEnd'); if (top) { if (fresh) tapped = top; return 'none'; }
    if (el?.closest('#tools, #cbs') || !(el === view || el?.closest('#hud'))) return 'none';
    const own = el.closest('.pedal'); if (own) return own.id;
    if (pad.contains(el)) return 'wheel';
    return nearPedal(q.clientX, q.clientY) || (el === view && game.mayLook() ? 'look' : 'none');
  };
  // The quiet screen (fade.js). A tap on the road or on any button brings the faded ones back. The wheel, Gas, Brake and the two shift arrows never do, and neither does a drag to look around.
  const wakes = (target, job) => {
    const el = target.nodeType === 1 ? target : target.parentElement; if (job === 'horn') return 'button'; if (!(el === view || el?.closest('#hud')) || job === 'wheel' || job === 'gas' || job === 'brake' || el.closest('#shifter')) return '';
    return el.closest('button, #map, #facts') ? 'button' : 'road';
  };
  const read = e => {
    const all = [...e.touches]; for (const [id, f] of fingers) if (!all.some(q => q.identifier === id)) { fingers.delete(id); if (f.tap && game.playing && e.type === 'touchend' && e.timeStamp - f.from < 400) game.wake(); }
    if (!game.playing) return;
    for (const q of all) {
      let f = fingers.get(q.identifier); if (f?.tap && Math.hypot(q.clientX - f.at[0], q.clientY - f.at[1]) > 12) f.tap = false;
      if (!f) { const fresh = e.type === 'touchstart'; f = { job: job(q, fresh), x: q.clientX, value: 0, tap: false, at: [q.clientX, q.clientY], from: e.timeStamp }; fingers.set(q.identifier, f); if (fresh) { const what = wakes(q.target, f.job); if (what === 'button') game.wake(); else f.tap = what === 'road'; } if (f.job === 'look') lookFrom(q.identifier, q.clientX, q.clientY); }
      if (f.job === 'wheel') turn(f, q.clientX); else if (f.job === 'look' && gaze.id === q.identifier) lookTo(q.clientX, q.clientY);
    }
    const held = [...fingers.values()], wheel = held.findLast(f => f.job === 'wheel'); // the newest thumb steers. If it lifts, one still down takes over.
    thumb.on = !!wheel; thumb.value = wheel ? wheel.value : 0; for (const id of PEDALS) pedal(id, held.some(f => f.job === id));
    if (gaze.on && !fingers.has(gaze.id)) { gaze.on = false; gaze.id = null; }
    if (tapped) { const el = tapped; tapped = null; el.click(); }
  };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) document.addEventListener(n, e => { drove = game.playing; read(e); if (game.playing && n !== 'touchmove') game.wakeSound(); }, { capture: true, passive: true });
  document.addEventListener('touchmove', e => { if (game.playing && e.cancelable) e.preventDefault(); }, { passive: false }); // no page scroll or zoom while driving

  // Mouse, for playing on a computer
  const mouse = (el, down, move, up) => {
    let on = null; el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; on = e.pointerId; down(e); grab(el, e); game.wakeSound(); });
    el.addEventListener('pointermove', e => { if (on === e.pointerId) move(e); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => { if (on === e.pointerId) { on = null; up(e); } });
  };
  const hand = { x: 0, value: 0 };
  mouse(pad, e => { hand.x = e.clientX; hand.value = 0; thumb.on = true; thumb.value = 0; }, e => { turn(hand, e.clientX); if (thumb.on) thumb.value = hand.value; }, () => { thumb.on = false; thumb.value = 0; });
  for (const id of PEDALS) mouse($(id), () => pedal(id, true), () => {}, () => pedal(id, false));
  mouse(view, e => { if (game.mayLook()) lookFrom('mouse', e.clientX, e.clientY); }, e => { if (gaze.on) lookTo(e.clientX, e.clientY); }, () => { gaze.on = false; gaze.id = null; });
  // Stops the iOS magnifier and text selection on a long press, and the late click iOS would add after a button was already pressed by read.
  for (const el of [$('view'), $('hud')]) el.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  for (const id of ['coach', 'mic']) $(id).addEventListener('touchstart', e => { if (drove && e.cancelable) e.preventDefault(); }, { passive: false }); // over a menu it works like any other button
  addEventListener('blur', game.letGo);
  { let from = null; addEventListener('pointerdown', e => { from = e.pointerType !== 'touch' && game.playing && !pad.contains(e.target) ? [e.clientX, e.clientY, wakes(e.target, e.target.closest?.('.pedal')?.id)] : null; }, true); addEventListener('pointerup', e => { if (from?.[2] && Math.hypot(e.clientX - from[0], e.clientY - from[1]) <= 12) game.wake(); from = null; }, true); }
  $('gear').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' && !game.quiet) game.shift(); });
  for (const [id, way] of [['shUp', 1], ['shDown', -1]]) { $(id).addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.lever(way); }); $(id).addEventListener('click', e => { if (e.detail === 0) game.lever(way); }); }
  $('blinks').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.blinkBy(e.target.closest('button')?.id); }); $('blinks').addEventListener('click', e => { if (e.detail === 0) game.blinkBy(e.target.closest('button')?.id); });
  $('beam').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.flip(); }); $('beam').addEventListener('click', e => { if (e.detail === 0) game.flip(); });
  $('boost').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.fire(); }); $('boost').addEventListener('click', e => { if (e.detail === 0) game.fire(); });
  $('cruise').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.setCruise(); }); $('cruise').addEventListener('click', e => { if (e.detail === 0) game.setCruise(); });
  $('acts').addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') game.act(e.target.closest('button')?.dataset.do); });
  $('acts').addEventListener('click', e => { if (e.detail === 0) game.act(e.target.closest('button')?.dataset.do); });
  $('gear').addEventListener('click', e => { if (e.detail === 0) game.shift(); });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (/^(Arrow|Space)/.test(e.code) && game.playing) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (!game.playing) return; if (game.touring && e.code !== 'Escape') return; if (e.code === 'KeyR') game.shift(); if (e.code === 'Period' && game.manual) game.lever(1); if (e.code === 'Comma' && game.manual) game.lever(-1); if (e.code === 'KeyC') game.nextCam(); if (e.code === 'KeyI') game.showFacts(); if (e.code === 'KeyL') game.flip(); if (e.code === 'KeyX') game.setCruise(); if (e.code === 'KeyB') game.fire(); if (e.code === 'KeyQ') game.blinkBy('blinkL'); if (e.code === 'KeyE') game.blinkBy('blinkR'); if (e.code === 'KeyZ') game.blinkBy('hazard'); if (e.code === 'Escape') game.openPause(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
}
