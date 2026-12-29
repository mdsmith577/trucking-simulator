// Answers the one-time Living world questions with no before a test's phones open the game, so older tests go straight to driving.
// Use it as: node --import ./tests/quiet.mjs tests/two-phones.mjs. tests/traffic.mjs checks the question itself, so it runs without this.
try {
  const { chromium } = await import('playwright'), launch = chromium.launch.bind(chromium);
  chromium.launch = async o => { const b = await launch(o), open = b.newContext.bind(b); b.newContext = async o => { const c = await open(o); if (!o?.storageState) await c.addInitScript(() => { const k = 'tamarack-haul-1-home'; if (location.origin !== 'null' && !localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ v: 1, last: 0, world: { traffic: false, weather: false, parked: false }, spoken: false, seen: { help: 1 } })); }); return c; }; return b; };
} catch { /* playwright is not needed for the rules */ }
