// Steps the phone tests share.
// Opens the list of games on the home screen, behind Games and more.
export async function list(p) { await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden); if (await p.evaluate(() => document.querySelector('#hAll')?.hidden)) await p.click('#hMore'); }
// From the home screen, opens the first empty slot and picks nSolo, nShared or nJoin.
export async function fresh(p, what) {
  await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden);
  await list(p); await p.click('.slot.empty .go >> nth=0'); await p.waitForFunction(id => !document.querySelector('#' + id).disabled, what); await p.click('#' + what);
}
// Fills in the names. A new driver is then offered the first lesson, and this says no, unless offer is true and the test looks at it.
export async function setup(p, co, driver, truck, offer = false) { if (co) await p.fill('#fCo', co); await p.fill('#fDr', driver); await p.fill('#fTr', truck); await p.click('#sGo'); if (offer) return; await p.waitForFunction(() => ['offer', 'board', 'pause'].some(s => !document.querySelector('#' + s).hidden) || rig.playing); if (await p.evaluate(() => !document.querySelector('#offer').hidden)) await p.click('#ofNo'); }
// Opens the last game from the home screen, and waits until it is open: the picture fades first.
export async function go(p) { await p.waitForFunction(() => window.rig && !document.querySelector('#home').hidden); await p.click('#hGo'); await p.waitForFunction(() => rig.slot > 0); }
// Opens the pause screen of a solo game until Play with a teammate is on it. The game leaves that button out until the server has answered once, and a fast phone gets there first.
export async function seeTeam(p) { await p.waitForFunction(() => { rig.openPause(); return !document.querySelector('#team').hidden; }, null, { polling: 100 }); }
