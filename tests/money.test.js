// Real-SOL money tests: wallet linking, deposits, withdrawals, admin payout. The Solana network is replaced by a
// stand-in, so this runs with no network and no real funds:  node tests/money.test.js
const express = require('express'), crypto = require('crypto');
const { openStore } = require('../server/store');
const { makeApi } = require('../server/api');
const { makeMoney } = require('../server/money');

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const b58 = buf => { let n = BigInt('0x' + (buf.toString('hex') || '0')), s = ''; while (n > 0n) { s = B58[Number(n % 58n)] + s; n /= 58n; } for (const b of buf) { if (b === 0) s = '1' + s; else break; } return s; };
const wallet = () => { const k = crypto.generateKeyPairSync('ed25519'); return { key: k.privateKey, pub: b58(k.publicKey.export({ format: 'der', type: 'spki' }).subarray(12)) }; };
const sigId = () => b58(crypto.randomBytes(64));
let pass = 0, fail = 0; const ok = (c, m, x) => { c ? pass++ : fail++; console.log((c ? 'ok   ' : 'FAIL ') + m + (c ? '' : '  ' + JSON.stringify(x))); };

(async () => {
  const store = openStore(':memory:'); let T = 1_800_000_000_000; const now = () => T;
  const accounts = makeApi({ store, allowTestSol: false, privy: null, now });
  const treasury = wallet(), chain = new Map(); let flagOn = true, rpcDown = false;
  const rpcFetch = async (url, o) => { if (rpcDown) return { ok: false, status: 503 }; const b = JSON.parse(o.body); return { ok: true, json: async () => ({ result: chain.get(b.params[0]) || null }) }; };
  const tx = (from, to, lamports, extra) => { const s = sigId(); chain.set(s, Object.assign({ slot: 1, meta: { err: null, innerInstructions: [] }, transaction: { message: { instructions: [{ program: 'system', parsed: { type: 'transfer', info: { source: from, destination: to, lamports } } }] } } }, extra || {})); return s; };
  const money = makeMoney({ store, accounts, flag: k => k !== 'money' || flagOn, cfg: { rpc: 'http://rpc.test', treasury: treasury.pub, holdMs: 600000 }, rpcFetch, now });
  const app = express(); app.use('/api', accounts.router); app.use('/api/money', money.router); app.use('/adm', money.admin);
  const srv = app.listen(0), base = 'http://127.0.0.1:' + srv.address().port;
  const call = async (p, body, tok, method) => { const r = await fetch(base + p, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  const guest = async () => (await call('/api/auth/guest', { edition: 'web' })).j.token;
  const link = async (tok, w) => { const m = (await call('/api/money/link/start', {}, tok)).j.message; return call('/api/money/link', { pubkey: w.pub, signature: crypto.sign(null, Buffer.from(m), w.key).toString('base64') }, tok); };
  const SOL = n => String(BigInt(Math.round(n * 1e9)));

  const A = await guest(), B = await guest(), wa = wallet(), wb = wallet(); let r;
  r = await call('/api/money/config'); ok(r.j.on === true && r.j.treasury === treasury.pub && r.j.cluster === 'devnet', 'config shows the treasury on devnet', r.j);
  r = await call('/api/money/me'); ok(r.s === 401, 'balance needs sign-in');
  r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(1)) }, A); ok(r.s === 400 && /Link your wallet/.test(r.j.r), 'no deposit before a wallet is linked', r.j);
  // linking
  { const m = (await call('/api/money/link/start', {}, A)).j.message; r = await call('/api/money/link', { pubkey: wa.pub, signature: crypto.sign(null, Buffer.from(m), wb.key).toString('base64') }, A); ok(r.s === 400, 'a signature from another wallet is refused', r.j);
    r = await call('/api/money/link', { pubkey: wa.pub, signature: crypto.sign(null, Buffer.from(m + 'x'), wa.key).toString('base64') }, A); ok(r.s === 400, 'a signature over different text is refused'); }
  r = await link(A, wa); ok(r.s === 200 && r.j.wallet === wa.pub, 'wallet links with a valid signature', r.j);
  r = await link(B, wa); ok(r.s === 400 && /already linked/.test(r.j.r), 'one wallet cannot be linked to two accounts', r.j);
  r = await link(B, wb); ok(r.s === 200, 'second account links its own wallet');
  r = await link(B, treasury); ok(r.s === 400, 'the treasury wallet cannot be linked');
  // deposits
  const d1 = tx(wa.pub, treasury.pub, SOL(1));
  r = await call('/api/money/deposit', { signature: d1 }, B); ok(r.s === 400 && /not sent from your linked wallet/.test(r.j.r), "someone else cannot claim your deposit", r.j);
  r = await call('/api/money/deposit', { signature: d1 }, A); ok(r.s === 200 && r.j.lamports === SOL(1) && r.j.sol === '1', 'deposit credits exactly what arrived', r.j);
  r = await call('/api/money/deposit', { signature: d1 }, A); ok(r.s === 400 && /already counted/.test(r.j.r), 'the same deposit cannot be counted twice', r.j);
  { const both = await Promise.all([1, 2, 3].map(() => call('/api/money/deposit', { signature: d1 }, A))); ok(both.every(x => x.s === 400), 'replaying it three at once still fails'); }
  r = await call('/api/money/deposit', { signature: tx(wa.pub, wb.pub, SOL(1)) }, A); ok(r.s === 400 && /treasury/.test(r.j.r), 'a transfer to some other wallet is refused', r.j);
  r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(0.01)) }, A); ok(r.s === 400 && /under/.test(r.j.r), 'under the minimum is refused', r.j);
  r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(1), { meta: { err: { InstructionError: [0, 'x'] }, innerInstructions: [] } }) }, A); ok(r.s === 400 && /failed/.test(r.j.r), 'a failed transaction is refused', r.j);
  r = await call('/api/money/deposit', { signature: sigId() }, A); ok(r.s === 400 && /not final/.test(r.j.r), 'an unknown or unconfirmed signature is refused', r.j);
  r = await call('/api/money/deposit', { signature: 'abc' }, A); ok(r.s === 400, 'garbage instead of a signature is refused');
  { const s = sigId(); chain.set(s, { slot: 1, meta: { err: null, innerInstructions: [] }, transaction: { message: { instructions: [{ program: 'spl-token', parsed: { type: 'transfer', info: { source: wa.pub, destination: treasury.pub, amount: '5' } } }] } } }); r = await call('/api/money/deposit', { signature: s }, A); ok(r.s === 400, 'a token transfer is not a SOL deposit', r.j); }
  r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(4.5)) }, A); ok(r.s === 400 && /balance limit/.test(r.j.r), 'the balance cap holds', r.j);
  rpcDown = true; r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(1)) }, A); ok(r.s === 502, 'network down: nothing changes', r.j); rpcDown = false;
  r = await call('/api/money/me', null, A); ok(r.j.lamports === SOL(1) && r.j.deposits.length === 1, 'balance is still exactly 1 SOL', r.j);
  // withdrawals
  r = await call('/api/money/withdraw', { lamports: SOL(0.5) }, A); ok(r.s === 400 && /held/.test(r.j.r), 'a fresh deposit is held before withdrawal', r.j);
  T += 11 * 60 * 1000;
  r = await call('/api/money/withdraw', { lamports: SOL(2) }, A); ok(r.s === 400, 'cannot withdraw more than the balance', r.j);
  r = await call('/api/money/withdraw', { lamports: '-5' }, A); ok(r.s === 400, 'negative amount refused');
  r = await call('/api/money/withdraw', { lamports: '1.5' }, A); ok(r.s === 400, 'fractional lamports refused');
  r = await call('/api/money/withdraw', { lamports: SOL(0.001) }, A); ok(r.s === 400 && /minimum/.test(r.j.r), 'under the minimum refused');
  r = await call('/api/money/withdraw', { lamports: SOL(0.6), to: wb.pub }, A); const W1 = r.j.id; ok(r.s === 200 && r.j.lamports === SOL(0.4), 'withdrawal request takes the balance at once', r.j);
  { const two = await Promise.all([call('/api/money/withdraw', { lamports: SOL(0.4) }, A), call('/api/money/withdraw', { lamports: SOL(0.4) }, A)]); ok(two.filter(x => x.s === 200).length === 1, 'two requests at once cannot spend the same balance', two.map(x => x.s)); }
  r = await call('/adm/'); ok(r.j.open.length === 2 && r.j.open[0].dest === wa.pub, 'admin sees open requests, paid only to the linked wallet', r.j.open);
  // admin payout checks
  r = await call('/adm/withdrawal/' + W1 + '/paid', { signature: tx(treasury.pub, wa.pub, SOL(0.5)) }); ok(r.s === 400, 'payout with the wrong amount is not accepted', r.j);
  r = await call('/adm/withdrawal/' + W1 + '/paid', { signature: tx(treasury.pub, wb.pub, SOL(0.6)) }); ok(r.s === 400, 'payout to the wrong wallet is not accepted');
  const pay = tx(treasury.pub, wa.pub, SOL(0.6));
  r = await call('/adm/withdrawal/' + W1 + '/paid', { signature: pay }); ok(r.s === 200, 'correct payout closes the request', r.j);
  r = await call('/adm/withdrawal/' + W1 + '/paid', { signature: pay }); ok(r.s === 404, 'a closed request cannot be paid again');
  const W2 = (await call('/adm/')).j.open[0].id;
  r = await call('/adm/withdrawal/' + W2 + '/paid', { signature: pay }); ok(r.s === 400, 'one payout cannot close two requests', r.j);
  r = await call('/adm/withdrawal/' + W2 + '/reject', { note: 'test' }); ok(r.s === 200, 'reject works');
  r = await call('/adm/withdrawal/' + W2 + '/reject', {}); ok(r.s === 404, 'cannot reject twice (no double refund)');
  r = await call('/api/money/me', null, A); ok(r.j.lamports === SOL(0.4), 'rejected request is refunded once', r.j.lamports);
  // match money: escrow, winner takes the pot after the cut, refunds
  const aid = (await call('/api/me', null, A)).j.id, bid = (await call('/api/me', null, B)).j.id;
  r = await call('/api/money/deposit', { signature: tx(wb.pub, treasury.pub, SOL(1)) }, B); ok(r.s === 200, 'second player deposits 1 SOL');
  ok(JSON.stringify(money.hold('m0', [aid, bid], SOL(0.5))) === JSON.stringify([aid]) && money.balOf(bid).toString() === SOL(1), 'if one player is short, nobody is charged');
  ok(money.hold('m1', [aid, bid], SOL(0.1)).length === 0 && money.balOf(aid).toString() === SOL(0.3) && money.balOf(bid).toString() === SOL(0.9), 'buy-in taken from both');
  let threw = false; try { money.hold('m1', [aid, bid], SOL(0.1)); } catch (_) { threw = true; } ok(threw && money.balOf(aid).toString() === SOL(0.3), 'the same match cannot charge twice');
  r = await call('/adm/'); ok(r.j.inMatches === '0.2', 'admin shows SOL held in matches', r.j.inMatches);
  let pay2 = money.settle('m1', bid, null);  ok(pay2 && pay2.pot === SOL(0.2) && pay2.win === SOL(0.185) && pay2.house === SOL(0.01) && pay2.creator === SOL(0.005), 'winner gets the pot minus 7.5%', pay2);
  ok(money.balOf(bid).toString() === SOL(1.085) && money.balOf(aid).toString() === SOL(0.3), 'winner credited, loser not');
  ok(money.settle('m1', bid, null) === null && money.refund('m1') === 0 && money.balOf(bid).toString() === SOL(1.085), 'a settled match cannot pay or refund again');
  money.hold('m2', [aid, bid], SOL(0.1)); ok(money.refund('m2') === 2 && money.balOf(aid).toString() === SOL(0.3) && money.balOf(bid).toString() === SOL(1.085), 'a cancelled match refunds everyone');
  money.hold('m3', [aid, bid], SOL(0.1)); threw = false; try { money.settle('m3', 'a_nobody', null); } catch (_) { threw = true; } ok(threw, 'only someone who bought in can win the pot');
  ok(money.recover() === 2 && money.balOf(aid).toString() === SOL(0.3), 'buy-ins left over from a crash are refunded at start-up');
  money.hold('m4', [aid, bid], SOL(0.1)); pay2 = money.settle('m4', aid, bid); ok(pay2 && money.balOf(bid).toString() === SOL(0.99) && money.balOf(aid).toString() === SOL(0.385), 'map creator gets the 2.5% share', [money.balOf(aid).toString(), money.balOf(bid).toString()]);
  // books: every lamport deposited is in a balance, the house account, a pending or paid withdrawal, or escrow
  r = await call('/adm/'); ok(r.j.deposited === '2' && r.j.paidOut === '0.6' && r.j.owedToPlayers === '1.375' && r.j.houseEarned === '0.025' && r.j.inMatches === '0', 'books add up: 2 deposited = 1.375 owed + 0.025 house + 0.6 paid out', r.j);
  // switch off
  flagOn = false; r = await call('/api/money/deposit', { signature: tx(wa.pub, treasury.pub, SOL(1)) }, A); ok(r.s === 403, 'switch off blocks deposits');
  r = await call('/api/money/withdraw', { lamports: SOL(0.1) }, A); ok(r.s === 403, 'switch off blocks withdrawals');
  r = await call('/api/money/config'); ok(r.j.on === false && r.j.treasury === '', 'config hides the treasury when off');
  srv.close(); console.log('\nPASSED ' + pass + ' FAILED ' + fail); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
