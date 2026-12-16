from shell import page
SK = open('/tmp/claude-0/pages/skins.js').read()

css = r"""
.hero{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:0;padding:0;overflow:hidden;margin-bottom:26px}
.hero canvas{width:100%;height:100%;min-height:300px;display:block;background:#173f6b}
.hero .side{padding:22px;display:flex;flex-direction:column;gap:12px}
.slot{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--bd);border-radius:10px;background:var(--bg2);font-size:14px}
.slot span{color:var(--mut);font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}
.slot b{font-weight:700}
.cols{display:flex;gap:8px;flex-wrap:wrap}
.cols button{width:30px;height:30px;border-radius:50%;border:2px solid transparent;cursor:pointer}
.cols button.on{border-color:#fff;box-shadow:0 0 0 2px var(--bg)}
.tabs{margin-bottom:18px}
.items{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
.it{padding:0;overflow:hidden;display:flex;flex-direction:column;transition:border-color .15s,transform .15s}
.it:hover{transform:translateY(-2px);border-color:rgba(185,245,92,.35)}
.it.eq{border-color:var(--lime);box-shadow:0 0 0 1px var(--lime)}
.it canvas{width:100%;aspect-ratio:5/3;display:block;background:#173f6b}
.it .ii{padding:12px 14px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.it h3{margin:0;font:800 20px/1 var(--display);text-transform:uppercase}
.tier{font:700 10.5px var(--body);letter-spacing:.12em;text-transform:uppercase}
.it p{margin:0;color:var(--mut);font-size:13px;flex:1}
.it .row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px}
.price{font:700 14px var(--mono)}
.price.free{color:var(--lime)}
.it .btn{padding:7px 14px;font-size:13px}
.it.eq .btn{background:var(--lime);color:var(--ink);border-color:var(--lime)}

.cols button{position:relative;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}.cols button.lock{opacity:.75}.cols button.lock::after{content:'';position:absolute;right:-5px;bottom:-5px;width:15px;height:15px;border-radius:50%;border:1.5px solid var(--card);background:#2a3530 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fff'%3E%3Cpath d='M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z'/%3E%3C/svg%3E") center/9px no-repeat}
.wallet{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.wb{display:flex;flex-direction:column;align-items:flex-end;padding:8px 14px;border:1px solid var(--bd);border-radius:12px;background:var(--bg2)}
.wb small{font:700 10px var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}.wb b{font:800 22px/1.1 var(--display);font-variant-numeric:tabular-nums}
.sec{margin:34px 0 14px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}.sec h2{margin:0}
.cd{font:600 13px var(--mono);color:var(--gold)}
.feat{grid-template-columns:repeat(auto-fill,minmax(210px,1fr))}
.off{font:800 11px var(--body);letter-spacing:.06em;background:var(--gold);color:var(--ink);padding:2px 7px;border-radius:5px}
.was{color:var(--mut);text-decoration:line-through;font:600 12px var(--mono);margin-right:6px}
.bund{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
.bd{display:flex;flex-direction:column;gap:10px}.bd h3{margin:0;font:800 22px/1 var(--display);text-transform:uppercase}.bd p{margin:0;color:var(--mut);font-size:13px}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{font:600 12px var(--body);padding:4px 9px;border-radius:14px;border:1px solid var(--bd);background:var(--bg2)}.chip.own{color:var(--lime);border-color:rgba(185,245,92,.4)}
.bd .row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto}
.pass{padding:18px}
.ph{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.xpbar{height:8px;border-radius:5px;background:var(--bg2);overflow:hidden;border:1px solid var(--bd);margin-top:8px;width:min(420px,70vw)}.xpbar i{display:block;height:100%;background:linear-gradient(90deg,var(--lime),#e3ff9a)}
.track{display:grid;grid-auto-flow:column;grid-auto-columns:96px;gap:6px;overflow-x:auto;padding-bottom:8px;scrollbar-width:thin}
.tc{display:grid;grid-template-rows:20px 96px 96px;gap:6px;align-content:start}
.tn{height:20px;line-height:20px;text-align:center;font:700 12px var(--mono);color:var(--mut)}.tc.got .tn{color:var(--lime)}.tc.cur .tn{color:var(--fg);background:rgba(185,245,92,.15);border-radius:6px}
.rw{height:96px;border:1px solid var(--bd);border-radius:10px;background:var(--bg2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 4px;text-align:center;font-size:11px;line-height:1.2;color:var(--mut)}
.rw.empty{background:transparent;border-style:dashed;opacity:.35}.rw.prem{background:linear-gradient(180deg,rgba(255,211,77,.08),var(--bg2))}.rw.on{color:var(--fg);border-color:rgba(185,245,92,.45)}.rw.prem.on{border-color:rgba(255,211,77,.55)}
.rw canvas{width:58px;height:34px;border-radius:6px;display:block}.rw.lock canvas{filter:grayscale(.5) brightness(.85)}.rw.lock{opacity:.8}
.trk{display:flex;flex-direction:column;justify-content:space-around;font:700 10.5px var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--mut);padding-right:4px}
.passwrap{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px}
.trkcol{display:grid;grid-template-rows:20px 96px 96px;gap:6px;align-content:start}.trkcol span{height:96px;display:flex;align-items:center;font:700 10.5px var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--mut)}
dialog{border:1px solid var(--bd);border-radius:16px;background:var(--card);color:var(--fg);padding:0;width:min(420px,calc(100vw - 32px))}
dialog::backdrop{background:rgba(0,0,0,.6);backdrop-filter:blur(3px)}
.dlg{padding:20px;display:flex;flex-direction:column;gap:12px}.dlg canvas{width:100%;aspect-ratio:5/3;border-radius:10px;display:block;background:#173f6b}
.dlg h3{margin:0;font:800 26px/1 var(--display);text-transform:uppercase}
.ln{display:flex;justify-content:space-between;font-size:14px}.ln b{font-family:var(--mono)}
.dlg .acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.it .btn.buy{border-color:rgba(255,211,77,.5)}.it .btn.buy:hover{background:rgba(255,211,77,.08);border-color:var(--gold)}
@media(max-width:860px){.hero{grid-template-columns:minmax(0,1fr)}}
.wb.cr b{color:var(--lime)}
.ops{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,2fr);gap:0;padding:0;overflow:hidden;margin-bottom:26px}
.ops .till{padding:22px;background:linear-gradient(160deg,#16261b,#0d1511);border-right:1px solid var(--bd);display:flex;flex-direction:column;gap:10px}
.ops .till .big{font:800 46px/1 var(--display);color:var(--lime);font-variant-numeric:tabular-nums}
.ops .till .big small{font:600 14px var(--body);color:var(--mut);margin-left:6px}
.fill{height:10px;border-radius:6px;background:var(--bg2);border:1px solid var(--bd);overflow:hidden}.fill i{display:block;height:100%;background:var(--lime);width:0;transition:width .4s}
.fill.full i{background:var(--gold)}
.ops .rooms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0}
.room{display:flex;flex-direction:column;border-right:1px solid var(--bd);min-width:0}.room:last-child{border-right:0}
.room h3{margin:0;font:800 22px var(--display);display:flex;justify-content:space-between;align-items:baseline;gap:8px}.room h3 span{font:700 12px var(--body);color:var(--mut);letter-spacing:.06em}
.room p{margin:0;color:var(--mut);font-size:13px;line-height:1.45;flex:1}
.room .now{font:700 15px var(--body);color:var(--fg)}.room .next{font-size:12px;color:var(--lime)}
.room .btn{width:100%;padding:9px 10px;font-size:13px}
.sum{display:flex;flex-direction:column;gap:3px;font-size:13px;padding:8px 10px;background:rgba(255,255,255,.03)}.sum div{display:flex;justify-content:space-between}.sum span{color:var(--mut)}.sum b{font-family:var(--mono);font-weight:700}.sum .tot{border-top:1px solid var(--bd);margin-top:4px;padding-top:5px}.sum .tot b{color:var(--lime)}
.rig{border-top:1px solid var(--bd);padding-top:10px;display:flex;flex-direction:column;gap:8px}.rig .rh{display:flex;justify-content:space-between;align-items:baseline;font-size:13px}.rig .rh span{color:var(--mut);font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:11.5px}.cards{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.cards i{height:22px;border:1px solid var(--bd);background:repeating-linear-gradient(90deg,transparent 0 3px,rgba(255,255,255,.04) 3px 4px)}.cards i.on{border-color:var(--lime);background:var(--lime);box-shadow:inset 0 -6px 0 rgba(0,0,0,.28)}.g-basic{--gc:#9aa7c4}.g-gx2{--gc:#b9f55c}.g-gx5{--gc:#46e0e0}.g-gx8{--gc:#c4a6ff}.g-tx{--gc:#ffd34d}.cards i.on[class*=g-]{background:var(--gc);border-color:var(--gc)}.gpus{display:flex;flex-direction:column;gap:6px}.gpu{display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;padding:7px 10px;border:1px solid var(--bd);background:rgba(255,255,255,.02)}.gpu .chip{width:22px;height:14px;background:var(--gc);box-shadow:inset 0 -4px 0 rgba(0,0,0,.3)}.gpu b{display:block;font-size:14px}.gpu span{font-size:12px;color:var(--mut)}.gpu .won{font-size:11.5px;max-width:92px;text-align:right}.gpu .btn{width:auto!important;padding:6px 12px;font-size:13px}.gauge{height:10px;background:var(--bd)}.gauge i{display:block;height:100%;background:#ffb85c}
.pips{display:flex;gap:3px}.pips i{flex:1;height:5px;border-radius:3px;background:var(--bd)}.pips i.on{background:var(--lime)}
.room{padding:0}.room .rb{padding:18px 20px 20px;display:flex;flex-direction:column;gap:8px;flex:1}
.room svg.rs{display:block;width:100%;height:auto;background:#0b120e;border-bottom:1px solid var(--bd)}
.press{animation:press 1.6s ease-in-out infinite}@keyframes press{0%,100%{transform:translateY(0)}45%{transform:translateY(9px)}55%{transform:translateY(9px)}}
.belt{stroke-dasharray:6 8;animation:belt 1.2s linear infinite}@keyframes belt{to{stroke-dashoffset:-14}}
.coinr{animation:coinr 3.2s linear infinite}@keyframes coinr{from{transform:translateX(0)}to{transform:translateX(150px)}}
.ring{transform-origin:center;transform-box:fill-box;animation:ring 2.4s ease-out infinite;opacity:0}@keyframes ring{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.25);opacity:0}}
.blink{animation:blink 1.4s steps(2) infinite}@keyframes blink{50%{opacity:.25}}
.spin{transform-origin:center;transform-box:fill-box;animation:spin 8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.ops .till{position:relative;overflow:hidden}.ops .till::after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(185,245,92,.16),transparent 65%);pointer-events:none}
@media(prefers-reduced-motion:reduce){.press,.belt,.coinr,.ring,.blink,.spin{animation:none}.ring{opacity:.5}}
.den{padding:0;overflow:hidden;margin-bottom:26px;position:relative}
.den .hud{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:22px;align-items:center;padding:16px 22px;border-bottom:1px solid var(--bd);background:linear-gradient(90deg,#132a43,#0e1d2e)}
.den .hv small{display:block;font:700 10px var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
.den .hv b{font:800 34px/1 var(--display);color:var(--lime);font-variant-numeric:tabular-nums}.den .hv em{font:600 13px var(--body);color:var(--mut);font-style:normal}
.den .hv .fill{width:220px;max-width:40vw;margin-top:6px}
.den #fstat{margin:0;font-size:14px}
.bunk{position:relative;background:#070d15}
.bunk canvas{display:block;width:100%;height:420px;touch-action:manipulation;outline:none;-webkit-tap-highlight-color:transparent}
.bunk canvas:focus-visible{box-shadow:inset 0 0 0 2px var(--lime)}
.stations{display:flex;gap:8px;flex-wrap:wrap;padding:12px 22px;border-top:1px solid var(--bd);background:var(--bg2)}
.hot{cursor:pointer}.hot .halo{fill:rgba(185,245,92,0);stroke:#b9f55c;stroke-width:3;stroke-dasharray:10 8;opacity:0;transition:opacity .15s,fill .15s}
.hot:hover .halo,.hot.on .halo{opacity:.9;fill:rgba(185,245,92,.05)}
.tag{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:140px;padding:8px 14px;border-radius:8px;border:1px solid var(--bd);background:var(--card);color:var(--fg);cursor:pointer;white-space:nowrap;text-align:left;transition:border-color .15s,background .15s}
.tag b{font:800 17px/1 var(--display);letter-spacing:.02em;text-transform:uppercase}.tag span{font:500 12.5px var(--body);color:var(--mut);font-variant-numeric:tabular-nums}
.tag:hover{border-color:#3d6a97}.tag.on{border-color:var(--lime);background:var(--card2)}.tag:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
.pop{position:absolute;z-index:5;top:14px;width:330px;max-width:calc(100% - 24px);max-height:calc(100% - 28px);overflow:auto;background:#0d1b2b;border:1px solid #3d6a97;border-radius:14px;padding:20px;box-shadow:0 18px 50px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:10px}
.pop,.pop[data-at]{right:16px;left:auto}
.pop h3{margin:0;font:800 26px var(--display);text-transform:uppercase;display:flex;justify-content:space-between;align-items:baseline;gap:8px}.pop h3 span{font:700 12px var(--body);color:var(--mut);letter-spacing:.06em}
.pop p{margin:0;color:#b4c3d2;font-size:14px;line-height:1.45}.pop .now{font:700 17px var(--body)}.pop .next{font-size:13px;color:var(--lime)}
.pop .btn{width:100%}.pop .x{position:absolute;top:8px;right:10px;background:none;border:0;color:var(--mut);font-size:22px;cursor:pointer;line-height:1;padding:4px}
.pop .sl{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:6px 0;border-bottom:1px solid var(--bd)}.pop .sl span{color:var(--mut)}
.den .hint{margin:0;padding:10px 22px;border-top:1px solid var(--bd);color:var(--mut);font-size:13px}
.led{animation:blink 1.1s steps(2) infinite}.fan{transform-origin:center;transform-box:fill-box;animation:spin 1.4s linear infinite}
@media(max-width:760px){.den .hud{grid-template-columns:minmax(0,1fr) auto}.den #fstat{grid-column:1/-1;grid-row:2}.pop,.pop[data-at]{position:relative;top:auto;transform:none;width:auto;max-width:none;max-height:none;margin:12px;left:auto;right:auto}.stations{display:grid;grid-template-columns:1fr 1fr;padding:12px}.tag{min-width:0}}
@media(prefers-reduced-motion:reduce){.led,.fan{animation:none}}
.steam .wb:not(.cr),.steam #topup,.steam .sample,.steam #ddep,.steam #dtop,.steam #dok{display:none!important}
.alt{display:block;font-size:12px;color:var(--lime);font-weight:600}
@media(max-width:980px){.ops{grid-template-columns:minmax(0,1fr)}.ops .till{border-right:0;border-bottom:1px solid var(--bd)}}
@media(max-width:620px){.ops .rooms{grid-template-columns:minmax(0,1fr)}.room{border-right:0;border-bottom:1px solid var(--bd)}.room:last-child{border-bottom:0}}
"""

