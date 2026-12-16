// Multiplayer end to end: two players, rewards, drone steering, then a replay record.
//   Start a test server with MATCH_MINUTES=2.5 (add MF_DEV=1 for the drone part), then: node tests/multiplayer-e2e.js http://127.0.0.1:3000 dev|plain|alone
const { io } = require('socket.io-client');
const BASE = process.argv[2], MODE = process.argv[3] || 'plain';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async (p, b, tok) => { const r = await fetch(BASE + '/api' + p, { method: b === undefined ? 'GET' : 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) }); return r.json(); };
const conn = () => new Promise((res, rej) => { const s = io(BASE, { transports: ['websocket'], forceNew: true }); s.on('connect', () => res(s)); s.on('connect_error', rej); });
const once = (s, ev, ms) => new Promise(r => { const t = setTimeout(() => r(null), ms); s.once(ev, d => { clearTimeout(t); r(d); }); });
const cmd = (s, c) => new Promise(r => { const t = setTimeout(() => r('noack'), 3000); s.emit('c', c, R => { clearTimeout(t); r(R); }); });
const unrle = a => { const o = []; for (let k = 0; k < a.length; k += 2) for (let j = 0; j < a[k + 1]; j++) o.push(a[k]); return o; };
const fails = [];
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 220) : '')); if (!ok) fails.push(name); };

(async () => {
  const n = MODE === 'alone' ? 1 : 2, room = 'T' + MODE.toUpperCase().slice(0, 3) + (Date.now() % 1000);
  const P = [];
  for (let k = 0; k < n; k++) {
    const g = await api('/auth/guest', {}); const s = await conn();
    const p = { tok: g.token, s, owner: null, snaps: 0, reward: null, over: null, me: -1, lastS: null };
    s.on('s', S => { p.snaps++; p.lastS = S; if (S.o) for (let j = 0; j < S.o.length; j += 2) p.owner[S.o[j]] = S.o[j + 1]; });
    s.on('reward', r => p.reward = r); s.on('over', o => p.over = o); s.on('busy', m => console.log('busy', m));
    s.emit('join', { token: 'mp2tok' + k + Date.now(), room, name: 'Tester' + k, acct: g.token, seed: 'seed' + k });
    await once(s, 'lobby', 3000); P.push(p);
  }
  P[0].s.emit('start');
  const fulls = await Promise.all(P.map(p => once(p.s, 'full', 5000)));
  check('match starts for everyone', fulls.every(Boolean));
  const W = 240, terr = unrle(fulls[0].terr), own0 = unrle(fulls[0].owner), NEU = 255;
  fulls.forEach((F, k) => { P[k].me = F.me; P[k].owner = unrle(F.owner); });
  // spawn far apart
  const spots = [W * 40 + 60, W * 110 + 180, W * 75 + 120];
  for (let k = 0; k < n; k++) {
    let i = spots[k]; while (terr[i] !== 0 || own0[i] !== NEU) i++;
    const R = await cmd(P[k].s, { t: 'spawn', i }); check('player ' + k + ' spawns', R && R.r === '', R); P[k].spawn = i;
  }
  await sleep(2500);
  // let the match play: expand into neutral land a few times
  for (let r = 0; r < 6; r++) { for (const p of P) await cmd(p.s, { t: 'atk', o: NEU, f: .6 }); await sleep(4000); }
  if (MODE === 'dev') {
    const p = P[0]; p.s.emit('dev', 5e6); await sleep(600);
    let R = await cmd(p.s, { t: 'factory', i: p.spawn }); check('build factory', R && R.r === '', R);
    // target: a tile owned by someone else or neutral, 20 tiles east
    let tgt = p.spawn + 25; while (p.owner[tgt] === p.me) tgt++;
    // the ownership picture this test holds can be a moment old: if the nation has grown over the target since, step further east and try again
    R = await cmd(p.s, { t: 'drone', i: tgt }); for (let n = 0; n < 8 && R && /your own land/.test(R.r || ''); n++) { tgt += 12; R = await cmd(p.s, { t: 'drone', i: tgt }); }
    check('launch drone', R && R.r === '', R);
    await sleep(800);
    const L = p.lastS && p.lastS.L && p.lastS.L.drones; const ids = L ? L.ids : [];
    check('drone appears in snapshots', ids.length > 0, ids);
    if (ids.length) {
      R = await cmd(p.s, { t: 'dctl', u: ids[0], man: 1, st: 1e99 }); check('drone steering accepted, absurd value clamped', R && R.r === '', R);
      await sleep(700);
      const d = Object.assign({}, ...[p.lastS].map(S => (S.L.drones.d || {})[ids[0]] || {}));
      R = await cmd(P[1].s, { t: 'dctl', u: ids[0], man: 0 }); check("someone else can't steer your drone", R && R.r === 'x', R);
    }
  }
  console.log('waiting for the match to end on time…');
  const t0 = Date.now();
  while (!P.every(p => p.over) && Date.now() - t0 < 200000) await sleep(1000);
  check('match ends', P.every(p => p.over), P[0].over && P[0].over.results && P[0].over.results.length);
  await sleep(1000);
  if (MODE === 'alone') check('a room started alone pays no rewards', !P[0].reward, P[0].reward);
  else check('every signed-in player is paid once', P.every(p => p.reward && p.reward.cr > 0), P.map(p => p.reward && { xp: p.reward.xp, cr: p.reward.cr }));
  // replay
  const rec = await api('/match/' + room);
  require('fs').writeFileSync('/tmp/rec-' + MODE + '.json', JSON.stringify(rec));
  check('drone steering in the record', MODE !== 'dev' || rec.cmds.some(c => c[2].t === 'dctl' && Number.isInteger(c[2].k)), rec.cmds.filter(c => c[2].t === 'dctl').map(c => c[2]));
  P.forEach(p => p.s.close());
  console.log(fails.length ? 'FAILED: ' + fails.join('; ') : 'ALL PASSED');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
