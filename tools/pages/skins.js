// ---- SolFront cosmetics: catalog + drawing helpers (shared by the Hideout page and the game) ----
const SKINS={
 territory:[
  {id:'classic',name:'Classic',price:0,tier:'Standard',desc:'Solid nation colour.'},
  {id:'stripes',name:'Warpaint',price:.05,tier:'Common',desc:'Bold chevrons marching across your land.'},
  {id:'checker',name:'Flagstone',price:.05,tier:'Common',desc:'Hand-laid paving, every stone a slightly different shade.'},
  {id:'grid',name:'Survey Grid',price:.08,tier:'Rare',desc:'Fine map grid with heavy section lines and lit survey points.'},
  {id:'carbon',name:'Carbon Weave',price:.1,tier:'Rare',desc:'Twill-woven carbon fibre with a satin sheen.'},
  {id:'scales',name:'Dragon Scale',price:.1,tier:'Rare',desc:'Overlapping armoured scales.'},
  {id:'camo',name:'Digital Camo',price:.12,tier:'Rare',desc:'Pixel camouflage in three shades of your own colour. It never blends into the map.'},
  {id:'topo',name:'Topographic',price:.15,tier:'Epic',desc:'Contour lines that follow the real terrain.'},
  {id:'circuit',name:'Circuitry',price:.2,tier:'Epic',desc:'Glowing circuit traces and solder points.'},
  {id:'ripple',name:'Shockwave',price:.15,tier:'Epic',desc:'Rings rippling out across your territory.'},
  {id:'stars',name:'Starfield',price:.18,tier:'Epic',desc:'A night sky in your colour, scattered with stars.'},
  {id:'gold',name:'Gold Rush',price:.5,tier:'Legendary',desc:'Veins of gold and glittering flecks running through your colour.'},
  {id:'hazard',name:'Hazard',price:null,season:1,tier:'Season',desc:'Warning stripes in your colour, edged with yellow tape.'},
  {id:'aurora',name:'Aurora',price:null,season:1,tier:'Season',desc:'Flowing bands of light.'},
 ],
 border:[
  {id:'classic',name:'Classic',price:0,tier:'Standard',desc:'Dark ink outline.'},
  {id:'white',name:'Chalk',price:.03,tier:'Common',desc:'Crisp white edge.'},
  {id:'frost',name:'Frostline',price:.06,tier:'Rare',desc:'Icy blue rim.'},
  {id:'neon',name:'Neon',price:.1,tier:'Epic',desc:'Bright glow in your colour.'},
  {id:'gold',name:'Gilded',price:.25,tier:'Legendary',desc:'Solid gold frontier.'},
  {id:'ember',name:'Ember',price:null,season:1,tier:'Season',desc:'Glowing orange edge.'},
 ],
 trail:[
  {id:'classic',name:'Classic',price:0,tier:'Standard',desc:'Orange exhaust.'},
  {id:'fire',name:'Inferno',price:.05,tier:'Common',desc:'Deep red flame.'},
  {id:'plasma',name:'Plasma',price:.08,tier:'Rare',desc:'Electric blue plume.'},
  {id:'toxic',name:'Toxic',price:.08,tier:'Rare',desc:'Radioactive green.'},
  {id:'royal',name:'Royal',price:.2,tier:'Epic',desc:'Golden comet tail.'},
  {id:'rainbow',name:'Prism',price:.3,tier:'Legendary',desc:'Full-spectrum trail.'},
  {id:'comet',name:'Comet',price:null,season:1,tier:'Season',desc:'Icy white comet tail.'},
 ],
 blast:[
  {id:'classic',name:'Classic',price:0,tier:'Standard',desc:'Fireball.'},
  {id:'plasma',name:'Plasma Burst',price:.08,tier:'Rare',desc:'Blue energy shockwave.'},
  {id:'toxic',name:'Toxic Cloud',price:.08,tier:'Rare',desc:'Green fallout.'},
  {id:'void',name:'Void',price:.15,tier:'Epic',desc:'Purple implosion.'},
  {id:'gold',name:'Midas',price:.3,tier:'Legendary',desc:'Golden blast that sparkles.'},
  {id:'nova',name:'Nova',price:null,season:1,tier:'Season',desc:'White-hot pink flash.'},
 ],
 boat:[
  {id:'classic',name:'Classic',price:0,tier:'Standard',desc:'Your nation colour.'},
  {id:'ivory',name:'Ivory',price:.05,tier:'Common',desc:'Bone-white hulls with your colour on the deck band.'},
  {id:'stealth',name:'Gunmetal',price:.1,tier:'Rare',desc:'Brushed steel hulls with your colour on the deck band.'},
  {id:'gold',name:'Treasure Fleet',price:.2,tier:'Epic',desc:'Gold-plated boats and warships.'},
  {id:'crimson',name:'Crimson Fleet',price:null,season:1,tier:'Season',desc:'Deep red hulls.'},
 ],
 color:[
  {id:'#00a2ff',name:'Azure',price:0,tier:'Standard',desc:'Bright sky blue. Stands out from water.'},
  {id:'#e6194b',name:'Scarlet',price:0,tier:'Standard',desc:'Nation colour.'},
  {id:'#00d68f',name:'Jade',price:0,tier:'Standard',desc:'Cool mint green. Stands out from grassland.'},
  {id:'#f58231',name:'Tangerine',price:0,tier:'Standard',desc:'Nation colour.'},
  {id:'#ffe119',name:'Sun',price:.02,tier:'Common',desc:'Nation colour.'},
  {id:'#46e0e0',name:'Glacier',price:.02,tier:'Common',desc:'Nation colour.'},
  {id:'#911eb4',name:'Royal Purple',price:.02,tier:'Common',desc:'Nation colour.'},
  {id:'#f032e6',name:'Orchid',price:.02,tier:'Common',desc:'Nation colour.'},
  {id:'#7b1e3a',name:'Wine',price:.02,tier:'Common',desc:'Deep burgundy.'},
  {id:'#b9f55c',name:'Signal Lime',price:.03,tier:'Rare',desc:'Nation colour.'},
  {id:'#c4a6ff',name:'Lavender',price:.04,tier:'Rare',desc:'Pale violet. Readable on snow.'},
  {id:'#505019',name:'Olive Drab',price:.05,tier:'Epic',desc:'Nation colour.'},
  {id:'#7c4dff',name:'Ultraviolet',price:null,season:1,tier:'Season',desc:'Electric violet.'},
  {id:'#ff3d81',name:'Neon Rose',price:null,season:1,tier:'Season',desc:'Nation colour.'},
  {id:'#c9a227',name:'Bullion',price:null,season:1,tier:'Season',desc:'Nation colour.'},
 ],
};
const SKIN_CATS=[['territory','Territory'],['border','Borders'],['trail','Missile trails'],['blast','Explosions'],['boat','Fleet']];
const TIER_COL={Standard:'#83958a',Common:'#cfd8cc',Rare:'#5fb3e8',Epic:'#b49cff',Legendary:'#ffd34d',Season:'#ff8a5c'};
// ---- Ownership, prices, weekly shelf, bundles, season pass ----
// Prototype: ownership, balance and XP live in this browser. At launch the server is the source of truth.
const PASS={season:1,name:'Frontline',tiers:30,xpPer:400,price:.4,
 free:{2:['color','#7c4dff'],6:['border','white'],12:['border','ember'],18:['trail','comet'],24:['blast','nova'],30:['territory','stripes']},
 prem:{1:['boat','crimson'],4:['territory','hazard'],7:['color','#ff3d81'],10:['trail','fire'],14:['blast','void'],17:['color','#c9a227'],20:['territory','topo'],23:['border','neon'],26:['boat','stealth'],30:['territory','aurora']}};
