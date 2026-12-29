/* Runs the opening (opening/opening.js, made from the phone app's own files) in <canvas id="op-sky">.
   With Reduce Motion, or without WebGL, the still painting underneath shows the finished name. */
(function () {
  var W = 393, H = 852, NAMES = { sky: 'sky.jpg', stars: 'stars.png', edge: 'edge.png', ground: 'ground.jpg', moons: 'moons.png', houses: 'houses.png', plant: 'plant.png', growth: 'growth.png', sprout: 'sprout.png' };
  var FILES = {};                                                                  // names to addresses, where files can't sit in a folder
  var quiet = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(f) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = FILES[f] || 'opening/alive/' + f; }); }
  function still(cv, why) { cv.parentNode.classList.add('still'); if (why && window.console) console.info('The opening stays still:', why.message || why); }
  function run(cv) {
    var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) { still(cv, 'no WebGL'); return; }
    var k = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)); cv.width = Math.round(W*k); cv.height = Math.round(H*k);
    var names = Object.keys(NAMES);
    Promise.all(names.map(function (n) { return load(NAMES[n]); })).then(function (im) {
      if (!cv.isConnected) return;
      var pics = {}; names.forEach(function (n, i) { pics[n] = im[i]; });
      gl.viewport(0, 0, cv.width, cv.height);
      var draw = Opening.openingScene(gl, pics, [0, 0, W, H]), clock = 0, last = 0, free = gl.getExtension('WEBGL_lose_context');
      cv.drawAt = draw;                                                            // for stepping through it frame by frame
      function tick(now) {
        if (!cv.isConnected) { if (free) free.loseContext(); return; }             // the screen has moved on
        requestAnimationFrame(tick);
        if (cv.held || (last && now - last < 1000/30 - 4)) return;
        clock += last ? Math.min(now - last, 250)/1000 : 0; last = now; draw(clock);
      }
      draw(0); cv.style.opacity = 1; requestAnimationFrame(tick);
    }).catch(function (e) { still(cv, e || 'a picture is missing'); });
  }
  setInterval(function () {                                                        // the opening can be shown again from the menu
    var cv = document.getElementById('op-sky');
    if (cv && !cv.seen && cv.getClientRects().length) { cv.seen = 1; if (quiet) still(cv); else run(cv); }
  }, 100);
})();
