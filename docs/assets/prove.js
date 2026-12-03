/* Scroll effects tried on 03/12/2026 (branch prove-linea-ventaglio), chosen by the user after fabiotinelli.it:
   1. smooth scrolling (Lenis, driven by GSAP's ticker so ScrollTrigger stays in step);
   2. the swatch fan in "How I work": Leiv's colours, closed, open around their pin as the statement is read;
   3. the pen line: an orange Bezier path that comes out of the hero's "Request a project call" button at the first
      scroll and draws itself down the page, running in the side margins
      and crossing only in the empty space between the sections' content (never over words or logos). It holds still
      with "Project steps" while that section is pinned, and ends by drawing a selection around the closing button.
   GSAP, ScrollTrigger and Lenis are in assets/vendor: the Content-Security-Policy accepts only this site's scripts.
   Reduced motion: no smooth scroll, the fan stands open, no pen line. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- the fan's swatches (built even without motion: then it simply stands open) ---- */
  var fan = document.querySelector('[data-fan]'), sws = [];
  var cols = [
    ['#16212c', 'Ink'], ['#2c3e50', 'Logo slate'], ['#2a3642', 'Logofolio'], ['#59626c', 'Muted'],
    ['#e2e4e8', 'Surface'], ['#eef0f3', 'Ground'], ['#bf4f1c', 'Accent']
  ];
  function spread() { return innerWidth < 640 ? 48 : 58; }
  function angle(i, n, open) {
    var closed = (i - (n - 1) / 2) * 1.3, wide = -spread() + i * (2 * spread() / (n - 1));
    return closed + (wide - closed) * open;
  }
  if (fan) {
    cols.forEach(function (c, i) {
      var d = document.createElement('div');
      d.className = 'sw';
      d.style.setProperty('--c', c[0]);
      d.innerHTML = '<span class="sw__c"></span><span class="sw__t"><b>LEIV 0' + (i + 1) + '</b>' + c[1] + '<br>' + c[0].toUpperCase() + '</span>';
      fan.appendChild(d);
      sws.push(d);
    });
    sws.forEach(function (s, i) { s.style.rotate = angle(i, sws.length, reduce ? 1 : 0.06) + 'deg'; });
  }

  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---- 1. smooth scrolling ---- */
  if (window.Lenis) {
    var lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true, autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.leivLenis = lenis;
  }

  /* ---- 2. the fan opens with the statement ---- */
  if (fan) {
    var st = { p: 0.06 };
    gsap.to(st, {
      p: 1, ease: 'power2.inOut',
      scrollTrigger: { trigger: '#system', start: 'top 80%', end: 'center 42%', scrub: 0.8 },
      onUpdate: function () { sws.forEach(function (s, i) { s.style.rotate = angle(i, sws.length, st.p).toFixed(2) + 'deg'; }); }
    });
  }

  /* ---- 3. the pen line ----
     The path lives in a "held" coordinate space: the scroll that a pinned section eats (its stage stands still for one
     screen) is cut out of it, and the whole drawing is moved down by that much while the pin holds. So the line stands
     still with the pinned stage and goes on once it lets go. */
  var NS = 'http://www.w3.org/2000/svg';
  var pen = document.createElementNS(NS, 'svg');
  pen.setAttribute('class', 'pen');
  pen.setAttribute('aria-hidden', 'true');
  pen.innerHTML = '<g class="pen__hnd"></g><path class="pen__start"/><path class="pen__track"/><path class="pen__end"/><g class="pen__anc"></g><circle class="pen__tip" r="4.5"/>';
  document.body.appendChild(pen);
  var startPath = pen.querySelector('.pen__start'), startLen = 0, startY = 0, startMark = null;
  var track = pen.querySelector('.pen__track'), endPath = pen.querySelector('.pen__end'), tip = pen.querySelector('.pen__tip'),
      gAnc = pen.querySelector('.pen__anc'), gHnd = pen.querySelector('.pen__hnd');
  var samples = [], total = 0, endLen = 0, endTop = 0, marks = [], corners = [], pins = [], btn = null;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  function pad(node, side) { return parseFloat(getComputedStyle(node)['padding' + side]) || 0; }
  /* the scroll eaten by pins above a document y */
  function held(y) {
    var s = 0;
    pins.forEach(function (p) { s += Math.min(Math.max(y - p.start, 0), p.len); });
    return s;
  }
  /* where a block's words, pictures and logos really start and end (in held space) */
  function extent(block) {
    var top = Infinity, bot = -Infinity, sy = scrollY;
    var pin = pins.filter(function (p) { return p.el === block; })[0];
    var stage = pin ? block.querySelector('.mo-pc__grid') : null, sr = stage ? stage.getBoundingClientRect() : null;
    [].forEach.call(block.querySelectorAll('.wrap *, .container *, .mo-pc__grid *'), function (n) {
      var r = n.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      var t, b;
      if (pin) { t = pin.start + (r.top - sr.top) + pad(stage, 'Top') * 0; b = pin.start + (r.bottom - sr.top); }
      else { t = r.top + sy; b = r.bottom + sy; t -= held(t); b -= held(b); }
      if (t < top) top = t;
      if (b > bot) bot = b;
    });
    return { top: top, bot: bot };
  }

  function build() {
    var sy = scrollY, vh = innerHeight, W = document.documentElement.clientWidth, H = document.documentElement.scrollHeight;
    gAnc.innerHTML = ''; gHnd.innerHTML = ''; marks = []; corners = []; total = 0; endLen = 0;

    pins = [].map.call(document.querySelectorAll('[data-moment="pinned-chapters"].is-live'), function (s) {
      var r = s.getBoundingClientRect();
      return { el: s, start: r.top + sy, len: Math.max(0, r.height - vh) };
    });
    /* the drawing is as tall as the held page: moved down by the pins, it ends with the page and never lengthens it */
    var Hv = H - held(H);
    pen.setAttribute('width', W); pen.setAttribute('height', Hv); pen.setAttribute('viewBox', '0 0 ' + W + ' ' + Hv);
    var blocks = [].slice.call(document.querySelectorAll('main > section:not(.hero)'));
    if (blocks.length < 2) return;

    /* the middle of the margin beside the content */
    var wrap = blocks[0].querySelector('.wrap'), wr = wrap.getBoundingClientRect();
    var edge = wr.left + pad(wrap, 'Left'), m = Math.max(5, edge / 2), xs = [m, W - m], side = 0;

    var ext = blocks.map(extent);

    /* the start: out of the left side of the hero's main button, into the left margin */
    var hb = document.querySelector('.hero .btn--primary'), d;
    startLen = 0;
    if (hb) {
      var hr = hb.getBoundingClientRect(), bx = hr.left - 4, by = hr.top + sy + hr.height / 2 - held(hr.top + sy);
      var tn = Math.max(4, Math.min(60, bx - xs[0]));
      startPath.setAttribute('d', 'M' + bx + ',' + by + ' L' + (xs[0] + tn) + ',' + by + ' Q' + xs[0] + ',' + by + ' ' + xs[0] + ',' + (by + tn));
      startLen = startPath.getTotalLength();
      startPath.style.strokeDasharray = startLen;
      startPath.style.strokeDashoffset = startLen;
      startMark = el('rect', { x: bx - 4.5, y: by - 4.5, width: 9, height: 9 }, gAnc);
      startY = by + tn;
      d = 'M' + xs[0] + ',' + startY;
    } else {
      startY = ext[0].top - 40;
      d = 'M' + xs[0] + ',' + startY;
    }
    var pts = [];
    for (var i = 1; i < blocks.length; i++) {
      var top = ext[i - 1].bot, bot = ext[i].top;           /* the empty band between two sections' content */
      var mid = (top + bot) / 2, g = Math.min(110, (bot - top) / 2 - 18);
      if (g < 14) continue;                                   /* no room: the line stays on its side */
      var x0 = xs[side], x1 = xs[1 - side];
      d += ' L' + x0 + ',' + (mid - g) + ' C' + x0 + ',' + mid + ' ' + x1 + ',' + mid + ' ' + x1 + ',' + (mid + g);
      pts.push([x0, mid - g, mid], [x1, mid + g, mid]);
      side = 1 - side;
    }

    /* the end: down the margin to the closing button, then once around it like a selected shape */
    btn = document.querySelector('.closing__cta .btn');
    var x = xs[side];
    if (btn) {
      var br = btn.getBoundingClientRect(), o = 10, rr = 12;
      var L = br.left - o, R = br.right + o, T = br.top + sy - o - held(br.top + sy), B = br.bottom + sy + o - held(br.bottom + sy);
      var my = (T + B) / 2, fromLeft = x < br.left, sx = fromLeft ? L : R, turn = Math.min(70, Math.abs(sx - x) / 2);
      endTop = my - turn;
      d += ' L' + x + ',' + endTop;
      var e = 'M' + x + ',' + endTop + ' Q' + x + ',' + my + ' ' + (fromLeft ? x + turn : x - turn) + ',' + my + ' L' + sx + ',' + my;
      if (fromLeft) {   /* up the left side, over the top, down the right, back along the bottom */
        e += ' L' + L + ',' + (T + rr) + ' Q' + L + ',' + T + ' ' + (L + rr) + ',' + T + ' L' + (R - rr) + ',' + T + ' Q' + R + ',' + T + ' ' + R + ',' + (T + rr) +
             ' L' + R + ',' + (B - rr) + ' Q' + R + ',' + B + ' ' + (R - rr) + ',' + B + ' L' + (L + rr) + ',' + B + ' Q' + L + ',' + B + ' ' + L + ',' + (B - rr) + ' L' + L + ',' + my;
      } else {
        e += ' L' + R + ',' + (T + rr) + ' Q' + R + ',' + T + ' ' + (R - rr) + ',' + T + ' L' + (L + rr) + ',' + T + ' Q' + L + ',' + T + ' ' + L + ',' + (T + rr) +
             ' L' + L + ',' + (B - rr) + ' Q' + L + ',' + B + ' ' + (L + rr) + ',' + B + ' L' + (R - rr) + ',' + B + ' Q' + R + ',' + B + ' ' + R + ',' + (B - rr) + ' L' + R + ',' + my;
      }
      endPath.setAttribute('d', e);
      endLen = endPath.getTotalLength();
      endPath.style.strokeDasharray = endLen;
      endPath.style.strokeDashoffset = endLen;
      /* the four corner handles of the selection */
      [[L, T], [R, T], [R, B], [L, B]].forEach(function (c) {
        var a = el('rect', { x: c[0] - 4.5, y: c[1] - 4.5, width: 9, height: 9 }, gAnc);
        var best = 0, bd = 1e9;
        for (var k = 0; k <= 200; k++) { var q = endPath.getPointAtLength(endLen * k / 200), dd = Math.abs(q.x - c[0]) + Math.abs(q.y - c[1]); if (dd < bd) { bd = dd; best = k; } }
        corners.push({ f: best / 200, a: a });
      });
    } else {
      d += ' L' + x + ',' + (H - held(H) - 40);
    }

    track.setAttribute('d', d);
    total = track.getTotalLength();
    track.style.strokeDasharray = total;
    track.style.strokeDashoffset = total;
    samples = [];
    var N = Math.max(600, Math.round(total / 4));
    for (var s = 0; s <= N; s++) { var LL = total * s / N, p = track.getPointAtLength(LL); samples.push([LL, p.y]); }

    pts.forEach(function (p) {
      var hg = el('g', {}, gHnd);
      el('line', { x1: p[0], y1: p[1], x2: p[0], y2: p[2] }, hg);
      el('circle', { cx: p[0], cy: p[2], r: 3 }, hg);
      var a = el('rect', { x: p[0] - 4.5, y: p[1] - 4.5, width: 9, height: 9 }, gAnc);
      marks.push({ L: lengthAt(p[1]), a: a, h: hg });
    });
    cur = held0(); draw(cur);
  }

  /* the length of the line at a height: the samples run downward, so a binary search, then linear between two */
  function lengthAt(y) {
    var n = samples.length - 1;
    if (n < 1 || y <= samples[0][1]) return 0;
    if (y >= samples[n][1]) return total;
    var lo = 0, hi = n;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (samples[m][1] < y) lo = m; else hi = m; }
    var a = samples[lo], b = samples[hi], f = b[1] > a[1] ? (y - a[1]) / (b[1] - a[1]) : 1;
    return a[0] + (b[0] - a[0]) * f;
  }

  /* the scroll with the pins' share cut out: the drawing follows this (smoothed), never the raw scroll */
  function held0() { return scrollY - held(scrollY); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* From a scroll s (held), where the pen is:
     - the first fifth of a screen draws the start, out of the hero button into the margin;
     - then the tip sits at 62% of the screen (eased in from where the start ended), sliding to the screen's foot over
       the last screen of scroll, so the selection round the closing button closes when the page ends. */
  function draw(s) {
    if (!total) return;
    pen.style.transform = 'translate3d(0,' + held(scrollY).toFixed(1) + 'px,0)';
    var vh = innerHeight, maxRaw = Math.max(1, document.documentElement.scrollHeight - vh), max = maxRaw - held(maxRaw);
    var s1 = startLen ? vh * 0.2 : 0, fs = startLen ? clamp01(s / s1) : 1;
    var f = 0.62 + 0.38 * clamp01((s - (max - vh)) / vh), y = s + vh * f;
    var off = (s1 + vh * 0.62) - startY;
    y -= off * clamp01(1 - (s - s1) / (vh * 0.7));
    if (s < s1) y = startY;
    if (startLen) {
      startPath.style.strokeDashoffset = (startLen * (1 - fs)).toFixed(2);
      if (startMark) startMark.classList.toggle('is-on', fs > 0);
    }
    var L = lengthAt(Math.min(y, endTop)), p;
    track.style.strokeDashoffset = (total - L).toFixed(2);
    var fe = 0;
    if (endLen) {
      var last = max + vh;                                               /* the pen's lowest point, at the page's foot */
      fe = y <= endTop ? 0 : clamp01((y - endTop) / Math.max(1, last - endTop));
      endPath.style.strokeDashoffset = (endLen * (1 - fe)).toFixed(2);
      corners.forEach(function (c) { c.a.classList.toggle('is-on', fe >= c.f); });
      if (btn) btn.classList.toggle('is-picked', fe >= 0.995);
    }
    p = fe > 0 ? endPath.getPointAtLength(endLen * fe) : fs < 1 ? startPath.getPointAtLength(startLen * fs) : track.getPointAtLength(L);
    tip.setAttribute('cx', p.x.toFixed(1)); tip.setAttribute('cy', p.y.toFixed(1));
    tip.style.opacity = (fs > 0.01 && fe < 0.995) ? 1 : 0;
    marks.forEach(function (m) { var on = L >= m.L - 1; m.a.classList.toggle('is-on', on); m.h.classList.toggle('is-on', on); });
  }

  /* the pen follows the scroll with a short glide (the drawing, never the page: the pins stay exact) */
  var cur = 0;
  gsap.ticker.add(function () {
    if (!total) return;
    var t = held0();
    cur += (t - cur) * 0.14;
    if (Math.abs(t - cur) < 0.05) cur = t;
    draw(cur);
  });

  ScrollTrigger.addEventListener('refresh', build);
  /* "Project steps" turns live (and two screens tall) after the kit's modules load: measure again then */
  [].forEach.call(document.querySelectorAll('[data-moment="pinned-chapters"]'), function (s) {
    new MutationObserver(function () { ScrollTrigger.refresh(); }).observe(s, { attributes: true, attributeFilter: ['class'] });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
  build();
})();