const BUNDLES=[
 {id:'midas',name:'Midas Collection',off:.32,desc:'Everything gold.',items:[['territory','gold'],['border','gold'],['trail','royal'],['blast','gold'],['boat','gold']]},
 {id:'plasma',name:'Plasma Ops',off:.3,desc:'Electric blue from border to blast.',items:[['territory','circuit'],['border','frost'],['trail','plasma'],['blast','plasma']]},
 {id:'fallout',name:'Fallout',off:.3,desc:'Camouflage and radioactive green.',items:[['territory','camo'],['border','neon'],['trail','toxic'],['blast','toxic']]},
 {id:'ghost',name:'Ghost Fleet',off:.3,desc:'Matte black and a void blast.',items:[['territory','carbon'],['border','white'],['boat','stealth'],['blast','void']]},
];
const SHOP_CATS=[...SKIN_CATS,['color','Colours']];
function lsGet(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(_){return d}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(_){}}
function ownLoad(){let o={};try{o=JSON.parse(lsGet('mf_owned','{}'))||{}}catch(_){}return o}
function ownAdd(cat,id){const o=ownLoad();o[cat]=o[cat]||[];if(!o[cat].includes(id))o[cat].push(id);lsSet('mf_owned',JSON.stringify(o))}
function itemOf(cat,id){return(SKINS[cat]||[]).find(s=>s.id===id)}
function xpGet(){return Math.max(0,+lsGet('mf_xp','0')||0)}
function passLevel(){return Math.min(PASS.tiers,Math.floor(xpGet()/PASS.xpPer))}
function passPremium(){return ownLoad().pass===PASS.season}
function passTierOf(cat,id){for(const tr of ['free','prem'])for(const k in PASS[tr]){const r=PASS[tr][k];if(r[0]===cat&&r[1]===id)return{track:tr,tier:+k}}return null}
function isOwned(cat,id){const it=itemOf(cat,id);if(!it)return false;if(it.price===0)return true;const o=ownLoad();if((o[cat]||[]).includes(id))return true;
 const lv=passLevel(),pr=o.pass===PASS.season;for(const tr of ['free','prem']){if(tr==='prem'&&!pr)continue;for(const k in PASS[tr]){const r=PASS[tr][k];if(+k<=lv&&r[0]===cat&&r[1]===id)return true}}return false}
