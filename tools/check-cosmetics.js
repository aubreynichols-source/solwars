// Fairness check for cosmetics. Fails if a nation colour could be mistaken for terrain, an AI nation or another
// colour, or if a territory skin changes a nation's colour so much that it stops reading as that nation.
//   node tools/check-cosmetics.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'pages', 'skins.js'), 'utf8');
global.localStorage = { getItem: () => null, setItem() {} };
const { SKINS, skinCell, skinHull } = new Function(src + ';return {SKINS,skinCell,skinHull}')();
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const dist = (a, b) => { const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); };
const MAP = { 'open land': [47, 60, 92], 'low hills': [57, 70, 103], snowfield: [84, 97, 130], mountain: [72, 84, 116], 'deep water': [8, 13, 24], 'shallow water': [18, 28, 48], shore: [58, 72, 104], 'AI grey 1': [140, 145, 139], 'AI grey 2': [127, 136, 144], 'AI grey 3': [163, 157, 149] };
let bad = 0; const fail = m => { bad++; console.log('FAIL  ' + m); };
// 1. colours vs the map, and vs each other
for (const c of SKINS.color) for (const [n, m] of Object.entries(MAP)) { const d = dist(rgb(c.id), m); if (d < 120) fail(`${c.name} is too close to ${n} (${d.toFixed(0)}, needs 120)`); }
for (let i = 0; i < SKINS.color.length; i++) for (let j = i + 1; j < SKINS.color.length; j++) { const d = dist(rgb(SKINS.color[i].id), rgb(SKINS.color[j].id)); if (d < 90) fail(`${SKINS.color[i].name} and ${SKINS.color[j].name} look alike (${d.toFixed(0)}, needs 90)`); }
// 2. territory skins: the average colour must stay near the nation's colour, and must not drift toward the map
let worst = ['', 0];
for (const sk of SKINS.territory) for (const c of SKINS.color) {
  const base = rgb(c.id), sum = [0, 0, 0]; let n = 0;
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const p = skinCell(sk.id, x, y, base, ((x * 7 + y * 3) % 50) / 50); sum[0] += p[0]; sum[1] += p[1]; sum[2] += p[2]; n++; }
  const mean = sum.map(v => v / n), d = dist(mean, base);
  if (d > worst[1]) worst = [sk.name + ' on ' + c.name, d];
  if (d > 110) fail(`${sk.name} on ${c.name} drifts ${d.toFixed(0)} from the nation colour (limit 110)`);
  for (const [nm, m] of Object.entries(MAP)) if (dist(mean, m) < 80) fail(`${sk.name} on ${c.name} averages out close to ${nm}`);
}
// 3. hull paints must not vanish on water
for (const b of SKINS.boat) { const h = skinHull(b.id); if (h) for (const w of ['deep water', 'shallow water']) if (dist(rgb(h), MAP[w]) < 110) fail(`${b.name} hull is too close to ${w}`); }
console.log(`${SKINS.color.length} colours, ${SKINS.territory.length} territory skins, ${SKINS.boat.length} hull paints checked. Biggest colour drift: ${worst[0]} (${worst[1].toFixed(0)}).`);
console.log(bad ? bad + ' problem(s).' : 'PASS  No cosmetic gives a visibility advantage by these checks.');
process.exit(bad ? 1 : 0);
