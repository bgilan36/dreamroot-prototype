/* The large painting on a lesson, moved by the phone app's own engine (art/paintings.js), in any
   <canvas class="dr-lesson" data-art="lesson-0"> laid over its still picture. Reduce Motion, or no WebGL, leaves the still picture. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var FILES = {};   // names to addresses, where files can't sit in a folder
  function pic(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = FILES[n] || 'art/alive/' + n; }); }
  function show(cv, name) {
    var im = cv.previousElementSibling, run = cv.run = (cv.run || 0) + 1; cv.style.opacity = 0; if (im) im.style.opacity = '';
    Promise.all([pic(name + '.jpg'), pic(name + '-map.jpg')]).then(function (r) {
      if (cv.run !== run || !cv.isConnected) return;
      var gl = cv.gl || (cv.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' })); if (!gl) return;
      var wide = Math.max(cv.getBoundingClientRect().width, 100), k = Math.round(wide*Math.min(3, Math.max(1.5, window.devicePixelRatio || 1))); cv.width = cv.height = k; gl.viewport(0, 0, k, k);
      var draw = Paintings.paintingScene(gl, name, r[0], r[1], wide), clock = 0, last = 0; cv.drawAt = draw;
      draw(0); cv.style.opacity = 1; if (im) im.style.opacity = 0;
      (function tick(now) {
        if (cv.run !== run) return;
        if (!cv.isConnected) { var free = gl.getExtension('WEBGL_lose_context'); if (free) free.loseContext(); return; }
        requestAnimationFrame(tick);
        if (last && now - last < 30) return;
        if (last) clock += Math.min(now - last, 250)/1000; last = now || 0;
        var b = cv.getBoundingClientRect(); if (b.width && b.bottom > 0 && b.top < innerHeight) draw(clock);
      })(0);
    }).catch(function (e) { if (window.console) console.info('This painting stays still:', e && e.message || 'image'); });
  }
  setInterval(function () {
    [].forEach.call(document.querySelectorAll('canvas.dr-lesson'), function (cv) { var n = cv.getAttribute('data-art'); if (n && n.indexOf('{') < 0 && cv.now !== n && cv.getClientRects().length) { cv.now = n; show(cv, n); } });
  }, 150);
})();
