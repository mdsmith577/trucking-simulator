// Drives the 7th/8th and 9th/10th loops and turns around in every cul-de-sac. Run: node tests/streets.mjs
const S=await import('../public/sim.js');const dt=1/60;S.scenery();
const W=(x,z)=>({x:S.TOWN.x+x,z:S.TOWN.z+z});
function follow(t,pts,v,name){let hit=[],i=0,k=0;while(i<pts.length&&k++<60*240){const p=pts[i];if(Math.hypot(p.x-t.x,p.z-t.z)<7){i++;continue}const e=S.wrap(Math.atan2(p.x-t.x,p.z-t.z)-t.h),r=S.step(t,{steer:S.clamp(-e*1.9,-1,1),gas:t.v<v?1:0,brake:t.v>v+1?1:0},dt,true);if(r){hit.push([r.hit||'jack',t.x-S.TOWN.x|0,t.z-S.TOWN.z|0]);if(hit.length>30)break}}console.log(i>=pts.length?'ok  ':'FAIL',name,(k/60|0)+'s','bumps',hit.length,hit[0]||'');return t}
const E=n=>S.EDGES.filter(e=>e.name===n);
const start=(a,b)=>{const h=Math.atan2(b.x-a.x,b.z-a.z);return{x:a.x,z:a.z,h,th:h,v:0,steer:0,gear:1,load:.6}};
const lane=(x,z)=>W(x,z);
for(const [n,a,b] of [['7th > 8th loop',680,736],['8th > 7th loop',736,680],['9th > 10th loop',792,848]]){const z=n[0]==='9'?160:110;follow(start(W(a-70*Math.sign(b-a),0),W(a,0)),[W(a-14*Math.sign(b-a),0),W(a,14),W(a,z*.55),W(a,z-16),W((a+b)/2,z+1),W(b,z-16),W(b,z*.4),W(b,12)],3.6,n)}
for(const e of S.EDGES.filter(e=>e.kind==='local'&&(e.a.edges.length===1||e.b.edges.length===1))){const pts=e.b.edges.length===1?e.pts:[...e.pts].reverse();const end=pts.at(-1),pr=pts.at(-4)||pts[0],f=Math.atan2(end.x-pr.x,end.z-pr.z),c=(a,r)=>({x:end.x+Math.sin(f+a)*r,z:end.z+Math.cos(f+a)*r});
 let best=null;const q=pts.filter((_,i)=>i%2===0&&i>2);const ring=[c(Math.PI*.75,14),c(.5*Math.PI,14.5),c(.2*Math.PI,14.5),c(-.1*Math.PI,14.5),c(-.4*Math.PI,14.5),c(-.7*Math.PI,14)];
 follow(start(pts[2],pts[5]||pts[4]),[...q.slice(1,-4),...ring,...[...q].reverse().slice(4,-2)],3.2,e.name+' in, around, out '+(e.len|0)+'m')}
