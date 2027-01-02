// Runs the tests, on GitHub (.github/workflows/tests.yml) or here. Every test file must be in one of the lists below, or nothing runs.
//   node tests/run.mjs rules          every rules test, side by side, as many at once as the machine has processors (AT=1: one after another)
//   node tests/run.mjs phone help     one phone test, with a new server of its own on port 8787
//   node tests/run.mjs phones         every phone test, one after another (slow, only when GitHub is down)
//   node tests/run.mjs list           the phone tests, for GitHub to give each one its own machine
// A test passes only when it ends normally and reports no failure. A test that fails is run once more, and says so if it needed that.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { fileURLToPath } from 'url';

// Rules: no phone and no server. PLAIN ones have nothing but rules, the others need RULES=1.
const PLAIN = ['trips', 'tint', 'pieces', 'west', 'bridge', 'ramps', 'river', 'downtown', 'north', 'east', 'city', 'pavement', 'signs', 'routes', 'streets', 'hitch', 'hard'];
const RULES = ['money', 'naps', 'goals', 'weird', 'traffic', 'weather', 'help', 'hq', 'toss', 'garage', 'shift', 'street', 'voice', 'cargo', 'guide', 'speech', 'facts', 'light', 'rain', 'fade', 'arrival', 'moments', 'tour', 'cars', 'parcels', 'towns', 'fuel'];
// These measure how fast the game is, so nothing else may run beside them. They go first. trips.mjs is here because it uses every processor itself, and NEEDS lists the tests that read what it saved. The long ones start next, so that none is left over at the end.
const ALONE = ['pieces', 'street', 'cargo', 'trips'], LONG = ['tour', 'towns'], NEEDS = ['routes', 'speech', 'guide'];
// Phones: QUIET ones have the one-time questions answered first (quiet.mjs), ASKED ones look at the questions themselves. The longest go first.
const ASKED = ['help', 'clips', 'voice', 'traffic', 'weather', 'street', 'speech'];
const QUIET = ['towns', 'geneseo', 'towns2', 'geneseo2', 'wyanet', 'cities', 'moline', 'toss', 'garage', 'two-phones', 'controls', 'cruise', 'sounds', 'views', 'games', 'trailers', 'free', 'thumb', 'thumb2', 'nearest', 'guide', 'cargo', 'clock', 'jobs', 'corn', 'cars', 'money', 'naps', 'goals', 'weird', 'hq', 'shift', 'facts', 'light', 'rain', 'fade', 'menus', 'arrival', 'moments', 'tour', 'parcels', 'edge', 'fuel'];
// GitHub has 20 machines for about 46 phone tests, so the longest start first, or everybody waits for them at the end.
const EARLY = ['tour', 'speech', 'help', 'guide', 'towns', 'cities', 'moline', 'towns2', 'geneseo', 'geneseo2', 'fade', 'parcels', 'wyanet', 'toss', 'voice', 'thumb2', 'thumb'];
// Not run here: helpers, and the upgrade tests, which need two versions (steps at the top of each file).
const OTHER = ['run', 'drive', 'helpers', 'quiet', 'lastlook', 'screenshots', 'upgrade', 'slot-upgrade', 'save-upgrade'];
// Checks that fail on the live version too. They are always reported, never hidden, but do not stop a push. Take a line out once it is fixed.
const KNOWN = { 'phone clips': ['not two at once'] };

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(HERE), LOGS = process.env.LOGS || path.join(os.tmpdir(), 'tamarack-tests'), GH = !!process.env.GITHUB_ACTIONS;
const wait = ms => new Promise(r => setTimeout(r, ms)), ping = async () => { try { return (await fetch('http://localhost:8787/api/ping', { signal: AbortSignal.timeout(2000) })).ok; } catch { return false; } };
// Shows on the page of the run, and Claude can read it there without the whole log.
const tell = (kind, title, text) => console.log(GH ? `::${kind} title=${title}::${text.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}` : `${kind.toUpperCase()} ${title}: ${text}`);

