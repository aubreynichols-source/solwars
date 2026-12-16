// Admin back end: feature switches, bans, bot watch, live match view and match review.
// Everything here is reached under /api/admin and needs the admin key (ADMIN_KEY). With no key set, the admin API
// answers only on a development machine, to requests that come from that same machine.
const express = require('express');
const crypto = require('crypto');

// ---------- Feature switches ----------
// d = default. Turning a switch off takes effect at once, with no restart; the server enforces every one of them.
const FLAGS = {
  maintenance:  { d: false, group: 'Site',    label: 'Maintenance mode',        help: 'No new lobbies or matches, and a notice on every page. Running matches finish.' },
  signups:      { d: true,  group: 'Site',    label: 'New accounts',            help: 'Lets new visitors get an account. Off: existing players only.' },
  multiplayer:  { d: true,  group: 'Matches', label: 'Public matches',          help: 'The open lobby that Quick Match joins.' },
  privateRooms: { d: true,  group: 'Matches', label: 'Private rooms',           help: 'Rooms made from an invite link or room code.' },
  upgrades:     { d: true,  group: 'Matches', label: 'In-match upgrades',       help: 'Conscription, Barracks, Fortify, Taxation and Rapid reload.' },
  skills:       { d: true,  group: 'Matches', label: 'Skill tree',              help: 'War, Economy and Defence skills bought with points earned in the match.' },
  botGuard:     { d: true,  group: 'Matches', label: 'Bot guard auto-kick',     help: 'Removes a seat whose commands are clearly automated. Off: seats are only flagged.' },
  matchRewards: { d: true,  group: 'Rewards', label: 'Multiplayer rewards',     help: 'XP, Credits, fuel and graphics cards after a multiplayer match.' },
  soloRewards:  { d: true,  group: 'Rewards', label: 'Solo rewards',            help: 'XP, Credits, fuel and graphics cards after a solo match.' },
  hideout:      { d: true,  group: 'Hideout', label: 'Hideout earning',         help: 'Collecting from the vault, upgrading rooms and boosts.' },
  recon:        { d: true,  group: 'Hideout', label: 'Recon runs',              help: 'Sending the recon team out and collecting what they bring back.' },
  shop:         { d: true,  group: 'Armory',  label: 'Armory purchases',        help: 'Buying cosmetics, bundles and the season pass.' },
  testSol:      { d: true,  group: 'Armory',  label: 'Test SOL top-up',         help: 'The "Add 1 test SOL" button. Only works while the server allows test SOL at all.' },
  money:        { d: false, group: 'Money',   label: 'Real-SOL deposits and withdrawals', help: 'Off by default. Also needs SOLANA_RPC_URL and TREASURY_ADDRESS on the server. Turning it off blocks new deposits and withdrawal requests at once.' },
  premium:      { d: false, group: 'Money',   label: 'Premium membership page',  help: 'Shows the Premium tab and the banner on Profile. Leave off until the price and perks are final.' },
  mapSubmit:    { d: true,  group: 'Maps',    label: 'Map submissions',         help: 'Sending a map from the map maker for review.' },
};
// which API paths each switch guards (checked in order; first match wins)
const PATH_FLAGS = [
  [/^\/hideout\/recon/, 'recon', 'Recon runs are switched off right now.'],
  [/^\/hideout\//, 'hideout', 'The Hideout is switched off right now.'],
  [/^\/shop\/topup/, 'testSol', 'Test SOL is switched off right now.'],
  [/^\/shop\//, 'shop', 'The Armory is closed right now.'],
  [/^\/match\/solo/, 'soloRewards', 'Solo rewards are switched off right now.'],
  [/^\/auth\/guest/, 'signups', 'New accounts are closed right now. Try again later.'],
  [/^\/maps$/, 'mapSubmit', 'Map submissions are closed right now.'],
];

const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

function makeAdmin(ctx) {
  // ctx: { store, accounts, rooms, perf, funnel, recentErrors, destroyRoom, broadcast, realIp, trustProxy, tickMs, dev }
  const { store, accounts, rooms } = ctx;
  const db = store.db;
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS bans (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, value TEXT NOT NULL, reason TEXT, at INTEGER NOT NULL, until INTEGER);
    CREATE UNIQUE INDEX IF NOT EXISTS bans_kv ON bans(kind, value);
    CREATE TABLE IF NOT EXISTS admin_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who TEXT, action TEXT NOT NULL, detail TEXT);
  `);
  const Q = {
    setGet: db.prepare('SELECT key, value FROM settings'),
    setPut: db.prepare('INSERT INTO settings (key, value, at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, at = excluded.at'),
    bansAll: db.prepare('SELECT * FROM bans ORDER BY at DESC'),
    banPut: db.prepare('INSERT INTO bans (kind, value, reason, at, until) VALUES (?, ?, ?, ?, ?) ON CONFLICT(kind, value) DO UPDATE SET reason = excluded.reason, at = excluded.at, until = excluded.until'),
    banDel: db.prepare('DELETE FROM bans WHERE id = ?'),
    logPut: db.prepare('INSERT INTO admin_log (at, who, action, detail) VALUES (?, ?, ?, ?)'),
    logRecent: db.prepare('SELECT * FROM admin_log ORDER BY id DESC LIMIT 100'),
    acctCount: db.prepare('SELECT COUNT(*) AS n FROM accounts'),
    acctNew: db.prepare('SELECT COUNT(*) AS n FROM accounts WHERE created >= ?'),
    acctRecent: db.prepare('SELECT id, kind, edition, name, state, created FROM accounts ORDER BY created DESC LIMIT 50'),
    acctFind: db.prepare("SELECT id, kind, edition, name, state, created FROM accounts WHERE name LIKE ? ESCAPE '\\' OR id = ? ORDER BY created DESC LIMIT 50"),
    acctOne: db.prepare('SELECT id, kind, edition, name, state, created FROM accounts WHERE id = ?'),
    ledgerOf: db.prepare('SELECT at, what, d_cr, d_sol, d_xp, detail FROM ledger WHERE account = ? ORDER BY id DESC LIMIT 60'),
    lastSeen: db.prepare('SELECT MAX(seen) AS seen FROM sessions WHERE account = ?'),
    matchRecent: db.prepare('SELECT id, code, ended, rec FROM matches ORDER BY ended DESC LIMIT 40'),
    matchCount: db.prepare('SELECT COUNT(*) AS n FROM matches'),
    mapsAll: db.prepare("SELECT m.id, m.account, m.name, m.status, m.note, m.data, m.updated, a.name AS maker FROM maps m LEFT JOIN accounts a ON a.id = m.account WHERE m.status != 'private' ORDER BY CASE m.status WHEN 'review' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, m.updated DESC LIMIT 60"),
    mapSet: db.prepare('UPDATE maps SET status = ?, note = ?, updated = ? WHERE id = ?'),
    mapOne: db.prepare('SELECT id, name, status FROM maps WHERE id = ?'),
    mapReview: db.prepare("SELECT COUNT(*) AS n FROM maps WHERE status = 'review'"),
  };

  // ---- switches ----
  const flags = {}; for (const k in FLAGS) flags[k] = FLAGS[k].d;
  for (const r of Q.setGet.all()) if (r.key.startsWith('flag:') && FLAGS[r.key.slice(5)]) flags[r.key.slice(5)] = r.value === '1';
  let notice = ''; { const r = Q.setGet.all().find(x => x.key === 'notice'); if (r) notice = r.value; }
  const flag = k => flags[k] !== false;
  const log = (who, action, detail) => { try { Q.logPut.run(Date.now(), clean(who, 60), clean(action, 40), clean(detail, 300)); } catch (_) {} };

  // ---- bans ----
  let bans = new Map();   // 'kind:value' -> { id, until }
  const loadBans = () => { bans = new Map(Q.bansAll.all().map(b => [b.kind + ':' + b.value, b])); };
  loadBans();
  function banned(kind, value) {
    if (!value) return null;
    const b = bans.get(kind + ':' + (kind === 'ip' ? String(value).toLowerCase() : String(value))); if (!b) return null;
    if (b.until && b.until < Date.now()) return null;
    return b;
  }
  const banText = b => 'You are banned from SolFront' + (b.until ? ' until ' + new Date(b.until).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '') + (b.reason ? '. Reason: ' + b.reason : '.');
  // refusal text for a join, or '' when the seat is allowed
  function joinRefusal({ ip, acct, isPrivate }) {
    const b = banned('ip', ip) || banned('acct', acct); if (b) return banText(b);
    if (flag('maintenance')) return notice || 'SolFront is down for maintenance. Try again soon.';
    if (isPrivate ? !flag('privateRooms') : !flag('multiplayer')) return (isPrivate ? 'Private rooms' : 'Public matches') + ' are switched off right now.';
    return '';
  }

  // ---- bot watch ----
  // Every command a seat sends is timed. Three signals: a steady rate no hand keeps up, gaps too even to be a hand,
  // and commands closer together than a click can be. The score is for the admin; auto-kick needs two strong signals.
  function track(p, limited) {
    const t = Date.now(), m = p.bm || (p.bm = { n: 0, first: t, last: 0, iv: [], fast: 0, limited: 0 });
    if (limited) m.limited++;
    if (m.last) { const d = t - m.last; m.iv.push(d); if (m.iv.length > 60) m.iv.shift(); if (d < 45) m.fast++; }
    m.n++; m.last = t;
  }
  function botScore(p, room) {
    const m = p.bm, why = []; let score = 0;
    if (m && m.n >= 20) {
      const mins = Math.max(1 / 6, (m.last - m.first) / 60000), cpm = m.n / mins;
      const iv = m.iv, mean = iv.reduce((a, b) => a + b, 0) / (iv.length || 1), sd = Math.sqrt(iv.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (iv.length || 1)), cv = mean ? sd / mean : 1;
      if (m.n >= 80 && cpm > 240) { score += 50; why.push(Math.round(cpm) + ' commands a minute'); }
      else if (m.n >= 60 && cpm > 150) { score += 20; why.push(Math.round(cpm) + ' commands a minute'); }
      if (iv.length >= 30 && cv < 0.08) { score += 60; why.push('evenly spaced commands'); }
      else if (iv.length >= 30 && cv < 0.18) { score += 25; why.push('very regular timing'); }
      if (m.fast / m.n > 0.3) { score += 40; why.push(Math.round(m.fast / m.n * 100) + '% of commands under 45 ms apart'); }
      if (m.limited >= 5) { score += 20; why.push('hit the rate limit ' + m.limited + ' times'); }
    }
    if (room) { const same = room.players.filter(q => q !== p && q.ip && q.ip === p.ip).length; if (same) { score += 15; why.push('shares an address with ' + same + ' other seat' + (same > 1 ? 's' : '')); } }
    return { score: Math.min(100, score), why, n: m ? m.n : 0 };
  }
  // called by the server after a command; true means the seat was removed
  function guard(room, p) {
    if (!flag('botGuard') || !p.bm || p.bm.n < 80 || p.bm.n % 20) return false;
    const s = botScore(p, null); if (s.score < 100) return false;
    log('bot guard', 'kick', room.code + ' ' + p.name + ': ' + s.why.join(', '));
    kick(room, p, 'You were removed from the match: your commands looked automated.');
    return true;
  }
  function kick(room, p, text) {
    if (p.sock) { p.sock.emit('busy', text || 'You were removed from this match by an admin.'); p.sock.disconnect(true); }
    p.sock = null; p.kicked = true;
    if (room.phase === 'lobby') { room.players = room.players.filter(q => q !== p); if (!room.players.length) ctx.destroyRoom(room); }
  }
  function kickEverywhere(kind, value, text) {
    let n = 0;
    for (const room of [...rooms.values()]) for (const p of [...room.players]) if ((kind === 'ip' && p.ip === value) || (kind === 'acct' && p.acct === value)) { kick(room, p, text); n++; }
    return n;
  }

  // ---- sign-in ----
  const KEY = String(process.env.ADMIN_KEY || '');
  const keyOk = k => { if (KEY.length < 16 || typeof k !== 'string' || k.length !== KEY.length) return false; return crypto.timingSafeEqual(Buffer.from(k), Buffer.from(KEY)); };
  const localOnly = !KEY && !ctx.trustProxy && process.env.NODE_ENV !== 'production';
  const isLoopback = a => a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
  const tries = new Map();
  const router = express.Router();
  router.use(express.json({ limit: '8kb' }));
  router.use((req, res, next) => {
    const ip = ctx.realIp(req.headers['x-forwarded-for'], req.socket.remoteAddress) || '?';
    req.adminIp = ip;
    if (localOnly) { if (isLoopback(req.socket.remoteAddress)) return next(); return res.status(403).json({ error: 'Set ADMIN_KEY on the server to use the admin page from another machine.' }); }
    if (KEY.length < 16) return res.status(503).json({ error: 'The admin page is off: set ADMIN_KEY (16 characters or more) on the server.' });
    const t = tries.get(ip); if (t && t.n >= 8 && Date.now() - t.at < 600e3) return res.status(429).json({ error: 'Too many wrong keys. Wait ten minutes.' });
    const h = String(req.headers.authorization || '');
    if (keyOk(h.startsWith('Bearer ') ? h.slice(7) : '')) { tries.delete(ip); return next(); }
    const e = tries.get(ip) || { n: 0, at: 0 }; if (Date.now() - e.at > 600e3) e.n = 0; e.n++; e.at = Date.now(); tries.set(ip, e);
    res.status(401).json({ error: 'Wrong admin key.' });
  });

  const acctView = a => { let st = {}; try { st = JSON.parse(a.state); } catch (_) {} const num = k => +st[k] || 0; let farm = null; try { farm = JSON.parse(st.mf_farm || 'null'); } catch (_) {}
    const seen = Q.lastSeen.get(a.id); const b = banned('acct', a.id);
    return { id: a.id, name: a.name, kind: a.kind, edition: a.edition, created: a.created, seen: seen ? seen.seen : null, credits: Math.floor(num('mf_cr')), sol: Math.round(num('mf_bal') * 1000) / 1000, xp: Math.floor(num('mf_xp')),
      farm: farm ? { mint: farm.mint, vault: farm.vault, relay: farm.relay, cards: farm.cards || 0 } : null, banned: b ? { id: b.id, reason: b.reason, until: b.until } : null }; };
  const roomView = room => { const res = room.sim && room.phase !== 'lobby' ? room.sim.results() : [];
    return { code: room.code, public: room.public, phase: room.phase, map: room.rec ? room.rec.map : null, started: room.rec ? room.rec.started : null, seconds: Math.round(room.simTicks * ctx.tickMs / 1000), startsIn: room.startsIn,
      players: room.players.map((p, k) => { const r = res.find(x => x.id === p.pid), b = botScore(p, room); return { seat: k, name: p.name, col: p.col, acct: p.acct || null, ip: p.ip || '', online: !!p.sock, kicked: !!p.kicked, share: r ? Math.round(r.share * 1000) / 10 : null, alive: r ? r.alive : null, bot: b }; }) }; };

  router.get('/overview', (req, res) => {
    const live = [...rooms.values()], playing = live.filter(r => r.phase === 'pick' || r.phase === 'play');
    const perf = ctx.perf, day = Date.now() - 864e5;
    res.json({ now: Date.now(), needsKey: !localOnly, uptime: Math.round(process.uptime()), memoryMb: Math.round(process.memoryUsage().rss / 1048576),
      tickAvgMs: perf.ticks ? +(perf.ms / perf.ticks).toFixed(2) : 0, tickMaxMs: +perf.max.toFixed(1),
      lobbies: live.filter(r => r.phase === 'lobby').length, matches: playing.length, playersInMatches: playing.reduce((a, r) => a + r.players.filter(p => p.sock).length, 0), playersWaiting: live.filter(r => r.phase === 'lobby').reduce((a, r) => a + r.players.length, 0),
      accounts: Q.acctCount.get().n, accountsToday: Q.acctNew.get(day).n, matchesStored: Q.matchCount.get().n, bans: [...bans.values()].filter(b => !b.until || b.until > Date.now()).length,
      flagged: live.reduce((a, r) => a + r.players.filter(p => botScore(p, r).score >= 50).length, 0),
      mapsInReview: Q.mapReview.get().n, flagsOff: Object.keys(FLAGS).filter(k => flags[k] !== FLAGS[k].d).length, notice, funnel: ctx.funnel.days(7), steps: ctx.funnel.STEPS, errors: ctx.recentErrors().slice(-12).reverse() });
  });

  router.get('/flags', (req, res) => res.json({ notice, flags: Object.keys(FLAGS).map(k => ({ key: k, on: flag(k), ...FLAGS[k] })) }));
  router.post('/flags', (req, res) => {
    const b = req.body || {}, k = String(b.key || '');
    if (!Object.prototype.hasOwnProperty.call(FLAGS, k)) return res.status(400).json({ error: 'Unknown switch.' });
    flags[k] = !!b.on; Q.setPut.run('flag:' + k, flags[k] ? '1' : '0', Date.now()); log(req.adminIp, 'switch', FLAGS[k].label + ' ' + (flags[k] ? 'on' : 'off'));
    if (k === 'maintenance' && flags[k]) for (const r of [...rooms.values()]) if (r.phase === 'lobby') { ctx.broadcast(r, 'busy', notice || 'SolFront is down for maintenance. Try again soon.'); ctx.destroyRoom(r); }
    res.json({ ok: true, key: k, on: flags[k] });
  });
  router.post('/notice', (req, res) => { notice = clean(req.body && req.body.text, 200); Q.setPut.run('notice', notice, Date.now()); log(req.adminIp, 'notice', notice || '(cleared)'); res.json({ ok: true, notice }); });
  router.post('/broadcast', (req, res) => {
    const text = clean(req.body && req.body.text, 200); if (!text) return res.status(400).json({ error: 'Write a message first.' });
    let n = 0; for (const r of rooms.values()) { ctx.broadcast(r, 'notice', text); n += r.players.filter(p => p.sock).length; }
    log(req.adminIp, 'broadcast', text); res.json({ ok: true, reached: n });
  });

  // ---- live matches ----
  const roomOf = req => rooms.get(String(req.params.code || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase());
  router.get('/rooms', (req, res) => res.json([...rooms.values()].map(roomView)));
  router.get('/room/:code', (req, res) => { const room = roomOf(req); if (!room) return res.status(404).json({ error: 'That room is gone.' }); res.json(roomView(room)); });
  router.get('/room/:code/state', (req, res) => {
    const room = roomOf(req); if (!room) return res.status(404).json({ error: 'That room is gone.' });
    if (!room.sim || room.phase === 'lobby') return res.json({ phase: room.phase, room: roomView(room) });
    const F = room.sim.full(), dim = room.dim || {};
    const units = []; const U = F.snap.L.units; for (const id of U.ids) { const u = U.d[id]; if (u) units.push([u.type, u.tile, u.owner]); }
    res.json({ phase: room.phase, room: roomView(room), W: dim.W, H: dim.H, t: F.snap.t, owner: F.owner, terr: req.query.terr ? F.terr : undefined,
      P: F.P.map((p, k) => { const d = F.snap.P[k] || []; return { name: p.name, col: p.col, grey: p.grey, troops: d[0] || 0, gold: d[1] || 0, alive: !!d[2], up: d[4] || '' }; }), units,
      missiles: F.snap.L.missiles.ids.length, boats: F.snap.L.boats.ids.length });
  });
  router.post('/room/:code/end', (req, res) => {
    const room = roomOf(req); if (!room) return res.status(404).json({ error: 'That room is gone.' });
    ctx.broadcast(room, 'busy', clean(req.body && req.body.text, 200) || 'This match was stopped by an admin.'); log(req.adminIp, 'end match', room.code); ctx.destroyRoom(room); res.json({ ok: true });
  });
  router.post('/room/:code/kick', (req, res) => {
    const room = roomOf(req); if (!room) return res.status(404).json({ error: 'That room is gone.' });
    const p = room.players[req.body && req.body.seat | 0]; if (!p) return res.status(404).json({ error: 'No such seat.' });
    log(req.adminIp, 'kick', room.code + ' ' + p.name); kick(room, p); res.json({ ok: true });
  });

  // ---- players and bans ----
  router.get('/players', (req, res) => {
    const q = clean(req.query.q, 40);
    const rows = q ? Q.acctFind.all('%' + q.replace(/[\\%_]/g, m => '\\' + m) + '%', q) : Q.acctRecent.all();
    res.json(rows.map(acctView));
  });
  router.get('/player/:id', (req, res) => { const a = Q.acctOne.get(clean(req.params.id, 60)); if (!a) return res.status(404).json({ error: 'No such account.' }); res.json({ ...acctView(a), ledger: Q.ledgerOf.all(a.id) }); });
  router.post('/player/:id/grant', (req, res) => {
    const id = clean(req.params.id, 60), n = accounts.grant(id, req.body && req.body.credits);
    if (n === null) return res.status(404).json({ error: 'No such account.' });
    log(req.adminIp, 'grant', id + ' ' + (n >= 0 ? '+' : '') + n + ' Credits'); res.json({ ok: true, credits: n });
  });
  router.get('/bans', (req, res) => res.json(Q.bansAll.all().map(b => ({ ...b, active: !b.until || b.until > Date.now(), name: b.kind === 'acct' ? ((Q.acctOne.get(b.value) || {}).name || '') : '' }))));
  router.post('/ban', (req, res) => {
    const b = req.body || {}, kind = b.kind === 'ip' ? 'ip' : b.kind === 'acct' ? 'acct' : '', value = kind === 'ip' ? clean(b.value, 80).toLowerCase() : clean(b.value, 80), hours = Math.max(0, Math.min(24 * 365, +b.hours || 0));
    if (!kind || !value) return res.status(400).json({ error: 'Say who to ban.' });
    if (kind === 'acct' && !Q.acctOne.get(value)) return res.status(404).json({ error: 'No such account.' });
    if (kind === 'ip' && isLoopback(value)) return res.status(400).json({ error: 'That is this machine’s own address.' });
    const reason = clean(b.reason, 120), until = hours ? Date.now() + hours * 3600e3 : null;
    Q.banPut.run(kind, value, reason, Date.now(), until); loadBans();
    const n = kickEverywhere(kind, value, banText({ reason, until }));
    log(req.adminIp, 'ban', kind + ' ' + value + (hours ? ' for ' + hours + 'h' : ' permanently') + (reason ? ': ' + reason : '')); res.json({ ok: true, kicked: n });
  });
  router.post('/unban', (req, res) => { const id = (req.body && req.body.id) | 0; const r = Q.banDel.run(id); loadBans(); if (r.changes) log(req.adminIp, 'unban', '#' + id); res.json({ ok: !!r.changes }); });

  // ---- finished matches ----
  router.get('/matches', (req, res) => res.json(Q.matchRecent.all().map(m => {
    let r = {}; try { r = JSON.parse(m.rec); } catch (_) {}
    const per = (r.names || []).map(() => 0); for (const c of r.cmds || []) if (per[c[1]] !== undefined) per[c[1]]++;
    const mins = Math.max(0.5, (r.ticks || 0) * ctx.tickMs / 60000);
    return { id: m.id, code: m.code, ended: m.ended, map: r.map, seconds: Math.round((r.ticks || 0) * ctx.tickMs / 1000), hash: r.hash, dev: !!r.dev, truncated: !!r.truncated,
      players: (r.names || []).map((name, k) => { const x = (r.results || []).find(y => y.id === k); return { name, col: (r.cols || [])[k], share: x ? Math.round(x.share * 1000) / 10 : 0, alive: x ? x.alive : false, won: r.leader === k, cmds: per[k], cpm: Math.round(per[k] / mins) }; }) };
  })));
  // ---- community maps ----
  router.get('/maps', (req, res) => res.json(Q.mapsAll.all().map(m => { let d = {}; try { d = JSON.parse(m.data); } catch (_) {} return { id: m.id, name: m.name, status: m.status, note: m.note || '', maker: m.maker || '', account: m.account, updated: m.updated, npcs: d.npcs, nations: (d.nations || []).length, data: d.data || '' }; })));
  router.post('/map', (req, res) => {
    const b = req.body || {}, id = clean(b.id, 40), status = ['approved', 'rejected', 'review'].includes(b.status) ? b.status : '';
    const m = Q.mapOne.get(id); if (!m || !status) return res.status(400).json({ error: 'No such map.' });
    const note = status === 'rejected' ? clean(b.note, 160) : '';
    Q.mapSet.run(status, note, Date.now(), id); log(req.adminIp, 'map ' + status, m.name + (note ? ': ' + note : '')); res.json({ ok: true });
  });
  router.get('/log', (req, res) => res.json(Q.logRecent.all()));
  router.use((err, req, res, next) => { console.error('admin api', err); res.status(500).json({ error: 'Server error.' }); });

  // guard for the public API: bans, then switches
  function apiGuard(req, res, next) {
    const ip = ctx.realIp(req.headers['x-forwarded-for'], req.socket.remoteAddress) || '';
    let b = banned('ip', ip);
    if (!b) { const h = String(req.headers.authorization || ''); if (h.startsWith('Bearer ')) { const a = accounts.accountFromToken(h.slice(7)); if (a) b = banned('acct', a.id); } }
    if (b) return res.status(403).json({ error: banText(b), r: banText(b) });
    if (req.method === 'POST') {
      if (flag('maintenance') && !/^\/(clientlog|ev)$/.test(req.path)) return res.status(503).json({ error: notice || 'SolFront is down for maintenance.', r: notice || 'SolFront is down for maintenance.' });
      for (const [re, k, text] of PATH_FLAGS) if (re.test(req.path)) { if (!flag(k)) return res.status(403).json({ error: text, r: text }); break; }
    }
    next();
  }
  const publicFlags = () => ({ ...Object.fromEntries(Object.keys(FLAGS).filter(k => k !== 'botGuard').map(k => [k, flag(k)])), notice: flag('maintenance') ? (notice || 'SolFront is down for maintenance. Try again soon.') : notice });

  return { router, flag, apiGuard, publicFlags, joinRefusal, track, guard, log };
}
module.exports = { makeAdmin, FLAGS };
