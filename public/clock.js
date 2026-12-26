// The game's own clock and calendar. Time is in game minutes since midnight on Monday, March 1. One real second of driving is one game minute.
export const START = 8 * 60, DAY = 1440;
const FIRST = Date.UTC(2027, 2, 1), DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; // 2027 only sets which day the calendar starts on. The year is never shown.
export const hourOf = m => (m % DAY + DAY) % DAY / 60;
export const timeText = m => { const q = Math.floor((m % DAY + DAY) % DAY), h = Math.floor(q / 60); return `${h % 12 || 12}:${String(q % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const dateText = (m, short = false) => { const d = new Date(FIRST + Math.floor(m / DAY) * 864e5), cut = s => short ? s.slice(0, 3) : s; return `${cut(DAYS[d.getUTCDay()])}, ${cut(MONTHS[d.getUTCMonth()])} ${d.getUTCDate()}`; };
export const lightsOn = m => { const h = hourOf(m); return h < 6.75 || h >= 18.75; };
