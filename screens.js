/* Screens: real captures of the live builds, as physical panels moving with scroll. */
(function () {
  'use strict';

  var layer = document.querySelector('.screens');
  if (!layer) return;
  var panels = [].slice.call(layer.querySelectorAll('.panel'));
  if (!panels.length) return;

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mirrored = root.dir === 'rtl';
  document.addEventListener('langchange', function () { mirrored = root.dir === 'rtl'; });

  var view = { w: 0, h: 0, mob: false };
  var secs = {};
  ['hero', 'studio', 'work'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) secs[id] = { el: el, top: 0 };
  });

  /* Poses. x and y are fractions of the viewport, w a fraction of viewport
     width, o the opacity. Index order matches the panels in the markup. */
  var POSES = {
    d: {
      hero: [
        { x: .715, y: .545, w: .345, rx: 5, ry: -16, rz: -2, z: 0,    o: 1 },
        { x: .905, y: .415, w: .230, rx: 6, ry: -20, rz: 4,  z: -180, o: .92 },
        { x: .615, y: .265, w: .185, rx: 7, ry: -14, rz: -6, z: -320, o: .70 },
        { x: .820, y: .800, w: .170, rx: 6, ry: -18, rz: 2,  z: -420, o: 0 },
        { x: .620, y: .820, w: .150, rx: 6, ry: -12, rz: -4, z: -460, o: 0 }
      ],
      /* Arabic hero: the wordmark sits ~130px higher than in English, so the
         deck is lifted and slightly smaller to clear the letters. */
      heroAr: [
        { x: .715, y: .4794, w: .2967, rx: 5, ry: -16, rz: -2, z: 0,    o: 1 },
        { x: .887, y: .3494, w: .1978, rx: 6, ry: -20, rz: 4,  z: -180, o: .92 },
        { x: .615, y: .1994, w: .1591, rx: 7, ry: -14, rz: -6, z: -320, o: .70 },
        { x: .820, y: .7344, w: .1462, rx: 6, ry: -18, rz: 2,  z: -420, o: 0 },
        { x: .620, y: .7544, w: .1290, rx: 6, ry: -12, rz: -4, z: -460, o: 0 }
      ],
      studio: [
        { x: .735, y: .245, w: .160, rx: 5, ry: -18, rz: -7, z: 0,    o: 1 },
        { x: .795, y: .232, w: .160, rx: 5, ry: -14, rz: -4, z: -60,  o: 1 },
        { x: .855, y: .219, w: .160, rx: 5, ry: -10, rz: -1, z: -120, o: 1 },
        { x: .915, y: .206, w: .160, rx: 5, ry: -6,  rz: 2,  z: -180, o: 1 },
        { x: .975, y: .193, w: .160, rx: 5, ry: -2,  rz: 5,  z: -240, o: 1 }
      ]
    },
    m: {
      hero: [
        { x: .600, y: .735, w: .285, rx: 2, ry: -10, rz: -5, z: 0,    o: 1 },
        { x: .360, y: .715, w: .215, rx: 3, ry: -14, rz: -10, z: -140, o: .90 },
        { x: .840, y: .695, w: .205, rx: 4, ry: -6,  rz: 5,  z: -260, o: .85 }
      ],
      heroAr: [
        { x: .600, y: .7066, w: .268, rx: 2, ry: -10, rz: -5, z: 0,    o: 1 },
        { x: .360, y: .6866, w: .202, rx: 3, ry: -14, rz: -10, z: -140, o: .90 },
        { x: .840, y: .6666, w: .193, rx: 4, ry: -6,  rz: 5,  z: -260, o: .85 }
      ],
      studio: [
        { x: .860, y: .160, w: .195, rx: 2, ry: -8, rz: 4,  z: 0,    o: 1 },
        { x: .300, y: .680, w: .215, rx: 3, ry: -14, rz: -12, z: -140, o: 0 },
        { x: .900, y: .655, w: .205, rx: 4, ry: -6,  rz: 7,  z: -260, o: 0 }
      ]
    }
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var smooth = window.scrollY || 0;
  var ptr = { tx: 0, ty: 0, x: 0, y: 0 };
  var last = 0;

  function measure() {
    view.w = window.innerWidth;
    view.h = window.innerHeight;
    view.mob = view.w < 860;
    Object.keys(secs).forEach(function (k) {
      var r = secs[k].el.getBoundingClientRect();
      secs[k].top = r.top + window.scrollY;
    });
  }

  function frame(now) {
    requestAnimationFrame(frame);
    var sy = window.scrollY;
    if (Math.abs(sy - smooth) > view.h * 0.35) smooth = sy;
    else smooth += (sy - smooth) * 0.12;

    var t = now ? now / 1000 : 0;
    var vh = view.h;

    /* 0 = hero pose, 1 = studio pose */
    var k = 0;
    if (secs.studio) k = smoothstep(0, 1, clamp((sy + vh * 0.95 - secs.studio.top) / (vh * 0.85), 0, 1));

    /* leave the stage before the work section takes over */
    var vis = 1;
    if (secs.work) vis = 1 - clamp((sy + vh * 0.92 - secs.work.top) / (vh * 0.5), 0, 1);
    if (vis <= 0) { layer.style.visibility = 'hidden'; return; }
    layer.style.visibility = 'visible';

    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;

    var set = POSES[view.mob ? 'm' : 'd'];
    for (var i = 0; i < panels.length; i++) {
      var el = panels[i];
      var hero = (mirrored && set.heroAr) ? set.heroAr : set.hero;
      var a = hero[i], b = set.studio[i];
      if (!a || !b) { el.style.opacity = 0; continue; }

      var p = smoothstep(0, 1, clamp((k - i * 0.06) / 0.8, 0, 1));
      var x = lerp(a.x, b.x, p) * view.w;
      var y = lerp(a.y, b.y, p) * vh;
      var w = lerp(a.w, b.w, p) * view.w;
      var rx = lerp(a.rx, b.rx, p), ry = lerp(a.ry, b.ry, p), rz = lerp(a.rz, b.rz, p);
      var z = lerp(a.z, b.z, p);
      var op = p;
      if (b.o < a.o) op = smoothstep(0, 1, clamp(k / 0.45, 0, 1));
      var o = lerp(a.o, b.o, op) * vis;

      if (!reduce) {
        y += Math.sin(t * 0.5 + i * 1.7) * vh * 0.006;
        rz += Math.sin(t * 0.33 + i) * 0.5;
      }
      if (ptr.x || ptr.y) {
        var amp = 0.4 + i * 0.22;
        x += ptr.x * 9 * amp;
        y += ptr.y * 7 * amp;
        ry += ptr.x * 2.2;
        rx -= ptr.y * 1.8;
      }
      if (mirrored) { x = view.w - x; ry = -ry; rz = -rz; }

      el.style.width = w.toFixed(1) + 'px';
      el.style.opacity = o.toFixed(3);
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(0) + 'px)' +
        ' translate(-50%,-50%) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg)';
    }
  }

  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);
  window.addEventListener('pointermove', function (e) {
    if (view.mob || reduce || e.pointerType === 'touch') return;
    ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ptr.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  measure();
  requestAnimationFrame(frame);
  /* keep measurements honest after fonts and images settle */
  setTimeout(measure, 600);
  setTimeout(measure, 1800);
})();
