/**
 * SolFront server: serves the site and runs multiplayer matches.
 *
 *   npm install && npm start      ->  http://localhost:3000
 *
 * The server is the only authority on a match. Browsers send clicks as commands;
 * the server runs the rules (server/sim.js) and broadcasts what changed 5 times a second.
 * No money is handled here.
 */
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const crypto = require('crypto');
const { createSim } = require('./server/sim');
const { openStore } = require('./server/store');
const { makeApi, makePrivy } = require('./server/api');
const { startBackups, report, makeFunnel, recentErrors } = require('./server/ops');
const { makeAdmin } = require('./server/admin');
const { makeMoney } = require('./server/money');
const { isOffensive } = require('./server/names');
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');

const PORT = process.env.PORT || 3000;
// Where the SQLite file lives. On Render's free plan this disk is wiped on every deploy; attach a persistent disk and point DATA_DIR at it to keep accounts.
const DATA_FILE = process.env.DATA_FILE || require('path').join(process.env.DATA_DIR || require('path').join(__dirname, 'data'), 'frontline.db');
const ALLOW_TEST_SOL = process.env.ALLOW_TEST_SOL === '1';      // testing phase only: lets web players add pretend SOL
const ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean); // empty = same origin only
const MAX_PLAYERS = +process.env.MAX_PLAYERS || 20;
const MIN_PLAYERS = 2;
const LOBBY_COUNTDOWN = 20;       // seconds, once MIN_PLAYERS are in
const PICK_MS = 15000;            // time to choose a start
const TICK_MS = 100;              // must match TICK in the game
const SNAP_EVERY = 2;             // ticks per broadcast
const MAX_ROOMS = +process.env.MAX_ROOMS || 40;
const EMPTY_ROOM_MS = 60000;
const MATCH_MINUTES = +process.env.MATCH_MINUTES || 15;   // a match ends on time if nobody has won
const DEV = process.env.MF_DEV === '1';
// Set TRUST_PROXY to the number of proxies in front of the server (1 on Northflank, Render or Fly), so limits see the real visitor address.
// The visitor's own address is the one the nearest trusted proxy added, counted from the right: anything further left is typed by the visitor and can be faked.
const TRUST_PROXY = Math.max(0, Math.min(5, parseInt(process.env.TRUST_PROXY || '0', 10) || 0));
const realIp = (xff, direct) => { if (!TRUST_PROXY) return direct; const a = String(xff || '').split(',').map(x => x.trim()).filter(Boolean); return a.length >= TRUST_PROXY ? a[a.length - TRUST_PROXY] : direct; };
const MAX_SOCKETS_PER_IP = +process.env.MAX_SOCKETS_PER_IP || 24;   // high enough for a group of testers on one Wi-Fi
const MAX_ROOMS_PER_IP = 3;
const REWARD_MIN_PLAYERS = 2;      // a room started alone, or with one real player and only alts that never placed, pays nothing
const REWARD_MIN_SECONDS = 120;    // matches that end sooner pay nothing
const MAX_RECORDED_CMDS = 60000;                // local testing only: lets a client grant itself gold
// Colours handed out when a player's own pick is taken or too close to someone else's. All are checked against the map colours.
const COLS = ['#00a2ff','#e6194b','#00d68f','#f58231','#ffe119','#46e0e0','#911eb4','#f032e6','#7b1e3a','#b9f55c','#c4a6ff','#7c4dff','#ff3d81','#c9a227','#505019','#ff8c00','#9a6324','#18e0ff','#c2410c','#ff2fb3','#5b3bd6','#00e5c8','#ffb000','#d2691e'];
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const colDist = (a, b) => { const x = hexRgb(a), y = hexRgb(b), rm = (x[0] + y[0]) / 2, dr = x[0] - y[0], dg = x[1] - y[1], db = x[2] - y[2]; return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); };
const MAP_COLS = ['#2f3c5c', '#394667', '#546182', '#485474', '#080d18', '#121c30', '#3a4868', '#8c918b', '#7f8890', '#a39d95'];   // the navy map: land, hills, snowfield, mountain, deep and shallow water, shore, then the grey AI nations

