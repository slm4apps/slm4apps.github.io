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

  // Availability probe for the live demos. Addresses come from /neno/config.js.
  var cfg = window.NENO_API || {};
  var cards = [].slice.call(document.querySelectorAll('[data-app]'));
  var note = document.getElementById('offline-note');
  var pending = 0, live = 0;
  function show(card, ok) {
    var pill = card.querySelector('.pill');
    var btn = card.querySelector('[data-open]');
    pill.setAttribute('data-state', ok ? 'live' : 'offline');
    pill.textContent = ok ? 'Live now' : 'Demo offline';
    if (btn) {
      if (ok) {
        var base = String(cfg[card.getAttribute('data-app')] || '').replace(/\/+$/, '');
        btn.href = btn.getAttribute('data-self') === 'true' ? base + '/' : btn.getAttribute('data-site');
        btn.removeAttribute('aria-disabled');
      } else {
        btn.setAttribute('aria-disabled', 'true');
        btn.removeAttribute('href');
      }
    }
    if (ok) live++;
    if (--pending === 0 && note) note.hidden = live > 0;
  }
  cards.forEach(function (card) {
    var base = cfg[card.getAttribute('data-app')];
    pending++;
    if (!base || !window.nenoProbe) { show(card, false); return; }
    window.nenoProbe(base).then(function (ok) { show(card, ok); });
  });
})();
