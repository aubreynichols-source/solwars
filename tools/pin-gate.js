// Turns the PIN screen on every page on or off.   node tools/pin-gate.js off   |   node tools/pin-gate.js on
// The PIN itself is inside tools/pages/gate.html. It only stops casual visitors: the PIN is readable in the page source.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'public'), gate = fs.readFileSync(path.join(__dirname, 'pages', 'gate.html'), 'utf8');
const mode = process.argv[2];
if (!['on', 'off'].includes(mode)) { console.log('usage: node tools/pin-gate.js on|off'); process.exit(2); }
let n = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const p = path.join(dir, f); let s = fs.readFileSync(p, 'utf8'); const had = s.includes('<!--mf-gate-->');
  if (had) { const a = s.indexOf('<!--mf-gate-->'), b = s.indexOf('</script>', a) + '</script>'.length; s = s.slice(0, a) + s.slice(b).replace(/^\n/, ''); }
  if (mode === 'off' && s.includes('<meta name="robots" content="noindex,nofollow">')) { s = s.replace(/<meta name="robots" content="noindex,nofollow">\n?/, ''); if (!had) { fs.writeFileSync(p, s); n++; continue; } }   // public launch: let search engines in
  if (mode === 'on') s = s.replace(/<meta name="robots" content="noindex,nofollow">/, '').replace(/<head>|<meta charset="utf-8">/i, m => m + '\n' + gate.trim());
  if (mode === 'on' || had) { fs.writeFileSync(p, s); n++; }
}
console.log('PIN screen ' + mode + ' on ' + n + ' pages.');
