/* Moves the small paintings in a list (art/paintings.js, the same engine the phone app uses) in any
   <canvas class="dr-thumb" data-art="name"> laid over its still picture. One hidden drawing makes all the program and seed
   pictures, another makes each course's lessons, and each canvas takes its own copy. Reduce Motion, or no WebGL, leaves the still pictures. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var FILES = {}, S = 60, last = 0, sheets = { themes: { file: 'thumbs' }, lessons: { file: 'thumbs-lessons' }, remember: { file: 'thumbs-remember' } };   // FILES: names to addresses, where files can't sit in a folder
  function pic(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = FILES[n] || 'art/thumbs/' + n; }); }
  function open(g) {
    if (g.big) return;
    g.big = document.createElement('canvas'); g.gl = g.big.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!g.gl) { g.broken = true; return; }
    Promise.all([pic(g.file + '.jpg'), pic(g.file + '-map.jpg')]).then(function (r) { g.pics = { art: r[0], map: r[1] }; }).catch(function () { g.broken = true; });
  }
  function paint(g, now) {
    if (g.broken || !g.list || !g.list.length || !g.pics) return;
    var k = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1)), names = g.list.map(function (c) { return c.getAttribute('data-art'); }), key = names.join() + k;
    if (key !== g.set) {
      g.set = key; g.t0 = now; g.big.width = S*k; g.big.height = S*k*names.length;
      try { g.draw = Paintings.thumbsScene(g.gl, g.pics, names.map(function (n, i) { return { name: n, x: 0, y: i*S, size: S }; }), names.length*S, [1, 1, 1, 1]); } catch (e) { g.broken = true; if (window.console) console.info('The small pictures stay still:', e && e.message); return; }
    }
    g.draw((now - g.t0)/1000);
    g.list.forEach(function (c, i) {
      var r = c.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) return;
      if (c.width !== S*k) { c.width = c.height = S*k; }
      var x = c.getContext('2d'); x.clearRect(0, 0, S*k, S*k); x.drawImage(g.big, 0, i*S*k, S*k, S*k, 0, 0, S*k, S*k);
      if (c.style.opacity !== '1') { c.style.opacity = 1; if (c.previousElementSibling) c.previousElementSibling.style.opacity = 0; }
    });
  }
  function tick(now) {
    requestAnimationFrame(tick);
    if (now - last < 40) return; last = now;
    for (var n in sheets) paint(sheets[n], now);
  }
  setInterval(function () {
    var all = [].filter.call(document.querySelectorAll('canvas.dr-thumb'), function (c) {
      var a = c.getAttribute('data-art') || '', on = a && a.indexOf('{') < 0;
      if (!on && c.style.opacity === '1') { c.style.opacity = 0; if (c.previousElementSibling) c.previousElementSibling.style.opacity = ''; }   // a lesson that isn't open holds still
      return on && c.getClientRects().length;
    });
    for (var n in sheets) { sheets[n].list = all.filter(function (c) { return Paintings.sheetOf(c.getAttribute('data-art')) === n; }); if (sheets[n].list.length) open(sheets[n]); }
  }, 200);
  requestAnimationFrame(tick);
})();