function balGet(){return Math.max(0,Math.round((+lsGet('mf_bal','0')||0)*1000)/1000)}
function balSet(v){lsSet('mf_bal',String(Math.round(v*1000)/1000))}
function weekNo(now){return Math.floor(((now||Date.now())/864e5+3)/7)}
function weekEnds(now){return((weekNo(now)+1)*7-3)*864e5}
function featured(now){let a=weekNo(now)*2654435761>>>0;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const pool=[];for(const[k]of SHOP_CATS)for(const s of SKINS[k])if(s.price>0)pool.push([k,s.id]);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const out=[],seen=new Set();for(const p of pool){if(seen.has(p[0])&&out.length<SHOP_CATS.length)continue;seen.add(p[0]);out.push(p);if(out.length===4)break}return out}
const FEATURE_OFF=.2;
function isFeatured(cat,id){return featured().some(f=>f[0]===cat&&f[1]===id)}
function priceOf(cat,id){const it=itemOf(cat,id);if(!it||it.price==null)return null;return isFeatured(cat,id)?Math.round(it.price*(1-FEATURE_OFF)*1000)/1000:it.price}
function bundleBase(b){let s=0;for(const[c,i]of b.items)if(!isOwned(c,i))s+=itemOf(c,i).price;return s}
function bundlePrice(b){return Math.round(bundleBase(b)*(1-b.off)*100)/100}
function bundleFull(b){return b.items.reduce((a,[c,i])=>a+itemOf(c,i).price,0)}
// ---- Credits: the earned currency. Made by your hideout and by playing matches; never bought. ----
// SOL is the premium currency. Cheaper cosmetics can be bought with either; the rest are SOL only.
const CR_PER_SOL=50000,CR_MAX_SOL=.05;
// Steam edition: no SOL anywhere. Everything is bought with Credits earned by playing.
const STEAM_ED=typeof window!=='undefined'&&window.MF_EDITION==='steam';
function crGet(){return Math.max(0,Math.floor(+lsGet('mf_cr','0')||0))}
function crSet(v){lsSet('mf_cr',String(Math.max(0,Math.floor(v))))}
function crPrice(cat,id){const it=itemOf(cat,id);if(!it||!it.price||(!STEAM_ED&&it.price>CR_MAX_SOL))return null;return Math.round(priceOf(cat,id)*CR_PER_SOL/50)*50}
const FARM={
 mint:{name:'Miners',what:'Racks of mining rigs that make Credits around the clock, even while you are away.',max:10,val:[0,20,32,46,62,80,100,125,155,190,230],unit:l=>FARM.mint.val[l]+' / hour',cost:l=>Math.round(300*Math.pow(1.7,l-1)/50)*50},
 vault:{name:'Vault',what:'Holds what the miners make until you collect. When it is full, the miners stop.',max:10,val:[0,8,10,12,16,20,24,30,36,42,48],unit:l=>FARM.vault.val[l]+' hours of output',cost:l=>Math.round(200*Math.pow(1.6,l-1)/50)*50},
 relay:{name:'Relay',what:'The radio that reports your matches. Pays Credits for every match you finish; each level adds 10%.',max:10,val:[0,0,10,20,30,40,50,60,70,80,90],unit:l=>'+'+FARM.relay.val[l]+'% match Credits',cost:l=>Math.round(250*Math.pow(1.65,l-1)/50)*50},
};
const BOOST={price:.05,hours:24,mult:2};
function farmLoad(){let f=null;try{f=JSON.parse(lsGet('mf_farm','null'))}catch(_){}
 if(!f||typeof f!=='object'){f={mint:1,vault:1,relay:1,last:Date.now(),boost:0};lsSet('mf_farm',JSON.stringify(f))}
 for(const k in FARM)f[k]=Math.max(1,Math.min(FARM[k].max,f[k]|0));f.last=Math.min(Date.now(),+f.last||Date.now());f.boost=+f.boost||0;
 f.cards=Math.max(0,Math.min(FARM.mint.max*RIG.slotsPer,f.cards|0));f.fuel=+f.fuel||0;f.run=+f.run||0;f.cardDay=f.cardDay|0;f.cardN=f.cardN|0;{const g={};for(const m of GPUS)if(m.price)g[m.id]=Math.max(0,Math.min(GPU_MAX,(f.gpus&&f.gpus[m.id])|0));f.gpus=g}return f}
