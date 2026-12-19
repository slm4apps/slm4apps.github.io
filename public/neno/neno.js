(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Reveal on scroll. Without IntersectionObserver or with reduced motion everything is shown at once.
  var els = [].slice.call(document.querySelectorAll('.reveal, pre.code'));
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        if (el.matches('pre.code')) [].forEach.call(el.querySelectorAll('.ln'), function (l, i) { l.style.transitionDelay = (i * 90) + 'ms'; });
        io.unobserve(el);
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    document.documentElement.classList.remove('js');
  }

  // Availability of the live demos. demo-shim.js picks, per demo, the primary, the browser (the Neno program runs in the page) or the backup host.
  var cfg = window.NENO_API || {};
  var cards = [].slice.call(document.querySelectorAll('[data-app]'));
  var note = document.getElementById('offline-note');
  var pending = 0, live = 0;
  function show(card, ok, mode) {
    var pill = card.querySelector('.pill');
    var btn = card.querySelector('[data-open]');
    pill.setAttribute('data-state', ok ? 'live' : 'offline');
    pill.textContent = ok ? (mode === 'browser' ? 'Runs in your browser' : 'Live now') : 'Demo offline';
    if (btn) {
      if (ok) {
        var base = String(cfg[card.getAttribute('data-app')] || '').replace(/\/+$/, '');
        btn.href = btn.getAttribute('data-self') === 'true' && mode !== 'browser' ? base + '/' : (btn.getAttribute('data-site') || '/neno/demos/' + card.getAttribute('data-app') + '/');
        btn.removeAttribute('aria-disabled');
      } else {
        btn.setAttribute('aria-disabled', 'true');
        btn.removeAttribute('href');
      }
    }
    if (ok) live++;
    if (--pending === 0 && note) note.hidden = live > 0;
  }
  // Wait for demo-shim.js to choose where each demo runs. A demo in the browser needs no probe: its server is a file in this site.
  // Each card is settled as soon as its own demo has chosen a host, so a slow backup start does not hold up the other cards.
  pending = cards.length;
  cards.forEach(function (card) {
    var app = card.getAttribute('data-app');
    (window.nenoResolve ? window.nenoResolve(app) : Promise.resolve()).then(function () {
      var mode = (window.NENO_MODE || {})[app];
      if (mode === 'browser') { show(card, true, mode); return; }
      var base = cfg[app];
      if (!base || !window.nenoProbe) { show(card, false); return; }
      window.nenoProbe(base).then(function (ok) { show(card, ok, mode); });
    });
  });
})();

// Theme toggle: one icon button. It shows the other theme's icon and switches between Night and Day; the choice is kept in this browser.
(function () {
  var root = document.documentElement, btn = document.querySelector('[data-theme-toggle]');
  if (!btn) return;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  function current() { return root.dataset.theme || (mq && mq.matches ? 'light' : 'dark'); }
  function show() {
    var dark = current() === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.setAttribute('aria-label', dark ? 'Night theme, switch to Day' : 'Day theme, switch to Night');
    btn.title = dark ? 'Switch to Day' : 'Switch to Night';
  }
  btn.addEventListener('click', function () {
    var t = current() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('neno-theme', t); } catch (e) {}
    show();
  });
  if (mq && mq.addEventListener) mq.addEventListener('change', show);
  show();
})();
