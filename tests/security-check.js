// Tries to break or cheat a running SolFront server and lists what got through.
//   node tests/security-check.js http://127.0.0.1:3000      (run it against a test server, never the live one: it creates accounts and rooms)
const { io } = require('socket.io-client');
const BASE = process.argv[2] || 'http://127.0.0.1:3100';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = [];
const rep = (name, bad, info) => { out.push({ name, result: bad ? 'VULNERABLE' : 'ok', info }); console.log((bad ? 'VULN ' : 'ok   ') + name + (info ? '  ' + JSON.stringify(info).slice(0, 200) : '')); };
async function api(path, body, tok, hdr) {
  const r = await fetch(BASE + '/api' + path, { method: body === undefined ? 'GET' : 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}), ...(hdr || {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { s: r.status, j };
}
const conn = (xff) => new Promise((res, rej) => { const s = io(BASE, { transports: ['websocket'], forceNew: true, extraHeaders: xff ? { 'x-forwarded-for': xff } : {} }); s.on('connect', () => res(s)); s.on('connect_error', rej); setTimeout(() => rej(new Error('timeout')), 5000); });
const once = (s, ev, ms = 4000) => new Promise(r => { const t = setTimeout(() => r(null), ms); s.once(ev, d => { clearTimeout(t); r(d); }); });
const cmd = (s, c) => new Promise(r => { const t = setTimeout(() => r('noack'), 3000); s.emit('c', c, R => { clearTimeout(t); r(R); }); });

(async () => {
  // ---------- API ----------
  const g = await api('/auth/guest', {}); const tok = g.j.token;
  rep('guest sign-in works', g.s !== 200, g.s);
  let r = await api('/me', undefined, 'deadbeef'); rep('fake session rejected', r.s !== 401, r.s);
  r = await api('/shop/buy', { kind: 'item', cat: '__proto__', id: 'x' }, tok); rep('prototype key in shop', r.s === 200, r.s);
  r = await api('/shop/buy', { kind: 'item', cat: 'constructor', id: 'x' }, tok); rep('constructor key in shop', r.s === 200, r.s);
  r = await api('/hideout/upgrade', { room: '__proto__' }, tok); rep('prototype hideout room', r.s === 200, r.s);
  r = await api('/hideout/upgrade', { room: 'toString' }, tok); rep('toString hideout room', r.s === 200, r.s);
  const before = (await api('/me', undefined, tok)).j.state;
  r = await api('/shop/buy', { kind: 'pass', cur: 'cr' }, tok); rep('buy pass with no money', r.s === 200, r.j && r.j.r);
  r = await api('/shop/buy', { kind: 'bundle', id: { a: 1 } }, tok); rep('object as bundle id', r.s === 200, r.s);
  r = await api('/loadout', { equip: { territory: 'gold', border: 'neon', trail: 'x'.repeat(5000) }, color: '#ff0000' }, tok);
  const eq = JSON.parse(r.j.state.mf_equip || '{}'); rep('equip unowned skin', Object.values(eq).some(v => v !== 'classic'), eq);
  r = await api('/match/solo', { seconds: 1e9, share: 1e9, won: true, top3: true }, tok); rep('solo reward claim (expected: capped)', !(r.j && r.j.xp <= 900), r.j && { xp: r.j.xp, cr: r.j.cr });
  r = await api('/match/solo', { seconds: 600, share: 100, won: true }, tok); rep('second solo reward within 90s', r.s === 200, r.j && r.j.r);
  r = await api('/match/solo', { seconds: 'NaN', share: -5 }, tok); rep('NaN seconds', r.s === 200, r.s);
  r = await api('/me/name', { name: '<img src=x onerror=alert(1)>' }, tok); rep('name XSS stripped', /[<>]/.test((r.j && r.j.name) || ''), r.j);
  r = await api('/shop/topup', {}, tok); rep('test SOL top-up (on only if ALLOW_TEST_SOL)', false, r.j && r.j.r);
  // big body
  r = await fetch(BASE + '/api/maps', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify({ data: 'x'.repeat(200000) }) }); rep('oversize body refused', r.status < 400, r.status);
  // map with script in name
  const md = { format: 'moneyfront-map-1', w: 240, h: 150, data: '1z'.repeat(1028) + '1k', name: '<script>alert(1)</script>Map', author: '<img src=x onerror=alert(1)>' };
  r = await api('/maps', { data: JSON.stringify(md) }, tok); rep('map upload', r.s !== 200, r.j);
  // concurrency: double collect / double buy
  const many = await Promise.all(Array.from({ length: 10 }, () => api('/hideout/collect', {}, tok)));
  rep('parallel collect no double-pay', many.filter(x => x.j && x.j.n > 0).length > 1, many.map(x => x.j && x.j.n));
  // auth rate limit and X-Forwarded-For spoof
  let lim = 0; for (let k = 0; k < 35; k++) { const x = await api('/auth/guest', {}); if (x.s === 429) lim++; }
  rep('sign-up rate limit', lim === 0, { limited: lim });
  let spoofOk = 0; for (let k = 0; k < 35; k++) { const x = await api('/auth/guest', {}, null, { 'x-forwarded-for': '9.9.9.' + k + ', 10.0.0.7' }); if (x.s === 200) spoofOk++; }
  rep('rate limit bypass with fake X-Forwarded-For (meaningful only with TRUST_PROXY=1)', spoofOk > 30, { accepted: spoofOk });
  // path traversal / dotfiles
  for (const p of ['/../server.js', '/%2e%2e/server.js', '/.env', '/data/frontline.db', '/server/api.js', '/package.json']) { const x = await fetch(BASE + p); rep('static ' + p, x.status === 200 && !(await x.text()).includes('<!doctype'), x.status); }

  // ---------- sockets ----------
  const a = await conn();
  a.emit('join', { token: 'aaaaaaaaaaaa1', room: 'ATK' + (Date.now() % 1000), name: '<b>x</b>', acct: tok, seed: 's' });
  const lob = await once(a, 'lobby'); rep('join private room', !lob, lob && lob.players.map(p => p.name));
  rep('name HTML stripped in lobby', lob && /[<>]/.test(lob.players[0].name), lob && lob.players[0].name);
  a.emit('dev', 1e9);
  a.emit('start');
  const full = await once(a, 'full', 6000);
  rep('host can start a room alone (allowed for practice; it pays no rewards, see multiplayer-e2e.js alone)', false, full ? 'started with 1 player' : 'refused');
  if (full) {
    const me = full.me; const W = 240;
    // pick a neutral land tile from the full state
    const terr = []; for (let k = 0; k < full.terr.length; k += 2) for (let j = 0; j < full.terr[k + 1]; j++) terr.push(full.terr[k]);
    const own = []; for (let k = 0; k < full.owner.length; k += 2) for (let j = 0; j < full.owner[k + 1]; j++) own.push(full.owner[k]);
    const NEU = 255;
    const land = terr.findIndex((t, i) => t === 0 && own[i] === NEU && i > W * 60);
    let R = await cmd(a, { t: 'spawn', i: land }); rep('spawn', R && R.r, R);
    R = await cmd(a, { t: 'spawn', i: land + 50 }); rep('second spawn refused', !(R && R.r), R);
    await sleep(16000);
    const res = {};
    for (const c of [{ t: 'atk', o: me, f: 1 }, { t: 'atk', o: 9999, f: 1 }, { t: 'atk', o: -1, f: 1e9 }, { t: 'atk', o: 1.5 }, { t: 'missile', i: -5 }, { t: 'missile', i: 1e12 }, { t: 'launcher', i: 0 }, { t: 'factory', i: land }, { t: '__proto__', i: land }, { t: 'constructor', i: land }, { t: 'boat', i: land, f: Infinity }, { t: 'boat', i: land, f: NaN }, { t: 'dctl', u: 1, st: 1e99, man: 1 }, { t: 'drone', i: land }, 'string', null, [1, 2]]) {
      R = await cmd(a, c); res[JSON.stringify(c)] = R;
    }
    console.log('    command answers', JSON.stringify(res).slice(0, 900));
    const snap = await once(a, 's'); const myGold = snap && snap.P && snap.P[me] ? snap.P[me][1] : null;
    rep('dev gold refused when not in dev mode', myGold !== null && myGold > 1e8, { gold: myGold });
    // NaN check: troops still numbers
    rep('server state stays numeric', snap && Object.values(snap.P || {}).some(v => v.some(x => x === null || Number.isNaN(x))), snap && snap.P[me]);
    // command flood
    let answered = 0, slow = 0; await Promise.all(Array.from({ length: 30 }, () => cmd(a, { t: 'atk', o: NEU, f: .01 }).then(R => { if (R && R.r === 'Slow down a little.') slow++; else if (R !== 'noack') answered++; })));
    rep('command rate limit', slow === 0, { answered, slowed: slow });
  }
  // event flood disconnects
  const b = await conn(); let dropped = false; b.on('disconnect', () => dropped = true);
  for (let k = 0; k < 200; k++) b.emit('name', 'x'); await sleep(500);
  rep('event flood gets disconnected', !dropped);
  // oversize socket message
  const c2 = await conn(); let d2 = false; c2.on('disconnect', () => d2 = true); c2.emit('join', { token: 'x'.repeat(20000) }); await sleep(500); rep('oversize socket message dropped', !d2);
  // socket per-IP cap and XFF spoof
  const socks = []; let refused = 0; for (let k = 0; k < 28; k++) { try { const s = await conn(); const busy = await once(s, 'busy', 300); if (busy) refused++; socks.push(s); } catch (_) { refused++; } }
  rep('connection cap per address', refused === 0, { refused });
  socks.forEach(s => s.close());
  const s2 = []; let ref2 = 0; for (let k = 0; k < 28; k++) { try { const s = await conn('8.8.' + k + '.1, 10.0.0.8'); const busy = await once(s, 'busy', 300); if (busy) ref2++; s2.push(s); } catch (_) { ref2++; } }
  rep('connection cap bypass with fake X-Forwarded-For (meaningful only with TRUST_PROXY=1)', ref2 === 0, { refused: ref2 });
  s2.forEach(s => s.close());
  // room spam
  const rs = []; let made = 0; for (let k = 0; k < 6; k++) { const s = await conn(); s.emit('join', { token: 'roomspam' + k + 'xxxx', room: 'RS' + k }); const l = await once(s, 'lobby', 1000); if (l) made++; rs.push(s); }
  rep('private room cap per address', made > 3, { made });
  rs.forEach(s => s.close());
  // token hijack: joining with someone's token should not take their seat unless you know it (tokens are private)
  a.close(); b.close(); c2.close();
  console.log('\nSUMMARY', out.filter(o => o.result !== 'ok').map(o => o.name));
  process.exit(0);
})().catch(e => { console.error('attack script error', e); process.exit(1); });
