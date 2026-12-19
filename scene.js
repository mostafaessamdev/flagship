/* Scene: chrome, red plastic and weight. One renderer, four props, scroll-driven. */
(function () {
  'use strict';

  var canvas = document.getElementById('gl');
  if (!canvas || !window.THREE) { document.body.classList.add('no3d'); return; }

  var THREE = window.THREE;
  var isMobile = window.matchMedia('(max-width: 859px)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (e) { document.body.classList.add('no3d'); return; }

  var dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.7 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  camera.position.set(0, 0, 7);
  camera.lookAt(0, 0, 0);

  /* ---------- environment: studio softboxes painted into an equirect ---------- */
  (function () {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#141416');
    g.addColorStop(0.42, '#3c3c42');
    g.addColorStop(0.5, '#9a9aa0');
    g.addColorStop(0.58, '#2a2a2e');
    g.addColorStop(1, '#060608');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    var boxes = [
      [90, 70, 300, 80, '#ffffff', 0.95],
      [610, 55, 330, 70, '#ffe2e2', 0.85],
      [400, 300, 260, 60, '#cdf3ff', 0.7],
      [830, 330, 210, 50, '#ffffff', 0.6],
      [200, 380, 180, 44, '#ff6a70', 0.5]
    ];
    boxes.forEach(function (b) {
      var cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
      var rg = x.createRadialGradient(cx, cy, 4, cx, cy, Math.max(b[2], b[3]) / 1.6);
      rg.addColorStop(0, b[4]);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = b[5];
      x.fillStyle = rg;
      x.fillRect(b[0], b[1], b[2], b[3]);
      x.globalAlpha = 1;
    });
    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      scene.environment = pmrem.fromEquirectangular(tex).texture;
      pmrem.dispose();
    } catch (e) { /* reflections are a bonus, the lights still carry it */ }
    tex.dispose();
  })();

  /* ---------- lights ---------- */
  var key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(4, 6, 7); scene.add(key);
  var rim = new THREE.DirectionalLight(0xff2f3d, 2.2); rim.position.set(-7, -1, 4); scene.add(rim);
  var cool = new THREE.DirectionalLight(0x7fe6ff, 1.5); cool.position.set(3, -6, -5); scene.add(cool);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x141416, 0.55));

  /* ---------- materials (cloned per prop so each can fade) ---------- */
  function mats() {
    return {
      chrome: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.13, envMapIntensity: 1.45 }),
      red: new THREE.MeshStandardMaterial({ color: 0xB8121F, metalness: 0.45, roughness: 0.3, envMapIntensity: 0.95 }),
      white: new THREE.MeshStandardMaterial({ color: 0xEDEAE3, metalness: 0.3, roughness: 0.42, envMapIntensity: 0.85 }),
      black: new THREE.MeshStandardMaterial({ color: 0x08080a, metalness: 0.92, roughness: 0.26, envMapIntensity: 1.2 })
    };
  }

  var UP = new THREE.Vector3(0, 1, 0);
  var ZAX = new THREE.Vector3(0, 0, 1);
  var ONE = new THREE.Vector3(1, 1, 1);

  function chain(curve, count, radius, tube, mat) {
    var geo = new THREE.TorusGeometry(radius, tube, 6, 18);
    var mesh = new THREE.InstancedMesh(geo, mat, count);
    var m = new THREE.Matrix4(), q = new THREE.Quaternion();
    var pos = new THREE.Vector3(), tan = new THREE.Vector3();
    var a = new THREE.Vector3(), b = new THREE.Vector3(), ref = new THREE.Vector3();
    var zAxis = new THREE.Vector3();
    var len = curve.getLength() || 1;
    var step = radius * 1.45;
    for (var i = 0; i < count; i++) {
      var u = Math.min((i * step) / len, 0.9999);
      curve.getPointAt(u, pos);
      curve.getTangentAt(u, tan).normalize();
      ref.copy(UP);
      if (Math.abs(tan.dot(ref)) > 0.88) ref.set(1, 0, 0);
      a.copy(tan).cross(ref).normalize();
      b.copy(tan).cross(a).normalize();
      zAxis.copy(i % 2 ? a : b);
      q.setFromUnitVectors(ZAX, zAxis);
      m.compose(pos, q, ONE);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    return mesh;
  }

  /* ---------- hero: cube sphere with a spiked core ---------- */
  var heroGroup = new THREE.Group();
  var heroMats = mats();
  (function () {
    var core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 0), heroMats.black);
    heroGroup.add(core);

    var spikeGeo = new THREE.ConeGeometry(0.125, 2.0, 4, 1);
    var spikes = new THREE.InstancedMesh(spikeGeo, heroMats.chrome, 16);
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), dir = new THREE.Vector3();
    var rnd = mulberry(7);
    for (var i = 0; i < 16; i++) {
      dir.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
      q.setFromUnitVectors(UP, dir);
      p.copy(dir).multiplyScalar(1.05);
      m.compose(p, q, ONE);
      spikes.setMatrixAt(i, m);
    }
    spikes.instanceMatrix.needsUpdate = true;
    heroGroup.add(spikes);

    var boxGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    var redBoxes = new THREE.InstancedMesh(boxGeo, heroMats.red, 54);
    var whiteBoxes = new THREE.InstancedMesh(boxGeo, heroMats.white, 26);
    var chromeBoxes = new THREE.InstancedMesh(boxGeo, heroMats.chrome, 12);
    var rnd2 = mulberry(21);
    var ri = 0, wi = 0, ci = 0;
    var total = 92, R = 1.78;
    var e = new THREE.Euler(), qq = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    for (var k = 0; k < total; k++) {
      var y = 1 - (k / (total - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var th = k * 2.399963;
      dir.set(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R * (0.97 + rnd2() * 0.1));
      e.set(rnd2() * 6.28, rnd2() * 6.28, rnd2() * 6.28);
      qq.setFromEuler(e);
      var k2 = 0.82 + rnd2() * 0.36;
      sc.set(k2, k2, k2);
      m.compose(dir, qq, sc);
      var pick = rnd2();
      if (pick < 0.62) { redBoxes.setMatrixAt(ri++, m); }
      else if (pick < 0.9) { whiteBoxes.setMatrixAt(wi++, m); }
      else { chromeBoxes.setMatrixAt(ci++, m); }
    }
    redBoxes.count = ri; whiteBoxes.count = wi; chromeBoxes.count = ci;
    redBoxes.instanceMatrix.needsUpdate = true;
    whiteBoxes.instanceMatrix.needsUpdate = true;
    chromeBoxes.instanceMatrix.needsUpdate = true;
    heroGroup.add(redBoxes, whiteBoxes, chromeBoxes);

    var ring = [];
    for (var a2 = 0; a2 < 12; a2++) {
      var ang = (a2 / 12) * Math.PI * 2;
      ring.push(new THREE.Vector3(
        Math.cos(ang) * 2.62,
        Math.sin(ang) * 1.42 + 0.1,
        Math.sin(ang * 2) * 0.6
      ));
    }
    var curve = new THREE.CatmullRomCurve3(ring, true, 'catmullrom', 0.4);
    heroGroup.add(chain(curve, 54, 0.145, 0.048, heroMats.chrome));
  })();
  scene.add(heroGroup);

  /* ---------- studio: one long chain sweeping the dark ---------- */
  var studioGroup = new THREE.Group();
  var studioMats = mats();
  (function () {
    var pts = [
      new THREE.Vector3(-6.4, -0.34, 0),
      new THREE.Vector3(-3.2, 0.4, 0.9),
      new THREE.Vector3(0, -0.2, 1.4),
      new THREE.Vector3(3.4, 0.42, 0.9),
      new THREE.Vector3(6.6, -0.3, 0)
    ];
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    studioGroup.add(chain(curve, 54, 0.13, 0.045, studioMats.chrome));
  })();
  scene.add(studioGroup);

  /* ---------- work: a chain hanging down to a chrome star ---------- */
  var workGroup = new THREE.Group();
  var workMats = mats();
  (function () {
    var pts = [
      new THREE.Vector3(0, 3.4, 0),
      new THREE.Vector3(0.15, 1.8, 0.4),
      new THREE.Vector3(-0.1, 0.2, 0.55),
      new THREE.Vector3(0.05, -1.2, 0.4)
    ];
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    workGroup.add(chain(curve, 22, 0.125, 0.042, workMats.chrome));

    var star = new THREE.Group();
    star.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), workMats.black));
    var coneGeo = new THREE.ConeGeometry(0.1, 1.0, 4, 1);
    var spikes = new THREE.InstancedMesh(coneGeo, workMats.chrome, 12);
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), dir = new THREE.Vector3();
    var rnd = mulberry(5);
    for (var i = 0; i < 12; i++) {
      dir.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
      q.setFromUnitVectors(UP, dir);
      p.copy(dir).multiplyScalar(0.62);
      m.compose(p, q, ONE);
      spikes.setMatrixAt(i, m);
    }
    spikes.instanceMatrix.needsUpdate = true;
    star.add(spikes);
    star.position.set(0.05, -1.85, 0.4);
    workGroup.add(star);
  })();
  scene.add(workGroup);

  /* ---------- contact: a card hanging from a chain ---------- */
  var cardGroup = new THREE.Group();
  var cardMats = mats();
  var cardFace, cardTex;
  function starPath(ctx, cx, cy, spikes, outer, inner) {
    ctx.beginPath();
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 ? inner : outer;
      var a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function drawCard(lang) {
    var c = document.createElement('canvas');
    c.width = 768; c.height = 1075;
    var x = c.getContext('2d');
    var ar = lang === 'ar';
    x.fillStyle = '#0B0B0C'; x.fillRect(0, 0, 768, 1075);
    x.fillStyle = '#C1121F'; x.fillRect(0, 0, 768, 300);
    x.fillStyle = '#EDEAE3';
    starPath(x, 610, 150, 12, 92, 34); x.fill();
    x.fillStyle = '#0B0B0C';
    starPath(x, 610, 150, 12, 44, 16); x.fill();

    x.fillStyle = '#EDEAE3';
    x.font = '700 20px "JetBrains Mono", monospace';
    x.fillText('MODLENTA / ' + (ar ? 'الإسكندرية' : 'ALEXANDRIA'), 64, 78);

    x.textAlign = ar ? 'right' : 'left';
    x.fillStyle = '#EDEAE3';
    if (ar) {
      x.font = '900 74px "Cairo", sans-serif';
      x.fillText('مصطفى عصام', 704, 470);
      x.fillStyle = '#9FE8F2';
      x.font = '700 26px "Cairo", sans-serif';
      x.fillText('مؤسس وباني MODLENTA', 704, 530);
    } else {
      x.font = '900 72px "Archivo", sans-serif';
      x.fillText('MOSTAFA', 64, 450);
      x.fillText('ESSAM', 64, 522);
      x.fillStyle = '#9FE8F2';
      x.font = '700 22px "JetBrains Mono", monospace';
      x.fillText('FOUNDER & BUILDER', 64, 588);
    }

    x.textAlign = 'left';
    x.fillStyle = '#C1121F'; x.fillRect(64, 900, 120, 4);
    x.fillStyle = 'rgba(237,234,228,.65)';
    x.font = '500 20px "JetBrains Mono", monospace';
    x.fillText(ar ? 'ويب / أنظمة / 3D' : 'WEB / SYSTEMS / 3D', 64, 960);
    x.fillText(ar ? 'واتساب: @uzmostafa' : 'WA: @uzmostafa', 64, 1000);

    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  (function () {
    cardTex = drawCard(document.documentElement.lang);
    var side = new THREE.MeshStandardMaterial({ color: 0x141416, metalness: 0.6, roughness: 0.45 });
    var faceMat = new THREE.MeshStandardMaterial({ map: cardTex, metalness: 0.15, roughness: 0.62, envMapIntensity: 0.7 });
    var edge = new THREE.MeshStandardMaterial({ color: 0x8d0f18, metalness: 0.7, roughness: 0.35 });
    var box = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.27, 0.045), [edge, edge, edge, edge, faceMat, side]);
    cardFace = box;
    var holder = new THREE.Group();
    holder.add(box);
    var pts = [
      new THREE.Vector3(0, 3.6, 0),
      new THREE.Vector3(0.1, 2.4, 0.2),
      new THREE.Vector3(0, 1.35, 0.1)
    ];
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    holder.add(chain(curve, 14, 0.15, 0.05, cardMats.chrome));
    cardGroup.add(holder);
  })();
  scene.add(cardGroup);

  /* ---------- contact: a chain hanging into the dark red ---------- */
  var contactGroup = new THREE.Group();
  var contactMats = mats();
  (function () {
    var pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.26, -1.6, 0.3),
      new THREE.Vector3(-0.1, -3.2, 0.5),
      new THREE.Vector3(0.32, -5, 0.2)
    ];
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    contactGroup.add(chain(curve, 26, 0.12, 0.042, contactMats.chrome));
  })();
  scene.add(contactGroup);

  /* ---------- layout ---------- */
  var view = { w: 0, h: 0, vw: 0, vh: 0, mobile: false };
  var base = { hero: { x: 0, y: 0, s: 1 }, studio: { s: 1 }, work: { s: 1 }, card: { s: 1, x: 0, y: 0 } };

  function layout() {
    var w = window.innerWidth, h = window.innerHeight;
    view.w = w; view.h = h;
    view.mobile = w < 860;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    var vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    view.vh = vh; view.vw = vh * camera.aspect;

    if (view.mobile) {
      base.hero.s = (view.vw * 0.66) / 4.6;
      base.hero.x = 0;
      base.hero.y = -vh * 0.33;
    } else {
      base.hero.s = (vh * 0.62) / 4.6;
      base.hero.x = view.vw * 0.20;
      base.hero.y = -vh * 0.03;
    }
    heroGroup.scale.setScalar(base.hero.s);

    base.studio.s = (view.vw * 1.25) / 13;
    studioGroup.scale.setScalar(base.studio.s);

    base.work.s = (vh * 0.95) / 6;
    workGroup.scale.setScalar(base.work.s);

    if (view.mobile) {
      base.card.s = (view.vw * 0.5) / 2.5;
      base.card.x = view.vw * 0.16;
      base.card.y = 0;
    } else {
      base.card.s = (vh * 0.42) / 2.6;
      base.card.x = view.vw * 0.26;
      base.card.y = 0;
    }
    cardGroup.scale.setScalar(base.card.s);
    contactGroup.scale.setScalar((vh * 0.72) / 5);
    base.contactX = view.mobile ? view.vw * 0.42 : view.vw * 0.36;
  }

  /* ---------- sections ---------- */
  var secs = {};
  ['hero', 'studio', 'work', 'contact'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) secs[id] = { el: el, top: 0, h: 1 };
  });
  function measure() {
    Object.keys(secs).forEach(function (k) {
      var r = secs[k].el.getBoundingClientRect();
      secs[k].top = r.top + window.scrollY;
      secs[k].h = Math.max(r.height, 1);
    });
    if (secs.studio) {
      var sh = secs.studio.el.querySelector('h2');
      if (sh) {
        var hr = sh.getBoundingClientRect();
        secs.studio.headOff = (hr.top + window.scrollY + hr.height / 2) - secs.studio.top;
      }
    }
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function fadeMats(list, v) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m) continue;
      var arr = Array.isArray(m) ? m : [m];
      for (var j = 0; j < arr.length; j++) {
        arr[j].transparent = v < 0.995;
        arr[j].opacity = v;
      }
    }
  }

  var heroM = [heroMats.chrome, heroMats.red, heroMats.white, heroMats.black];
  var studioM = [studioMats.chrome];
  var workM = [workMats.chrome, workMats.black];
  var cardM = [cardMats.chrome];

  /* ---------- loop ---------- */
  var smooth = window.scrollY || 0;
  var clock = new THREE.Clock();
  var frames = 0, lastCheck = 0, lowPower = false, running = true, dirty = false;

  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    var t = reduce ? 0 : clock.getElapsedTime();
    var sy = window.scrollY;
    if (Math.abs(sy - smooth) > view.h * 0.35) smooth = sy;
    else smooth += (sy - smooth) * 0.12;
    var vh = view.h || window.innerHeight;

    var anyVisible = false;

    if (secs.hero) {
      var hp = clamp(smooth / secs.hero.h, 0, 1);
      var hf = 1 - smoothstep(0.32, 0.82, clamp(sy / secs.hero.h, 0, 1));
      heroGroup.visible = hf > 0.01;
      if (heroGroup.visible) {
        anyVisible = true;
        heroGroup.position.set(base.hero.x, base.hero.y + hp * 1.6, 0);
        heroGroup.rotation.y = 0.5 + hp * 2.1 + t * 0.08;
        heroGroup.rotation.x = -0.06 + hp * 0.25;
        fadeMats(heroM, hf);
      }
    }

    if (secs.studio) {
      var headPx = secs.studio.top + (secs.studio.headOff || 220) - sy;
      var ny = headPx / vh;
      var sf = smoothstep(1.08, 0.8, ny) * smoothstep(-0.08, 0.24, ny);
      studioGroup.visible = sf > 0.01;
      if (studioGroup.visible) {
        anyVisible = true;
        studioGroup.position.set(0, (0.5 - ny) * view.vh, 0);
        studioGroup.rotation.z = -0.045 + Math.sin(t * 0.4) * 0.02;
        studioGroup.rotation.y = -0.1;
        fadeMats(studioM, sf * 0.85);
      }
    }

    if (secs.work) {
      var wp = clamp((smooth + vh - secs.work.top) / (secs.work.h + vh), 0, 1);
      var wpF = clamp((sy + vh - secs.work.top) / (secs.work.h + vh), 0, 1);
      var wf = smoothstep(0.04, 0.22, wpF) * (1 - smoothstep(0.82, 1, wpF));
      if (secs.contact) wf *= 1 - clamp((sy + vh - secs.contact.top) / (vh * 0.45), 0, 1);
      workGroup.visible = !view.mobile && wf > 0.01;
      if (workGroup.visible) {
        anyVisible = true;
        workGroup.position.set(view.vw * 0.3, (0.55 - wp) * view.vh * 0.5, 0);
        workGroup.rotation.z = Math.sin(t * 0.5) * 0.05 + (0.5 - wp) * 0.12;
        fadeMats(workM, wf * 0.9);
      }
    }

    if (secs.contact) {
      cardGroup.visible = false;
      var cpF = clamp((sy + vh - secs.contact.top) / (vh * 0.7), 0, 1);
      var cf = smoothstep(0.04, 0.5, cpF);
      contactGroup.visible = !view.mobile && cf > 0.01;
      if (contactGroup.visible) {
        anyVisible = true;
        var topPx = (secs.contact.top - sy) - 70;
        contactGroup.position.set(base.contactX, (0.5 - topPx / vh) * view.vh, 0);
        contactGroup.rotation.z = 0.05 + Math.sin(t * 0.35) * 0.015;
        fadeMats([contactMats.chrome], cf * 0.8);
      }
    }

    if (anyVisible) { renderer.render(scene, camera); dirty = true; }
    else if (dirty) { renderer.clear(); dirty = false; }

    frames++;
    var now = performance.now();
    if (!lastCheck) lastCheck = now;
    if (now - lastCheck > 1200) {
      var fps = frames * 1000 / (now - lastCheck);
      if (!lowPower && fps < 42) {
        lowPower = true;
        renderer.setPixelRatio(Math.min(1, dpr));
      }
      frames = 0; lastCheck = now;
    }
  }

  /* ---------- wiring ---------- */
  function refresh() { measure(); layout(); }

  window.addEventListener('resize', function () {
    clearTimeout(window.__rl);
    window.__rl = setTimeout(refresh, 180);
  }, { passive: true });
  window.addEventListener('scroll', function () {
    clearTimeout(window.__mt);
    window.__mt = setTimeout(measure, 160);
  }, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(refresh, 350); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; }
    else if (!running) { running = true; clock.start(); tick(); }
  });
  document.addEventListener('langchange', function (e) {
    if (!cardFace) return;
    var t2 = drawCard(e.detail && e.detail.lang === 'ar' ? 'ar' : 'en');
    var old = cardFace.material[4].map;
    cardFace.material[4].map = t2;
    cardFace.material[4].needsUpdate = true;
    if (old) old.dispose();
  });

  function mulberry(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  refresh();
  setTimeout(measure, 600);
  setTimeout(measure, 2000);
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (!cardFace) return;
      var t3 = drawCard(document.documentElement.lang);
      cardFace.material[4].map = t3;
      cardFace.material[4].needsUpdate = true;
    });
  }
  tick();
})();
