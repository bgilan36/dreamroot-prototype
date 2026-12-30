/* Paints "Your 30 nights" (art/nights-fern.js, the phone app's own drawing) in every <canvas class="dr-nights">.
   data-done is how many nights are finished, data-tonight is 1 while the next leaf waits, data-open is the night being looked at.
   A night that has just finished grows in. With Reduce Motion it simply shows. */
(function () {
  var fern = null, last = null, quiet = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(cv, n) { var k = cv.width / 345, c = cv.getContext('2d'), open = +cv.dataset.open || 0; c.setTransform(k, 0, 0, k, 0, 0); fern.draw(c, n, cv.dataset.tonight === '1'); if (open) fern.ring(c, open); }
  function grow(cv, from, to) { var start = 0; cv.growing = true; requestAnimationFrame(function step(now) { if (!cv.isConnected) return; start = start || now; var t = Math.min(1, Math.max(0, (now - start - 500) / 1600)), e = 1 - Math.pow(1 - t, 3); paint(cv, from + (to - from) * e); if (t < 1) requestAnimationFrame(step); else cv.growing = false; }); }
  setInterval(function () {
    document.querySelectorAll('canvas.dr-nights').forEach(function (cv) {
      if (!cv.getClientRects().length || cv.growing || !window.NightsFern) return;
      var done = +cv.dataset.done, key = [done, cv.dataset.tonight, cv.dataset.open].join();
      if (cv.key === key) return;
      fern = fern || NightsFern.make(2); cv.key = key;
      if (!quiet && last !== null && done === last + 1) grow(cv, last, done); else paint(cv, done);
      last = done;
    });
  }, 120);
})();
