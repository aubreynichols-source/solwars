// Player accounts and everything they own. The server is the only thing that changes Credits, test SOL,
// owned cosmetics and hideout levels; pages keep a read-only copy for drawing.
const express = require('express');
const crypto = require('crypto');
const { catalog } = require('./catalog');
const { isOffensive } = require('./names');

const KEYS = ['mf_cr', 'mf_bal', 'mf_owned', 'mf_xp', 'mf_equip', 'mf_color', 'mf_farm', 'mf_purchases'];
const SESSION_DAYS = 180;
const SOLO_PER_DAY = 20, SOLO_GAP_MS = 90 * 1000, SOLO_MIN_SECONDS = 60;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const newId = p => p + crypto.randomBytes(9).toString('base64url');
const cleanName = s => String(s || '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 16);

function makeApi({ store, allowTestSol, privy, now = () => Date.now() }) {
  const { S } = store;
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  // ---- helpers ----
  const view = st => { const o = {}; for (const k of KEYS) if (k in st) o[k] = st[k]; return o; };
  function createAccount(kind, ext, edition, name) {
    const id = newId('a_'), t = now();
    const st = { mf_cr: '0', mf_bal: '0', mf_owned: '{}', mf_xp: '0', mf_equip: '{}', mf_color: '#00a2ff', mf_purchases: '[]' };
    catalog(edition).run(st, api => api.farmLoad());           // a fresh hideout, level 1 everywhere
    S.acctInsert.run(id, kind, ext, edition, name || 'Player' + (1000 + crypto.randomInt(9000)), JSON.stringify(st), t);
    return S.acctById.get(id);
  }
  function newSession(acct) { const tok = crypto.randomBytes(32).toString('hex'), t = now(); S.sessInsert.run(sha(tok), acct.id, t, t); return tok; }
  function accountFromToken(tok) {
    if (!tok || typeof tok !== 'string' || tok.length > 100) return null;
    const s = S.sessGet.get(sha(tok)); if (!s) return null;
    const t = now(); if (t - s.seen > SESSION_DAYS * 864e5) return null;
    if (t - s.seen > 3600e3) S.sessSeen.run(t, s.hash);
    return S.acctById.get(s.account) || null;
  }
  // Run one rule from the shared rules file against the account, save it, and record what changed.
  function change(acct, what, fn, detail) {
    const st = JSON.parse(acct.state), cat = catalog(acct.edition);
    const before = cat.run({ ...st }, a => [a.crGet(), a.balGet(), a.xpGet()]);
    const out = cat.run(st, fn);
    const after = cat.run({ ...st }, a => [a.crGet(), a.balGet(), a.xpGet()]);
    if (JSON.stringify(st) !== acct.state) {
      const r = S.acctSave.run(JSON.stringify(st), acct.id, acct.ver);
      if (!r.changes) throw Object.assign(new Error('busy'), { status: 409 });
      S.ledger.run(acct.id, now(), what, after[0] - before[0], Math.round((after[1] - before[1]) * 1000) / 1000, after[2] - before[2], detail ? String(detail).slice(0, 200) : null);
      acct.state = JSON.stringify(st); acct.ver++;
    }
    return out;
  }
  const me = acct => ({ id: acct.id, name: acct.name, kind: acct.kind, edition: acct.edition, state: view(JSON.parse(acct.state)) });
  const auth = (req, res, next) => {
    const h = String(req.headers.authorization || ''); const acct = accountFromToken(h.startsWith('Bearer ') ? h.slice(7) : '');
    if (!acct) return res.status(401).json({ error: 'Sign in again.' });
    req.acct = acct; next();
  };
  const ok = (res, acct, extra) => res.json({ r: '', ...(extra || {}), state: view(JSON.parse(acct.state)) });
  const no = (res, acct, r) => res.status(400).json({ r, state: view(JSON.parse(acct.state)) });

  // ---- sign-in ----
  router.post('/auth/guest', (req, res) => {
    const acct = createAccount('guest', null, req.body && req.body.edition === 'steam' ? 'steam' : 'web');
    res.json({ token: newSession(acct), ...me(acct) });
  });
  router.post('/auth/privy', async (req, res) => {
    if (!privy) return res.status(501).json({ error: 'Privy sign-in is not set up on this server.' });
    let sub;
    try { sub = await privy.verify(String((req.body && req.body.accessToken) || '')); } catch (e) { return res.status(401).json({ error: 'That sign-in could not be verified.' }); }
    const ext = 'privy:' + sub;
    let acct = S.acctByExt.get(ext);
    if (!acct) {
      // first Privy sign-in on a browser that already played as a guest: keep that progress
      const h = String(req.headers.authorization || ''); const guest = accountFromToken(h.startsWith('Bearer ') ? h.slice(7) : '');
      if (guest && guest.kind === 'guest' && S.acctLink.run('privy', ext, guest.id).changes) acct = S.acctById.get(guest.id);
      else acct = createAccount('privy', ext, 'web');
    }
    res.json({ token: newSession(acct), ...me(acct) });
  });

  // ---- you ----
  router.get('/me', auth, (req, res) => res.json(me(req.acct)));
  router.post('/me/name', auth, (req, res) => { const n = cleanName(req.body && req.body.name); if (!n) return res.status(400).json({ error: 'Pick a name with letters or numbers.' }); if (isOffensive(n)) return res.status(400).json({ error: 'Pick a different name. Names are shown to every player.' }); S.acctName.run(n, req.acct.id); res.json({ name: n }); });

  // ---- hideout ----
  router.post('/hideout/collect', auth, (req, res) => { const n = change(req.acct, 'collect', a => a.farmCollect()); ok(res, req.acct, { n }); });
  router.post('/hideout/upgrade', auth, (req, res) => {
    const room = String((req.body && req.body.room) || '');
    const r = change(req.acct, 'upgrade', a => (Object.prototype.hasOwnProperty.call(a.FARM, room) ? a.farmUpgrade(room) : 'Unknown room.'), room);
    r ? no(res, req.acct, r) : ok(res, req.acct);
  });
  router.post('/hideout/boost', auth, (req, res) => { const r = change(req.acct, 'boost', a => a.farmBoost()); r ? no(res, req.acct, r) : ok(res, req.acct); });

  // ---- shop ----
  router.post('/shop/buy', auth, (req, res) => {
    const b = req.body || {}, kind = String(b.kind || ''), cat = b.cat == null ? null : String(b.cat), id = b.id == null ? null : String(b.id), cur = b.cur === 'cr' ? 'cr' : undefined;
    if (!['item', 'bundle', 'pass'].includes(kind)) return no(res, req.acct, 'Unknown purchase.');
    const r = change(req.acct, 'buy', a => {
      if (kind === 'item' && !(cat && Object.prototype.hasOwnProperty.call(a.SKINS, cat) && a.itemOf(cat, id))) return 'Unknown item.';
      const err = a.buy(kind, cat, id, cur); if (err) return err;
      // whatever was just bought is worn straight away, as on the page
      if (kind === 'item') { if (cat === 'color') a.lsSet('mf_color', id); else { const e = a.skinLoad(); e[cat] = id; a.skinSave(e); } }
      return '';
    }, kind + ':' + cat + ':' + id + ':' + (cur || 'sol'));
    r ? no(res, req.acct, r) : ok(res, req.acct);
  });
  router.post('/shop/topup', auth, (req, res) => {
    if (!allowTestSol || req.acct.edition === 'steam') return no(res, req.acct, 'Test SOL is switched off on this server.');
    const r = change(req.acct, 'topup', a => { if (a.balGet() >= 10) return 'That is plenty of test SOL.'; a.balSet(a.balGet() + 1); return ''; });
    r ? no(res, req.acct, r) : ok(res, req.acct);
  });
  router.post('/loadout', auth, (req, res) => {
    const b = req.body || {};
    change(req.acct, 'loadout', a => {
      if (b.equip && typeof b.equip === 'object') { const e = {}; for (const [c] of a.SKIN_CATS) e[c] = typeof b.equip[c] === 'string' ? b.equip[c].slice(0, 20) : 'classic'; a.skinSave(e); a.skinSave(a.skinLoad()); }  // unowned items fall back to classic
      if (typeof b.color === 'string' && /^#[0-9a-f]{6}$/i.test(b.color)) { a.lsSet('mf_color', b.color); a.lsSet('mf_color', a.colorLoad()); }
    });
    ok(res, req.acct);
  });

  // ---- rewards ----
  // Single-player runs in the browser, so the server can't see the match: it trusts the claim but caps how often it pays.
  router.post('/match/solo', auth, (req, res) => {
    const b = req.body || {}, t = now();
    const seconds = Math.max(0, Math.min(7200, +b.seconds || 0)), share = Math.max(0, Math.min(100, +b.share || 0)), won = !!b.won, top3 = !!b.top3;
    if (seconds < SOLO_MIN_SECONDS) return no(res, req.acct, 'Matches shorter than a minute don’t earn rewards.');
    const day = S.ledgerSince.get(req.acct.id, 'solo', t - 864e5);
    if (day.n >= SOLO_PER_DAY) return no(res, req.acct, 'That’s today’s ' + SOLO_PER_DAY + ' rewarded solo matches. Multiplayer still pays.');
    if (day.last && t - day.last < SOLO_GAP_MS) return no(res, req.acct, 'Rewards for solo matches are at most one every 90 seconds.');
    const xp = Math.round(100 + Math.min(400, share * 4) + (won ? 300 : 0) + (top3 ? 100 : 0));
    let cr = 0;
    change(req.acct, 'solo', a => { cr = a.matchCredits(xp); a.lsSet('mf_xp', String(a.xpGet() + xp)); a.crSet(a.crGet() + cr); }, JSON.stringify({ seconds, share, won, top3 }));
    ok(res, req.acct, { xp, cr });
  });
  // Multiplayer: the server ran the match, so it knows the result. Called by server.js, once per player per match.
  function awardMatch(matchId, acctId, { share, won, rank }) {
    if (!S.award.run(matchId, acctId).changes) return null;
    const acct = S.acctById.get(acctId); if (!acct) return null;
    const xp = Math.round(100 + Math.min(400, share * 100 * 4) + (won ? 300 : 0) + (rank <= 3 ? 100 : 0));
    let cr = 0;
    change(acct, 'match', a => { cr = a.matchCredits(xp); a.lsSet('mf_xp', String(a.xpGet() + xp)); a.crSet(a.crGet() + cr); }, matchId);
    return { xp, cr, state: view(JSON.parse(acct.state)) };
  }
  // What a player wears in multiplayer comes from their account, so nobody can show off a skin they don't own.
  function loadoutFor(tok) {
    const acct = accountFromToken(tok); if (!acct) return null;
    return { id: acct.id, name: acct.name, ...catalog(acct.edition).run(JSON.parse(acct.state), a => ({ skin: a.skinLoad(), color: a.colorLoad() })) };
  }

  // ---- maps ----
  router.post('/maps', auth, (req, res) => {
    const b = req.body || {}; let d;
    try { d = JSON.parse(String(b.data || '')); } catch (_) { return res.status(400).json({ error: 'That isn’t a map file.' }); }
    if (!d || d.format !== 'moneyfront-map-1' || d.w !== 240 || d.h !== 150 || typeof d.data !== 'string' || d.data.length > 60000) return res.status(400).json({ error: 'That isn’t a map file.' });
    const name = String(d.name || '').replace(/[<>&"]/g, '').trim().slice(0, 28); if (!name) return res.status(400).json({ error: 'Name the map first.' });
    const id = typeof b.id === 'string' && /^mp_[A-Za-z0-9_-]{6,20}$/.test(b.id) ? b.id : newId('mp_');
    const old = S.mapGet.get(id); if (old && old.account !== req.acct.id) return res.status(403).json({ error: 'Not your map.' });
    if (!old && S.mapCount.get(req.acct.id).n >= 30) return res.status(400).json({ error: 'You have 30 maps in review already.' });
    const t = now(); S.mapPut.run(id, req.acct.id, name, 'review', JSON.stringify(d), id, t, t);
    res.json({ id, status: 'review' });
  });
  router.get('/maps/mine', auth, (req, res) => res.json(S.mapsMine.all(req.acct.id)));

  router.use((err, req, res, next) => { console.error('api', err); res.status(err.status || 500).json({ error: err.status === 409 ? 'Try that again.' : 'Server error.' }); });
  return { router, awardMatch, loadoutFor, accountFromToken };
}

// Privy access tokens are ES256 JWTs signed for your app. The verification key is public (Privy dashboard → your app → Settings).
function makePrivy(appId, verificationKeyPem) {
  if (!appId || !verificationKeyPem) return null;
  let key = null;
  return {
    async verify(token) {
      const jose = await import('jose');
      if (!key) key = await jose.importSPKI(verificationKeyPem.replace(/\\n/g, '\n'), 'ES256');
      const { payload } = await jose.jwtVerify(token, key, { issuer: 'privy.io', audience: appId });
      if (!payload.sub) throw new Error('no subject');
      return String(payload.sub);
    },
  };
}
module.exports = { makeApi, makePrivy };