const app = express();
app.disable('x-powered-by');
if (TRUST_PROXY) app.set('trust proxy', TRUST_PROXY);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');                 // nobody else may put these pages in a frame
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  next();
});
app.get('/healthz', (req, res) => res.status(draining ? 503 : 200).json({ ok: !draining, tickAvgMs: perf.ticks ? +(perf.ms / perf.ticks).toFixed(2) : 0, tickMaxMs: +perf.max.toFixed(1), rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.players.length, 0) }));
// Finished matches, for the Provably fair page and tools/verify.js
app.use('/api', (req, res, next) => {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST'); res.setHeader('Access-Control-Max-Age', '600'); }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  res.setHeader('Cache-Control', 'no-store');
  next();
});
// per-address request limit for the API (sign-ups much tighter, so nobody can mint thousands of accounts)
const hits = new Map();
setInterval(() => { const t = Date.now(); for (const [k, v] of hits) if (t - v.t > 60000) hits.delete(k); }, 60000).unref();
app.use('/api', (req, res, next) => {
  const ip = realIp(req.headers['x-forwarded-for'], req.socket.remoteAddress) || '?';
  const key = ip + (req.path.startsWith('/auth') ? ':auth' : ''), lim = req.path.startsWith('/auth') ? (+process.env.SIGNUPS_PER_MIN || 30) : 120, t = Date.now();
  let h = hits.get(key); if (!h || t - h.t > 60000) { h = { t, n: 0 }; hits.set(key, h); }
  if (++h.n > lim) return res.status(429).json({ error: 'Too many requests. Wait a minute.' });
  next();
});
const store = openStore(DATA_FILE);
const backups = startBackups(store, DATA_FILE);
const funnel = makeFunnel(store);
if (process.env.NODE_ENV === 'production' && !process.env.DATA_DIR && !process.env.DATA_FILE)
  console.warn('WARNING: DATA_DIR is not set, so accounts are kept in ' + DATA_FILE + '. Unless a persistent volume is mounted there, every redeploy deletes every account.');
console.log('database', DATA_FILE, '· backups in', backups.dir || '(none)');
const accounts = makeApi({ store, allowTestSol: ALLOW_TEST_SOL, privy: makePrivy(process.env.PRIVY_APP_ID, process.env.PRIVY_VERIFICATION_KEY) });
app.get('/api/rooms', (req, res) => {
  let waiting = 0, playing = 0, open = 0, matches = 0;
  for (const r of rooms.values()) {
    if (r.phase === 'lobby') { if (r.public) { open++; waiting += r.players.length; } }
    else if (r.phase === 'pick' || r.phase === 'play') { matches++; playing += r.players.length; }
  }
  res.set('Cache-Control', 'no-store').json({ waiting, open, playing, matches });
});
app.get('/api/matches', (req, res) => res.json(store.S.matchRecent.all().map(m => { const r = JSON.parse(m.rec); return { code: r.code, ended: r.ended, map: r.map, players: r.names.length, ticks: r.ticks }; })));
app.get('/api/match/:code', (req, res) => {
  const code = cleanCode(req.params.code), row = store.S.matchByCode.get(code), r = row ? JSON.parse(row.rec) : null, live = rooms.get(code);
  if (r) return res.json(r);
  if (live) return res.json({ code, commit: live.commit, live: true });   // seed stays secret until the match ends
  res.status(404).json({ error: 'No finished match with that code. Records are kept for the newest 200 matches and are lost when the server restarts.' });
});
const small = express.json({ limit: '8kb', type: ['application/json', 'text/plain'] });
let clientLogs = 0, clientWin = 0;
app.post('/api/clientlog', small, (req, res) => {
  const now = Date.now(); if (now - clientWin > 60e3) { clientWin = now; clientLogs = 0; }
  if (++clientLogs <= 60) {
    const b = req.body || {}, s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);
    const e = new Error(s(b.msg, 300)); e.name = 'BrowserError'; e.stack = 'BrowserError: ' + s(b.msg, 300) + '\n' + s(b.stack, 1500);
    console.error('[browser]', s(b.page, 60), s(b.msg, 300), s(b.src, 200) + ':' + (b.line | 0));
    report(e, { where: 'browser', page: s(b.page, 60), src: s(b.src, 200), line: b.line | 0, ua: s(b.ua, 160), screen: (b.w | 0) + 'x' + (b.h | 0) });
  }
  res.sendStatus(204);
});
app.post('/api/ev', small, (req, res) => { try { funnel.add(String((req.body && req.body.step) || '')); } catch (_) {} res.sendStatus(204); });
// Daily anonymous counts: visit -> play -> finish, plus multiplayer joins, returning visitors and hideout visits.
app.get('/api/funnel', (req, res) => res.json({ steps: funnel.STEPS, days: funnel.days(Math.min(90, Math.max(1, +req.query.days || 14))) }));
// Admin: switches, bans, bot watch and the live match view. Bans and switches are checked before every account call.
const rooms = new Map();            // code -> room
const perf = { ticks: 0, ms: 0, max: 0 };
const admin = makeAdmin({ store, accounts, rooms, perf, funnel, recentErrors, realIp, trustProxy: TRUST_PROXY, tickMs: TICK_MS,
  destroyRoom: r => destroyRoom(r), broadcast: (r, ev, d) => broadcast(r, ev, d) });
