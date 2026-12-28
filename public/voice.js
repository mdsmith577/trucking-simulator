// Voice messages on the CB: the limits, which the phone and the server share, and the microphone, which only a phone has.
// The order of things in Mic comes from a test on a real iPhone. See Voice messages in CLAUDE.md before changing it.
export const LONGEST = 10, SHORTEST = 0.7, MOST_BYTES = 150000, KEEP = 7 * 864e5, MOST = 40; // seconds, seconds, bytes, milliseconds, messages waiting in one company
export const CLIPS = 12, CLIP_NAME = 16, CLIP_GAP = 1500; // the soundboard: buttons a driver, letters in a name, and milliseconds of quiet after a clip before the next one
export const KINDS = ['audio/mp4', 'audio/webm']; // iPhones make the first. Every phone can play it
export const kindOf = v => KINDS.find(k => String(v || '').toLowerCase().startsWith(k)) || '';

// Splits the messages waiting on the server. A message { id, from, name, at, secs, kind, key, to } waits for the drivers in to, and goes once they have all heard it, a week has passed, or there are too many.
export function sift(list, drivers, now) {
  const keep = [], gone = [];
  for (const v of list) { v.to = v.to.filter(id => drivers.includes(id)); (v.to.length && now - v.at < KEEP ? keep : gone).push(v); }
  while (keep.length > MOST) gone.push(keep.shift());
  return { keep, gone };
}
export const waitingFor = (list, id) => list.filter(v => v.to.includes(id)).map(({ id, from, name, at, secs }) => ({ id, from, name, at, secs }));

/* ---------- the microphone ---------- */
export const can = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
// iPhones play everything quieter after recording unless the page asks for playback afterwards. Nothing is touched before the first recording, because playback can stop music from another app.
const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* an older phone */ } };
const shut = s => s?.getTracks().forEach(q => q.stop());

export class Mic {
  // quiet(true) silences the game before the microphone opens, quiet(false) brings it back. on: called whenever state changes.
  constructor(quiet, on) { this.quiet = quiet; this.on = on; this.state = ''; this.busy = false; } // state: '' closed, 'wait' opening, 'live' recording
  set(state) { this.state = state; this.on(state); }
  get left() { return this.state === 'live' ? Math.max(0, LONGEST - (performance.now() - this.began) / 1000) : LONGEST; }
  // One recording: { blob, secs }, or null when it was canceled. Throws when the phone will not record, or when it was too short (name Short).
  async record() {
    if (this.busy) return null; this.busy = true; this.dropped = false; let stream, timer; const gaveUp = new Promise(r => { this.giveUp = r; }); this.quiet(true); this.set('wait');
    try {
      session('play-and-record'); const opening = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      stream = await Promise.race([opening, gaveUp]); // opening can hang, so Cancel does not wait for it
      if (this.dropped) { opening.then(s => { shut(s); if (!this.busy) session('playback'); }, () => { /* never opened */ }); return null; }
      const mimeType = KINDS.find(k => MediaRecorder.isTypeSupported(k)), bits = [], rec = this.rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32000 });
      rec.ondataavailable = e => { if (e.data.size) bits.push(e.data); };
      const ended = new Promise((yes, no) => { rec.onstop = yes; rec.onerror = e => no(e.error || new Error('recorder')); });
      for (const q of stream.getTracks()) q.onended = () => this.send(); // a phone call took the microphone
      rec.start(); this.began = performance.now(); this.set('live'); timer = setTimeout(() => this.send(), LONGEST * 1000);
      await ended; const secs = Math.min(LONGEST, (performance.now() - this.began) / 1000);
      if (this.dropped) return null; if (secs < SHORTEST || !bits.length) throw Object.assign(new Error('Too short'), { name: 'Short' });
      return { blob: new Blob(bits, { type: kindOf(rec.mimeType || bits[0].type) || KINDS[0] }), secs: Math.round(secs * 10) / 10 };
    } finally { clearTimeout(timer); shut(stream); this.rec = null; session('playback'); this.busy = false; this.quiet(false); this.set(''); }
  }
  send() { if (this.rec?.state === 'recording') this.rec.stop(); }
  cancel() { if (!this.busy) return; this.dropped = true; if (this.rec) this.send(); else this.giveUp(); } // still opening: record() ends now, and a microphone that opens late is closed at once
}
