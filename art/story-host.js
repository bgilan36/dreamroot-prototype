/* Plays the story of the 30 nights on the page after the opening (class "dr-story"). The words, what moves them on, and the painting
   are the phone app's own files (art/story.js, made by tools/see_story.py --script); this only puts them on a web page.
   data-grown is 1 when someone comes back to the page: then the end of it simply stands. With Reduce Motion each part is a still
   picture with a button under it. The page itself holds what stands at the end (class "dr-story-end") and a hidden way back. */
(function () {
  var W = 393, INSET = 60, STILL = 920, FOOT = 298, GROUND = 486, FILES = {}, quiet = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAMES = { base: 'opening/alive/sky.jpg', dream: 'art/story/dream.jpg', dawn: 'art/story/dawn.jpg', maps: 'art/story/maps.jpg', flow: 'art/story/flow.png', ground: 'opening/alive/ground.jpg', edge: 'opening/alive/edge.png', sleeper: 'art/story/sleeper.jpg', moons: 'opening/alive/moons.png', bits: 'fern/bits.jpg', meadow: 'art/story/meadow.jpg' };
  var from = function (f) { return FILES[f] || f; }, clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, soft = function (v) { v = clamp(v); return 1 - (1 - v) * (1 - v); };
  var load = function (f) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = from(f); }); };
  function el(tag, css, into, text) { var e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; if (into) into.appendChild(e); return e; }
  var SHADE = 'text-shadow:0 0 10px rgba(18,10,22,.62);', HAND = "font-family:'Hanken Grotesk',system-ui,sans-serif;", BARE = 'border:none;background:transparent;padding:0;margin:0;cursor:pointer;';

  function play(box) {
    var S = window.Story, PARTS = S.PARTS, LAST = S.LAST, tale = new S.Tale(quiet, quiet), tall = box.offsetHeight / box.offsetWidth * W, small = tall < 760, tiny = tall < 690, ends = [], foot = 0, chosen = 0, scene = null, clock = 0, shown = -1, block = null, gone = null, goneAt = 0, said = [];
    var leave = function () { var b = box.parentNode.querySelector('[data-go="back"]'); if (b) b.click(); };
    box.textContent = '';
    var under = el('div', 'position:absolute;inset:0;background:#1B1218 url(' + from('opening/background.jpg') + ') center/cover;transition:opacity .7s', box), still = el('img', 'position:absolute;left:0;width:393px;height:920px;opacity:0;transition:opacity .7s', box); still.alt = '';
    var name = box.dataset.grown === '1' ? null : el('img', 'position:absolute;left:1.35px;top:' + (23.8 + (tall - 852) / 2) + 'px;width:399px;height:809.4px;transition:opacity .6s', box); if (name) { name.alt = ''; name.src = from('opening/plant.webp'); setTimeout(function () { name.style.opacity = 0; }, 40); }
    var cv = el('canvas', 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity .35s', box); cv.setAttribute('aria-hidden', 'true');
    var touch = el('div', 'position:absolute;inset:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none', box);
    var stage = el('div', 'position:absolute;inset:0;pointer-events:none', box); stage.setAttribute('aria-live', 'polite');
    var bar = el('div', 'position:absolute;left:14px;right:14px;top:' + (INSET + 2) + 'px;height:44px;display:flex;align-items:center;justify-content:space-between;pointer-events:none', box);
    var back = el('button', BARE + 'pointer-events:auto;width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#BBA791', bar); back.type = 'button'; back.setAttribute('aria-label', 'Back');
    var caret = box.parentNode.querySelector('[data-icon="back"]'); if (caret) back.innerHTML = caret.innerHTML;
    var row = el('div', 'display:flex;gap:9px;transition:opacity .4s', bar), moons = PARTS.slice(0, LAST).map(function () { var m = el('span', 'position:relative;display:block;width:9px;height:9px;border-radius:9px;overflow:hidden;background:#EBD79E', row); return el('span', 'position:absolute;left:-.5px;top:-.5px;width:10px;height:10px;border-radius:10px;background:#4A3A52', m); });
    var skip = el('button', BARE + HAND + 'pointer-events:auto;min-width:52px;height:44px;font-size:15px;font-weight:600;color:#E6D6BC', bar, 'Skip'); skip.type = 'button';
    var night = el('span', HAND + 'position:absolute;left:24px;top:' + (INSET + (tiny ? 43 : small ? 46 : 52)) + 'px;font-size:' + (tiny ? 14 : 15) + 'px;line-height:20px;font-weight:600;color:#EBD79E;font-variant-numeric:tabular-nums;pointer-events:none', box);
    var panel = box.parentNode.querySelector('.dr-story-end'); panel.style.display = 'none'; panel.style.paddingTop = (tiny ? 46 : small ? 56 : 66) + 'px'; panel.style.gap = (tiny ? 10 : small ? 14 : 20) + 'px'; if (tiny) { panel.style.paddingBottom = '34px'; panel.querySelectorAll('[data-quote]').forEach(function (q) { q.style.fontSize = '16px'; q.style.lineHeight = '23px'; }); }
    var on = quiet ? el('button', BARE + 'position:absolute;left:24px;right:24px;bottom:48px;height:56px;border-radius:29px 26px 30px 27px/27px 30px 26px 29px;background:#EBD79E;color:#1B1218;font-size:17px;font-weight:600', box, 'Continue') : null;

    var rest = S.lookAt(1.99, tall), stars = S.STARS.map(function (s, i) { return { x: (s.x - rest[0]) / rest[2] * W, y: (s.y - rest[1]) / rest[3] * tall, left: s.side === 'left', name: S.BROUGHT[i] }; });
    function words(n) {
      var p = PARTS[n], b = el('div', 'position:absolute;inset:0', stage), t = el('div', 'position:absolute;left:24px;right:24px;top:' + (INSET + (tiny ? 63 : small ? 68 : 76)) + 'px', b), list = [];
      function lines(text, tag, css, after, pace) { var h = el(tag, 'margin:0;' + SHADE + css, t), k = 0; text.split('\n').forEach(function (line) { var l = el('span', 'display:block', h); line.split(' ').forEach(function (w, i) { if (i) l.appendChild(document.createTextNode(' ')); list.push([el('span', 'opacity:0', l, w), after + k++ * pace, .62]); }); }); return h; }
      lines(p.say, 'h1', 'font-family:Outfit,system-ui,sans-serif;font-weight:400;letter-spacing:-.3px;color:#F1E3B6;line-height:1.17;font-size:' + (tiny ? 26 : small ? 28 : 30) + 'px', .15, .088);
      (p.then || []).forEach(function (line, i) { lines(line, 'p', HAND + 'color:#E6D6BC;line-height:1.42;font-size:' + (tiny ? 16 : small ? 17 : 19) + 'px;' + (i ? '' : 'margin-top:' + (tiny ? 5 : small ? 7 : 10) + 'px'), p.after[i], .062); });
      if (n === 1) stars.forEach(function (s, i) { list.push([el('span', HAND + 'position:absolute;top:' + (s.y - 11) + 'px;' + (s.left ? 'right:' + (W - s.x + 15) : 'left:' + (s.x + 15)) + 'px;font-size:15px;line-height:22px;color:#F1E3B6;text-shadow:0 0 8px rgba(12,8,24,.9);white-space:nowrap;opacity:0', b, s.name), (.2 + i * .09) * p.build, .7]); });
      ends[n] = t.offsetTop + t.offsetHeight; return { box: b, list: list };
    }
    function turn(n) {
      if (gone) gone.box.remove(); gone = block; goneAt = clock; if (gone) gone.box.setAttribute('aria-hidden', 'true'); block = words(n); shown = n; var last = n === LAST;
      panel.style.display = last ? 'flex' : 'none'; if (last) foot = panel.offsetHeight; skip.style.visibility = last ? 'hidden' : ''; row.style.opacity = last ? 0 : 1; touch.style.display = last ? 'none' : ''; if (on) on.style.display = last ? 'none' : '';
      if (quiet || !scene) { var a = S.lookAt(n + .999, tall, foot), c = S.lookAt(n + .999, STILL, FOOT), at = function (v, h) { return (GROUND - v[1]) / v[3] * h; }; still.style.top = (at(a, tall) - at(c, STILL)) + 'px'; if (quiet || box.failed) { still.src = from('art/story/still-' + n + '.webp'); still.style.opacity = 1; } }
    }
    /** Moves everything on by so many seconds, and draws it, unless it's only passing through. */
    function step(seconds, passing) {
      clock += seconds; tale.tick(seconds); if (tale.part !== shown) turn(tale.part);
      var since = quiet ? 99 : tale.since; block.list.forEach(function (w) { w[0].style.opacity = soft((since - w[1]) / w[2]); });
      bar.style.opacity = box.dataset.grown === '1' || quiet ? 1 : soft((clock - .9) / .5);   // the opening's moon is still on its way past them
      if (gone) { var left = 1 - (clock - goneAt) / .24; if (left <= 0 || quiet) { gone.box.remove(); gone = null; } else gone.box.style.opacity = left; }
      moons.forEach(function (m, i) { m.style.transform = 'translateX(' + (-10 * clamp(tale.gone - i)) + 'px)'; });
      var n = Math.round(S.nightAt(tale.at)); night.textContent = n && tale.part < LAST ? 'Night ' + n : '';
      if (tale.part === LAST) panel.style.opacity = quiet ? 1 : soft((since - .9) / 1.1);
      if (scene && !passing) scene(clock, tale.at, foot, chosen, ends, tiny ? 46 : small ? 56 : 66);
    }
    var tap = function (x, y) {
      var star = tale.part === 1 ? stars.findIndex(function (s) { return Math.hypot(s.x + (s.left ? -34 : 34) - x, s.y - y) < 58; }) : -1; if (star >= 0) chosen = star;   // a tap on a star, or on its name, chooses it
      if (star < 0 && x < W * .26 && tale.part) tale.back(); else tale.next();
    }, down = 0, held = 0, began = 0;
    touch.addEventListener('pointerdown', function (e) { down = 1; began = e.timeStamp; clearTimeout(held); held = setTimeout(function () { if (down) { tale.held = true; } }, 220); });
    window.addEventListener('pointerup', function () { down = 0; clearTimeout(held); setTimeout(function () { tale.held = false; }, 0); });
    touch.addEventListener('click', function (e) { if (e.timeStamp - began > 320) return; tale.held = false;   // longer than that was a finger held down
      var r = box.getBoundingClientRect(); tap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.width * W); });
    back.addEventListener('click', function () { if (!tale.back()) leave(); }); skip.addEventListener('click', function () { tale.skip(); }); if (on) on.addEventListener('click', function () { tale.next(); });
    if (box.dataset.grown === '1') { tale.part = LAST; tale.since = 99; tale.at = LAST + 1; }
    box.player = { step: step, tale: tale, tap: tap };

    var last = 0; function frame(now) { if (!box.isConnected) return; requestAnimationFrame(frame); if (box.held || (last && now - last < 1000 / 60 - 4)) return; var s = last ? Math.min(now - last, 100) / 1000 : 0; last = now; step(s); }
    var begin = function () { step(0); requestAnimationFrame(frame); };
    if (quiet) return begin();
    var gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }), names = Object.keys(NAMES);
    var fail = function (why) { box.failed = true; if (window.console) console.info('The story stays still:', why && why.message || why); begin(); };
    if (!gl) return fail('no WebGL');
    var k = Math.min(2, Math.max(1.5, (window.devicePixelRatio || 1) * box.getBoundingClientRect().width / W)); cv.width = Math.round(W * k); cv.height = Math.round(tall * k);
    Promise.all(names.map(function (n) { return load(NAMES[n]); })).then(function (im) {
      if (!box.isConnected) return; var pics = {}; names.forEach(function (n, i) { pics[n] = im[i]; }); gl.viewport(0, 0, cv.width, cv.height); scene = S.storyScene(gl, pics, tall);
      var free = gl.getExtension('WEBGL_lose_context'), watch = setInterval(function () { if (!box.isConnected) { clearInterval(watch); if (free) free.loseContext(); } }, 500); cv.style.opacity = 1; begin();
    }).catch(fail);
  }
  setInterval(function () { var box = document.querySelector('.dr-story'); if (box && !box.on && box.getClientRects().length && window.Story) { box.on = true; play(box); } }, 60);
})();
