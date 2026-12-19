// Shared by the Neno page and by the demo copies. Reads config.js.
// For each demo it picks where the Neno server runs: the primary first (its /status answers within 2 seconds), then the demo's fallback:
// 'browser' (the real Neno program runs inside this page, see /neno/run/neno-run.js and /neno/sw.js) or 'backup' (the backup server).
// window.nenoResolve(app) -> Promise of 'primary' | 'backup' | 'browser' | 'offline'; window.NENO_API[app] then holds the address to use.
(function () {
  var hosts = window.NENO_HOSTS || {}, apps = window.NENO_APPS || {}, first = window.NENO_FIRST || {}, fallback = window.NENO_FALLBACK || {};
  var cfg = window.NENO_API = window.NENO_API || {};
  var mode = window.NENO_MODE = window.NENO_MODE || {};
  var BROWSER_PATH = '/neno/_run/';
  function clean(b) { return String(b || '').replace(/\/+$/, ''); }
  function placeholder(b) { return !b || /BACKUP_HOST/.test(b); }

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

  // The primary is asked once per page; its /status has to answer with CORS headers (an "offline" page does not count).
  var primaryAnswer = null;
  function primaryUp() {
    if (primaryAnswer) return primaryAnswer;
    primaryAnswer = new Promise(function (resolve) {
      if (!hosts.primary) return resolve(false);
      var ctl = new AbortController();
      var t = setTimeout(function () { ctl.abort(); }, 2000);
      fetch(clean(hosts.primary) + '/status', { cache: 'no-store', signal: ctl.signal })
        // The answer is the per-demo state ({"apps":{"todo":"up"|"down",...}}): a demo marked down on the primary falls back.
        .then(function (r) { clearTimeout(t); if (!r.ok) return resolve(false); return r.json().then(function (j) { resolve((j && j.apps) || {}); }, function () { resolve(false); }); })
        .catch(function () { clearTimeout(t); resolve(false); });
    });
    return primaryAnswer;
  }
  // The backup scales to zero: the first request after a quiet time takes about 45 seconds. Wait up to 70 seconds, and say so on the page.
  function wakeBackup(base) {
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 70000);
    var showNote = function () {
      if (document.getElementById('neno-waking')) return;
      var d = document.createElement('div');
      d.id = 'neno-waking'; d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;max-width:calc(100vw - 24px);padding:.45rem .8rem;border-radius:999px;background:#15130F;color:#F6F1E7;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)';
      d.textContent = 'Starting the backup server\u2026 this can take up to a minute the first time.';
      document.body.appendChild(d);
    };
    if (document.body) showNote(); else document.addEventListener('DOMContentLoaded', showNote);
    var hide = function () { var d = document.getElementById('neno-waking'); if (d) d.remove(); document.removeEventListener('DOMContentLoaded', showNote); };
    return fetch(base + '/health', { mode: 'no-cors', cache: 'no-store', signal: ctl.signal })
      .then(function () { clearTimeout(t); hide(); return true; })
      .catch(function () { clearTimeout(t); hide(); return false; });
  }
  function browserOk() { return typeof BigInt === 'function' && typeof Uint32Array === 'function' && typeof fetch === 'function'; }
  function use(app, m, base) { mode[app] = m; cfg[app] = base; return m; }
  var resolved = {};
  window.nenoResolve = function (app) {
    if (resolved[app]) return resolved[app];
    var viaBrowser = function () { return browserOk() ? use(app, 'browser', BROWSER_PATH + app) : use(app, 'offline', ''); };
    var viaBackup = function () {
      var bp = window.NENO_BACKUP_APPS || {};
      var path = bp.hasOwnProperty(app) ? bp[app] : apps[app];
      if (placeholder(hosts.backup) || path === undefined) return use(app, 'offline', '');
      var base = clean(hosts.backup) + path;
      return wakeBackup(base).then(function (ok) { return ok ? use(app, 'backup', base) : use(app, 'offline', ''); });
    };
    var after = function () { return fallback[app] === 'backup' ? viaBackup() : viaBrowser(); };
    resolved[app] = first[app] === 'browser' ? Promise.resolve(viaBrowser())
      : primaryUp().then(function (up) { return up && up[app] === 'up' && apps[app] ? use(app, 'primary', clean(hosts.primary) + apps[app]) : after(); });
    return resolved[app];
  };
  // all demos of the page that lists them
  window.nenoHostReady = Promise.resolve('none');
  var me = document.currentScript;
  var app = me && me.getAttribute('data-app');
  var apps2 = Object.keys(first);
  window.nenoHostReady = app ? window.nenoResolve(app) : Promise.all(apps2.map(window.nenoResolve)).then(function () { return 'all'; });
  if (!app) return;

  // ---- the program inside the page --------------------------------------------------------------------------------------------------------
  // Transport 1: the service worker answers /neno/_run/<app>/... . Transport 2 (no service worker, a private window): the page runs the program itself.
  var transport = null;
  function loadScript(src) {
    return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  }
  function transportReady() {
    if (transport) return transport;
    transport = new Promise(function (resolve) {
      var sw = navigator.serviceWorker;
      if (!sw || !window.isSecureContext) return resolve('page');
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      setTimeout(function () { finish(sw.controller ? 'sw' : 'page'); }, 4000);
      sw.register('/neno/sw.js', { scope: '/neno/' }).then(function () { return sw.ready; }).then(function () {
        if (sw.controller) return finish('sw');
        sw.addEventListener('controllerchange', function () { finish('sw'); });
        setTimeout(function () { finish(sw.controller ? 'sw' : 'page'); }, 1500);
      }).catch(function () { finish('page'); });
    }).then(function (t) {
      if (t === 'sw') return t;
      return loadScript('/neno/run/neno-run.js').then(function () { return loadScript('/neno/run/neno-host.js'); }).then(function () { return 'page'; });
    });
    return transport;
  }
  var PROGRAMS = { todo: '/neno/run/daily.elf', petstore: '/neno/run/paws.elf', guestbook: '/neno/run/guestbook.elf', notes: '/neno/run/jot.elf' };
  function viaPage(path, init) {
    init = init || {};
    var headers = [], h = new Headers(init.headers || {});
    h.forEach(function (v, k) { headers.push([k, v]); });
    var body = init.body == null ? null : (typeof init.body === 'string' ? new TextEncoder().encode(init.body) : init.body);
    return NenoHost.serve(app, PROGRAMS[app], (init.method || 'GET').toUpperCase(), path, headers, body).then(function (res) {
      var hh = new Headers();
      res.headers.forEach(function (kv) { var k = kv[0].toLowerCase(); if (k !== 'connection' && k !== 'content-length') hh.append(kv[0], kv[1]); });
      hh.set('x-neno-insns', String(res.insns)); hh.set('x-neno-ms', String(res.ms)); hh.set('x-neno-host', 'browser');
      var nobody = res.status === 204 || res.status === 205 || res.status === 304;
      return new Response(nobody ? null : res.body, { status: res.status, statusText: res.statusText, headers: hh });
    });
  }
  var realFetch = window.fetch.bind(window);
  function browserFetch(path, init) {
    return transportReady().then(function (t) {
      var p = t === 'sw' ? realFetch(BROWSER_PATH + app + path, init) : viaPage(path, init);
      return p.then(function (r) { window.NENO_LAST = { insns: +r.headers.get('x-neno-insns') || 0, ms: +r.headers.get('x-neno-ms') || 0, transport: t }; window.dispatchEvent(new Event('neno-served')); return r; });
    });
  }
  window.nenoReset = function () {
    return transportReady().then(function (t) { return t === 'sw' ? realFetch(BROWSER_PATH + app + '/_reset', { method: 'POST' }) : NenoHost.reset(app); });
  };

  // Demo copies call /api/... and /go/... with relative paths; send them to the chosen server.
  window.fetch = function (input, init) {
    if (typeof input === 'string' && (input.indexOf('/api') === 0 || input.indexOf('/go/') === 0)) {
      return window.nenoHostReady.then(function () {
        if (mode[app] === 'browser') return browserFetch(input, init);
        return realFetch(cfg[app] ? clean(cfg[app]) + input : input, init);
      });
    }
    return realFetch(input, init);
  };
  function banner(text) {
    if (document.getElementById('neno-offline')) return;
    var d = document.createElement('div');
    d.id = 'neno-offline';
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;max-width:calc(100vw - 24px);padding:.45rem .8rem;border-radius:999px;background:#15130F;color:#F6F1E7;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)';
    d.innerHTML = text || 'The live demo is offline right now. This page needs its Neno server. <a style="color:#FF5A1F" href="/neno/#demos">Read the walkthrough</a>';
    document.body.appendChild(d);
  }
  // A small note, bottom left, when the server runs in this browser.
  function note() {
    if (document.querySelector('[data-neno-own-notice]') || document.getElementById('neno-here')) return;
    var d = document.createElement('div');
    d.id = 'neno-here';
    d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99998;max-width:calc(100vw - 24px);padding:.45rem .8rem;border-radius:999px;background:#15130F;color:#F6F1E7;font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.3)';
    d.innerHTML = 'This demo\u2019s Neno server runs in your browser. Data stays on this device. <a href="#" id="neno-reset" style="color:#FF5A1F">Reset</a> \u00b7 <a style="color:#FF5A1F" href="/neno/#demos">How</a>';
    document.body.appendChild(d);
    document.body.style.paddingBottom = 'calc(' + (getComputedStyle(document.body).paddingBottom || '0px') + ' + 3.5rem)';   // keep the last lines of the page clear of the note
    document.getElementById('neno-reset').addEventListener('click', function (e) { e.preventDefault(); window.nenoReset().then(function () { location.reload(); }); });
  }
  // The demo copies build their short links from location.origin when the address is not known yet at start (it is only known once the host
  // has answered). Point those links at the host that really serves /go/<code>: the visible text, the href and the Copy button.
  function fixGoLinks(base) {
    var origin = location.origin, fromText = origin + '/go/', toText = clean(base) + '/go/';
    if (!base || toText.indexOf(fromText) === 0) return;
    function fix(s) { return String(s).split(fromText).join(toText); }
    function scan() {
      var as = document.querySelectorAll('a[href^="/go/"]');
      for (var i = 0; i < as.length; i++) as[i].setAttribute('href', clean(base) + as[i].getAttribute('href'));
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (n.nodeValue.indexOf(fromText) >= 0) n.nodeValue = fix(n.nodeValue);
    }
    try {
      var cb = navigator.clipboard;
      if (cb && cb.writeText) { var write = cb.writeText.bind(cb); Object.defineProperty(cb, 'writeText', { configurable: true, value: function (t) { return write(fix(t)); } }); }
    } catch (e) {}
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href'] });
    scan();
  }
  function check() {
    window.nenoHostReady.then(function (m) {
      if ((m === 'primary' || m === 'backup') && cfg[app]) fixGoLinks(cfg[app]);
      if (m === 'offline') return banner();
      if (m === 'browser') return note();
      if (m === 'backup') return;
      return window.nenoProbe(cfg[app]).then(function (ok) { if (!ok) banner(); });
    });
  }
  if (document.body) check(); else document.addEventListener('DOMContentLoaded', check);
})();