app.get('/api/flags', (req, res) => res.json(admin.publicFlags()));
// what the sign-in page needs: the Privy app ID is public; email sign-in shows only when the server can verify it
// Privy's login window is a big script, so it is stored compressed and sent that way; browsers cache it for a week
app.get('/privy.ui.js', (req, res) => {
  const f = path.join(__dirname, 'server', 'privy.ui.js.gz');
  res.set({ 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=604800', Vary: 'Accept-Encoding' });
  if (/\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))) { res.set('Content-Encoding', 'gzip'); return res.sendFile(f); }
  require('fs').createReadStream(f).on('error', () => res.status(404).end()).pipe(require('zlib').createGunzip()).pipe(res);
});
// the script's address carries a fingerprint of the file, so a new build is never hidden behind a browser's cached copy
let PRIVY_UI_VER = ''; try { PRIVY_UI_VER = require('crypto').createHash('sha1').update(require('fs').readFileSync(path.join(__dirname, 'server', 'privy.ui.js.gz'))).digest('hex').slice(0, 10); } catch (_) {}
app.get('/api/auth/config', (req, res) => res.set('Cache-Control', 'no-store').json({ privy: process.env.PRIVY_APP_ID && process.env.PRIVY_VERIFICATION_KEY ? String(process.env.PRIVY_APP_ID) : '', ui: PRIVY_UI_VER }));
// Real-SOL money: off unless the admin switch is on and SOLANA_RPC_URL + TREASURY_ADDRESS are set. The server never holds a private key.
const money = makeMoney({ store, accounts, flag: admin.flag, cfg: { rpc: process.env.SOLANA_RPC_URL || '', treasury: process.env.TREASURY_ADDRESS || '', cluster: process.env.SOLANA_CLUSTER || 'devnet' } });
admin.router.use('/money', money.admin);
app.use('/api/admin', admin.router);
app.use('/api', admin.apiGuard);
app.use('/api/money', money.router);
{ const n = money.recover(); if (n) console.log('money: refunded ' + n + ' buy-in(s) left over from before the restart'); }
const BUYINS = ['50000000', '100000000', '500000000', '1000000000'];   // 0.05, 0.1, 0.5 and 1 SOL, in lamports
const moneyOn = () => admin.flag('money') && money.ready();
// every way a staked match can end without a winner gives the buy-ins back
function refundRoom(room) { if (room.stake && room.rec && room.rec.stake && !room.settled) { room.settled = true; try { const n = money.refund(room.rec.id); if (n) console.log(`[${room.code}] refunded ${n} buy-in(s)`); } catch (e) { console.error('refund failed', e); report(e, { where: 'refund' }); } } }
app.use('/api', accounts.router);
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'], maxAge: 0 }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: ORIGINS.length ? { origin: ORIGINS } : undefined,
  maxHttpBufferSize: 4096,          // commands are tiny; refuse anything big
  pingTimeout: 30000, pingInterval: 10000,
  perMessageDeflate: { threshold: 1024 },
});

const byToken = new Map();          // token -> room (for reconnects)
const socketsByIp = new Map();      // address -> open connections
const roomsByIp = new Map();        // address -> lobbies it created that are still open
const ipOf = sock => realIp(sock.handshake.headers['x-forwarded-for'], sock.handshake.address) || 'unknown';

