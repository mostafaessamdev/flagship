/* Scroll film: one pinned stage per scene, motion scrubbed by scroll. */
(function () {
  'use strict';
  var scenes = [].slice.call(document.querySelectorAll('.scene'));
  if (!scenes.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('film-on');

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function out(t) { return 1 - Math.pow(1 - t, 3); }

  function put(el, x, y, rot, sc, op) {
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' +
      (rot ? ' rotate(' + rot.toFixed(2) + 'deg)' : '') +
      (sc !== 1 ? ' scale(' + sc.toFixed(3) + ')' : '');
    if (op !== null && op !== undefined) el.style.opacity = op.toFixed(3);
  }

  var vh = window.innerHeight;

  /* ---- scene one: vertical rise, type stack, phone drifts up and out ---- */
  function sceneOne(sc) {
    var type = sc.querySelector('.s1__type');
    var eyebrow = sc.querySelector('.s1__eyebrow');
    var lines = [].slice.call(sc.querySelectorAll('.s1__h .ln__in'));
    var phone = sc.querySelector('.ph--a');
    var tick = sc.querySelector('.tick__in');
    var cta = sc.querySelector('.s1__cta');
    var bg = sc.querySelector('.bgword');
    var bar = sc.querySelector('.prog i');
    return function (p) {
      var ex = ease(seg(p, 0.66, 0.95));
      if (bg) put(bg, 0, -p * vh * 0.22, 0, 1.06 - p * 0.2, 1 - ex * 0.6);
      lines.forEach(function (el, i) {
        var a = seg(p, 0.02 + i * 0.055, 0.34 + i * 0.055);
        var y = (1 - out(a)) * 108;
        var yExit = -ex * 120;
        put(el, 0, y + yExit, 0, 1, 1);
      });
      if (eyebrow) {
        var e = seg(p, 0, 0.16);
        put(eyebrow, 0, (1 - out(e)) * 26 - ex * 60, 0, 1, e * (1 - ex));
      }
      if (type) type.style.opacity = 1;
      if (phone) {
        var a = out(seg(p, 0.06, 0.46));
        var y = (1 - a) * vh * 0.7 - ex * vh * 0.95;
        put(phone, 0, y, (1 - a) * 9 - ex * 10, 0.94 + a * 0.06, clamp(a * 1.6, 0, 1) * (1 - ex));
      }
      if (tick) tick.style.transform = 'translate3d(' + (-p * 46).toFixed(1) + '%,0,0)';
      if (cta) {
        var c = seg(p, 0.34, 0.5);
        cta.style.opacity = (c * (1 - ex)).toFixed(3);
        cta.style.pointerEvents = c > 0.5 && ex < 0.5 ? 'auto' : 'none';
      }
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
  }

  /* ---- scene two: horizontal split, counter-moving phones, side strip ---- */
  function sceneTwo(sc) {
    var parts = [].slice.call(sc.querySelectorAll('.s2__h span'));
    var lead = sc.querySelector('.s2__lead');
    var p1 = sc.querySelector('.ph--a');
    var p2 = sc.querySelector('.ph--b');
    var stat = sc.querySelector('.s2__stat');
    var bg = sc.querySelector('.bgword');
    var tick = sc.querySelector('.tick__in');
    var bar = sc.querySelector('.prog i');
    var rtl = document.documentElement.dir === 'rtl';
    var sgn = rtl ? -1 : 1;
    return function (p) {
      var ex = ease(seg(p, 0.7, 0.96));
      parts.forEach(function (el, i) {
        var a = out(seg(p, 0.02 + i * 0.07, 0.36 + i * 0.07));
        var dir = i === 0 ? -1 : 1;
        put(el, (1 - a) * 60 * sgn * dir, -ex * 90, 0, 1, 1);
      });
      if (lead) {
        var l = seg(p, 0.3, 0.52);
        lead.style.opacity = (l * (1 - ex)).toFixed(3);
        lead.style.transform = 'translate3d(0,' + ((1 - out(l)) * 24 - ex * 60).toFixed(1) + 'px,0)';
      }
      if (stat) {
        var s = out(seg(p, 0.34, 0.8));
        put(stat, 0, (1 - s) * 40 - ex * 80, 0, 0.86 + s * 0.14, s * (1 - ex));
      }
      if (p1) {
        var a = out(seg(p, 0.04, 0.44));
        put(p1, (1 - a) * vh * 0.8, -ex * vh * 0.2, (1 - a) * -14 + ex * 8, 0.95 + a * 0.05, clamp(a * 1.8, 0, 1) * (1 - ex));
      }
      if (p2) {
        var b = out(seg(p, 0.22, 0.62));
        put(p2, (1 - b) * vh * -0.55, (1 - b) * vh * 0.55 + ex * vh * 0.5, (1 - b) * 16 - ex * 12, 0.9 + b * 0.1, clamp(b * 1.8, 0, 1) * (1 - ex));
      }
      if (bg) put(bg, 0, -p * vh * 0.12, 0, 1.04 - p * 0.12, 1 - ex * 0.7);
      if (tick) tick.style.transform = 'translate3d(' + (18 - p * 44).toFixed(1) + '%,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
  }


  /* ---- scene three: horizontal rail, scroll drives travel ---- */
  function sceneThree(sc) {
    var rail = sc.querySelector('.rail__in');
    var stage = sc.querySelector('.stage');
    var bar = sc.querySelector('.prog i');
    return function (p) {
      if (!rail || !stage) return;
      var max = rail.scrollWidth - stage.clientWidth + 24;
      if (max < 0) max = 0;
      var rtl = document.documentElement.dir === 'rtl';
      var x = p * max * (rtl ? 1 : -1);
      rail.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
  }


  /* ---- scene four: three rules, each arriving and leaving in turn ---- */
  function sceneFour(sc) {
    var items = [].slice.call(sc.querySelectorAll('.s4__item'));
    var bar = sc.querySelector('.prog i');
    var rtl = document.documentElement.dir === 'rtl';
    var sgn = rtl ? -1 : 1;
    return function (p) {
      items.forEach(function (el, i) {
        var inA = out(seg(p, 0.02 + i * 0.30, 0.16 + i * 0.30));
        var outA = ease(seg(p, 0.22 + i * 0.30, 0.30 + i * 0.30));
        var dir = i % 2 === 0 ? -1 : 1;
        var x = (1 - inA) * 52 * sgn * dir;
        var y = -outA * 26;
        put(el, x, y, 0, 1, clamp(inA * 1.5, 0, 1) * (1 - outA));
        el.style.pointerEvents = inA > 0.6 && outA < 0.4 ? 'auto' : 'none';
      });
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
  }

  /* ---- scene five: contact, number slides as you scroll ---- */
  function sceneFive(sc) {
    var h = sc.querySelector('.s5__h');
    var mid = sc.querySelector('.s5__mid');
    var btns = [].slice.call(sc.querySelectorAll('.s5__cta .btn'));
    var micro = sc.querySelector('.s5__micro');
    var num = sc.querySelector('.s5__num i');
    var bar = sc.querySelector('.prog i');
    var rtl = document.documentElement.dir === 'rtl';
    var sgn = rtl ? -1 : 1;
    return function (p) {
      if (h) {
        var a = out(seg(p, 0.02, 0.30));
        put(h, 0, (1 - a) * 46, 0, 1, clamp(seg(p, 0.02, 0.20) * 1.3, 0, 1));
      }
      if (mid) mid.style.transform = 'translateY(' + (-50 + p * 4).toFixed(2) + '%)';
      btns.forEach(function (el, i) {
        var s0 = 0.12 + i * 0.06;
        var a = out(seg(p, s0, s0 + 0.26));
        put(el, 0, (1 - a) * 26, 0, 1, clamp(seg(p, s0, s0 + 0.14), 0, 1));
      });
      if (micro) micro.style.opacity = seg(p, 0.26, 0.46).toFixed(3);
      if (num) {
        var t = (p - 0.34) / 0.66;
        num.style.transform = 'translate3d(' + ((0.5 - t) * 34 * sgn).toFixed(1) + '%,0,0)';
        num.parentNode.style.opacity = seg(p, 0.30, 0.52).toFixed(3);
      }
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    };
  }

  var updaters = [];
  scenes.forEach(function (sc) {
    var kind = sc.getAttribute('data-scene');
    var fn = kind === 'two' ? sceneTwo : (kind === 'three' ? sceneThree : (kind === 'four' ? sceneFour : (kind === 'five' ? sceneFive : sceneOne)));
    updaters.push({ sc: sc, fn: fn(sc) });
  });

  var ticking = false;
  function frame() {
    ticking = false;
    vh = window.innerHeight;
    var i, o, r, total, p;
    for (i = 0; i < updaters.length; i++) {
      o = updaters[i];
      r = o.sc.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      total = o.sc.offsetHeight - vh;
      p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
      o.fn(p);
    }
  }
  function request() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  /* ---- lazy video: load and play only while its scene is on screen ---- */
  var vids = [].slice.call(document.querySelectorAll('.ph__frame video'));
  function loadVideo(v) {
    if (v.dataset.loaded) return;
    var s = v.getAttribute('data-src');
    if (!s) return;
    v.dataset.loaded = '1';
    v.src = s;
    v.load();
  }
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          loadVideo(v);
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () {});
        } else if (!v.paused) { v.pause(); }
      });
    }, { rootMargin: '200px 0px' });
    vids.forEach(function (v) { vio.observe(v); });
  } else {
    vids.forEach(function (v) { loadVideo(v); });
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; request(); });
  document.addEventListener('langchange', request);

  if (!reduce) {
    frame();
    request();
  }
})();
