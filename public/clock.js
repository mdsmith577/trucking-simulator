// The game's own clock and calendar. Time is in game minutes since midnight on Monday, March 1. One real second of driving is one game minute.
export const START = 8 * 60, DAY = 1440;
const FIRST = Date.UTC(2027, 2, 1), DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; // 2027 only sets which day the calendar starts on. The year is never shown.
export const hourOf = m => (m % DAY + DAY) % DAY / 60;
export const timeText = m => { const q = Math.floor((m % DAY + DAY) % DAY), h = Math.floor(q / 60); return `${h % 12 || 12}:${String(q % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const dateText = (m, short = false) => { const d = new Date(FIRST + Math.floor(m / DAY) * 864e5), cut = s => short ? s.slice(0, 3) : s; return `${cut(DAYS[d.getUTCDay()])}, ${cut(MONTHS[d.getUTCMonth()])} ${d.getUTCDate()}`; };
// The light each driver picks for their own phone. It is only the look: pay, rent, traffic, weather and badges stay on game time. Never rename an id. at: the hour a light stays at.
export const LIGHTS = [{ id: 'game', name: 'Game clock', say: 'The light follows the game clock. A full day takes 24 minutes.' }, { id: 'real', name: 'My real time', say: 'Morning, evening or night, like your own clock right now.' }, { id: 'sunrise', name: 'Sunrise', at: 6.6 }, { id: 'day', name: 'Day', at: 13 }, { id: 'sunset', name: 'Sunset', at: 18.6 }, { id: 'night', name: 'Night', at: 22 }];
export const lightOf = id => LIGHTS.find(q => q.id === id) || LIGHTS[0];
export function lightAt(id, m, now = new Date()) { const q = lightOf(id); return q.at ? q.at * 60 : q.id === 'real' ? now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60 : m; } // the time the sky shows, in game minutes
export const lightsOn = m => { const h = hourOf(m); return h < 6.75 || h >= 18.75; };
