// Badges, the leaderboard, the daily race and the weekly goal. Shared by the phone (solo) and the company server.
// Everything is worked out from counts that only go up. runs, perfect, earned and odo are on the driver, the rest in tally.
// mark holds a copy of the counts from when the day and the week began, so progress is always the count now less the copy.
const MILE = 1609 / 4, HOUR = 36e5, DAY = 24 * HOUR, KEPT = ['runs', 'perfect', 'earned', 'odo'];
const TALLY = ['corn', 'rush', 'early', 'hard', 'blind', 'clean', 'special', 'care', 'weird', 'night', 'wins', 'team', 'best', 'streak', 'secs', 'toss', 'moose']; // toss, moose: cornhole games won against teammates and against the moose. best: most perfect docks in a row. streak: in a row right now. secs: seconds of driving, solo games only
export const PRIZE = { first: 1000, next: 500, week: 5000 };

/* ---------- real days and weeks. A day starts at 4 AM in Princeton, Illinois, the same moment on every phone ---------- */
const wall = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
export function today(now = Date.now()) { // day and week are plain numbers. left and weekLeft: milliseconds until the next one
  const p = Object.fromEntries(wall.formatToParts(now).map(q => [q.type, Number(q.value)])), at = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - 4 * HOUR, day = Math.floor(at / DAY), left = (day + 1) * DAY - at, week = Math.floor((day + 3) / 7); // weeks start on Monday
  return { day, week, left, weekLeft: left + (week * 7 + 3 - day) * DAY };
}

/* ---------- the challenges ---------- */
// n: how many. par: minutes of driving to beat in a solo game.
const RACES = [
  { of: 'runs', n: 3, par: 22, say: 'Deliver 3 loads' }, { of: 'rush', n: 2, par: 15, say: 'Make 2 rush deliveries on time' }, { of: 'odo', n: 25 * MILE, par: 14, say: 'Drive 25 miles' }, { of: 'perfect', n: 2, par: 15, say: 'Get 2 perfect docks' },
  { of: 'corn', n: 2, par: 22, say: 'Haul 2 loads of corn' }, { of: 'clean', n: 3, par: 22, say: 'Deliver 3 loads with no damage' }, { of: 'hard', n: 2, par: 17, say: 'Make 2 hard deliveries' }, { of: 'earned', n: 8000, par: 22, say: 'Earn $8,000 from loads' },
  { of: 'special', n: 2, par: 16, say: 'Deliver 2 special loads: fragile, frozen, extra heavy or weird' }, { of: 'early', n: 3, par: 20, say: 'Deliver 3 loads early' },
];
const WEEKS = [
  { of: 'runs', n: 20, say: n => `Deliver ${n} loads` }, { of: 'odo', n: 180 * MILE, say: n => `Drive ${Math.round(n / MILE)} miles` }, { of: 'perfect', n: 8, say: n => `Get ${n} perfect docks` }, { of: 'earned', n: 50000, say: n => `Earn $${n.toLocaleString('en-US')} from loads` },
  { of: 'clean', n: 16, say: n => `Deliver ${n} loads with no damage` }, { of: 'early', n: 12, say: n => `Deliver ${n} loads early` }, { of: 'hard', n: 6, say: n => `Make ${n} hard deliveries` },
];
export const raceOf = day => RACES[day * 7 % RACES.length]; // goes through all of them before one comes back
export const weekOf = (week, solo) => { const q = WEEKS[week * 3 % WEEKS.length], n = solo ? q.n / 2 : q.n; return { of: q.of, n, say: q.say(n) }; }; // half as much for one driver