const files = fs.readdirSync(HERE).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4)), listed = new Set([...PLAIN, ...RULES, ...ASKED, ...QUIET, ...OTHER]);
const lost = [...files.filter(f => !listed.has(f)).map(f => `${f}.mjs is in no list in run.mjs`), ...[...listed].filter(f => !files.includes(f)).map(f => `${f}.mjs is missing`), ...RULES.filter(f => files.includes(f) && !/env\.RULES/.test(fs.readFileSync(path.join(HERE, f + '.mjs'), 'utf8'))).map(f => `${f}.mjs has no rules part`)];
if (lost.length) { tell('error', 'The list of tests is wrong', lost.join('\n')); process.exit(1); }

// Starts a program in its own group, so everything it started can be stopped with it.
const start = (cmd, args, log, env = {}) => { const out = fs.openSync(log, 'w'), p = spawn(cmd, args, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', out, out], detached: true }); p.done = new Promise(r => { p.on('exit', (code, sig) => r(code ?? sig)); p.on('error', e => r(e.message)); }); return p; };
const stop = async p => { try { process.kill(-p.pid, 'SIGTERM'); } catch { /* already gone */ } await Promise.race([p.done, wait(5000)]); try { process.kill(-p.pid, 'SIGKILL'); } catch { /* already gone */ } };

async function server(log) {
  if (await ping()) throw new Error('something else already answers on port 8787, stop it first');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tamarack-db-')), p = start('npx', ['wrangler', 'dev', '--port', '8787', '--persist-to', dir], log, { WRANGLER_SEND_METRICS: 'false' });
  for (let i = 0; i < 120; i++) { if (await ping()) return { stop: async () => { await stop(p); for (let j = 0; j < 40 && await ping(); j++) await wait(250); fs.rmSync(dir, { recursive: true, force: true }); } }; await wait(500); }
  await stop(p); throw new Error('the server did not start:\n' + fs.readFileSync(log, 'utf8').slice(-1500));
}

// What a crashed test was doing: its last good check, the error, and where in the test it happened.
const lastWords = text => { const l = text.trim().split('\n'), good = l.findLast(x => /^ok /.test(x)); return [good && `after "${good.slice(4).trim()}"`, l.find(x => /Error:|exceeded|^\w+\.\w+: /.test(x)), l.find(x => /waiting for locator/.test(x)), l.findLast(x => /tests\/(?!run|helpers)[a-z-]+\.mjs:\d+/.test(x)), ...(l.some(x => /^LAST LOOK/.test(x)) ? l.filter(x => /^LAST LOOK/.test(x)) : l.slice(-3))].filter(Boolean).map(x => x.trim().slice(0, 420)).join('\n'); };

// One try. What the test printed decides, because some of them end with code 0 after a failure.
async function once(kind, name, n) {
  const log = path.join(LOGS, `${kind}-${name}${n > 1 ? '-again' : ''}.log`), t = Date.now(); let srv, code;
  if (kind === 'phone') try { srv = await server(log.replace(/\.log$/, '.server.txt')); } catch (e) { return { passed: false, fails: [], ok: 0, why: e.message, sec: 0 }; }
  const args = [...(kind === 'phone' ? ['--import', './tests/lastlook.mjs'] : []), ...(kind === 'phone' && QUIET.includes(name) ? ['--import', './tests/quiet.mjs'] : []), `tests/${name}.mjs`], p = start(process.execPath, args, log, kind === 'rules' && RULES.includes(name) ? { RULES: '1' } : {});
  code = await Promise.race([p.done, wait(15 * 60000).then(() => 'stopped after 15 minutes')]); await stop(p); await srv?.stop();
  const text = fs.readFileSync(log, 'utf8'), fails = text.split('\n').filter(l => /^FAIL/.test(l)).map(l => l.slice(4).trim()), ok = text.split('\n').filter(l => /^ok /.test(l)).length;
  const ended = name === 'streets' ? code === 0 && ok > 0 : name.startsWith('routes') ? /^fails \d+$/m.test(text) : /^(ALL PASSED|\d+ FAILED)$/m.test(text), said = name === 'streets' ? fails.length : name.startsWith('routes') ? !/^fails 0$/m.test(text) : !/^ALL PASSED$/m.test(text);
  const why = !ended ? `crashed or stopped early (${code})\n${lastWords(text)}` : fails.length || said ? 'failed: ' + (fails.join(' | ') || 'see the log') : code !== 0 ? `ended with code ${code}` : '';
  console.log(`${GH ? '::group::' : '--- '}${kind} ${name}, try ${n}: ${why ? 'NOT passed' : 'passed'}, ${ok} ok, ${fails.length} failed`); console.log(text); if (GH) console.log('::endgroup::');
  return { passed: !why, ended, fails, ok, why, sec: Math.round((Date.now() - t) / 1000) };
}

async function test(kind, name) {
  const known = KNOWN[`${kind} ${name}`] || [], only = r => r.ended && r.fails.length && r.fails.every(f => known.some(k => f.startsWith(k)));
  const a = await once(kind, name, 1); let last = a, again = false; if (!a.passed && !only(a)) { again = true; last = await once(kind, name, 2); }
  const good = last.passed || only(last), id = `${kind} ${name}`, note = [];
  if (again) { note.push(good ? 'needed a second try' : 'failed twice'); tell(good ? 'warning' : 'error', `${id} ${good ? 'passed only on the second try' : 'failed twice'}`, `First try ${a.why}${good ? '' : `\nSecond try ${last.why}`}`); }
  if (only(last)) { note.push('known failure: ' + last.fails.join(' | ')); tell('warning', `${id} has a known failure`, last.fails.join('\n')); }
  return { id, good, ok: last.ok, fails: last.fails, sec: a.sec + (again ? last.sec : 0), note: note.join(', ') };
}

const [what, name] = process.argv.slice(2);
if (what === 'list') { console.log(JSON.stringify([...new Set([...EARLY, ...ASKED, ...QUIET])])); process.exit(0); }
const jobs = what === 'rules' ? (name ? [...(NEEDS.includes(name) ? ['trips'] : []), name] : [...PLAIN, ...RULES]).map(n => ['rules', n]) : what === 'phones' ? [...ASKED, ...QUIET].map(n => ['phone', n]) : what === 'phone' && [...ASKED, ...QUIET].includes(name) ? [['phone', name]] : null;
if (!jobs) { console.log('Use: rules, phone NAME, phones or list'); process.exit(1); }
// help.mjs compares the version with the live one, and quietly leaves that out when it cannot see it.
if (jobs.some(j => j[1] === 'help')) try { execFileSync('git', ['rev-parse', '--verify', 'origin/main'], { cwd: ROOT, stdio: 'ignore' }); } catch { tell('error', 'No live version to compare with', 'Run: git fetch origin main'); process.exit(1); }
fs.mkdirSync(LOGS, { recursive: true }); const done = [], AT = what === 'rules' ? Math.max(1, Number(process.env.AT) || os.availableParallelism()) : 1;
const first = jobs.filter(j => what === 'rules' && ALONE.includes(j[1])), rank = j => { const i = LONG.indexOf(j[1]); return i < 0 ? LONG.length : i; }, rest = jobs.filter(j => !first.includes(j)); if (AT > 1) rest.sort((a, b) => rank(a) - rank(b));
for (const j of first) done.push(await test(...j)); const began = Date.now();
await Promise.all(Array.from({ length: AT }, async () => { while (rest.length) done.push(await test(...rest.shift())); })); // each takes the next test as soon as it is free
if (done.length !== jobs.length) { tell('error', 'Some tests did not run', `${done.length} of ${jobs.length}`); process.exit(1); } if (AT > 1) console.log(`${AT} at once, ${Math.round((Date.now() - began) / 1000)} s`); done.sort((a, b) => jobs.findIndex(j => j.join(' ') === a.id) - jobs.findIndex(j => j.join(' ') === b.id));
const rows = done.map(r => `${r.good ? 'PASSED' : 'FAILED'} ${r.id}: ${r.ok} ok, ${r.fails.length} failed, ${r.sec} s${r.note ? ` (${r.note})` : ''}`), bad = done.filter(r => !r.good).length;
console.log('\n' + rows.join('\n')); console.log(bad ? `${bad} TESTS FAILED` : 'EVERY TEST PASSED'); if (GH) tell('notice', 'Results', rows.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, rows.map(r => `- ${r}`).join('\n') + '\n');
process.exit(bad ? 1 : 0);
