// Two simulated phones against the real server. Start 'npx wrangler dev --port 8787' first. Needs playwright and Chrome.
import {chromium} from 'playwright';
import { fresh, go } from './helpers.mjs';
const U='http://localhost:8787/';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-proxy-server','--autoplay-policy=no-user-gesture-required']});
const phone=async n=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:.6,serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log(n,'PAGEERR',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()==='error'&&console.log(n,m.text().slice(0,160)));return p};
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};const w=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(p,f,arg,ms=15000)=>{try{await p.waitForFunction(f,arg,{timeout:ms,polling:100});return true}catch{return false}};
const A=await phone('A'),B=await phone('B');
await A.goto(U);await A.waitForFunction('window.rig');
await fresh(A,'nShared');
await A.fill('#fCo','Two Brothers Freight');await A.fill('#fDr','Mike');await A.fill('#fTr','Big Red');await A.click('#sGo');
ok('A company created',await until(A,()=>rig.G.code&&rig.link.up&&!document.querySelector('#board').hidden));await w(300);await A.screenshot({path:'/tmp/d1.png'});
const code=await A.evaluate(()=>rig.G.code);
await B.goto(U+'#'+code);await B.waitForFunction('window.rig');ok('B invite link finds company',await until(B,()=>!document.querySelector('#jWhoBox').hidden));await B.screenshot({path:'/tmp/d2.png'});
await B.click('#jWho .load >> nth=0');await B.fill('#fDr','Dave');await B.fill('#fTr','Blue Jay');await B.click('#paint button >> nth=1');await B.click('#sGo');
ok('B joined',await until(B,()=>rig.link.up&&!document.querySelector('#board').hidden));
ok('both online',await until(A,()=>rig.online.length===2)&&await until(B,()=>rig.online.length===2));
ok('wrong code message',await B.evaluate(async()=>{const r=await fetch('/api/company/ZZZZZZZZ');return (await r.json()).error}));
// race for one load
const id=await A.evaluate(()=>rig.C.offers.home[0].id);
await Promise.all([A,B].map(p=>p.evaluate(i=>rig.link.send({t:'accept',id:i}),id)));await w(1500);
const jobs=await Promise.all([A,B].map(p=>p.evaluate(()=>rig.G.job?.id||null)));ok('same load goes to one driver',jobs.filter(j=>j===id).length===1,JSON.stringify(jobs));
for(const p of [A,B])if(!await p.evaluate(()=>!!rig.G.job)){await p.click('#loads .load >> nth=0')}
await w(800);for(const p of [A,B])if(await p.locator('#pause').isVisible())await p.click('#resume');
ok('both have loads',await until(A,()=>rig.playing&&rig.G.job)&&await until(B,()=>rig.playing&&rig.G.job));
const j=await Promise.all([A,B].map(p=>p.evaluate(()=>({to:rig.G.job.to,bay:rig.G.job.bay}))));ok('no shared bay',!(j[0].to===j[1].to&&j[0].bay===j[1].bay),JSON.stringify(j));
// put both on the road, B 30 m ahead of A
const put=(p,i,o=3)=>p.evaluate(([i,o])=>{const S=rig.S,R=S.EDGES.filter(e=>e.name==='Tamarack Loop').flatMap(e=>e.pts.slice(1)),a=R[i],q=R[i+1],h=Math.atan2(q.x-a.x,q.z-a.z);Object.assign(rig.t,{x:a.x-Math.cos(h)*o,z:a.z+Math.sin(h)*o,h,th:h,v:0,steer:0,gear:1});rig.cam='chase'},[i,o]);
await put(A,40);await put(B,49);await w(1500);
const seen=()=>Promise.all([A.evaluate(()=>{const q=[...rig.mates.values()][0];return{x:q.now.x,z:q.now.z,away:q.away,live:rig.live(q)}}),B.evaluate(()=>({x:rig.t.x,z:rig.t.z,v:rig.t.v}))]);
let s=await seen();ok('A sees B where B is',Math.hypot(s[0].x-s[1].x,s[0].z-s[1].z)<.5&&s[0].live,`${s[0].away.toFixed(0)} m apart`);
// I-74 over Moline: A up on it, B on the ground right below and pointing the same way. Both phones show both of them on the right level
{const level=(p,up)=>p.evaluate(async up=>{const L=await import('/land.js'),W=await import('/west.js'),q=L.beside(W.EXIT2.x-100,14);Object.assign(rig.t,{x:q.x,z:q.z,h:q.h+Math.PI,th:q.h+Math.PI,v:0,steer:0,gear:1});rig.cam='chase';await new Promise(r=>setTimeout(r,400));rig.t.up=up},up);await level(A,1);await level(B,0);await w(2500);
const look=p=>p.evaluate(()=>{const q=[...rig.mates.values()][0];return{me:rig.S.deck(rig.t.x,rig.t.z,rig.t.h,rig.t.up),mate:q.rig.cab.position.y,apart:Math.hypot(q.now.x-rig.t.x,q.now.z-rig.t.z)}}),a=await look(A),b=await look(B);ok('one on I-74 and one below it, and both phones show it so',a.apart<2&&a.me-a.mate>6&&b.mate-b.me>6,`${(a.me-a.mate).toFixed(1)} ${(b.mate-b.me).toFixed(1)}`);await put(A,40);await put(B,49);await w(1500)}
await A.waitForTimeout(400);await A.screenshot({path:'/tmp/d3.png'});
// horn
await B.evaluate(()=>{rig.press.horn=true});const lvl=()=>A.evaluate(()=>[...rig.mates.values()][0].sound.level||0);
await A.mouse.click(300,200);await A.evaluate(()=>document.querySelector('#gas').dispatchEvent(new PointerEvent('pointerdown',{pointerId:1})).valueOf()).catch(()=>{});
await A.touchscreen.tap(790,320);await w(1200);const near=await lvl();await put(B,150);await w(1500);const mid=await lvl();await put(B,330);await w(1500);const far=await lvl();await put(B,150);await w(1200);await B.evaluate(()=>{rig.press.horn=false});await w(1000);
ok('horn fades with distance',near>.5&&mid>0&&mid<near/3&&far<.002,`near ${near.toFixed(2)} ~440m ${mid.toFixed(3)} far ${far}`);ok('horn stops',await lvl()===0);
// drive together: smoothness of what A sees
await put(A,40);await put(B,49);await w(800);await Promise.all([A,B].map(p=>p.evaluate(()=>{rig.press.gas=true})));await w(1500);
const jump=await A.evaluate(()=>new Promise(r=>{const q=[...rig.mates.values()][0];let l=null,back=0,n=0,max=0;const t0=performance.now();const f=()=>{const p=q.now;if(l){const d=(p.x-l.x)*Math.sin(p.h)+(p.z-l.z)*Math.cos(p.h);if(d<-.05)back++;max=Math.max(max,d);n++}l={x:p.x,z:p.z};performance.now()-t0<3000?requestAnimationFrame(f):r({n,back,max})};f()}));ok('smooth, no jumping back',jump.back<=Math.max(1,jump.n*.05)&&jump.max<8,JSON.stringify(jump));
await A.screenshot({path:'/tmp/d4.png'});await Promise.all([A,B].map(p=>p.evaluate(()=>{rig.press.gas=false;rig.t.v=0})));
// CB
await B.evaluate(()=>document.querySelector('#cb').click());await B.screenshot({path:'/tmp/d5.png'});await B.evaluate(()=>document.querySelectorAll('#cbs button')[4].click());ok('CB message',await until(A,()=>/Dave: Nice dock/.test(document.querySelector('#toast').textContent)));
// bump, then not stuck
await B.evaluate(()=>rig.t.v=0);await put(A,40);await put(B,46);await w(1200);await A.evaluate(()=>{rig.press.gas=true});ok('bump stops truck, no cargo damage',await until(A,()=>/bumped/.test(document.querySelector('#toast').textContent))&&await A.evaluate(()=>rig.G.job.health===100));await A.evaluate(()=>{rig.press.gas=false});
// deliver with signal lost on A
const dock=p=>p.evaluate(()=>{const S=rig.S,s=S.SITES.find(q=>q.id===rig.G.job.to),q=S.toWorld(s, (S.PLACES?.[rig.G.job.bay] || { x: S.BAYS[rig.G.job.bay] }).x, (S.PLACES?.[rig.G.job.bay]?.back || 62) - 12.7),h=S.wrap(s.h+Math.PI);Object.assign(rig.t,{x:q.x,z:q.z,h,th:h,v:0,steer:0,gear:-1})});
const m0=await B.evaluate(()=>rig.C.money);
await A.evaluate(()=>{rig.link.stopped=true;rig.link.hang()});await dock(A);ok('A delivers with no signal',await until(A,()=>!rig.G.job&&!!rig.G.pending));await w(300);await A.screenshot({path:'/tmp/d6.png'});ok('board waits',await A.evaluate(()=>document.querySelector('#loads .load').disabled));ok('B sees A offline',await until(B,()=>rig.online.length===1));
const due=await A.evaluate(()=>rig.G.pending.total);
await A.reload();await go(A);ok('paid after reconnect + reload',await until(B,m=>rig.C.money===m,m0+due),`+$${due}`);ok('A settled',await until(A,m=>!rig.G.pending&&rig.G.money===m,m0+due));
await A.evaluate(()=>{for(let i=0;i<3;i++)rig.link.send({t:'deliver',id:'home-0',health:100,side:0,angle:0})});await w(600);ok('never paid twice',await B.evaluate(()=>rig.C.money)===m0+due);
// B delivers while A is away
await A.goto('about:blank');await until(B,()=>rig.online.length===1);await dock(B);ok('B delivers alone',await until(B,()=>!rig.G.job&&!rig.G.pending));await A.goto(U);await go(A);
ok('while you were away',await until(A,()=>/While you were away, Dave/.test(document.querySelector('#bHint').textContent)),await A.evaluate(()=>document.querySelector('#bHint').textContent));
await A.evaluate(()=>document.querySelector('#team').onclick());await w(300);await A.setViewportSize({width:390,height:844});await w(500);await A.screenshot({path:'/tmp/d7.png'});
// same driver from another phone takes over
const C2=await phone('C');await C2.goto(U+'#'+code);await C2.waitForFunction('window.rig');await until(C2,()=>!document.querySelector('#jWhoBox').hidden);await C2.click('text=I am Dave');ok('B restored on a new phone',await until(C2,()=>rig.link.up&&rig.G.driver==='Dave'));ok('old phone told',await until(B,()=>/another phone/.test(document.querySelector('#toast').textContent)));
ok('A still fine',await until(A,()=>rig.online.length===2));
await C2.evaluate(()=>{document.querySelector('#cLeave').click();document.querySelector('#mActs button').click();document.querySelector('#mActs button').click()});ok('leave works',await until(C2,()=>!rig.slot&&!rig.Saves.game(1)));
await A.close();
console.log(bad?`${bad} FAILED`:'ALL PASSED');await b.close();process.exit();
