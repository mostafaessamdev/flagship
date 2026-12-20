/* MODLENTA site builder — page renderer. Builds a complete, self-contained HTML file. */
window.GEN_BUILD = (function () {
  'use strict';

  var SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
  var AR = "'SF Arabic',system-ui,'Segoe UI',Tahoma,'Geeza Pro',sans-serif";

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hexA(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function L(v, lang) { return (v && (v[lang] || v.en)) || ''; }
  function slug(s) {
    var out = String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return out || 'site';
  }

  function css(t, art) {
    var dark = t.tone === 'dark';
    var body = t.disp.indexOf('Georgia') === 0 ? SANS : t.disp;
    return [
      ':root{--bg:' + t.bg + ';--panel:' + t.panel + ';--ink:' + t.ink + ';--dim:' + t.dim + ';--acc:' + t.acc + ';--line:' + t.line + ';--disp:' + t.disp + ';--body:' + body + '}',
      '*,*::before,*::after{box-sizing:border-box}',
      'html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}',
      'body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--body);font-size:16.5px;line-height:1.62;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}',
      'html[lang="ar"] body{font-family:' + AR + '}',
      'img,svg{display:block;max-width:100%}a{color:inherit;text-decoration:none}',
      '::selection{background:var(--acc);color:' + t.bg + '}',
      ':focus-visible{outline:2px solid var(--acc);outline-offset:3px}',
      '.wrap{width:100%;max-width:1140px;margin:0 auto;padding:0 clamp(20px,5vw,48px)}',
      '.kick{font-family:' + SANS + ';font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:var(--dim);margin:0 0 18px;display:flex;align-items:center;gap:10px}',
      '.kick::before{content:"";width:26px;height:1px;background:var(--acc);flex:none}',
      'html[lang="ar"] .kick{font-family:' + AR + ';letter-spacing:.06em}',

      /* header */
      '.hd{position:sticky;top:0;z-index:20;background:' + hexA(t.bg, 0.86) + ';-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%);border-bottom:1px solid var(--line)}',
      '.hd__in{display:flex;align-items:center;justify-content:space-between;gap:16px;height:64px}',
      '.hd__n{font-family:var(--disp);font-weight:700;font-size:15px;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(46vw,520px)}',
      'html[lang="ar"] .hd__n{letter-spacing:0;font-size:16px}',
      '.hd__nav{display:none;gap:26px}',
      '@media(min-width:760px){.hd__nav{display:flex}}',
      '.hd__nav a{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--dim);transition:color .3s}',
      '.hd__nav a:hover{color:var(--ink)}',
      'html[lang="ar"] .hd__nav a{letter-spacing:0;font-size:12.5px}',
      '.hd__c{font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:9px 16px;border:1px solid var(--line);border-radius:999px;white-space:nowrap;transition:background .3s,color .3s,border-color .3s}',
      '.hd__c:hover{background:var(--acc);border-color:var(--acc);color:' + t.bg + '}',
      'html[lang="ar"] .hd__c{letter-spacing:0;font-size:12px}',
      '@media(max-width:600px){.hd__c{display:none}.hd__n{max-width:100%;font-size:12px;letter-spacing:.09em}}',

      /* hero */
      '.hero{position:relative;overflow:hidden;padding:clamp(54px,10vw,110px) 0 clamp(56px,9vw,104px)}',
      '.hero__in{position:relative;z-index:2;display:grid;gap:clamp(28px,5vw,56px);align-items:end}',
      '@media(min-width:900px){.hero__in{grid-template-columns:minmax(0,1.35fr) minmax(0,.65fr)}}',
      '.hero__h{margin:0;font-family:var(--disp);font-weight:700;font-size:clamp(42px,9.6vw,118px);line-height:.94;letter-spacing:-.035em;text-transform:uppercase;word-break:break-word}',
      '.hero--alt .hero__in{grid-template-columns:1fr}',
      '.hero--alt .hero__tx{max-width:820px;margin:0 auto;text-align:center}',
      '.hero--alt .kick{justify-content:center}',
      '.hero--alt .tag{margin-inline:auto}',
      '.hero--alt .lead{margin-inline:auto}',
      '.hero--alt .btns{justify-content:center}',
      '.hero--alt .art{inset-inline-start:0;opacity:.55}',
      '.hero--alt{padding-top:clamp(64px,12vw,140px);padding-bottom:clamp(64px,11vw,130px)}',
      '.hero__h--long{font-size:clamp(31px,6.1vw,72px);line-height:1.02;letter-spacing:-.025em}',
      'html[lang="ar"] .hero__h{font-family:' + AR + ';letter-spacing:0;line-height:1.06;font-size:clamp(38px,8.4vw,104px);text-transform:none}',
      '.tag{margin:clamp(18px,3vw,28px) 0 0;font-family:var(--disp);font-size:clamp(19px,2.6vw,30px);line-height:1.3;letter-spacing:-.012em;color:var(--ink);max-width:24ch}',
      'html[lang="ar"] .tag{font-family:' + AR + ';max-width:28ch}',
      '.lead{margin:16px 0 0;max-width:46ch;color:var(--dim);font-size:clamp(14.5px,1.5vw,17px);line-height:1.68}',
      '.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:clamp(24px,4vw,36px)}',
      '.btn{display:inline-flex;align-items:center;gap:12px;height:48px;padding:0 24px;border-radius:999px;border:1px solid var(--line);font-size:11.5px;letter-spacing:.13em;text-transform:uppercase;transition:background .3s,color .3s,border-color .3s,transform .3s}',
      '.btn:hover{transform:translateY(-1px)}',
      '.btn--fill{background:var(--acc);border-color:var(--acc);color:' + t.bg + '}',
      '.btn--fill:hover{background:' + (dark ? t.ink : t.acc) + ';border-color:' + (dark ? t.ink : t.acc) + ';color:' + (dark ? t.bg : '#fff') + '}',
      'html[lang="ar"] .btn{letter-spacing:0;font-size:12.5px}',
      '.hero__side{position:relative;min-height:180px}',
      '.art{position:absolute;inset-block:0;inset-inline-start:48%;inset-inline-end:0;z-index:1;pointer-events:none;opacity:.95}',
      '@media(max-width:760px){.art{inset-inline-start:16%}}',
      '.art--orb{background:radial-gradient(circle at 62% 40%,' + hexA(t.acc, dark ? 0.55 : 0.42) + ' 0%,' + hexA(t.acc, 0.12) + ' 38%,transparent 68%)}',
      '.art--orb::after{content:"";position:absolute;inset:14% 6% 6% 22%;border:1px solid ' + hexA(t.acc, 0.35) + ';border-radius:50%}',
      '.art--arcs{background:repeating-radial-gradient(circle at 74% 36%,' + hexA(t.acc, 0.30) + ' 0 1px,transparent 1px 46px)}',
      '.art--grid{background:repeating-linear-gradient(90deg,' + hexA(t.acc, 0.20) + ' 0 1px,transparent 1px 46px),repeating-linear-gradient(0deg,' + hexA(t.acc, 0.16) + ' 0 1px,transparent 1px 46px);-webkit-mask-image:radial-gradient(70% 70% at 70% 30%,#000 20%,transparent 75%);mask-image:radial-gradient(70% 70% at 70% 30%,#000 20%,transparent 75%)}',
      '.art--bars{background:repeating-linear-gradient(90deg,' + hexA(t.acc, 0.38) + ' 0 2px,transparent 2px 16px);-webkit-mask-image:linear-gradient(to right,transparent 4%,#000 62%);mask-image:linear-gradient(to right,transparent 4%,#000 62%)}',

      /* generic block */
      '.blk{padding:clamp(52px,8.5vw,104px) 0;border-top:1px solid var(--line)}',
      '.blk__h{margin:0;font-family:var(--disp);font-weight:700;font-size:clamp(25px,4.4vw,44px);line-height:1.06;letter-spacing:-.025em;text-transform:uppercase;max-width:22ch}',
      'html[lang="ar"] .blk__h{font-family:' + AR + ';letter-spacing:0;text-transform:none;line-height:1.18}',
      '.blk__sub{margin:12px 0 0;color:var(--dim);font-size:13.5px;max-width:52ch}',
      '.blk__head{margin-bottom:clamp(26px,4vw,44px)}',

      /* menu + price list */
      '.menu{display:grid;gap:clamp(30px,5vw,56px)}',
      '@media(min-width:860px){.menu{grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(28px,4vw,52px)}}',
      '.mg__t{margin:0 0 6px;font-family:' + SANS + ';font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--acc);padding-bottom:12px;border-bottom:1px solid var(--line)}',
      'html[lang="ar"] .mg__t{font-family:' + AR + ';letter-spacing:.04em;font-size:12px}',
      '.mi{display:grid;grid-template-columns:1fr auto;gap:6px 16px;padding:15px 0;border-bottom:1px solid var(--line)}',
      '.mi:last-child{border-bottom:0}',
      '.mi__n{font-family:var(--disp);font-weight:600;font-size:16.5px;line-height:1.35;letter-spacing:-.005em}',
      'html[lang="ar"] .mi__n{font-family:' + AR + ';font-size:17px}',
      '.mi__p{font-family:' + SANS + ';font-size:13.5px;color:var(--acc);font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:.02em}',
      '.mi__d{grid-column:1/-1;color:var(--dim);font-size:13px;line-height:1.55;margin-top:2px}',

      /* list */
      '.ls{list-style:none;margin:0;padding:0;border-bottom:1px solid var(--line)}',
      '.ls li{display:grid;grid-template-columns:auto 1fr;gap:4px 18px;padding:20px 0;border-top:1px solid var(--line);align-items:baseline}',
      '.ls__i{font-family:' + SANS + ';font-size:10px;letter-spacing:.14em;color:var(--acc);opacity:.9;padding-top:4px}',
      '.ls__t{font-family:var(--disp);font-weight:600;font-size:clamp(17px,2.2vw,22px);line-height:1.25;letter-spacing:-.01em}',
      'html[lang="ar"] .ls__t{font-family:' + AR + '}',
      '.ls__d{grid-column:2;color:var(--dim);font-size:13.5px;line-height:1.6;max-width:60ch;margin-top:4px}',

      /* steps */
      '.stp{display:grid;gap:clamp(22px,3.4vw,40px);counter-reset:s}',
      '@media(min-width:800px){.stp{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.stp__i{position:relative;padding-top:22px;border-top:1px solid var(--line)}',
      '.stp__i::before{counter-increment:s;content:counter(s,decimal-leading-zero);position:absolute;top:-9px;font-family:' + SANS + ';font-size:10px;letter-spacing:.14em;color:var(--acc);background:var(--bg);padding-inline-end:8px}',
      '.stp__t{margin:0 0 8px;font-family:var(--disp);font-weight:600;font-size:clamp(17px,2.2vw,21px);line-height:1.25;letter-spacing:-.01em}',
      'html[lang="ar"] .stp__t{font-family:' + AR + '}',
      '.stp__d{margin:0;color:var(--dim);font-size:13.5px;line-height:1.62}',

      /* facts */
      '.fct{display:grid;gap:clamp(20px,3vw,34px)}',
      '@media(min-width:760px){.fct{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.fct__i{display:grid;gap:8px;align-content:start}',
      '.fct__d{width:7px;height:7px;border-radius:50%;background:var(--acc);margin-bottom:6px}',
      '.fct__t{margin:0;font-family:var(--disp);font-weight:600;font-size:clamp(16px,2vw,19px);line-height:1.3}',
      'html[lang="ar"] .fct__t{font-family:' + AR + '}',
      '.fct__x{margin:0;color:var(--dim);font-size:13.5px;line-height:1.6}',

      /* table */
      '.tbl{width:100%;border-collapse:collapse;font-size:14px}',
      '.tbl th{font-family:' + SANS + ';font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);text-align:start;padding:0 0 12px;font-weight:400;border-bottom:1px solid var(--line)}',
      'html[lang="ar"] .tbl th{font-family:' + AR + ';letter-spacing:.04em;font-size:11.5px}',
      '.tbl td{padding:16px 0;border-bottom:1px solid var(--line);vertical-align:top}',
      '.tbl td:first-child{font-family:var(--disp);font-weight:600}',
      'html[lang="ar"] .tbl td:first-child{font-family:' + AR + '}',
      '.tbl td+td{color:var(--dim);font-size:13.5px}',

      /* plans */
      '.pln{display:grid;gap:16px}',
      '@media(min-width:820px){.pln{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}}',
      '.pln__i{border:1px solid var(--line);border-radius:14px;padding:clamp(20px,2.6vw,28px);display:grid;gap:12px;align-content:start;background:var(--panel)}',
      '.pln__i--hot{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}',
      '.pln__n{margin:0;font-family:' + SANS + ';font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--dim)}',
      'html[lang="ar"] .pln__n{font-family:' + AR + ';letter-spacing:.04em;font-size:12px}',
      '.pln__p{margin:0;font-family:var(--disp);font-weight:700;font-size:clamp(34px,5vw,46px);line-height:1;letter-spacing:-.03em}',
      '.pln__u{margin:0;color:var(--dim);font-size:13px}',
      '.pln__f{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:9px;font-size:13.5px;color:var(--dim)}',
      '.pln__f li{display:grid;grid-template-columns:auto 1fr;gap:9px;align-items:baseline}',
      '.pln__f li::before{content:"";width:5px;height:5px;border-radius:50%;background:var(--acc);flex:none;transform:translateY(-2px)}',

      /* cards */
      '.cds{display:grid;gap:16px}',
      '@media(min-width:760px){.cds{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}}',
      '.cd{border:1px solid var(--line);border-radius:14px;padding:clamp(20px,2.6vw,30px);display:grid;gap:10px;align-content:start;background:var(--panel);transition:border-color .3s,transform .3s}',
      '.cd:hover{border-color:var(--acc);transform:translateY(-2px)}',
      '.cd__m{margin:0;font-family:' + SANS + ';font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--acc)}',
      'html[lang="ar"] .cd__m{font-family:' + AR + ';letter-spacing:.04em;font-size:11.5px}',
      '.cd__t{margin:0;font-family:var(--disp);font-weight:600;font-size:clamp(19px,2.6vw,26px);line-height:1.15;letter-spacing:-.015em}',
      'html[lang="ar"] .cd__t{font-family:' + AR + '}',
      '.cd__d{margin:0;color:var(--dim);font-size:13.5px;line-height:1.6}',

      /* visit */
      '.vs{display:grid;gap:clamp(26px,4vw,52px)}',
      '@media(min-width:860px){.vs{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}',
      '.hrs{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}',
      '.hrs li{display:flex;justify-content:space-between;gap:16px;padding:13px 0;border-bottom:1px solid var(--line);font-size:14px}',
      '.hrs li span:first-child{color:var(--dim)}',
      '.hrs li span:last-child{font-variant-numeric:tabular-nums}',
      '.vs__d{display:grid;gap:14px;align-content:start}',
      '.vs__row{display:grid;gap:3px}',
      '.vs__k{font-family:' + SANS + ';font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--acc)}',
      'html[lang="ar"] .vs__k{font-family:' + AR + ';letter-spacing:.04em;font-size:11.5px}',
      '.vs__v{margin:0;font-size:15px;line-height:1.5}',
      '.vs__n{margin:0;color:var(--dim);font-size:13.5px;line-height:1.6;max-width:40ch}',

      /* footer */
      '.ft{border-top:1px solid var(--line);padding:clamp(34px,5vw,54px) 0;display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:baseline}',
      '.ft__n{font-family:var(--disp);font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:12px;margin:0}',
      'html[lang="ar"] .ft__n{font-family:' + AR + ';letter-spacing:0;font-size:13.5px}',
      '.ft__x{margin:0;color:var(--dim);font-size:11.5px;line-height:1.7;max-width:52ch}',
      '.ft__x a{color:var(--acc);border-bottom:1px solid currentColor}',
      '.skip{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
      '.skip:focus{position:fixed;inset-inline-start:12px;top:12px;width:auto;height:auto;clip-path:none;z-index:99;background:var(--acc);color:' + t.bg + ';padding:10px 16px;border-radius:8px}',
      '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}'
    ].join('\n');
  }

  /* ---------- block renderers ---------- */
  function head(b, lang) {
    return '<div class="blk__head"><h2 class="blk__h">' + esc(L(b.title, lang)) + '</h2>' +
      (b.sub ? '<p class="blk__sub">' + esc(L(b.sub, lang)) + '</p>' : '') + '</div>';
  }

  function blocks(b, lang) {
    var h = '';
    if (b.k === 'menu') {
      h += '<div class="menu">';
      b.groups.forEach(function (g) {
        h += '<div class="mg"><h3 class="mg__t">' + esc(L(g.t, lang)) + '</h3>';
        g.items.forEach(function (it) {
          h += '<div class="mi"><span class="mi__n">' + esc(L(it.n, lang)) + '</span>' +
            '<span class="mi__p">' + esc(it.p) + '</span>' +
            (it.d ? '<span class="mi__d">' + esc(L(it.d, lang)) + '</span>' : '') + '</div>';
        });
        h += '</div>';
      });
      return h + '</div>';
    }
    if (b.k === 'price') {
      h += '<div class="menu" style="grid-template-columns:1fr">';
      b.items.forEach(function (it) {
        h += '<div class="mi"><span class="mi__n">' + esc(L(it.n, lang)) + '</span>' +
          '<span class="mi__p">' + esc(it.p) + '</span>' +
          (it.d ? '<span class="mi__d">' + esc(L(it.d, lang)) + '</span>' : '') + '</div>';
      });
      return h + '</div>';
    }
    if (b.k === 'list') {
      h += '<ul class="ls">';
      b.items.forEach(function (it, i) {
        h += '<li><span class="ls__i">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
          '<span class="ls__t">' + esc(L(it.t, lang)) + '</span>' +
          '<span class="ls__d">' + esc(L(it.d, lang)) + '</span></li>';
      });
      return h + '</ul>';
    }
    if (b.k === 'steps') {
      h += '<div class="stp">';
      b.items.forEach(function (it) {
        h += '<div class="stp__i"><h3 class="stp__t">' + esc(L(it.t, lang)) + '</h3>' +
          '<p class="stp__d">' + esc(L(it.d, lang)) + '</p></div>';
      });
      return h + '</div>';
    }
    if (b.k === 'facts') {
      h += '<div class="fct">';
      b.items.forEach(function (it) {
        h += '<div class="fct__i"><span class="fct__d"></span><h3 class="fct__t">' + esc(L(it.t, lang)) + '</h3>' +
          '<p class="fct__x">' + esc(L(it.d, lang)) + '</p></div>';
      });
      return h + '</div>';
    }
    if (b.k === 'table') {
      h += '<table class="tbl"><thead><tr>';
      b.head.forEach(function (c) { h += '<th>' + esc(L(c, lang)) + '</th>'; });
      h += '</tr></thead><tbody>';
      b.rows.forEach(function (r) {
        h += '<tr>';
        r.forEach(function (c) { h += '<td>' + esc(L(c, lang)) + '</td>'; });
        h += '</tr>';
      });
      return h + '</tbody></table>';
    }
    if (b.k === 'plans') {
      h += '<div class="pln">';
      b.items.forEach(function (it, i) {
        h += '<div class="pln__i' + (i === 1 ? ' pln__i--hot' : '') + '">' +
          '<p class="pln__n">' + esc(L(it.n, lang)) + '</p>' +
          '<p class="pln__p">' + esc(it.p) + '</p>' +
          '<p class="pln__u">' + esc(L(it.d, lang)) + '</p>' +
          '<ul class="pln__f">';
        it.f.forEach(function (f) { h += '<li>' + esc(L(f, lang)) + '</li>'; });
        h += '</ul></div>';
      });
      return h + '</div>';
    }
    if (b.k === 'cards') {
      h += '<div class="cds">';
      b.items.forEach(function (it) {
        h += '<div class="cd">' +
          (it.m ? '<p class="cd__m">' + esc(L(it.m, lang)) + '</p>' : '') +
          '<h3 class="cd__t">' + esc(L(it.t, lang)) + '</h3>' +
          '<p class="cd__d">' + esc(L(it.d, lang)) + '</p></div>';
      });
      return h + '</div>';
    }
    return h;
  }

  /* ---------- page ---------- */
  function page(cfg) {
    var type = cfg.type, t = cfg.pal, lang = cfg.lang === 'ar' ? 'ar' : 'en';
    var rtl = lang === 'ar';
    var name = esc(cfg.name);
    var city = cfg.city ? esc(cfg.city) : '';
    var kick = L(type.kicker, lang) + (city ? ' · ' + city : '');
    var nav = type.blocks.slice(0, 2).map(function (b, i) {
      return '<a href="#b' + i + '">' + esc(L(b.title, lang)) + '</a>';
    }).join('');

    var out = '';
    out += '<!DOCTYPE html>\n<html lang="' + lang + '" dir="' + (rtl ? 'rtl' : 'ltr') + '">\n<head>\n';
    out += '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n';
    out += '<title>' + name + ' — ' + esc(L(type.label, lang)) + (city ? ', ' + city : '') + '</title>\n';
    out += '<meta name="description" content="' + esc(L(type.tag, lang) + ' ' + L(type.lead, lang)) + '">\n';
    out += '<meta name="theme-color" content="' + t.bg + '">\n';
    out += '<meta name="generator" content="MODLENTA site builder">\n';
    out += '<style>\n' + css(t, t.art) + '\n</style>\n</head>\n<body>\n';
    out += '<a class="skip" href="#main">' + (rtl ? 'تخطَّ إلى المحتوى' : 'Skip to content') + '</a>\n';
    out += '<header class="hd"><div class="wrap hd__in"><a class="hd__n" href="#top">' + name + '</a>';
    out += '<nav class="hd__nav">' + nav + '<a href="#visit">' + (rtl ? 'الزيارة' : 'Visit') + '</a></nav>';
    out += '<a class="hd__c" href="#visit">' + esc(L(type.cta, lang)) + '</a></div></header>\n';
    out += '<main id="main">\n';
    out += '<section class="hero' + (t.alt ? ' hero--alt' : '') + '" id="top"><div class="art art--' + t.art + '" aria-hidden="true"></div><div class="wrap hero__in"><div class="hero__tx">';
    out += '<p class="kick">' + esc(kick) + '</p>';
    out += '<h1 class="hero__h' + (cfg.name.length > 20 ? ' hero__h--long' : '') + '">' + name + '</h1>';
    out += '<p class="tag">' + esc(L(type.tag, lang)) + '</p>';
    out += '<p class="lead">' + esc(L(type.lead, lang)) + '</p>';
    out += '<div class="btns"><a class="btn btn--fill" href="#visit">' + esc(L(type.cta, lang)) + '</a>';
    out += '<a class="btn" href="#b0">' + esc(L(type.cta2, lang)) + '</a></div>';
    out += '</div></div></section>\n';

    type.blocks.forEach(function (b, i) {
      out += '<section class="blk" id="b' + i + '"><div class="wrap">' + head(b, lang) + blocks(b, lang) + '</div></section>\n';
    });

    out += '<section class="blk" id="visit"><div class="wrap"><div class="blk__head"><h2 class="blk__h">' +
      (rtl ? 'الزيارة' : 'Visit') + '</h2></div><div class="vs">';
    out += '<ul class="hrs">';
    type.hours.forEach(function (h) {
      out += '<li><span>' + esc(L(h.d, lang)) + '</span><span>' + esc(L(h.v, lang)) + '</span></li>';
    });
    out += '</ul><div class="vs__d">';
    out += '<div class="vs__row"><span class="vs__k">' + (rtl ? 'العنوان' : 'Address') + '</span><p class="vs__v">' + (city ? city : (rtl ? 'العنوان هنا' : 'Your address here')) + '</p></div>';
    out += '<div class="vs__row"><span class="vs__k">' + (rtl ? 'تليفون' : 'Phone') + '</span><p class="vs__v"><a href="tel:+201000000000">+20 100 000 0000</a></p></div>';
    out += '<div class="vs__row"><span class="vs__k">' + (rtl ? 'واتساب' : 'WhatsApp') + '</span><p class="vs__v"><a href="https://wa.me/201000000000">' + (rtl ? 'ابعت رسالة' : 'Send a message') + '</a></p></div>';
    out += '<p class="vs__n">' + esc(L(type.visitNote, lang)) + '</p>';
    out += '<div class="btns"><a class="btn btn--fill" href="https://wa.me/201000000000">' + esc(L(type.cta, lang)) + '</a></div>';
    out += '</div></div></div></section>\n</main>\n';
    out += '<footer class="ft"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between;align-items:baseline;width:100%">';
    out += '<p class="ft__n">' + name + (city ? ' / ' + city : '') + '</p>';
    out += '<p class="ft__x">' + (rtl
      ? 'مسودة متولّدة من مولّد المواقع بتاع <a href="https://mostafaessamdev.github.io/flagship/">MODLENTA</a> — بدّل النصوص والأسعار والمواعيد ورقم التليفون ببياناتك.'
      : 'A draft made with the <a href="https://mostafaessamdev.github.io/flagship/">MODLENTA</a> site builder. Replace the sample text, prices, hours and phone number with your own.') + '</p>';
    out += '</div></footer>\n</body>\n</html>';
    return out;
  }

  return { page: page, slug: slug, esc: esc };
})();
