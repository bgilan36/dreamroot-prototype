/* Moves the small paintings in a list (art/thumbs.js, the same file the phone app uses) in any
   <canvas class="dr-thumb" data-art="name"> laid over its still picture. One hidden drawing makes them all
   and each canvas takes its own copy. Reduce Motion, or no WebGL, leaves the still pictures. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var FILES = {}, S = 60, big, gl, sheets, set = '', draw, t0 = 0, last = 0, list = [], broken = false;   // FILES: names to addresses, where files can't sit in a folder
  function pic(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = FILES[n] || 'art/thumbs/' + n; }); }
  function open() {
    if (sheets) return; sheets = true;
    big = document.createElement('canvas'); gl = big.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) { broken = true; return; }
    Promise.all([pic('thumbs.jpg'), pic('thumbs-map.jpg')]).then(function (r) { sheets = { art: r[0], map: r[1] }; }).catch(function () { broken = true; });
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (broken || !list.length || !sheets || !sheets.art || now - last < 40) return;
    last = now;
    var k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)), names = list.map(function (c) { return c.getAttribute('data-art'); }), key = names.join() + k;
    if (key !== set) {
      set = key; t0 = now; big.width = S*k; big.height = S*k*names.length;
      try { draw = Thumbs.thumbsScene(gl, sheets, names.map(function (n, i) { return { name: n, x: 0, y: i*S, size: S }; }), names.length*S, [1, 1, 1, 1]); } catch (e) { broken = true; if (window.console) console.info('The small pictures stay still:', e && e.message); return; }
    }
    draw((now - t0)/1000);
    list.forEach(function (c, i) {
      var r = c.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) return;
      if (c.width !== S*k) { c.width = c.height = S*k; }
      var g = c.getContext('2d'); g.clearRect(0, 0, S*k, S*k); g.drawImage(big, 0, i*S*k, S*k, S*k, 0, 0, S*k, S*k);
      if (c.style.opacity !== '1') { c.style.opacity = 1; if (c.previousElementSibling) c.previousElementSibling.style.opacity = 0; }
    });
  }
  setInterval(function () {
    list = [].filter.call(document.querySelectorAll('canvas.dr-thumb'), function (c) { var a = c.getAttribute('data-art') || ''; return a && a.indexOf('{') < 0 && c.getClientRects().length; });
    if (list.length) open();
  }, 200);
  requestAnimationFrame(tick);
})();
