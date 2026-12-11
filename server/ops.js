// Running the server day to day: database backups, error reports, and anonymous player-funnel counts.
// Nothing here changes a match or an account.
const fs = require('fs'), path = require('path');

// ---------- Backups ----------
// A consistent copy of the database (VACUUM INTO is safe while the server is writing), once at start and then daily.
// Keeps the newest BACKUP_KEEP copies in DATA_DIR/backups. Copy that folder off the machine too: a backup on the
// same disk does not survive the disk.
function startBackups(store, dataFile, { keep = +process.env.BACKUP_KEEP || 7, everyMs = 24 * 3600e3, log = console } = {}) {
  if (dataFile === ':memory:') return { run: () => null, stop() {} };
  const dir = path.join(path.dirname(dataFile), 'backups');
  function run() {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const file = path.join(dir, 'frontline-' + stamp + '.db');
      store.db.exec("VACUUM INTO '" + file.replace(/'/g, "''") + "'");
      const old = fs.readdirSync(dir).filter(f => /^frontline-.*\.db$/.test(f)).sort();
      for (const f of old.slice(0, Math.max(0, old.length - keep))) fs.rmSync(path.join(dir, f), { force: true });
      log.log('backup saved', file, Math.round(fs.statSync(file).size / 1024) + ' KB');
      return file;
    } catch (e) { log.error('backup failed', e); report(e, { where: 'backup' }); return null; }
  }
  const first = setTimeout(run, (+process.env.BACKUP_FIRST_SECONDS || 30) * 1000); first.unref();   // not during start-up, when a deploy is busiest
  const timer = setInterval(run, everyMs); timer.unref();
  return { run, dir, stop() { clearTimeout(first); clearInterval(timer); } };
}

// ---------- Error reports ----------
// Every error is logged. If SENTRY_DSN is set, it is also sent to Sentry (no extra package: Sentry's plain HTTP intake).
// At most 30 reports a minute leave the server, so an error in a loop cannot flood anything.
const DSN = process.env.SENTRY_DSN || '';
let sentry = null;
try { if (DSN) { const u = new URL(DSN); sentry = { url: u.protocol + '//' + u.host + '/api/' + u.pathname.replace(/\//g, '') + '/envelope/', key: u.username, dsn: DSN }; } } catch (_) { console.error('SENTRY_DSN is not a valid DSN; error reports stay in the log only'); }
let sentN = 0, sentWin = 0;
const recent = [];   // last 50 reports, for /healthz?errors
function report(err, extra = {}) {
  const e = err instanceof Error ? err : new Error(String(err && err.message || err));
  const item = { at: new Date().toISOString(), msg: String(e.message).slice(0, 300), where: extra.where || 'server', stack: String(e.stack || '').split('\n').slice(0, 8).join('\n'), ...extra };
  recent.push(item); if (recent.length > 50) recent.shift();
  if (!sentry || typeof fetch !== 'function') return;
  const now = Date.now(); if (now - sentWin > 60e3) { sentWin = now; sentN = 0; } if (++sentN > 30) return;
  const id = require('crypto').randomBytes(16).toString('hex');
  const event = { event_id: id, timestamp: now / 1000, platform: extra.where === 'browser' ? 'javascript' : 'node', level: 'error', environment: process.env.NODE_ENV || 'development',
    release: process.env.NF_DEPLOYMENT_SHA || process.env.RELEASE || undefined, tags: { where: item.where },
    exception: { values: [{ type: e.name || 'Error', value: item.msg, stacktrace: undefined }] }, extra: { stack: item.stack, ...extra } };
  const body = JSON.stringify({ event_id: id, sent_at: new Date().toISOString(), dsn: sentry.dsn }) + '\n' + JSON.stringify({ type: 'event' }) + '\n' + JSON.stringify(event);
  fetch(sentry.url, { method: 'POST', headers: { 'Content-Type': 'application/x-sentry-envelope', 'X-Sentry-Auth': 'Sentry sentry_version=7, sentry_client=moneyfront/1, sentry_key=' + sentry.key }, body })
    .catch(() => {});
}
const recentErrors = () => recent.slice(-20);

// ---------- Player funnel ----------
// Anonymous counts per day: no IDs, no addresses. The page sends one of a few step names; "back" means a visitor
// who first came on an earlier day (the page only remembers that day, in its own storage).
const STEPS = ['visit', 'play', 'mp_join', 'finish', 'back', 'hideout'];
function makeFunnel(store) {
  store.db.exec('CREATE TABLE IF NOT EXISTS funnel (day TEXT NOT NULL, step TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, step))');
  const bump = store.db.prepare('INSERT INTO funnel (day, step, n) VALUES (?, ?, 1) ON CONFLICT(day, step) DO UPDATE SET n = n + 1');
  const since = store.db.prepare('SELECT day, step, n FROM funnel WHERE day >= ? ORDER BY day');
  return {
    STEPS,
    add(step) { if (!STEPS.includes(step)) return false; bump.run(new Date().toISOString().slice(0, 10), step); return true; },
    days(n = 14) {
      const from = new Date(Date.now() - (n - 1) * 864e5).toISOString().slice(0, 10), out = {};
      for (const r of since.all(from)) (out[r.day] || (out[r.day] = Object.fromEntries(STEPS.map(s => [s, 0]))))[r.step] = r.n;
      return out;
    },
  };
}

module.exports = { startBackups, report, recentErrors, makeFunnel };
