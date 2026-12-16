// Tells the server about crashes in the page, and counts a few anonymous funnel steps (no IDs, nothing personal).
// MF.track('play') etc. are called by the game; 'visit' and 'back' are counted here, once per page load / per day.
(function () {
  var base = function () { var s = ''; try { s = localStorage.getItem('mf_server') || ''; } catch (_) {} return (s || window.MF_SERVER || '').replace(/\/$/, ''); };
  var send = function (path, body) {
    var data = JSON.stringify(body);
    try { if (!base() && navigator.sendBeacon && navigator.sendBeacon(path, new Blob([data], { type: 'application/json' }))) return; } catch (_) {}   // same site only; a separate server gets fetch
    try {
      fetch(base() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data, keepalive: true }).catch(function () {});
    } catch (_) {}
  };
  if (!/^https?:$/.test(location.protocol)) return;

  // ---- crash reports: at most 5 per page load ----
  var sent = 0, seen = {};
  function crash(msg, src, line, col, err) {
    msg = String(msg || (err && err.message) || 'Unknown error').slice(0, 300);
    if (/ResizeObserver loop|Script error\.?$/.test(msg)) return;          // browser noise, not our bugs
    var key = msg + '|' + line; if (seen[key] || sent >= 5) return; seen[key] = 1; sent++;
    send('/api/clientlog', { msg: msg, src: String(src || '').slice(0, 200), line: line | 0, col: col | 0, stack: String((err && err.stack) || '').slice(0, 1500),
      page: location.pathname.slice(0, 60), ua: navigator.userAgent.slice(0, 160), w: innerWidth, h: innerHeight });
  }
  addEventListener('error', function (e) { if (e && e.message) crash(e.message, e.filename, e.lineno, e.colno, e.error); });
  addEventListener('unhandledrejection', function (e) { var r = e && e.reason; crash(r && r.message ? r.message : String(r), '', 0, 0, r); });

  // ---- feature switches set on the admin page: pages read window.MF_FLAGS, and a notice shows while one is set ----
  window.MF_FLAGS = window.MF_FLAGS || {};
  // Premium is hidden until the owner switches it on in Admin (its price and perks are not final)
  var pmHide = null; try { pmHide = document.createElement('style'); pmHide.textContent = 'a[href="/premium"],.pm-strip{display:none!important}'; document.documentElement.appendChild(pmHide); } catch (_) {}
  try {
    fetch(base() + '/api/flags', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (f) {
      if (!f) return; window.MF_FLAGS = f;
      if (f.premium && pmHide && pmHide.parentNode) pmHide.parentNode.removeChild(pmHide);
      try { document.dispatchEvent(new CustomEvent('mf-flags', { detail: f })); } catch (_) {}
      if (f.notice && !/^\/admin/.test(location.pathname)) {
        var b = document.createElement('div'); b.setAttribute('role', 'status'); b.textContent = f.notice;
        b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9999;padding:8px 14px;background:#ffd24a;color:#0b1220;font:700 13px/1.3 ui-monospace,monospace;text-align:center';
        (document.body || document.documentElement).appendChild(b);
      }
    }).catch(function () {});
  } catch (_) {}

  // ---- funnel ----
  var once = {};
  window.MF = window.MF || {};
  window.MF.track = function (step) { if (once[step]) return; once[step] = 1; send('/api/ev', { step: step }); };
  try {
    var today = new Date().toISOString().slice(0, 10), first = localStorage.getItem('mf_first_day'), last = localStorage.getItem('mf_last_day');
    if (!first) localStorage.setItem('mf_first_day', today);
    else if (first !== today && last !== today) window.MF.track('back');
    if (last !== today) { localStorage.setItem('mf_last_day', today); window.MF.track('visit'); }   // one visit per visitor per day
  } catch (_) {}
})();