function farmSave(f){lsSet('mf_farm',JSON.stringify(f))}
// ---- Hideout extras, after Tarkov's bitcoin farm: graphics cards, generator fuel and recon runs. All earned by playing, none sold. ----
const RIG={perCard:.05,slotsPer:2,dayCap:3,fuelMult:.5,fuelMatch:2,fuelWin:2,fuelMax:48};
const RECON={cost:150,hours:4,min:190,max:310,cardChance:.12};
function rigSlots(f){return f.mint*RIG.slotsPer}
// Graphics cards come in models. The basic card is only won in matches; the others are bought with Credits.
// The rig always runs the best cards it has room for.
const GPUS=[{id:'basic',name:'Salvaged card',bonus:.04,price:0,what:'Won in matches.'},{id:'gx2',name:'GX-200',bonus:.06,price:250,what:'Entry card.'},{id:'gx5',name:'GX-500',bonus:.09,price:700,what:'Mid-range card.'},{id:'gx8',name:'GX-800 Ti',bonus:.13,price:1800,what:'High-end card.'},{id:'tx',name:'Titan X',bonus:.18,price:4500,what:'The best card made.'}];
const GPU_MAX=20;
function gpuCount(f,id){return id==='basic'?f.cards|0:(f.gpus&&f.gpus[id])|0}
function rigInstalled(f){const all=[];for(const m of GPUS)for(let k=0;k<gpuCount(f,m.id);k++)all.push(m);all.sort((a,b)=>b.bonus-a.bonus);return all.slice(0,rigSlots(f))}
function rigActive(f){return rigInstalled(f).length}
function rigBonus(f){return rigInstalled(f).reduce((a,m)=>a+m.bonus,0)}
function farmRate(f){return Math.round(FARM.mint.val[f.mint]*(1+rigBonus(f))*10)/10}   // Credits an hour, to one decimal
function gpuBuy(id){const m=GPUS.find(x=>x.id===id);if(!m||!m.price)return'That card is not for sale.';const f=farmLoad(),have=crGet();if(gpuCount(f,id)>=GPU_MAX)return'You already own '+GPU_MAX+' of those.';if(have<m.price)return'A '+m.name+' costs '+m.price.toLocaleString()+' Credits and you have '+have.toLocaleString()+'.';
 farmBank(f);crSet(crGet()-m.price);if(!f.gpus)f.gpus={};f.gpus[id]=gpuCount(f,id)+1;farmSave(f);return''}
