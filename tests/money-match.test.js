// A full paid match, end to end: two players deposit, join a 0.1 SOL room, play, and the winner is paid.
// Needs a server started with SOLANA_RPC_URL pointing at a stand-in RPC (see tools note in the launch checklist):
//   node tests/money-match.test.js http://127.0.0.1:PORT http://127.0.0.1:RPCPORT TREASURY_ADDRESS
const { io } = require('socket.io-client'); const crypto = require('crypto');
const BASE = process.argv[2], RPC = process.argv[3], TREASURY = process.argv[4];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (p, b, tok) => { const r = await fetch(BASE + '/api' + p, { method: b === undefined ? 'GET' : 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const conn = () => new Promise((res, rej) => { const s = io(BASE, { transports: ['websocket'], forceNew: true }); s.on('connect', () => res(s)); s.on('connect_error', rej); });
const once = (s, ev, ms) => new Promise(r => { const t = setTimeout(() => r(null), ms); s.once(ev, d => { clearTimeout(t); r(d); }); });
const cmd = (s, c) => new Promise(r => { const t = setTimeout(() => r('noack'), 3000); s.emit('c', c, R => { clearTimeout(t); r(R); }); });
const unrle = a => { const o = []; for (let k = 0; k < a.length; k += 2) for (let j = 0; j < a[k + 1]; j++) o.push(a[k]); return o; };
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58 = buf => { let n = BigInt('0x' + buf.toString('hex')), s = ''; while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; } for (const b of buf) { if (b === 0) s = '1' + s; else break; } return s; };
const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 240) : '')); if (!ok) fails.push(name); };
const SOL = n => String(BigInt(Math.round(n * 1e9)));

async function player(k, deposit) {
  const g = (await api('/auth/guest', { edition: 'web' })).j, kp = crypto.generateKeyPairSync('ed25519'), pub = b58(kp.publicKey.export({ format: 'der', type: 'spki' }).subarray(12));
  const m = (await api('/money/link/start', {}, g.token)).j.message;
  await api('/money/link', { pubkey: pub, signature: crypto.sign(null, Buffer.from(m), kp.privateKey).toString('base64') }, g.token);
  if (deposit) { const sig = (await (await fetch(RPC + '/_tx', { method: 'POST', body: JSON.stringify({ from: pub, to: TREASURY, lamports: deposit }) })).json()).sig; await sleep(2800); const r = await api('/money/deposit', { signature: sig }, g.token); if (r.s !== 200) throw new Error('deposit failed ' + JSON.stringify(r.j)); }
  return { tok: g.token, id: (await api('/me', undefined, g.token)).j.id, k };
}
const bal = async p => (await api('/money/me', undefined, p.tok)).j.lamports;
async function seat(p, room, extra) { const s = await conn(); p.s = s; p.busy = null; p.payout = null; s.on('busy', m => p.busy = m); s.on('payout', x => p.payout = x); s.on('over', o => p.over = o); s.on('s', S => { p.lastS = S; });
  s.emit('join', Object.assign({ token: 'mm' + p.k + Date.now() + Math.random(), room, name: 'Payer' + p.k, acct: p.tok, seed: 'seed' + p.k }, extra || {})); p.lobby = await once(s, 'lobby', 2500); return p; }

