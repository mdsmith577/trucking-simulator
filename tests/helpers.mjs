// Steps the phone tests share.
// From the home screen, opens the first empty slot and picks nSolo, nShared or nJoin.
export async function fresh(p, what) {
  await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden);
  await p.click('.slot.empty .go >> nth=0'); await p.waitForFunction(id => !document.querySelector('#' + id).disabled, what); await p.click('#' + what);
}
// Fills in the names. A new driver is then offered the first lesson, and this says no, unless offer is true and the test looks at it.
export async function setup(p, co, driver, truck, offer = false) { if (co) await p.fill('#fCo', co); await p.fill('#fDr', driver); await p.fill('#fTr', truck); await p.click('#sGo'); if (offer) return; await p.waitForFunction(() => ['offer', 'board', 'pause'].some(s => !document.querySelector('#' + s).hidden) || rig.playing); if (await p.evaluate(() => !document.querySelector('#offer').hidden)) await p.click('#ofNo'); }
// Opens the last game from the home screen.
export async function go(p) { await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden); await p.click('#hGo'); }