function farmCap(f){return Math.round(farmRate(f)*FARM.vault.val[f.vault])}
function farmBank(f){const n=farmPending(f);if(n>0)crSet(crGet()+n);f.last=Date.now();return n}
function fuelLeft(f,now){return Math.max(0,(f.fuel-(now||Date.now()))/36e5)}
function cardGive(f,daily){const day=Math.floor(Date.now()/864e5);if(f.cardDay!==day){f.cardDay=day;f.cardN=0}if(f.cards>=FARM.mint.max*RIG.slotsPer||(daily&&f.cardN>=RIG.dayCap))return 0;f.cards++;if(daily)f.cardN++;return 1}
// called once for every rewarded match: fuel for finishing, a graphics card for a win or a top-three finish (three a day at most)
function matchLoot(won,top3){const f=farmLoad(),now=Date.now();farmBank(f);const h=RIG.fuelMatch+(won?RIG.fuelWin:0);f.fuel=Math.min(now+RIG.fuelMax*36e5,Math.max(now,f.fuel)+h*36e5);const card=won||top3?cardGive(f,true):0;farmSave(f);return{fuel:h,card}}
function reconStart(){const f=farmLoad(),have=crGet();if(f.run)return f.run>Date.now()?'Your recon team is already out.':'Your recon team is back. Collect what they found first.';if(have<RECON.cost)return'A recon run costs '+RECON.cost+' Credits and you have '+have.toLocaleString()+'.';crSet(have-RECON.cost);f.run=Date.now()+RECON.hours*36e5;farmSave(f);return''}
function reconClaim(){const f=farmLoad();if(!f.run)return{r:'No recon team is out.'};if(f.run>Date.now())return{r:'The recon team is still out.'};farmBank(f);const n=RECON.min+Math.floor(Math.random()*(RECON.max-RECON.min+1)),card=Math.random()<RECON.cardChance?cardGive(f,false):0;crSet(crGet()+n);f.run=0;farmSave(f);return{r:'',n,card}}
function farmPending(f,now){now=now||Date.now();const h=Math.max(0,now-f.last)/36e5,bh=Math.max(0,Math.min(now,f.boost)-f.last)/36e5,fh=Math.max(0,Math.min(now,f.fuel)-f.last)/36e5;return Math.min(farmCap(f),Math.floor(farmRate(f)*(h+bh*(BOOST.mult-1)+fh*RIG.fuelMult)))}
function farmCollect(){const f=farmLoad(),n=farmPending(f);if(n<1)return 0;crSet(crGet()+n);f.last=Date.now();farmSave(f);return n}
function farmUpgrade(k){const f=farmLoad(),m=FARM[k];if(!m)return'Unknown room.';if(f[k]>=m.max)return m.name+' is at its top level.';const c=m.cost(f[k]),have=crGet();if(have<c)return'You need '+c.toLocaleString()+' Credits and have '+have.toLocaleString()+'.';
 const pend=farmPending(f);crSet(have-c+pend);f.last=Date.now();f[k]++;farmSave(f);return''}
function farmBoost(){if(STEAM_ED)return'Not available.';const f=farmLoad(),bal=balGet();if(f.boost>Date.now())return'A boost is already running.';if(bal+1e-9<BOOST.price)return'Not enough SOL: a boost costs '+BOOST.price+' SOL.';
 const pend=farmPending(f);crSet(crGet()+pend);f.last=Date.now();f.boost=Date.now()+BOOST.hours*36e5;farmSave(f);balSet(bal-BOOST.price);return''}
