/* MODLENTA v3 — shell: language, nav, reveal, wordmark fit. */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'modlenta-lang';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  var nodes = null;
  function collect() { nodes = [].slice.call(document.querySelectorAll('[data-en]')); }
  function paint(lang) {
    if (!nodes) collect();
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + lang);
      if (v != null) nodes[i].innerHTML = v;
    }
    var en = document.getElementById('lang-en');
    var ar = document.getElementById('lang-ar');
    if (en) en.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    if (ar) ar.setAttribute('aria-pressed', lang === 'ar' ? 'true' : 'false');
    document.title = lang === 'ar' ? 'مودلينتا — شركة تكنولوجيا إبداعية' : 'MODLENTA — Creative technology company';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    fitSoon();
    setTimeout(fitWordmark, 160);
    setTimeout(fitWordmark, 520);
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }
  var saved = 'en';
  try { saved = localStorage.getItem(KEY) || 'en'; } catch (e) {}
  paint(saved === 'ar' ? 'ar' : 'en');
  var enBtn = document.getElementById('lang-en');
  var arBtn = document.getElementById('lang-ar');
  if (enBtn) enBtn.addEventListener('click', function () { paint('en'); });
  if (arBtn) arBtn.addEventListener('click', function () { paint('ar'); });

  /* ---------- wordmark: always spans the viewport ---------- */
  var wm = document.querySelector('[data-fit]');
  function fitWordmark() {
    if (!wm) return;
    var host = wm.parentNode;
    var cs = getComputedStyle(wm);
    var pad = parseFloat(cs.paddingInlineStart) || 0;
    var avail = host.clientWidth - pad * 2;
    if (avail < 160) return;
    wm.style.fontSize = '200px';
    var range = document.createRange();
    range.selectNodeContents(wm);
    var w = range.getBoundingClientRect().width;
    range.detach && range.detach();
    if (!w) { wm.style.fontSize = ''; return; }
    var size = Math.min(200 * (avail / w), avail * 0.62);
    wm.style.fontSize = size.toFixed(2) + 'px';
  }
  function fitSoon() { requestAnimationFrame(function () { fitWordmark(); }); }
  fitSoon();
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fitSoon); }
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(fitWordmark, 140);
  });

  /* ---------- nav ---------- */
  var hdr = document.getElementById('hdr');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.setAttribute('data-solid', y > 18 ? 'true' : 'false');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.setAttribute('data-open', 'false');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- reveal ---------- */
  var revs = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    revs.forEach(function (el) { el.setAttribute('data-in', 'true'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.setAttribute('data-in', 'true'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revs.forEach(function (el) { io.observe(el); });
  }
})();
