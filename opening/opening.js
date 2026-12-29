var Opening=(function(){var M={},E={};function req(n){n=n.replace("./","");if(!E[n]){E[n]={};M[n](E[n],req)}return E[n]}
M["sprout"]=function(exports,require){"use strict";
/**
 * The living f of the name. It comes up coiled like a young fern, unfurls tall with its leaves out,
 * then curls back down into the letter, while its own roots spread below. Only shapes and timing are
 * here, on the opening's 393 by 852 page, with nothing about drawing; opening.ts paints them.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.F_ROOTS = exports.FOOT = exports.F_LASTS = void 0;
exports.poseAt = poseAt;
exports.stem = stem;
exports.bar = bar;
exports.leaves = leaves;
exports.root = root;
/** Seconds from the f breaking the ground until it stands as a letter. */
exports.F_LASTS = 4.7;
/** Where the f stands: the middle of its stem, on the word's line. */
exports.FOOT = { x: 262.6, y: 475.4 };
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const POSES = [
    [0.0, 0, 0, 700, 2.2, 0.8, 0.5, 0],
    [0.55, 16, -3, 730, 6.5, 1.3, 2.1, 0],
    [1.25, 62, -9, 640, 13, 2.2, 3.1, 0.12],
    [2.05, 106, 7, 236, 26, 10, 3.4, 0.85],
    [2.65, 122, 10, 82, 48, 24, 3.6, 1],
    [3.05, 119, 6, 92, 44, 21, 3.6, 0.97],
    [3.8, 76, -5, 330, 18, 5, 3.7, 0.36],
    [4.3, 49, -1.5, 190, 13.4, 9.5, 3.8, 0],
    [4.7, 45.6, 0, 113, 13, 13, 3.85, 0],
];
/** The pose at a moment, passing through each one above without a jolt. */
function poseAt(t) {
    const last = POSES.length - 1;
    if (t <= POSES[0][0])
        return POSES[0].slice(1);
    if (t >= POSES[last][0])
        return POSES[last].slice(1);
    let i = 0;
    while (t >= POSES[i + 1][0])
        i++;
    const [a, b, c, d] = [POSES[Math.max(0, i - 1)], POSES[i], POSES[i + 1], POSES[Math.min(last, i + 2)]];
    const h = c[0] - b[0], k = (t - b[0]) / h, k2 = k * k, k3 = k2 * k;
    return b.slice(1).map((from, n) => {
        const to = c[n + 1];
        // The slope through a pose is flat where it turns around, so nothing shoots past it.
        const slope = (p, q, r) => { const s1 = q[0] > p[0] ? (q[n + 1] - p[n + 1]) / (q[0] - p[0]) : 0, s2 = r[0] > q[0] ? (r[n + 1] - q[n + 1]) / (r[0] - q[0]) : 0; return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2); };
        return (2 * k3 - 3 * k2 + 1) * from + (k3 - 2 * k2 + k) * h * slope(a, b, c) + (-2 * k3 + 3 * k2) * to + (k3 - k2) * h * slope(b, c, d);
    });
}
const STEM = 26, CURL = 46;
/** The stem of the f from its foot to its tip, `t` seconds after it breaks the ground. */
function stem(t) {
    const [straight, lean, curl, outer, inner, thick] = poseAt(t);
    const out = [], bend = (lean * Math.PI) / 180, turn = (curl * Math.PI) / 180;
    const long = straight + (turn * (outer + inner)) / 2, settled = smooth((t - 3.6) / 1.0);
    let x = exports.FOOT.x, y = exports.FOOT.y, run = 0;
    // Thick at the foot and fine at the tip while it's a fern; even all along, with a round end, once it's a letter.
    const half = (s) => {
        const left = Math.max(0, long - s), fern = 1.12 - 0.78 * Math.pow(s / Math.max(long, 1), 1.15), letter = 1 - 0.07 * (s / Math.max(long, 1)), w = thick * (fern + (letter - fern) * settled);
        return left < w ? Math.sqrt(Math.max(0, w * w - (w - left) * (w - left))) : w;
    };
    const step = (length, heading) => { out.push([x, y, half(run)]); x += Math.sin(heading) * length; y -= Math.cos(heading) * length; run += length; };
    for (let i = 0; i < STEM; i++)
        step(straight / STEM, bend * Math.sin(((i + 0.5) / STEM) * Math.PI * 1.6));
    const tilt = bend * Math.sin(Math.PI * 1.6);
    for (let i = 0; i < CURL; i++) {
        const k = (i + 0.5) / CURL;
        step(((turn / CURL) * (outer + (inner - outer) * k)), tilt + turn * k);
    }
    out.push([x, y, half(long)]);
    return out;
}
/** The bar of the f: two shoots that leave the stem once it has come back down. */
function bar(t) {
    const k = smooth((t - 3.55) / 0.95), y = 441, out = [];
    if (k <= 0)
        return out;
    const left = 13.9 * k, right = 17 * k, n = 40;
    for (let i = 0; i <= n; i++) {
        const x = -left + ((left + right) * i) / n, near = Math.min(x + left, right - x), w = 3.45 * (0.35 + 0.65 * k);
        out.push([exports.FOOT.x + x, y - Math.sin((1 - k) * 2.6) * Math.abs(x) * 0.35, near < w ? Math.sqrt(Math.max(0, w * w - (w - near) * (w - near))) : w]);
    }
    return out;
}
/** Leaves in pairs up the stem. They open as it unfurls and fold away as it curls back. */
const PAIRS = 8;
function leaves(t, line = stem(t)) {
    const open = poseAt(t)[6], out = [];
    if (open <= 0.01)
        return out;
    const run = [0];
    for (let i = 1; i < line.length; i++)
        run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    for (let i = 0; i < PAIRS * 2; i++) {
        const pair = Math.floor(i / 2), side = i % 2 ? 1 : -1, place = (0.34 + (pair / PAIRS) * 0.66 + (side > 0 ? 0.015 : 0)) * run[run.length - 1];
        const own = smooth(open * 1.9 - (pair / PAIRS) * 0.9);
        let at = 0;
        while (at < line.length - 2 && run[at] < place)
            at++;
        if (own <= 0.01)
            continue;
        const [x, y, half] = line[at], [x2, y2] = line[at + 1], heading = Math.atan2(x2 - x, y - y2);
        const size = (1.12 - 0.098 * pair) * own;
        out.push({ x: x + Math.cos(heading) * side * half * 0.5, y: y + Math.sin(heading) * side * half * 0.5, turn: heading + side * (0.42 + 0.62 * own) + Math.sin(t * 2.1 + i) * 0.05, long: 23 * size, wide: 12.5 * size * (0.55 + 0.45 * own), art: (i * 3 + pair) % 4 });
    }
    return out;
}
/** The roots of the f. Each is a few points to pass through, how thick it starts, and when it sets off. */
const ROOTS = [
    { thick: 3.0, from: 0.1, lasts: 1.9, through: [[262.6, 471], [262.2, 484], [258.4, 499], [260.8, 516], [256.6, 534], [258.6, 552], [254.8, 570], [256.4, 583]] },
    { thick: 2.5, from: 0.25, lasts: 1.7, through: [[261.6, 473], [257.6, 484], [249.4, 494], [244.8, 508], [236.2, 519], [232.8, 533], [225.6, 544]] },
    { thick: 2.6, from: 0.3, lasts: 1.9, through: [[263.6, 473], [268, 485], [276.6, 495], [280.4, 509], [290.8, 520], [295.6, 535], [306.4, 546], [310.8, 558]] },
    { thick: 1.7, from: 1.0, lasts: 1.2, through: [[260.2, 510], [266.8, 522], [269.4, 536], [276.6, 548], [278.2, 562]] },
    { thick: 1.4, from: 1.2, lasts: 1.0, through: [[245.6, 506], [246.6, 519], [242.6, 531], [243.6, 545]] },
    { thick: 1.4, from: 1.3, lasts: 1.0, through: [[281, 510], [283.4, 523], [280.8, 534]] },
];
exports.F_ROOTS = ROOTS.length;
const spline = (p, u) => {
    const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, q = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(n, i + 2)]];
    return [0, 1].map((c) => 0.5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * k + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * k * k + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * k * k * k));
};
/** One root, as far as it has reached. A line sets off thin and fills out behind its tip. */
function root(which, t) {
    const r = ROOTS[which], k = clamp((t - r.from) / r.lasts), reach = 1 - Math.pow(1 - k, 2.2), out = [];
    if (reach <= 0.02)
        return out;
    const n = 26, since = t - r.from;
    for (let i = 0; i <= n; i++) {
        const u = (reach * i) / n, [x, y] = spline(r.through, u), tip = clamp((reach - u) / 0.22), fill = 0.45 + 0.55 * smooth(since * 0.9 - u * 0.9);
        out.push([x, y, Math.max(0.12, r.thick * Math.pow(1 - u * 0.93, 0.85) * Math.pow(tip, 0.6) * fill)]);
    }
    return out;
}
};
M["lights"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WHOLE = exports.F_FROM = exports.LANDS = void 0;
exports.seedAt = seedAt;
exports.lightsAt = lightsAt;
/**
 * The lights of the opening: the seed that drifts down from the moon, the sparks where it lands, the
 * glow at each growing tip, the spores the f lets go as it unfurls, and a few fireflies that stay.
 * Each is a soft round glow on the opening's page: where, how wide, how tall, how bright.
 */
const sprout_1 = require("./sprout");
/** The moment the seed touches the ground. tools/make_opening.py starts the d from the same one. */
exports.LANDS = 1.35;
/** The moment the f breaks the ground. */
exports.F_FROM = 3.15;
/** The name is whole, and the light has run through it. */
exports.WHOLE = exports.F_FROM + sprout_1.F_LASTS;
const GROUND = { x: 64, y: 477 };
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
/** The same scatter every time, so the opening is always the opening. */
const any = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Where each spore was let go, remembered after the first time. */
const SPORES = 34, spores = [];
/** The seed's way down: out from the moon, once around with the turning sky, and into the ground. */
function seedAt(t) {
    const k = clamp(t / exports.LANDS), e = k * k * (3 - 2 * k) * 0.55 + k * k * 0.45, swirl = Math.sin(k * Math.PI);
    return { x: 318 + (GROUND.x - 318) * Math.pow(e, 0.86) - 26 * swirl * Math.sin(k * 5.2), y: 104 + (GROUND.y - 104) * Math.pow(e, 1.25) + 16 * swirl * Math.cos(k * 6.4) };
}
function lightsAt(t, line = (0, sprout_1.stem)(t - exports.F_FROM)) {
    const out = [], glow = (x, y, size, bright, tall = size) => { if (bright > 0.01)
        out.push([x, y, size, tall, bright]); };
    if (t < exports.LANDS + 0.25) {
        const s = seedAt(t), here = smooth(t / 0.35) * (1 - smooth((t - exports.LANDS) / 0.25));
        glow(s.x, s.y, 34, 0.75 * here);
        glow(s.x, s.y, 11, 1.25 * here);
    }
    // What the seed leaves behind it as it falls.
    for (let i = 0; i < 26; i++) {
        const born = 0.1 + (i / 26) * (exports.LANDS - 0.12), age = t - born, life = 0.9 + any(i) * 1.3;
        if (age <= 0 || age >= life)
            continue;
        const s = seedAt(born), k = age / life;
        glow(s.x + (any(i + 40) - 0.5) * 26 * k + Math.sin(age * 2 + i) * 2, s.y + (any(i + 80) - 0.25) * 22 * k, 3.2 + 2.4 * any(i + 9), 0.85 * (1 - k) * (1 - k));
    }
    // The ground takes it in.
    const since = t - exports.LANDS;
    if (since > 0 && since < 2.4) {
        const k = since / 2.4, e = 1 - Math.pow(1 - k, 3);
        glow(GROUND.x, GROUND.y + 5, 30 + 150 * e, 0.5 * Math.pow(1 - k, 1.8), 10 + 34 * e);
        glow(GROUND.x, GROUND.y, 20 + 22 * e, 0.8 * Math.pow(1 - k, 4));
        for (let i = 0; i < 16; i++) {
            const life = 0.9 + 1.3 * any(i + 200), a = since / life;
            if (a >= 1)
                continue;
            const way = -Math.PI * (0.12 + 0.76 * any(i + 230)), far = (22 + 46 * any(i + 260)) * (1 - Math.pow(1 - a, 2.4));
            glow(GROUND.x + Math.cos(way) * far, GROUND.y + Math.sin(way) * far + 16 * a * a, 3 + 2.6 * any(i + 290), 1.0 * Math.pow(1 - a, 1.6));
        }
    }
    // The f: light at its tip, and at the ends of its roots while they reach.
    const f = t - exports.F_FROM;
    if (f > -0.5 && f < sprout_1.F_LASTS + 1.4) {
        const [x, y] = line[line.length - 1], on = smooth((f + 0.5) / 0.5) * (1 - smooth((f - sprout_1.F_LASTS + 0.1) / 1.4));
        glow(x, y, 26, 0.55 * on);
        glow(x, y, 7.5, 0.7 * on);
        glow(sprout_1.FOOT.x, sprout_1.FOOT.y + 2, 46, 0.5 * smooth((f + 0.5) / 0.5) * (1 - smooth(f / 1.6)), 15);
    }
    for (let i = 0; i < sprout_1.F_ROOTS; i++) {
        const line2 = (0, sprout_1.root)(i, f);
        if (!line2.length)
            continue;
        const [x, y] = line2[line2.length - 1];
        glow(x, y, 9, 0.75 * smooth(f * 2) * (1 - smooth((f - (i < 3 ? 1.2 : 1.7)) / 0.9)));
    }
    // Spores, let go along the open fern and carried off by the turning sky.
    for (let i = 0; i < SPORES && t > exports.F_FROM + 1.7 && t < exports.WHOLE + 5; i++) {
        const born = exports.F_FROM + 1.75 + any(i + 400) * 1.7, age = t - born, life = 2.4 + 2.6 * any(i + 430);
        if (age <= 0 || age >= life)
            continue;
        if (!spores[i]) {
            const from = (0, sprout_1.stem)(born - exports.F_FROM);
            spores[i] = from[Math.floor((0.35 + 0.65 * any(i + 460)) * (from.length - 1))];
        }
        const p = spores[i], k = age / life, lift = 20 + 74 * any(i + 490);
        glow(p[0] + (any(i + 520) - 0.68) * 92 * k + Math.sin(age * 1.5 + i) * 5, p[1] - lift * k + Math.cos(age * 1.1 + i * 2) * 4, 3 + 3 * any(i + 550), 0.95 * Math.min(1, age * 3) * Math.pow(1 - k, 1.3) * (0.7 + 0.3 * Math.sin(age * 5 + i)));
    }
    // The fireflies that stay once the name is whole.
    const stay = smooth((t - exports.WHOLE + 1.2) / 2.5);
    for (let i = 0; i < 9; i++) {
        const w = 0.13 + 0.1 * any(i + 600), a = t * w + any(i + 610) * 6.28, x = 40 + 330 * any(i + 620), y = 250 + 200 * any(i + 630), blink = Math.pow(0.5 + 0.5 * Math.sin(t * (0.55 + 0.5 * any(i + 640)) + i * 2.2), 3);
        glow(x + 34 * Math.sin(a) + 12 * Math.sin(a * 2.3), y + 20 * Math.cos(a * 1.4), 3.4 + 2.2 * any(i + 650), 0.8 * stay * blink);
    }
    return out;
}
};
M["opening"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PAGE = void 0;
exports.openingScene = openingScene;
const lights_1 = require("./lights");
const sprout_1 = require("./sprout");
exports.PAGE = { width: 393, height: 852 };
/** Seconds that growth.png can hold. tools/make_opening.py writes it with the same number. */
const SPAN = 8;
/** How often a light runs through the whole plant again, once it has grown. */
const AGAIN = 13;
const ORDER = ['sky', 'stars', 'edge', 'ground', 'moons', 'houses', 'plant', 'growth', 'sprout'];
const FULL_V = `attribute vec2 a; uniform vec4 view; varying vec2 p; void main(){ p = view.xy + a*view.zw; gl_Position = vec4(a.x*2.-1., 1.-a.y*2., 0., 1.); }`;
const SKY_F = `precision highp float; varying vec2 p; uniform float t; uniform sampler2D sky, stars, edge, ground;
const vec2 C = vec2(128., 178.); const float PERIOD = 12.5;
float h(vec2 q){ q = fract(q*vec2(123.34, 345.45)); q += dot(q, q+34.345); return fract(q.x*q.y); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float n2(vec2 q){ return n(q)*.65 + n(q*2.1+7.3)*.35; }
vec2 curl(vec2 q){ float e = .12; return vec2(n(q+vec2(0,e))-n(q-vec2(0,e)), n(q-vec2(e,0))-n(q+vec2(e,0)))/(2.*e); }
vec3 paint(vec2 q){ q.x = abs(q.x); q.x = 393. - abs(393. - q.x); q.y = abs(q.y); q.y = 472. - abs(472. - q.y); return texture2D(sky, q/vec2(393., 480.)).rgb; }
vec3 moved(vec2 q, float tau, float calm){
  vec2 d = q - C; float r = length(d);
  float a = -tau*calm*.068*smoothstep(4., 46., r)*(120./(120.+r)); float s = sin(a), c = cos(a);
  d = mat2(c, s, -s, c)*d*(1. + .0045*tau*calm);
  return paint(C + d - curl(q/92. + vec2(0., t*.013))*2.3*tau*calm); }
void main(){
  if (p.y >= 487.5) { gl_FragColor = vec4(texture2D(ground, p/vec2(393., 852.)).rgb, 1.); return; }
  float calm = 1. - smoothstep(372., 462., p.y);
  float ph = fract(t/PERIOD + .5*n(p/130.)), qh = fract(ph+.5), w = smoothstep(.12, .88, 1.-abs(2.*ph-1.));
  vec3 c = mix(moved(p, (qh-.5)*PERIOD, calm), moved(p, (ph-.5)*PERIOD, calm), w);
  vec2 dr = p - C; float ro = length(dr), an = atan(dr.y, dr.x);
  vec2 sw = vec2(cos(an - t*.05 + ro*.012), sin(an - t*.05 + ro*.012))*ro/78.;
  float l = n2(sw + 3.1) - .5, k = n2(sw*1.25 + vec2(11., t*.03)) - .5;
  c *= 1. + calm*.62*l;
  c *= mix(vec3(1.), k > 0. ? vec3(1.30, .98, .80) : vec3(.80, 1.04, 1.26), min(1., abs(k)*2.1)*calm*.62);
  vec3 st = texture2D(stars, p/vec2(393., 380.)).rgb*step(p.y, 379.); float q = n(p/34.)*9.;
  st *= .56 + .44*sin(vec3(t*.9+q, t*1.25+q*1.7+2., t*.66+q*.8+4.));
  c = mix(c, vec3(.965, .88, .69), max(st.r, max(st.g, st.b)));
  float up = clamp((476.-p.y)/20., 0., 1.), lean = up*up*(1.5*sin(t*.75 + p.x*.021) + .8*sin(t*1.3 + p.x*.06));
  vec4 g = texture2D(edge, vec2((p.x + lean)/393., (p.y-440.)/52.))*step(440.5, p.y);
  gl_FragColor = vec4(g.rgb + c*(1.-g.a), 1.); }`;
const QUAD_V = `attribute vec2 a; attribute vec2 u; uniform vec4 view; varying vec2 w; void main(){ w = u; vec2 q = (a - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
/** The moon, lit from its right edge. m.x: where the light ends, m.y: how strong the halo is, m.z: its size. */
const MOON_F = `precision highp float; varying vec2 w; uniform sampler2D art; uniform vec3 m;
void main(){ vec2 q = w*84.; vec2 o = q - 42.; float r = length(o)/(96.*m.z);
  vec3 g = mix(mix(vec3(.941, .804, .549), vec3(.925, .745, .502), clamp(r/.26, 0., 1.)), vec3(.886, .667, .471), clamp((r - .26)/.42, 0., 1.));
  float ga = r < .26 ? mix(.46, .24, r/.26) : r < .48 ? mix(.24, .09, (r - .26)/.22) : r < .68 ? mix(.09, 0., (r - .48)/.2) : 0.; vec4 c = vec4(g, 1.)*ga*m.y;
  if (abs(o.x) < 41.9 && abs(o.y) < 41.9) { vec2 u = q/84.; vec4 dark = texture2D(art, vec2(u.x*.5, u.y)), lit = texture2D(art, vec2(.5 + u.x*.5, u.y));
    c = dark + c*(1. - dark.a); float edge = m.x*sqrt(max(0., 1. - o.y*o.y/841.)) + .5*sin(o.y*.33); float on = smoothstep(-1.6, .4, o.x - edge); lit *= on; c = lit + c*(1. - lit.a); }
  gl_FragColor = c; }`;
const HOUSE_F = `precision highp float; varying vec2 w; uniform sampler2D art; uniform float k; void main(){ gl_FragColor = texture2D(art, w)*k; }`;
/** growth.png says when each point grows in (red and green) and how far it is from paint (blue). */
const PLANT_F = `precision highp float; varying vec2 w; uniform sampler2D art, growth; uniform float t, again;
vec3 when(vec2 q){ vec3 g = texture2D(growth, (q + .5)/vec2(840., 1704.)).rgb; return vec3((g.r*65280. + g.g*255.)/65535.*${SPAN.toFixed(1)}, g.b*24., 0.); }
void main(){ vec2 p = w*vec2(420., 852.); float up = clamp((430. - p.y)/360., 0., 1.); p.x += up*up*(2.1*sin(t*.55 + p.y*.006) + .9*sin(t*1.1 + p.y*.015)); vec2 u = clamp(p/vec2(420., 852.), 0., 1.);
  vec2 q = u*vec2(840., 1704.) - .5, i = floor(q), f = q - i; vec3 g = mix(mix(when(i), when(i + vec2(1., 0.)), f.x), mix(when(i + vec2(0., 1.)), when(i + vec2(1., 1.)), f.x), f.y);
  float at = g.x, far = g.y, out1 = smoothstep(.2, 1.2, far); vec4 c = texture2D(art, u)*smoothstep(at + .5*out1, at + .16 + 1.3*out1, t);
  float since = t - at, light = since < 0. ? exp(since*12.) : exp(-since*2.4), later = again - at; light = max(light, .5*exp(-later*later*6.));
  vec3 gold = vec3(1., .80, .42);
  c.rgb += c.a*(c.rgb*.22 + gold*.20)*light*(1. - out1) + gold*(exp(-far*far/10.)*.34 + exp(-far/6.)*.12)*light*smoothstep(0., .5, far);
  gl_FragColor = c; }`;
/** Bark, root and leaf. e: how far across the line, for its frayed sides, or 0 for a leaf. shade draws the soft dark under it. */
const PAINT_V = `attribute vec2 a; attribute vec3 u; uniform vec4 view; varying vec3 w; void main(){ w = u; vec2 q = (a - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
const PAINT_F = `precision highp float; varying vec3 w; uniform sampler2D art; uniform float shade, light, pale;
float h(float n){ return fract(sin(n)*43758.5453); } float n(float x){ float i = floor(x), f = fract(x); return mix(h(i), h(i+1.), f*f*(3.-2.*f)); }
void main(){ float e = abs(w.z);
  if (shade > .5) { float k = 1. - e; gl_FragColor = vec4(vec3(.03, .015, .03)*k*k*.55, k*k*.55); return; }
  vec4 c = texture2D(art, w.xy); float side = e + (n(w.x*210. + sign(w.z)*37.) - .5)*.16;
  c.rgb = mix(c.rgb, c.a*(vec3(.36, .37, .345) + c.rgb/max(c.a, .01)*.62), pale*step(w.y, .25)*.9); c *= 1. - smoothstep(.88, 1., side); c.rgb += c.a*(c.rgb*.30 + vec3(.27, .21, .10))*light;
  gl_FragColor = c; }`;
const LIGHT_F = `precision highp float; varying vec3 w; void main(){ float r = dot(w.xy, w.xy); if (r > 1.) discard;
  float edge = 1. - r; vec3 c = vec3(1., .78, .42)*exp(-r*5.)*.55 + vec3(1., .95, .80)*exp(-r*42.); gl_FragColor = vec4(c*edge*w.z, 0.); }`;
/** Where a house is along its drift: x, y, size, how solid. Read from the prototype, 24 steps to a crossing. */
const NEAR = [[438, 356, 0.739, 0], [419.2, 344.6, 0.703, 0.83], [400.4, 333.2, 0.667, 1], [382, 322, 0.63, 1], [363.9, 311.3, 0.595, 1], [346.3, 300.7, 0.559, 1], [330, 290, 0.522, 1], [315.3, 278.7, 0.482, 1], [301.9, 267.1, 0.442, 1], [290, 256, 0.402, 1], [279.9, 245.6, 0.364, 1], [271.3, 235.6, 0.328, 1], [264, 226, 0.293, 1], [258.1, 216.8, 0.262, 1], [253.6, 208.1, 0.234, 1], [250, 200, 0.206, 1], [247.2, 192.7, 0.181, 1], [245.3, 186, 0.157, 1], [244, 180, 0.135, 1], [243.2, 174.7, 0.116, 1], [243, 170.1, 0.098, 1], [243, 166, 0.083, 0.78], [243.2, 162.4, 0.069, 0.52], [243.6, 159.2, 0.056, 0.26], [244, 156, 0.043, 0]];
const FAR = [[436, 258, 0.522, 0], [422.5, 250, 0.485, 0.83], [409, 242, 0.448, 1], [396, 234, 0.413, 1], [383.4, 225.9, 0.382, 1], [371.3, 217.7, 0.354, 1], [360, 210, 0.326, 1], [349.9, 202.9, 0.299, 1], [340.6, 196.2, 0.273, 1], [332, 190, 0.248, 1], [324, 184.2, 0.225, 1], [316.7, 178.9, 0.203, 1], [310, 174, 0.183, 1], [304, 169.6, 0.164, 1], [298.7, 165.6, 0.146, 1], [294, 162, 0.13, 1], [289.8, 158.7, 0.116, 1], [286.2, 155.7, 0.103, 1], [283, 153, 0.091, 1], [280.3, 150.7, 0.08, 1], [278, 148.7, 0.07, 1], [276, 147, 0.061, 0.78], [274.4, 145.5, 0.052, 0.52], [273.2, 144.3, 0.043, 0.26], [272, 143, 0.035, 0]];
const HOUSES = [
    { path: NEAR, seconds: 84, start: 0.75, art: 2, bob: 9, off: 0 }, { path: NEAR, seconds: 84, start: 0.25, art: 0, bob: 9, off: 0 },
    { path: FAR, seconds: 92, start: 0.75, art: 0, bob: 11, off: 4 }, { path: FAR, seconds: 92, start: 0.25, art: 1, bob: 11, off: 4 },
];
/** Where the light ends across the moon as it fills, from right of center to its left edge. */
const FILLS = [18, 15.5, 10.8, 3.6, -5.6, -13.7, -21.4, -26.6, -31];
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const swing = (t, seconds) => 0.5 - 0.5 * Math.cos((t / seconds) * Math.PI);
/** `view` is the part of the page that shows: left, top, width, height. */
function openingScene(gl, pictures, view) {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(String(gl.getShaderInfoLog(s))); return s; };
    const program = (v, f, uses) => {
        const p = gl.createProgram();
        gl.attachShader(p, shader(gl.VERTEX_SHADER, v));
        gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f));
        gl.linkProgram(p);
        gl.useProgram(p);
        gl.uniform4f(gl.getUniformLocation(p, 'view'), view[0], view[1], view[2], view[3]);
        for (const [n, unit] of Object.entries(uses))
            gl.uniform1i(gl.getUniformLocation(p, n), unit);
        return p;
    };
    ORDER.forEach((name, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        const smooth = name === 'growth' ? gl.NEAREST : gl.LINEAR;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name]);
    });
    const sky = program(FULL_V, SKY_F, { sky: 0, stars: 1, edge: 2, ground: 3 }), moon = program(QUAD_V, MOON_F, { art: 4 }), house = program(QUAD_V, HOUSE_F, { art: 5 }), plant = program(QUAD_V, PLANT_F, { art: 6, growth: 7 });
    const paint = program(PAINT_V, PAINT_F, { art: 8 }), light = program(PAINT_V, LIGHT_F, {});
    const at = (p, n) => gl.getUniformLocation(p, n);
    const uSky = at(sky, 't'), uMoon = at(moon, 'm'), uHouse = at(house, 'k'), uT = at(plant, 't'), uAgain = at(plant, 'again'), uShade = at(paint, 'shade'), uLight = at(paint, 'light'), uPale = at(paint, 'pale');
    // The longer name is drawn a touch smaller, from the foot of the d. Everything that grows shares that.
    for (const p of [plant, paint, light]) {
        gl.useProgram(p);
        gl.uniform4f(at(p, 'view'), (view[0] - 27) / 0.95 + 27, (view[1] - 476) / 0.95 + 476, view[2] / 0.95, view[3] / 0.95);
    }
    const full = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, full);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const quad = gl.createBuffer(), q = new Float32Array(16), skyA = gl.getAttribLocation(sky, 'a');
    const spots = new Map([moon, house, plant].map((p) => [p, [gl.getAttribLocation(p, 'a'), gl.getAttribLocation(p, 'u')]]));
    /** Four corners (left to right, top to bottom) and the piece of the picture each one shows. */
    const lay = (p, corners, piece) => {
        const [l, tp, r, b] = piece, uv = [l, tp, r, tp, l, b, r, b];
        for (let i = 0; i < 4; i++) {
            q[i * 4] = corners[i * 2];
            q[i * 4 + 1] = corners[i * 2 + 1];
            q[i * 4 + 2] = uv[i * 2];
            q[i * 4 + 3] = uv[i * 2 + 1];
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW);
        const [a, u] = spots.get(p);
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(u);
        gl.vertexAttribPointer(u, 2, gl.FLOAT, false, 16, 8);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    /** A heap of triangles, five numbers a corner: x, y, and what the shader calls u. */
    const heap = () => {
        const buffer = gl.createBuffer();
        let v = [], count = 0;
        const strip = (line, row, wider = 0, from = 0.02) => {
            let run = 0;
            const side = [];
            line.forEach(([x, y, half], i) => {
                const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l, r = half + wider;
                if (i)
                    run += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
                const u = from + (run * 3.4) / 1024;
                side.push([x + nx * r, y + ny * r, u, (row + 7) / 256, -1, x - nx * r, y - ny * r, u, (row + 57) / 256, 1]);
            });
            for (let i = 1; i < side.length; i++) {
                const [a, b] = [side[i - 1], side[i]], [p, q2, r, s2] = [a.slice(0, 5), a.slice(5), b.slice(0, 5), b.slice(5)];
                v.push(...p, ...q2, ...r, ...q2, ...s2, ...r);
            }
        };
        const four = (c) => v.push(...c[0], ...c[1], ...c[2], ...c[1], ...c[3], ...c[2]);
        const send = () => { count = v.length / 5; gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); v = []; };
        const show = (p) => {
            if (!count)
                return;
            const a = gl.getAttribLocation(p, 'a'), u = gl.getAttribLocation(p, 'u');
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.enableVertexAttribArray(a);
            gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 20, 0);
            gl.enableVertexAttribArray(u);
            gl.vertexAttribPointer(u, 3, gl.FLOAT, false, 20, 8);
            gl.drawArrays(gl.TRIANGLES, 0, count);
        };
        return { strip, four, send, show };
    };
    const under = heap(), body = heap(), glows = heap();
    let settled = false;
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0.106, 0.071, 0.094, 1);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return function draw(t) {
        var _a;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.BLEND);
        gl.useProgram(sky);
        gl.uniform1f(uSky, t);
        gl.bindBuffer(gl.ARRAY_BUFFER, full);
        gl.enableVertexAttribArray(skyA);
        gl.vertexAttribPointer(skyA, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.enable(gl.BLEND);
        const f = clamp((t - 0.5) / 3.7), i = Math.min(7, Math.floor(f * 8)), k = f * 8 - i, e = f * f * (3 - 2 * f), breath = t > 4.4 ? swing(t - 4.4, 7) : 0;
        gl.useProgram(moon);
        gl.uniform3f(uMoon, FILLS[i] + (FILLS[i + 1] - FILLS[i]) * k, 0.12 + 0.73 * e + 0.15 * breath, (0.72 + 0.28 * e) * (1 + 0.07 * breath));
        lay(moon, [233, -5, 425, -5, 233, 187, 425, 187], [-54 / 84, -54 / 84, 138 / 84, 138 / 84]);
        gl.useProgram(house);
        for (const h of HOUSES) {
            const d = ((h.start + t / h.seconds) % 1) * 24, n = Math.min(23, Math.floor(d)), z = d - n, A = h.path[n], B = h.path[n + 1], v = A.map((a, j) => a + (B[j] - a) * z), [x, y, size, solid] = v;
            if (solid < 0.01)
                continue;
            const b = swing(t + h.off, h.bob), turn = ((-4 + 9 * b) * Math.PI) / 180, lift = -5 + 11 * b, trail = ((6 - 13 * swing(t, 5.5)) * Math.PI) / 180, col = h.art / 3;
            gl.uniform1f(uHouse, solid);
            const corners = (extra) => [[0, 0], [150, 0], [0, 150], [150, 150]].flatMap(([cx, cy]) => {
                const rx = cx - 75, ry = cy - 74, ex = 75 + rx * Math.cos(extra) - ry * Math.sin(extra) - ry * extra * 0.5, ey = 74 + rx * Math.sin(extra) + ry * Math.cos(extra), px = ex - 75, py = ey - 60;
                return [x + (px * Math.cos(turn) - py * Math.sin(turn)) * size, y + (-8 + lift + px * Math.sin(turn) + py * Math.cos(turn)) * size];
            });
            lay(house, corners(trail), [col, 0.5, col + 1 / 3, 1]);
            lay(house, corners(0), [col, 0, col + 1 / 3, 0.5]);
        }
        // When the name is whole, light runs up from the roots and through it; then again now and then, more slowly.
        const again = t < lights_1.WHOLE - 0.7 ? -9 : t < lights_1.WHOLE + 3 ? 1 + (t - lights_1.WHOLE + 0.7) * 2.6 : ((t - lights_1.WHOLE - 3) % AGAIN) * 1.5 - 1;
        gl.useProgram(plant);
        gl.uniform1f(uT, t);
        gl.uniform1f(uAgain, again);
        lay(plant, [0, 0, 420, 0, 0, 852, 420, 852], [0, 0, 1, 1]);
        const f2 = t - lights_1.F_FROM, line = (0, sprout_1.stem)(f2);
        if (f2 > 0) {
            // Once the f is a letter it stays as it is, so there is nothing left to work out.
            if (!settled) {
                const roots = Array.from({ length: sprout_1.F_ROOTS }, (_, n) => (0, sprout_1.root)(n, f2)).filter((r) => r.length), cross = (0, sprout_1.bar)(f2);
                for (const l of [...roots, cross, line])
                    under.strip(l, 0, 2.6);
                roots.forEach((r, n) => body.strip(r, 64, 0, 0.15 + n * 0.09));
                body.strip(cross, 0, 0, 0.2);
                for (const p of (0, sprout_1.leaves)(f2, line)) {
                    const sx = Math.sin(p.turn), sy = -Math.cos(p.turn), u0 = (p.art * 96 + 1) / 1024, u1 = (p.art * 96 + 95) / 1024;
                    const corner = (across, up) => [p.x + sx * p.long * up - sy * p.wide * 0.5 * across, p.y + sy * p.long * up + sx * p.wide * 0.5 * across, across < 0 ? u0 : u1, up ? 129 / 256 : 255 / 256, 0];
                    body.four([corner(-1, 1), corner(1, 1), corner(-1, 0), corner(1, 0)]);
                }
                body.strip(line, 0);
                under.send();
                body.send();
                settled = f2 > sprout_1.F_LASTS + 0.6;
            }
            gl.useProgram(paint);
            gl.uniform1f(uLight, 0.8 * clamp(1 - f2 / 1.8) + 0.55 * Math.exp(-((again - 4.1) ** 2) * 3));
            gl.uniform1f(uPale, clamp((f2 - sprout_1.F_LASTS + 1.3) / 1.6));
            gl.uniform1f(uShade, 1);
            under.show(paint);
            gl.uniform1f(uShade, 0);
            body.show(paint);
        }
        for (const [x, y, wide, tall, bright] of (0, lights_1.lightsAt)(t, line))
            glows.four([[x - wide, y - tall, -1, -1, bright], [x + wide, y - tall, 1, -1, bright], [x - wide, y + tall, -1, 1, bright], [x + wide, y + tall, 1, 1, bright]]);
        glows.send();
        gl.useProgram(light);
        glows.show(light);
        (_a = gl.endFrameEXP) === null || _a === void 0 ? void 0 : _a.call(gl);
    };
}
};
return req("opening")})();