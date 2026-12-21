/* MODLENTA — THE MODLENTA UNIVERSE.
   A raymarched metal-and-glass structure in a dark studio, lit in cyan.
   No libraries. WebGL2 with a graceful still fallback. */
(function () {
  'use strict';
  var cv = document.getElementById('universe');
  if (!cv) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.matchMedia('(max-width: 899px)').matches;
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });

  function fallback() {
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    var bg = document.getElementById('heroBg');
    if (bg) {
      bg.style.background =
        'radial-gradient(52% 46% at 62% 46%, rgba(66,217,245,.22), rgba(8,13,25,0) 70%),' +
        'radial-gradient(38% 34% at 60% 44%, rgba(244,247,252,.10), rgba(8,13,25,0) 72%),' +
        'radial-gradient(120% 90% at 50% 120%, #0B1424, #080D19 70%)';
    }
  }
  if (!gl) { fallback(); return; }

  var VERT = [
    '#version 300 es',
    'void main(){',
    '  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);',
    '  gl_Position = vec4(p, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2  uRes;',
    'uniform float uTime;',
    'uniform vec2  uPtr;',
    'uniform float uIntro;',
    'uniform int   uSteps;',
    'uniform vec2  uOff;',
    'out vec4 fragColor;',

    'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }',
    'float sdSphere(vec3 p, float r){ return length(p) - r; }',
    'float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }',
    'float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }',

    'float map(vec3 p){',
    '  float t = uTime * 0.34;',
    '  vec3 q = p;',
    '  q.xz = rot(t * 0.22) * q.xz;',
    '  float d = sdSphere(q, 0.60);',
    '  vec3 a = q; a.yz = rot(1.02 + t * 0.12) * a.yz;',
    '  d = smin(d, sdTorus(a, vec2(1.03, 0.030)), 0.14);',
    '  vec3 b = q; b.xy = rot(0.55 - t * 0.10) * b.xy; b.xz = rot(1.25) * b.xz;',
    '  d = smin(d, sdTorus(b, vec2(1.27, 0.020)), 0.12);',
    '  vec3 c = q; c.yz = rot(-0.85) * c.yz; c.xz = rot(0.40 + t * 0.18) * c.xz;',
    '  d = smin(d, sdTorus(c, vec2(0.85, 0.016)), 0.10);',
    '  return d;',
    '}',

    'vec3 normalAt(vec3 p){',
    '  vec2 e = vec2(0.0016, -0.0016);',
    '  return normalize(',
    '    e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +',
    '    e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));',
    '}',

    'vec3 env(vec3 rd){',
    '  float y = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);',
    '  vec3 col = mix(vec3(0.010, 0.015, 0.028), vec3(0.030, 0.045, 0.078), y);',
    '  float key = smoothstep(0.74, 0.995, dot(rd, normalize(vec3(-0.55, 0.62, 0.45))));',
    '  col += vec3(0.26, 0.85, 0.96) * key * 1.25;',
    '  float strip = smoothstep(0.955, 0.9995, dot(rd, normalize(vec3(0.78, 0.14, 0.32))));',
    '  col += vec3(1.0, 0.99, 0.97) * strip * 1.10;',
    '  float top = smoothstep(0.965, 0.9995, dot(rd, normalize(vec3(0.10, 0.92, -0.38))));',
    '  col += vec3(0.72, 0.80, 0.92) * top * 0.80;',
    '  col += vec3(0.06, 0.10, 0.16) * smoothstep(0.15, -0.9, rd.y);',
    '  return col;',
    '}',

    'float march(vec3 ro, vec3 rd, out float glow){',
    '  float t = 0.0; float dmin = 1e9;',
    '  for (int i = 0; i < 140; i++) {',
    '    if (i >= uSteps) break;',
    '    vec3 p = ro + rd * t;',
    '    float d = map(p);',
    '    dmin = min(dmin, d);',
    '    if (d < 0.0015) { glow = exp(-dmin * 4.0); return t; }',
    '    t += d * 0.92;',
    '    if (t > 9.0) break;',
    '  }',
    '  glow = exp(-dmin * 5.5);',
    '  return -1.0;',
    '}',

    'void main(){',
    '  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y - uOff;',
    '  float inr = clamp(uIntro, 0.0, 1.0);',
    '  vec3 ro = vec3(0.0, 0.0, 7.2 - 1.7 * inr);',
    '  vec3 rd = normalize(vec3(uv, -1.7));',
    '  float ax = uPtr.x * 0.26;',
    '  float ay = uPtr.y * 0.16;',
    '  rd.xz = rot(ax) * rd.xz;',
    '  float c2 = cos(ay), s2 = sin(ay);',
    '  rd.yz = mat2(c2, -s2, s2, c2) * rd.yz;',
    '  float glow = 0.0;',
    '  float t = march(ro, rd, glow);',
    '  vec3 col;',
    '  if (t > 0.0) {',
    '    vec3 p = ro + rd * t;',
    '    vec3 n = normalAt(p);',
    '    vec3 r = reflect(rd, n);',
    '    float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);',
    '    col = env(r) * 1.05;',
    '    col += vec3(0.26, 0.85, 0.96) * fres * 0.85;',
    '    float spec = pow(clamp(dot(r, normalize(vec3(-0.55, 0.62, 0.45))), 0.0, 1.0), 64.0);',
    '    col += vec3(1.0) * spec * 2.6;',
    '    float core = smoothstep(0.62, 0.0, length(p));',
    '    col += vec3(0.10, 0.45, 0.55) * core * 0.22;',
    '    col *= smoothstep(0.0, 0.55, inr);',
    '  } else {',
    '    float v = length(uv);',
    '    col = mix(vec3(0.014, 0.022, 0.042), vec3(0.003, 0.005, 0.011), smoothstep(0.0, 1.05, v));',
    '    col += vec3(0.26, 0.85, 0.96) * glow * 0.34 * smoothstep(0.0, 0.35, inr);',
    '    vec2 g = floor(uv * 300.0);',
    '    float h = fract(sin(dot(g, vec2(12.9898, 78.233))) * 43758.5453);',
    '    col += vec3(0.72, 0.82, 1.0) * step(0.9987, h) * 0.6;',
    '  }',
    '  col *= 1.0 - 0.45 * smoothstep(0.30, 1.15, length(uv + uOff));',
    '  col = col / (1.0 + col);',
    '  col = pow(col, vec3(0.4545));',
    '  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);',
    '  col += (n - 0.5) * 0.018;',
    '  fragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (window.console) console.error('universe shader:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VERT);
  var fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { fallback(); return; }
  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { fallback(); return; }
  gl.useProgram(prog);

  var U = {
    res: gl.getUniformLocation(prog, 'uRes'),
    time: gl.getUniformLocation(prog, 'uTime'),
    ptr: gl.getUniformLocation(prog, 'uPtr'),
    intro: gl.getUniformLocation(prog, 'uIntro'),
    steps: gl.getUniformLocation(prog, 'uSteps'),
    off: gl.getUniformLocation(prog, 'uOff')
  };

  var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  var scale = mobile ? 0.85 : 1.0;
  var steps = mobile ? 78 : 118;
  gl.uniform1i(U.steps, steps);

  var off = { x: 0, y: -0.04 };
  function place() {
    var sp = document.querySelector('.hero__space');
    var hr = cv.getBoundingClientRect();
    if (sp && sp.offsetParent !== null && hr.height > 0) {
      var r = sp.getBoundingClientRect();
      off.x = ((r.left + r.width / 2) - (hr.left + hr.width / 2)) / hr.height;
      off.y = -(((r.top + r.height / 2) - (hr.top + hr.height / 2)) / hr.height);
    } else {
      off.x = 0; off.y = -0.02;
    }
    gl.uniform2f(U.off, off.x, off.y);
  }

  function size() {
    var w = Math.max(1, Math.round(cv.clientWidth * dpr * scale));
    var h = Math.max(1, Math.round(cv.clientHeight * dpr * scale));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w; cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.res, w, h);
    }
    place();
  }

  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', function (e) {
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  var start = performance.now();
  var running = true;
  var raf = 0;

  function frame(now) {
    if (!running) return;
    var t = (now - start) / 1000;
    var intro = reduce ? 1 : Math.min(1, Math.max(0, (t - 0.15) / 2.1));
    var eased = 1 - Math.pow(1 - intro, 3);
    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;
    gl.uniform1f(U.time, t);
    gl.uniform1f(U.intro, eased);
    gl.uniform2f(U.ptr, reduce ? 0 : ptr.x, reduce ? 0 : ptr.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }

  function drawStill() {
    size();
    gl.uniform1f(U.time, 0.6);
    gl.uniform1f(U.intro, 1);
    gl.uniform2f(U.ptr, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  size();
  window.addEventListener('resize', function () {
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    size();
    if (!running) drawStill();
  }, { passive: true });

  if (reduce) { drawStill(); return; }

  var hero = cv.closest('.hero');
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!running) { running = true; start = performance.now() - 3000; raf = requestAnimationFrame(frame); }
        } else {
          running = false;
          cancelAnimationFrame(raf);
        }
      });
    }, { threshold: 0.02 }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (!running) { running = true; start = performance.now() - 3000; raf = requestAnimationFrame(frame); }
  });
  raf = requestAnimationFrame(frame);
})();
