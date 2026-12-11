/* UptimeBot tanıtım sayfası — küçük yardımcılar: tema, dil, galeri sekmeleri, kopyala. Dış bağımlılık yok. */
(function () {
  var root = document.documentElement;
  var I18N = window.I18N || {};

  /* ---- dil ---- */
  function t(dict, key) { return dict && dict[key] !== undefined ? dict[key] : null; }
  function applyLang(lang) {
    var dict = I18N[lang]; if (!dict) return;
    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(dict, el.getAttribute('data-i18n')); if (v !== null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var p = pair.split(':'), v = t(dict, p[1]); if (v !== null) el.setAttribute(p[0], v);
      });
    });
    var title = t(dict, 'meta.title'); if (title) document.title = title;
  }
  var langs = Object.keys(I18N), lang = 'tr';
  try {
    var q = new URLSearchParams(location.search).get('lang');
    lang = (q && I18N[q]) ? q : (localStorage.getItem('lang') || 'tr');
  } catch (e) {}
  if (!I18N[lang]) lang = 'tr';
  applyLang(lang);
  var sel = document.getElementById('lang');
  if (sel && langs.length > 1) {
    langs.forEach(function (l) { var o = document.createElement('option'); o.value = l; o.textContent = l.toUpperCase(); if (l === lang) o.selected = true; sel.appendChild(o); });
    sel.hidden = false;
    sel.addEventListener('change', function () { try { localStorage.setItem('lang', sel.value); } catch (e) {} applyLang(sel.value); });
  }

  /* ---- tema ---- */
  var btn = document.getElementById('theme-toggle');
  function isDark() {
    var a = root.getAttribute('data-theme');
    return a ? a === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  if (btn) btn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---- galeri sekmeleri ---- */
  var gallery = document.getElementById('gallery');
  if (gallery) {
    var tabs = [].slice.call(gallery.querySelectorAll('[role=tab]'));
    var panels = [].slice.call(gallery.querySelectorAll('.shot'));
    gallery.classList.add('js');
    var select = function (i, focus) {
      tabs.forEach(function (tb, j) { tb.setAttribute('aria-selected', j === i ? 'true' : 'false'); tb.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) { p.classList.toggle('active', j === i); });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (tb, i) {
      tb.addEventListener('click', function () { select(i); });
      tb.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
        if (e.key === 'Home') n = 0; if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    select(0);
  }

  /* ---- son sürüm rozeti ----
     Statik metin: index.html içindeki fallback sürüm her release'te
     güncellenir. İstemci tarafında GitHub API çağrısı yapılmaz; eski
     localStorage cache'i veya API rate limit'i rozeti bayatlatıyordu. */

  /* ---- kopyala ---- */
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var code = b.parentNode.querySelector('code').innerText;
      var done = function () {
        var old = b.textContent; var d = (I18N[root.lang] || I18N.tr || {})['install.copied'] || old;
        b.textContent = d; setTimeout(function () { b.textContent = (I18N[root.lang] || I18N.tr || {})['install.copy'] || old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(done, function () {}); }
      else { var ta = document.createElement('textarea'); ta.value = code; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
    });
  });
})();
