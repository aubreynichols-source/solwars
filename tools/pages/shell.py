# Shared shell for SolFront site pages. Each page is self-contained HTML (artifact-safe).
OUT = '/mnt/user-data/outputs/'

NAV = [('Lobby', '/lobby'), ('Leaderboard', '/leaderboard'), ('Create', '/create'), ('Hideout', '/hideout'), ('Armory', '/armory'), ('Profile', '/profile')]

CSS = r"""
/* SolFront site system: dark field, lime signal colour, condensed display type. */
:root{--bg:#0b1724;--bg2:#0e1d2e;--card:#11243a;--card2:#162c46;--bd:#23405e;--fg:#eef1e8;--mut:#93a7bb;--lime:#b9f55c;--ink:#07110d;--gold:#ffd34d;--red:#ff8a7a;--sea:#5fb3e8;--violet:#b49cff;
 --display:'Barlow Condensed',system-ui,sans-serif;--body:'DM Sans',system-ui,sans-serif;--mono:'JetBrains Mono',ui-monospace,Menlo,monospace;color-scheme:dark}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;min-height:100vh;background:var(--bg);color:var(--fg);font:15px/1.55 var(--body);display:flex;flex-direction:column}
a{color:inherit}
.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;background:rgba(11,23,36,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--bd)}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:21;background:var(--bg)}
.top-in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:22px;padding-block:12px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none}
.logo i{width:32px;height:32px;background:var(--lime);color:var(--ink);display:grid;place-items:center;font:900 22px var(--display);font-style:normal;transform:skewX(-8deg)}
.logo b{font:700 21px var(--display);letter-spacing:.06em}
.nav{display:flex;gap:4px;justify-content:center;min-width:0;overflow-x:auto;scrollbar-width:none}
.nav a{padding:7px 12px;border-radius:8px;color:var(--mut);text-decoration:none;font-weight:500;white-space:nowrap}
.nav a:hover{color:var(--fg);background:rgba(255,255,255,.04)}
.nav a.on{color:var(--fg);background:rgba(185,245,92,.1);box-shadow:inset 0 -2px 0 var(--lime)}
.bal{justify-self:end;display:flex;align-items:center;gap:8px;padding:6px 12px;border:1px solid var(--bd);border-radius:20px;font:600 13px var(--mono);white-space:nowrap;text-decoration:none}
.bal::before{content:'';width:9px;height:9px;border-radius:50%;background:linear-gradient(135deg,#9945ff,#14f195)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 18px;border-radius:9px;border:1px solid var(--bd);background:transparent;color:var(--fg);font:600 14px var(--body);cursor:pointer;text-decoration:none;transition:border-color .15s,background .15s,transform .1s}
.btn:hover{border-color:var(--lime);background:rgba(185,245,92,.06)}
.btn.pri{background:var(--lime);color:var(--ink);border-color:var(--lime);font-weight:700;box-shadow:0 3px 0 #6f9a2c}
.btn.pri:active{transform:translateY(2px);box-shadow:0 1px 0 #6f9a2c}
.btn.pri:hover{filter:brightness(1.07)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
main{flex:1;width:100%;max-width:1240px;margin:0 auto;padding-block:36px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.eyebrow{font:500 15px var(--body);color:var(--mut);margin:0 0 6px}
h1{font:900 clamp(38px,6vw,62px)/.95 var(--display);text-transform:uppercase;margin:0;text-wrap:balance}
h1 em{font-style:normal;color:inherit}
h2{font:800 26px/1.05 var(--display);text-transform:uppercase;margin:0 0 12px;letter-spacing:.01em}
.lede{color:var(--mut);max-width:64ch;margin:10px 0 0}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:28px}
.card{background:var(--card);border:1px solid var(--bd);border-radius:6px;padding:20px;min-width:0}
.lbl{font:500 13px var(--body);color:var(--mut);margin:0 0 6px}
.num{font:800 34px/1 var(--display);font-variant-numeric:tabular-nums}
.mono{font-family:var(--mono);font-size:13px}
.mut{color:var(--mut)}
.grid{display:grid;gap:16px}
.tw{overflow-x:auto;border:1px solid var(--bd);border-radius:12px;background:var(--card)}
table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:11px 14px;border-bottom:1px solid var(--bd);white-space:nowrap}
th{font:500 13px var(--body);color:var(--mut);background:var(--bg2)}
tr:last-child td{border-bottom:0}
td.r,th.r{text-align:right}
.pill{display:inline-flex;align-items:center;gap:6px;font:700 10.5px var(--body);letter-spacing:.08em;text-transform:uppercase;padding:3px 9px;border-radius:20px;white-space:nowrap}
.pill.ok{background:rgba(185,245,92,.12);color:var(--lime)}.pill.warn{background:rgba(255,211,77,.12);color:var(--gold)}.pill.bad{background:rgba(255,138,122,.12);color:var(--red)}.pill.info{background:rgba(95,179,232,.12);color:var(--sea)}
.sample{display:flex;gap:10px;align-items:center;padding:10px 14px;border:1px dashed rgba(255,211,77,.4);border-radius:10px;color:#e6dbb0;font-size:13px;margin-bottom:22px;background:rgba(255,211,77,.04)}
.sample::before{content:'Sample data';font:700 11px var(--body);color:var(--ink);background:var(--gold);padding:3px 7px;border-radius:4px;flex-shrink:0}
.sw{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;vertical-align:middle}
.seg{display:inline-flex;border:1px solid var(--bd);border-radius:10px;padding:3px;gap:2px;background:var(--bg2);flex-wrap:wrap}
.seg button{border:0;background:transparent;color:var(--mut);font:600 13px var(--body);padding:7px 13px;border-radius:7px;cursor:pointer}
.seg button.on{background:var(--card2);color:var(--fg);box-shadow:inset 0 0 0 1px var(--bd)}
input[type=text],input[type=number],select,textarea{background:var(--bg2);border:1px solid var(--bd);color:var(--fg);border-radius:9px;padding:10px 12px;font:500 14px var(--body);width:100%}
foot{display:block}
.foot{border-top:1px solid var(--bd);color:var(--mut);font-size:12.5px}
.foot-in{max-width:1240px;margin:0 auto;display:flex;gap:18px;flex-wrap:wrap;justify-content:space-between;padding-block:18px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.foot a{color:var(--mut);text-decoration:none;margin-right:16px}.foot a:hover{color:var(--fg)}
@media(max-width:760px){.top-in{grid-template-columns:1fr auto;gap:8px 12px;padding-block:10px 8px}.nav{grid-column:1/-1;grid-row:2;justify-content:flex-start;gap:2px;margin-inline:-4px;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}.nav a{padding:7px 9px;font-size:14px}.logo b{font-size:18px}.logo i{width:28px;height:28px;font-size:19px}.bal{padding:5px 10px;font-size:12px}.sample{flex-direction:column;align-items:flex-start;gap:8px}main{padding-block:24px 48px}}
@media(max-width:400px){.nav a{padding:7px 7px;font-size:13.5px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
"""

