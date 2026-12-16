// Real-SOL money for SolFront: wallet linking, deposits, balances and withdrawal requests.
//
// Safety rules this file keeps:
//  - Balances are whole lamports (1 SOL = 1,000,000,000 lamports) in their own table. Never floats, never mixed
//    with play-money Credits or test SOL.
//  - The server holds NO private key. Deposits are checked against the chain; withdrawals are requests that the
//    owner pays from the treasury wallet and then marks paid with the transaction signature, which the server
//    also checks on chain before closing the request.
//  - A deposit only counts when it was sent FROM the wallet the account proved it owns (signed message), TO the
//    treasury, and its signature has never been credited before.
//  - Everything is off unless the admin switch "money" is on AND the server has SOLANA_RPC_URL and TREASURY_ADDRESS.
const express = require('express');
const crypto = require('crypto');

const LAMPORTS = 1_000_000_000n;
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58decode(s) {
  if (typeof s !== 'string' || !s.length || s.length > 120) return null;
  let n = 0n; for (const c of s) { const v = B58.indexOf(c); if (v < 0) return null; n = n * 58n + BigInt(v); }
  let hex = n.toString(16); if (hex.length % 2) hex = '0' + hex;
  let out = n === 0n ? Buffer.alloc(0) : Buffer.from(hex, 'hex');
  let z = 0; for (const c of s) { if (c === '1') z++; else break; }
  return Buffer.concat([Buffer.alloc(z), out]);
}
const isPubkey = s => { const b = b58decode(s); return !!b && b.length === 32; };
const isSig = s => { const b = b58decode(s); return !!b && b.length === 64; };
// ed25519 check with Node's own crypto: wrap the raw 32-byte key in the standard SPKI header
function verifyEd25519(pubkeyB58, message, sigBytes) {
  try {
    const raw = b58decode(pubkeyB58); if (!raw || raw.length !== 32 || !sigBytes || sigBytes.length !== 64) return false;
    const key = crypto.createPublicKey({ key: Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), raw]), format: 'der', type: 'spki' });
    return crypto.verify(null, Buffer.from(message, 'utf8'), key, sigBytes);
  } catch (_) { return false; }
}
const solText = lam => { const n = BigInt(lam), w = n / LAMPORTS, f = (n % LAMPORTS).toString().padStart(9, '0').replace(/0+$/, ''); return w + (f ? '.' + f : ''); };

