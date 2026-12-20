/* UI: language, header contrast, reveals, marquee. */
(function () {
  'use strict';

  var root = document.documentElement;
  var STORE = 'me-lang';

  /* ---------- language ---------- */
  function applyLang(lang) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var v = nodes[i].getAttribute('data-' + lang);
      if (v) nodes[i].textContent = v;
    }
    var slice = document.querySelector('.slice');
    if (slice) slice.setAttribute('data-text', slice.getAttribute('data-' + lang) || '');
    try { localStorage.setItem(STORE, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  var saved = 'en';
  try { saved = localStorage.getItem(STORE) || 'en'; } catch (e) {}
  if (saved === 'ar') applyLang('ar');

  var btn = document.getElementById('lang');
  if (btn) {
    btn.addEventListener('click', function () {
      applyLang(root.lang === 'ar' ? 'en' : 'ar');
    });
  }

  /* ---------- header contrast ---------- */
  var hdr = document.getElementById('hdr');
  var darkOn = ['studio', 'work', 'build', 'contact'];
  var marks = [];
  function buildMarks() {
    marks = [];
    var hero = document.getElementById('hero');
    if (hero) marks.push({ el: hero, dark: true });
    darkOn.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) marks.push({ el: el, dark: true });
    });
  }
  var ticking = false;
  function updateHeader() {
    ticking = false;
    if (!hdr) return;
    var probe = 30;
    var dark = false;
    for (var i = 0; i < marks.length; i++) {
      var r = marks[i].el.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { dark = marks[i].dark; break; }
    }
    hdr.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); }
  }, { passive: true });

  /* ---------- reveals ---------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    for (var i = 0; i < rvs.length; i++) io.observe(rvs[i]);
  } else {
    for (var j = 0; j < rvs.length; j++) rvs[j].classList.add('in');
  }

  /* ---------- marquee: duplicate so the loop is seamless ---------- */
  var strip = document.querySelector('.strip__in');
  if (strip && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    strip.innerHTML = strip.innerHTML + strip.innerHTML;
  }

  buildMarks();
  updateHeader();
  window.addEventListener('resize', function () { buildMarks(); updateHeader(); }, { passive: true });
  window.addEventListener('load', function () { buildMarks(); updateHeader(); });
})();
