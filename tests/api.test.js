// Account API test: starts the real server on a throwaway database and pokes every endpoint.
//   node tests/api.test.js
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto');
const PORT = 4300 + Math.floor(Math.random() * 500), U = 'http://127.0.0.1:' + PORT, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mfapi-'));
const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const env = { ...process.env, PORT, DATA_DIR: dir, ALLOW_TEST_SOL: '1', PRIVY_APP_ID: 'test-app', PRIVY_VERIFICATION_KEY: publicKey.export({ type: 'spki', format: 'pem' }) };
const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const call = async (p, body, tok, extra) => { const h = { ...(extra || {}) }; if (body !== undefined) h['Content-Type'] = 'application/json'; if (tok) h.Authorization = 'Bearer ' + tok; const r = await fetch(U + '/api' + p, { method: body === undefined ? 'GET' : 'POST', headers: h, body: body === undefined ? undefined : JSON.stringify(body) }); let j = {}; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const privyToken = (sub, aud = 'test-app', iss = 'privy.io') => { const h = b64({ alg: 'ES256', typ: 'JWT' }), p = b64({ sub, aud, iss, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 600 }); const sig = crypto.sign('sha256', Buffer.from(h + '.' + p), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url'); return h + '.' + p + '.' + sig; };
(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(U + '/healthz'); break; } catch (_) { await new Promise(r => setTimeout(r, 100)); } }
  // sign-in
  const G = await call('/auth/guest', {}); ok(G.s === 200 && G.j.token && G.j.state.mf_cr === '0', 'guest account');
  const T = G.j.token;
  ok((await call('/me', undefined, T)).j.id === G.j.id, '/me returns the account');
  ok((await call('/me', undefined, 'x'.repeat(64))).s === 401, 'bad token refused');
  ok((await call('/me')).s === 401, 'no token refused');
  // nothing to collect, can't afford upgrades
  let r = await call('/hideout/collect', {}, T); ok(r.s === 200 && r.j.n === 0, 'collect with empty vault gives 0');
  r = await call('/hideout/upgrade', { room: 'mint' }, T); ok(r.s === 400 && /need/i.test(r.j.r), 'upgrade without Credits refused: ' + r.j.r);
  r = await call('/hideout/upgrade', { room: '__proto__' }, T); ok(r.s === 400 && /Unknown room/.test(r.j.r), 'unknown room refused');
  // solo rewards: too short, then paid, then too soon
  r = await call('/match/solo', { seconds: 20, share: 90, won: true }, T); ok(r.s === 400, 'short match refused');
  r = await call('/match/solo', { seconds: 400, share: 1e9, won: true, top3: true }, T); ok(r.s === 200 && r.j.xp === 900 && r.j.cr === 450, 'solo reward capped at the real maximum: ' + JSON.stringify([r.j.xp, r.j.cr]));
  ok(r.j.state.mf_cr === '450' && r.j.state.mf_xp === '900', 'reward saved');
  r = await call('/match/solo', { seconds: 400, share: 50 }, T); ok(r.s === 400 && /90 seconds/.test(r.j.r), 'second solo reward too soon refused');
  // buying
  r = await call('/shop/buy', { kind: 'item', cat: 'territory', id: 'gold', cur: 'cr' }, T); ok(r.s === 400 && /SOL only/.test(r.j.r), 'SOL-only item cannot be bought with Credits');
  r = await call('/shop/buy', { kind: 'item', cat: 'color', id: '#7b1e3a', cur: 'cr' }, T); ok(r.s === 400 && /Not enough Credits/.test(r.j.r), 'too expensive refused: ' + r.j.r);
  r = await call('/shop/buy', { kind: 'item', cat: 'color', id: '#nope', cur: 'cr' }, T); ok(r.s === 400, 'unknown item refused');
  r = await call('/shop/buy', { kind: 'item', cat: 'territory', id: 'gold' }, T); ok(r.s === 400 && /Not enough SOL/.test(r.j.r), 'no SOL refused');
  for (let i = 0; i < 3; i++) await call('/shop/topup', {}, T);
  r = await call('/shop/buy', { kind: 'item', cat: 'territory', id: 'gold' }, T); ok(r.s === 200 && JSON.parse(r.j.state.mf_owned).territory.includes('gold'), 'bought Gold Rush with test SOL');
  ok(JSON.parse(r.j.state.mf_equip).territory === 'gold', 'bought item is worn');
  r = await call('/shop/buy', { kind: 'item', cat: 'territory', id: 'gold' }, T); ok(r.s === 400 && /already own/.test(r.j.r), 'cannot buy twice');
  // loadout cannot equip what you don't own
  r = await call('/loadout', { equip: { territory: 'circuit', border: 'gold', trail: 'x', blast: 'classic', boat: 'classic' }, color: '#c4a6ff' }, T);
  const eq = JSON.parse(r.j.state.mf_equip); ok(eq.territory === 'classic' && eq.border === 'classic', 'unowned items fall back to classic');
  ok(r.j.state.mf_color === '#00a2ff', 'unowned colour refused');
  r = await call('/loadout', { equip: { territory: 'gold' } }, T); ok(JSON.parse(r.j.state.mf_equip).territory === 'gold', 'owned item equips');
  // steam edition: no SOL at all
  const SG = await call('/auth/guest', { edition: 'steam' }); r = await call('/shop/topup', {}, SG.j.token); ok(r.s === 400, 'steam accounts get no test SOL');
  r = await call('/shop/buy', { kind: 'item', cat: 'territory', id: 'gold' }, SG.j.token); ok(r.s === 400 && /Credits/.test(r.j.r), 'steam prices are in Credits: ' + r.j.r);
  // maps
  r = await call('/maps', { data: '{"bad":1}' }, T); ok(r.s === 400, 'bad map refused');
  const map = JSON.stringify({ format: 'moneyfront-map-1', name: '<b>Test</b>', w: 240, h: 150, npcs: 17, nations: [], data: '1z'.repeat(1028) + '1k' });   // 240 x 150 tiles of grass: the server refuses maps that are damaged or have no land
  r = await call('/maps', { data: map }, T); ok(r.s === 200 && r.j.status === 'review', 'map submitted');
  ok((await call('/maps/mine', undefined, T)).j[0].name === 'bTestb', 'map listed with name cleaned');
  // privy: links the guest's progress on first sign-in; forged tokens refused
  r = await call('/auth/privy', { accessToken: privyToken('did:privy:abc') }, T); ok(r.s === 200 && r.j.id === G.j.id && r.j.kind === 'privy', 'privy sign-in keeps the guest progress');
  const P2 = await call('/auth/privy', { accessToken: privyToken('did:privy:abc') }); ok(P2.j.id === G.j.id, 'same privy user, same account');
  ok((await call('/auth/privy', { accessToken: privyToken('did:privy:abc', 'other-app') })).s === 401, 'token for another app refused');
  ok((await call('/auth/privy', { accessToken: privyToken('did:privy:abc').slice(0, -4) + 'AAAA' })).s === 401, 'forged signature refused');
  // ledger
  const { DatabaseSync } = require('node:sqlite'); const db = new DatabaseSync(path.join(dir, 'frontline.db'), { readOnly: true });
  const L = db.prepare('SELECT what, d_cr, d_sol, d_xp FROM ledger WHERE account = ? ORDER BY id').all(G.j.id);
  ok(L.map(x => x.what).join(',') === 'solo,topup,topup,topup,buy,loadout,loadout', 'ledger: ' + L.map(x => x.what).join(','));
  ok(L[0].d_cr === 450 && L[0].d_xp === 900 && L[4].d_sol < 0, 'ledger records the amounts');
  // sign-up flood limit
  let limited = false; for (let i = 0; i < 35; i++) { const x = await call("/auth/guest", {}); if (x.s === 429) limited = true; } ok(limited, "sign-up flood is limited (30 a minute per address)");
  console.log('PASSED', pass, 'FAILED', fail); srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); srv.kill(); process.exit(1); });