function makeMoney({ store, accounts, flag, cfg = {}, rpcFetch = fetch, now = () => Date.now() }) {
  const db = store.db;
  const C = {
    rpc: cfg.rpc || '', treasury: cfg.treasury || '', cluster: cfg.cluster || 'devnet',
    minDeposit: BigInt(cfg.minDeposit || 50_000_000),          // 0.05 SOL
    minWithdraw: BigInt(cfg.minWithdraw || 10_000_000),        // 0.01 SOL
    maxBalance: BigInt(cfg.maxBalance || 5n * LAMPORTS),       // cap on what one account may hold while testing
    dayWithdraw: BigInt(cfg.dayWithdraw || 5n * LAMPORTS),     // per account, per 24 hours
    holdMs: cfg.holdMs === undefined ? 10 * 60 * 1000 : cfg.holdMs,   // new deposits cannot be withdrawn for this long
  };
  const ready = () => !!(C.rpc && isPubkey(C.treasury));
  db.exec(`
    CREATE TABLE IF NOT EXISTS money_wallets (account TEXT PRIMARY KEY, pubkey TEXT NOT NULL UNIQUE, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS money_nonces (account TEXT PRIMARY KEY, nonce TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS money_bal (account TEXT PRIMARY KEY, lamports TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS money_deposits (sig TEXT PRIMARY KEY, account TEXT NOT NULL, lamports TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS money_withdrawals (id TEXT PRIMARY KEY, account TEXT NOT NULL, lamports TEXT NOT NULL, dest TEXT NOT NULL,
      status TEXT NOT NULL, at INTEGER NOT NULL, done INTEGER, sig TEXT UNIQUE, note TEXT);
    CREATE TABLE IF NOT EXISTS money_escrow (match TEXT NOT NULL, account TEXT NOT NULL, lamports TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (match, account));
    CREATE TABLE IF NOT EXISTS money_log (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, at INTEGER NOT NULL, what TEXT NOT NULL, lamports TEXT NOT NULL, ref TEXT);
  `);
  const q = s => db.prepare(s);
  const Q = {
    wal: q('SELECT * FROM money_wallets WHERE account=?'), walByKey: q('SELECT * FROM money_wallets WHERE pubkey=?'),
    walSet: q('INSERT INTO money_wallets (account,pubkey,at) VALUES (?,?,?) ON CONFLICT(account) DO UPDATE SET pubkey=excluded.pubkey, at=excluded.at'),
    nonceSet: q('INSERT INTO money_nonces (account,nonce,at) VALUES (?,?,?) ON CONFLICT(account) DO UPDATE SET nonce=excluded.nonce, at=excluded.at'),
    nonceGet: q('SELECT * FROM money_nonces WHERE account=?'), nonceDel: q('DELETE FROM money_nonces WHERE account=?'),
    bal: q('SELECT lamports FROM money_bal WHERE account=?'),
    balSet: q('INSERT INTO money_bal (account,lamports) VALUES (?,?) ON CONFLICT(account) DO UPDATE SET lamports=excluded.lamports'),
    depGet: q('SELECT * FROM money_deposits WHERE sig=?'), depIns: q('INSERT INTO money_deposits (sig,account,lamports,at) VALUES (?,?,?,?)'),
    depMine: q('SELECT sig,lamports,at FROM money_deposits WHERE account=? ORDER BY at DESC LIMIT 20'),
    depRecent: q('SELECT lamports,at FROM money_deposits WHERE account=? AND at>?'),
    wdIns: q("INSERT INTO money_withdrawals (id,account,lamports,dest,status,at) VALUES (?,?,?,?, 'pending', ?)"),
    wdGet: q('SELECT * FROM money_withdrawals WHERE id=?'), wdBySig: q('SELECT id FROM money_withdrawals WHERE sig=?'),
    wdMine: q('SELECT id,lamports,dest,status,at,done,sig,note FROM money_withdrawals WHERE account=? ORDER BY at DESC LIMIT 20'),
    wdDay: q("SELECT lamports FROM money_withdrawals WHERE account=? AND at>? AND status!='rejected'"),
    wdOpen: q("SELECT * FROM money_withdrawals WHERE status='pending' ORDER BY at ASC LIMIT 200"),
    wdClose: q("UPDATE money_withdrawals SET status=?, done=?, sig=?, note=? WHERE id=? AND status='pending'"),
    log: q('INSERT INTO money_log (account,at,what,lamports,ref) VALUES (?,?,?,?,?)'),
    totals: q("SELECT (SELECT COUNT(*) FROM money_deposits) AS deps, (SELECT COUNT(*) FROM money_withdrawals WHERE status='pending') AS pending"),
    escIns: q("INSERT INTO money_escrow (match,account,lamports,state,at) VALUES (?,?,?,'held',?)"), escHeld: q("SELECT * FROM money_escrow WHERE match=? AND state='held'"),
    escAllHeld: q("SELECT * FROM money_escrow WHERE state='held'"), escSet: q("UPDATE money_escrow SET state=? WHERE match=? AND account=? AND state='held'"),
    allBal: q("SELECT lamports FROM money_bal WHERE account!='@house'"), allDep: q('SELECT lamports FROM money_deposits'), allPaid: q("SELECT lamports FROM money_withdrawals WHERE status='paid'"),
  };
  const balOf = id => BigInt((Q.bal.get(id) || { lamports: '0' }).lamports);
  // every balance change goes through here, inside one database transaction, and is written to the money log
  function move(id, delta, what, ref, extra) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const next = balOf(id) + delta; if (next < 0n) throw Object.assign(new Error('short'), { short: true });
      Q.balSet.run(id, next.toString()); Q.log.run(id, now(), what, delta.toString(), ref || null); if (extra) extra();
      db.exec('COMMIT'); return next;
    } catch (e) { try { db.exec('ROLLBACK'); } catch (_) {} throw e; }
  }
  async function rpc(method, params) {
    const r = await rpcFetch(C.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
    if (!r.ok) throw new Error('rpc ' + r.status); const j = await r.json(); if (j.error) throw new Error('rpc ' + (j.error.message || 'error')); return j.result;
  }
  // The single plain SOL transfer in a confirmed transaction, or a reason it does not qualify.
  async function readTransfer(sig) {
    const tx = await rpc('getTransaction', [sig, { encoding: 'jsonParsed', commitment: 'finalized', maxSupportedTransactionVersion: 0 }]);
    if (!tx) return { r: 'That transaction is not final on the network yet. Try again in a minute.' };
    if (!tx.meta || tx.meta.err) return { r: 'That transaction failed on the network.' };
    const ins = ((tx.transaction && tx.transaction.message && tx.transaction.message.instructions) || []).filter(i => i && i.program === 'system' && i.parsed && i.parsed.type === 'transfer');
    if (ins.length !== 1) return { r: 'That is not a simple SOL transfer.' };
    if ((tx.meta.innerInstructions || []).some(g => (g.instructions || []).length)) return { r: 'That is not a simple SOL transfer.' };
    const p = ins[0].parsed.info || {}; let lam; try { lam = BigInt(p.lamports); } catch (_) { return { r: 'That is not a simple SOL transfer.' }; }
    return { r: '', from: String(p.source || ''), to: String(p.destination || ''), lamports: lam, slot: tx.slot };
  }

  const router = express.Router();
  router.use(express.json({ limit: '8kb' }));
  const auth = (req, res, next) => {
    const h = String(req.headers.authorization || ''); const acct = accounts.accountFromToken(h.startsWith('Bearer ') ? h.slice(7) : '');
    if (!acct) return res.status(401).json({ error: 'Sign in again.' }); req.acct = acct; next();
  };
  const on = (req, res, next) => {
    if (!flag('money')) return res.status(403).json({ r: 'Real-SOL play is switched off right now.' });
    if (!ready()) return res.status(501).json({ r: 'Real-SOL play is not set up on this server yet.' });
    next();
  };
  const wrap = fn => (req, res) => Promise.resolve(fn(req, res)).catch(e => { console.error('money', e && e.message); if (!res.headersSent) res.status(502).json({ r: 'The Solana network could not be reached. Nothing changed. Try again.' }); });
  const linkText = (acctId, nonce) => 'SolFront: link this wallet to account ' + acctId + '\nNonce: ' + nonce;
  const view = id => { const w = Q.wal.get(id); return { lamports: balOf(id).toString(), sol: solText(balOf(id)), wallet: w ? w.pubkey : null }; };

  // public: what the pages need to show (no secrets here; the treasury address is public on chain anyway)
  router.get('/config', (req, res) => res.json({ on: flag('money') && ready(), cluster: C.cluster, treasury: flag('money') && ready() ? C.treasury : '', minDeposit: C.minDeposit.toString(), minWithdraw: C.minWithdraw.toString(), holdMinutes: Math.round(C.holdMs / 60000), dayWithdraw: C.dayWithdraw.toString(), maxBalance: C.maxBalance.toString() }));
  router.get('/me', auth, (req, res) => res.json({ ...view(req.acct.id), deposits: Q.depMine.all(req.acct.id), withdrawals: Q.wdMine.all(req.acct.id) }));

  // what the browser needs from the chain to build a transfer; asked through the server so the RPC key stays private
  router.get('/chain', auth, on, wrap(async (req, res) => {
    const w = Q.wal.get(req.acct.id), bh = await rpc('getLatestBlockhash', [{ commitment: 'finalized' }]);
    let walletLamports = null; if (w) { const b = await rpc('getBalance', [w.pubkey, { commitment: 'confirmed' }]); walletLamports = String(b && b.value !== undefined ? b.value : b); }
    res.json({ r: '', blockhash: bh.value.blockhash, lastValidBlockHeight: bh.value.lastValidBlockHeight, walletLamports });
  }));

  // prove you own a wallet: ask for a message, sign it in the wallet, send the signature back
  router.post('/link/start', auth, on, (req, res) => {
    const nonce = crypto.randomBytes(16).toString('hex'); Q.nonceSet.run(req.acct.id, nonce, now());
    res.json({ r: '', message: linkText(req.acct.id, nonce) });
  });
  router.post('/link', auth, on, (req, res) => {
    const pk = String((req.body && req.body.pubkey) || ''), sigB64 = String((req.body && req.body.signature) || '');
    if (!isPubkey(pk)) return res.status(400).json({ r: 'That is not a Solana address.' });
    if (pk === C.treasury) return res.status(400).json({ r: 'That wallet cannot be linked.' });
    const n = Q.nonceGet.get(req.acct.id); if (!n || now() - n.at > 10 * 60 * 1000) return res.status(400).json({ r: 'That link request expired. Start again.' });
    let sig; try { sig = Buffer.from(sigB64, 'base64'); } catch (_) { sig = null; }
    if (!verifyEd25519(pk, linkText(req.acct.id, n.nonce), sig)) return res.status(400).json({ r: 'The wallet signature did not match.' });
    const other = Q.walByKey.get(pk); if (other && other.account !== req.acct.id) return res.status(400).json({ r: 'That wallet is already linked to another account.' });
    Q.nonceDel.run(req.acct.id); Q.walSet.run(req.acct.id, pk, now());
    res.json({ r: '', ...view(req.acct.id) });
  });

  // deposit: the player sends SOL from their linked wallet to the treasury, then gives us the signature
  router.post('/deposit', auth, on, wrap(async (req, res) => {
    const sig = String((req.body && req.body.signature) || ''); if (!isSig(sig)) return res.status(400).json({ r: 'That is not a transaction signature.' });
    const w = Q.wal.get(req.acct.id); if (!w) return res.status(400).json({ r: 'Link your wallet first.' });
    if (Q.depGet.get(sig)) return res.status(400).json({ r: 'That deposit was already counted.' });
    const t = await readTransfer(sig); if (t.r) return res.status(400).json({ r: t.r });
    if (t.to !== C.treasury) return res.status(400).json({ r: 'That transfer did not go to the SolFront treasury.' });
    if (t.from !== w.pubkey) return res.status(400).json({ r: 'That transfer was not sent from your linked wallet.' });
    if (t.lamports < C.minDeposit) return res.status(400).json({ r: 'Deposits under ' + solText(C.minDeposit) + ' SOL are not credited.' });
    if (balOf(req.acct.id) + t.lamports > C.maxBalance) return res.status(400).json({ r: 'That would take you over the ' + solText(C.maxBalance) + ' SOL balance limit. Contact support for a refund of this deposit.' });
    try { move(req.acct.id, t.lamports, 'deposit', sig, () => Q.depIns.run(sig, req.acct.id, t.lamports.toString(), now())); }
    catch (e) { if (/UNIQUE|constraint/i.test(String(e && e.message))) return res.status(400).json({ r: 'That deposit was already counted.' }); throw e; }
    res.json({ r: '', credited: t.lamports.toString(), ...view(req.acct.id) });
  }));

  // withdrawal request: the balance is taken at once and held; the owner pays it from the treasury and marks it paid
  router.post('/withdraw', auth, on, (req, res) => {
    let lam; try { lam = BigInt(String((req.body && req.body.lamports) || '')); } catch (_) { return res.status(400).json({ r: 'Enter an amount.' }); }
    const w = Q.wal.get(req.acct.id); if (!w) return res.status(400).json({ r: 'Link your wallet first.' });
    if (lam < C.minWithdraw) return res.status(400).json({ r: 'The minimum withdrawal is ' + solText(C.minWithdraw) + ' SOL.' });
    const t = now(), held = Q.depRecent.all(req.acct.id, t - C.holdMs).reduce((a, d) => a + BigInt(d.lamports), 0n);
    if (lam > balOf(req.acct.id) - held) return res.status(400).json({ r: held > 0n ? 'Part of your balance is a new deposit and is held for ' + Math.round(C.holdMs / 60000) + ' minutes.' : 'You do not have that much.' });
    const day = Q.wdDay.all(req.acct.id, t - 864e5).reduce((a, d) => a + BigInt(d.lamports), 0n);
    if (day + lam > C.dayWithdraw) return res.status(400).json({ r: 'That is over the daily withdrawal limit of ' + solText(C.dayWithdraw) + ' SOL.' });
    const id = 'w_' + crypto.randomBytes(9).toString('base64url');
    try { move(req.acct.id, -lam, 'withdraw', id, () => Q.wdIns.run(id, req.acct.id, lam.toString(), w.pubkey, t)); }
    catch (e) { if (e && e.short) return res.status(400).json({ r: 'You do not have that much.' }); throw e; }
    res.json({ r: '', id, ...view(req.acct.id) });   // always paid to the linked wallet, never to a typed address
  });

  // ---- match money: called by the match server, never by a browser ----
  // Stakes sit in escrow rows while a match runs. Every path out of a match ends in exactly one of: pay the winner, or refund everyone.
  const HOUSE = '@house', HOUSE_BP = 500n, CREATOR_BP = 250n;       // 5% house, 2.5% map creator (basis points of the pot)
  const tx = fn => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { try { db.exec('ROLLBACK'); } catch (_) {} throw e; } };
  const add = (id, delta, what, ref) => { const next = balOf(id) + delta; if (next < 0n) throw Object.assign(new Error('short'), { short: true }); Q.balSet.run(id, next.toString()); Q.log.run(id, now(), what, delta.toString(), ref || null); };
  // take the buy-in from every player at once, or from nobody: returns the accounts that could not pay ([] = all paid)
  function hold(matchId, acctIds, lam) {
    lam = BigInt(lam); const ids = [...new Set(acctIds)]; if (ids.length !== acctIds.length || lam <= 0n) throw new Error('bad stake list');
    return tx(() => { const short = ids.filter(id => balOf(id) < lam); if (short.length) return short; for (const id of ids) { add(id, -lam, 'buyin', matchId); Q.escIns.run(matchId, id, lam.toString(), now()); } return []; });
  }
  // winner takes the pot after the cut; safe to call twice (the second call finds nothing held)
  function settle(matchId, winnerAcct, creatorAcct) {
    return tx(() => { const rows = Q.escHeld.all(matchId); if (!rows.length) return null; if (!rows.some(r => r.account === winnerAcct)) throw new Error('winner did not buy in');
      const pot = rows.reduce((a, r) => a + BigInt(r.lamports), 0n), creator = pot * CREATOR_BP / 10000n, house = pot * HOUSE_BP / 10000n, win = pot - house - creator;
      for (const r of rows) Q.escSet.run('paid', matchId, r.account);
      add(winnerAcct, win, 'payout', matchId); add(HOUSE, house, 'house-cut', matchId);
      add(creatorAcct && creatorAcct !== winnerAcct && S_acct(creatorAcct) ? creatorAcct : HOUSE, creator, 'creator-cut', matchId);
      return { pot: pot.toString(), win: win.toString(), house: house.toString(), creator: creator.toString(), players: rows.length }; });
  }
  const S_acct = id => { try { return !!store.S.acctById.get(id); } catch (_) { return false; } };
  function refund(matchId) { return tx(() => { const rows = Q.escHeld.all(matchId); for (const r of rows) { Q.escSet.run('refunded', matchId, r.account); add(r.account, BigInt(r.lamports), 'buyin-refund', matchId); } return rows.length; }); }
  // a match cannot survive a server restart, so anything still held when the server starts goes back to its owner
  function recover() { const ms = [...new Set(Q.escAllHeld.all().map(r => r.match))]; let n = 0; for (const m of ms) n += refund(m); return n; }

  // ---- admin (mounted behind the admin key) ----
  const admin = express.Router(); admin.use(express.json({ limit: '8kb' }));
  const sum = rows => rows.reduce((a, r) => a + BigInt(r.lamports), 0n);
  admin.get('/', (req, res) => { const held = sum(Q.allBal.all()), pend = sum(Q.wdOpen.all()); res.json({ on: flag('money'), ready: ready(), cluster: C.cluster, treasury: C.treasury, inMatches: solText(sum(Q.escAllHeld.all())), houseEarned: solText(balOf(HOUSE)), owedToPlayers: solText(held), pendingWithdrawals: solText(pend), deposited: solText(sum(Q.allDep.all())), paidOut: solText(sum(Q.allPaid.all())), open: Q.wdOpen.all().map(w => ({ ...w, sol: solText(w.lamports) })) }); });
  admin.post('/withdrawal/:id/paid', wrap(async (req, res) => {
    const w = Q.wdGet.get(String(req.params.id)); if (!w || w.status !== 'pending') return res.status(404).json({ error: 'No open withdrawal with that id.' });
    const sig = String((req.body && req.body.signature) || ''); if (!isSig(sig)) return res.status(400).json({ error: 'Paste the payout transaction signature.' });
    if (Q.wdBySig.get(sig)) return res.status(400).json({ error: 'That signature already paid another withdrawal.' });
    const t = await readTransfer(sig); if (t.r) return res.status(400).json({ error: t.r });
    if (t.from !== C.treasury || t.to !== w.dest || t.lamports !== BigInt(w.lamports)) return res.status(400).json({ error: 'That transaction is not ' + solText(w.lamports) + ' SOL from the treasury to ' + w.dest + '.' });
    if (!Q.wdClose.run('paid', now(), sig, null, w.id).changes) return res.status(409).json({ error: 'That withdrawal was just closed.' });
    res.json({ ok: true });
  }));
  admin.post('/withdrawal/:id/reject', (req, res) => {
    const w = Q.wdGet.get(String(req.params.id)); if (!w || w.status !== 'pending') return res.status(404).json({ error: 'No open withdrawal with that id.' });
    const note = String((req.body && req.body.note) || '').slice(0, 200);
    db.exec('BEGIN IMMEDIATE');
    try { if (!Q.wdClose.run('rejected', now(), null, note || null, w.id).changes) throw new Error('closed'); Q.balSet.run(w.account, (balOf(w.account) + BigInt(w.lamports)).toString()); Q.log.run(w.account, now(), 'withdraw-refund', w.lamports, w.id); db.exec('COMMIT'); }
    catch (e) { try { db.exec('ROLLBACK'); } catch (_) {} return res.status(409).json({ error: 'That withdrawal was just closed.' }); }
    res.json({ ok: true });
  });

  return { router, admin, ready, balOf, hold, settle, refund, recover, solText, _b58decode: b58decode, _verify: verifyEd25519 };
}

module.exports = { makeMoney, b58decode, verifyEd25519, solText };
