/* Shared footer of the slm4apps projects: "slm4apps" and a link to each project site.
 * Include it from https://slm4apps.github.io/brand/footer.js on every project page:
 *   <link rel="stylesheet" href="https://slm4apps.github.io/brand/footer.css" />
 *   <div class="s4a-footer" data-s4a-footer data-current="neno"> ...the same links as plain HTML... </div>
 *   <script src="https://slm4apps.github.io/brand/footer.js" defer></script>
 * The plain HTML copy is what shows without JavaScript (or when this file cannot be loaded). This script redraws every
 * [data-s4a-footer] element from the one list below, so a new project is added here and nowhere else. data-current="<id>"
 * marks the project of the page. With no [data-s4a-footer] element on the page it adds one at the end of <body>.
 * No trackers, no cookies, no requests other than the stylesheet next to this file.
 */
(function () {
  var PROJECTS = [
    ['neno', 'Neno', '/neno/'],
    ['maris3d', 'Maris3D', '/maris3d/'],
    ['terraville', 'Terraville', '/terraville/'],
    ['scenebench', 'SceneBench', '/scenebench/']
  ];
  var me = document.currentScript;
  var origin = 'https://slm4apps.github.io';
  try { if (me && me.src) origin = new URL(me.src, location.href).origin; } catch (e) {}

  function draw(el) {
    var cur = el.getAttribute('data-current') || '';
    var line = document.createElement('p');
    line.className = 's4a-line';
    function link(href, text, id, cls) {
      var a = document.createElement('a');
      a.href = origin + href; a.textContent = text;
      if (cls) a.className = cls;
      if (id && id === cur) a.setAttribute('aria-current', 'page');
      return a;
    }
    function sep() { var s = document.createElement('span'); s.className = 's4a-sep'; s.setAttribute('aria-hidden', 'true'); s.textContent = '\u00b7'; return s; }
    line.appendChild(link('/', 'slm4apps', cur === 'slm4apps' ? 'slm4apps' : '', 's4a-brand'));
    PROJECTS.forEach(function (p) { line.appendChild(sep()); line.appendChild(link(p[2], p[1], p[0])); });
    el.textContent = '';
    el.appendChild(line);
  }

  function run() {
    if (!document.querySelector('link[href$="/brand/footer.css"]') && me && me.src) {
      var css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = me.src.replace(/footer\.js(\?.*)?$/, 'footer.css');
      document.head.appendChild(css);
    }
    var els = document.querySelectorAll('[data-s4a-footer]');
    if (!els.length) {
      var f = document.createElement('footer');
      f.className = 's4a-footer'; f.setAttribute('data-s4a-footer', '');
      document.body.appendChild(f);
      els = [f];
    }
    for (var i = 0; i < els.length; i++) draw(els[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
