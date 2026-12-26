// Takes game screenshots into /tmp. Argument: JSON list of [x, z, heading, depot, camera], in meters from Main and Peru.
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';
const dir='public',mt={html:'text/html',js:'text/javascript',woff2:'font/woff2',png:'image/png',webmanifest:'application/json'};
http.createServer((q,r)=>{const f=dir+(q.url==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[f.split('.').pop()]});r.end(fs.readFileSync(f))}).listen(8124);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const p=await(await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message,e.stack.split('\n')[1]));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,300)));
await p.addInitScript(()=>{localStorage['tamarack-haul-1']=JSON.stringify({company:'Two Brothers Freight',driver:'Mike',truckName:'Red',paint:'#c8322b',money:3210,runs:3,perfect:2,at:'home',job:null,truck:null,assist:'easy',sound:false,seen:{start:1,back:1}})});
await p.goto('http://localhost:8124/');await p.waitForFunction('window.rig',null,{timeout:60000});await p.click('#hGo');await p.waitForTimeout(800);await p.evaluate('window.rigHold=true');await p.screenshot({path:'/tmp/w0.png'});
await p.evaluate(()=>{const G=rig.G;[...document.querySelectorAll('#loads .load')].at(-1).click()});
const V=JSON.parse(process.argv[2]);let i=1;for(const [x,z,h,job,cam] of V){await p.evaluate(([x,z,h,job,cam])=>{const S=rig.S;Object.assign(rig.t,{x:S.TOWN.x+x,z:S.TOWN.z+z,h,th:h,v:0,steer:0});rig.G.job={...rig.G.job,to:job||'grain',bay:1};rig.cam=cam||'chase';rig.render(0);rig.render(0)},[x,z,h,job,cam]);await p.screenshot({path:`/tmp/w${i++}.png`})}
const info=await p.evaluate(()=>{rig.render(0);return rig.info?.()});console.log(JSON.stringify(info||''));
await p.evaluate(()=>document.querySelector('#map').click());await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wa.png'});await p.click('#aZoom');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wb.png'});await b.close();process.exit();
