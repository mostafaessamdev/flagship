/* Scene: one liquid-metal object. Molten chrome, driven by scroll. */
(function () {
  'use strict';

  var canvas = document.getElementById('gl');
  if (!canvas || !window.THREE) { document.body.classList.add('no3d'); return; }

  var THREE = window.THREE;
  var isMobile = window.matchMedia('(max-width: 859px)').matches;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext &&
        (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }
  if (!hasWebGL()) { document.body.classList.add('no3d'); return; }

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
  renderer.toneMappingExposure = 1.16;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  camera.position.set(0, 0, 7);
  camera.lookAt(0, 0, 0);

  /* ---------- environment: a red and black studio, painted into an equirect ---------- */
  (function () {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#8e8e97');
    g.addColorStop(0.34, '#c9c9d1');
    g.addColorStop(0.46, '#f3f3f6');
    g.addColorStop(0.50, '#ffffff');
    g.addColorStop(0.525, '#2a1013');
    g.addColorStop(0.64, '#120607');
    g.addColorStop(1, '#060607');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);

    function blob(cx, cy, rx, ry, color, alpha) {
      var rg = x.createRadialGradient(cx, cy, 2, cx, cy, rx);
      rg.addColorStop(0, color);
      rg.addColorStop(0.55, color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.save();
      x.translate(cx, cy);
      x.scale(1, ry / rx);
      x.globalAlpha = alpha;
      x.fillStyle = rg;
      x.beginPath();
      x.arc(0, 0, rx, 0, Math.PI * 2);
      x.fill();
      x.restore();
      x.globalAlpha = 1;
    }

    function strip(cx, w, top, h, color, alpha, blur) {
      x.save();
      try { x.filter = 'blur(' + (blur || 7) + 'px)'; } catch (e) {}
      x.globalAlpha = alpha;
      x.fillStyle = color;
      x.fillRect(cx - w / 2, top, w, h);
      x.restore();
      x.globalAlpha = 1;
    }

    strip(150, 76, 0, 512, '#0a0a0c', 0.92);
    strip(520, 96, 0, 512, '#0a0a0c', 0.8);
    strip(858, 64, 0, 512, '#0a0a0c', 0.88);

    strip(300, 46, 0, 300, '#ffffff', 1.0, 5);
    strip(690, 30, 0, 250, '#ffffff', 0.95, 5);
    strip(64, 34, 30, 230, '#ffffff', 0.85, 5);
    strip(940, 40, 10, 280, '#f2f2f6', 0.9, 6);

    blob(520, 432, 720, 150, '#c8161f', 0.8);
    blob(950, 402, 250, 92, '#ff2f3d', 0.6);
    blob(70, 386, 190, 84, '#8d0f18', 0.85);
    blob(565, 120, 22, 22, '#ffffff', 1.0);
    blob(178, 190, 12, 12, '#ffffff', 1.0);

    var tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      scene.environment = pmrem.fromEquirectangular(tex).texture;
      pmrem.dispose();
    } catch (e) { /* lights still carry it if reflections fail */ }
    tex.dispose();
  })();

  /* ---------- lights ---------- */
  var key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 5, 7); scene.add(key);
  var rim = new THREE.DirectionalLight(0xff2f3d, 2.6); rim.position.set(-6, 0, 3); scene.add(rim);
  var cool = new THREE.DirectionalLight(0x9fe8f2, 1.1); cool.position.set(2, -5, -4); scene.add(cool);

  /* ---------- the metal ---------- */
  var uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0.12 }
  };

  var NOISE = [
    'uniform float uTime;',
    'uniform float uMorph;',
    'vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }',
    'vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }',
    'vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }',
    'vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }',
    'float snoise(vec3 v){',
    '  const vec2 C = vec2(1.0/6.0, 1.0/3.0);',
    '  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);',
    '  vec3 i = floor(v + dot(v, C.yyy));',
    '  vec3 x0 = v - i + dot(i, C.xxx);',
    '  vec3 g = step(x0.yzx, x0.xyz);',
    '  vec3 l = 1.0 - g;',
    '  vec3 i1 = min(g.xyz, l.zxy);',
    '  vec3 i2 = max(g.xyz, l.zxy);',
    '  vec3 x1 = x0 - i1 + C.xxx;',
    '  vec3 x2 = x0 - i2 + C.yyy;',
    '  vec3 x3 = x0 - D.yyy;',
    '  i = mod289(i);',
    '  vec4 p = permute(permute(permute(',
    '            i.z + vec4(0.0, i1.z, i2.z, 1.0))',
    '          + i.y + vec4(0.0, i1.y, i2.y, 1.0))',
    '          + i.x + vec4(0.0, i1.x, i2.x, 1.0));',
    '  float n_ = 0.142857142857;',
    '  vec3 ns = n_ * D.wyz - D.xzx;',
    '  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);',
    '  vec4 x_ = floor(j * ns.z);',
    '  vec4 y_ = floor(j - 7.0 * x_);',
    '  vec4 x = x_ * ns.x + ns.yyyy;',
    '  vec4 y = y_ * ns.x + ns.yyyy;',
    '  vec4 h = 1.0 - abs(x) - abs(y);',
    '  vec4 b0 = vec4(x.xy, y.xy);',
    '  vec4 b1 = vec4(x.zw, y.zw);',
    '  vec4 s0 = floor(b0) * 2.0 + 1.0;',
    '  vec4 s1 = floor(b1) * 2.0 + 1.0;',
    '  vec4 sh = -step(h, vec4(0.0));',
    '  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;',
    '  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;',
    '  vec3 p0 = vec3(a0.xy, h.x);',
    '  vec3 p1 = vec3(a0.zw, h.y);',
    '  vec3 p2 = vec3(a1.xy, h.z);',
    '  vec3 p3 = vec3(a1.zw, h.w);',
    '  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));',
    '  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;',
    '  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);',
    '  m = m * m;',
    '  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));',
    '}',
    'float metalDisp(vec3 p){',
    '  float t = uTime * 0.26;',
    '  float n1 = snoise(p * 1.05 + vec3(0.0, t, t * 0.4));',
    '  float n2 = snoise(p * 2.3 - vec3(t * 0.7, t * 0.45, 0.0));',
    '  float n3 = snoise(p * 4.4 + vec3(t * 0.3, 0.0, -t * 0.5));',
    '  float amp = 0.06 + uMorph * 0.21;',
    '  return amp * (n1 + n2 * 0.42 + n3 * 0.12);',
    '}'
  ].join('\n');

  var material = new THREE.MeshStandardMaterial({
    color: 0xf2f0ee,
    metalness: 1.0,
    roughness: 0.035,
    envMapIntensity: 2.0
  });

  material.onBeforeCompile = function (shader) {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uMorph = uniforms.uMorph;
    shader.vertexShader = NOISE + '\n' + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', [
      'vec3 objectNormal = vec3( normal );',
      '{',
      '  vec3 p = position;',
      '  vec3 nn = normalize( normal );',
      '  vec3 up = abs(nn.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);',
      '  vec3 t1 = normalize(cross(up, nn));',
      '  vec3 t2 = cross(nn, t1);',
      '  float eps = 0.08;',
      '  vec3 q0 = p + nn * metalDisp(p);',
      '  vec3 q1 = p + t1 * eps + nn * metalDisp(p + t1 * eps);',
      '  vec3 q2 = p + t2 * eps + nn * metalDisp(p + t2 * eps);',
      '  vec3 dn = normalize(cross(q1 - q0, q2 - q0));',
      '  if (dot(dn, nn) < 0.0) dn = -dn;',
      '  objectNormal = dn;',
      '}'
    ].join('\n'));

    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', [
      'vec3 transformed = vec3( position ) + normalize( normal ) * metalDisp( position );'
    ].join('\n'));
  };

  var geo = new THREE.SphereGeometry(1, isMobile ? 56 : 80, isMobile ? 40 : 56);
  var metal = new THREE.Mesh(geo, material);
  metal.frustumCulled = false;
  var metalGroup = new THREE.Group();
  metalGroup.add(metal);
  scene.add(metalGroup);

  /* ---------- layout helpers ---------- */
  var view = { w: 1, h: 1, vw: 1, vh: 1, mobile: false };

  function layout() {
    var w = window.innerWidth, h = window.innerHeight;
    view.w = w; view.h = h;
    view.mobile = w < 860;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    view.vh = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    view.vw = view.vh * camera.aspect;
  }

  function px2x(px) { return (px / view.w - 0.5) * view.vw; }
  function px2y(px) { return (0.5 - px / view.h) * view.vh; }
  function px2s(px) { return (px / view.h) * view.vh; }

  /* where the metal sits, in screen pixels, at each end of the story */
  function heroPose() {
    if (view.mobile) return { x: view.w * 0.60, y: view.h * 0.735, s: view.w * 0.58 };
    return { x: view.w * 0.685, y: view.h * 0.50, s: view.h * 0.47 };
  }
  function studioPose() {
    if (view.mobile) return { x: view.w * 0.84, y: view.h * 0.155, s: view.w * 0.31 };
    return { x: view.w * 0.845, y: view.h * 0.09, s: view.h * 0.37 };
  }

  /* the page mirrors in Arabic, so the metal mirrors with it */
  var mirrored = document.documentElement.dir === 'rtl';
  document.addEventListener('langchange', function () {
    mirrored = document.documentElement.dir === 'rtl';
  });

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
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(a, b, v) { var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- loop ---------- */
  var clock = new THREE.Clock();
  var frames = 0, lastCheck = 0, lowPower = false, running = true, dirty = false, slowSamples = 0;
  var smooth = window.scrollY || 0;

  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);

    var sy = window.scrollY;
    if (Math.abs(sy - smooth) > view.h * 0.35) smooth = sy;
    else smooth += (sy - smooth) * 0.12;

    var t = clock.getElapsedTime();
    var vh = view.h;

    /* 0 = hero pose, 1 = studio pose */
    var k = 0;
    if (secs.studio) {
      k = clamp((sy + vh * 0.95 - secs.studio.top) / (vh * 0.85), 0, 1);
      k = smoothstep(0, 1, k);
    }

    /* fade out before the work section takes over */
    var vis = 1;
    if (secs.work) {
      vis = 1 - clamp((sy + vh * 0.92 - secs.work.top) / (vh * 0.5), 0, 1);
    }

    var a = heroPose(), b = studioPose();
    var px = lerp(a.x, b.x, k);
    if (mirrored) px = view.w - px;
    var py = lerp(a.y, b.y, k);
    var size = px2s(lerp(a.s, b.s, k));

    metalGroup.position.set(px2x(px), px2y(py) + Math.sin(t * 0.6) * view.vh * 0.006, 0);
    var breathe = 1 + Math.sin(t * 0.85) * 0.015;
    metalGroup.scale.set(
      (size / 2) * (1 - k * 0.1) * breathe,
      (size / 2) * (1 + k * 0.24) * breathe,
      (size / 2) * (1 - k * 0.1) * breathe
    );
    metalGroup.rotation.y = t * 0.16 + k * 0.9;
    metalGroup.rotation.x = Math.sin(t * 0.23) * 0.18 + k * 0.25;
    metalGroup.rotation.z = Math.sin(t * 0.31) * 0.1;

    uniforms.uTime.value = reduce ? 0 : t;
    uniforms.uMorph.value = 0.1 + k * 0.9;

    material.opacity = vis;
    material.transparent = vis < 0.995;
    metalGroup.visible = vis > 0.01;

    if (metalGroup.visible) { renderer.render(scene, camera); dirty = true; }
    else if (dirty) { renderer.clear(); dirty = false; }

    frames++;
    var now = performance.now();
    if (!lastCheck) lastCheck = now;
    if (now - lastCheck > 1400) {
      var fps = frames * 1000 / (now - lastCheck);
      if (fps < 40) { slowSamples++; } else { slowSamples = 0; }
      if (slowSamples >= 2) {
        if (!lowPower) { lowPower = true; renderer.setPixelRatio(Math.min(1.35, dpr)); slowSamples = 0; }
        else if (renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); }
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
  window.addEventListener('orientationchange', function () { setTimeout(refresh, 350); }, { passive: true });
  window.addEventListener('scroll', function () {
    clearTimeout(window.__mt);
    window.__mt = setTimeout(measure, 180);
  }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; }
    else if (!running) { running = true; clock.start(); tick(); }
  });

  refresh();
  setTimeout(measure, 700);
  setTimeout(measure, 2200);
  window.addEventListener('load', refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  tick();
})();
