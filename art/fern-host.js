/* Runs the seed that becomes a fern (art/fern.js, the same file the phone app uses) in any
   <canvas class="dr-fern" data-to="0..1" data-ms="milliseconds" data-from="0..1" data-sky="night|dawn">.
   A still picture sits beneath each one, for Reduce Motion and browsers without WebGL. */
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, pics = {};
  var FILES = {};                                                                  // names to addresses, where files can't sit in a folder
  function at(f) { return FILES[f] || 'fern/' + f; }
  function pic(n) { return pics[n] || (pics[n] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = at(n + '.jpg'); })); }
  function num(cv, k, d) { var v = parseFloat(cv.getAttribute('data-' + k)); return isNaN(v) ? d : v; }
  function stillFor(v) { return v > .93 ? 3 : v > .55 ? 2 : v > .2 ? 1 : 0; }
  function level(cv, now) { var g = cv.g, k = Math.max(0, Math.min(1, (now - g.t0)/g.ms)); return g.a + (g.b - g.a)*(g.steady ? k : k*k*(3 - 2*k)); }
  function under(cv, v) { var im = cv.previousElementSibling, sky = cv.getAttribute('data-sky') || 'night', n = stillFor(v); if (sky === 'dawn' && n < 3) n = 2; var src = at('still-' + sky + '-' + n + '.webp'); if (im && im.getAttribute('src') !== src) im.setAttribute('src', src); }
  function start(cv) {
    var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) return;
    var hour = cv.getAttribute('data-sky') === 'dawn' ? 'dawn' : 'night';
    Promise.all([pic('bed-' + hour), pic('bits'), pic('sky-' + hour)]).then(function (r) {
      if (!cv.isConnected) return;
      var box = cv.getBoundingClientRect(), k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)); cv.width = Math.round(box.width*k); cv.height = Math.round(box.height*k); gl.viewport(0, 0, cv.width, cv.height);
      var draw = Fern.fernScene(gl, { bed: r[0], bits: r[1], sky: r[2] }, hour), t0 = 0, free = gl.getExtension('WEBGL_lose_context');
      function tick(now) {
        if (!cv.isConnected) { if (free) free.loseContext(); return; }
        requestAnimationFrame(tick); if (!t0) t0 = now;
        var s = (now - (cv.beat || -1e9))/1000, pulse = s < 1.2 ? Math.min(1, s/.07)*Math.exp(-s*5.2) : 0;
        draw((now - t0)/1000, level(cv, performance.now()), pulse);
      }
      draw(0, level(cv, performance.now())); cv.style.opacity = 1; if (cv.previousElementSibling) cv.previousElementSibling.style.opacity = 0; requestAnimationFrame(tick);
    }).catch(function (e) { if (window.console) console.info('The fern stays still:', e && e.message || 'image'); });
  }
  setInterval(function () {
    [].forEach.call(document.querySelectorAll('canvas.dr-fern'), function (cv) {
      if (!cv.getClientRects().length || (cv.getAttribute('data-to') || '').indexOf('{') >= 0) return;
      var to = num(cv, 'to', 0), ms = num(cv, 'ms', 1200), now = performance.now();
      if (!cv.g) { var from = num(cv, 'from', to); cv.g = { a: from, b: to, t0: now, ms: ms }; if (!still) start(cv); }
      else if (cv.g.b !== to) { var at = level(cv, now); cv.g = { a: at, b: to, t0: now, ms: ms, steady: cv.hasAttribute('data-hold') && to > at && to < 1 }; }
      if (cv.hasAttribute('data-hold') && to > 0 && to < 1 && now - (cv.beat || 0) > 60000/65) cv.beat = now;
      if (still || cv.style.opacity !== '1') under(cv, still ? to : level(cv, now));
    });
  }, 60);
})();
