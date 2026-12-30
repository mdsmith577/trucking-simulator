// When a phone test crashes, says what each phone had on its screen, because the crash alone rarely tells. The runner adds it with --import. It changes nothing while a test runs.
try {
  const { chromium } = await import('playwright'), launch = chromium.launch.bind(chromium), browsers = []; let over = false;
  chromium.launch = async o => { const b = await launch(o); browsers.push(b); return b; };
  const look = () => ({ screen: [...document.querySelectorAll('body > *')].filter(e => e.id && !e.hidden && e.offsetWidth && e.tagName !== 'CANVAS').map(e => e.id).join(), said: ['#toast', '#jErr', '#sErr', '#gaSay'].map(q => document.querySelector(q)?.textContent).filter(Boolean).join(' / ').slice(0, 160), slot: window.rig?.slot, playing: window.rig?.playing, link: window.rig?.link?.up, code: !!window.rig?.G?.code, hash: location.hash.length, mph: Math.round((window.rig?.t?.v || 0) * 2.24) });
  process.on('uncaughtException', async e => {
    if (over) return; over = true; console.error(e); let n = 0;
    for (const b of browsers) for (const c of b.contexts()) for (const p of c.pages()) { n++; const s = await Promise.race([p.evaluate(look).catch(q => q.message.split('\n')[0]), new Promise(r => setTimeout(() => r('no answer in 5 seconds'), 5000))]); console.error(`LAST LOOK phone ${n}: ${typeof s === 'string' ? s : JSON.stringify(s)}`); }
    process.exit(1);
  });
} catch { /* playwright is not needed for the rules */ }
