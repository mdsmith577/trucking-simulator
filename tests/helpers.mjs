// Steps the phone tests share.
// From the home screen, opens the first empty slot and picks nSolo, nShared or nJoin.
export async function fresh(p, what) {
  await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden);
  await p.click('.slot.empty .go >> nth=0'); await p.waitForFunction(id => !document.querySelector('#' + id).disabled, what); await p.click('#' + what);
}
export async function setup(p, co, driver, truck) { if (co) await p.fill('#fCo', co); await p.fill('#fDr', driver); await p.fill('#fTr', truck); await p.click('#sGo'); }
// Opens the last game from the home screen.
export async function go(p) { await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden); await p.click('#hGo'); }
