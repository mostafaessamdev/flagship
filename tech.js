/* Tech background: receding grid + drifting node network + scan line.
   One canvas, transform-free, capped DPR, paused when the tab is hidden. */
(function () {
  'use strict';
  var cv = document.getElementById('tech');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1, nodes = [], scrollY = 0, t = 0, raf = 0;

  var BLUE = '46,107,255';
  var LIME = '198,245,66';

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = W < 620 ? 22 : 38;
    nodes = [];
    for (var i = 0; i < n; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: Math.random() * 1.5 + 0.6,
        p: Math.random() * 6.28
      });
    }
  }

  function grid(off) {
    var horizon = H * 0.56;
    var bottom = H + 40;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(' + BLUE + ',0.17)';
    ctx.beginPath();
    var i, x;
    for (i = -7; i <= 7; i++) {
      x = W / 2 + i * (W / 6);
      ctx.moveTo(W / 2 + i * (W * 0.010), horizon);
      ctx.lineTo(x, bottom);
    }
    var rows = 15;
    for (i = 0; i < rows; i++) {
      var f = (i + (off % 1)) / rows;
      var y = horizon + Math.pow(f, 2.1) * (bottom - horizon);
      if (y > bottom) continue;
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    var g = ctx.createLinearGradient(0, horizon - H * 0.22, 0, horizon + H * 0.05);
    g.addColorStop(0, 'rgba(' + BLUE + ',0)');
    g.addColorStop(0.72, 'rgba(' + BLUE + ',0.10)');
    g.addColorStop(1, 'rgba(' + BLUE + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, horizon - H * 0.22, W, H * 0.27);
  }

  function network(shift) {
    var i, j, a, b, dx, dy, d, lim = W < 620 ? 118 : 168;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j];
        dx = a.x - b.x;
        dy = a.y - b.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d > lim) continue;
        var pulse = 0.5 + 0.5 * Math.sin(t * 0.0016 + a.p);
        ctx.strokeStyle = 'rgba(' + BLUE + ',' + (0.22 * (1 - d / lim) * (0.55 + pulse * 0.6)).toFixed(3) + ')';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + shift);
        ctx.lineTo(b.x, b.y + shift);
        ctx.stroke();
      }
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      var glow = 0.45 + 0.55 * Math.sin(t * 0.0022 + a.p);
      ctx.fillStyle = 'rgba(' + LIME + ',' + (0.20 + glow * 0.35).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(a.x, a.y + shift, a.r, 0, 6.2832);
      ctx.fill();
    }
  }

  function scan() {
    var period = 7200;
    var f = (t % period) / period;
    var y = f * (H + 120) - 60;
    var g = ctx.createLinearGradient(0, y - 40, 0, y + 40);
    g.addColorStop(0, 'rgba(' + LIME + ',0)');
    g.addColorStop(0.5, 'rgba(' + LIME + ',0.05)');
    g.addColorStop(1, 'rgba(' + LIME + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 40, W, 80);
    ctx.strokeStyle = 'rgba(' + LIME + ',0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  function frame(now) {
    raf = 0;
    t = now || 0;
    var i;
    for (i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < -20) a.x = W + 20;
      if (a.x > W + 20) a.x = -20;
      if (a.y < -20) a.y = H + 20;
      if (a.y > H + 20) a.y = -20;
    }
    ctx.clearRect(0, 0, W, H);
    grid(scrollY * 0.0016);
    var shift = -((scrollY * 0.06) % H);
    network(shift);
    network(shift - H);
    network(shift + H);
    scan();
    if (!reduce) raf = requestAnimationFrame(frame);
  }

  function request() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  size();
  request();
  window.addEventListener('resize', function () { size(); request(); });
  window.addEventListener('scroll', function () { scrollY = window.scrollY || window.pageYOffset || 0; request(); }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    else request();
  });
})();
