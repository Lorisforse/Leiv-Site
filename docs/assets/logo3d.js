/* Leiv's logo as a 3D cloud of particles, in plain WebGL 1 (no library). The right chevron is orange, the left slate.
   Each [data-logo3d] holds the logo SVG as its still picture; when WebGL starts, a canvas draws the two chevrons as
   thousands of points with depth. They turn toward the pointer (anywhere on the page), move aside under the
   pointer or a finger, and come back.
   - "hero": the points gather on load, then drift apart as the hero scrolls away.
   - "close": the points gather as the closing section comes into view.
   Reduced motion or no WebGL: nothing runs, the SVG stays. Off screen or in a hidden tab: the drawing stops. */
(function () {
  'use strict';
  var hosts = [].slice.call(document.querySelectorAll('[data-logo3d]'));
  if (!hosts.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var PATHS = [
    'M48.0008 29.3745L45.8016 32.991L40.1451 23.2211L27.8663 44.4995H23.832L40.2802 16.0017L48.0008 29.3745Z',
    'M12 31.1264L14.1993 27.5085L19.8557 37.2784L32.1345 16H36.1688L19.7234 44.4991L12 31.1264Z'
  ];
  var phone = matchMedia('(max-width: 767px)').matches || (navigator.deviceMemory && navigator.deviceMemory < 4);
  var touch = matchMedia('(hover: none)').matches;

  /* points inside the two chevrons, sampled from the SVG drawn on a small canvas */
  function samplePoints(count) {
    var S = 10, c = document.createElement('canvas');
    c.width = c.height = 60 * S;
    var g = c.getContext('2d');
    g.scale(S, S);
    if (typeof Path2D !== 'function') return null;
    // the right chevron in red, the left in blue: the colour tells which one a point belongs to
    g.fillStyle = '#f00'; g.fill(new Path2D(PATHS[0]));
    g.fillStyle = '#00f'; g.fill(new Path2D(PATHS[1]));
    var data = g.getImageData(0, 0, c.width, c.height).data, inside = [];
    for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2) {
      var o = (y * c.width + x) * 4;
      if (data[o + 3] > 128) inside.push(x, y, data[o] > data[o + 2] ? 1 : 0);
    }
    var n = inside.length / 3, dust = Math.round(count * 0.07), logo = count - dust;
    var target = new Float32Array(count * 3), scatter = new Float32Array(count * 3), extra = new Float32Array(count * 2);
    for (var i = 0; i < count; i++) {
      var tx, ty, tz, kind = 2;
      if (i < logo) {
        var k = (Math.random() * n) | 0;
        tx = (inside[k * 3] / S - 30 + (Math.random() - 0.5) * 0.2) / 17;
        ty = -(inside[k * 3 + 1] / S - 30.25 + (Math.random() - 0.5) * 0.2) / 17;
        kind = inside[k * 3 + 2];   // 1: the orange chevron, 0: the slate one
        tz = (Math.random() - 0.5) * 0.32;
      } else {           // a little dust around the mark, always loose
        var a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), rr = 1.1 + Math.random() * 0.9;
        tx = rr * Math.sin(b) * Math.cos(a); ty = rr * Math.sin(b) * Math.sin(a) * 0.8; tz = rr * Math.cos(b) * 0.6;
      }
      target[i * 3] = tx; target[i * 3 + 1] = ty; target[i * 3 + 2] = tz;
      // where the point goes when the logo comes apart: outwards, on a wide flat shell
      var ang = Math.random() * 6.283, rad = 1.4 + Math.random() * 1.8;
      scatter[i * 3] = tx * 0.6 + Math.cos(ang) * rad;
      scatter[i * 3 + 1] = ty * 0.6 + Math.sin(ang) * rad * 0.7;
      scatter[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
      extra[i * 2] = Math.random();                                  // seed
      // 0 slate, 1 orange, 2 dust (a quarter of the dust orange)
      extra[i * 2 + 1] = kind === 2 ? (Math.random() < 0.25 ? 3 : 2) : kind;
    }
    return { target: target, scatter: scatter, extra: extra, count: count };
  }

  var VS = [
    'attribute vec3 aT; attribute vec3 aS; attribute vec2 aE;',
    'uniform float uTime, uDisp, uRx, uRy, uAspect, uSize, uScale, uPush;',
    'uniform vec2 uMouse;',
    'varying float vKind; varying float vAlpha;',
    'void main() {',
    '  float d = smoothstep(0.0, 1.0, clamp(uDisp * 1.35 - aE.x * 0.35, 0.0, 1.0));',
    '  if (aE.y > 1.5) d = 1.0 - (1.0 - d) * 0.2;',
    '  vec3 p = mix(aT, aS, d);',
    '  float t = uTime * (0.6 + aE.x * 0.6);',
    '  p += (0.012 + d * 0.06) * vec3(sin(t + aE.x * 40.0), cos(t * 0.9 + aE.x * 31.0), sin(t * 0.7 + aE.x * 17.0));',
    '  float cy = cos(uRy), sy = sin(uRy), cx = cos(uRx), sx = sin(uRx);',
    '  p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);',
    '  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);',
    '  p *= uScale;',
    '  float z = 3.4 - p.z;',
    '  vec2 sp = p.xy / z * 2.9;',
    '  sp.x /= uAspect;',
    '  vec2 dm = sp - uMouse; dm.x *= uAspect;',
    '  float dist = length(dm);',
    '  float push = uPush * exp(-dist * dist * 22.0);',
    '  sp += (dm / max(dist, 0.0001)) * push * 0.16 * vec2(1.0 / uAspect, 1.0);',
    '  gl_Position = vec4(sp, 0.0, 1.0);',
    '  gl_PointSize = uSize * (3.4 / z) * (aE.y > 1.5 ? 0.8 : 1.0);',
    '  vKind = aE.y;',
    '  vAlpha = (aE.y > 1.5 ? 0.45 : 1.0) * (1.0 - d * 0.45) * (0.75 + 0.25 * aE.x);',
    '}'
  ].join('\n');
  var FS = [
    'precision mediump float;',
    'varying float vKind; varying float vAlpha;',
    'void main() {',
    '  vec2 c = gl_PointCoord - 0.5;',
    '  float a = smoothstep(0.5, 0.32, length(c)) * vAlpha;',
    '  vec3 ink = vec3(0.173, 0.243, 0.314);',     // #2C3E50, the logo's own colour
    '  vec3 acc = vec3(0.749, 0.31, 0.11);',     // #bf4f1c, the page's accent
    '  vec3 col = (vKind > 0.5 && vKind < 1.5) || vKind > 2.5 ? acc : ink;',
    '  gl_FragColor = vec4(col * a, a);',
    '}'
  ].join('\n');

  var pointer = { x: 0, y: 0, cx: -10, cy: -10, has: false };
  addEventListener('pointermove', function (e) {
    pointer.x = e.clientX / innerWidth * 2 - 1;
    pointer.y = e.clientY / innerHeight * 2 - 1;
    pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.has = true;
  }, { passive: true });
  addEventListener('pointerdown', function (e) { pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.has = true; }, { passive: true });
  addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') pointer.has = false; }, { passive: true });
  document.addEventListener('pointerleave', function () { pointer.has = false; });

  function mount(host) {
    var kind = host.getAttribute('data-logo3d');
    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    var vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;
    var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    var pts = samplePoints(kind === 'close' ? (phone ? 2500 : 7000) : (phone ? 5000 : 15000));
    if (!pts) return;
    function attr(name, arr, size) {
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    }
    attr('aT', pts.target, 3); attr('aS', pts.scatter, 3); attr('aE', pts.extra, 2);
    var U = {};
    ['uTime', 'uDisp', 'uRx', 'uRy', 'uAspect', 'uSize', 'uScale', 'uPush', 'uMouse'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    host.appendChild(canvas);

    var dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2), w = 0, h = 0, rect = host.getBoundingClientRect();
    function resize() {
      rect = host.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width * dpr)); h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host); else addEventListener('resize', resize);

    var visible = true, running = false, t0 = performance.now(), last = t0, first = true;
    var s = { rx: 0, ry: 0, disp: 1, push: 0, mx: 0, my: 0 };

    function frame(now) {
      if (!visible || document.hidden) { running = false; return; }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000;
      rect = host.getBoundingClientRect();
      var vh = innerHeight;

      // how far apart the points are: 0 = the logo, 1 = a loose cloud
      var target;
      if (kind === 'hero') {
        var intro = Math.max(0, 1 - t / 1.6);                       // gathers on load
        var away = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.9))); // drifts apart scrolling away
        target = Math.max(intro, away);
      } else {
        target = 1 - Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.75)));
      }
      s.disp += (target - s.disp) * Math.min(1, dt * 3.2);

      // turn toward the pointer; on touch screens a slow sway instead
      var ty = touch ? Math.sin(t * 0.35) * 0.35 : pointer.x * 0.55 + Math.sin(t * 0.3) * 0.08;
      var tx = touch ? Math.sin(t * 0.27) * 0.12 : pointer.y * 0.32;
      s.ry += (ty - s.ry) * Math.min(1, dt * 2.4);
      s.rx += (tx - s.rx) * Math.min(1, dt * 2.4);

      // the pointer or finger over the canvas pushes points aside
      var over = pointer.has && pointer.cx >= rect.left && pointer.cx <= rect.right && pointer.cy >= rect.top && pointer.cy <= rect.bottom;
      var mx = over ? (pointer.cx - rect.left) / rect.width * 2 - 1 : s.mx;
      var my = over ? 1 - (pointer.cy - rect.top) / rect.height * 2 : s.my;
      s.mx += (mx - s.mx) * Math.min(1, dt * 10);
      s.my += (my - s.my) * Math.min(1, dt * 10);
      s.push += ((over ? 1 : 0) - s.push) * Math.min(1, dt * 4);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uDisp, s.disp);
      gl.uniform1f(U.uRx, s.rx);
      gl.uniform1f(U.uRy, s.ry);
      gl.uniform1f(U.uAspect, w / h);
      gl.uniform1f(U.uSize, (phone ? 2.2 : 2.0) * dpr * Math.max(0.8, Math.min(1.3, rect.width / 560)));
      gl.uniform1f(U.uScale, Math.min(1, (h / w) * 1.05) * 0.84);
      gl.uniform1f(U.uPush, s.push);
      gl.uniform2f(U.uMouse, s.mx, s.my);
      gl.drawArrays(gl.POINTS, 0, pts.count);

      if (first) { first = false; host.classList.add('is-live'); if (kind === 'hero') document.dispatchEvent(new Event('logo3d:ready')); }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }, { rootMargin: '100px' }).observe(host);
    }
    document.addEventListener('visibilitychange', start);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); visible = false; host.classList.remove('is-live'); });
    start();
  }

  hosts.forEach(function (h) { try { mount(h); } catch (e) { console.warn('logo3d', e); } });
})();
