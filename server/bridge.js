
// ===== Server bridge: appended to the game script when it runs headless in Node =====
// Function declarations here replace the page's drawing, sound and HUD code with no-ops,
// so only the match rules run. MPX is the server's handle on one match.
function ui(){} function render(){} function loop(){} function sfx(){} function toast(){} function flash(){} function alertMe(){}
function buildTerrainHi(){} function closeMenu(){} function renderMenu(){} function tutCheck(){} function tutShow(){}
let MPX_skins=[],MPX_custom=null;
let MPX_ev=[],MPX_over=null,MPX_uid=1,MPX_n=0,MPX_lastP=[];
const MPX_last=new Map(),MPX_prev={};
function addGold(p,n,x,y){p.gold+=n;MPX_ev.push(['g',p.id,Math.round(n),x,y])}
function end(leader){g.over=true;MPX_over={leader:leader?leader.id:-1}}
function MPX_rle(a){const out=[];let v=a[0],c=1;for(let i=1;i<a.length;i++){if(a[i]===v)c++;else{out.push(v,c);v=a[i];c=1}}out.push(v,c);return out}
function MPX_enc(v){
 if(typeof v==='number')return Number.isInteger(v)?v:Math.round(v*100)/100;
 if(v===null||typeof v!=='object')return v;
 if(Array.isArray(v))return v;
 if(v instanceof Set||v instanceof Map)return undefined;
 if(v._u&&v.tile!==undefined&&v.type)return{$r:v._u};
 const o={};for(const k in v){const x=v[k];if(x===null||typeof x!=='object')o[k]=x}return o;
}
const MPX_SKIP={pulse:1,L:1,stops:1,eco:1,rr:1,si:1};
function MPX_list(name,arr,full){
 const ids=[],d={},seen=new Set();
 for(const o of arr){
  if(!o._u)o._u=MPX_uid++;ids.push(o._u);seen.add(o._u);
  let last=MPX_last.get(o._u);if(!last){last={};MPX_last.set(o._u,last)}
  let out=null;
  for(const k in o){
   if(k[0]==='_'||MPX_SKIP[k])continue;let v=o[k];if(typeof v==='function')continue;
   if(k==='cd'&&typeof v==='number')v=Math.ceil(v/500)*500;
   if(!full){if(last[k]===v)continue;last[k]=v}
   const e=MPX_enc(v);if(e!==undefined)(out||(out={}))[k]=e;
  }
  if(out)d[o._u]=out;
 }
 if(!full){const pv=MPX_prev[name];if(pv)for(const id of pv)if(!seen.has(id))MPX_last.delete(id);MPX_prev[name]=seen}
 return{ids,d};
}
function MPX_snap(full){
 const o=[];
 if(!full){const s=new Set(changed);changed=[];for(const i of s)o.push(i,owner[i])}
 const Pd={};
 P.forEach((p,k)=>{const v=[Math.round(p.troops),Math.round(p.gold),p.alive?1:0,p.placed?1:0,UPG_KEYS.map(u=>upLv(p,u)).join(''),p.sp|0,SK_KEYS.filter(k=>skHas(p,k)).join('')],key=v.join();if(full||MPX_lastP[k]!==key){if(!full)MPX_lastP[k]=key;Pd[k]=v}});
 const L={};for(const[n,a]of[['units',units],['boats',boats],['missiles',missiles],['drones',drones],['ships',ships],['subs',subs],['warships',warships]])L[n]=MPX_list(n,a,full);
 const T=[];for(const t of trains){if(!t._u)t._u=MPX_uid++;if(t.L&&t.L.f&&t.L.s&&t.L.f._u&&t.L.s._u)T.push([t._u,t.L.f._u,t.L.s._u,Math.round(t.pos*100)/100])}
 let ev=[];
 if(!full){for(const b of blasts)MPX_ev.push(['b',Math.round(b.x*10)/10,Math.round(b.y*10)/10,b.r,b.air?1:0,b.own===undefined?-1:b.own,b.sf||0,Math.round(b.dT||0),b.ix||0,b.iy||0]);blasts=[];ev=MPX_ev;MPX_ev=[]}
 return{t:g.t,pick:g.pick?1:0,o,P:Pd,L,T,ev,A:attacks.map(A=>[A.a,A.t,Math.round(A.troops)])};
}
globalThis.MPX={
 maps:()=>MAPS.map(m=>m.id),
 // n human players; names and cols are arrays of length n
 setup(n,names,cols,mapId,custom){
  MPX_custom=custom||null;globalThis.MF_CUSTOM_MAP=custom?customFrom(custom):null;
  MPX_n=n;const idx=Math.max(0,MAPS.findIndex(m=>m.id===mapId)),r0=Math.random;let first=true;
  Math.random=()=>{if(first){first=false;return(idx+.5)/MAPS.length}return r0()};
  init.used=true;battleN=n-1;try{init()}finally{battleN=0;Math.random=r0}
  for(let k=0;k<n;k++){P[k].name=names[k];P[k].npc=false;P[k].bot=false;PAL[k]=cols[k]}
  g.stats={built:{},missiles:0,intercepts:0,hits:0,trains:0,trainGold:0,elims:0};g.limit=MPX.limit;
  changed=[];MPX_over=null;
  globalThis.MF_CUSTOM_MAP=null;
  return{map:curMap.id,W,H,players:P.length};
 },
 limit:15*60*1000, // overwritten by the server (MATCH_MINUTES)
 spawn(pid,i){
  const p=P[pid];if(!g.pick)return'The match has already started.';if(!p||pid>=MPX_n)return'x';if(p.placed)return'You already picked a start.';
  if(!Number.isInteger(i)||i<0||i>=W*H||owner[i]!==NEUTRAL)return'Pick open land.';
  const x=i%W,y=(i/W)|0;
  for(let k=0;k<MPX_n;k++){const q=P[k];if(q.placed&&q.tiles&&Math.hypot(q.sx/q.tiles-x,q.sy/q.tiles-y)<16)return'Too close to another player. Pick somewhere else.'}
  spawnDisc(p,x,y);return'';
 },
 allPlaced(){for(let k=0;k<MPX_n;k++)if(!P[k].placed)return false;return true},
 begin(){
  const spots=[];for(let k=0;k<MPX_n;k++){const q=P[k];if(q.placed&&q.tiles)spots.push([q.sx/q.tiles,q.sy/q.tiles])}
  const minD=Math.max(18,Math.sqrt(landTotal/Math.max(1,MPX_n+GREYS*.6))*.55);
  for(let k=0;k<MPX_n;k++){const p=P[k];if(p.placed)continue;
   for(let pass=0;pass<2&&!p.placed;pass++){const dd=pass?12:minD;
    for(let t=0;t<8000;t++){const j=Math.floor(Math.random()*W*H);if(owner[j]!==NEUTRAL||terr[j]!==0)continue;const jx=j%W,jy=(j/W)|0;if(spots.some(([a,b])=>(a-jx)**2+(b-jy)**2<dd*dd))continue;spawnDisc(p,jx,jy);spots.push([jx,jy]);break}}}
  const gD=minD*.6;let gp=0;
  for(let t=0;t<12000&&gp<GREYS;t++){const j=Math.floor(Math.random()*W*H);if(owner[j]!==NEUTRAL||terr[j]===1)continue;const jx=j%W,jy=(j/W)|0;if(spots.some(([a,b])=>(a-jx)**2+(b-jy)**2<gD*gD))continue;spawnDisc(P[BOTS+1+gp],jx,jy);spots.push([jx,jy]);gp++}
  g.pick=false;g.watch=true;g.battle=true;
 },
 step(){
  if(!g||g.over||g.pick)return;
  attacks=attacks.filter(A=>{const go=stepAttack(A,1);if(!go&&P[A.a].alive)P[A.a].troops+=Math.max(0,A.troops);return go});
  stepMilitary(TICK);stepEconomy(TICK);tick();
 },
 cmd(pid,c){
  const p=P[pid];if(!p||pid>=MPX_n||!c||typeof c!=='object')return{r:'x'};
  if(g.pick||g.over)return{r:'The match is not running.'};if(!p.alive)return{r:'You are out of this match.'};
  const f=Math.max(.05,Math.min(1,+c.f||.2)),i=c.i;
  if(c.t==='up')return{r:buyUpgrade(p,String(c.k))};
  if(c.t==='sk')return{r:buySkill(p,String(c.k))};
  if(c.t==='atk'){const o=c.o;if(o!==NEUTRAL&&(!Number.isInteger(o)||o<0||o>=P.length||o===pid||!P[o].alive))return{r:'far'};return{r:startAttack(p,o,p.troops*f)}}
  if(c.t==='dctl'){const d=Number.isInteger(c.k)?drones[c.k]:undefined;return{r:droneCtl(p,d,{man:c.man===undefined?undefined:!!c.man,st:c.st===undefined?undefined:+c.st,dv:!!c.dv})}}
  if(!Number.isInteger(i)||i<0||i>=W*H)return{r:'x'};
  if(c.t==='boat'){SEND=f;const n=boats.length,r=launchBoat(p,i);return{r,x:!r&&boats.length>n?boats[boats.length-1].troops:0}}
  if(c.t==='missile')return{r:fireMissile(p,i)};
  if(c.t==='drone')return{r:launchDrone(p,i)};
  if(c.t==='warship')return{r:buildWarship(p,i)};
  if(c.t==='wmove')return{r:moveWarship(p,c.o,i)};
  if(c.t==='launcher'||c.t==='interceptor'||c.t==='mlrs'||c.t==='town'||c.t==='factory'||c.t==='port'||c.t==='subbase')return{r:build(p,i,c.t)};
  return{r:'x'};
 },
 snap:()=>MPX_snap(false),
 full(){return{map:curMap.id,custom:MPX_custom||undefined,mapName:curMap.name,mapBy:curMap.by||undefined,n:MPX_n,t:g.t,terr:MPX_rle(terr),owner:MPX_rle(owner),P:P.map((p,k)=>({name:p.name,grey:p.grey?1:0,col:PAL[k],skin:MPX_skins[k]||null})),snap:MPX_snap(true)}},
 over:()=>MPX_over,
 results(){return P.filter(p=>p.placed&&!p.grey).map(p=>({id:p.id,name:p.name,tiles:p.tiles,alive:p.alive,share:p.tiles/landTotal})).sort((a,b)=>b.tiles-a.tiles)},
 // fingerprint of the whole match state: land, armies, gold and buildings
 hash(){let h1=0x811c9dc5,h2=0x1b873593;const mix=v=>{h1=Math.imul(h1^(v&0xffff),16777619)>>>0;h2=Math.imul(h2^(v>>>16^v),0x85ebca6b)>>>0};
  for(let i=0;i<owner.length;i++)mix(owner[i]+i*31);for(const p of P){mix(Math.round(p.troops));mix(Math.round(p.gold));mix(p.alive?1:0);for(const u of UPG_KEYS)mix(upLv(p,u));mix(p.sp|0);for(const k of SK_KEYS)mix(skHas(p,k)?1:0)}for(const u of units)mix(u.tile*7+u.owner);mix(g.t);
  return('0000000'+h1.toString(16)).slice(-8)+('0000000'+h2.toString(16)).slice(-8)},
 setSkins(a){MPX_skins=a||[]},
 // a drone's place in the list, so a recorded steering command replays without the snapshot ids
 droneIdx(u){return Number.isInteger(u)?drones.findIndex(q=>q._u===u):-1},
 devGold(pid,n){if(P[pid])P[pid].gold+=n},
 stats:()=>({t:g.t,alive:P.filter(p=>p.alive&&!p.grey).length,units:units.length,attacks:attacks.length}),
};
