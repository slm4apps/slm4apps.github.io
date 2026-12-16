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

// Theme buttons: Night and Day. A second press on the chosen one goes back to the system setting.
(function () {
  var root = document.documentElement, btns = [].slice.call(document.querySelectorAll('[data-theme-set]'));
  function show() { btns.forEach(function (b) { var on = root.dataset.theme === b.getAttribute('data-theme-set'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  btns.forEach(function (b) { b.addEventListener('click', function () {
    var t = b.getAttribute('data-theme-set');
    if (root.dataset.theme === t) { delete root.dataset.theme; try { localStorage.removeItem('neno-theme'); } catch (e) {} }
    else { root.dataset.theme = t; try { localStorage.setItem('neno-theme', t); } catch (e) {} }
    show();
  }); });
  show();
})();