# PIN screen: off for now (turn back on with GATE_ON = True, or node tools/pin-gate.js on)
GATE_ON = False
GATE = open(__import__('os').path.join(__import__('os').path.dirname(__file__),'gate.html')).read() if GATE_ON else '<meta name="robots" content="noindex,nofollow">'
FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap">'

# Theme v2: appended to the shared CSS so every generated page gets it.
CSS = CSS + r"""
/* ---- MF theme v2 (15 Dec 2026): navy ground, lime signal, green-bracket header, Chakra Petch + Space Mono. One block, shared by every page. ---- */
:root{--bg:#080d18;--bg2:#0c1424;--card:#101a30;--card2:#1a2440;--bd:#1f2a44;--fg:#e9eefc;--mut:#8fa0c6;--lime:#c6ff3d;--ink:#0b1220;--gold:#ffd24a;--display:'Chakra Petch','Barlow Condensed',system-ui,sans-serif;--body:'Chakra Petch','DM Sans',system-ui,sans-serif;--mono:'Space Mono','JetBrains Mono',ui-monospace,monospace}
body{letter-spacing:.01em}
.top{background:rgba(8,13,24,.96);backdrop-filter:none}
.logo i{transform:none;background:none;color:var(--lime);outline:2px solid var(--lime);outline-offset:-2px;width:30px;height:28px;font-size:19px}
.logo b{letter-spacing:.12em;font-size:19px}
.nav{gap:2px}
.nav a{padding:7px 4px;border-radius:0;color:#c3cde6;font:700 13px var(--mono);letter-spacing:.06em;text-transform:uppercase;background:none}
.nav a::before{content:'[ ';color:var(--lime);white-space:pre}.nav a::after{content:' ]';color:var(--lime);white-space:pre}
.nav a:hover{color:#fff;background:none;text-decoration:underline;text-underline-offset:6px}
.nav a.on{color:var(--ink);background:var(--lime);box-shadow:none}.nav a.on::before,.nav a.on::after{color:var(--ink)}
.bal{border-radius:0;border-color:var(--lime);color:var(--lime);font-family:var(--mono)}.bal::before{border-radius:0;background:var(--lime);transform:rotate(45deg);width:7px;height:7px}
.btn{border-radius:0;border:0;background:var(--card2);font:700 14px var(--display);letter-spacing:.07em;text-transform:uppercase;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);padding-left:20px;padding-right:20px}
.btn:hover{background:#24304f}
.btn.pri{background:var(--lime);color:var(--ink);box-shadow:none}.btn.pri:active{transform:none;box-shadow:none}
.card,.tw,.sample,.pill,input,select,textarea{border-radius:0!important}
.card{border-color:var(--bd)}
h1,h2,h3{letter-spacing:.03em}
th{font-family:var(--mono);font-size:11.5px;letter-spacing:.1em;text-transform:uppercase}
.num,.mono,.price{font-family:var(--mono)}
.foot a{font-family:var(--mono);font-size:12px}
@media(max-width:760px){.nav a{font-size:12px;padding:7px 2px}}
"""
FONTS = FONTS.replace('&display=swap">', '&family=Chakra+Petch:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap">')