body = r"""
<div class="head"><div><h1>Gear up your <em>nation</em></h1><p class="lede">Territory skins, borders, missile trails, explosions and fleets. Cosmetic only: nothing here changes how strong you are.</p></div>
<div class="wallet"><div class="wb cr"><small>Credits · earned</small><b id="crb">0</b></div><div class="wb"><small>SOL · premium</small><b id="bal">0.00 SOL</b></div><button class="btn" type="button" id="topup">Add 1 test SOL</button><a class="btn pri" href="/game">Play with this loadout</a></div></div>
<div class="sample">Prototype: Credits, rooms and purchases are kept on this device and the SOL shown is a test balance, so nothing real is charged. At launch all of it moves to your account on the server.</div>
<div class="sec" style="margin-top:8px"><h2>Your hideout</h2><span class="mut" style="font-size:13px">Miners earn Credits while you are away. Matches bring back generator fuel and graphics cards. Credits buy cosmetics. They can't be bought or cashed out.</span></div>
<section class="card den" aria-label="Your hideout">
 <div class="hud"><div class="hv"><small>In the vault</small><b><span id="fpend">0</span> <em id="fcap"></em></b><div class="fill" id="ffill"><i></i></div></div><p class="mut" id="fstat"></p><button class="btn pri" type="button" id="fcollect">Collect</button></div>
 <div class="bunk" id="bunk">
  <canvas id="bunker" tabindex="0" role="application" aria-label="Your bunker, seen from above. Walk the commander with W, A, S, D or the arrow keys and press E beside a station. The station buttons after this open the same panels without walking."></canvas>
  <div class="pop" id="pop" hidden></div>
 </div>
 <div class="stations" role="group" aria-label="Stations">
  <button class="tag" type="button" data-room="mint"><b>Miners</b><span id="tg-mint"></span></button>
  <button class="tag" type="button" data-room="vault"><b>Vault</b><span id="tg-vault"></span></button>
  <button class="tag" type="button" data-room="relay"><b>Relay</b><span id="tg-relay"></span></button>
  <button class="tag" type="button" data-room="gen"><b>Generator</b><span id="tg-gen"></span></button>
  <button class="tag" type="button" data-room="recon"><b>Recon</b><span id="tg-recon"></span></button>
  <button class="tag" type="button" data-room="bench"><b>Workbench</b><span>Loadout</span></button>
 </div>
 <p class="hint" id="denHint">Walk with W A S D or the arrow keys, or click where you want to go. Press E beside a station to use it.</p>
</section>
<section class="card hero" aria-label="Your loadout">
 <canvas id="scene" width="640" height="380" aria-label="Animated preview of your equipped loadout"></canvas>
 <div class="side"><p class="lbl" style="margin:0">Your loadout</p><div id="slots" class="grid" style="gap:8px"></div>
  <p class="lbl" style="margin:6px 0 0">Nation colour</p><div class="cols" id="cols" role="group" aria-label="Nation colour"></div></div>
</section>
<div class="sec"><div><p class="eyebrow" style="margin:0 0 6px">Season 1</p><h2>Frontline pass</h2></div><span class="mut" style="font-size:13px">Earn XP by playing matches. Every tier unlocks on its own.</span></div>
<section class="card pass" aria-label="Season pass"><div class="ph"><div><b id="lvl" style="font:800 26px var(--display)">Tier 0</b> <span class="mut" id="xpt"></span><div class="xpbar"><i id="xpf"></i></div></div><div id="passbtn"></div></div>
 <div class="passwrap"><div class="trkcol"><span style="height:20px"></span><span>Free</span><span style="color:var(--gold)">Premium</span></div><div class="track" id="track"></div></div></section>
<div class="sec"><h2>This week</h2><span class="cd" id="cd"></span></div>
<div class="grid feat" id="feat"></div>
<div class="sec"><h2>Bundles</h2><span class="mut" style="font-size:13px">You only pay for the pieces you don't own yet.</span></div>
<div class="grid bund" id="bund"></div>
<div class="sec"><h2>All items</h2></div>
<div class="seg tabs" role="tablist" aria-label="Category" id="tabs"></div>
<div class="grid items" id="items"></div>
<p class="mut" id="msg" role="status" style="margin-top:16px;min-height:22px"></p>
<dialog id="dlg" aria-labelledby="dt"><form method="dialog" class="dlg"><canvas id="dcv" width="380" height="228" aria-hidden="true"></canvas><span class="tier" id="dtier"></span><h3 id="dt"></h3><p class="mut" id="dd" style="margin:0;font-size:13px"></p>
 <div class="ln"><span class="mut">Price</span><b id="dp"></b></div><div class="ln"><span class="mut">Balance after</span><b id="da"></b></div><p id="derr" style="margin:0;color:var(--red);font-size:13px"></p>
 <div class="acts"><button class="btn" value="cancel">Cancel</button><a class="btn" href="/deposit" id="ddep" hidden>Deposit SOL</a><button class="btn" type="button" id="dtop" hidden>Add 1 test SOL</button><button class="btn" type="button" id="dcr" hidden></button><button class="btn pri" type="button" id="dok">Buy</button></div></form></dialog>
"""