/* ---------- badges. rank: 1 green, 2 blue, 3 gold ---------- */
export const BADGES = [
  { id: 'run1', name: 'Rookie Run', say: 'Deliver your first load', of: 'runs', n: 1, rank: 1, art: 'truck' }, { id: 'run10', name: 'Regular', say: 'Deliver 10 loads', of: 'runs', n: 10, rank: 1, art: 'truck' },
  { id: 'run50', name: 'Old Hand', say: 'Deliver 50 loads', of: 'runs', n: 50, rank: 2, art: 'truck' }, { id: 'run200', name: 'Haul of Fame', say: 'Deliver 200 loads', of: 'runs', n: 200, rank: 3, art: 'truck' },
  { id: 'mile100', name: 'Warmed Up', say: 'Drive 100 miles', of: 'odo', n: 100 * MILE, rank: 1, art: 'road' }, { id: 'mile500', name: 'Road Worn', say: 'Drive 500 miles', of: 'odo', n: 500 * MILE, rank: 2, art: 'road' }, { id: 'mile1000', name: 'Thousand Miler', say: 'Drive 1,000 miles', of: 'odo', n: 1000 * MILE, rank: 3, art: 'road' },
  { id: 'dock1', name: 'Bullseye', say: 'Get a perfect dock', of: 'perfect', n: 1, rank: 1, art: 'target' }, { id: 'dock10', name: 'Dock Doctor', say: 'Get 10 perfect docks', of: 'perfect', n: 10, rank: 2, art: 'target' }, { id: 'dock50', name: 'Laser Eyes', say: 'Get 50 perfect docks', of: 'perfect', n: 50, rank: 3, art: 'target' },
  { id: 'row3', name: 'Hot Streak', say: 'Get 3 perfect docks in a row', of: 'best', n: 3, rank: 2, art: 'flame' }, { id: 'row10', name: 'On Fire', say: 'Get 10 perfect docks in a row', of: 'best', n: 10, rank: 3, art: 'flame' },
  { id: 'cash', name: 'Money Truck', say: 'Earn $100,000 from loads', of: 'earned', n: 1e5, rank: 3, art: 'cash' },
  { id: 'corn1', name: 'Corn Fed', say: 'Haul your first load of corn', of: 'corn', n: 1, rank: 1, art: 'corn' }, { id: 'corn10', name: 'Corn King', say: 'Haul 10 loads of corn', of: 'corn', n: 10, rank: 2, art: 'corn' },
  { id: 'rush5', name: 'Lead Foot', say: 'Make 5 rush deliveries on time', of: 'rush', n: 5, rank: 2, art: 'clock' }, { id: 'hard5', name: 'Tight Squeeze', say: 'Make 5 hard deliveries', of: 'hard', n: 5, rank: 2, art: 'box' }, { id: 'blind3', name: 'Blind Faith', say: 'Make 3 blind side deliveries', of: 'blind', n: 3, rank: 3, art: 'eye' },
  { id: 'care3', name: 'Soft Hands', say: 'Deliver 3 fragile loads with no damage', of: 'care', n: 3, rank: 2, art: 'egg' }, { id: 'weird3', name: 'No Questions Asked', say: 'Deliver 3 weird loads', of: 'weird', n: 3, rank: 2, art: 'duck' },
  { id: 'night5', name: 'Night Owl', say: 'Deliver 5 loads after dark', of: 'night', n: 5, rank: 2, art: 'moon' }, { id: 'spots', name: 'Been Everywhere', say: 'Deliver to all 7 depots and the ethanol plant', of: 'spots', n: 8, rank: 2, art: 'pin' },
  { id: 'race1', name: 'Quick Draw', say: 'Win a daily race', of: 'wins', n: 1, rank: 2, art: 'flag' }, { id: 'team1', name: 'Pulling Together', say: 'Help finish a weekly goal', of: 'team', n: 1, rank: 2, art: 'star' },
];

/* ---------- counting ---------- */
// Adds what a driver is missing. A solo game from before this never counted what it earned, so it starts from what is in the bank.
function ready(d) { d.tally ||= {}; d.badges ||= {}; if (!Number.isFinite(d.earned)) d.earned = Math.max(0, d.money || 0); return d; }
export const count = (d, of) => (KEPT.includes(of) ? d[of] : of === 'spots' ? d.tally?.seen?.length : d.tally?.[of]) || 0;
const copy = d => Object.fromEntries([...KEPT, ...TALLY].map(k => [k, count(d, k)]).filter(q => q[1]));
export const since = (d, when, of) => d.mark?.[when] ? Math.max(0, count(d, of) - (d.mark[when][of] || 0)) : 0; // when: 'day' or 'week'
// One finished delivery, for the driver who made it. runs, earned and perfect are counted where the pay is.
export function tallyUp(d, job, p, health, night) {
  const t = ready(d).tally, add = (k, yes) => { if (yes) t[k] = (t[k] || 0) + 1; }, corn = job.kind === 'corn';
  add('corn', corn); add('rush', p.rush > 0); add('early', p.early > 0); add('hard', job.hard); add('blind', job.hard === 'blind'); add('clean', health === 100); add('special', job.type); add('care', job.type === 'fragile' && health === 100); add('weird', job.type === 'weird'); add('night', night);
  if (!corn && job.kind !== 'cars') { t.streak = p.grade.bonus === 250 ? (t.streak || 0) + 1 : 0; t.best = Math.max(t.best || 0, t.streak); }
  if (!t.seen?.includes(job.to)) t.seen = [...t.seen || [], job.to];
}

