// Replays a finished multiplayer match from its public record and checks that it comes out the same.
//   node tools/verify.js https://your-server/api/match/CODE      (or a saved .json file)
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const { createSim } = require(path.join(__dirname, '..', 'server', 'sim'));
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');

function replay(rec) {
  const seed = sha256(rec.serverSeed + ':' + rec.clientSeeds.join(','));
  const sim = createSim(seed);
  sim.limit = rec.limitMs;
  // The seed picks from the pool the match record lists (built-in maps plus approved community maps); a private room on a chosen map has no pool.
  const maps = sim.maps(), pool = rec.mapPool || (rec.custom ? [rec.map] : maps), map = pool[parseInt(seed.slice(0, 8), 16) % pool.length];
  sim.setup(rec.names.length, rec.names, rec.cols, rec.custom ? maps[0] : map, rec.custom || null);
  for (const [pid, i] of rec.spawns) sim.spawn(pid, i);
  sim.begin();
  let k = 0;
  for (let t = 0; t < rec.ticks; t++) {
    while (k < rec.cmds.length && rec.cmds[k][0] === t) { sim.cmd(rec.cmds[k][1], rec.cmds[k][2]); k++; }
    sim.step();
  }
  return { seed, map, hash: sim.hash(), over: sim.over(), results: sim.results() };
}

async function main() {
  const src = process.argv[2];
  if (!src) { console.log('usage: node tools/verify.js <url or file>'); process.exit(2); }
  const rec = /^https?:/.test(src) ? await fetch(src).then(r => r.json()) : JSON.parse(fs.readFileSync(src, 'utf8'));
  if (!rec.serverSeed) { console.log('This match has not finished, so its seed is still secret.'); process.exit(2); }
  const checks = [];
  checks.push(['The seed the server revealed matches the hash it showed before the match', sha256(rec.serverSeed) === rec.commit]);
  const out = replay(rec);
  checks.push(['The map is the one the seed picks (' + out.map + ')', out.map === rec.map]);
  checks.push(['Replaying every recorded click gives the same final state (' + out.hash + ')', out.hash === rec.hash]);
  checks.push(['The same winner comes out', (out.over ? out.over.leader : -1) === rec.leader]);
  for (const [label, ok] of checks) console.log((ok ? 'PASS  ' : 'FAIL  ') + label);
  if (rec.truncated) console.log('NOTE  This match had more commands than the record keeps, so a full replay is not possible.');
  if (rec.dev) console.log('NOTE  This match was played on a test server with the gold shortcut on, so the replay may not match.');
  process.exit(checks.every(c => c[1]) ? 0 : 1);
}
if (require.main === module) main(); else module.exports = { replay };
