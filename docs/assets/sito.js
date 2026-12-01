/* Site script. In a file, not in the page, because the Content-Security-Policy accepts only this site's scripts.
   The loader leaves once the chevrons have drawn (900 ms) and the hero logo is ready, or at 1400 ms at the latest
   (sito-testa.js). */
(function () {
  var r = document.documentElement;
  if (!r.classList.contains('has-loader')) return;
  var start = performance.now();
  function out() {
    var wait = Math.max(0, 900 - (performance.now() - start));
    setTimeout(function () { r.classList.add('loader-out'); }, wait);
  }
  if (document.querySelector('.logo3d.is-live') || !document.querySelector('[data-logo3d="hero"]')) out();
  else {
    document.addEventListener('logo3d:ready', out, { once: true });
    setTimeout(out, 600);
  }
})();

/* ---- Animations added on 01/12/2026, chosen by the user. All rest under reduced motion. ---- */
(function () {
  var r = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Orange cursor (computer only): a dot that follows the pointer and opens into a ring over links, buttons and
        photographs. The system cursor stays visible: this only adds to it. */
  if (fine) {
    var dot = document.createElement('div');
    dot.className = 'cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    var x = -100, y = -100, cx = -100, cy = -100, shown = false;
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; cx = x; cy = y; dot.classList.add('is-on'); }
      var t = e.target.closest && e.target.closest('a, button, [data-peek-to], .frame, .logo3d, input, textarea');
      dot.classList.toggle('is-big', !!t);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { shown = false; dot.classList.remove('is-on'); });
    (function loop() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      dot.style.translate = cx + 'px ' + cy + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* 2. Magnetic buttons (computer only): the main buttons lean toward the pointer when it comes near, then settle.
        Uses the CSS "translate" property, so the kit's hover and press (transform) keep working. */
  if (fine) {
    [].forEach.call(document.querySelectorAll('.hero .btn, .nav__actions .btn, .closing__cta .btn, #request .btn'), function (b) {
      var zone = 48;
      addEventListener('pointermove', function (e) {
        var q = b.getBoundingClientRect();
        var dx = e.clientX - (q.left + q.width / 2), dy = e.clientY - (q.top + q.height / 2);
        var near = Math.abs(dx) < q.width / 2 + zone && Math.abs(dy) < q.height / 2 + zone;
        if (near) { b.classList.add('is-magnet'); b.style.translate = (dx * 0.18).toFixed(1) + 'px ' + (dy * 0.3).toFixed(1) + 'px'; }
        else if (b.classList.contains('is-magnet')) { b.classList.remove('is-magnet'); b.style.translate = ''; }
      }, { passive: true });
    });
  }

  /* 3. Headings that write themselves: when a section comes into view, the orange line draws and the heading's words
        rise one after another. Once per heading. Without script every heading is simply there. */
  if (!('IntersectionObserver' in window)) return;
  var heads = [].slice.call(document.querySelectorAll('main > section:not(.hero) .section-head > h2, .mo-pc__text > h2, .closing__cta h2'));
  if (!heads.length) return;
  heads.forEach(function (h) {
    var n = 0;
    (function split(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'), i = document.createElement('span');
            w.className = 'w'; i.textContent = part; i.style.transitionDelay = (n++ * 45) + 'ms';
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) split(c);
      });
    })(h);
  });
  r.classList.add('js-titles');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  heads.forEach(function (h) { io.observe(h); });
})();

/* 4. The logos come in once, cut open on a diagonal one after another. The observer watches the list, not the
      tiles: a clip-path hides a tile from an IntersectionObserver too. */
(function () {
  var list = document.querySelector('[data-loghi]');
  if (!list || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-loghi');
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { list.classList.add('is-in'); io.disconnect(); }
  }, { threshold: 0.25 });
  io.observe(list);
})();