(async () => {
  const on = await api('/admin/flags', { key: 'money', on: true }); check('money switch on', on.s === 200, on.j);
  const A = await player(0, SOL(0.5)), B = await player(1, SOL(0.5)), C = await player(2, 0), room = 'PAY' + (Date.now() % 100000);
  check('both funded', (await bal(A)) === SOL(0.5) && (await bal(B)) === SOL(0.5));
  // a guest with no account cannot make a paid room; a bad buy-in is refused
  { const s = await conn(); let busy = null; s.on('busy', m => busy = m); s.emit('join', { token: 'anon' + Date.now(), room: 'X' + room, name: 'Anon', seed: 'x', stake: SOL(0.1) }); await sleep(700); check('no account: cannot open a paid room', /Sign in/.test(busy || ''), busy); s.close(); }
  { const s = await conn(); let busy = null; s.on('busy', m => busy = m); s.emit('join', { token: 'odd' + Date.now(), room: 'Y' + room, name: 'Odd', acct: A.tok, seed: 'x', stake: '123' }); await sleep(700); check('made-up buy-in is refused', /not offered/.test(busy || ''), busy); s.close(); }
  await seat(A, room, { stake: SOL(0.1) }); check('host opens a 0.1 SOL room', A.lobby && A.lobby.stake === SOL(0.1), A.lobby && { stake: A.lobby.stake, pot: A.lobby.pot });
  await seat(C, room); check('a player with no SOL cannot join', /Deposit first/.test(C.busy || ''), C.busy);
  { const dup = { tok: A.tok, k: 9 }; await seat(dup, room); check('one account cannot take two seats', /already in this room/.test(dup.busy || ''), dup.busy); dup.s.close(); }
  A.s.emit('start'); await sleep(600); check('a paid match will not start with one player', (await bal(A)) === SOL(0.5));
  await seat(B, room); check('second player joins; pot shows 0.2', B.lobby && B.lobby.pot === SOL(0.2), B.lobby && B.lobby.pot);
  check('nobody is charged while waiting in the lobby', (await bal(A)) === SOL(0.5) && (await bal(B)) === SOL(0.5));
  A.s.emit('start'); const fulls = await Promise.all([A, B].map(p => once(p.s, 'full', 6000))); check('paid match starts', fulls.every(Boolean));
  check('buy-in taken from both at the start', (await bal(A)) === SOL(0.4) && (await bal(B)) === SOL(0.4), [await bal(A), await bal(B)]);
  let adm = (await api('/admin/money')).j; check('admin shows 0.2 SOL in matches', adm.inMatches === '0.2', adm.inMatches);
  const W = 240, terr = unrle(fulls[0].terr), own0 = unrle(fulls[0].owner), NEU = 255, spots = [W * 40 + 60, W * 110 + 180];
  for (const [k, p] of [A, B].entries()) { let i = spots[k]; while (terr[i] !== 0 || own0[i] !== NEU) i++; await cmd(p.s, { t: 'spawn', i }); }
  await sleep(2500);
  // player A expands hard, B sits still: A should lead when the clock runs out
  for (let r = 0; r < 40 && !A.over; r++) { await cmd(A.s, { t: 'atk', o: NEU, f: .7 }); await sleep(3000); }
  for (let t = 0; t < 60 && !A.over; t++) await sleep(1000);
  check('match ends', !!A.over, A.over && A.over.leader); await sleep(800);
  const win = A.payout && A.payout.you ? A : B, lose = win === A ? B : A;
  check('both are told the payout', !!A.payout && !!B.payout && A.payout.pot === SOL(0.2) && A.payout.win === SOL(0.185), A.payout);
  check('winner has 0.4 + 0.185, loser stays at 0.4', (await bal(win)) === SOL(0.585) && (await bal(lose)) === SOL(0.4), [await bal(win), await bal(lose)]);
  adm = (await api('/admin/money')).j; check('books: 1 deposited = 0.985 owed + 0.015 house, nothing left in matches', adm.deposited === '1' && adm.owedToPlayers === '0.985' && adm.houseEarned === '0.015' && adm.inMatches === '0', adm);
  const rec = (await api('/match/' + room)).j; check('match record carries the stake and payout', rec.stake === SOL(0.1) && rec.payout && rec.payout.win === SOL(0.185), rec.payout);
  // a second paid match that is stopped by the admin refunds both
  const room2 = 'RF' + (Date.now() % 100000); A.s.close(); B.s.close(); await seat(A, room2, { stake: SOL(0.1) }); await seat(B, room2); A.s.emit('start'); await Promise.all([A, B].map(p => once(p.s, 'full', 6000)));
  const b0 = [await bal(A), await bal(B)]; const end = await api('/admin/room/' + room2 + '/end', {}); await sleep(500);
  const b1 = [await bal(A), await bal(B)]; check('a match the admin stops refunds every buy-in', end.s === 200 && BigInt(b1[0]) - BigInt(b0[0]) === 100000000n && BigInt(b1[1]) - BigInt(b0[1]) === 100000000n, { b0, b1 });
  // switch off: no new paid rooms
  await api('/admin/flags', { key: 'money', on: false }); const D = { tok: A.tok, k: 5 }; await seat(D, 'OFF' + room, { stake: SOL(0.1) }); check('switch off: no new paid rooms', /switched off/.test(D.busy || ''), D.busy);
  [A, B, C, D].forEach(p => p.s && p.s.close());
  console.log(fails.length ? 'FAILED: ' + fails.join('; ') : 'ALL PASSED'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
