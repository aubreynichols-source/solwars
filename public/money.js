// Shared by the Deposit and Withdraw pages: account session, real-SOL API calls and wallet linking.
window.MFM = (function () {
  const LS = 'mf_acct'; let tok = null; try { tok = localStorage.getItem(LS); } catch (_) {}
  async function raw(path, body, method) {
    const h = {}; if (body !== undefined) h['Content-Type'] = 'application/json'; if (tok) h.Authorization = 'Bearer ' + tok;
    let r; try { r = await fetch('/api' + path, { method: method || (body !== undefined ? 'POST' : 'GET'), headers: h, body: body !== undefined ? JSON.stringify(body) : undefined }); }
    catch (_) { return { s: 0, j: { r: 'Could not reach SolFront. Check your connection.' } }; }
    let j = {}; try { j = await r.json(); } catch (_) {} return { s: r.status, j };
  }
  // every money action belongs to an account; make a guest one if this browser has none yet
  async function ensure() {
    if (tok) { const r = await raw('/me'); if (r.s === 200) return ''; if (r.s === 401) tok = null; else return r.j.r || r.j.error || 'SolFront is busy. Try again.'; }
    const r = await raw('/auth/guest', { edition: 'web' }); if (r.s !== 200 || !r.j.token) return r.j.r || r.j.error || 'Could not start an account.';
    tok = r.j.token; try { localStorage.setItem(LS, tok); } catch (_) {} return '';
  }
  const money = (p, b) => raw('/money' + p, b);
  const msg = r => (r.j && (r.j.r || r.j.error)) || 'Something went wrong. Nothing changed.';
  // lamports are whole numbers; all maths on them stays in BigInt so no SOL is ever lost to rounding
  const sol = l => { const n = BigInt(l || 0), w = n / 1000000000n, f = (n % 1000000000n).toString().padStart(9, '0').replace(/0+$/, ''); return w + (f ? '.' + f : ''); };
  const toLam = t => { const m = /^(\d*)(?:[.,](\d{0,9}))?$/.exec(String(t).trim()); if (!m || (!m[1] && !m[2])) return null; return BigInt(m[1] || '0') * 1000000000n + BigInt(((m[2] || '') + '000000000').slice(0, 9)); };
  const b64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
  // prove this wallet is yours: sign a short message (free, nothing is sent on chain)
  async function link(provider, addr) {
    const me = await money('/me'); if (me.s === 200 && me.j.wallet === addr) return '';
    const st = await money('/link/start', {}); if (st.s !== 200) return msg(st);
    let out; try { out = await provider.signMessage(new TextEncoder().encode(st.j.message), 'utf8'); } catch (e) { return /reject|denied|cancel/i.test(String(e && e.message)) ? 'You declined the wallet check. Nothing was sent.' : 'Your wallet could not sign the check.'; }
    const sig = out && out.signature ? out.signature : out; if (!sig || !sig.length) return 'Your wallet could not sign the check.';
    const r = await money('/link', { pubkey: addr, signature: b64(sig) }); return r.s === 200 ? '' : msg(r);
  }
  async function chip() { const r = await money('/me'); if (r.s === 200) { const e = document.querySelector('.bal'); if (e) e.textContent = (+sol(r.j.lamports)).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + ' SOL'; } return r; }
  return { ensure, money, msg, sol, toLam, link, chip };
})();
