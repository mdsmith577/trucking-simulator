// Drives a truck between every pair of depots. Run: node tests/routes.mjs
const t0=performance.now();const S=await import('../public/sim.js');const L=await import('../public/loads.js');console.log('load ms',performance.now()-t0|0);const t1=performance.now();const C=S.scenery();console.log('scenery ms',performance.now()-t1|0,'houses',C.HOUSES.length,'shops',C.SHOPS.length,'trees',C.TREES.length,'farms',C.FARMS.length,'ends',C.STOPS.length);
for(const s of S.SITES)console.log(s.id,s.e.name,'spawn',S.hits(S.newTruck(s.id)),S.hits(S.newTruck(s.id,-6)),S.hits(S.newTruck(s.id,6)));
const dt=1/60;let fails=0,tot=0;
for(const a of S.ALL)for(const b of S.ALL)if(a!==b){const t=S.newTruck(a.id);let k=0,hit={},turns=[],lt='',stuck=0;
 while(k++<60*900){const r=S.route(t,b);if(r.left<30&&Math.hypot(b.x-t.x,b.z-t.z)<45)break;if(r.turn&&r.turn.in<60&&r.turn.on+r.turn.side!==lt){lt=r.turn.on+r.turn.side;turns.push(r.turn.side[0]+' '+r.turn.on)}
  const inY=S.inYard(t.x,t.z)===a&&S.toLocal(a,t.x,t.z).z>9&&!a.thru,w=inY?S.toWorld(a,0,2):r.aim,err=S.wrap(Math.atan2(w.x-t.x,w.z-t.z)-t.h),v=inY?4:Math.min(20,r.turn?3.6+Math.max(0,r.turn.in-14)*.28:20)*(Math.abs(err)>.5?.4:1);
  const x=S.step(t,{steer:S.clamp(-err*1.8,-1,1),gas:t.v<v?1:0,brake:t.v>v+1?1:0},dt,true);if(x){hit[x.hit||'jack']=(hit[x.hit||'jack']||0)+1;hit.at=[t.x-S.TOWN.x|0,t.z-S.TOWN.z|0];if(++stuck>40){break}}}
 const ok=k<54000&&stuck<=40;if(!ok)fails++;tot+=k/60;console.log(ok?'ok  ':'FAIL',a.id,'>',b.id,(S.roadBetween(a,b)|0)+'m',(k/60|0)+'s',JSON.stringify(hit),turns.join(' | '))}
console.log('fails',fails);
