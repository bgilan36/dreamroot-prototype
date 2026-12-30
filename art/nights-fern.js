/**
 * "Your 30 nights": a fern that grows one leaf a night, with roots that reach deeper and wider every night to the last.
 * The moon waxes behind it. NightsFern.make(scale).draw(ctx, night) paints any night on a 345 by 440 page.
 * The web prototype runs this live. The phone app shows the pictures
 * tools/make_nights.py takes from it: the sky and earth once by dark and once by moonlight, and what stands in them, night by night.
 */
window.NightsFern = (() => {
  const W = 345, H = 440, GROUND = 304, SEED = [163, 318], MOON = [246, 41], TAU = Math.PI * 2;
  const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${a})`;
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  /* One stroke of a dry brush: a body, and a few hairs that run lighter and darker through it. */
  const brush = (c, r, x, y, ang, len, wide, col, alpha) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), bend = (r() - 0.5) * len * 0.22;
    const line = (off, w, color, a) => { c.beginPath(); c.lineWidth = w; c.strokeStyle = css(color, a); const ox = -dy * off, oy = dx * off; c.moveTo(x - dx * len / 2 + ox, y - dy * len / 2 + oy); c.quadraticCurveTo(x - dy * bend + ox, y + dx * bend + oy, x + dx * len / 2 + ox, y + dy * len / 2 + oy); c.stroke(); };
    c.lineCap = 'butt'; line(0, wide, col, alpha);
    for (let i = 0; i < 3; i++) line((r() - 0.5) * wide * 0.9, 0.5 + r() * 0.7, mix(col, r() < 0.5 ? [255, 246, 214] : [16, 10, 18], 0.22 + r() * 0.2), alpha * 0.7);
  };
  const blob = (r, cx, cy, rx, ry, turn = 0, rough = 0.07, n = 12) => { const a = r() * 6, b = r() * 6; return Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, k = 1 + rough * (Math.sin(t * 2 + a) * 0.6 + Math.sin(t * 3 + b) * 0.5 + (r() - 0.5) * 0.7), x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k; return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]; }); };
  const trace = (c, p) => { c.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[p.length - 1], p[0]); c.moveTo(...s); p.forEach((q, i) => c.quadraticCurveTo(...q, ...m(q, p[(i + 1) % p.length]))); c.closePath(); };
  /* Ink that lifts off the paper here and there. */
  const ink = (c, r, p, col = 'rgba(14,8,12,0.9)', w = 1.7) => { const n = p.length * 8, gap = Math.floor(r() * n), hole = 6 + Math.floor(r() * 7), gap2 = (gap + Math.floor(n * (0.35 + r() * 0.3))) % n, pts = []; const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    p.forEach((q, i) => { const a = m(p[(i + p.length - 1) % p.length], q), b = m(q, p[(i + 1) % p.length]); for (let k = 0; k < 8; k++) { const t = k / 8; pts.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * q[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * q[1] + t * t * b[1]]); } });
    c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const off = (g, h) => { const d = (i - g + n) % n; return d < h; }; if (off(gap, hole) || off(gap2, 4)) continue; c.lineWidth = w * (0.65 + 0.5 * Math.sin((i / n) * TAU * 2 + gap)); if (c.lineWidth < 0.5) c.lineWidth = 0.7; c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[(i + 1) % n]); c.stroke(); } };
  const LEAF = ['#8FA24F', '#6E8A3E', '#A9B45C', '#4F6E38', '#C2C274'].map(hex), STONE = ['#D9CBA3', '#BCA98B', '#A58F80', '#8C7672', '#C4957B'].map(hex), GOLD = ['#F3D98C', '#E2AE55', '#F8E9B8', '#C9863F', '#EBC676'].map(hex);
  /* A painted thing inside an outline. `round` shades it like a pebble. */
  const paint = (c, r, shape, box, cols, lean, round = true) => {
    const [x, y, w, h] = box; c.save(); trace(c, shape); c.clip(); c.fillStyle = css(mix(cols[2], [30, 18, 26], 0.25)); c.fillRect(x - w, y - h, w * 2, h * 2);
    const n = Math.round(14 + (w * h) / 26);
    for (let i = 0; i < n; i++) { const px = x + (r() - 0.5) * w * 1.1, py = y + (r() - 0.5) * h * 1.1, up = round ? (py - y) / h + ((px - x) / w) * 0.35 : (px - x) / w * 0.5; brush(c, r, px, py, lean + (r() - 0.5) * 0.7, 6 + r() * Math.min(16, w * 0.5), 2.2 + r() * 3.2, mix(pick(r, cols), up > 0 ? [38, 20, 30] : [255, 248, 220], Math.min(0.62, Math.abs(up) * 1.05)), 0.82); }
    c.restore();
  };
  const crop = (dpr, box, fn) => { const pad = 16, x = Math.floor(box[0] - box[2] / 2 - pad), y = Math.floor(box[1] - box[3] / 2 - pad), w = Math.ceil(box[2] + pad * 2), h = Math.ceil(box[3] + pad * 2), k = document.createElement('canvas'); k.width = w * dpr; k.height = h * dpr; const c = k.getContext('2d'); c.scale(dpr, dpr); c.translate(-x, -y); fn(c); k.at = [x, y, w, h]; return k; };
  const layer = (dpr, fn) => { const k = document.createElement('canvas'); k.width = W * dpr; k.height = H * dpr; const c = k.getContext('2d'); c.scale(dpr, dpr); fn(c); return k; };
  const moonAt = (n) => [MOON[0], 122 - 34 * (n / 30)];
  const stemX = (y) => 162 + 13 * Math.sin((GROUND - 18 - y) / 90) + (GROUND - 18 - y) * 0.03;
  /* The painted night above and the earth below. Strokes turn around the moon; `glow` is how much of its light is in them. */
  const night = (glow, dpr) => layer(dpr, (c) => {
    const r = rng(3919), [mx, my] = moonAt(30), mr = MOON[1], DEEP = ['#142A38', '#1B3947', '#16303F', '#24424E', '#2A2A47', '#1D2438'].map(hex), LIT = ['#6E9089', '#A9B79A', '#DCCF9F', '#5C827F', '#8FA58F'].map(hex), SOIL = ['#4A2832', '#63383D', '#38202A', '#7A4742', '#54303F'].map(hex);
    c.fillStyle = '#1B1218'; c.fillRect(20, 20, W - 40, H - 40); // so nothing pale shows between the strokes on a light page
    for (let i = 0; i < 2700; i++) {
      const x = 6 + r() * (W - 12), y = 6 + r() * (H - 12), edge = Math.min(x, W - x, y, H - y) / 20; if (edge < 1 && r() > edge * 0.9 + 0.1) continue;
      if (y > GROUND) { const far = Math.min(1, Math.hypot(x - SEED[0], (y - SEED[1]) * 1.15) / 170), col = pick(r, SOIL); brush(c, r, x, y, (r() - 0.5) * 0.5, 14 + r() * 24, 4 + r() * 5, mix(mix(col, [196, 116, 66], Math.pow(1 - far, 2) * (0.16 + 0.3 * glow)), [18, 10, 16], far * 0.62), 0.86); continue; }
      const d = Math.hypot(x - mx, y - my), a = Math.atan2(y - my, x - mx) + Math.PI / 2 + (r() - 0.5) * 0.7, near = Math.max(0, 1 - Math.max(0, d - mr * 0.6) / 128), k = Math.pow(near, 1.5) * glow * 0.92;
      brush(c, r, x, y, a, 12 + r() * 20, 4 + r() * 5, mix(pick(r, DEEP), pick(r, LIT), k * (0.75 + r() * 0.35)), 0.86);
    }
    for (let i = 0; i < 24; i++) { const x = 22 + r() * (W - 44), y = 20 + r() * (GROUND - 80), s = 1 + r() * 2.6; if (Math.hypot(x - mx, y - my) < mr + 40) continue; c.fillStyle = `rgba(243,231,190,${0.35 + r() * 0.5})`; c.beginPath(); if (s < 2.2) c.arc(x, y, s * 0.42, 0, TAU); else for (let q = 0; q < 8; q++) { const t = (q / 8) * TAU, k = q % 2 ? s * 0.42 : s * 1.7; c.lineTo(x + Math.sin(t) * k, y - Math.cos(t) * k); } c.fill(); }
    for (const [x, y, w] of [[42, 352, 9], [88, 409, 7], [304, 346, 8], [262, 412, 10], [30, 402, 6], [318, 392, 6], [205, 421, 6], [126, 348, 5]]) { const p = blob(r, x, y, w, w * 0.68, (r() - 0.5) * 0.5, 0.09); paint(c, r, p, [x, y, w * 2, w * 1.4], STONE.map((v) => mix(v, [70, 44, 50], 0.42)), 0.1); ink(c, r, p, 'rgba(14,8,12,0.75)', 1.2); }
    for (let i = 0; i < 96; i++) { const x = 12 + r() * (W - 24), y = GROUND + (r() - 0.5) * 6, h = 5 + r() * 11; c.strokeStyle = css(mix(pick(r, LEAF), [22, 26, 30], 0.35 + r() * 0.3), 0.95); c.lineWidth = 1 + r(); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + (r() - 0.5) * 3, y - h / 2, x + (r() - 0.5) * 7, y - h); c.stroke(); }
  });
  const moonShape = (lit, R) => { const edge = (t) => R * (1 + 0.006 * Math.sin(2 * t + 0.7) + 0.004 * Math.sin(5 * t + 2.1)), k = 1 - 2 * lit, p = [], n = 30; for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + (Math.PI * i) / n; p.push([edge(t) * Math.cos(t), edge(t) * Math.sin(t)]); } for (let i = 1; i < n; i++) { const t = Math.PI / 2 - (Math.PI * i) / n; p.push([k * edge(t) * Math.cos(t), edge(t) * Math.sin(t)]); } return p; };
  const moon = (dpr) => { const R = MOON[1], S = Math.ceil(R * 2.4), k = document.createElement('canvas'); k.width = k.height = S * dpr; const c = k.getContext('2d'), r = rng(91); c.scale(dpr, dpr); c.translate(S / 2, S / 2); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    const cols = ['#F1E5B8', '#E4D09A', '#F7EFD0', '#D6BC85', '#EADBAA'].map(hex); for (let i = 0; i < 190; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; brush(c, r, Math.cos(a) * d, Math.sin(a) * d, a + Math.PI / 2 + (r() - 0.5), 8 + r() * 12, 3 + r() * 4, pick(r, cols), 0.9); }
    for (const [x, y, q] of [[-0.3, -0.25, 0.22], [0.25, 0.1, 0.17], [-0.1, 0.4, 0.14], [0.35, -0.4, 0.1]]) { c.globalAlpha = 0.24; c.fillStyle = '#A98455'; trace(c, blob(r, x * R, y * R, q * R, q * R * 0.8)); c.fill(); }
    return { art: k, S }; };

  /* Fifteen pairs of leaves, from the ground up, one a night. The tip stays curled until the last. */
  const LEAVES = Array.from({ length: 30 }, (_, i) => { const row = Math.floor(i / 2), k = (row + (i % 2) * 0.5) / 15, side = i % 2 ? 1 : -1, y = GROUND - 26 - k * 236, long = 118 * Math.pow(Math.sin(Math.PI * (0.16 + 0.8 * (1 - k * 0.98)) * 0.62), 1.1) * (1 - k * 0.42); return { x: stemX(y), y, side, long: Math.max(20, long), lift: 0.12 + k * 0.62 }; });
  const leafShape = (p) => { const L = p.long, up = [], down = [], teeth = Math.max(5, Math.round(L / 9)); for (let i = 0; i <= teeth * 2; i++) { const k = i / (teeth * 2), body = 8 * Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.07)), 0.75) * (0.62 + L / 210), saw = i % 2 ? 1 : 0.62, x = k * L, sag = -Math.sin(k * 1.5) * L * p.lift * 0.62 + k * k * L * 0.13; up.push([x, sag - body * saw]); down.unshift([x + 1.5, sag + body * saw]); } return [...up, ...down].map(([x, y]) => [p.x + x * p.side, p.y + y]); };
  const leaf = (p, i, dpr) => {
    const r = rng(404 + i * 37), shape = leafShape(p), xs = shape.map((q) => q[0]), ys = shape.map((q) => q[1]), box = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    const done = crop(dpr, box, (c) => { paint(c, r, shape, box, LEAF, -p.side * p.lift * 0.6, false); c.strokeStyle = 'rgba(232,226,160,0.75)'; c.lineWidth = 1.1; c.beginPath(); for (let k = 0; k <= 10; k++) { const t = k / 10, L = p.long; c.lineTo(p.x + t * L * p.side, p.y - Math.sin(t * 1.5) * L * p.lift * 0.62 + t * t * L * 0.13); } c.stroke(); ink(c, r, shape, 'rgba(14,16,10,0.75)', 1); });
    const ahead = crop(dpr, box, (c) => { trace(c, shape); c.fillStyle = 'rgba(20,14,24,0.26)'; c.fill(); c.setLineDash([1.5, 4]); c.lineCap = 'round'; c.lineWidth = 1.2; c.strokeStyle = 'rgba(241,227,182,0.42)'; c.stroke(); });
    const tonight = crop(dpr, box, (c) => { c.shadowColor = 'rgba(245,205,120,0.9)'; c.shadowBlur = 12 * dpr; trace(c, shape); c.fillStyle = 'rgba(235,205,130,0.20)'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#EBD79E'; c.stroke(); });
    return { done, ahead, tonight, box, shape };
  };

  /*
   * The roots. Nine leave the seed, branches leave those, and fine hairs leave the branches. Each begins on its own
   * night and is still growing on night 30, so the earth is never the same two nights running.
   * Night by night they get both deeper and wider; test/nights.test.ts holds them to it.
   */
  const ROOTS = (() => {
    const r = rng(2683), all = [];
    /* A root wanders, and stops short rather than run along the edge of the painting. */
    const path = (x, y, a, length, pull, wander) => { const pts = [[x, y]]; const p = r() * 6, q = 14 + r() * 12; for (let d = 0; d < length; d += 3) { a += Math.sin(d / q + p) * wander * 0.42 + (r() - 0.5) * wander + Math.sin(pull - a) * 0.07; x += Math.cos(a) * 3; y += Math.sin(a) * 3; if (y < GROUND + 16 && Math.sin(a) < 0.1) a += Math.cos(a) > 0 ? 0.14 : -0.14; if (x < 17 || x > W - 17 || y > H - 20 || y < GROUND + 7) break; pts.push([x, y]); } return pts; };
    const add = (pts, from, thick, depth) => { const it = { pts, from, thick, depth }; all.push(it); return it; };
    const when = (it, k) => it.from + (30 - it.from) * Math.pow(k, 1 / 0.94); // the night a root has grown this far
    const D = Math.PI / 180;
    [[90, 104, 0, 1], [60, 124, 0, 0.84], [121, 122, 0, 0.88], [35, 156, 0, 0.78], [146, 146, 0, 0.8], [15, 168, 2, 0.66], [166, 152, 2, 0.68], [75, 110, 6, 0.5], [106, 110, 7, 0.52]].forEach(([deg, long, from, thick]) => {
      const main = add(path(SEED[0] + Math.cos(deg * D) * 3, SEED[1] + 5, deg * D, long, deg * D, 0.2), from, thick, 0), n = main.pts.length;
      [0.24, 0.42, 0.6, 0.78].forEach((k, q) => { const i = Math.floor(n * (k + (r() - 0.5) * 0.08)), [x, y] = main.pts[i], [px, py] = main.pts[Math.max(0, i - 2)], a = Math.atan2(y - py, x - px), side = q % 2 ? 1 : -1, turn = a + side * (0.6 + r() * 0.4);
        const twig = add(path(x, y, turn, (24 + r() * 30) * (1 - k * 0.4), a + side * 0.5, 0.24), when(main, i / n), thick * 0.52, 1), m = twig.pts.length;
        [0.4, 0.72].forEach((j, z) => { const o = Math.floor(m * j), [hx, hy] = twig.pts[o], [gx, gy] = twig.pts[Math.max(0, o - 2)], b = Math.atan2(hy - gy, hx - gx); add(path(hx, hy, b + (z ? 0.8 : -0.8), 9 + r() * 14, b, 0.3), when(twig, j), thick * 0.24, 2); });
      });
    });
    return all;
  })();
  /* How much of each root is there on night n, as short pieces that thin toward the tip. */
  const rootsOn = (n) => ROOTS.map((it) => { const k = it.from >= 30 ? 0 : Math.pow(Math.max(0, Math.min(1, (n - it.from) / (30 - it.from))), 0.94), reach = (it.pts.length - 1) * (n > 0 ? Math.max(k, it.depth === 0 && it.from === 0 ? 0.06 : 0) : it.depth === 0 && it.from === 0 ? 0.035 : 0), full = Math.floor(reach), part = reach - full; if (reach <= 0.05) return null; const pts = it.pts.slice(0, full + 1), next = it.pts[full + 1]; if (next && part > 0) { const l = it.pts[full]; pts.push([l[0] + (next[0] - l[0]) * part, l[1] + (next[1] - l[1]) * part]); } return { pts, wide: it.thick * (1.9 + 4.3 * Math.pow(n / 30, 0.8)) * Math.min(1, 0.4 + k * 0.9), depth: it.depth }; }).filter(Boolean);
  const drawRoots = (c, n) => {
    const live = rootsOn(n), stroke = (extra, color, dx = 0, dy = 0, thin = 1) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color; for (const { pts, wide } of live) { const m = pts.length - 1; for (let i = 0; i < m; i++) { const t = 1 - i / m; c.lineWidth = Math.max(0.55, wide * thin * (0.2 + 0.8 * Math.pow(t, 0.75))) + extra; c.beginPath(); c.moveTo(pts[i][0] + dx, pts[i][1] + dy); c.lineTo(pts[i + 1][0] + dx, pts[i + 1][1] + dy); c.stroke(); } } };
    stroke(2.1, 'rgba(16,8,12,0.5)', 0.5, 0.9); stroke(0, '#B4977C'); stroke(0, '#E9DAB4', -0.35, -0.35, 0.62);
  };
  /* The night whose leaf is nearest a touch, or 0. The app's own copy is in src/core/leaves.ts. */
  const near = (x, y) => { let best = 0, d = 1e9; LEAVES.forEach((p, i) => { for (let t = 0.15; t <= 1; t += 0.17) { const q = Math.hypot(p.x + p.side * p.long * t - x, (p.y - Math.sin(t * 1.5) * p.long * p.lift * 0.62 + t * t * p.long * 0.13 - y) * 1.4); if (q < d) { d = q; best = i + 1; } } }); return d < 26 ? best : 0; };
  /* How much of the moon's light is in the sky. */
  const moonlight = (n) => Math.pow(n / 30, 0.9);
  const make = (dpr = 2) => {
    const leaves = LEAVES.map((p, i) => leaf(p, i, dpr)), dark = night(0.12, dpr), light = night(1, dpr), m = moon(dpr);
    const seed = layer(dpr, (c) => { const r = rng(77), p = blob(r, SEED[0], SEED[1], 6.6, 8.6, 0.12, 0.05); c.save(); c.shadowColor = 'rgba(248,206,116,0.95)'; c.shadowBlur = 14 * dpr; trace(c, p); c.fillStyle = '#E9BE68'; c.fill(); c.restore(); paint(c, r, p, [SEED[0], SEED[1], 13.2, 17.2], GOLD, 1.2); ink(c, r, p, 'rgba(60,28,14,0.85)', 1.2); });
    /* `n` nights done; a fraction is the next one arriving. `tonight` lights the leaf that comes next. `bare` leaves out the sky and the earth. */
    const draw = (c, n, tonight = true, bare = false) => {
      const full = Math.floor(n + 1e-6), part = n - full, k = n / 30, put = (art, a = 1) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(art, ...(art.at || [0, 0, W, H])); c.globalAlpha = 1; };
      c.clearRect(0, 0, W, H); if (!bare) { put(dark); put(light, moonlight(n)); }
      const [mx, my] = moonAt(n), R = MOON[1], lit = Math.max(0.05, Math.min(1, k));
      c.save(); c.translate(mx, my); c.fillStyle = 'rgba(30,44,56,0.72)'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      const g = c.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 2.5); g.addColorStop(0, `rgba(246,226,166,${0.34 * lit})`); g.addColorStop(1, 'rgba(246,226,166,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 2.5, 0, TAU); c.fill();
      c.save(); trace(c, lit > 0.985 ? blob(rng(3), 0, 0, R, R, 0, 0.004, 24) : moonShape(lit, R)); c.clip(); c.drawImage(m.art, -m.S / 2, -m.S / 2, m.S, m.S); c.restore();
      ink(c, rng(17), blob(rng(5), 0, 0, R, R, 0, 0.012, 16), 'rgba(14,8,12,0.75)', 1.6); c.restore();
      const e = c.createRadialGradient(...SEED, 2, ...SEED, 74); e.addColorStop(0, `rgba(250,196,104,${0.34 + 0.16 * k})`); e.addColorStop(1, 'rgba(250,196,104,0)'); c.fillStyle = e; c.fillRect(SEED[0] - 74, GROUND, 148, 90);
      drawRoots(c, n);
      leaves.forEach((it, i) => { if (i >= full + (part > 0 ? 1 : 0)) put(i === full && tonight ? it.tonight : it.ahead); });
      const top = GROUND - 18 - 240 * Math.min(1, (n + 0.4) / 30), open = Math.max(0, Math.min(1, (n - 28.6) / 1.4));
      for (const [w, col] of [[8.5, 'rgba(16,14,10,0.7)'], [6, '#5C7239'], [2.4, '#B9BE72']]) { c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(SEED[0], SEED[1] - 6); for (let y = GROUND - 2; y > top; y -= 4) c.lineTo(stemX(y), y); const x0 = stemX(top), Q = 15 * (1 - open); if (Q > 0.6) for (let q = 0; q <= 34; q++) { const t = q / 34, a = Math.PI + t * TAU * 1.55, rr = Q * (1 - t * 0.86); c.lineTo(x0 + Q + Math.cos(a) * rr, top - 3 + Math.sin(a) * rr); } else c.lineTo(stemX(top - 5), top - 5); c.stroke(); }
      put(seed);
      leaves.forEach((it, i) => { const p = LEAVES[i], s = i < full ? 1 : i === full ? part : 0; if (s <= 0) return; c.save(); c.translate(p.x, p.y); c.scale(s, s); c.translate(-p.x, -p.y); put(it.done, Math.min(1, s * 2)); c.restore(); });
    };
    const ring = (c, n) => { const it = leaves[n - 1]; if (!it) return; c.save(); trace(c, it.shape); c.lineWidth = 2.4; c.strokeStyle = '#F6E9BC'; c.shadowColor = 'rgba(245,205,120,0.95)'; c.shadowBlur = 14; c.stroke(); c.restore(); };
    const bed = (c, bright) => { c.clearRect(0, 0, W, H); c.drawImage(bright ? light : dark, 0, 0, W, H); };
    return { draw, bed, ring };
  };
  /* For checking that the roots never stand still: how deep and how wide they are on a night. */
  const reach = (n) => { const p = rootsOn(n).flatMap((q) => q.pts), length = rootsOn(n).reduce((t, q) => t + q.pts.length, 0); return { deep: Math.max(...p.map((q) => q[1])) - GROUND, wide: Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])), length }; };
  return { make, near, reach, W, H, LEAVES, shape: (n) => leafShape(LEAVES[n - 1]) };
})();
