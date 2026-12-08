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

  /* ---- son sürüm rozeti (GitHub Releases) ---- */
  var releaseLink = document.getElementById('latest-release');
  if (releaseLink) {
    var releaseVersion = document.getElementById('latest-release-version');
    var releaseCacheKey = 'uptimebot:latest-release';
    var releaseTtl = 60 * 60 * 1000; /* 1 saat: GitHub API anonim limiti 60/saat */
    var renderRelease = function (tag, url) {
      if (!tag) return;
      if (releaseVersion) releaseVersion.textContent = tag;
      if (url) releaseLink.href = url;
      releaseLink.title = 'GitHub Releases · ' + tag;
    };
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(releaseCacheKey) || 'null'); } catch (e) {}
    if (cached && cached.tag) {
      renderRelease(cached.tag, cached.url);
      releaseLink.setAttribute('data-source', 'cache');
    }
    var cachedFresh = cached && cached.ts && (Date.now() - cached.ts < releaseTtl);
    if (!cachedFresh && window.fetch) {
      fetch('https://api.github.com/repos/sewox/uptimebot/releases/latest')
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function (data) {
          if (!data || !data.tag_name) return;
          renderRelease(data.tag_name, data.html_url);
          releaseLink.setAttribute('data-source', 'live');
          try {
            localStorage.setItem(releaseCacheKey, JSON.stringify({ tag: data.tag_name, url: data.html_url, ts: Date.now() }));
          } catch (e) {}
        })
        .catch(function () {
          if (!cached || !cached.tag) releaseLink.setAttribute('data-source', 'fallback');
        });
    }
  }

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