/* ---------- moving on: a new day or week, and anything just finished ---------- */
// c: { drivers, goals, money }. Changes them and returns what happened, for the pop-ups.
export function advance(c, now = Date.now(), solo = false) {
  const at = today(now), g = c.goals ||= { gifts: 0 }, out = [];
  if (g.day !== at.day) Object.assign(g, { day: at.day, first: null }); if (g.week !== at.week) Object.assign(g, { week: at.week, team: false, past: 0 }); // past: what drivers who quit added this week
  const race = raceOf(g.day), goal = weekOf(g.week, solo);
  for (const d of c.drivers) {
    ready(d); const m = d.mark ||= {}; if (m.on !== g.day) { m.on = g.day; m.day = copy(d); m.done = 0; } if (m.of !== g.week) { m.of = g.week; m.week = copy(d); }
    if (!m.done && since(d, 'day', race.of) >= race.n) { const won = solo ? since(d, 'day', 'secs') <= race.par * 60 : !g.first; m.done = won ? 1 : 2; if (won) { g.first = d.id || 'me'; d.tally.wins = (d.tally.wins || 0) + 1; } const prize = won ? PRIZE.first : PRIZE.next; c.money += prize; out.push({ what: 'race', id: d.id, won, prize }); }
  }
  if (!g.team && teamSum(c) >= goal.n) { g.team = true; g.gifts = (g.gifts || 0) + 1; c.money += PRIZE.week; for (const d of c.drivers) if (since(d, 'week', goal.of) > 0) d.tally.team = (d.tally.team || 0) + 1; out.push({ what: 'week', prize: PRIZE.week }); } // gifts: weird unlocks the company is owed
  for (const d of c.drivers) { const got = BADGES.filter(b => !d.badges[b.id] && count(d, b.of) >= b.n).map(b => b.id); for (const id of got) d.badges[id] = now; if (got.length) out.push({ what: 'badges', id: d.id, got }); }
  return out;
}
export const teamSum = c => { const of = weekOf(c.goals.week).of; return c.drivers.reduce((a, d) => a + since(d, 'week', of), c.goals.past || 0); };
export function quitting(c, d) { if (c.goals) c.goals.past = (c.goals.past || 0) + since(d, 'week', weekOf(c.goals.week).of); }

// A solo game's goals, checked before the server takes them over.
export function carry(d, c, b) {
  const num = (v, most = 1e10) => Math.round(Math.min(most, Math.max(0, Number(v) || 0))), nums = o => Object.fromEntries([...KEPT, ...TALLY].map(k => [k, num(o?.[k])]).filter(q => q[1]));
  if (Number.isFinite(b?.earned)) d.earned = num(b.earned, 1e8); const t = b?.tally; if (!t || typeof t !== 'object') return;
  d.tally = nums(t); if (Array.isArray(t.seen)) d.tally.seen = [...new Set(t.seen.filter(q => typeof q === 'string' && /^[a-z]{2,8}$/.test(q)))].slice(0, 12); d.badges = Object.fromEntries(BADGES.filter(q => b.badges?.[q.id]).map(q => [q.id, num(b.badges[q.id], 1e14)]));
  const m = b.mark, g = b.goals; if (!m || !g) return;
  d.mark = { on: num(m.on), day: nums(m.day), done: num(m.done, 2), of: num(m.of), week: nums(m.week) }; c.goals = { day: num(g.day), first: g.first ? d.id : null, week: num(g.week), team: !!g.team, past: 0, gifts: num(g.gifts, 1000) };
}
