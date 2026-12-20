
/* Modlenta bead: a small floating bead of liquid chrome.
   Real 3D (raymarched metal, reflected studio), alive but quiet, speaks on click.
   No libraries, no external requests beyond its own six voice files. */
(function () {
  'use strict';
  if (document.getElementById('bead')) return;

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
    'uniform vec2  uPointer;',
    'uniform float uPointerOn;',
    'uniform int   uSteps;',
    'uniform float uDisp;',
    'uniform float uMotion;',
    'uniform float uDim;',
    'uniform vec3  uPulse;',
    'uniform float uPulseT;',
    'uniform float uPulseAmp;',
    'out vec4 outColor;',

    'float smin(float a, float b, float k){',
    '  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);',
    '  return mix(b, a, h) - k * h * (1.0 - h);',
    '}',

    'void lobe(inout float d, vec3 p, float t, float phase, float rad, float orbit, float speed){',
    '  float a = t * speed + phase * 2.399;',
    '  vec3 c = vec3(cos(a) * orbit, 0.34 * sin(t * 0.23 + phase * 2.1), sin(a) * orbit * 0.85 + 0.12 * cos(t * 0.19 + phase));',
    '  float r = rad + 0.06 * sin(t * 0.41 + phase * 2.3);',
    '  d = smin(d, length(p - c) - r, 0.34);',
    '}',

    'float map(vec3 p){',
    '  float t = uTime * uMotion;',
    '  vec3 q = p;',
    '  q.xz = mat2(cos(t * 0.11), -sin(t * 0.11), sin(t * 0.11), cos(t * 0.11)) * q.xz;',
    '  float d = length(q) - 0.27;',
    '  lobe(d, q, t, 0.0, 0.21, 0.26, 0.24);',
    '  lobe(d, q, t, 1.0, 0.17, 0.34, 0.19);',
    '  lobe(d, q, t, 2.0, 0.19, 0.23, 0.28);',
    '  lobe(d, q, t, 3.0, 0.16, 0.37, 0.17);',
    '  lobe(d, q, t, 4.0, 0.18, 0.28, 0.22);',
    '  lobe(d, q, t, 5.0, 0.15, 0.35, 0.26);',
    // the pointer pulls a tongue of metal toward it
    '  vec3 pb = vec3(uPointer.x * 0.80, uPointer.y * 0.62, 0.58);',
    '  float pr = 0.11 + 0.05 * uPointerOn;',
    '  d = smin(d, length(q - pb) - pr, 0.38);',
    // fine liquid ripple across the surface
    '  d += 0.005 * sin(7.0 * q.x + t * 0.8) * sin(6.0 * q.y - t * 1.05) * sin(5.0 * q.z + t * 0.62);',
    // a click sends a wave through the metal
    '  if (uPulseAmp > 0.001) {',
    '    float pd = length(q - uPulse);',
    '    float ring = sin(pd * 15.0 - uPulseT * 10.0);',
    '    d += ring * exp(-pd * 2.4) * exp(-uPulseT * 2.6) * 0.050 * uPulseAmp;',
    '  }',
    '  return d;',
    '}',

    'vec2 iSphere(vec3 ro, vec3 rd, float r){',
    '  float b = dot(ro, rd);',
    '  float c = dot(ro, ro) - r * r;',
    '  float h = b * b - c;',
    '  if (h < 0.0) return vec2(-1.0);',
    '  h = sqrt(h);',
    '  return vec2(-b - h, -b + h);',
    '}',

    'vec3 normalAt(vec3 p){',
    '  vec2 e = vec2(0.0014, -0.0014);',
    '  return normalize(',
    '    e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +',
    '    e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));',
    '}',

    // ---- studio environment: sharp-edged panels are what make chrome read as chrome
    'vec2 dirToUV(vec3 rd){',
    '  float az = atan(rd.x, rd.z) / 3.14159265;',
    '  float el = asin(clamp(rd.y, -1.0, 1.0)) / 1.5707963;',
    '  return vec2(az, el);',
    '}',

    'float panel(vec2 uv, vec2 c, vec2 hs, float soft){',
    '  vec2 d = abs(uv - c) - hs;',
    '  return 1.0 - smoothstep(-soft, soft, max(d.x, d.y));',
    '}',

    'vec3 env(vec3 rd){',
    '  vec2 uv = dirToUV(rd);',
    '  float el = uv.y;',
    // the room: dark floor, brighter wall, lit ceiling
    '  vec3 col = mix(vec3(0.10, 0.11, 0.135), vec3(0.34, 0.36, 0.40), smoothstep(-0.55, 0.85, el));',
    '  col *= mix(0.18, 1.0, smoothstep(-0.95, -0.02, el));',
    '  col += vec3(0.34, 0.38, 0.48) * smoothstep(0.40, 0.95, el) * 0.60;',

    // structure fades out at the poles, where the angular map collapses
    '  float pole = 1.0 - smoothstep(0.72, 0.97, abs(el));',

    // the window: one bright block with dark mullions across it
    '  float block = panel(uv, vec2(0.28, 0.20), vec2(0.30, 0.24), 0.015);',
    '  col += vec3(0.90, 0.94, 1.0) * block * 0.80 * pole;',
    '  float mull = panel(uv, vec2(0.28, 0.20), vec2(0.0045, 0.24), 0.0035)',
    '             + panel(uv, vec2(0.28, 0.20), vec2(0.30, 0.0045), 0.0035);',
    '  col *= 1.0 - clamp(mull, 0.0, 1.0) * 0.88 * block * pole;',

    // key softbox, upper left
    '  col += vec3(1.0, 0.99, 0.97) * panel(uv, vec2(-0.32, 0.38), vec2(0.20, 0.12), 0.012) * 5.2 * pole;',
    // small fill softbox, upper right
    '  col += vec3(0.86, 0.91, 1.0) * panel(uv, vec2(0.36, 0.52), vec2(0.10, 0.06), 0.010) * 2.2 * pole;',
    // one thin strip light
    '  col += vec3(1.0) * panel(uv, vec2(0.52, 0.02), vec2(0.022, 0.55), 0.012) * 0.85 * pole;',
    // a small hard point light, upper right: gives the metal its glint
    '  col += vec3(1.0, 0.98, 0.95) * panel(uv, vec2(0.14, 0.60), vec2(0.012, 0.010), 0.004) * 9.0 * pole;',
    '  col += vec3(0.85, 0.92, 1.0) * panel(uv, vec2(-0.72, 0.05), vec2(0.008, 0.007), 0.003) * 6.0 * pole;',
    // electric blue panel, lower right
    '  col += vec3(0.10, 0.28, 1.0) * panel(uv, vec2(0.58, -0.46), vec2(0.21, 0.095), 0.015) * 3.2;',
    // acid lime panel, left
    '  col += vec3(0.68, 1.0, 0.14) * panel(uv, vec2(-0.64, -0.18), vec2(0.13, 0.062), 0.015) * 2.6;',
    // dark floor seam with a thin bright line on it
    '  col *= mix(0.22, 1.0, smoothstep(-0.05, 0.02, el));',
    '  col += vec3(0.60, 0.68, 0.85) * (1.0 - smoothstep(0.0, 0.010, abs(el + 0.004))) * 1.0 * pole;',
    '  return col;',
    '}',

    'vec3 shade(vec3 p, vec3 n, vec3 rd){',
    '  vec3 r = reflect(rd, n);',
    '  float fres = pow(1.0 - clamp(dot(-rd, n), 0.0, 1.0), 3.0);',
    '  vec3 col;',
    '  if (uDisp > 0.5) {',
    '    vec3 t1 = normalize(cross(n, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));',
    '    vec3 nR = normalize(n + t1 * 0.006);',
    '    vec3 nB = normalize(n - t1 * 0.006);',
    '    col = vec3(env(reflect(rd, nR)).r, env(r).g, env(reflect(rd, nB)).b);',
    '  } else {',
    '    col = env(r);',
    '  }',
    '  col = mix(col, col * vec3(0.90, 0.95, 1.10), 0.30);',
    '  col += vec3(0.55, 0.95, 0.15) * fres * 0.10 * smoothstep(0.2, -0.9, n.x);',
    '  col += vec3(0.18, 0.38, 1.0) * fres * 0.14 * smoothstep(0.2, 0.95, n.x);',
    '  col += vec3(0.85, 0.90, 1.0) * pow(fres, 2.2) * 0.22;',
    '  return col;',
    '}',

    'vec3 background(vec2 uv){',
    '  vec2 q = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);',
    '  float r = length(q);',
    '  vec3 col = mix(vec3(0.024, 0.030, 0.048), vec3(0.005, 0.006, 0.011), smoothstep(0.0, 1.05, r));',
    '  col += vec3(0.02, 0.035, 0.08) * smoothstep(0.9, 0.1, r) * 0.5;',
    '  return col;',
    '}',

    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',

    'vec3 aces(vec3 x){',
    '  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);',
    '}',

    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;',
    '  p.y -= 0.02;',
    '  vec3 ro = vec3(0.0, 0.0, 3.55);',
    '  vec3 rd = normalize(vec3(p, -2.55));',

    '  float glow = 1e9;',
    '  float tBest = 0.0;',
    '  float tHit = -1.0;',
    '  vec2 bs = iSphere(ro, rd, 1.10);',
    '  if (bs.y > 0.0) {',
    '    float t = max(bs.x, 0.0);',
    '    float tmax = bs.y;',
    '    float best = 1e9;',
    '    for (int i = 0; i < 96; i++) {',
    '      if (i >= uSteps) break;',
    '      vec3 pos = ro + rd * t;',
    '      float d = map(pos);',
    '      if (d < best) { best = d; tBest = t; }',
    '      if (d < 0.0010 + 0.0006 * t) { tHit = t; break; }',
    '      t += d * 0.85;',
    '      if (t > tmax) break;',
    '    }',
    '    glow = best;',
    '  }',

    '  vec3 bg = vec3(0.0);',


    '  float alpha = 0.0;',
    '  vec3 col = bg;',
    '  if (tHit > 0.0) {',
    '    vec3 pos = ro + rd * tHit;',
    '    vec3 n = normalAt(pos);',
    '    col = shade(pos, n, rd);',
    '    alpha = 1.0;',
    '  } else if (glow < 0.014) {',
    '    vec3 pos = ro + rd * tBest;',
    '    vec3 n = normalAt(pos);',
    '    vec3 edge = shade(pos, n, rd);',
    '    float px = max(tBest, 0.6) * 2.0 / uRes.y;',
    '    float a = clamp(0.5 - glow / px, 0.0, 1.0);',
    '    col = edge;',
    '    alpha = a;',
    '  }',

    '  col = aces(col * 1.05);',
    '  col = pow(col, vec3(1.0 / 2.2));',
    '  col *= uDim;',
    '  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) / 255.0;',
    '  outColor = vec4(col * alpha, alpha);',
    '}'
  ].join('\n');

  var LINES = {
    en: [
      'Hi, I am Modlenta. We build websites, web apps and AI assistants for small businesses.',
      'Fixed price, fixed delivery date, and the person you talk to is the one who builds it.',
      'Everything you see here is running right now. Try it.'
    ],
    ar: [
      'أهلاً، أنا مودلينتا. بنبني مواقع وتطبيقات ومساعدين ذكاء اصطناعي للشركات الصغيرة.',
      'سعر ثابت، وميعاد تسليم ثابت، واللي بتكلمه هو نفسه اللي بيبني الشغل.',
      'كل حاجة بتشوفها هنا شغالة فعلاً. تقدر تجربها دلوقتي.'
    ]
  };
  var SRC = {
    'en-1': './blob-en-1.mp3', 'en-2': './blob-en-2.mp3', 'en-3': './blob-en-3.mp3',
    'ar-1': './blob-ar-1.mp3', 'ar-2': './blob-ar-2.mp3', 'ar-3': './blob-ar-3.mp3'
  };

  // ---------------------------------------------------------------- markup
  var wrap = document.createElement('div');
  wrap.id = 'bead';
  wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:60;width:74px;height:74px;' +
    'pointer-events:none;will-change:transform;transform:translate3d(0,0,0)';

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Modlenta, the talking metal bead. Play the next line.');
  btn.setAttribute('aria-pressed', 'false');
  btn.style.cssText = 'position:relative;pointer-events:auto;width:74px;height:74px;padding:0;margin:0;border:0;' +
    'background:none;border-radius:50%;cursor:pointer;-webkit-tap-highlight-color:transparent;' +
    'touch-action:pan-y;display:block;overflow:visible';

  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'width:100%;height:100%;display:block;border-radius:50%;' +
    'filter:drop-shadow(0 6px 22px rgba(0,0,0,.55))';
  btn.appendChild(cv);

  var say = document.createElement('span');
  say.setAttribute('aria-live', 'polite');
  say.style.cssText = 'position:absolute;top:50%;right:calc(100% + 12px);width:max-content;' +
    'pointer-events:none;max-width:min(46vw,270px);opacity:0;transform:translateY(calc(-50% + 3px));' +
    'transition:opacity .45s ease, transform .45s ease;font-family:var(--mono,ui-monospace,monospace);' +
    'font-size:11.5px;line-height:1.5;letter-spacing:.01em;color:#EDEAE4;text-align:right;' +
    'text-shadow:0 1px 3px rgba(0,0,0,.95), 0 0 22px rgba(0,0,0,.85)';

  var muteTag = document.createElement('span');
  muteTag.textContent = 'MUTED';
  muteTag.style.cssText = 'pointer-events:none;position:absolute;right:6px;bottom:-13px;font-family:var(--mono,ui-monospace,monospace);' +
    'font-size:8px;letter-spacing:.18em;color:rgba(237,234,228,.55);opacity:0;transition:opacity .3s ease';

  wrap.appendChild(btn);
  wrap.appendChild(say);
  btn.appendChild(muteTag);
  document.body.appendChild(wrap);

  // ---------------------------------------------------------------- gl
  var gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' });
  if (!gl) { btn.style.display = 'none'; return; }

  function compile(t, s) {
    var sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'compile');
    return sh;
  }
  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  } catch (e) {
    if (window.console) console.warn('[bead] webgl unavailable');
    btn.style.display = 'none';
    return;
  }
  var U = {};
  ['uRes','uTime','uPointer','uPointerOn','uSteps','uDisp','uMotion','uDim','uPulse','uPulseT','uPulseAmp'].forEach(function (n) {
    U[n] = gl.getUniformLocation(prog, n);
  });
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var SIZE = 74, steps = 68, disp = 1;

  function beadPx() { return window.innerWidth < 860 ? 72 : 86; }
  function size() {
    var px0 = beadPx();
    btn.style.width = px0 + 'px';
    btn.style.height = px0 + 'px';
    wrap.style.width = px0 + 'px';
    wrap.style.height = px0 + 'px';
    var r = btn.getBoundingClientRect();
    SIZE = Math.max(48, Math.round(r.width || px0));
    var px = Math.round(SIZE * DPR);
    if (cv.width !== px || cv.height !== px) { cv.width = px; cv.height = px; }
    gl.viewport(0, 0, px, px);
    gl.uniform2f(U.uRes, px, px);
  }
  size();
  gl.uniform1i(U.uSteps, steps);
  gl.uniform1f(U.uDisp, disp);
  gl.uniform1f(U.uMotion, reduce ? 0.4 : 1.0);
  gl.uniform1f(U.uDim, 1.0);
  gl.uniform3f(U.uPulse, 0, 0, 0.58);
  gl.uniform1f(U.uPulseT, 0);
  gl.uniform1f(U.uPulseAmp, 0);
  window.addEventListener('resize', function () { setTimeout(function () { size(); measure(); retarget(); }, 150); }, { passive: true });

  // ---------------------------------------------------------------- state
  var lang = function () {
    var l = document.documentElement.getAttribute('lang');
    return l === 'ar' ? 'ar' : 'en';
  };
  var idx = 0, muted = false, everPlayed = false, audio = null, hideTimer = 0, speaking = false;
  var pT = { x: 0, y: 0 }, p = { x: 0, y: 0 }, pOn = 0, pulse = { t: 0, amp: 0 };
  var rect = { x: 0, y: 0, w: 1, h: 1 };

  function measure() {
    var r = btn.getBoundingClientRect();
    rect = { x: r.left, y: r.top, w: r.width || 1, h: r.height || 1 };
  }

  // ---- where the bead may live: quiet margins, never over a link, a button or a heading
  var pos = { x: 0, y: 0 }, target = { x: 0, y: 0 }, placed = false;

  function spots() {
    var W = window.innerWidth, H = window.innerHeight;
    var m = 16;
    var mobile = W < 860;
    var fx = mobile
      ? [[0.83, 0.17], [0.83, 0.55], [0.17, 0.76], [0.83, 0.87], [0.17, 0.30]]
      : [[0.93, 0.28], [0.07, 0.62], [0.92, 0.80], [0.08, 0.24], [0.93, 0.52], [0.07, 0.86]];
    var out = [];
    for (var i = 0; i < fx.length; i++) {
      out.push({
        x: Math.max(m, Math.min(W - m, fx[i][0] * W)),
        y: Math.max(m + 60, Math.min(H - m - 60, fx[i][1] * H))
      });
    }
    return out;
  }

  function busy(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest && el.closest('#bead')) return false;
    return !!(el.closest && el.closest('a,button,h1,h2,h3,h4,input,textarea,select,label,video,iframe'));
  }

  // text-bearing elements: a word of copy is something to avoid when there is room elsewhere
  function texty(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.closest && el.closest('#bead')) return false;
    if (el.matches && el.matches('p,span,li,h1,h2,h3,h4,h5,h6,a,button,label,strong,em,b,i,small,code,pre,figcaption,td,th,dt,dd,img,video,iframe,svg,canvas')) return true;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim().length > 1) return true;
    }
    return false;
  }

  // generated previews and other embeds: never sit on one, whatever it contains
  function embeds() {
    var out = [];
    var list = document.querySelectorAll('iframe, video, object, embed');
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (r.width > 2 && r.height > 2) out.push(r);
    }
    return out;
  }

  function onEmbed(point, half, fr) {
    var x0 = point.x - half, x1 = point.x + half, y0 = point.y - half, y1 = point.y + half;
    for (var i = 0; i < fr.length; i++) {
      var r = fr[i];
      if (x1 > r.left - 8 && x0 < r.right + 8 && y1 > r.top - 8 && y0 < r.bottom + 8) return true;
    }
    return false;
  }

  // sample the whole box, not just its centre: corners were letting a preview slip under an edge
  function overlapArea(point, half, fr) {
    var x0 = point.x - half, x1 = point.x + half, y0 = point.y - half, y1 = point.y + half, area = 0;
    for (var i = 0; i < fr.length; i++) {
      var r = fr[i];
      var ix = Math.min(x1, r.right) - Math.max(x0, r.left);
      var iy = Math.min(y1, r.bottom) - Math.max(y0, r.top);
      if (ix > 0 && iy > 0) area += ix * iy;
    }
    return area;
  }

  function cost(point, half, fr, withText) {
    var c = 0;
    if (overlapArea(point, half, fr) > 0) c += 5000;
    if (point.y - half < 92) c += 60;   // the header band: legal, but only if nothing better exists
    var r = half * 0.9, W = window.innerWidth, H = window.innerHeight;
    for (var i = -1; i <= 1; i++) {
      for (var j = -1; j <= 1; j++) {
        var x = point.x + i * r, y = point.y + j * r;
        if (x < 2 || x > W - 2 || y < 2 || y > H - 2) { c += 4000; continue; }
        var el = document.elementFromPoint(x, y);
        if (!el) { c += 4; continue; }
        if (el.closest && el.closest('#bead')) continue;
        if (busy(el)) c += 200;
        else if (texty(el)) c += 1;
      }
    }
    if (withText) {
      var leftSide = point.x < W * 0.5;
      var tw = Math.min(W * 0.44, 210), th = 54, gap = 12;
      var x0 = leftSide ? point.x + half + gap : point.x - half - gap - tw;
      var y0 = point.y - th / 2;
      for (var f2 = 0; f2 < fr.length; f2++) {
        var rr = fr[f2];
        if (x0 + tw > rr.left - 6 && x0 < rr.right + 6 && y0 + th > rr.top - 6 && y0 < rr.bottom + 6) c += 3000;
      }
      var pts = [[x0, y0], [x0 + tw, y0], [x0, y0 + th], [x0 + tw, y0 + th], [x0 + tw / 2, y0 + th / 2]];
      for (var k = 0; k < pts.length; k++) {
        if (pts[k][0] < 4 || pts[k][0] > W - 4) { c += 4000; continue; }
        var e2 = document.elementFromPoint(pts[k][0], pts[k][1]);
        if (e2 && e2.closest && e2.closest('#bead')) continue;
        if (busy(e2)) c += 120;
        else if (texty(e2)) c += 1;
      }
    }
    return c;
  }

  // a grid of positions across the whole viewport, for when the fixed spots are all taken
  function grid() {
    var W = window.innerWidth, H = window.innerHeight;
    var r = (rect.w || 74) / 2, m = 8;
    var out = [];
    for (var i = 0; i <= 8; i++) {
      for (var j = 0; j <= 12; j++) {
        out.push({
          x: m + r + (W - 2 * (m + r)) * (i / 8),
          y: m + r + (H - 2 * (m + r)) * (j / 12)
        });
      }
    }
    return out;
  }

  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h > 0 ? Math.min(1, Math.max(0, (window.scrollY || 0) / h)) : 0;
  }

  function retarget(withText) {
    var list = spots();
    var fr = embeds();
    var start = Math.round(progress() * (list.length - 1));
    var base = list[start];
    var half = (rect.w || 74) / 2 + 6;
    var here = { x: target.x, y: target.y };

    var order = [];
    if (placed) order.push(here);
    for (var k = 0; k < list.length; k++) order.push(list[(start + k) % list.length]);
    var gr = grid();
    gr.sort(function (a, b) {
      var da = Math.abs(a.x - base.x) + Math.abs(a.y - base.y);
      var db = Math.abs(b.x - base.x) + Math.abs(b.y - base.y);
      return da - db;
    });
    order = order.concat(gr);

    var best = null, bestCost = 1e18, bestD = 1e18;
    for (var i = 0; i < order.length; i++) {
      var c = order[i];
      var cc = cost(c, half, fr, withText);
      if (cc === 0) { best = c; bestCost = 0; break; }
      var d = Math.abs(c.x - base.x) + Math.abs(c.y - base.y);
      if (cc < bestCost || (cc === bestCost && d < bestD)) { best = c; bestCost = cc; bestD = d; }
    }
    if (best) {
      target = best;
      window.__bead = { x: Math.round(best.x), y: Math.round(best.y), cost: bestCost };
    }
  }

  function place() {
    measure();
    retarget();
    if (!placed) { pos.x = target.x; pos.y = target.y; placed = true; }
  }
  place();
  window.addEventListener('scroll', function () { measure(); retarget(); }, { passive: true });
  window.addEventListener('resize', function () { measure(); retarget(); }, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(function () { measure(); retarget(); }, 250); }, { passive: true });

  var moT = 0;
  function revisit() { clearTimeout(moT); moT = setTimeout(function () { measure(); retarget(speaking); }, 240); }
  try {
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (t && t.nodeType === 1 && t.closest && t.closest('#bead')) continue;
        revisit();
        return;
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'src', 'srcdoc'] });
  } catch (e) {}
  window.addEventListener('load', revisit);
  function watchFrames() {
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) {
      if (fr[i].__beadWatched) continue;
      fr[i].__beadWatched = true;
      fr[i].addEventListener('load', revisit);
    }
  }
  watchFrames();
  setInterval(watchFrames, 2000);
  document.addEventListener('click', function () { setTimeout(revisit, 260); }, true);

  function setMuteTag() {
    muteTag.style.opacity = muted ? '1' : '0';
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.setAttribute('aria-label', muted
      ? 'Modlenta bead, sound is muted. Click to hear the next line.'
      : 'Modlenta bead. Click to hear the next line.');
  }
  setMuteTag();

  function hideSay() {
    clearTimeout(hideTimer);
    say.style.opacity = '0';
    say.style.transform = 'translateY(calc(-50% + 3px))';
  }

  function stop() {
    speaking = false;
    if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) {} }
    hideSay();
  }

  function play() {
    var l = lang(), i = idx % 3;
    speaking = true;
    measure();
    retarget(true);
    say.textContent = LINES[l][i];
    say.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    say.style.opacity = '1';
    say.style.transform = 'translateY(-50%)';
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideSay, 9000);
    pulse.t = 0; pulse.amp = 1;
    idx++;
    if (muted) return;
    if (audio) { try { audio.pause(); } catch (e) {} }
    var a = new Audio(SRC[l + '-' + (i + 1)]);
    a.addEventListener('ended', function () { speaking = false; hideTimer = setTimeout(hideSay, 2600); });
    a.addEventListener('error', function () { speaking = false; });
    audio = a;
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () { /* missing or blocked: text stays */ });
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (speaking) { stop(); return; }
    if (!everPlayed) { everPlayed = true; muted = false; setMuteTag(); }
    play();
  }, { passive: true });

  // muted toggle: long-press / right click / double tap keeps it discoverable without a box
  var pressTimer = 0;
  btn.addEventListener('pointerdown', function () {
    pressTimer = setTimeout(function () { muted = !muted; if (muted) stop(); setMuteTag(); }, 650);
  }, { passive: true });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
    btn.addEventListener(ev, function () { clearTimeout(pressTimer); }, { passive: true });
  });
  btn.addEventListener('contextmenu', function (e) { e.preventDefault(); muted = !muted; if (muted) stop(); setMuteTag(); });

  // pointer lean: only reacts when the cursor is near the bead
  window.addEventListener('pointermove', function (e) {
    var dx = e.clientX - (pos.x);
    var dy = e.clientY - (pos.y);
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < 260) {
      pT.x = Math.max(-1, Math.min(1, dx / 130));
      pT.y = Math.max(-1, Math.min(1, -dy / 130));
      pOn = 1;
    } else { pOn = 0; }
  }, { passive: true });

  // ---------------------------------------------------------------- loop
  var t0 = performance.now(), last = t0, running = true, slowUntil = 0, checkAt = 0;
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });

  function frame(now) {
    if (!running) return;
    var dt = now - last; last = now;
    p.x += (pT.x - p.x) * 0.06;
    p.y += (pT.y - p.y) * 0.06;
    if (pulse.amp > 0.001) { pulse.t += Math.min(dt, 64) / 1000; if (pulse.t > 2.6) pulse.amp = 0; }

    if (!placed) place();
    var gap = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y);
    var k = gap > 40 ? 0.34 : 0.055;
    pos.x += (target.x - pos.x) * k;
    pos.y += (target.y - pos.y) * k;
    var bobY = reduce ? 0 : Math.sin((now - t0) / 2600) * 3.2;
    wrap.style.transform = 'translate3d(' + (pos.x - (rect.w || 74) / 2) + 'px,' + (pos.y - (rect.h || 74) / 2 + bobY) + 'px,0)';
    var leftSide = pos.x < window.innerWidth * 0.5;
    say.style.textAlign = leftSide ? 'left' : 'right';
    say.style.right = leftSide ? 'auto' : 'calc(100% + 12px)';
    say.style.left = leftSide ? 'calc(100% + 12px)' : 'auto';

    // if something new has landed under the bead (a generated preview, a wall of text), move
    if (now > checkAt) {
      checkAt = now + 600;
      var h2 = (rect.w || 74) / 2 + 6;
      if (cost({ x: target.x, y: target.y }, h2, embeds(), speaking) > 0) revisit();
    }

    gl.uniform1f(U.uTime, (now - t0) / 1000);
    gl.uniform2f(U.uPointer, p.x, p.y);
    gl.uniform1f(U.uPointerOn, pOn);
    gl.uniform3f(U.uPulse, 0, 0, 0.58);
    gl.uniform1f(U.uPulseT, pulse.t);
    gl.uniform1f(U.uPulseAmp, pulse.amp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // the bead is tiny; it runs at half rate when the page is idle to save battery
    var idle = !speaking && pOn === 0 && pulse.amp === 0;
    if (idle && now < slowUntil) { requestAnimationFrame(frame); return; }
    slowUntil = idle ? now + 16 : 0;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
