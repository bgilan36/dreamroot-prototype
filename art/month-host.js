/* Grows a whole month of "Your 30 nights" on the page after the opening (class "dr-month"), and lights each line as the fern gets there.
   data-grown is 1 when someone comes back to the page: then it simply stands. With Reduce Motion it always does. */
(function () {
  var quiet = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, HOLD = 900, LONG = 6400;
  function show(box, fern, n) {
    var cv = box.querySelector('canvas'), k = cv.width / 345, c = cv.getContext('2d'), day = Math.floor(n + 1e-6); c.setTransform(k, 0, 0, k, 0, 0); fern.draw(c, n, false);
    box.querySelector('.dr-month-n').textContent = day ? 'Night ' + day : 'Tonight';
    box.querySelectorAll('[data-from]').forEach(function (x) { x.style.color = day >= +x.dataset.from ? '#EBD79E' : '#A08D7E'; });
  }
  setInterval(function () {
    var box = document.querySelector('.dr-month'); if (!box || box.on || !box.getClientRects().length || !window.NightsFern) return;
    box.on = true; var fern = NightsFern.make(2), start = 0;
    if (quiet || box.dataset.grown === '1') { show(box, fern, 30); return; }
    show(box, fern, 0);
    requestAnimationFrame(function step(now) { if (!box.isConnected) return; start = start || now; var t = Math.min(1, Math.max(0, (now - start - HOLD) / LONG)); show(box, fern, 30 * t * (0.55 + 0.45 * t)); if (t < 1) requestAnimationFrame(step); });
  }, 60);
})();