const cleanName = s => { const n = String(s || '').replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 16); return n && !isOffensive(n) ? n : 'Player'; };
const cleanCol = s => (/^#[0-9a-f]{6}$/i.test(String(s)) ? String(s).toLowerCase() : '');
const SKIN_KEYS = ['territory', 'border', 'trail', 'blast', 'boat'];
const cleanSkin = k => { const o = {}; for (const c of SKIN_KEYS) o[c] = k && /^[a-z]{1,12}$/.test(k[c]) ? k[c] : 'classic'; return o; };   // looks only; never affects the match
const cleanSeed = s => String(s || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32) || '0';
const cleanCode = s => String(s || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase();
const newCode = () => { let c; do { c = Math.random().toString(36).slice(2, 7).toUpperCase(); } while (rooms.has(c)); return c; };

function makeRoom(code, isPublic, ip) {
  // Fairness: the server picks its secret seed now and shows only its hash, before anyone joins.
  const serverSeed = crypto.randomBytes(32).toString('hex');
  const room = { code, public: isPublic, serverSeed, commit: sha256(serverSeed), simTicks: 0, rec: null, ip, phase: 'lobby', players: [], sim: null, timer: null, countdown: null, startsIn: null, tickN: 0, pickEnds: 0, emptySince: 0 };
  rooms.set(code, room);
  if (ip) roomsByIp.set(ip, (roomsByIp.get(ip) || 0) + 1);
  return room;
}
function destroyRoom(room) {
  refundRoom(room);
  clearInterval(room.timer); clearInterval(room.countdown);
  for (const p of room.players) if (byToken.get(p.token) === room) byToken.delete(p.token);
  if (rooms.delete(room.code) && room.ip) { const n = (roomsByIp.get(room.ip) || 1) - 1; if (n > 0) roomsByIp.set(room.ip, n); else roomsByIp.delete(room.ip); }
}
function uniqueName(room, name, self) {
  let n = name, k = 2;
  while (room.players.some(p => p !== self && p.name.toLowerCase() === n.toLowerCase())) n = name.slice(0, 13) + ' ' + k++;
  return n;
}
function pickCol(room, want, self) {
  // A player keeps their colour only if it cannot be confused with the map or with anyone already in the room.
  const used = room.players.filter(p => p !== self).map(p => p.col);
  const ok = c => MAP_COLS.every(m => colDist(c, m) >= 120) && used.every(u => colDist(c, u) >= 90);
  if (want && ok(want)) return want;
  return COLS.find(ok) || COLS.find(c => !used.includes(c)) || COLS[room.players.length % COLS.length];
}
function sendLobby(room) {
  for (const p of room.players) {
    if (!p.sock) continue;
    p.sock.emit('lobby', {
      code: room.code, private: !room.public, stake: room.stake ? String(room.stake) : undefined, pot: room.stake ? String(BigInt(room.stake) * BigInt(room.players.length)) : undefined, map: room.mapName || undefined, commit: room.commit, max: MAX_PLAYERS, min: MIN_PLAYERS, startsIn: room.startsIn,
      youHost: room.players[0] === p,
      players: room.players.map((q, k) => ({ name: q.name, col: q.col, you: q === p, host: k === 0 })),
    });
  }
}
function updateCountdown(room) {
  if (room.phase !== 'lobby') return;
  if (!room.public) return;            // private rooms wait for the host to press Start, so friends have time to arrive
  if (room.players.length >= MIN_PLAYERS && !room.countdown) {
    room.startsIn = LOBBY_COUNTDOWN;
    room.countdown = setInterval(() => {
      room.startsIn--;
      if (room.startsIn <= 0) startMatch(room); else sendLobby(room);
    }, 1000);
  } else if (room.players.length < MIN_PLAYERS && room.countdown) {
    clearInterval(room.countdown); room.countdown = null; room.startsIn = null;
  }
}
function startMatch(room) {
  if (room.phase !== 'lobby' || !room.players.length) return;
  clearInterval(room.countdown); room.countdown = null; room.startsIn = null;
  const started = Date.now(), matchId = room.code + '-' + started.toString(36);
  if (room.stake) {
    // a paid match: everyone pays the buy-in now, in one step, or the match does not start
    if (!moneyOn()) { for (const p of room.players) if (p.sock) p.sock.emit('notice', 'Real-SOL matches are switched off right now.'); return; }
    if (room.players.length < 2) { for (const p of room.players) if (p.sock) p.sock.emit('notice', 'A paid match needs at least 2 players.'); return; }
    let short; try { short = money.hold(matchId, room.players.map(p => p.acct), room.stake); } catch (e) { console.error('buy-in failed', e); report(e, { where: 'buyin' }); for (const p of room.players) if (p.sock) p.sock.emit('notice', 'The buy-in could not be taken. Nobody was charged.'); return; }
    if (short.length) { for (const p of room.players.filter(q => short.includes(q.acct))) { if (p.sock) p.sock.emit('busy', 'You no longer have enough SOL for this buy-in.'); if (byToken.get(p.token) === room) byToken.delete(p.token); } room.players = room.players.filter(q => !short.includes(q.acct)); if (!room.players.length) { destroyRoom(room); return; } sendLobby(room); for (const p of room.players) if (p.sock) p.sock.emit('notice', 'A player could not cover the buy-in and was removed. Nobody was charged. Press Start again.'); return; }
    room.paid = true;
  }
  try {
    // Match seed = hash(server secret + every player's own seed). Nobody could know it before the lobby closed.
    const clientSeeds = room.players.map(p => p.seed);
    const seed = sha256(room.serverSeed + ':' + clientSeeds.join(','));
    room.sim = createSim(seed);
    room.sim.limit = MATCH_MINUTES * 60000;
    const maps = room.sim.maps();
    // A private room plays the map its host chose. Otherwise the seed picks from the built-in maps plus every approved community map.
    const pool = room.mapId ? [room.mapId] : maps.concat(accounts.approvedMaps());
    let map = pool[parseInt(seed.slice(0, 8), 16) % pool.length], custom = null;
    if (!maps.includes(map)) { custom = accounts.mapFor(map, room.mapOwner || null); if (!custom) { map = maps[parseInt(seed.slice(0, 8), 16) % maps.length]; } }
    room.dim = room.sim.setup(room.players.length, room.players.map(p => p.name), room.players.map(p => p.col), custom ? maps[0] : map, custom ? custom.draft : null);
    room.mapPick = { pool: room.mapId ? null : pool, custom };
    room.sim.setSkins(room.players.map(p => p.skin));
    room.rec = { v: 1, id: matchId, code: room.code, started, commit: room.commit, clientSeeds, map, limitMs: MATCH_MINUTES * 60000,
      names: room.players.map(p => p.name), cols: room.players.map(p => p.col), spawns: [], cmds: [] };
    // community map: the record carries the whole map and who made it, so the match can be replayed and the maker credited (2.5% creator share once buy-ins exist)
    if (room.stake) Object.assign(room.rec, { stake: String(room.stake), pot: String(BigInt(room.stake) * BigInt(room.players.length)), accts: room.players.map(p => p.acct) });
    if (room.mapPick.pool) room.rec.mapPool = room.mapPick.pool;
    if (room.mapPick.custom) { const c = room.mapPick.custom; Object.assign(room.rec, { map: c.id, mapName: c.name, mapBy: c.by, mapCreator: c.account, creatorShare: 0.025, custom: c.draft }); }
  } catch (e) {
    console.error('match failed to start', e); report(e, { where: 'start' });
    if (room.paid && !room.settled) { room.settled = true; try { money.refund(matchId); } catch (e2) { console.error('refund failed', e2); } }
    for (const p of room.players) if (p.sock) p.sock.emit('busy', 'The match could not start. Please try again.');
    destroyRoom(room); return;
  }
  room.phase = 'pick'; room.pickEnds = Date.now() + PICK_MS;
  room.players.forEach((p, k) => { p.pid = k; });
  room.sim.snap();                                   // clear the change log before the first full state
  for (const p of room.players) sendFull(room, p);
  // Fixed-rate clock: catch up if a timer fires late, so game time keeps pace with real time.
  room.next = Date.now() + TICK_MS;
  room.timer = setInterval(() => {
    const now = Date.now(); let n = 0;
    if (now - room.next > 1000) room.next = now;          // far behind (machine stalled): do not replay it all
    while (now >= room.next && n++ < 4 && rooms.get(room.code) === room && room.phase !== 'over') { tickRoom(room); room.next += TICK_MS; }
  }, 25);
  console.log(`[${room.code}] match started with ${room.players.length} players`);
}
function sendFull(room, p) {
  if (!p.sock) return;
  const F = room.sim.full(); F.me = p.pid; F.snap.pickLeft = Math.max(0, room.pickEnds - Date.now());
  p.sock.emit('full', F);
}
function broadcast(room, ev, data) { for (const p of room.players) if (p.sock) p.sock.emit(ev, data); }
function tickRoom(room) {
  const t0 = performance.now();
  try {
    const sim = room.sim; room.tickN++;
    if (room.phase === 'pick') {
      if (Date.now() >= room.pickEnds || sim.allPlaced()) { sim.begin(); room.phase = 'play'; }
    } else if (room.phase === 'play') {
      sim.step(); room.simTicks++;
    }
    if (room.tickN % SNAP_EVERY === 0) {
      const S = sim.snap();
      if (room.phase === 'pick') S.pickLeft = Math.max(0, room.pickEnds - Date.now());
      broadcast(room, 's', S);
    }
    const over = sim.over();
    if (over && room.phase === 'play') {
      room.phase = 'over'; clearInterval(room.timer);
      broadcast(room, 's', sim.snap());
      // Reveal the secret seed and keep the full record so anyone can replay the match.
      Object.assign(room.rec, { serverSeed: room.serverSeed, ended: Date.now(), ticks: room.simTicks, hash: sim.hash(), leader: over.leader, results: sim.results() });
      if (room.stake && room.rec.stake && !room.settled) {
        // winner takes the pot. No winner seat with an account (should not happen) means everyone is refunded.
        const w = room.players.find(p => p.pid === over.leader && p.acct);
        try { const pay = w ? money.settle(room.rec.id, w.acct, room.rec.mapCreator || null) : null; room.settled = true;
          if (pay) { room.rec.payout = { ...pay, winner: w.name }; for (const p of room.players) if (p.sock) p.sock.emit('payout', { ...pay, winner: w.name, you: p === w }); }
          else { room.settled = false; refundRoom(room); room.rec.payout = { refunded: true }; broadcast(room, 'payout', { refunded: true }); } }
        catch (e) { console.error('payout failed', e); report(e, { where: 'payout' }); room.settled = false; refundRoom(room); room.rec.payout = { refunded: true }; broadcast(room, 'payout', { refunded: true }); }
      }
      try { store.S.matchPut.run(room.rec.id, room.code, room.rec.ended, JSON.stringify(room.rec)); } catch (e) { console.error('saving match record failed', e); }
      broadcast(room, 'over', { leader: over.leader, results: sim.results(), code: room.code });
      // pay out to every seat that belongs to an account, worked out from the server's own result
      const res = sim.results();
      const seated = new Set(room.players.filter(p => p.acct && res.some(r => r.id === p.pid)).map(p => p.acct));
      const paid = admin.flag('matchRewards') && seated.size >= REWARD_MIN_PLAYERS && room.simTicks * TICK_MS >= REWARD_MIN_SECONDS * 1000;
      if (!paid) console.log(`[${room.code}] no rewards: ${seated.size} signed-in players, ${Math.round(room.simTicks * TICK_MS / 1000)}s`);
      for (const p of paid ? room.players : []) {
        if (!p.acct) continue;
        const k = res.findIndex(r => r.id === p.pid); if (k < 0) continue;
        try { const got = accounts.awardMatch(room.rec.id, p.acct, { share: res[k].share, won: over.leader === p.pid, rank: k + 1 }); if (got && p.sock) p.sock.emit('reward', got); } catch (e) { console.error('award failed', e); report(e, { where: 'award' }); }
      }
      console.log(`[${room.code}] match over`, JSON.stringify(sim.results().slice(0, 3)));
      setTimeout(() => destroyRoom(room), 30000);
      return;
    }
    // close matches everyone has left
    if (room.players.every(p => !p.sock)) { if (!room.emptySince) room.emptySince = Date.now(); else if (Date.now() - room.emptySince > EMPTY_ROOM_MS) { console.log(`[${room.code}] abandoned`); destroyRoom(room); } }
    else room.emptySince = 0;
    const dt = performance.now() - t0; perf.ticks++; perf.ms += dt; if (dt > perf.max) perf.max = dt;
  } catch (e) {
    console.error(`[${room.code}] tick failed`, e); report(e, { where: 'tick', room: room.code, phase: room.phase });
    broadcast(room, 'busy', 'This match hit a server error and was stopped.');
    destroyRoom(room);
  }
}

io.on('connection', sock => {
  const ip = ipOf(sock);
  const open = (socketsByIp.get(ip) || 0) + 1;
  if (open > MAX_SOCKETS_PER_IP) { sock.emit('busy', 'Too many connections from your network.'); return sock.disconnect(true); }
  socketsByIp.set(ip, open);
  let room = null, me = null, cmds = 0, cmdWindow = Date.now(), events = 0, evWindow = Date.now();
  // every message counts against a flood limit; a client that blows through it is dropped
  sock.use((packet, next) => { const now = Date.now(); if (now - evWindow > 1000) { evWindow = now; events = 0; } if (++events > 40) return sock.disconnect(true); next(); });

  sock.on('join', data => {
    if (me || !data || typeof data !== 'object') return;
    if (draining) { sock.emit('busy', 'The server is restarting for an update. Try again in a minute.'); return; }
    const token = String(data.token || '').slice(0, 64);
    if (token.length < 8) return;
    { const who = accounts.loadoutFor(String(data.acct || '')), no = admin.joinRefusal({ ip, acct: who ? who.id : null, isPrivate: !!cleanCode(data.room) }); if (no) { sock.emit('busy', no); return; } }
    // reconnect to a running match
    // Rejoining is only for the same room. Asking for a different room code (a new private room, or an invite link)
    // leaves the old seat: before this, a tab that had played a public match was put straight back into it.
    const old = byToken.get(token), want = cleanCode(data.room);
    if (old && rooms.get(old.code) === old && want && want !== old.code) {
      const p = old.players.find(q => q.token === token);
      if (p) {
        if (p.sock && p.sock !== sock) p.sock.disconnect(true);
        p.sock = null;
        if (old.phase === 'lobby') {
          old.players = old.players.filter(q => q !== p);
          if (!old.players.length) destroyRoom(old); else { updateCountdown(old); sendLobby(old); }
        }
      }
      byToken.delete(token);
    } else if (old && rooms.get(old.code) === old) {
      const p = old.players.find(q => q.token === token);
      if (p && p.kicked) { sock.emit('busy', 'You were removed from this match.'); return; }
      if (p) {
        if (p.sock && p.sock !== sock) p.sock.disconnect(true);
        p.sock = sock; room = old; me = p;
        if (room.phase === 'lobby') sendLobby(room); else if (room.sim) sendFull(room, p);
        return;
      }
    }
    const code = cleanCode(data.room);
    if (code) {
      room = rooms.get(code);
      if (room && room.phase !== 'lobby') { sock.emit('busy', 'That match has already started.'); room = null; return; }
      if (room && room.players.length >= MAX_PLAYERS) { sock.emit('busy', 'That room is full.'); room = null; return; }
      if (!room) { if (rooms.size >= MAX_ROOMS || (roomsByIp.get(ip) || 0) >= MAX_ROOMS_PER_IP) { sock.emit('busy', 'The server is full right now. Try again in a minute.'); return; } room = makeRoom(code, false, ip);
        { const st = String(data.stake || ''); if (st) { if (!BUYINS.includes(st) || !moneyOn()) { sock.emit('busy', moneyOn() ? 'That buy-in is not offered.' : 'Real-SOL matches are switched off right now.'); destroyRoom(room); room = null; return; } room.stake = st; } }
        const mid = String(data.map || '').slice(0, 40); if (mid) { const who = accounts.loadoutFor(String(data.acct || '')), m = accounts.mapFor(mid, who ? who.id : null); if (m) { room.mapId = m.id; room.mapName = m.name + (m.by ? ' by ' + m.by : ''); room.mapOwner = m.account; } else sock.emit('notice', 'That map could not be loaded, so this room will use a standard map.'); } }
    } else {
      room = [...rooms.values()].find(r => r.public && r.phase === 'lobby' && r.players.length < MAX_PLAYERS);
      if (!room) { if (rooms.size >= MAX_ROOMS || (roomsByIp.get(ip) || 0) >= MAX_ROOMS_PER_IP) { sock.emit('busy', 'The server is full right now. Try again in a minute.'); return; } room = makeRoom(newCode(), true, ip); }
    }
    if (room.stake) {
      // paid rooms: a real account per seat, one seat per account, and enough SOL for the buy-in
      const who = accounts.loadoutFor(String(data.acct || '')); let no = '';
      if (!moneyOn()) no = 'Real-SOL matches are switched off right now.';
      else if (!who) no = 'Sign in to join a paid match.';
      else if (room.players.some(q => q.acct === who.id)) no = 'Your account is already in this room.';
      else if (money.balOf(who.id) < BigInt(room.stake)) no = 'You need ' + money.solText(room.stake) + ' SOL in your SolFront balance for this buy-in. Deposit first.';
      if (no) { sock.emit('busy', no); if (!room.players.length) destroyRoom(room); room = null; return; }
    }
    const lo = accounts.loadoutFor(String(data.acct || ''));   // signed-in players wear what their account owns; guests without one wear the defaults
    me = { token, sock, ip, name: '', col: '', pid: -1, seed: cleanSeed(data.seed), skin: lo ? cleanSkin(lo.skin) : cleanSkin(null), acct: lo ? lo.id : null };
    me.name = uniqueName(room, cleanName(data.name), me);
    me.col = pickCol(room, lo ? cleanCol(lo.color) : '', me);
    room.players.push(me); byToken.set(token, room);
    updateCountdown(room); sendLobby(room);
  });

  sock.on('name', v => {
    if (!me || !room || room.phase !== 'lobby') return;
    me.name = uniqueName(room, cleanName(v), me); sendLobby(room);
  });

  sock.on('start', () => { if (me && room && room.phase === 'lobby' && room.players[0] === me) startMatch(room); });

  sock.on('c', (c, ack) => {
    if (typeof ack !== 'function') return;
    if (!me || !room || !room.sim || me.pid < 0 || !c || typeof c !== 'object') return ack({ r: 'x' });
    const now = Date.now();
    if (now - cmdWindow > 1000) { cmdWindow = now; cmds = 0; }
    if (++cmds > 10) { admin.track(me, true); return ack({ r: 'Slow down a little.' }); }
    if (me.kicked) return ack({ r: 'x' });
    try {
      if (c.t === 'spawn') {
        const r = room.phase === 'pick' ? room.sim.spawn(me.pid, c.i) : 'The match has already started.';
        if (!r) room.rec.spawns.push([me.pid, c.i]);
        return ack({ r });
      }
      if (room.phase !== 'play') return ack({ r: 'The match is not running.' });
      admin.track(me, false); if (admin.guard(room, me)) return ack({ r: 'x' });
      if (c.t === 'up' && !admin.flag('upgrades')) return ack({ r: 'Upgrades are switched off right now.' });
      if (c.t === 'sk' && !admin.flag('skills')) return ack({ r: 'The skill tree is switched off right now.' });
      const clean = { t: String(c.t).slice(0, 12), i: Number.isInteger(c.i) ? c.i : undefined, o: Number.isInteger(c.o) ? c.o : undefined, f: typeof c.f === 'number' && Number.isFinite(c.f) ? Math.round(c.f * 100) / 100 : undefined };
      if (clean.t === 'up' || clean.t === 'sk') clean.k = String(c.k).slice(0, 8);
      if (clean.t === 'dctl') { const k = room.sim.droneIdx(c.u); if (k < 0) return ack({ r: 'x' }); clean.k = k; if (c.man !== undefined) clean.man = c.man ? 1 : 0; if (typeof c.st === 'number' && Number.isFinite(c.st)) clean.st = Math.max(-1, Math.min(1, c.st)); if (c.dv) clean.dv = 1; }
      if (room.rec.cmds.length < MAX_RECORDED_CMDS) room.rec.cmds.push([room.simTicks, me.pid, clean]); else room.rec.truncated = true;   // replay no longer possible, and the record says so
      ack(room.sim.cmd(me.pid, clean));
    } catch (e) { console.error(`[${room.code}] command failed`, c, e); report(e, { where: 'command', room: room.code, cmd: String(c && c.t) }); ack({ r: 'x' }); }
  });

  if (DEV) sock.on('dev', n => { if (me && room && room.sim && me.pid >= 0) { room.sim.devGold(me.pid, Math.min(1e9, +n || 0)); room.rec.dev = true; } });

  sock.on('disconnect', () => {
    const left = (socketsByIp.get(ip) || 1) - 1; if (left > 0) socketsByIp.set(ip, left); else socketsByIp.delete(ip);
    if (!me || !room) return;
    if (me.sock === sock) me.sock = null;
    if (room.phase === 'lobby') {
      room.players = room.players.filter(p => p !== me); byToken.delete(me.token);
      if (!room.players.length) destroyRoom(room); else { updateCountdown(room); sendLobby(room); }
    }
  });
});

server.listen(PORT, () => console.log(`SolFront on http://localhost:${PORT}`));
process.on('uncaughtException', e => { console.error('uncaught', e); report(e, { where: 'uncaught' }); });
process.on('unhandledRejection', e => { console.error('unhandled', e); report(e, { where: 'unhandled' }); });

// ---- Restarts (every deploy) ----
// The host sends SIGTERM and gives a short grace period before it kills the process. Use it: no new matches start,
// people in lobbies are told to come back in a minute, running matches get the rest of the grace period, then
// everyone is told why the match stopped and the database is closed cleanly.
// Northflank waits 30 seconds by default; SHUTDOWN_WAIT_SECONDS should stay a few seconds under the host's limit.
let draining = false;
function shutdown(sig) {
  if (draining) return; draining = true;
  const wait = Math.max(0, +process.env.SHUTDOWN_WAIT_SECONDS || 20) * 1000;
  const playing = [...rooms.values()].filter(r => r.phase === 'pick' || r.phase === 'play');
  console.log(`${sig}: restarting. ${playing.length} running match(es) get up to ${wait / 1000}s.`);
  for (const r of rooms.values()) if (r.phase === 'lobby') { broadcast(r, 'busy', 'The server is restarting for an update. Try again in a minute.'); destroyRoom(r); }
  broadcast({ players: playing.flatMap(r => r.players) }, 'notice', 'Server update in ' + Math.round(wait / 1000) + ' seconds. This match will stop then.');
  server.close();
  const t0 = Date.now();
  const iv = setInterval(() => {
    const left = [...rooms.values()].filter(r => r.phase === 'pick' || r.phase === 'play');
    if (left.length && Date.now() - t0 < wait) return;
    clearInterval(iv);
    for (const r of left) { broadcast(r, 'busy', 'This match was stopped for a server update. Sorry about that: start a new one in a minute.'); destroyRoom(r); }
    backups.run();                      // a copy from just before every deploy
    try { store.close(); } catch (_) {}
    setTimeout(() => process.exit(0), 300);
  }, 500);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
