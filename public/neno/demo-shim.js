// Shared by the Neno page and by the demo copies. Reads window.NENO_API (config.js).
(function () {
  var cfg = window.NENO_API || {};
  function clean(b) { return String(b || '').replace(/\/+$/, ''); }
  // Resolves true when the server answers at all within 3 seconds, false otherwise.
  // Asks for <base>/health. 'no-cors' lets us tell "server reachable" from "nothing there" without CORS headers.
  window.nenoProbe = function (base) {
    base = clean(base);
    if (!base) return Promise.resolve(false);
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 3000);
    return fetch(base + '/health', { mode: 'no-cors', cache: 'no-store', signal: ctl.signal })
      .then(function () { clearTimeout(t); return true; })
      .catch(function () { clearTimeout(t); return false; });
  };
  var me = document.currentScript;
  var app = me && me.getAttribute('data-app');
  if (!app) return;
  var base = clean(cfg[app]);
  // Demo copies call /api/... and /go/... with relative paths; send them to the phone instead.
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    if (base && typeof input === 'string' && (input.indexOf('/api') === 0 || input.indexOf('/go/') === 0)) input = base + input;
    return realFetch(input, init);
  };
  function banner() {
    if (document.getElementById('neno-offline')) return;
    var d = document.createElement('div');
    d.id = 'neno-offline';
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;padding:.6rem 1rem;background:#15130F;color:#F6F1E7;font:600 14px/1.4 system-ui,sans-serif;text-align:center;border-bottom:2px solid #FF5A1F';
    d.innerHTML = 'The live demo is offline right now. This page needs its Neno server. <a style="color:#FF5A1F" href="/neno/#demos">Read the walkthrough</a>';
    document.body.appendChild(d);
  }
  function check() { window.nenoProbe(base).then(function (ok) { if (!ok) banner(); }); }
  if (document.body) check(); else document.addEventListener('DOMContentLoaded', check);
})();
