/* MODLENTA — shell: language, menu, header state, reveal, magnetic buttons. */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'modlenta-lang';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- language ---------- */
  var nodes = null;
  function collect() {
    nodes = [].slice.call(document.querySelectorAll('[data-en]'));
  }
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
    var title = lang === 'ar'
      ? 'مودلينتا — شركة تكنولوجيا إبداعية'
      : 'MODLENTA — Creative technology company';
    document.title = title;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }
  var saved = 'en';
  try { saved = localStorage.getItem(KEY) || 'en'; } catch (e) {}
  if (saved === 'ar') paint('ar');
  else paint('en');
  var enBtn = document.getElementById('lang-en');
  var arBtn = document.getElementById('lang-ar');
  if (enBtn) enBtn.addEventListener('click', function () { paint('en'); });
  if (arBtn) arBtn.addEventListener('click', function () { paint('ar'); });

  /* ---------- header ---------- */
  var hdr = document.getElementById('hdr');
  var last = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.setAttribute('data-solid', y > 24 ? 'true' : 'false');
    last = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero fade: nothing sits half-cut under the header ---------- */
  var heroIn = document.querySelector('.hero__in');
  var heroScroll = document.querySelector('.hero__scroll');
  var heroHero = document.querySelector('.hero');
  if (heroIn && heroHero && !reduce) {
    var fade = function () {
      var y = window.scrollY || window.pageYOffset;
      var k = Math.max(0, Math.min(1, 1 - y / 340));
      heroIn.style.opacity = k;
      if (heroScroll) heroScroll.style.opacity = k;
      heroHero.style.setProperty('--heroFade', k);
    };
    window.addEventListener('scroll', fade, { passive: true });
    fade();
  }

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
        if (en.isIntersecting) {
          en.target.setAttribute('data-in', 'true');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revs.forEach(function (el) { io.observe(el); });
  }

  /* ---------- magnetic buttons ---------- */
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    [].slice.call(document.querySelectorAll('.btn')).forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = 'translate(' + (dx * 6).toFixed(2) + 'px,' + (dy * 4).toFixed(2) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
})();
