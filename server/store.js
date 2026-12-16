// SQLite storage (built into Node 22+, no extra install). One file holds accounts, sessions, a ledger of every
// Credits/SOL/XP change, finished match records and submitted maps.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs'), path = require('path');

function openStore(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, kind TEXT NOT NULL, ext TEXT UNIQUE, edition TEXT NOT NULL,
      name TEXT NOT NULL, state TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      created INTEGER NOT NULL, seen INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, account TEXT NOT NULL, at INTEGER NOT NULL, what TEXT NOT NULL,
      d_cr INTEGER NOT NULL DEFAULT 0, d_sol REAL NOT NULL DEFAULT 0, d_xp INTEGER NOT NULL DEFAULT 0, detail TEXT);
    CREATE INDEX IF NOT EXISTS ledger_acct ON ledger(account, at);
    CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, code TEXT NOT NULL, ended INTEGER NOT NULL, rec TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS matches_code ON matches(code, ended);
    CREATE TABLE IF NOT EXISTS awards (match TEXT NOT NULL, account TEXT NOT NULL, PRIMARY KEY (match, account));
    CREATE TABLE IF NOT EXISTS maps (id TEXT PRIMARY KEY, account TEXT NOT NULL, name TEXT NOT NULL, status TEXT NOT NULL,
      data TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS maps_acct ON maps(account);
  `);
  try { db.exec('ALTER TABLE maps ADD COLUMN note TEXT'); } catch (_) {}   // why a map was rejected
  const q = sql => db.prepare(sql);
  const S = {
    acctById: q('SELECT * FROM accounts WHERE id = ?'),
    acctByExt: q('SELECT * FROM accounts WHERE ext = ?'),
    acctInsert: q('INSERT INTO accounts (id, kind, ext, edition, name, state, ver, created) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'),
    acctSave: q('UPDATE accounts SET state = ?, ver = ver + 1 WHERE id = ? AND ver = ?'),
    acctName: q('UPDATE accounts SET name = ? WHERE id = ?'),
    acctLink: q('UPDATE accounts SET kind = ?, ext = ? WHERE id = ? AND ext IS NULL'),
    sessInsert: q('INSERT INTO sessions (hash, account, created, seen) VALUES (?, ?, ?, ?)'),
    sessGet: q('SELECT * FROM sessions WHERE hash = ?'),
    sessSeen: q('UPDATE sessions SET seen = ? WHERE hash = ?'),
    sessDrop: q('DELETE FROM sessions WHERE seen < ?'),
    ledger: q('INSERT INTO ledger (account, at, what, d_cr, d_sol, d_xp, detail) VALUES (?, ?, ?, ?, ?, ?, ?)'),
    ledgerSince: q("SELECT COUNT(*) AS n, MAX(at) AS last FROM ledger WHERE account = ? AND what = ? AND at >= ?"),
    matchPut: q('INSERT OR REPLACE INTO matches (id, code, ended, rec) VALUES (?, ?, ?, ?)'),
    matchByCode: q('SELECT rec FROM matches WHERE code = ? ORDER BY ended DESC LIMIT 1'),
    matchRecent: q('SELECT id, code, ended, rec FROM matches ORDER BY ended DESC LIMIT 30'),
    award: q('INSERT OR IGNORE INTO awards (match, account) VALUES (?, ?)'),
    mapPut: q('INSERT OR REPLACE INTO maps (id, account, name, status, data, created, updated) VALUES (?, ?, ?, ?, ?, COALESCE((SELECT created FROM maps WHERE id = ?), ?), ?)'),
    mapsMine: q('SELECT id, name, status, note, created, updated FROM maps WHERE account = ? ORDER BY updated DESC'),
    mapCount: q('SELECT COUNT(*) AS n FROM maps WHERE account = ?'),
    mapGet: q('SELECT * FROM maps WHERE id = ?'),
  };
  return { db, S, close: () => db.close() };
}
module.exports = { openStore };