def page(fname, title, active, body, script='', css='', pre=''):
    nav = ''.join(f'<a href="{h}"{" class=on" if n == active else ""}>{n}</a>' for n, h in NAV)
    html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
{GATE}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="claude:viewport-fit-sides" content="cover">
{FONTS}
<style>{CSS}{css}</style><script src="/ops.js" defer></script></head>
<body>
<header class="top"><div class="top-in">
<a class="logo" href="/"><i>S</i><b>SOLFRONT</b></a>
<nav class="nav" aria-label="Main">{nav}</nav>
<a class="bal" href="/profile" title="Your SolFront balance">0.00 SOL</a>
</div></header>
<main>{body}</main>
<footer class="foot"><div class="foot-in"><div><a href="/terms">Terms</a><a href="/terms#fair">Fair play</a><a href="/terms#faq">FAQ</a><a href="/math">Game math</a><a href="/fair">Provably fair</a><a href="/settings">Settings</a></div><div>SolFront prototype · devnet only · not yet accepting real funds</div></div></footer>
<script src="/config.js"></script>
{pre}
<script>
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Steam edition: no SOL, no wallet pages. Only the game, the map maker and the hideout.
if(window.MF_EDITION==='steam'){{document.documentElement.classList.add('steam');$$('.nav a').forEach(a=>{{if(!['/lobby','/create','/hideout','/armory'].includes(a.getAttribute('href')))a.remove();else if(a.getAttribute('href')==='/lobby')a.setAttribute('href','/game?mp')}});const b=$('.bal');if(b)b.remove();const f=$('.foot-in');if(f)f.innerHTML='<div><a href="/math">Game math</a><a href="/fair">Provably fair</a></div><div>SolFront</div>'}}
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(n>=1e4?0:1)+'k':String(Math.round(n));
const sol=n=>(Math.round(n*1000)/1000).toLocaleString('en',{{minimumFractionDigits:2,maximumFractionDigits:3}})+' SOL';
try{{const b=parseFloat(localStorage.getItem('mf_bal'));if(b>=0)document.querySelector('.bal').textContent=sol(b)}}catch(_){{}}
{script}
try{{const on=document.querySelector('.nav a.on');if(on&&innerWidth<=760){{const n=document.querySelector('.nav');n.scrollLeft=Math.max(0,on.offsetLeft-n.clientWidth/2+on.offsetWidth/2)}}}}catch(_){{}}
</script>
</body></html>'''
    open(OUT + fname, 'w').write(html)
    return OUT + fname