function matchCredits(xp){const f=farmLoad();return Math.round(xp*.5*(1+FARM.relay.val[f.relay]/100))}
function crCost(kind,cat,id){if(kind==='item')return crPrice(cat,id);if(!STEAM_ED)return null;if(kind==='bundle'){const b=BUNDLES.find(x=>x.id===id);return b?Math.round(bundlePrice(b)*CR_PER_SOL/50)*50:null}return kind==='pass'?Math.round(PASS.price*CR_PER_SOL):null}
function buy(kind,cat,id,cur){if(STEAM_ED)cur='cr';// returns '' on success or a reason. cur 'cr' pays with Credits (items only)
 let cost,give;
 if(kind==='item'){if(isOwned(cat,id))return 'You already own this.';cost=priceOf(cat,id);if(cost==null)return 'Season pass reward: not for sale.';give=()=>ownAdd(cat,id)}
 else if(kind==='bundle'){const b=BUNDLES.find(x=>x.id===id);if(!b)return 'Unknown bundle.';cost=bundlePrice(b);if(cost<=0)return 'You already own everything in this bundle.';give=()=>{for(const[c,i]of b.items)ownAdd(c,i)}}
 else if(kind==='pass'){if(passPremium())return 'You already have the premium pass.';cost=PASS.price;give=()=>{const o=ownLoad();o.pass=PASS.season;lsSet('mf_owned',JSON.stringify(o))}}
 else return 'Unknown purchase.';
 if(cur==='cr'){const c=crCost(kind,cat,id);if(c==null)return 'This one is SOL only.';const have=crGet();if(have<c)return 'Not enough Credits: you need '+c.toLocaleString()+' and have '+have.toLocaleString()+'.';crSet(have-c);cost=c}
 else{const bal=balGet();if(bal+1e-9<cost)return 'Not enough SOL: you need '+cost+' SOL and have '+bal+'.';balSet(bal-cost)}
 give();
 let log=[];try{log=JSON.parse(lsGet('mf_purchases','[]'))}catch(_){}log.unshift({kind,cat,id,cost,cur:cur==='cr'?'cr':'sol',t:Date.now()});lsSet('mf_purchases',JSON.stringify(log.slice(0,100)));
 return '';
}
function skinLoad(){let e={};try{e=JSON.parse(localStorage.getItem('mf_equip')||'{}')}catch(_){}for(const[k]of SKIN_CATS)if(!SKINS[k].some(s=>s.id===e[k])||!isOwned(k,e[k]))e[k]='classic';return e}
function colorLoad(){const c=lsGet('mf_color','#00a2ff');return isOwned('color',c)?c:'#00a2ff'}
function skinSave(e){try{localStorage.setItem('mf_equip',JSON.stringify(e))}catch(_){}}
function skinHash(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
// Fairness rule for every territory skin: it is a pattern in shades of the nation's own colour.
// It may lighten, darken, or add a small accent, but the land must still read as that nation at a glance,
// and no skin may look like terrain or like another nation. tools/check-cosmetics.js enforces this.
// brightness/colour for one territory cell; base = [r,g,b]; returns [r,g,b]
function skinCell(id,x,y,base,el){
 let [r,g,b]=base,k=1;
 const tint=(t,R,G,B)=>{r+=(R-r)*t;g+=(G-g)*t;b+=(B-b)*t};
 switch(id){
  case 'stripes':{const u=(x+Math.abs((y%16)-8))>>2;k=u&1?1.05:.74;if(((x+Math.abs((y%16)-8))&3)===0)k*=.9;break}
  case 'checker':{const row=y>>2,ox=(row&1)*3,bx=(x+ox)%6,by=y&3;k=(bx===0||by===0)?.66:.93+skinHash(((x+ox)/6)|0,row)*.2;break}
  case 'grid':{const M=x%12===0||y%12===0,m=x%4===0||y%4===0;k=M?.56:m?.86:1.03;if(x%12===0&&y%12===0){tint(.7,255,255,255);k=1}break}
  case 'carbon':{const a=((x+2*y)&7)<4;k=a?((x&1)?1.1:.95):((y&1)?.78:.66);break}
  case 'scales':{const ry=y%6,row=(y/6)|0,cx=((x+(row&1)*5)%10)-5,d=cx*cx+(ry-6)*(ry-6);k=d>=30&&d<43?.56:1.1-ry*.05;break}
  case 'camo':{const n=skinHash((x/3)|0,(y/3)|0)*.9+Math.sin(x*.07+Math.sin(y*.05)*2)*.5+Math.sin(y*.09)*.3;k=n>.95?1.16:n>.35?.9:.66;break}
  case 'topo':{const e=el===undefined?(Math.sin(x*.09)+Math.cos(y*.08))*.5:el,f=(e*36)%1;k=f<.14?.55:.9+Math.min(1,Math.max(0,e))*.2;break}
  case 'circuit':{const tr=(x%8===0&&y%3!==0)||(y%8===0&&x%3!==0),node=(x%8===0&&y%8===0)||(x%8===4&&y%8===4);if(node)tint(.85,255,255,255);else if(tr)tint(.42,255,255,255);else k=.8;break}
  case 'ripple':{const dx=(x%64)-32,dy=(y%64)-32,w=Math.sin(Math.hypot(dx,dy)*.55);k=w>.75?1.14:w<-.6?.7:.94;break}
  case 'stars':{const h=skinHash(x,y);k=.88+Math.sin(x*.05+y*.03)*.07;if(h>.992){tint(.95,255,255,255);k=1}else if(h>.975){tint(.45,255,255,255);k=1}break}
  case 'hazard':{const u=(x+y)&7;k=u<4?1.08:.72;if(u===0){tint(.5,250,210,40);k=1}break}
  case 'aurora':{const w=Math.sin(x*.12+Math.sin(y*.09)*2.2)*.5+.5,v=Math.sin(y*.05+x*.02)*.5+.5,R=r,G=g,B=b;tint(.2*w,G,B,R);tint(.14*v,255,255,255);k=.86+.24*w;break}
  case 'gold':{const vein=Math.abs(Math.sin(x*.19+Math.sin(y*.11)*2.4+y*.07))<.1,h=skinHash(x,y);if(h>.988){tint(.9,255,236,150);k=1}else if(vein){tint(.78,225,180,60);k=1.05}else k=.95+(h>.9?.08:0);break}
 }
 return[Math.max(0,Math.min(255,r*k)),Math.max(0,Math.min(255,g*k)),Math.max(0,Math.min(255,b*k))];
}
// Borders always stay a clear, unbroken outline in a colour that contrasts with the nation's fill.
function skinBorder(id,base){
 switch(id){case 'white':return[240,244,240];case 'frost':return[170,225,255];case 'gold':return[240,200,80];case 'ember':return[255,130,40];
  case 'neon':return[Math.min(255,base[0]*1.25+60),Math.min(255,base[1]*1.25+60),Math.min(255,base[2]*1.25+60)];
  default:return[base[0]*.55,base[1]*.55,base[2]*.55]}
}
// missile trail segment j (1 = nearest the head, 8 = oldest) -> rgba string
function skinTrail(id,j,t){
 const a=.9-j*.1;
 switch(id){case 'fire':return'rgba(255,'+(110-j*9)+',30,'+a+')';case 'plasma':return'rgba('+(80+j*6)+',200,255,'+a+')';case 'toxic':return'rgba(150,255,'+(90+j*5)+','+a+')';
  case 'royal':return'rgba(255,'+(220-j*6)+',90,'+a+')';case 'comet':return'rgba('+(235-j*10)+','+(245-j*6)+',255,'+a+')';case 'rainbow':return'hsla('+((t*400+j*40)%360)+',95%,62%,'+a+')';default:return'rgba(255,'+(180-j*12)+',80,'+a+')'}
}
function skinBlast(id){return{classic:[255,140,50,255,230,160],plasma:[90,190,255,200,240,255],toxic:[120,255,90,220,255,180],void:[150,80,255,220,190,255],gold:[255,210,80,255,245,190],nova:[255,120,200,255,240,250]}[id]||[255,140,50,255,230,160]}
// Hull paint. Ships always keep a deck band in the nation's own colour (drawn by the game), so nobody can hide whose ship it is.
function skinHull(id){return{ivory:'#e8e2d0',stealth:'#8a97a1',gold:'#c9a227',crimson:'#8b1e2d'}[id]||null}

// ---- Account sync. When the game server is reachable it owns all progress (Credits, SOL, items, hideout, XP);
// this browser only keeps a copy for drawing. With no server (a preview, or the static site alone) progress stays on this device.
const MF_SYNC={on:false,token:'',name:''};
function mfBase(){let s='';try{s=localStorage.getItem('mf_server')||''}catch(_){}return(s||(typeof window!=='undefined'&&window.MF_SERVER)||'').replace(/\/$/,'')}
function mfApply(st){if(!st)return;for(const k in st)lsSet(k,st[k]);try{dispatchEvent(new Event('mf-sync'))}catch(_){}}
async function mfApi(path,body){const h={};if(body!==undefined)h['Content-Type']='application/json';if(MF_SYNC.token)h.Authorization='Bearer '+MF_SYNC.token;
 const r=await fetch(mfBase()+'/api'+path,{method:body===undefined?'GET':'POST',headers:h,body:body===undefined?undefined:JSON.stringify(body)});
 let j={};try{j=await r.json()}catch(_){}
 if(j&&j.state)mfApply(j.state);
 if(!r.ok){const e=new Error((j&&(j.r||j.error))||('HTTP '+r.status));e.status=r.status;e.r=j&&(j.r||j.error);throw e}return j}
let mfReady=null;
function mfConnect(){if(mfReady)return mfReady;mfReady=(async()=>{
 if(typeof location==='undefined'||!/^https?:$/.test(location.protocol)||typeof fetch!=='function')return false;
 MF_SYNC.token=lsGet('mf_acct','');
 try{
  if(MF_SYNC.token){try{const j=await mfApi('/me');MF_SYNC.on=true;MF_SYNC.name=j.name;mfApply(j.state);return true}catch(e){if(e.status!==401)throw e;MF_SYNC.token=''}}
  const j=await mfApi('/auth/guest',{edition:STEAM_ED?'steam':'web'});MF_SYNC.token=j.token;lsSet('mf_acct',j.token);MF_SYNC.on=true;MF_SYNC.name=j.name;mfApply(j.state);return true
 }catch(_){MF_SYNC.on=false;return false}})();return mfReady}
// Every change to progress goes through here: to the server when connected, otherwise on this device.
async function mfDo(path,body,local){await mfConnect();
 if(MF_SYNC.on){try{const j=await mfApi(path,body);return Object.assign({},j,{r:''})}catch(e){return{r:e.r||'Couldn’t reach the server. Try again.'}}}
 return local()}
const doCollect=()=>mfDo('/hideout/collect',{},()=>({r:'',n:farmCollect()}));
const doUpgrade=room=>mfDo('/hideout/upgrade',{room},()=>({r:farmUpgrade(room)}));
const doBoost=()=>mfDo('/hideout/boost',{},()=>({r:farmBoost()}));
const doGpu=id=>mfDo('/hideout/gpu',{id},()=>({r:gpuBuy(id)}));
const doRecon=()=>mfDo('/hideout/recon',{},()=>({r:reconStart()}));
const doReconClaim=()=>mfDo('/hideout/recon/claim',{},()=>reconClaim());
const doBuy=(kind,cat,id,cur)=>mfDo('/shop/buy',{kind,cat,id,cur},()=>({r:buy(kind,cat,id,cur)}));
const doTopup=()=>mfDo('/shop/topup',{},()=>{balSet(balGet()+1);return{r:''}});
const doLoadout=()=>MF_SYNC.on?mfApi('/loadout',{equip:skinLoad(),color:colorLoad()}).catch(()=>{}):Promise.resolve();
// single-player rewards: the server pays them (with a daily cap); offline they are added on this device
const doSoloReward=(m,xp)=>mfDo('/match/solo',m,()=>{const cr=matchCredits(xp);lsSet('mf_xp',String(xpGet()+xp));crSet(crGet()+cr);return{r:'',xp,cr}});