script = SK + r"""
const BOAT_PATH=['M1.6 14.2h20.8l-3.3 5.8H4.9z','M5.6 13.6v-2.8a1.5 1.5 0 0 1 3 0v2.8zM10.5 13.6v-2.8a1.5 1.5 0 0 1 3 0v2.8zM15.4 13.6v-2.8a1.5 1.5 0 0 1 3 0v2.8z','M7.1 6.8a1.5 1.5 0 1 0 .01 0zM12 6.8a1.5 1.5 0 1 0 .01 0zM16.9 6.8a1.5 1.5 0 1 0 .01 0z'];
let EQ=skinLoad(),cat='territory',color=colorLoad();
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
// ---- painters ----
function landBg(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fb24f');g.addColorStop(1,'#6aa043');c.fillStyle=g;c.fillRect(0,0,w,h)}
function blob(c,w,h,terrId,borderId,cell,col,cxp,cyp,rx,ry){
 // tile-based nation blob so patterns look exactly like in game
 const T=Math.max(2,cell),gw=Math.ceil(w/T),gh=Math.ceil(h/T),base=rgb(col),inside=(x,y)=>{const dx=(x*T+T/2-cxp)/rx,dy=(y*T+T/2-cyp)/ry;return dx*dx+dy*dy+.12*Math.sin(x*.7)*Math.cos(y*.6)<1};
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){if(!inside(x,y))continue;const edge=!inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1);
  const cc=edge?skinBorder(borderId,base):skinCell(terrId,x,y,base,(Math.sin(x*.18)+Math.cos(y*.15))*.25+.5);c.fillStyle='rgba('+cc.map(Math.round).join(',')+','+(edge?.97:.78)+')';c.fillRect(x*T,y*T,T,T)}
}
function boatBadge(c,x,y,r,id){const col=skinHull(id)||color;c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=col;c.fill();c.lineWidth=Math.max(1.8,r*.17);c.strokeStyle='rgba(0,0,0,.5)';c.stroke();c.scale(r*1.25/24,r*1.25/24);c.translate(-12,-12);c.fillStyle=id==='ivory'?'#2a2a2a':'#fff';for(const d of BOAT_PATH)c.fill(new Path2D(d));c.restore()}
function trailArc(c,x0,y0,x1,y1,f,id,t){const arc=Math.min(120,Math.hypot(x1-x0,y1-y0)*.4),pos=q=>[x0+(x1-x0)*q,y0+(y1-y0)*q-Math.sin(Math.PI*q)*arc];c.lineCap='round';
 for(let j=8;j>0;j--){const a=Math.max(0,f-j*.03),b=Math.max(0,f-(j-1)*.03),[ax,ay]=pos(a),[bx,by]=pos(b);c.strokeStyle=skinTrail(id,j,t);c.lineWidth=5-j*.45;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke()}
 const[mx,my]=pos(f);c.fillStyle='#fff6c8';c.beginPath();c.arc(mx,my,4,0,7);c.fill()}
function blastAt(c,x,y,r,a,id){const bc=skinBlast(id),rr=r*(.35+.75*a);c.fillStyle='rgba('+bc[0]+','+bc[1]+','+bc[2]+','+(.6*(1-a))+')';c.beginPath();c.arc(x,y,rr,0,7);c.fill();c.strokeStyle='rgba('+bc[3]+','+bc[4]+','+bc[5]+','+(1-a)+')';c.lineWidth=3;c.stroke();
 if(id==='gold'){c.fillStyle='rgba(255,240,180,'+(1-a)+')';for(let q=0;q<12;q++){const an=q*.53+a*2,d=rr*(.6+.5*((q*7)%5)/5);c.fillRect(x+Math.cos(an)*d-1.5,y+Math.sin(an)*d-1.5,3,3)}}}
function preview(cv,kind,id){const c=cv.getContext('2d'),w=cv.width,h=cv.height;c.clearRect(0,0,w,h);
 if(kind==='territory'||kind==='border'){landBg(c,w,h);blob(c,w,h,kind==='territory'?id:EQ.territory,kind==='border'?id:EQ.border,4,color,w/2,h/2,w*.38,h*.38)}
 else if(kind==='trail'){c.fillStyle='#173f6b';c.fillRect(0,0,w,h);trailArc(c,20,h-20,w-30,h-30,.82,id,1.3)}
 else if(kind==='blast'){landBg(c,w,h);blastAt(c,w/2,h/2,h*.42,.35,id)}
 else if(kind==='boat'){c.fillStyle='#1f4f86';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.18)';c.setLineDash([4,6]);c.beginPath();c.moveTo(20,h*.7);c.quadraticCurveTo(w*.5,h*.2,w-20,h*.45);c.stroke();c.setLineDash([]);boatBadge(c,w*.5,h*.48,h*.2,id)}
}
// ---- animated loadout scene ----
const scene=$('#scene'),sc=scene.getContext('2d');let t0=performance.now();
function frame(now){const w=scene.width,h=scene.height,t=(now-t0)/1000;
 sc.fillStyle='#1d4f86';sc.fillRect(0,0,w,h);sc.fillStyle='#7fb24f';sc.beginPath();sc.ellipse(w*.34,h*.55,w*.33,h*.42,0,0,7);sc.fill();sc.fillStyle='#d6cc96';sc.beginPath();sc.ellipse(w*.86,h*.28,w*.16,h*.2,0,0,7);sc.fill();sc.fillStyle='#8fb85a';sc.beginPath();sc.ellipse(w*.86,h*.28,w*.14,h*.18,0,0,7);sc.fill();
 const grow=.75+.25*Math.min(1,(t%8)/4);blob(sc,w,h,EQ.territory,EQ.border,5,color,w*.34,h*.55,w*.3*grow,h*.38*grow);
 const f=(t%3)/2.2;if(f<=1)trailArc(sc,w*.36,h*.5,w*.86,h*.28,f,EQ.trail,t);else blastAt(sc,w*.86,h*.28,55,(f-1)/.36,EQ.blast);
 const bp=(t%6)/6,bx=w*.62+Math.sin(bp*Math.PI*2)*30,by=h*.78+Math.cos(bp*Math.PI*2)*10;boatBadge(sc,bx,by,15,EQ.boat);
 requestAnimationFrame(frame)}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame);else frame(performance.now()+2200);
// ---- UI ----
const SOL=n=>(Math.round(n*1000)/1000).toLocaleString('en',{minimumFractionDigits:2,maximumFractionDigits:3})+' SOL';
const say=t=>{$('#msg').textContent=t};
function refreshBal(){const b=balGet();$('#bal').textContent=SOL(b);const nb=$('.bal');if(nb)nb.textContent=SOL(b);$('#crb').textContent=crGet().toLocaleString()}
const CR=n=>n.toLocaleString()+' Credits';
function dur(h){if(h<=0)return'now';const m=Math.ceil(h*60);return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')}
let openRoom=null;
function sceneDraw(f,fill){Bunker.state()}
function farmTick(){const f=farmLoad(),n=farmPending(f),cap=farmCap(f),rate=farmRate(f),boost=f.boost>Date.now(),pw=f.fuel>Date.now(),eff=Math.round(rate*(1+(boost?BOOST.mult-1:0)+(pw?RIG.fuelMult:0))*10)/10,full=n>=cap;
 $('#fpend').textContent=n.toLocaleString();$('#fcap').textContent='of '+cap.toLocaleString()+' Credits';$('#ffill').classList.toggle('full',full);$('#ffill i').style.width=Math.min(100,n/cap*100)+'%';
 $('#fstat').textContent=full?'The vault is full and the miners have stopped. Collect to start them again.':'Mining '+eff+' Credits an hour'+(pw?' with the generator running':', generator out of fuel')+(boost?' (boosted)':'')+'. Full in '+dur((cap-n)/eff)+'.';
 $('#fcollect').disabled=n<1;$('#fcollect').textContent=n<1?'Nothing to collect yet':'Collect '+CR(n);
 $('#tg-mint').textContent=eff+' / hour · '+rigActive(f)+'/'+rigSlots(f)+' cards';$('#tg-gen').textContent=pw?dur(fuelLeft(f))+' of fuel':'Out of fuel';$('#tg-recon').textContent=!f.run?'Team ready':f.run>Date.now()?'Back in '+dur((f.run-Date.now())/36e5):'Team is back';$('#tg-vault').textContent=n.toLocaleString()+' / '+cap.toLocaleString();$('#tg-relay').textContent='+'+FARM.relay.val[f.relay]+'% per match';
 const st=Math.round(Math.min(1,n/cap)*8);if(st!==farmTick.st){farmTick.st=st;sceneDraw(f,Math.min(1,n/cap))}}
function popHtml(k){const f=farmLoad(),have=crGet();
 if(k==='bench')return'<button class="x" type="button" data-close aria-label="Close">×</button><h3>Workbench<span>LOADOUT</span></h3><p>Everything your nation wears in a match. Pick a slot to change it.</p>'+SKIN_CATS.map(([c,nm])=>{const it=itemOf(c,EQ[c]);return'<div class="sl"><span>'+nm+'</span><b style="color:'+TIER_COL[it.tier]+'">'+it.name+'</b></div>'}).join('')+'<button class="btn pri" type="button" data-shop>Open the shop</button>';
 if(k==='gen'){const left=fuelLeft(f),on=left>0;return'<button class="x" type="button" data-close aria-label="Close">×</button><h3>Generator<span>'+(on?'RUNNING':'OFF')+'</span></h3><div class="gauge"><i style="width:'+Math.min(100,left/RIG.fuelMax*100)+'%"></i></div><p>While it has fuel, the miners make '+Math.round(RIG.fuelMult*100)+'% more. Fuel can’t be bought. Every match you finish brings back '+RIG.fuelMatch+' hours, and a win brings '+(RIG.fuelMatch+RIG.fuelWin)+'.</p><div class="now">'+(on?dur(left)+' of fuel left':'Out of fuel')+'</div><div class="next">The tank holds '+RIG.fuelMax+' hours</div><a class="btn pri" href="/game">Play a match for fuel</a>'}
 if(k==='recon'){const out=f.run>Date.now(),back=f.run&&!out;return'<button class="x" type="button" data-close aria-label="Close">×</button><h3>Recon<span>'+(out?'TEAM OUT':back?'TEAM BACK':'TEAM READY')+'</span></h3><p>Send a team out for '+RECON.hours+' hours. They come back with '+RECON.min+' to '+RECON.max+' Credits, and now and then a graphics card.</p>'+(out?'<div class="now">Back in '+dur((f.run-Date.now())/36e5)+'</div><button class="btn" type="button" disabled>Team is out</button>':back?'<div class="now">The team is back</div><button class="btn pri" type="button" data-act="reconclaim">Collect what they found</button>':'<div class="now">Costs '+CR(RECON.cost)+'</div><button class="btn'+(have>=RECON.cost?' pri':'')+'" type="button" data-act="recon">Send the team</button>'+(have<RECON.cost?'<p style="font-size:12px">You have '+CR(have)+'.</p>':''))}
 const m=FARM[k],l=f[k],top=l>=m.max,c=top?0:m.cost(l),boost=f.boost>Date.now();
 let h='<button class="x" type="button" data-close aria-label="Close">×</button><h3>'+m.name+'<span>LEVEL '+l+' / '+m.max+'</span></h3><div class="pips" aria-hidden="true">'+Array.from({length:m.max},(_,i)=>'<i class="'+(i<l?'on':'')+'"></i>').join('')+'</div><p>'+m.what+'</p><div class="now">'+m.unit(l)+'</div><div class="next">'+(top?'Top level':'Next level: '+m.unit(l+1))+'</div>';
 if(k==='mint'){const pw=f.fuel>Date.now(),r=farmRate(f),e=Math.round(r*(1+(boost?BOOST.mult-1:0)+(pw?RIG.fuelMult:0))*10)/10;h+='<div class="sum"><div><span>Miners, level '+l+'</span><b>'+FARM.mint.val[l]+'</b></div><div><span>Graphics cards</span><b>+'+Math.round(rigBonus(f)*100)+'%</b></div><div><span>Generator</span><b>'+(pw?'+'+Math.round(RIG.fuelMult*100)+'%':'off')+'</b></div>'+(boost?'<div><span>Boost</span><b>+'+Math.round((BOOST.mult-1)*100)+'%</b></div>':'')+'<div class="tot"><span>You make</span><b>'+e+' / hour</b></div></div>'}
 h+=top?'<button class="btn" type="button" disabled>Maxed</button>':'<button class="btn'+(have>=c?' pri':'')+'" type="button" data-up="'+k+'">Upgrade · '+CR(c)+'</button>'+(have<c?'<p style="font-size:12px">You have '+CR(have)+'.</p>':'');
 if(k==='mint'){const sl=rigSlots(f),ins=rigInstalled(f),ac=ins.length,owned=GPUS.reduce((a,m)=>a+gpuCount(f,m.id),0),spare=Math.max(0,owned-sl);h+='<div class="rig"><div class="rh"><span>Graphics cards</span><b>'+ac+' / '+sl+' slots · +'+Math.round(rigBonus(f)*100)+'%</b></div><div class="cards" aria-hidden="true">'+Array.from({length:sl},(_,i)=>'<i class="'+(ins[i]?'on g-'+ins[i].id:'')+'" title="'+(ins[i]?ins[i].name:'Empty slot')+'"></i>').join('')+'</div><p style="font-size:12.5px">The rig runs your best cards. Each Miners level adds '+RIG.slotsPer+' slots.'+(spare?' '+spare+' weaker card'+(spare>1?'s are':' is')+' on the shelf.':'')+'</p><div class="gpus">'+GPUS.map(m=>{const n=gpuCount(f,m.id);return'<div class="gpu"><i class="chip g-'+m.id+'"></i><div><b>'+m.name+'</b><span>+'+Math.round(m.bonus*100)+'% output · you own '+n+'</span></div>'+(m.price?'<button class="btn'+(have>=m.price?' pri':'')+'" type="button" data-gpu="'+m.id+'"'+(n>=GPU_MAX?' disabled':'')+'>'+m.price.toLocaleString()+'</button>':'<span class="won">Win or top 3, '+RIG.dayCap+' a day</span>')+'</div>'}).join('')+'</div></div>'}
 if(k==='vault'){const n=farmPending(f);h+='<button class="btn" type="button" data-act="collect"'+(n<1?' disabled':'')+'>'+(n<1?'Nothing to collect yet':'Collect '+CR(n))+'</button>'}
 if(k==='mint'&&!STEAM_ED)h+='<button class="btn" type="button" data-act="boost"'+(boost?' disabled':'')+'>'+(boost?'Boost running: '+dur((f.boost-Date.now())/36e5)+' left':'Boost ×'+BOOST.mult+' for '+BOOST.hours+'h · '+BOOST.price+' SOL')+'</button>';
 return h}
function showRoom(k){openRoom=k;const p=$('#pop');$$('.hot,.tag').forEach(e=>e.classList.toggle('on',e.dataset.room===k));if(!k){p.hidden=true;return}p.dataset.at=k;p.innerHTML=popHtml(k);p.hidden=false}
function farmUI(){farmTick.st=-1;farmTick();if(openRoom)showRoom(openRoom)}
function priceHtml(cat,id){const it=itemOf(cat,id),p=priceOf(cat,id);if(p==null)return'';const c=crPrice(cat,id);if(STEAM_ED)return CR(c);return(p!==it.price?'<span class="was">'+it.price+'</span>':'')+p+' SOL'+(c?'<span class="alt">or '+CR(c)+'</span>':'')}
function btnFor(cat,id){const it=itemOf(cat,id),eq=cat==='color'?color===id:EQ[cat]===id;
 if(isOwned(cat,id))return'<button class="btn" type="button" data-eq="'+id+'" data-cat="'+cat+'">'+(eq?'Equipped':'Equip')+'</button>';
 if(it.price==null){const pt=passTierOf(cat,id);return'<button class="btn" type="button" disabled title="'+(pt&&pt.track==='prem'?'Premium':'Free')+' track">Tier '+(pt?pt.tier:'?')+(pt&&pt.track==='prem'?' ★':'')+'</button>'}
 return'<button class="btn buy" type="button" data-buy="'+id+'" data-cat="'+cat+'">Buy</button>'}
function card(cat,s,extra){const eq=cat==='color'?color===s.id:EQ[cat]===s.id,p=priceOf(cat,s.id);
 return'<article class="card it'+(eq&&isOwned(cat,s.id)?' eq':'')+'"><canvas width="250" height="150" data-id="'+s.id+'" data-cat="'+cat+'" aria-hidden="true"></canvas><div class="ii"><span class="tier" style="color:'+TIER_COL[s.tier]+'">'+s.tier+(extra||'')+'</span><h3>'+s.name+'</h3><p>'+s.desc+'</p><div class="row"><span class="price '+(s.price?'':'free')+'">'+(isOwned(cat,s.id)?'Owned':s.price===0?'Free':s.price==null?'Season pass':priceHtml(cat,s.id))+'</span>'+btnFor(cat,s.id)+'</div></div></article>'}
function paintCanvases(root){root.querySelectorAll('canvas[data-cat]').forEach(cv=>preview(cv,cv.dataset.cat,cv.dataset.id))}
function preview2(cv,cat,id){if(cat==='color'){const c=cv.getContext('2d'),w=cv.width,h=cv.height;landBg(c,w,h);blob(c,w,h,EQ.territory,EQ.border,4,id,w/2,h/2,w*.38,h*.38)}else preview(cv,cat,id)}
const _prev=preview;preview=function(cv,cat,id){return cat==='color'?preview2(cv,cat,id):_prev(cv,cat,id)};
function slots(){$('#slots').innerHTML=SKIN_CATS.map(([k,n])=>{const it=itemOf(k,EQ[k]);return'<div class="slot"><span>'+n+'</span><b style="color:'+TIER_COL[it.tier]+'">'+it.name+'</b></div>'}).join('')}
function items(){const L=SKINS[cat];$('#items').innerHTML=L.map(s=>card(cat,s)).join('');paintCanvases($('#items'))}
function cols(){$('#cols').innerHTML=SKINS.color.map(c=>{const own=isOwned('color',c.id),p=priceOf('color',c.id);return'<button type="button" style="background:'+c.id+'" data-c="'+c.id+'" title="'+c.name+(own?'':p==null?' · season pass reward':' · '+p+' SOL')+'" aria-label="'+c.name+(own?'':', locked')+'" class="'+(c.id===color?'on':'')+(own?'':' lock')+'"></button>'}).join('')}
function feat(){const F=featured();$('#feat').innerHTML=F.map(([c,id])=>card(c,itemOf(c,id),' · <span class="off">-'+Math.round(FEATURE_OFF*100)+'%</span>')).join('');paintCanvases($('#feat'))}
function tick(){const ms=weekEnds()-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;$('#cd').textContent='New items in '+(d?d+'d ':'')+h+'h '+m+'m';if(ms<1000)setTimeout(()=>{feat();items()},1500)}
function bund(){$('#bund').innerHTML=BUNDLES.map(b=>{const p=bundlePrice(b),full=bundleFull(b);return'<article class="card bd"><h3>'+b.name+'</h3><p>'+b.desc+'</p><div class="chips">'+b.items.map(([c,i])=>'<span class="chip'+(isOwned(c,i)?' own':'')+'">'+itemOf(c,i).name+'</span>').join('')+'</div><div class="row"><span class="price">'+(p>0?(STEAM_ED?CR(crCost('bundle',null,b.id)):'<span class="was">'+full.toFixed(2)+'</span>'+p.toFixed(2)+' SOL'):'All owned')+'</span>'+(p>0?'<button class="btn buy" type="button" data-bundle="'+b.id+'">Buy bundle</button>':'')+'</div></article>'}).join('')}
function passUI(){const xp=xpGet(),lv=passLevel(),pr=passPremium(),into=lv>=PASS.tiers?PASS.xpPer:xp%PASS.xpPer;
 $('#lvl').textContent='Tier '+lv;$('#xpt').textContent=lv>=PASS.tiers?'Season complete':into+' / '+PASS.xpPer+' XP to tier '+(lv+1);$('#xpf').style.width=(into/PASS.xpPer*100)+'%';
 $('#passbtn').innerHTML=pr?'<span class="pill ok">Premium unlocked</span>':'<button class="btn pri" type="button" id="buypass">Unlock premium · '+(STEAM_ED?CR(crCost('pass')):PASS.price+' SOL')+'</button>';
 let h='';for(let t=1;t<=PASS.tiers;t++){if(!PASS.free[t]&&!PASS.prem[t])continue;const cell=(tr)=>{const r=PASS[tr][t];if(!r)return'<div class="rw empty'+(tr==='prem'?' prem':'')+'"></div>';const it=itemOf(r[0],r[1]),on=t<=lv&&(tr==='free'||pr);
   return'<div class="rw'+(tr==='prem'?' prem':'')+(on?' on':' lock')+'" title="'+it.name+'"><canvas width="116" height="68" data-cat="'+r[0]+'" data-id="'+r[1]+'"></canvas>'+it.name+'</div>'};
  h+='<div class="tc'+(t<=lv?' got':'')+(t>lv&&!h.includes(' cur')?' cur':'')+'"><div class="tn">Tier '+t+'</div>'+cell('free')+cell('prem')+'</div>'}
 $('#track').innerHTML=h;paintCanvases($('#track'));const cur=$('#track .cur');if(cur)$('#track').scrollLeft=Math.max(0,cur.offsetLeft-$('#track').offsetLeft-120)}
function all(){refreshBal();farmUI();slots();cols();feat();bund();passUI();items()}
// ---- buying ----
let pend=null;
function openBuy(kind,cat,id){pend={kind,cat,id};const d=$('#dlg'),cv=$('#dcv');let name,tier,desc,cost;
 if(kind==='item'){const it=itemOf(cat,id);name=it.name;tier=it.tier+' · '+(SHOP_CATS.find(c=>c[0]===cat)||[0,''])[1];desc=it.desc;cost=priceOf(cat,id);preview(cv,cat,id)}
 else if(kind==='bundle'){const b=BUNDLES.find(x=>x.id===id);name=b.name;tier='Bundle';desc=b.items.filter(([c,i])=>!isOwned(c,i)).map(([c,i])=>itemOf(c,i).name).join(', ');cost=bundlePrice(b);const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);const [c0,i0]=b.items[0];_prev(cv,c0,i0)}
 else{name='Frontline premium pass';tier='Season 1';desc='Unlocks the premium track: '+Object.keys(PASS.prem).length+' rewards, including everything on tiers you have already reached.';cost=PASS.price;const c=cv.getContext('2d');const g=c.createLinearGradient(0,0,cv.width,cv.height);g.addColorStop(0,'#3a2f0a');g.addColorStop(1,'#111a15');c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#ffd34d';c.font='900 64px Barlow Condensed, system-ui';c.textAlign='center';c.fillText('PREMIUM',cv.width/2,cv.height/2+20)}
 const bal=balGet(),short=bal+1e-9<cost;
 $('#dt').textContent=name;$('#dtier').textContent=tier;$('#dd').textContent=desc;$('#dp').textContent=SOL(cost);$('#da').textContent=short?'—':SOL(bal-cost);
 const crc=crCost(kind,cat,id),crOk=crc!=null&&crGet()>=crc,dcr=$('#dcr');dcr.hidden=crc==null;if(crc!=null){dcr.textContent=crOk?'Buy with '+CR(crc):CR(crc)+' needed (you have '+crGet().toLocaleString()+')';dcr.disabled=!crOk}
 $('#dok').textContent='Buy with '+SOL(cost);if(STEAM_ED){$('#dp').textContent=CR(crc);$('#da').textContent=crOk?CR(crGet()-crc):'—'}
 $('#derr').textContent=STEAM_ED?(crOk?'':'Not enough Credits yet. Win matches and collect from your vault.'):short&&!crOk?'Not enough SOL. You have '+SOL(bal)+'.'+(crc!=null?' You can also earn the Credits for this in your hideout.':''):'';$('#dok').disabled=short;$('#ddep').hidden=!short;$('#dtop').hidden=!short;
 d.showModal()}
$('#dcr').addEventListener('click',()=>finishBuy('cr'));
$('#fcollect').addEventListener('click',()=>collectNow());
async function collectNow(){const R=await doCollect();if(R.r){say(R.r);return}all();if(R.n)say('Collected '+CR(R.n)+'.')}

$('#dok').addEventListener('click',()=>finishBuy());
async function finishBuy(cur){if(!pend||finishBuy.busy)return;finishBuy.busy=true;let r;try{r=(await doBuy(pend.kind,pend.cat,pend.id,cur)).r}finally{finishBuy.busy=false}if(r){$('#derr').textContent=r;return}
 let nm;if(pend.kind==='item'){nm=itemOf(pend.cat,pend.id).name;if(pend.cat==='color'){color=pend.id;lsSet('mf_color',color)}else{EQ[pend.cat]=pend.id;skinSave(EQ)}}else if(pend.kind==='bundle')nm=BUNDLES.find(b=>b.id===pend.id).name;else nm='Premium pass';
 $('#dlg').close();all();say(nm+' unlocked'+(pend.kind==='item'?' and equipped.':'.'));pend=null}
$('#dtop').addEventListener('click',async()=>{const R=await doTopup();if(R.r){$('#derr').textContent=R.r;return}refreshBal();if(pend)openBuy(pend.kind,pend.cat,pend.id)});
$('#topup').addEventListener('click',async()=>{const R=await doTopup();if(R.r){say(R.r);return}refreshBal();say('Added 1 test SOL. This is not real money.')});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.up){const k=t.dataset.up;t.disabled=true;doUpgrade(k).then(R=>{t.disabled=false;if(R.r){say(R.r);return}all();say(FARM[k].name+' upgraded to level '+farmLoad()[k]+'.')});return}
 if(t.dataset.room){showRoom(openRoom===t.dataset.room?null:t.dataset.room);return}
 if(t.dataset.close!==undefined){showRoom(null);return}
 if(t.dataset.shop!==undefined){showRoom(null);$('#tabs').scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.act==='collect'){collectNow();return}
 if(t.dataset.gpu){const id=t.dataset.gpu,m=GPUS.find(x=>x.id===id);t.disabled=true;doGpu(id).then(R=>{if(R.r){say(R.r);all();return}all();say(m.name+' installed. Miners now make '+farmRate(farmLoad())+' Credits an hour.')});return}
 if(t.dataset.act==='recon'){t.disabled=true;doRecon().then(R=>{if(R.r){say(R.r);all();return}all();say('Recon team sent. Back in '+RECON.hours+' hours.')});return}
 if(t.dataset.act==='reconclaim'){t.disabled=true;doReconClaim().then(R=>{if(R.r){say(R.r);all();return}all();say('The team brought back '+CR(R.n||0)+(R.card?' and a graphics card':'')+'.')});return}
 if(t.dataset.act==='boost'){doBoost().then(R=>{if(R.r){say(R.r);return}all();say('Boost on: the miners run at ×'+BOOST.mult+' for '+BOOST.hours+' hours.')});return}
 if(t.dataset.buy){openBuy('item',t.dataset.cat,t.dataset.buy);return}
 if(t.dataset.bundle){openBuy('bundle',null,t.dataset.bundle);return}
 if(t.id==='buypass'){openBuy('pass');return}
 if(t.dataset.eq){const c=t.dataset.cat,id=t.dataset.eq;if(!isOwned(c,id))return;if(c==='color'){color=id;lsSet('mf_color',id)}else{EQ[c]=id;skinSave(EQ)}doLoadout();all();say(itemOf(c,id).name+' equipped.');return}
 if(t.parentElement&&t.parentElement.id==='cols'){const id=t.dataset.c;if(isOwned('color',id)){color=id;lsSet('mf_color',id);doLoadout();all();say(itemOf('color',id).name+' equipped.')}else if(priceOf('color',id)!=null)openBuy('item','color',id);else{const pt=passTierOf('color',id);say(itemOf('color',id).name+' is a season pass reward (tier '+pt.tier+(pt.track==='prem'?', premium':'')+').')}}});
$('#tabs').innerHTML=SHOP_CATS.map(([k,n])=>'<button type="button" role="tab" data-c="'+k+'" class="'+(k===cat?'on':'')+'">'+n+'</button>').join('');
$$('#tabs button').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.c;$$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));items()}));
addEventListener('storage',()=>{EQ=skinLoad();color=colorLoad();all()});
addEventListener('mf-sync',()=>{try{EQ=skinLoad();color=colorLoad()}catch(_){}all()});
mfConnect().then(on=>{const dt=document.getElementById('denTitle');if(dt&&on&&MF_SYNC.name)dt.textContent=MF_SYNC.name+(/s$/i.test(MF_SYNC.name)?'’':'’s')+' Hideout';const n=document.querySelector('.sample');if(n)n.textContent=on?'Testing phase: your Credits, items and hideout are saved on the game server. The SOL shown is a test balance; nothing real is charged.':'Offline: progress is saved on this device only. Credits, rooms and purchases move to your account when the game server is reachable.'});
// ---- BUNKER START ----
// ---- The bunker: a walkable top-down view of the hideout. Presentation only: every number it shows comes from
// farmLoad/farmPending/farmCap, and every action still goes through showRoom and the panel's own buttons. ----
const Bunker=(()=>{
const cv=$('#bunker');if(!cv||!cv.getContext)return{state(){},walkTo(){}};
const wrap=cv.parentElement,ctx=cv.getContext('2d');
const W=1080,H=720,WT=26,FY=84,PR=12,OUT='#060c14',TAU=Math.PI*2;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
let touch=matchMedia('(pointer: coarse)').matches;
let s=1,dpr=1,cw=0,ch=0,ox=0,oxT=0,oy=0,base=null,baseSig='',rock=null,raf=0,last=0,T=0,inView=true,pollT=9;
const lightCv=document.createElement('canvas'),lctx=lightCv.getContext('2d');
const S={mint:1,vault:1,relay:1,fill:0,step:0,boost:false,full:false,col:'#00a2ff'};
// stations: box = the solid footprint you bump into and can click, ip = where the commander stands to use it
const ST={
 mint:{name:'Miners',box:[58,84,336,214],ip:[226,326],plate:[226,13]},
 vault:{name:'Vault',box:[474,84,250,194],ip:[566,306],plate:[566,13]},
 relay:{name:'Relay',box:[748,84,288,98],ip:[900,210],plate:[900,13]},
 bench:{name:'Workbench',box:[816,402,238,120],ip:[920,550],plate:[920,368]},
 gen:{name:'Generator',box:[458,392,164,110],ip:[540,532],plate:[540,372]},
 recon:{name:'Recon',box:[258,548,88,88],ip:[302,664],plate:[302,528]}};
const OB=[ST.mint.box,ST.vault.box,ST.relay.box,[1000,226,54,118],[790,380,264,72],[816,452,238,70],[26,410,204,68],[44,452,154,74],
 [46,580,72,106],[130,626,74,68],[258,548,88,88],[458,392,164,110],[396,440,62,66]];
const LAMPS=[[226,140,235,1,'#cfe6ff'],[566,150,215,1,'#ffe2a8'],[900,140,225,1,'#bfe0ff'],[540,452,215,.95,'#ffb85c'],[930,496,185,.95,'#ffd9a0'],[160,540,190,.8,'#ffd9a0'],[540,682,140,.6,'#ff6a5a'],[740,330,150,.3,'#cfe6ff'],[330,640,150,.3,'#cfe6ff']];
const P={x:540,y:612,a:-Math.PI/2,ph:0,moving:false,path:null,open:null,stuck:0};
const keys=new Set();let near=null,hover=null;
const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ha=(hex,a)=>{const n=parseInt(hex.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'};
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
const noise=t=>{const v=Math.sin(Math.floor(t)*91.7)*43758.5453;return v-Math.floor(v)};
// ---- small drawing vocabulary ----
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function fs(c,fill,lw,stroke){if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=stroke||OUT;c.stroke()}}
function box(c,x,y,w,h,r,fill,lw,stroke){rr(c,x,y,w,h,r);fs(c,fill,lw===undefined?2.2:lw,stroke)}
function circ(c,x,y,r,fill,lw,stroke){c.beginPath();c.arc(x,y,r,0,TAU);fs(c,fill,lw,stroke)}
function line(c,pts,col,lw,cap){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=col;c.lineWidth=lw;c.lineCap=cap||'round';c.lineJoin='round';c.stroke()}
function lg(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function hazard(c,x,y,w,h,step,a){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#16191d';c.fillRect(x,y,w,h);c.fillStyle='#d9a520';
 for(let i=-h;i<w+h;i+=step*2){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+h,y);c.lineTo(x+i+h+step,y);c.lineTo(x+i+step,y+h);c.fill()}c.restore();if(a)return}
function frameHaz(c,x,y,w,h,t){hazard(c,x,y,w,t,9);hazard(c,x,y+h-t,w,t,9);hazard(c,x,y+t,t,h-2*t,9);hazard(c,x+w-t,y+t,t,h-2*t,9)}
// cables on the floor, as sampled curves so power pulses can run along them
const bez=(a,b,c2,d)=>{const o=[];for(let i=0;i<=24;i++){const t=i/24,u=1-t;o.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c2[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c2[1]+t*t*t*d[1]])}return o};
const CABLES=[bez([462,432],[420,420],[404,360],[388,300]),bez([536,396],[530,350],[560,330],[560,280]),bez([618,424],[700,400],[730,260],[772,182]),bez([618,462],[690,470],[740,520],[816,500]),bez([500,500],[480,560],[300,500],[232,470])];

// ---- static layer: everything that never animates, painted once per size or state change ----
function paintFloor(c){const R=rng(11);
 c.fillStyle='#4a5562';c.fillRect(0,0,W,H);
 for(let y=FY;y<H;y+=102)for(let x=WT-((y/102|0)%2)*64;x<W;x+=128){const v=R();c.fillStyle='rgba('+(v>.5?'255,255,255,':'0,0,0,')+(Math.abs(v-.5)*.11).toFixed(3)+')';c.fillRect(x,y,128,102)}
 for(let i=0;i<34;i++){const x=R()*W,y=FY+R()*(H-FY),r=18+R()*70,g=c.createRadialGradient(x,y,0,x,y,r),d=R()<.72;g.addColorStop(0,d?'rgba(14,20,28,'+(.1+R()*.16)+')':'rgba(210,220,230,'+(.03+R()*.05)+')');g.addColorStop(1,'rgba(0,0,0,0)');
  c.save();c.translate(x,y);c.scale(1,.55+R()*.5);c.translate(-x,-y);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
 for(let i=0;i<2600;i++){c.fillStyle=R()>.55?'rgba(255,255,255,.055)':'rgba(0,0,0,.13)';c.fillRect(R()*W,FY+R()*(H-FY),.8+R()*1.8,.8+R()*1.8)}
 c.lineCap='butt';
 for(let y=FY;y<H;y+=102){line(c,[WT,y,W-WT,y],'rgba(9,14,21,.6)',2,'butt');line(c,[WT,y+1.6,W-WT,y+1.6],'rgba(255,255,255,.06)',1,'butt');
  for(let x=WT-((y/102|0)%2)*64+128;x<W-WT;x+=128){line(c,[x,y,x,y+102],'rgba(9,14,21,.6)',2,'butt');line(c,[x+1.6,y,x+1.6,y+102],'rgba(255,255,255,.06)',1,'butt')}}
 for(let i=0;i<11;i++){let x=60+R()*(W-120),y=FY+30+R()*(H-FY-70),a=R()*TAU;const pts=[x,y];for(let k=0;k<5+R()*6;k++){a+=(R()-.5)*1.5;const l=8+R()*22;x+=Math.cos(a)*l;y+=Math.sin(a)*l;pts.push(x,y)}
  line(c,pts,'rgba(7,11,17,.62)',1.3);line(c,pts.map((v,j)=>v+(j%2?1.1:.6)),'rgba(255,255,255,.07)',.8)}
 // worn paint: a walk lane from the blast door, bay numbers, a drag mark
 c.save();c.globalAlpha=.5;c.setLineDash([26,14]);line(c,[494,668,494,548],'#d9a520',4,'butt');line(c,[586,668,586,548],'#d9a520',4,'butt');c.setLineDash([]);c.restore();
 c.save();c.font='900 58px "Barlow Condensed",system-ui,sans-serif';c.fillStyle='rgba(226,232,238,.13)';c.textAlign='center';
 c.fillText('01',226,378);c.fillText('02',566,372);c.fillText('03',690,236);c.fillText('04',760,598);c.restore();
 frameHaz(c,436,372,208,150,9);
 // chips knocked out of the paint
 for(let i=0;i<900;i++){const x=R()*W,y=FY+R()*(H-FY);c.fillStyle='rgba(74,85,98,'+(.5+R()*.5)+')';c.fillRect(x,y,1+R()*4,1+R()*3)}
 for(const[dx,dy]of[[330,356],[700,640]]){box(c,dx-16,dy-16,32,32,3,'#27313d',2);for(let i=-10;i<=10;i+=5)line(c,[dx+i,dy-11,dx+i,dy+11],'#0a0f16',2.2,'butt')}
 c.strokeStyle='rgba(8,12,18,.22)';c.lineWidth=7;c.beginPath();c.moveTo(250,640);c.quadraticCurveTo(360,690,470,650);c.stroke();
}
function paintCables(c){for(const cb of CABLES){const f=cb.flat();line(c,f.map((v,i)=>v+(i%2?3:1.5)),'rgba(0,0,0,.4)',6);line(c,f,'#0d141d',5.5);line(c,f.map((v,i)=>v-(i%2?1.3:.6)),'#3a4959',1.2);
  for(const i of[5,12,19]){const[x,y]=cb[i];box(c,x-5,y-5,10,10,2,'#55616d',1.5)}}}
function paintAO(c){const k=base.width/W,n=Math.min(4,1+Math.floor((S.mint-1)/3)),FAR=4000;c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=22*k;c.shadowOffsetY=8*k;c.shadowOffsetX=(FAR+4)*k;c.fillStyle='#000';
 const L=[[478,96,176,184],[668,194,54,84],[752,96,58,58],[826,92,206,68],[1002,228,50,114],[790,380,264,72],[820,452,232,70],[26,410,204,68],[46,452,150,73],[46,580,72,106],[132,628,72,62],[456,390,168,112],[398,486,15,20]];
 for(let i=0;i<n;i++)L.push([64+i*82,98,74,198]);
 for(const[x,y,w,h]of L)c.fillRect(x-FAR,y,w,h);for(const[x,y,r]of[[302,592,41],[414,462,14.5],[434,486,14.5],[886,174,10],[256,618,9],[352,612,9]]){c.beginPath();c.arc(x-FAR,y,r,0,TAU);c.fill()}c.restore();
 let g=lg(c,0,FY,0,FY+46,'rgba(0,0,0,.55)','rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(WT,FY,W-2*WT,46);
 g=lg(c,WT,0,WT+30,0,'rgba(0,0,0,.42)','rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(WT,FY,30,H-FY);
 g=lg(c,W-WT,0,W-WT-30,0,'rgba(0,0,0,.42)','rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(W-WT-30,FY,30,H-FY);
 g=lg(c,0,H-WT,0,H-WT-26,'rgba(0,0,0,.4)','rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(WT,H-WT-26,W-2*WT,26)}
function wallFace(c,x,y,w,h,seed){const R=rng(seed);c.fillStyle=lg(c,0,y,0,y+h,'#445262','#2c3744');c.fillRect(x,y,w,h);
 for(let i=0;i<w/14;i++){const sx=x+R()*w,sw=2+R()*9,g=lg(c,0,y,0,y+h*(.4+R()*.6),'rgba(10,15,22,'+(.12+R()*.2)+')','rgba(10,15,22,0)');c.fillStyle=g;c.fillRect(sx,y,sw,h)}
 for(let sx=x+70;sx<x+w-20;sx+=96){line(c,[sx,y,sx,y+h],'rgba(8,12,18,.5)',1.6,'butt');line(c,[sx+1.5,y,sx+1.5,y+h],'rgba(255,255,255,.07)',1,'butt');
  circ(c,sx-48,y+h*.3,2,'rgba(8,12,18,.55)');circ(c,sx-48,y+h*.68,2,'rgba(8,12,18,.55)')}
 c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x,y,w,4);c.fillStyle='#1a232e';c.fillRect(x,y+h-6,w,6);line(c,[x,y+h,x+w,y+h],OUT,2,'butt')}
function wallTop(c,x,y,w,h){c.fillStyle='#0f1926';c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle='rgba(120,150,185,.09)';c.lineWidth=1;c.beginPath();for(let i=-h;i<w;i+=9){c.moveTo(x+i,y+h);c.lineTo(x+i+h,y)}c.stroke();c.restore()}
function paintWalls(c){
 wallTop(c,0,0,W,WT);wallTop(c,0,0,WT,H);wallTop(c,W-WT,0,WT,H);wallTop(c,0,H-WT,W,WT);
 c.strokeStyle='#2c415c';c.lineWidth=2;c.strokeRect(WT,WT,W-2*WT,H-2*WT);c.strokeStyle=OUT;c.lineWidth=2.5;c.strokeRect(1.2,1.2,W-2.4,H-2.4);
 wallFace(c,WT,WT,W-2*WT,FY-WT,3);
 // partitions: the workshop wall and the quarters wall
 for(const[x,y,w,sd]of[[790,380,264,5],[26,410,204,9]]){wallFace(c,x,y+22,w,sd===5?50:46,sd);wallTop(c,x,y,w,22);c.strokeStyle='#2c415c';c.lineWidth=2;c.strokeRect(x,y,w,22);c.strokeStyle=OUT;c.lineWidth=2;c.strokeRect(x,y,w,22+(sd===5?50:46))}
 // blast door set into the south wall, with a tread plate in front
 box(c,478,H-WT-2,124,WT+2,2,'#1a232e',2.2);hazard(c,486,H-WT+3,108,WT-8,10);box(c,486,H-WT+3,108,WT-8,2,null,2.2);box(c,520,H-WT+7,40,10,2,'#55616d',1.8);circ(c,540,H-WT+12,3,'#c9a03a',1.2);
 box(c,492,670,96,24,2,'#394451',2);c.fillStyle='rgba(255,255,255,.1)';for(let x=498;x<586;x+=8)for(let y=675;y<692;y+=7)c.fillRect(x+((y/7|0)%2)*4,y,3,1.6);
 // services on the north wall: a main, a conduit, valve, fuse box, lamp housings, vent
 const py=38;line(c,[WT,py+3,W-WT,py+3],'rgba(0,0,0,.45)',11,'butt');line(c,[WT,py,W-WT,py],'#5d6c7b',9,'butt');line(c,[WT,py-2.6,W-WT,py-2.6],'#8b9aa9',2,'butt');line(c,[WT,py+4.4,W-WT,py+4.4],'#36424e',1.4,'butt');
 for(let x=70;x<W-40;x+=152){box(c,x-4,py-7,8,14,1.5,'#748392',1.6)}
 line(c,[WT,62,410,62,410,FY],'#232d39',4,'butt');line(c,[452,FY,452,62,W-WT,62],'#232d39',4,'butt');line(c,[WT,61,410,61],'#42505f',1,'butt');line(c,[452,61,W-WT,61],'#42505f',1,'butt');
 box(c,414,46,34,34,3,'#6c7986',2);box(c,418,50,26,26,2,'#566370',1.2,'#2b3440');c.fillStyle='#d9a520';c.beginPath();c.moveTo(431,54);c.lineTo(439,70);c.lineTo(423,70);c.closePath();c.fill();line(c,[431,60,431,65],'#16191d',1.8);
 line(c,[356,py,356,py+16],'#5d6c7b',5,'butt');circ(c,356,py+18,8,null,3.4,OUT);circ(c,356,py+18,8,null,2,'#b8443a');line(c,[348,py+18,364,py+18,356,py+18,356,py+10,356,py+26],'#b8443a',1.6);circ(c,356,py+18,2.2,'#e0d7c0');
 circ(c,300,60,8,'#e6e2d2',2);line(c,[300,60,304,55],'#b8443a',1.5);
 for(const lx of[226,566,900]){box(c,lx-15,50,30,14,4,'#1c2531',2);box(c,lx-11,53,22,8,3,'#6e6a58',1)}
 box(c,680,44,40,34,3,'#1c2531',2.2);circ(c,700,61,13,'#0a0f16',1.5,'#3a4959');
 c.save();c.font='800 15px "Barlow Condensed",system-ui,sans-serif';c.fillStyle='rgba(226,232,238,.2)';c.fillText('SHELTER 7 · LEVEL B',110,76);c.restore();
 box(c,214,440,30,12,4,'#1c2531',2);box(c,218,443,22,6,3,'#6e6a58',1);
}
function rig(c,x,y,on){box(c,x,y,62,50,4,'#0d151f',2);if(!on){box(c,x+4,y+4,54,42,3,'#131c27',1,'#222d3a');for(const ry of[14,36]){line(c,[x+6,y+ry,x+56,y+ry],'#34414f',2.4,'butt');for(let k=0;k<5;k++)circ(c,x+10+k*10.5,y+ry,1,'#0a0f16')}return}
 c.fillStyle='#173a4c';c.fillRect(x+4,y+4,54,7);c.fillStyle='#0c1c26';for(let i=0;i<6;i++)c.fillRect(x+7+i*6,y+6,3,3);
 box(c,x+4,y+13,54,33,5,'#2a3747',1.5,'#070c13');line(c,[x+8,y+15.5,x+54,y+15.5],'rgba(255,255,255,.16)',1.2,'butt');
 for(const fx of[x+18,x+44]){circ(c,fx,y+30,11.5,'#080d14',1.4,'#48596d')}
 line(c,[x+31,y+17,x+31,y+43],'#1a2430',1.4,'butt')}
function paintMiners(c){const n=Math.min(4,1+Math.floor((S.mint-1)/3));
 for(let i=0;i<4;i++){const x=64+i*82,y=98;
  if(i>=n){c.save();c.setLineDash([10,8]);rr(c,x+3,y+3,68,182,4);c.lineWidth=2.4;c.strokeStyle='rgba(217,165,32,.42)';c.stroke();c.restore();for(const[bx,by]of[[x+10,y+10],[x+64,y+10],[x+10,y+178],[x+64,y+178]])circ(c,bx,by,2.6,'#1d2631',1,'#677585');continue}
  for(let k=0;k<3;k++){const col=['#c9a03a','#4d8fd0','#b8443a'][k];line(c,[x+16+k*20,y+4,x+16+k*20+(k-1)*3,FY+2],col,2.2)}
  box(c,x,y,74,186,5,'#1a2533',2.5);box(c,x+3,y+3,68,180,3,'#111a25',1,'#2f3d4e');
  for(let j=0;j<3;j++)rig(c,x+6,y+8+j*58,i*3+j<S.mint);
  for(const[bx,by]of[[x+1,y+1],[x+67,y+1],[x+1,y+179],[x+67,y+179]])box(c,bx,by,6,6,1,'#4b5b6e',1);
  box(c,x,y+186,74,12,2,'#0a1018',2.2);c.fillStyle='#2b3847';c.fillRect(x+8,y+190,30,4)}
 // power distribution cabinet at the end of the row
 box(c,378,236,14,56,2,'#56636f',2);c.fillStyle='#1a232e';c.fillRect(381,240,8,20)}
function paintVault(c){const cx=566,cy=184;
 box(c,478,96,176,176,8,'#5c6875',2.5);c.save();rr(c,478,96,176,176,8);c.clip();frameHaz(c,478,96,176,176,8);c.restore();rr(c,478,96,176,176,8);fs(c,null,2.5);
 box(c,486,104,160,160,4,'#56626f',1,'rgba(0,0,0,.4)');c.fillStyle='#343e4a';c.fillRect(480,272,172,7);line(c,[478,279,654,279],OUT,2,'butt');
 for(const[bx,by]of[[494,112],[638,112],[494,256],[638,256]])circ(c,bx,by,3.4,'#2b3541',1.2,'#8795a3');
 circ(c,cx,cy,80,'#222c38',2.5);circ(c,cx,cy,73,null,7,'#080d14');
 box(c,cx+52,cy-28,32,56,5,'#414e5c',2.2);circ(c,cx+74,cy-18,3.4,'#8f9dab',1);circ(c,cx+74,cy+18,3.4,'#8f9dab',1);
 circ(c,cx,cy,63,lg(c,cx-50,cy-50,cx+50,cy+50,'#b4c1cd','#53616f'),2.5);
 for(const r of[55,45,35]){circ(c,cx,cy,r,null,1,'rgba(0,0,0,.2)');circ(c,cx-.7,cy-.7,r-1.2,null,.8,'rgba(255,255,255,.16)')}
 for(let i=0;i<10;i++){const a=i/10*TAU+.3;circ(c,cx+Math.cos(a)*54,cy+Math.sin(a)*54,4,'#2c3744',1.2);circ(c,cx+Math.cos(a)*54-1,cy+Math.sin(a)*54-1,1.3,'#9fb0c0')}
 c.beginPath();c.arc(cx,cy,59,Math.PI*1.08,Math.PI*1.45);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2.4;c.lineCap='round';c.stroke();
 // pallet of gold beside the door: one bar per eighth of the vault
 box(c,668,194,54,84,2,'#6b5234',2);for(let y=204;y<276;y+=14)line(c,[669,y,721,y],'#4a3822',1.4,'butt');
 for(let i=0;i<S.step;i++){const col=i%2,row=i>>1,x=671+col*25,y=258-row*19;box(c,x,y,23,15,2,lg(c,x,y,x,y+15,'#ffe27a','#b98a17'),1.8,'#4f3906');line(c,[x+3,y+3.5,x+20,y+3.5],'rgba(255,255,255,.6)',1.4)}}
function paintRelay(c){
 // lattice mast seen from above, on a concrete pad
 box(c,752,96,58,58,4,'#5c6875',2.2);const mx=781,my=125;
 for(const[col,lw]of[[OUT,5.4],['#9aa9b8',2.4]]){c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.strokeRect(mx-21,my-21,42,42);for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]])line(c,[mx+dx*21,my+dy*21,mx+dx*8,my+dy*8],col,lw*.8)}
 box(c,mx-8,my-8,16,16,2,'#c1ccd6',2);
 for(const[dx,dy]of[[-21,-21],[21,-21],[-21,21],[21,21]])circ(c,mx+dx,my+dy,3.8,'#3a4654',1.4);
 line(c,[mx,my,mx-26,my+22],OUT,4.4);line(c,[mx,my,mx-26,my+22],'#c1ccd6',1.8);circ(c,mx-26,my+22,2.6,'#c9a03a',1.2);
 c.save();c.translate(mx+19,my-17);c.rotate(-.6);c.scale(1.3,1.3);c.beginPath();c.ellipse(0,0,15,10,0,0,TAU);fs(c,lg(c,-12,-8,12,8,'#e3e9ee','#8a98a6'),1.7);c.beginPath();c.ellipse(1,1,9,5.5,0,0,TAU);fs(c,'rgba(40,52,66,.35)');line(c,[0,0,9,-9],'#2b3541',1.8);circ(c,9,-9,2.2,'#c9a03a',1);c.restore();
 line(c,[781,154,781,170,822,170,822,152],'#0d141d',4);
 // operator's desk: transceiver, scope, switch bank, headset
 box(c,826,92,206,58,4,'#2d3a49',2.5);line(c,[830,95,1028,95],'rgba(255,255,255,.12)',1.2,'butt');c.fillStyle='#18212b';c.fillRect(828,150,202,10);line(c,[826,160,1032,160],OUT,2,'butt');rr(c,826,92,206,68,4);fs(c,null,2.5);
 box(c,836,99,86,44,3,'#46535f',2);for(let i=0;i<6;i++)line(c,[842,105+i*5,866,105+i*5],'#1d2631',2,'butt');box(c,872,103,44,13,2,'#0b1119',1.2,'#222c38');circ(c,884,131,8,'#1d2631',1.4,'#8795a3');circ(c,906,131,5,'#1d2631',1.4,'#8795a3');
 box(c,930,97,58,48,4,'#3a4654',2);box(c,935,102,48,32,3,'#07121a',1.4,'#1b2530');for(let i=0;i<4;i++)circ(c,940+i*8,140,1.8,'#1d2631');
 box(c,994,99,30,30,3,'#394451',1.8);for(let i=0;i<3;i++)for(let j=0;j<2;j++)line(c,[1001+i*8,107+j*12,1001+i*8,112+j*12],'#aab7c4',2.2);
 c.beginPath();c.arc(1010,140,7.5,Math.PI,TAU);c.strokeStyle=OUT;c.lineWidth=4.5;c.stroke();c.strokeStyle='#55616d';c.lineWidth=2.2;c.stroke();box(c,999,138,6,9,2,'#232d39',1.3);box(c,1015,138,6,9,2,'#232d39',1.3);
 circ(c,886,174,10,'#7c3a34',2);circ(c,884.5,172.5,5.5,'rgba(255,255,255,.1)')}
function tool(c,k,x,y){c.save();c.translate(x,y);const st='#b9c4ce';
 if(k===0){line(c,[0,6,0,32],OUT,6.5);line(c,[0,6,0,32],'#8a6a45',3.6);box(c,-9,0,18,9,2,st,1.6)}
 else if(k===1){line(c,[0,8,0,32],OUT,6);line(c,[0,8,0,32],st,3.2);circ(c,0,5,6,null,5.2,OUT);c.beginPath();c.arc(0,5,6,-.9,Math.PI+.9);c.strokeStyle=st;c.lineWidth=2.8;c.stroke()}
 else if(k===2){line(c,[0,0,0,18],OUT,4.4);line(c,[0,0,0,18],st,2);box(c,-3.5,18,7,14,3,'#b8443a',1.5)}
 else if(k===3){c.beginPath();c.moveTo(-10,2);c.lineTo(26,6);c.lineTo(26,16);c.lineTo(-10,22);c.closePath();fs(c,st,1.6);box(c,-22,1,14,22,4,'#8a6a45',1.6)}
 else{line(c,[-4,0,3,30],OUT,5.6);line(c,[4,0,-3,30],OUT,5.6);line(c,[-4,0,0,13],st,2.6);line(c,[4,0,0,13],st,2.6);line(c,[0,13,3,30],'#2f6b9a',3);line(c,[0,13,-3,30],'#2f6b9a',3)}c.restore()}
function unitModel(c,x,y,col){c.save();c.translate(x,y);c.rotate(-.35);box(c,-17,-12,34,5,2,'#232d39',1.4);box(c,-17,7,34,5,2,'#232d39',1.4);box(c,-15,-9,30,18,3,col,1.8);circ(c,-2,0,6.5,shade(col,.25),1.6);line(c,[2,0,22,0],OUT,5);line(c,[2,0,22,0],shade(col,-.25),2.4);c.restore()}
function paintBench(c){
 // pegboard on the wall face, pennant in the nation colour
 box(c,838,406,170,42,2,'#7a6347',2);c.fillStyle='rgba(20,14,8,.4)';for(let x=846;x<1004;x+=9)for(let y=412;y<446;y+=8)c.fillRect(x,y,1.5,1.5);
 tool(c,0,860,409);tool(c,1,886,410);tool(c,2,906,410);tool(c,2,918,410);tool(c,3,952,414);tool(c,4,992,410);
 line(c,[806,404,806,446],'#8795a3',2,'butt');c.beginPath();c.moveTo(807,407);c.lineTo(830,407);c.lineTo(823,418);c.lineTo(830,429);c.lineTo(807,429);c.closePath();fs(c,S.col,1.8);
 // bench top, drawers below
 box(c,820,452,200,58,3,'#9a774e',2.5);for(let y=466;y<508;y+=14)line(c,[822,y,1018,y],'rgba(60,40,18,.45)',1.2,'butt');line(c,[823,454.5,1017,454.5],'rgba(255,255,255,.2)',1.2,'butt');
 const R=rng(4);for(let i=0;i<40;i++){c.fillStyle='rgba(50,32,14,.3)';c.fillRect(822+R()*194,454+R()*52,2+R()*10,1)}
 c.fillStyle='#5e472d';c.fillRect(822,510,196,12);line(c,[820,522,1020,522],OUT,2,'butt');rr(c,820,452,200,70,3);fs(c,null,2.5);for(const dx of[856,920,984]){box(c,dx-26,512,52,8,1,'#735738',1,'#3d2c18');line(c,[dx-7,516,dx+7,516],'#c9a03a',2)}
 box(c,828,474,30,26,2,'#55616d',2);box(c,832,468,22,8,2,'#7f8d9a',1.6);line(c,[843,500,843,508],'#aab7c4',3);line(c,[836,508,850,508],'#aab7c4',3);
 box(c,870,458,76,46,3,'#2c6a58',1.8);c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=.8;c.beginPath();for(let x=880;x<946;x+=10){c.moveTo(x,459);c.lineTo(x,503)}for(let y=468;y<504;y+=10){c.moveTo(871,y);c.lineTo(945,y)}c.stroke();
 unitModel(c,906,481,S.col);
 [[962,466,S.col],[984,470,'#f58231'],[968,490,'#ffd34d']].forEach(([x,y,col],i)=>{circ(c,x,y,9,'#c5cfd8',1.8);circ(c,x,y,6.4,col,1,'rgba(0,0,0,.45)');if(!i){c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(x-2,y-2,2.6,1.6,-.6,0,TAU);c.fill()}});
 line(c,[990,496,1008,484],OUT,4.4);line(c,[990,496,1008,484],'#c9a876',2.2);line(c,[1006,485.5,1012,481.5],S.col,3.2);
 circ(c,1006,462,6,'#232d39',1.6);
 box(c,1026,456,26,62,3,'#a8362f',2.2);for(let y=468;y<512;y+=12){line(c,[1028,y,1050,y],'#6f211c',1.4,'butt');line(c,[1034,y+5.5,1044,y+5.5],'#d9dde2',1.8)}}
function paintQuarters(c){
 for(let i=0;i<4;i++){const x=46+i*38;box(c,x,452,36,20,2,'#506277',2);c.fillStyle='#34455a';c.fillRect(x+1,472,34,52);rr(c,x,452,36,73,2);fs(c,null,2.2);line(c,[x,472,x+36,472],OUT,1.6,'butt');
  for(let k=0;k<3;k++)line(c,[x+8,480+k*5,x+28,480+k*5],'#1c2633',2,'butt');box(c,x+26,502,4,9,1,'#aab7c4',1);c.fillStyle='rgba(226,232,238,.3)';c.fillRect(x+7,500,9,6)}
 c.fillStyle=S.col;c.fillRect(47+38,516,34,4);c.fillStyle='#0a0f16';c.fillRect(46+3*38+1,473,6,51);
 // cot
 box(c,46,580,72,106,5,'#28323f',2.5);box(c,50,584,64,98,6,'#8793a0',1.4,'#3d4854');box(c,56,589,52,24,8,'#dfe5ea',1.6);box(c,50,622,64,60,6,'#3a5878',1.8);line(c,[50,634,114,634],S.col,5,'butt');line(c,[50,640,114,640],'rgba(0,0,0,.25)',1.2,'butt');c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=1.2;c.beginPath();c.moveTo(60,650);c.quadraticCurveTo(80,662,104,652);c.stroke();
 // crates and an ammunition tin
 const crate=(x,y,w)=>{box(c,x,y,w,w,2,'#8f6f48',2.2);box(c,x+4,y+4,w-8,w-8,1,'#a07d52',1,'#5a4226');line(c,[x+4,y+4,x+w-4,y+w-4],'#6b5234',3,'butt');line(c,[x+w-4,y+4,x+4,y+w-4],'#6b5234',3,'butt')};
 crate(132,642,46);crate(170,628,30);box(c,180,664,22,26,2,'#4f623d',2);line(c,[184,677,198,677],'#2b3721',2);c.fillStyle='#d9a520';c.fillRect(185,668,12,3);
 // map table: a little theatre of war, your territory in your colour
 circ(c,302,592,41,'#2d3948',2.5);circ(c,302,592,36,'#3a4757',1,'rgba(0,0,0,.35)');c.save();c.translate(302,592);c.rotate(-.18);box(c,-28,-21,56,42,1.5,'#2f6f9f',1.6);c.save();rr(c,-28,-21,56,42,1.5);c.clip();
 c.fillStyle='#8db95c';c.beginPath();c.ellipse(-12,-4,17,13,.4,0,TAU);c.fill();c.beginPath();c.ellipse(17,10,13,9,-.5,0,TAU);c.fill();c.fillStyle=S.col;c.beginPath();c.ellipse(-15,-5,10,9,.3,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.stroke();c.fillStyle='#e6194b';c.beginPath();c.ellipse(19,11,7,5,-.5,0,TAU);c.fill();c.stroke();c.restore();
 circ(c,-6,-2,2,'#fff',.8);circ(c,12,6,2,'#ffd34d',.8);c.restore();
 circ(c,330,568,6.5,'#d9dde2',1.6);circ(c,330,568,4,'#4a3320');circ(c,256,618,9,'#7c3a34',2);circ(c,352,612,9,'#7c3a34',2);
 // stores along the east wall
 box(c,1002,228,50,114,3,'#3b4755',2.4);for(const y of[266,304])line(c,[1003,y,1051,y],OUT,2,'butt');
 box(c,1007,233,22,28,2,'#b09162',1.6);line(c,[1007,246,1029,246],'#7d6642',1.4,'butt');box(c,1032,238,16,23,3,'#4f623d',1.6);circ(c,1040,242,2,'#1d2631');
 circ(c,1020,285,12,null,5.5,OUT);circ(c,1020,285,12,null,3,'#c9a03a');circ(c,1042,292,6,'#5d86b0',1.4);circ(c,1042,278,6,'#5d86b0',1.4);
 box(c,1007,310,40,26,2,'#2f6b9a',1.6);for(let i=0;i<3;i++)circ(c,1015+i*12,323,4,'#bcd6ea',1,'#1c4466')}
function paintGen(c){const Y='#d2a024';
 box(c,456,390,168,112,4,'#18212b',2.5);
 // fuel drums and the hose that feeds the set
 line(c,[440,470,452,452,468,446],OUT,6);line(c,[440,470,452,452,468,446],'#30261a',3.4);
 for(const[x,y]of[[414,462],[434,486]]){circ(c,x,y,14.5,'#a8362f',2.4);circ(c,x,y,10.5,null,1.4,'#74221d');circ(c,x-1,y-1,13,null,1,'rgba(255,255,255,.14)');circ(c,x+5,y-5,2.6,'#d9dde2',1);circ(c,x-5,y+4,1.6,'#3a0f0c')}
 box(c,398,486,15,20,3,'#4f623d',1.8);line(c,[401,490,410,490],'#2b3721',2);
 box(c,462,396,156,84,7,Y,2.5);c.fillStyle='#8c6a14';c.fillRect(464,480,152,20);rr(c,462,396,156,104,6);fs(c,null,2.5);line(c,[462,480,618,480],OUT,1.8,'butt');
 line(c,[468,399.5,612,399.5],'rgba(255,255,255,.38)',1.6,'butt');
 // cooling fan well (blades are animated), engine cover with louvres, filler cap, exhaust stack
 circ(c,498,438,32,'#161d26',2.2);circ(c,498,438,27,'#090e15');
 box(c,538,404,42,68,4,'#b98b1c',1.6,'rgba(0,0,0,.5)');for(let y=412;y<468;y+=7){line(c,[544,y,574,y],'rgba(40,28,4,.75)',2.4,'butt');line(c,[544,y+1.8,574,y+1.8],'rgba(255,255,255,.2)',1,'butt')}
 circ(c,598,458,7.5,'#b8443a',1.8);line(c,[593,458,603,458],'#5f1a15',2);
 circ(c,598,416,11,'#3a4654',2.2);circ(c,598,416,7,'#05080c');c.beginPath();c.arc(598,416,9,Math.PI*1.1,Math.PI*1.6);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.4;c.stroke();
 for(const[x,y]of[[468,402],[612,402],[468,474],[612,474]])circ(c,x,y,2.2,'#7a5c10',.8,'#3d2d05');
 // control panel on the front
 box(c,540,483,72,14,2,'#161d26',1.4);circ(c,552,490,4.6,'#e6e2d2',1);line(c,[552,490,555,487],'#b8443a',1.2);circ(c,566,490,4.6,'#e6e2d2',1);line(c,[566,490,563,487],'#b8443a',1.2);
 c.fillStyle='#16191d';c.beginPath();c.moveTo(482,484);c.lineTo(490,497);c.lineTo(474,497);c.closePath();c.fill();c.fillStyle='rgba(22,25,29,.8)';c.font='800 11px "Barlow Condensed",system-ui,sans-serif';c.fillText('GEN-2',498,495)}
function paintBase(){const pw=Math.max(1,Math.round(W*s*dpr)),ph=Math.max(1,Math.round(H*s*dpr));if(!base)base=document.createElement('canvas');base.width=pw;base.height=ph;
 const c=base.getContext('2d');c.setTransform(pw/W,0,0,ph/H,0,0);
 paintFloor(c);paintCables(c);paintAO(c);paintWalls(c);paintMiners(c);paintVault(c);paintRelay(c);paintBench(c);paintQuarters(c);paintGen(c);
 baseSig=sig()}
const sig=()=>[S.mint,S.step,S.col,s,dpr].join('|');
function rockTile(){rock=document.createElement('canvas');rock.width=rock.height=160;const c=rock.getContext('2d'),R=rng(23);c.fillStyle='#070d15';c.fillRect(0,0,160,160);
 for(let i=0;i<70;i++){const x=R()*160,y=R()*160,r=2+R()*9;c.fillStyle='rgba('+(R()>.5?'40,58,80,':'0,0,0,')+(.12+R()*.2)+')';for(const[dx,dy]of[[0,0],[160,0],[-160,0],[0,160],[0,-160]]){c.beginPath();c.ellipse(x+dx,y+dy,r,r*(.5+R()*.4),R()*3,0,TAU);c.fill()}}}

// ---- world rules: collision, pathing ----
const blocked=(x,y,pad)=>{if(x<WT+pad||x>W-WT-pad||y<FY+pad-4||y>H-WT-pad)return true;for(const[bx,by,bw,bh]of OB)if(x>bx-pad&&x<bx+bw+pad&&y>by-pad&&y<by+bh+pad)return true;return false};
const G=12,GC=W/G,GR=H/G,grid=new Uint8Array(GC*GR);for(let r=0;r<GR;r++)for(let q=0;q<GC;q++)grid[r*GC+q]=blocked(q*G+G/2,r*G+G/2,PR+1.5)?1:0;
const cellOf=(x,y)=>[Math.max(0,Math.min(GC-1,x/G|0)),Math.max(0,Math.min(GR-1,y/G|0))];
function freeCell(q,r){if(!grid[r*GC+q])return[q,r];for(let d=1;d<40;d++)for(let dr=-d;dr<=d;dr++)for(let dq=-d;dq<=d;dq++){if(Math.max(Math.abs(dq),Math.abs(dr))!==d)continue;const a=q+dq,b=r+dr;if(a>=0&&b>=0&&a<GC&&b<GR&&!grid[b*GC+a])return[a,b]}return null}
function clear(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/5);for(let i=0;i<=n;i++){const t=n?i/n:0;if(blocked(ax+(bx-ax)*t,ay+(by-ay)*t,PR+.5))return false}return true}
function findPath(tx,ty){const st=freeCell(...cellOf(P.x,P.y)),en=freeCell(...cellOf(tx,ty));if(!st||!en)return null;
 const N=GC*GR,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),heap=[];const si=st[1]*GC+st[0],ei=en[1]*GC+en[0];
 const hf=i=>{const dx=Math.abs(i%GC-en[0]),dy=Math.abs((i/GC|0)-en[1]);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 const push=(i,f)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=k-1>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
 const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){let m=k;const a=k*2+1,b=a+1;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return t};
 g[si]=0;push(si,hf(si));let found=false;
 while(heap.length){const i=pop()[1];if(done[i])continue;done[i]=1;if(i===ei){found=true;break}const q=i%GC,r=i/GC|0;
  for(let dr=-1;dr<=1;dr++)for(let dq=-1;dq<=1;dq++){if(!dq&&!dr)continue;const a=q+dq,b=r+dr;if(a<0||b<0||a>=GC||b>=GR)continue;const j=b*GC+a;if(grid[j]||done[j])continue;if(dq&&dr&&(grid[r*GC+a]||grid[b*GC+q]))continue;
   const ng=g[i]+(dq&&dr?1.414:1);if(ng<g[j]){g[j]=ng;from[j]=i;push(j,ng+hf(j))}}}
 if(!found)return null;const pts=[];for(let i=ei;i!==-1;i=from[i])pts.push([i%GC*G+G/2,(i/GC|0)*G+G/2]);pts.reverse();
 if(!blocked(tx,ty,PR+.5))pts.push([tx,ty]);pts[0]=[P.x,P.y];
 const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i][0],pts[i][1],pts[j][0],pts[j][1]))j--;out.push(pts[j]);i=j}out.shift();return out}
function goTo(x,y,open){const p=findPath(x,y);P.path=p&&p.length?p:null;P.open=P.path?open||null:null;P.stuck=0;if(!P.path&&open&&near===open)showRoom(open);kick()}
const distBox=([x,y,w,h],px,py)=>Math.hypot(Math.max(x-px,0,px-x-w),Math.max(y-py,0,py-y-h));
function stationAt(x,y){for(const k in ST){const[bx,by,bw,bh]=ST[k].box;if(x>=bx-4&&x<=bx+bw+4&&y>=by-(k==='mint'||k==='vault'||k==='relay'?58:0)&&y<=by+bh+4)return k}return null}
function step(dx,dy){let m=false;if(dx&&!blocked(P.x+dx,P.y,PR)){P.x+=dx;m=true}if(dy&&!blocked(P.x,P.y+dy,PR)){P.y+=dy;m=true}return m}

// ---- live state from the farm ----
function pull(){const f=farmLoad(),cap=farmCap(f),n=farmPending(f);S.mint=f.mint;S.vault=f.vault;S.relay=f.relay;S.fill=cap?Math.min(1,n/cap):0;S.step=Math.round(S.fill*8);S.boost=f.boost>Date.now();S.full=n>=cap;S.col=/^#[0-9a-f]{6}$/i.test(color)?color:'#00a2ff'}
const power=()=>!S.full?1:RM.matches?.6:(noise(T*9)>.84?.3:.56+.1*Math.sin(T*23)*Math.sin(T*7.1));

// ---- simulation ----
const motes=[],puffs=[],steam=[];{const R=rng(31);for(let i=0;i<46;i++)motes.push({x:R()*W,y:FY+R()*(H-FY),p:R()*TAU,v:.3+R()*.7})}
let puffT=0,steamT=0;
function update(dt){const rm=RM.matches;if(!rm)T+=dt;
 pollT+=dt;if(pollT>.5){pollT=0;pull()}
 let vx=0,vy=0;if(keys.has('l'))vx--;if(keys.has('r'))vx++;if(keys.has('u'))vy--;if(keys.has('d'))vy++;
 const sp=215*dt;let moved=false;
 if(vx||vy){P.path=null;P.open=null;const l=Math.hypot(vx,vy);moved=step(vx/l*sp,vy/l*sp);P.a=turn(P.a,Math.atan2(vy,vx),dt);if(openRoom&&ST[openRoom]&&distBox(ST[openRoom].box,P.x,P.y)>96){showRoom(null);sync()}}
 else if(P.path){const[tx,ty]=P.path[0],d=Math.hypot(tx-P.x,ty-P.y);
  if(d<=sp+.5){if(!blocked(tx,ty,PR)){P.x=tx;P.y=ty}P.path.shift();moved=true;if(!P.path.length){P.path=null;const o=P.open;P.open=null;if(o){P.a=Math.atan2(ST[o].box[1]+ST[o].box[3]/2-P.y,ST[o].box[0]+ST[o].box[2]/2-P.x);if(openRoom!==o){showRoom(o);sync()}}}}
  else{moved=step((tx-P.x)/d*sp,(ty-P.y)/d*sp);P.a=turn(P.a,Math.atan2(ty-P.y,tx-P.x),dt);if(!moved&&(P.stuck+=dt)>.35){P.path=null;P.open=null}}}
 P.moving=moved;if(moved)P.ph+=dt*15;
 let best=null,bd=40;for(const k in ST){const d=distBox(ST[k].box,P.x,P.y);if(d<bd){bd=d;best=k}}near=best;
 ox+=(oxT-ox)*Math.min(1,dt*7);if(Math.abs(oxT-ox)<.4)ox=oxT;
 if(rm)return;
 for(const m of motes){m.p+=dt*m.v;m.x+=Math.cos(m.p*.7)*dt*7;m.y-=dt*(3+m.v*5);if(m.y<FY){m.y=H-WT;m.x=WT+((m.x*7.13)%(W-2*WT))}}
 puffT-=dt;if(puffT<=0){puffT=S.full?1.5:.24;puffs.push({x:598,y:416,r:5,a:S.full?.16:.3,vx:10+noise(T*31)*14,vy:-26-noise(T*17)*12})}
 for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*13;p.a-=dt*.13;if(p.a<=0)puffs.splice(i,1)}
 steamT-=dt;if(steamT<=0){steamT=.12+noise(T*5)*.5;steam.push({x:356,y:56,r:2.5,a:.28,vx:(noise(T*41)-.5)*14,vy:16+noise(T*13)*12})}
 for(let i=steam.length-1;i>=0;i--){const p=steam[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*9;p.a-=dt*.22;if(p.a<=0)steam.splice(i,1)}}
function turn(a,b,dt){let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*Math.min(1,dt*14)}

// ---- per-frame painting ----
function fan(c,x,y,r,ang,n,col,blur){c.save();c.translate(x,y);c.rotate(ang);if(blur){circ(c,0,0,r*.94,'rgba(120,140,165,.16)')}c.fillStyle=col;
 for(let i=0;i<n;i++){c.rotate(TAU/n);c.beginPath();c.moveTo(r*.18,-r*.1);c.quadraticCurveTo(r*.7,-r*.62,r*.96,-r*.2);c.quadraticCurveTo(r*.7,r*.1,r*.18,r*.16);c.closePath();c.fill()}c.restore();circ(c,x,y,r*.24,'#95a6b8',1,OUT)}
function commander(c){const sc=Math.max(1.3,Math.min(1.75,.58/s));c.save();c.translate(P.x,P.y);c.scale(sc,sc);
 c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(2.5,5,13.5,10.5,0,0,TAU);c.fill();
 c.rotate(P.a);const sw=P.moving?Math.sin(P.ph)*5.5:0,br=P.moving?0:Math.sin(T*2.2)*.35,coat=S.col;
 for(const[sx,sy]of[[sw,-5.5],[-sw,5.5]]){c.beginPath();c.ellipse(sx+2,sy,6.2,3.9,0,0,TAU);fs(c,'#141c27',1.6)}
 for(const sd of[-1,1]){const hx=4-sw*.75*sd,hy=sd*(14+br);line(c,[-2,sd*11.5,hx,hy],OUT,7.6);line(c,[-2,sd*11.5,hx,hy],shade(coat,-.18),4.6);circ(c,hx+1.4,hy,3,'#e9c39b',1.4)}
 c.beginPath();c.ellipse(-1.5,0,9.2,15+br,0,0,TAU);fs(c,lg(c,-10,0,8,0,shade(coat,-.35),shade(coat,.08)),2.2);
 line(c,[-6.5,-13,-6.5,13],'rgba(0,0,0,.25)',1.4,'butt');box(c,-4.5,-14.2,6,2.8,1.2,'#e3c15a',1);box(c,-4.5,11.4,6,2.8,1.2,'#e3c15a',1);
 // peaked cap: crown, band in the nation colour, brim pointing where the commander looks
 box(c,-12.5,-5.5,5.5,11,2,'#2b3644',1.5);line(c,[-10,-3.5,-18,-9],OUT,2.6);line(c,[-10,-3.5,-18,-9],'#aab7c4',1.1);
 c.beginPath();c.ellipse(5.4,0,7,7.4,0,-1.2,1.2);fs(c,'#0a1017',1.6);
 circ(c,.6,0,6.9,'#1d2c3f',2);circ(c,-.4,-.6,4.4,'#2a3f58');c.beginPath();c.arc(.6,0,5.9,-1.05,1.05);c.strokeStyle=shade(coat,.4);c.lineWidth=1.7;c.lineCap='butt';c.stroke();circ(c,5.6,0,1.8,'#ffd34d',.9);
 c.restore()}
function hole(x,y,r,a){const g=lctx.createRadialGradient(x,y,r*.06,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.5,'rgba(0,0,0,'+a*.6+')');g.addColorStop(1,'rgba(0,0,0,0)');lctx.fillStyle=g;lctx.beginPath();lctx.arc(x,y,r,0,TAU);lctx.fill()}
function glow(c,x,y,r,hex,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ha(hex,a));g.addColorStop(1,ha(hex,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function lamp(c,x,y,hex,a){circ(c,x,y,2.6,hex);c.save();c.globalCompositeOperation='lighter';glow(c,x,y,9,hex,a);c.restore()}
function render(){if(!cw)return;if(sig()!==baseSig)paintBase();const c=ctx,pw=power(),run=!S.full,rm=RM.matches;
 c.setTransform(1,0,0,1,0,0);if(!rock)rockTile();c.fillStyle=c.createPattern(rock,'repeat');c.fillRect(0,0,cv.width,cv.height);
 c.setTransform(dpr*s,0,0,dpr*s,dpr*ox,dpr*oy);
 c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=30*dpr*s;c.fillStyle='#000';c.fillRect(0,0,W,H);c.restore();
 c.drawImage(base,0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 // moving parts
 const spin=run?T*(S.boost?26:13):.6;
 for(let i=0;i<Math.min(12,S.mint);i++){const x=70+(i/3|0)*82,y=106+(i%3)*58;for(const fx of[18,44])fan(c,x+fx,y+30,10,spin*(1+(i%4)*.13)+i+fx,5,'#5b6e85',run&&!rm)}
 fan(c,498,438,25,run?T*17:.4,6,'#6c7d8f',run&&!rm);c.strokeStyle='rgba(8,12,18,.9)';c.lineWidth=1.8;for(const r of[10,19,27]){c.beginPath();c.arc(498,438,r,0,TAU);c.stroke()}line(c,[471,438,525,438],'rgba(8,12,18,.9)',1.8,'butt');line(c,[498,411,498,465],'rgba(8,12,18,.9)',1.8,'butt');
 fan(c,700,61,12,T*(run?9:2),4,'#4b5b6e');
 // vault lock wheel turns while the miners run
 c.save();c.translate(566,184);c.rotate(run?T*.5:.35);for(const[col,lw]of[[OUT,8.5],['#d0a63c',4.6]]){for(let i=0;i<5;i++){const a=i/5*TAU;line(c,[Math.cos(a)*7,Math.sin(a)*7,Math.cos(a)*30,Math.sin(a)*30],col,lw)}c.beginPath();c.arc(0,0,30,0,TAU);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
 for(let i=0;i<5;i++){const a=i/5*TAU;circ(c,Math.cos(a)*36,Math.sin(a)*36,4.6,'#e3c15a',1.6)}circ(c,0,0,9.5,'#e9cc6a',2);circ(c,-2,-2,3,'rgba(255,255,255,.5)');c.restore();
 commander(c);
 for(const p of puffs)circ(c,p.x,p.y,p.r,'rgba(196,204,214,'+p.a.toFixed(3)+')');
 for(const p of steam)circ(c,p.x,p.y,p.r,'rgba(226,236,246,'+p.a.toFixed(3)+')');
 // darkness, with pools cut out under every lamp
 const lw=lightCv.width,lh=lightCv.height;lctx.setTransform(1,0,0,1,0,0);lctx.globalCompositeOperation='source-over';lctx.clearRect(0,0,lw,lh);lctx.fillStyle='rgba(3,8,17,.84)';lctx.fillRect(0,0,lw,lh);lctx.setTransform(lw/W,0,0,lh/H,0,0);lctx.globalCompositeOperation='destination-out';
 LAMPS.forEach(([x,y,r,a],i)=>{const k=i===6?1:pw*(rm||run?1:.9+.1*noise(T*14+i*3));hole(x,y,r*(.82+.18*k),a*k)});
 hole(P.x,P.y,120,.62);hole(566,184,120,.35*S.fill);hole(226,190,200,run?.3:0);
 c.drawImage(lightCv,0,0,W,H);
 // things that give off their own light
 c.save();c.globalCompositeOperation='lighter';
 LAMPS.forEach(([x,y,r,a,hex],i)=>glow(c,x,y,r*.85,hex,(i===3||i===6?.2:.13)*a*(i===6?1:pw)));
 for(const lx of[226,566,900]){c.save();c.translate(lx,FY+4);c.scale(1,.5);glow(c,0,0,90,'#fff1c4',.22*pw);c.restore()}
 glow(c,566,184,150,'#ffd34d',.3*S.fill);glow(c,226,200,210,S.boost?'#b9f55c':'#7fd4ff',run?(S.boost?.13:.08):0);glow(c,960,120,90,'#5fe0a0',.12*pw);
 c.restore();
 for(const lx of[226,566,900]){box(c,lx-11,53,22,8,3,ha('#fff1c4',.25+.75*pw),0);c.save();c.globalCompositeOperation='lighter';glow(c,lx,58,26,'#ffe2a8',.5*pw);c.restore()}
 box(c,218,443,22,6,3,ha('#fff1c4',.25+.6*pw),0);
 // rig lights: quick lime flicker when boosted, steady when running, amber and idle when the vault is full
 const rate=S.boost?11:3.2;
 for(let i=0;i<Math.min(12,S.mint);i++){const x=70+(i/3|0)*82,y=106+(i%3)*58;
  for(let k=0;k<3;k++){const on=!run?k===0:rm?true:noise(T*rate+i*7.3+k*2.9)>.3,col=!run?'#ffb84d':k===2&&i%3===1?'#ffd34d':'#b9f55c';if(on){c.fillStyle=col;c.fillRect(x+40+k*6,y+5.5,4,4);c.save();c.globalCompositeOperation='lighter';glow(c,x+42+k*6,y+7.5,8,col,.55);c.restore()}}
  if(run){c.fillStyle=ha(S.boost?'#b9f55c':'#57c7ff',.55+.25*Math.sin(T*4+i));c.fillRect(x+58,y+14,2,31)}}
 for(let i=0;i<Math.min(4,1+Math.floor((S.mint-1)/3));i++)lamp(c,64+i*82+62,290,run?'#b9f55c':'#ffb84d',.7);
 // vault gauge: how full it is
 c.lineCap='butt';c.beginPath();c.arc(566,184,73,-Math.PI/2,-Math.PI/2+TAU*Math.max(.004,S.fill));c.strokeStyle=S.full?'#ffd34d':'#e9b93a';c.lineWidth=5;c.stroke();
 c.strokeStyle='rgba(8,13,20,.85)';c.lineWidth=1.4;for(let i=0;i<24;i++){const a=i/24*TAU;c.beginPath();c.moveTo(566+Math.cos(a)*70,184+Math.sin(a)*70);c.lineTo(566+Math.cos(a)*76,184+Math.sin(a)*76);c.stroke()}
 if(S.fill>0){c.save();c.globalCompositeOperation='lighter';const a=-Math.PI/2+TAU*S.fill;glow(c,566+Math.cos(a)*73,184+Math.sin(a)*73,12,'#ffd34d',.8);c.restore()}
 // relay: scope trace, frequency readout, beacon and one radio ring per three levels
 c.save();rr(c,936,103,46,30,2);c.clip();c.fillStyle='rgba(60,220,150,.1)';c.fillRect(936,103,46,30);c.beginPath();for(let x=0;x<=46;x+=2){const y=118+Math.sin(x*.42+T*5)*7*Math.sin(x*.11+T*1.3);x?c.lineTo(936+x,y):c.moveTo(936+x,y)}c.strokeStyle='#5fe0a0';c.lineWidth=1.6;c.stroke();c.restore();
 c.fillStyle=ha('#ffb84d',.5+.5*pw);for(let i=0;i<5;i++)if(rm||noise(T*2+i)>.12)c.fillRect(876+i*8,106,5,7);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){const on=rm?(i+j)%2===0:noise(T*1.6+i*3+j*5)>.45;if(on)lamp(c,1001+i*8,104+j*12,j?'#ffb84d':'#5fe0a0',.6)}
 const rg=Math.min(4,1+Math.floor(S.relay/3));c.save();c.globalCompositeOperation='lighter';for(let i=0;i<rg;i++){const t=rm?(i+1)/(rg+1):(T*.42+i/rg)%1;c.beginPath();c.arc(781,125,8+t*74,0,TAU);c.strokeStyle=ha('#7fd4ff',(1-t)*.5);c.lineWidth=2.2;c.stroke()}c.restore();
 if(rm||Math.sin(T*3.4)>-.2)lamp(c,781,125,'#ff5a4a',.9);else circ(c,781,125,2.6,'#5a1c17');
 // generator: status lamp and amber beacon; a tired flicker when the vault is full
 lamp(c,584,490,run?'#7dff8a':(rm||Math.sin(T*6)>0?'#ffb84d':'#4a3210'),.8);lamp(c,598,490,'#ff5a4a',run?.15:.8*pw);
 c.save();c.globalCompositeOperation='lighter';const ba=run?T*2.4:0;if(run){c.translate(520,412);c.rotate(ba);const g=c.createRadialGradient(0,0,0,0,0,70);g.addColorStop(0,'rgba(255,184,77,.42)');g.addColorStop(1,'rgba(255,184,77,0)');c.fillStyle=g;for(const d of[0,Math.PI]){c.beginPath();c.moveTo(0,0);c.arc(0,0,70,d-.38,d+.38);c.closePath();c.fill()}}c.restore();
 circ(c,520,412,5.5,run?'#ffb84d':ha('#ffb84d',.25+.5*pw),1.6);circ(c,518.6,410.6,1.8,'rgba(255,255,255,.7)');
 // bench lamp arm and its warm pool
 line(c,[1006,462,986,452,960,470],OUT,4.4);line(c,[1006,462,986,452,960,470],'#8795a3',2.2);circ(c,958,472,7.5,'#d2a024',1.8);c.save();c.globalCompositeOperation='lighter';glow(c,940,482,46,'#ffd9a0',.32*pw);c.restore();
 // current running out along the cables
 if(run&&!rm){c.save();c.globalCompositeOperation='lighter';CABLES.forEach((cb,i)=>{if(i===4)return;for(let k=0;k<2;k++){const t=(T*.55+i*.23+k*.5)%1,f=t*24,a=cb[Math.floor(f)],b=cb[Math.min(24,Math.floor(f)+1)],m=f%1;glow(c,a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,7,'#ffcf5a',.75*Math.sin(t*Math.PI))}});c.restore()}
 if(!rm){c.save();c.globalCompositeOperation='lighter';for(const m of motes){let l=0;for(const[x,y,r]of LAMPS){const d=Math.hypot(m.x-x,m.y-y);if(d<r*.7)l=Math.max(l,1-d/(r*.7))}if(l>.05){c.fillStyle='rgba(255,240,210,'+(.5*l*pw*(.6+.4*Math.sin(m.p*3))).toFixed(3)+')';c.fillRect(m.x,m.y,1.6,1.6)}}c.restore()}
 // station outline: where you can act, and which panel is open
 for(const k of new Set([near,hover,openRoom])){if(!k||!ST[k])continue;const[x,y,w,h]=ST[k].box,strong=k===near||k===openRoom,pu=strong&&!rm?.75+.25*Math.sin(T*4.5):.8,L=18;
  c.save();c.shadowColor='#b9f55c';c.shadowBlur=(strong?14:6)*dpr*s;rr(c,x-5,y-5,w+10,h+10,8);c.strokeStyle=ha('#b9f55c',strong?.5*pu:.28);c.lineWidth=1.6;c.stroke();
  if(strong){c.strokeStyle=ha('#b9f55c',pu);c.lineWidth=3.4;c.lineCap='round';c.lineJoin='round';for(const[cx2,cy2,dx,dy]of[[x-5,y-5,1,1],[x+w+5,y-5,-1,1],[x-5,y+h+5,1,-1],[x+w+5,y+h+5,-1,-1]]){c.beginPath();c.moveTo(cx2+dx*L,cy2);c.lineTo(cx2,cy2);c.lineTo(cx2,cy2+dy*L);c.stroke()}}c.restore()}
 // click-to-move marker
 if(P.path){const[tx,ty]=P.path[P.path.length-1],q=rm?0:(T*1.6)%1;circ(c,tx,ty,5+q*7,null,2,ha('#b9f55c',.8*(1-q)));circ(c,tx,ty,2.4,'#b9f55c')}
 c.restore();
 // screen-space lettering: door plates and the prompt
 c.setTransform(dpr,0,0,dpr,0,0);const vg=c.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.45,cw/2,ch/2,Math.max(cw,ch)*.75);vg.addColorStop(0,'rgba(2,6,12,0)');vg.addColorStop(1,'rgba(2,6,12,.5)');c.fillStyle=vg;c.fillRect(0,0,cw,ch);
 const small=s<.55,fpx=small?10.5:13;c.textBaseline='middle';
 for(const k in ST){const[wx,wy]=ST[k].plate,x=ox+wx*s,y=Math.max(fpx*.9,oy+wy*s),lv=FARM[k]?S[k]:0;c.font='700 '+fpx+'px "Barlow Condensed",system-ui,sans-serif';
  const nm=ST[k].name.toUpperCase(),lt=lv?(small?String(lv):'LV '+lv):'',nw=c.measureText(nm).width,lw2=lt?c.measureText(lt).width+(small?8:10):0,w=nw+lw2+(small?12:18),h=fpx+(small?5:8),on=k===near||k===openRoom;
  box(c,x-w/2,y-h/2,w,h,3,on?'#16283b':'rgba(8,15,24,.92)',1,on?'#b9f55c':'#35587c');c.fillStyle='#eef1e8';c.textAlign='left';c.fillText(nm,x-w/2+(small?6:9),y+.5);
  if(lt){box(c,x+w/2-lw2-2,y-h/2+2,lw2,h-4,2,'#0b1724',0);c.fillStyle=lv>=FARM[k].max?'#ffd34d':'#b9f55c';c.textAlign='center';c.fillText(lt,x+w/2-lw2/2-2,y+.5)}}
 if(near&&openRoom!==near){const[bx,by,bw,bh]=ST[near].box,x=ox+Math.max(bx+44,Math.min(bx+bw-44,P.x))*s,y=oy+(by+bh)*s-(small?15:24)+(rm?0:Math.sin(T*3.2)*2.5),key=touch?'Tap':'E',px=small?12:14;
  c.font='700 '+px+'px "DM Sans",system-ui,sans-serif';const tw=c.measureText('Open').width;c.font='800 '+px+'px "DM Sans",system-ui,sans-serif';const kw=Math.max(px+8,c.measureText(key).width+12),w=kw+tw+22,h=px+14;
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=12*dpr;c.shadowOffsetY=3*dpr;box(c,x-w/2,y-h/2,w,h,h/2,'rgba(8,15,24,.94)',1.2,'#b9f55c');c.restore();
  box(c,x-w/2+4,y-h/2+4,kw,h-8,(h-8)/2,'#b9f55c',0);c.fillStyle='#07110d';c.textAlign='center';c.fillText(key,x-w/2+4+kw/2,y+.5);c.font='700 '+px+'px "DM Sans",system-ui,sans-serif';c.fillStyle='#eef1e8';c.textAlign='left';c.fillText('Open',x-w/2+kw+10,y+.5)}
}
// ---- loop: runs while visible; with reduced motion it only runs while something the player asked for is moving ----
const busy=()=>keys.size||P.path||Math.abs(oxT-ox)>.4;
function bunkerFrame(ts){raf=0;const dt=Math.min(.05,Math.max(0,(ts-last)/1000));last=ts;update(dt);render();if(inView&&!document.hidden&&(!RM.matches||busy()))raf=requestAnimationFrame(bunkerFrame)}
function kick(){if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(bunkerFrame)}}
function camera(){const ww=W*s,p=$('#pop'),side=!p||p.hidden||getComputedStyle(p).position!=='absolute'?0:-1;   // every station's panel opens in the same place, on the right, and the bunker slides left to stay in view
 const mid=(cw-ww)/2,room=Math.max(0,mid-8);oxT=mid+side*Math.min(room,Math.max(0,354-mid+8));oy=(ch-H*s)/2}
function resize(){const w=wrap.clientWidth;if(!w)return;const h=Math.round(Math.min(w*H/W,Math.max(240,Math.min(640,innerHeight*.82))));dpr=Math.min(2.5,window.devicePixelRatio||1);
 if(w===cw&&h===ch&&cv.width===Math.round(w*dpr))return;cw=w;ch=h;cv.style.height=h+'px';cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);s=Math.min(w/W,h/H);
 lightCv.width=Math.max(2,Math.round(W*s*dpr/2));lightCv.height=Math.max(2,Math.round(H*s*dpr/2));camera();ox=oxT;pull();render();kick()}
// ---- input ----
const world=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/s,(e.clientY-r.top-oy)/s]};
cv.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'||e.pointerType==='pen'});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const[x,y]=world(e),k=stationAt(x,y);if(k!==hover){hover=k;cv.style.cursor=k?'pointer':'';kick();if(RM.matches)render()}});
cv.addEventListener('pointerleave',()=>{if(hover){hover=null;cv.style.cursor='';if(RM.matches)render()}});
cv.addEventListener('click',e=>{const[x,y]=world(e),k=stationAt(x,y);keys.clear();
 if(k){if(near===k){P.path=null;showRoom(openRoom===k?null:k)}else goTo(ST[k].ip[0],ST[k].ip[1],k)}
 else{if(openRoom)showRoom(null);goTo(Math.max(0,Math.min(W,x)),Math.max(0,Math.min(H,y)))}sync()});
const KEY={KeyW:'u',KeyA:'l',KeyS:'d',KeyD:'r',ArrowUp:'u',ArrowLeft:'l',ArrowDown:'d',ArrowRight:'r'};
const typing=el=>el&&(/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.isContentEditable);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const dl=$('#dlg');if(dl&&dl.open)return;const ae=document.activeElement;if(typing(ae))return;
 if(e.key==='Escape'){if(openRoom){showRoom(null);sync();e.preventDefault()}return}
 if(!inView)return;const onCv=ae===cv,d=KEY[e.code];
 if(d){if(e.code.startsWith('Arrow')&&!onCv)return;e.preventDefault();keys.add(d);kick();return}
 if(e.code==='KeyE'||(onCv&&(e.code==='Enter'||e.code==='Space'))){if(e.repeat)return;if(near){e.preventDefault();showRoom(openRoom===near?null:near);sync()}}});
addEventListener('keyup',e=>{const d=KEY[e.code];if(d)keys.delete(d)});
addEventListener('blur',()=>keys.clear());
// the station buttons under the scene open the same panels; the commander strolls over to match
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.tag[data-room]');if(t){const k=t.dataset.room;if(openRoom===k&&ST[k]&&near!==k)goTo(ST[k].ip[0],ST[k].ip[1]);sync()}else if(e.target.closest&&e.target.closest('#pop'))setTimeout(sync,0)});
function sync(){camera();kick();if(RM.matches)requestAnimationFrame(()=>{ox=RM.matches&&!busy()?oxT:ox;render()})}
if(window.ResizeObserver)new ResizeObserver(resize).observe(wrap);addEventListener('resize',resize);
if(window.IntersectionObserver)new IntersectionObserver(en=>{inView=en[0].isIntersecting;if(inView)kick()},{threshold:.15}).observe(cv);
document.addEventListener('visibilitychange',kick);RM.addEventListener&&RM.addEventListener('change',()=>{render();kick()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{baseSig='';render()});
resize();
return{state(){pull();camera();if(RM.matches)render();kick()},walkTo(k){if(ST[k])goTo(ST[k].ip[0],ST[k].ip[1])},get near(){return near},get pos(){return[P.x,P.y]},toScreen:(x,y)=>[ox+x*s,oy+y*s],stations:ST};
})();
// ---- BUNKER END ----
if(matchMedia('(pointer: coarse)').matches)$('#denHint').textContent='Tap where you want to go. Tap a station to walk over, then tap it again to use it.';
all();tick();setInterval(tick,30000);setInterval(()=>{farmTick();if(+$('#crb').textContent.replace(/\D/g,'')!==crGet())refreshBal()},1000);addEventListener('storage',e=>{if(e.key==='mf_cr'||e.key==='mf_farm')all()});
"""
page('moneyfront-hideout.html', 'The Hideout', 'Hideout', body, script, css)
print('hideout ok')
