var Story=(function(){var M={},E={};function req(n){n=n.split("/").pop();if(!E[n]){E[n]={};M[n](E[n],req)}return E[n]}
M["fern"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hang = exports.compile = exports.BED = void 0;
exports.fernPlant = fernPlant;
exports.fernScene = fernScene;
exports.BED = { width: 1000, height: 1120 };
const SEED = { x: 500, y: 748, w: 84, h: 96 };
const GROUND = 668;
const POLE = { night: [500, 470, 670], dawn: [700, 520, 815] };
const TURN = (2 * Math.PI) / 90;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
function dice(seed) {
    let s = seed;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const BED_V = `attribute vec2 a; uniform vec4 view; varying vec2 p; void main(){ p = view.xy + a*view.zw; gl_Position = vec4(a.x*2.-1., 1.-a.y*2., 0., 1.); }`;
const BED_F = `precision highp float; varying vec2 p; uniform sampler2D art, round; uniform float t, warm, wind; uniform vec3 light, pole; uniform vec2 turn;

float h(vec2 q){ q = fract(q*vec2(123.34, 345.45)); q += dot(q, q+34.345); return fract(q.x*q.y); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 q = p + 9.*vec2(n(p/95. + vec2(t*.13, 0.)) - .5, n(p/95. + vec2(7., t*.12)) - .5);
  float up = clamp((676. - q.y)/58., 0., 1.)*step(596., q.y); q.x -= wind*up*(7.*sin(t*.9 + p.x*.016) + 3.*sin(t*1.7 + p.x*.05));
  vec2 u = clamp(q/vec2(1000., 1120.), .001, .999);
  vec3 c = texture2D(art, vec2(u.x, u.y*.5)).rgb; vec2 cut = texture2D(art, vec2(u.x, .5 + u.y*.5)).rg; float al = smoothstep(.05, .95, cut.r)*step(abs(p.x - 500.), 500.)*step(abs(p.y - 560.), 560.);
  vec2 o = q - pole.xy; o = vec2(o.x*turn.x - o.y*turn.y, o.x*turn.y + o.y*turn.x); c = mix(texture2D(round, .5 + o/(2.*pole.z)).rgb, c, smoothstep(.25, .75, cut.g));
  float l = n(p/230. + vec2(t*.05, -t*.035)) - .5, v = n(p/190. + vec2(11. - t*.04, t*.03)) - .5, sky = 1. - smoothstep(600., 660., p.y);
  c *= 1. + l*mix(.16, .42, sky); c *= mix(vec3(1.), v > 0. ? vec3(1.18, .98, .86) : vec3(.86, 1.03, 1.16), min(1., abs(v)*2.2)*mix(.2, .6, sky));
  float d = length((p - light.xy)*vec2(1., .92)); float g = light.z*exp(-d*d/40000.)*mix(1., .3, sky);
  c *= 1. + g*vec3(.95, .68, .36); c += g*vec3(.12, .07, .022);
  c *= .9; c *= 1. + warm*.14*exp(-pow(length(p - vec2(500., 420.))/330., 2.));
  gl_FragColor = vec4(min(c, vec3(1.))*al, al); }`;
const BIT_V = `attribute vec2 a; attribute vec2 u; attribute vec4 k; uniform vec4 view; varying vec2 w; varying vec4 c; void main(){ w = u; c = k; vec2 q = (a - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
const BIT_F = `precision highp float; varying vec2 w; varying vec4 c; uniform sampler2D art; uniform vec4 tint;
void main(){ float al = smoothstep(.08, .92, texture2D(art, vec2(w.x, .5 + w.y*.5)).r)*c.a*tint.a; gl_FragColor = vec4(min(texture2D(art, vec2(w.x, w.y*.5)).rgb*c.rgb*tint.rgb, vec3(1.))*al, al); }`;
const GLOW_F = `precision highp float; varying vec2 w; varying vec4 c; void main(){ float d = dot(w, w); float g = max(0., exp(-d*3.2) - .04)*c.a; gl_FragColor = vec4(c.rgb*g, g*.35); }`;
const ROOT_V = `attribute vec2 a; attribute vec2 u; attribute vec4 g; attribute vec4 h; uniform vec4 view; uniform float grown; varying vec2 w; varying vec4 c;
void main(){ float f = clamp((grown - h.x)/(h.y - h.x), 0., 1.), now = g.y*(1. - (1. - f)*(1. - f)); float wide = g.z*pow(max(0., 1. - g.x/(g.y + 12.)), .8)*clamp((now - g.x)/120., 0., 1.)*.72*mix(.55, 1., f)*step(4., now);
  w = u; c = vec4(vec3(g.w*(1.12 - .2*(1. - f))), 1.); vec2 q = (a + h.zw*wide - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
class Mesh {
    constructor(verts) {
        this.nv = 0;
        this.ni = 0;
        this.v = new Float32Array(verts * 8);
        this.ix = new Uint16Array(verts * 3);
    }
    clear() { this.nv = this.ni = 0; }
    put(x, y, u, w, r, g, b, a) { const i = this.nv++ * 8, v = this.v; v[i] = x; v[i + 1] = y; v[i + 2] = u; v[i + 3] = w; v[i + 4] = r; v[i + 5] = g; v[i + 6] = b; v[i + 7] = a; }
    join() { const n = this.nv, x = this.ix; x[this.ni++] = n - 4; x[this.ni++] = n - 3; x[this.ni++] = n - 2; x[this.ni++] = n - 3; x[this.ni++] = n - 1; x[this.ni++] = n - 2; }
    room(n) { return this.nv + n < this.v.length / 8 && this.ni + n * 3 < this.ix.length; }
}
function plantRoots(deep = false) {
    const r = dice(deep ? 31 : 12), out = [], floor = deep ? 1430 : 984, left = deep ? 20 : 170, right = 1000 - left;
    const strand = (x, y, angle, long, w, from, to, depth) => {
        const pts = [[x, y]], at = [0], step = 9;
        let a = angle, d = 0, turn = 0;
        while (d < long) {
            turn = turn * 0.82 + (r() - 0.5) * 0.16;
            a = clamp(a + turn + (Math.PI / 2 - a) * 0.012, 0.07 * Math.PI, 0.93 * Math.PI);
            x += Math.cos(a) * step;
            y += Math.sin(a) * step;
            d += step;
            if (y > floor || x < left || x > right)
                break;
            pts.push([x, y]);
            at.push(d);
            if (depth < 2 && d > 34 && r() < (depth ? 0.05 : 0.105)) {
                const s = r() < 0.5 ? -1 : 1, t = from + (to - from) * (d / long);
                strand(x, y, a + s * (0.45 + r() * 0.5), (long - d) * (0.45 + r() * 0.45) + 24, w * (1 - d / long) * 0.62 + 2.4, t, Math.min(1, t + (to - from) * 0.75), depth + 1);
            }
        }
        out.push({ pts, at, long: d, w, from, to, u: r() * 0.55, tone: 0.8 + r() * 0.25 });
    };
    const n = deep ? 11 : 8, far = deep ? 2.35 : 1;
    for (let i = 0; i < n; i++) {
        const f = i / (n - 1), a = Math.PI * (0.94 - 0.88 * f) + (r() - 0.5) * 0.14, mid = 1 - Math.abs(f - 0.5) * 2;
        strand(SEED.x + Math.cos(a) * 26, SEED.y + 30 + Math.sin(a) * 14, a, (170 + mid * 70 + r() * 60) * far, 15 + mid * 5, 0.02 + r() * 0.16 * (1 - mid * 0.6), 0.8 + r() * 0.2, 0);
    }
    return out;
}
const FRONDS = [
    { x: -7, lean: -1.0, arc: -0.92, long: 455, pairs: 17, wide: 0.6, after: 0.34, tone: 0.62, way: -1, seed: 3 },
    { x: 7, lean: 1.06, arc: 0.86, long: 470, pairs: 17, wide: 0.6, after: 0.42, tone: 0.64, way: 1, seed: 4 },
    { x: 5, lean: 0.52, arc: 0.72, long: 540, pairs: 19, wide: 0.74, after: 0.26, tone: 0.8, way: 1, seed: 6 },
    { x: -5, lean: -0.56, arc: -0.66, long: 520, pairs: 19, wide: 0.74, after: 0.17, tone: 0.84, way: -1, seed: 5 },
    { x: 0, lean: -0.1, arc: 0.3, long: 610, pairs: 21, wide: 0.92, after: 0, tone: 1.04, way: 1, seed: 7 },
];
const compile = (gl, v, f) => {
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(String(gl.getShaderInfoLog(s))); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, v));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(String(gl.getProgramInfoLog(p)));
    return p;
};
exports.compile = compile;
const hang = (gl, unit, image) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    const copies = 'texStorage2D' in gl;
    if (copies)
        gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, copies ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
};
exports.hang = hang;
function fernPlant(gl, unit, deep = false) {
    const bitP = (0, exports.compile)(gl, BIT_V, BIT_F), glowP = (0, exports.compile)(gl, BIT_V, GLOW_F), at = (p, n) => gl.getUniformLocation(p, n);
    const viewB = at(bitP, 'view'), viewG = at(glowP, 'view'), tintB = at(bitP, 'tint');
    gl.useProgram(bitP);
    gl.uniform1i(at(bitP, 'art'), unit);
    gl.uniform4f(tintB, 1, 1, 1, 1);
    const spots = [bitP, glowP].map((p) => [gl.getAttribLocation(p, 'a'), gl.getAttribLocation(p, 'u'), gl.getAttribLocation(p, 'k')]);
    const buffers = () => ({ v: gl.createBuffer(), ix: gl.createBuffer() });
    const rootsM = new Mesh(deep ? 1 : 5200), plantM = new Mesh(6000), glowM = new Mesh(900), rootsB = buffers(), plantB = buffers(), glowB = buffers();
    const send = (m, b) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b.v);
        gl.bufferData(gl.ARRAY_BUFFER, m.v.subarray(0, m.nv * 8), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ix);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix.subarray(0, m.ni), gl.DYNAMIC_DRAW);
    };
    const show = (m, b, which) => {
        if (!m.ni)
            return;
        gl.useProgram(which ? glowP : bitP);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.v);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ix);
        const [a, u, k] = spots[which];
        gl.enableVertexAttribArray(a);
        gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 32, 0);
        if (u >= 0) {
            gl.enableVertexAttribArray(u);
            gl.vertexAttribPointer(u, 2, gl.FLOAT, false, 32, 8);
        }
        gl.enableVertexAttribArray(k);
        gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, 16);
        gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_SHORT, 0);
    };
    const roots = plantRoots(deep);
    const rootP = deep ? (0, exports.compile)(gl, ROOT_V, BIT_F) : null, rootGrown = rootP && at(rootP, 'grown'), rootView = rootP && at(rootP, 'view'), rootTint = rootP && at(rootP, 'tint');
    let laidOut = 0;
    if (rootP) {
        const v = [], ix = [];
        for (const s of roots)
            s.pts.forEach(([x, y], i) => {
                var _a;
                const j = Math.max(1, i), [x1, y1] = (_a = s.pts[j]) !== null && _a !== void 0 ? _a : s.pts[0], [x0, y0] = s.pts[j - 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, d = s.at[i], tone = s.tone * (1 - 0.3 * clamp((y - 800) / 620)), n = v.length / 12;
                for (const side of [1, -1])
                    v.push(x, y, s.u + d / 640, side > 0 ? 0.861 : 0.971, d, s.long, s.w, tone, s.from, s.to, nx * side, ny * side);
                if (i)
                    ix.push(n - 2, n - 1, n, n - 1, n + 1, n);
            });
        gl.useProgram(rootP);
        gl.uniform1i(at(rootP, 'art'), unit);
        gl.bindBuffer(gl.ARRAY_BUFFER, rootsB.v);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rootsB.ix);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
        laidOut = ix.length;
    }
    const rootA = rootP ? ['a', 'u', 'g', 'h'].map((n) => gl.getAttribLocation(rootP, n)) : [];
    const showDeep = (grown) => {
        gl.useProgram(rootP);
        gl.uniform1f(rootGrown, grown);
        gl.bindBuffer(gl.ARRAY_BUFFER, rootsB.v);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rootsB.ix);
        [2, 2, 4, 4].forEach((size, i) => { gl.enableVertexAttribArray(rootA[i]); gl.vertexAttribPointer(rootA[i], size, gl.FLOAT, false, 48, [0, 8, 16, 32][i]); });
        gl.drawElements(gl.TRIANGLES, laidOut, gl.UNSIGNED_SHORT, 0);
    };
    let rooted = -1;
    const growRoots = (g) => {
        if (Math.abs(g - rooted) < 1e-4)
            return;
        rooted = g;
        rootsM.clear();
        for (const s of roots) {
            const f = clamp((g - s.from) / (s.to - s.from)), now = s.long * (1 - (1 - f) * (1 - f));
            if (now < 4 || !rootsM.room(s.pts.length * 2))
                continue;
            const lit = 1.12 - 0.2 * (1 - f);
            for (let i = 0; i < s.pts.length; i++) {
                const d = Math.min(s.at[i], now), last = s.at[i] >= now, j = Math.max(1, Math.min(i, s.pts.length - 1)), [x1, y1] = s.pts[j], [x0, y0] = s.pts[j - 1], q = last && i ? clamp((now - s.at[i - 1]) / Math.max(1, s.at[i] - s.at[i - 1])) : 1;
                const x = i ? mix(x0, x1, q) : s.pts[0][0], y = i ? mix(y0, y1, q) : s.pts[0][1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
                const w = s.w * Math.pow(1 - d / (s.long + 12), 0.8) * Math.min(1, (now - d) / 34 + 0.12) * 0.72, deep = 1 - 0.3 * clamp((y - 800) / 220), c = s.tone * lit * deep;
                rootsM.put(x + nx * w, y + ny * w, s.u + d / 640, 0.861, c, c, c, 1);
                rootsM.put(x - nx * w, y - ny * w, s.u + d / 640, 0.971, c, c, c, 1);
                if (i)
                    rootsM.join();
                if (last && i)
                    break;
            }
        }
        send(rootsM, rootsB);
    };
    const SEG = 54, px = new Float32Array(SEG + 1), py = new Float32Array(SEG + 1), pa = new Float32Array(SEG + 1);
    const growFrond = (f, rise, open, t, wind) => {
        if (rise <= 0.002)
            return;
        const long = f.long * mix(0.07, 1, Math.pow(rise, 0.9)) * mix(0.74, 1, open), curlFrom = mix(0.2, 0.76, open), turns = mix(5.1 * Math.PI, 1.25 * Math.PI, ease(0, 1, open)) * mix(0.5, 1, clamp(rise * 1.6));
        let x = SEED.x + f.x, y = SEED.y - 34, a = -Math.PI / 2 + f.lean * mix(0.35, 1, open) * 0.55;
        const ds = long / SEG;
        for (let i = 0; i <= SEG; i++) {
            const s = i / SEG;
            px[i] = x;
            py[i] = y;
            pa[i] = a;
            const c = clamp((s - curlFrom) / (1 - curlFrom)), sway = wind * (0.010 * Math.sin(t * 0.72 + f.seed * 1.7 + s * 2.1) + 0.005 * Math.sin(t * 1.33 + f.seed + s * 4)) * s;
            a += (f.lean * 0.45 * open + f.arc * s * 1.7 * open) / SEG + f.way * turns * 2.1 * Math.pow(c, 1.25) * (1 / (SEG * (1 - curlFrom))) + sway;
            x += Math.cos(a) * ds;
            y += Math.sin(a) * ds;
        }
        const at = (s) => { const q = clamp(s) * SEG, i = Math.min(SEG - 1, Math.floor(q)), k = q - i; return [mix(px[i], px[i + 1], k), mix(py[i], py[i + 1], k), mix(pa[i], pa[i + 1], k)]; };
        const buried = (h) => mix(0.62, 1, clamp((GROUND + 8 - h) / 26)), girth = 15.5 * f.wide * mix(0.62, 1, rise) * mix(1.12, 0.56, open);
        const r = dice(f.seed * 97), leaves = () => {
            for (let i = f.pairs - 1; i >= 0; i--) {
                const k = i / (f.pairs - 1), s = 0.24 + 0.74 * Math.pow(k, 0.92), o = ease(s * 0.72 - 0.16, s * 0.72 + 0.22, open), [bx, by, ba] = at(s);
                const size = f.long * (0.225 * Math.pow(1 - k, 0.62) * (0.42 + 0.58 * Math.min(1, k * 3.4)) + 0.026) * mix(0.17, 1, o) * mix(0.55, 1, rise);
                for (const side of [-1, 1]) {
                    const cell = Math.floor(r() * 8), odd = r(), flutter = wind * o * (0.05 * Math.sin(t * 1.5 + i * 0.7 + side + f.seed) + 0.03 * Math.sin(t * 2.6 + i * 1.9));
                    if (!plantM.room(10))
                        return;
                    let la = ba + side * (mix(0.34, 1.22 - 0.36 * k, o) + (odd - 0.5) * 0.16) + flutter, lx = bx, ly = by;
                    const u0 = (cell % 2) * 0.25, v0 = Math.floor(cell / 2) * 0.17021, wide = size * mix(0.3, 0.15, o) * (0.9 + odd * 0.25), bend = side * -0.16 * o + 0.09 * o * Math.sign(Math.cos(la)), light = f.tone * buried(by) * (0.86 + odd * 0.3) * (side * f.way > 0 ? 1.08 : 0.92);
                    for (let q = 0; q <= 4; q++) {
                        const d = q / 4, nx = -Math.sin(la), ny = Math.cos(la), c = light * (0.84 + 0.26 * d), flip = side > 0 ? 1 : -1;
                        plantM.put(lx + nx * wide * flip, ly + ny * wide * flip, u0 + 0.008 + d * 0.236, v0 + 0.166, c, c, c * 0.98, 1);
                        plantM.put(lx - nx * wide * flip, ly - ny * wide * flip, u0 + 0.008 + d * 0.236, v0 + 0.004, c, c, c * 0.98, 1);
                        if (q)
                            plantM.join();
                        lx += Math.cos(la) * size / 4;
                        ly += Math.sin(la) * size / 4;
                        la += bend;
                    }
                }
            }
        };
        const stem = () => {
            if (!plantM.room(SEG * 2 + 4))
                return;
            for (let i = 0; i <= SEG; i++) {
                const s = i / SEG, w = girth * (Math.pow(1 - s, 0.7) * 0.86 + 0.14) * Math.min(1, (1 - s) * 14 + 0.25), nx = -Math.sin(pa[i]), ny = Math.cos(pa[i]), c = f.tone * buried(py[i]) * 1.06;
                plantM.put(px[i] + nx * w, py[i] + ny * w, f.seed * 0.05 + (s * long) / 1200, 0.826, c, c, c, 1);
                plantM.put(px[i] - nx * w, py[i] - ny * w, f.seed * 0.05 + (s * long) / 1200, 0.705, c, c, c, 1);
                if (i)
                    plantM.join();
            }
        };
        if (open < 0.5) {
            leaves();
            stem();
        }
        else {
            stem();
            leaves();
        }
    };
    const glow = (x, y, r, c, a) => {
        if (a <= 0.002 || !glowM.room(4))
            return;
        glowM.put(x - r, y - r, -1.6, -1.6, c[0], c[1], c[2], a);
        glowM.put(x + r, y - r, 1.6, -1.6, c[0], c[1], c[2], a);
        glowM.put(x - r, y + r, -1.6, 1.6, c[0], c[1], c[2], a);
        glowM.put(x + r, y + r, 1.6, 1.6, c[0], c[1], c[2], a);
        glowM.join();
    };
    const m = dice(29), motes = Array.from({ length: 34 }, () => ({ x: m(), y: m(), v: 0.035 + m() * 0.05, r: 5 + m() * 9, s: m() * 6.28, w: 8 + m() * 26, warm: m() }));
    const sparks = Array.from({ length: 12 }, (_, i) => ({ s: roots[(i * 7) % roots.length], o: m(), v: 0.12 + m() * 0.12 }));
    return {
        look(view, tint = [1, 1, 1], seen = 1) {
            gl.useProgram(bitP);
            gl.uniform4f(viewB, ...view);
            gl.uniform4f(tintB, ...tint, seen);
            gl.useProgram(glowP);
            gl.uniform4f(viewG, ...view);
            if (rootP) {
                gl.useProgram(rootP);
                gl.uniform4f(rootView, ...view);
                gl.uniform4f(rootTint, ...tint, seen);
            }
        },
        roots(root) { if (rootP)
            showDeep(root);
        else {
            growRoots(root);
            show(rootsM, rootsB, 0);
        } },
        leaves(t, rise, open, { breath = 0.5, pulse = 0, wind = 1 } = {}) {
            plantM.clear();
            const k = 1 + 0.018 * breath + pulse * 0.07 - 0.1 * open, w = (SEED.w / 2) * k, h = (SEED.h / 2) * k, c = 1.02 + pulse * 0.16 + 0.05 * breath - 0.16 * open;
            const seedQuad = () => { plantM.put(SEED.x - w, SEED.y - h, 0.5625, 0.0, c, c, c, 1); plantM.put(SEED.x + w, SEED.y - h, 0.9375, 0.0, c, c, c, 1); plantM.put(SEED.x - w, SEED.y + h, 0.5625, 0.5106, c, c, c, 1); plantM.put(SEED.x + w, SEED.y + h, 0.9375, 0.5106, c, c, c, 1); plantM.join(); };
            for (const f of FRONDS)
                growFrond(f, clamp((rise - f.after) / (1 - f.after)), clamp((open - f.after * 0.7) / (1 - f.after * 0.7)), t, wind);
            seedQuad();
            send(plantM, plantB);
            show(plantM, plantB, 0);
        },
        lights(t, root, rise, open, { breath = 0.5, pulse = 0, burst = 0, motes: drift = 1, seed = 1 } = {}) {
            glowM.clear();
            glow(SEED.x, SEED.y, 118 + pulse * 40, [1, 0.8, 0.46], (0.3 + 0.1 * breath + pulse * 0.42) * (1 - 0.6 * open) * seed);
            glow(500, mix(640, 420, open), mix(130, 420, open), [1, 0.86, 0.56], rise * 0.10 + open * 0.05 + burst * 0.24);
            for (const s of sparks) {
                const d = ((s.o + t * s.v) % 1) * s.s.long, reach = root * s.s.long, i = Math.min(s.s.pts.length - 1, Math.floor((d / s.s.long) * s.s.pts.length));
                if (d < reach)
                    glow(s.s.pts[i][0], s.s.pts[i][1], 13, [1, 0.88, 0.6], 0.55 * Math.sin((d / s.s.long) * Math.PI) * root * (1 - open * 0.5));
            }
            const alive = (0.12 * rise + 0.6 * open + burst * 0.7) * drift;
            for (const o of motes) {
                const y = 1 - ((o.y + t * o.v * (1 + burst * 0.5)) % 1), x = 500 + (o.x - 0.5) * 700 + Math.sin(t * 0.5 + o.s) * o.w, fade = Math.sin(y * Math.PI) * (0.55 + 0.45 * Math.sin(t * 1.7 + o.s * 3));
                glow(x, 130 + y * 520, o.r * (1 + burst * 0.5), o.warm > 0.35 ? [1, 0.9, 0.62] : [0.72, 0.9, 0.84], alive * Math.max(0, fade) * 0.9);
            }
            gl.blendFunc(gl.ONE, gl.ONE);
            send(glowM, glowB);
            show(glowM, glowB, 1);
        },
    };
}
function fernScene(gl, pictures, hour = 'night', view = [0, 0, exports.BED.width, exports.BED.height]) {
    const bedP = (0, exports.compile)(gl, BED_V, BED_F);
    (0, exports.hang)(gl, 0, pictures.bed);
    (0, exports.hang)(gl, 1, pictures.bits);
    (0, exports.hang)(gl, 2, pictures.sky);
    const plant = fernPlant(gl, 1);
    plant.look(view);
    const at = (p, n) => gl.getUniformLocation(p, n);
    const B = { view: at(bedP, 'view'), art: at(bedP, 'art'), t: at(bedP, 't'), warm: at(bedP, 'warm'), wind: at(bedP, 'wind'), light: at(bedP, 'light'), turn: at(bedP, 'turn') };
    gl.useProgram(bedP);
    gl.uniform1i(B.art, 0);
    gl.uniform1i(at(bedP, 'round'), 2);
    gl.uniform3f(at(bedP, 'pole'), ...POLE[hour]);
    gl.uniform4f(B.view, view[0], view[1], view[2], view[3]);
    const page = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, page);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const bedA = gl.getAttribLocation(bedP, 'a');
    let bloomed = -100, before = 0;
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return function draw(t, grown, pulse = 0, wind = 1) {
        var _a;
        if (grown > 0.985 && before <= 0.985)
            bloomed = t;
        before = grown;
        const root = ease(0.0, 0.46, grown), rise = ease(0.2, 0.68, grown), open = ease(0.52, 1, grown), burst = Math.exp(-Math.pow(Math.max(0, t - bloomed - 0.5) / 1.5, 2)) * (bloomed > -50 ? ease(0, 0.6, t - bloomed) : 0);
        const breath = 0.5 + 0.5 * Math.sin(t * 1.15);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(bedP);
        gl.bindBuffer(gl.ARRAY_BUFFER, page);
        gl.enableVertexAttribArray(bedA);
        gl.vertexAttribPointer(bedA, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1f(B.t, t);
        gl.uniform2f(B.turn, Math.cos(t * TURN), Math.sin(t * TURN));
        gl.uniform1f(B.wind, wind);
        gl.uniform1f(B.warm, open * (0.8 + 0.3 * breath) + burst * 1.4);
        gl.uniform3f(B.light, SEED.x, SEED.y - rise * 40, 1.0 + 0.28 * breath + pulse * 0.9 + root * 0.35 - open * 0.45);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        plant.roots(root);
        plant.leaves(t, rise, open, { breath, pulse, wind });
        plant.lights(t, root, rise, open, { breath, pulse, burst });
        (_a = gl.endFrameEXP) === null || _a === void 0 ? void 0 : _a.call(gl);
    };
}
};
M["moonlight"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FILLS = exports.MOON_F = void 0;
exports.MOON_F = `precision highp float; varying vec2 w; uniform sampler2D art; uniform vec3 m; uniform float seen;
void main(){ vec2 q = w*84.; vec2 o = q - 42.; float r = length(o)/(96.*m.z);
  vec3 g = mix(mix(vec3(.941, .804, .549), vec3(.925, .745, .502), clamp(r/.26, 0., 1.)), vec3(.886, .667, .471), clamp((r - .26)/.42, 0., 1.));
  float ga = r < .26 ? mix(.46, .24, r/.26) : r < .48 ? mix(.24, .09, (r - .26)/.22) : r < .68 ? mix(.09, 0., (r - .48)/.2) : 0.; vec4 c = vec4(g, 1.)*ga*m.y;
  if (abs(o.x) < 41.9 && abs(o.y) < 41.9) { vec2 u = q/84.; vec4 dark = texture2D(art, vec2(u.x*.5, u.y)), lit = texture2D(art, vec2(.5 + u.x*.5, u.y));
    c = dark + c*(1. - dark.a); float edge = m.x*sqrt(max(0., 1. - o.y*o.y/841.)) + .5*sin(o.y*.33); float on = smoothstep(-1.6, .4, o.x - edge); lit *= on; c = lit + c*(1. - lit.a); }
  gl_FragColor = c*seen; }`;
exports.FILLS = [18, 15.5, 10.8, 3.6, -5.6, -13.7, -21.4, -26.6, -31];
};
M["story"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LANDS = exports.nightAt = exports.STARS = exports.WIDE = void 0;
exports.lookAt = lookAt;
exports.fallAt = fallAt;
exports.storyScene = storyScene;
const fern_1 = require("./fern");
const moonlight_1 = require("./moonlight");
const ORDER = ['base', 'dream', 'dawn', 'maps', 'flow', 'ground', 'edge', 'sleeper', 'moons', 'bits', 'meadow'];
exports.WIDE = 393;
const GROUND = 486;
const FERN = { x: 266, scale: 0.4 };
const BURIED = GROUND + 80 * FERN.scale;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const mix = (a, b, t) => a + (b - a) * t;
const any = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const along = (track, at) => {
    let i = track.length - 1;
    while (i > 0 && at < track[i][0])
        i--;
    const [a, v] = track[i], next = track[i + 1];
    return next && at > a ? mix(v, next[1], smooth((at - a) / (next[0] - a))) : v;
};
exports.STARS = [
    { x: 74, y: 140, side: 'right' }, { x: 240, y: 116, side: 'right' }, { x: 106, y: 352, side: 'right' }, { x: 320, y: 246, side: 'left' }, { x: 343, y: 321, side: 'left' },
];
const LOW_TINY = [[0, 222], [0.72, 36], [1, 36], [1.6, 30], [2.05, 30], [2.55, 42], [3, 42], [3.5, 36], [4, 36], [4.6, 230], [5, 230], [5.6, 24], [6, 24], [6.6, 92], [7, 92]];
const LOW_SHORT = [[0, 290], [0.72, 138], [1, 138], [1.6, 114], [2.05, 114], [2.55, 132], [3, 132], [3.5, 120], [4, 120], [4.6, 388], [5, 388], [5.6, 104], [6, 104], [6.6, 150], [7, 150]];
const LOW_TALL = [[0, 367], [0.72, 238], [1, 238], [1.6, 176], [2.05, 176], [2.55, 236], [3, 236], [3.5, 210], [4, 210], [4.6, 500], [5, 500], [5.6, 210], [6, 210], [6.6, 236], [7, 236]];
const NEAR = [[0, 1], [3, 1], [3.5, 1.05], [4, 1.05], [4.6, 1.04], [5, 1.04], [5.6, 1.02], [6, 1.02], [6.6, 1]];
const MIDDLE = [[0, exports.WIDE / 2], [3, exports.WIDE / 2], [3.5, 190], [4, 190], [4.6, 206], [5, 206], [5.6, 198], [6, 198], [6.6, exports.WIDE / 2]];
const TINY = 564, SHORT = 699, TALL = 852;
function lookAt(at, tall, foot = 0) {
    const near = along(NEAR, at) * clamp(tall / 690, 0.845, 1), short = along(LOW_SHORT, at);
    const stand = tall < SHORT ? mix(along(LOW_TINY, at), short, clamp((tall - TINY) / (SHORT - TINY))) : mix(short, along(LOW_TALL, at), clamp((tall - SHORT) / (TALL - SHORT), 0, 1.3));
    const low = foot ? mix(stand, foot, smooth(at - 7)) : stand;
    return [along(MIDDLE, at) - exports.WIDE / 2 / near, GROUND + (low - tall) / near, exports.WIDE / near, tall / near];
}
const HILLS = [[0.05, 0], [0.5, 1]], TRACE = [[0.24, 0], [0.72, 1]], ARRIVES = [[0.3, 0], [1, 0.44], [1.7, 0.67], [3.02, 0.67], [3.6, 1.05]];
const REACH = [[0.36, 0], [0.95, 0.52], [3.04, 0.52], [3.5, 1]], DIM = [[1.1, 0], [1.5, 1], [2.1, 1], [2.5, 0]];
const HUSH = [[4.02, 0], [4.5, 1], [4.98, 1], [5.5, 0]], WET = [[0.3, 1], [0.86, 1], [1, 0], [1.02, 0], [1.1, 1], [1.5, 1], [1.72, 0], [3.02, 0], [3.08, 1], [3.45, 1], [3.6, 0]];
const SUN_X = [[6.42, 322], [7, 340], [8, 346]], SUN_Y = [[6.42, 478], [7, 330], [8, 304]];
const SEEN = [[2.46, 0], [2.56, 1]], ROOT = [[2.7, 0], [3, 0.03], [3.45, 0.11], [4, 0.17], [4.06, 0.17], [4.95, 0.94], [6, 1]], RISE = [[5.02, 0], [5.8, 0.66], [6, 0.7], [6.45, 1]], OPEN = [[5.3, 0], [5.95, 0.4], [6.6, 1]];
const PASSING = [[4.08, 0], [4.25, 1], [4.75, 1], [4.96, 0], [5.06, 0], [5.24, 1], [5.72, 1], [5.95, 0], [6.02, 0], [6.1, 1], [6.3, 1], [6.42, 0]];
const MOON_X = [[0, 329], [1, 334], [2.9, 334], [3.5, 330], [4.55, 340], [5, 340], [5.6, 340], [6.45, 344]], MOON_Y = [[0, 91], [0.8, 190], [1.6, 186], [3, 182], [4.02, 182], [4.6, 350], [5, 350], [5.6, 190], [6, 190], [6.45, 196]], MORNING = [[6.36, 0], [7, 1.06]], MEADOW = [[6.86, 0], [7.8, 1]];
const nightAt = (at) => (at < 3 ? 0 : at < 4.08 ? Math.min(1, (at - 3) * 12) : at < 4.92 ? mix(1, 7, (at - 4.08) / 0.84) : at < 5.08 ? 7 : at < 5.9 ? mix(7, 18, (at - 5.08) / 0.82) : at < 6.02 ? 18 : at < 6.34 ? mix(18, 30, (at - 6.02) / 0.32) : 30);
exports.nightAt = nightAt;
exports.LANDS = 2.5;
const RIVER = ((p) => {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
        const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
        for (let k = 0; k < 12; k++) {
            const u = k / 12, w = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u * u * u);
            out.push([w(0), w(1)]);
        }
    }
    out.push(p[p.length - 1]);
    return out;
})([[62.5, 418], [63, 384], [70, 345], [66, 300], [58, 258], [84, 208], [136, 176], [194, 172], [242, 198], [272, 246], [286, 304], [280, 362], [266, 410], [266, 452], [266, 492], [266, 518]]);
const RECT_V = `attribute vec2 a; uniform vec4 view, rect, piece; varying vec2 w, p; void main(){ w = piece.xy + a*piece.zw; p = rect.xy + a*rect.zw; vec2 q = (p - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
const NOISE = `float h(vec2 q){ q = fract(q*vec2(123.34, 345.45)); q += dot(q, q+34.345); return fract(q.x*q.y); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }`;
const SKY_F = `precision highp float; varying vec2 w, p; uniform float t, arrive, wet, reach, morning, dim, hush, spin, passing; uniform vec2 words, sun;
uniform sampler2D base, dream, dawn, maps, flow; ${NOISE}
const vec2 C = vec2(128., 178.), POLE = vec2(172., 238.); const float PERIOD = 12.5, RUN = 5.2;
vec2 curl(vec2 q){ float e = .12; return vec2(n(q+vec2(0,e))-n(q-vec2(0,e)), n(q-vec2(e,0))-n(q+vec2(e,0)))/(2.*e); }
vec3 paint(vec2 q){ q.x = abs(q.x); q.x = 393. - abs(393. - q.x); q.y = max(q.y, 1.); q.y = 472. - abs(472. - q.y); return texture2D(base, q/vec2(393., 480.)).rgb; }
vec3 moved(vec2 q, float tau, float calm){ vec2 d = q - C; float r = length(d), a = -tau*calm*.068*smoothstep(4., 46., r)*(120./(120.+r)), s = sin(a), c = cos(a);
  return paint(C + mat2(c, s, -s, c)*d*(1. + .0045*tau*calm) - curl(q/92. + vec2(0., t*.013))*2.3*tau*calm); }
vec2 on(vec2 q){ return (q + vec2(40., 290.))/vec2(473., 780.); }
/** The dream at q, if its stroke is laid by now: what color, and how much of it. A stroke still wet catches the light. */
vec4 laid(vec2 q){ float at = texture2D(maps, on(q)).r, k = smoothstep(at, at + .012, arrive); vec3 c = texture2D(dream, on(q)).rgb; float fresh = wet*(1. - smoothstep(.0, .10, arrive - at));
  return vec4(c*(1. + .22*fresh) + fresh*vec3(.10, .07, .03), k); }
/** Stars on their rounds. While nights pass they draw arcs of light. */
float stars(vec2 q){ vec2 o = q - POLE; float r = length(o), ring = floor(r/10.), cells = max(3., floor(ring*.72)), u = fract(atan(o.y, o.x)/6.2831853 + spin + 1.)*cells, cell = floor(u);
  float a = h(vec2(ring, cell + 3.)), b = h(vec2(cell, ring + 17.)), d = h(vec2(ring*3.1 + 1., cell*1.7)); if (a < .60 || ring < 6.) return 0.;
  float dr = (fract(r/10.) - mix(.25, .75, b))*10., du = (u - cell - mix(.10, .28, d))/cells*6.2831853*r, s = .48 + .62*b*b, far = passing*mix(16., 46., d);
  float head = exp(-(dr*dr + du*du)/(2.*s*s)), tail = du > 0. ? exp(-dr*dr/(2.*s*s*.7))*max(0., 1. - du/max(far, .01))*.62 : 0.;
  return max(head*(.55 + .45*sin(t*(.5 + d) + a*60.)), tail)*(.45 + .55*b); }
void main(){
  float calm = 1. - smoothstep(372., 462., p.y), ph = fract(t/PERIOD + .5*n(p/130.)), qh = fract(ph + .5), k = smoothstep(.12, .88, 1. - abs(2.*ph - 1.));
  vec3 c = arrive < 1.04 ? mix(moved(p, (qh - .5)*PERIOD, calm), moved(p, (ph - .5)*PERIOD, calm), k) : vec3(0.);
  float above = 1. - smoothstep(-26., 46., p.y + 22.*(n(p/19.) - .5)); if (above > 0.) c = mix(c, texture2D(dream, on(p)).rgb*vec3(1.22, .92, .86), above);
  vec2 dr = p - C; float ro = length(dr), an = atan(dr.y, dr.x); vec2 sw = vec2(cos(an - t*.05 + ro*.012), sin(an - t*.05 + ro*.012))*ro/78.;
  float l = n(sw + 3.1) - .5, m = n(sw*1.25 + vec2(11., t*.03)) - .5; float full = 0.;
  if (arrive > 0. && morning < 1.05) {
    vec3 map = texture2D(maps, on(p)).rgb, way = texture2D(flow, on(p)).rgb; vec2 f = way.rg*2. - 1.; float shine = map.b, speed = 1.5 + 3.8*shine;
    float a1 = fract(t/RUN + .6*n(p/70.)), a2 = fract(a1 + .5), b = smoothstep(.1, .9, 1. - abs(2.*a1 - 1.)); vec2 g = texture2D(flow, on(p - f*speed*(a1 - .5)*RUN*.5)).rg*2. - 1., g2 = texture2D(flow, on(p - f*speed*(a2 - .5)*RUN*.5)).rg*2. - 1.;
    vec4 d = mix(laid(p - g2*speed*(a2 - .5)*RUN), laid(p - g*speed*(a1 - .5)*RUN), b);
    float beat = pow(.5 + .5*sin(6.2831853*(way.b*2.6 - t*.21)), 5.), there = 1. - smoothstep(reach - .03, reach + .02, way.b);
    d.rgb *= 1. + .34*l; d.rgb += vec3(1., .80, .48)*shine*(.02 + .30*beat)*there; d.rgb *= 1. - dim*.42*mix(.5, 1., shine); float grey = dot(d.rgb, vec3(.33)); d.rgb = mix(d.rgb, mix(vec3(grey), d.rgb, .55)*vec3(.24, .25, .36), hush);
    full = d.a; c = mix(c*(1. + calm*.62*l*(1. - full)), d.rgb, full);
  } else c *= 1. + calm*.62*l;
  c *= mix(vec3(1.), m > 0. ? vec3(1.30, .98, .80) : vec3(.80, 1.04, 1.26), min(1., abs(m)*2.1)*calm*mix(.62, .24, full));
  float high = smoothstep(words.x, words.y, p.y), st = stars(p)*(1. - smoothstep(330., 452., p.y))*mix(.42, 1., high);
  c = mix(c, vec3(.965, .90, .74), st*(1. - .75*dim*(1. - high))*(1. - .45*hush));
  c *= mix(.50, 1., high);
  if (morning > 0.) {
    float at = texture2D(maps, on(p)).g, k2 = smoothstep(at, at + .014, morning), fresh = 1. - smoothstep(0., .16, morning - at); vec2 o = p - vec2(340., 340.); float r = length(o), a = atan(o.y, o.x);
    vec3 d = texture2D(dawn, on(p + 1.6*vec2(sin(t*.23 + p.y*.021), sin(t*.19 + p.x*.017)))).rgb; d *= 1. + .16*l + .05*sin(a*17. + t*.21)*exp(-r/190.);
    // The sun itself, coming up behind the hills: a loose edge, and light around it.
    vec2 e = p - sun; float far = length(e), edge = 27. + .9*sin(atan(e.y, e.x)*3. + 1.) + .7*sin(atan(e.y, e.x)*7.), risen = smoothstep(.12, .45, morning);
    d += vec3(1., .66, .28)*(.13 + .025*sin(t*.7))*exp(-far*far/7200.)*risen; d = mix(d, vec3(1., .975, .85) + .05*(n(p/5.) - .5), (1. - smoothstep(edge - 2.2, edge + 1.2, far))*risen);
    d = d*(1. + .24*fresh) + fresh*vec3(.10, .06, .02); c = mix(c, mix(min(d, vec3(.17, .13, .30)), d, mix(.30, 1., high)), k2);
  }
  gl_FragColor = vec4(c, 1.); }`;
const SLEEPER_F = `precision highp float; varying vec2 w, p; uniform sampler2D art; uniform float up, trace, breath, morning, dusk;
void main(){ float x = p.x, high = (1. - w.y)*104.; float swell = breath*(2.6*exp(-(x - 246.)*(x - 246.)/3600.) + .5*exp(-(x - 158.)*(x - 158.)/900.)); high -= swell*clamp(high/46., 0., 1.);
  vec2 u = vec2(w.x, clamp((1. - high/104.)*.5, .002, .498)); if (high > 103.5) discard; vec3 c = texture2D(art, u).rgb; vec2 k = texture2D(art, u + vec2(0., .5)).rg; float al = smoothstep(.12, .88, k.r)*smoothstep(0., .3, up);
  float run = mix(500., -90., trace), near = exp(-(x - run)*(x - run)/2600.)*step(.001, trace)*step(trace, .999), lit = smoothstep(run - 70., run + 60., x);
  vec3 night = c*mix(.40, 1., lit)*dusk + k.g*vec3(1., .91, .68)*(.95*near + .10*lit);
  float lum = dot(c, vec3(.33)), warm = exp(-(x - 300.)*(x - 300.)/28900.); vec3 day = c*vec3(1.08, .80, .92) + lum*vec3(.62, .34, .20)*(.30 + .6*warm) + k.g*vec3(1., .76, .42)*(.42 + .70*warm);
  gl_FragColor = vec4(mix(night, day, morning)*al, al); }`;
const GROUND_F = `precision highp float; varying vec2 w, p; uniform sampler2D ground, edge; uniform float t, morning; uniform vec4 light; ${NOISE}
void main(){
  float up = clamp((476. - p.y)/20., 0., 1.), lean = up*up*(1.5*sin(t*.75 + p.x*.021) + .8*sin(t*1.3 + p.x*.06)), d = length((p - light.xy)*vec2(1., .82)), g = light.z*exp(-d*d/(light.w*light.w));
  vec4 e = texture2D(edge, vec2((p.x + lean)/393., (p.y - 440.)/52.))*step(440.5, p.y)*step(p.y, 491.5); e.rgb *= 1. + morning*vec3(1.05, .62, .22) + g*vec3(.55, .40, .20); e *= 1. - smoothstep(484.5 + 3.*n(vec2(p.x/7., 1.)), 491.5, p.y);
  if (p.y < 487.5) { gl_FragColor = e; return; }
  float y = p.y > 851. ? 1702. - p.y : p.y, x = 393. - abs(393. - abs(p.x)); vec3 c = texture2D(ground, vec2(x/393., y/852.)).rgb;
  c *= 1. + .20*(n(p/60. + vec2(t*.04, 0.)) - .5); c *= mix(1., .62, smoothstep(640., 930., p.y)); c *= 1. + morning*vec3(.62, .36, .18)*exp(-(p.y - 487.)/74.);
  c *= 1. + g*vec3(1.5, 1.05, .55); c += g*vec3(.085, .050, .018);
  gl_FragColor = vec4(e.rgb + c*(1. - e.a), 1.); }`;
const VEIL_F = `precision mediump float; varying vec2 w, p; uniform float deep; void main(){ float a = smoothstep(0., 1., w.y)*deep; gl_FragColor = vec4(vec3(.106, .071, .094)*a, a); }`;
const MEADOW_F = `precision highp float; varying vec2 w, p; uniform sampler2D art; uniform float grown, t; ${NOISE}
void main(){ float z = (1. - w.y)*64., from = abs(p.x - 266.)/560. + .30*n(vec2(p.x/22., 3.)), g = clamp((grown*1.75 - from)/.75, 0., 1.); g = 1. - (1. - g)*(1. - g); if (g <= .01) discard;
  z /= g*(1. + .05*sin(grown*9. + p.x)*(1. - g)); if (z > 63.) discard; float lean = z*z/4096.*(2.6*sin(t*.8 + p.x*.02) + 1.1*sin(t*1.4 + p.x*.05)); vec2 u = vec2(w.x + lean/393., (1. - z/64.)*.5);
  float foot = 9.*n(vec2(p.x/3.1, 7.)); float al = smoothstep(.10, .85, texture2D(art, clamp(u + vec2(0., .5), vec2(0., .502), vec2(1., .998))).r)*smoothstep(1. + foot, 9. + foot, (1. - w.y)*64.);
  vec3 c = texture2D(art, clamp(u, vec2(0., .002), vec2(1., .498))).rgb*mix(vec3(.40, .34, .36), vec3(1.10, 1., .88), smoothstep(6., 34., z)); gl_FragColor = vec4(min(c, vec3(1.))*al, al); }`;
const LIGHT_V = `attribute vec2 a; attribute vec4 u; uniform vec4 view; varying vec4 w; void main(){ w = u; vec2 q = (a - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
const LIGHT_F = `precision highp float; varying vec4 w; void main(){ float r = dot(w.xy, w.xy); if (r > 1.) discard; float edge = 1. - r;
  vec3 glow = vec3(1., .78, .42)*exp(-r*5.)*.55 + vec3(1., .95, .80)*exp(-r*42.), dab = vec3(1., .86, .58)*edge*.8; gl_FragColor = vec4(mix(glow*edge, dab, w.w)*w.z, 0.); }`;
function fallAt(k, star) {
    const e = Math.pow(clamp(k), 1.7), x1 = mix(star.x, FERN.x, 0.82), y1 = star.y - 16, a = (1 - e) * (1 - e), b = 2 * e * (1 - e), c = e * e;
    return [a * star.x + b * x1 + c * FERN.x, a * star.y + b * y1 + c * (BURIED - 4)];
}
const beat = (t) => { const f = (t * 65) / 60, k = f - Math.floor(f); return Math.exp(-(((k - 0.1) / 0.06) ** 2)) + 0.55 * Math.exp(-(((k - 0.33) / 0.07) ** 2)); };
function storyScene(gl, pictures, tall) {
    ORDER.forEach((name, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pictures[name]);
        const copies = name === 'bits' && 'texStorage2D' in gl;
        if (copies)
            gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, copies ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    });
    const pass = (f) => {
        const p = (0, fern_1.compile)(gl, RECT_V, f), a = gl.getAttribLocation(p, 'a'), known = new Map();
        const tell = (n, v) => {
            let at = known.get(n);
            if (at === undefined)
                known.set(n, at = gl.getUniformLocation(p, n));
            if (!at)
                return;
            if (typeof v !== 'number') {
                if (v.length === 2)
                    gl.uniform2f(at, v[0], v[1]);
                else if (v.length === 3)
                    gl.uniform3f(at, v[0], v[1], v[2]);
                else
                    gl.uniform4f(at, v[0], v[1], v[2], v[3]);
            }
            else if (n === 'art' || ORDER.includes(n))
                gl.uniform1i(at, v);
            else
                gl.uniform1f(at, v);
        };
        return (view, rect, values, piece = [0, 0, 1, 1]) => {
            gl.useProgram(p);
            tell('view', view);
            tell('rect', rect);
            tell('piece', piece);
            for (const n in values)
                tell(n, values[n]);
            gl.bindBuffer(gl.ARRAY_BUFFER, corners);
            gl.enableVertexAttribArray(a);
            gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };
    };
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const unit = (n) => ORDER.indexOf(n);
    const sky = pass(SKY_F), moon = pass(moonlight_1.MOON_F), sleeper = pass(SLEEPER_F), ground = pass(GROUND_F), meadow = pass(MEADOW_F), veil = pass(VEIL_F), plant = (0, fern_1.fernPlant)(gl, unit('bits'), true);
    const lightP = (0, fern_1.compile)(gl, LIGHT_V, LIGHT_F), lightV = gl.getUniformLocation(lightP, 'view'), lightA = gl.getAttribLocation(lightP, 'a'), lightU = gl.getAttribLocation(lightP, 'u'), lightB = gl.createBuffer(), heap = new Float32Array(6 * 6 * 220);
    let count = 0;
    const light = (x, y, long, wide, bright, turn = 0, stroke = 0) => {
        if (bright < 0.008 || count + 6 > heap.length / 6)
            return;
        const c = Math.cos(turn), s = Math.sin(turn);
        for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]]) {
            const n = count++ * 6;
            heap[n] = x + c * long * i - s * wide * j;
            heap[n + 1] = y + s * long * i + c * wide * j;
            heap[n + 2] = i;
            heap[n + 3] = j;
            heap[n + 4] = bright;
            heap[n + 5] = stroke;
        }
    };
    const lights = (view) => {
        if (!count)
            return;
        gl.useProgram(lightP);
        gl.uniform4f(lightV, view[0], view[1], view[2], view[3]);
        gl.bindBuffer(gl.ARRAY_BUFFER, lightB);
        gl.bufferData(gl.ARRAY_BUFFER, heap.subarray(0, count * 6), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(lightA);
        gl.vertexAttribPointer(lightA, 2, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(lightU);
        gl.vertexAttribPointer(lightU, 4, gl.FLOAT, false, 24, 8);
        gl.drawArrays(gl.TRIANGLES, 0, count);
        count = 0;
    };
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0.106, 0.071, 0.094, 1);
    return function draw(t, at, foot = 0, chosen = 0, ends = [], pad = 66) {
        var _a, _b, _c, _d;
        const said = mix((_a = ends[Math.max(0, Math.ceil(at) - 2)]) !== null && _a !== void 0 ? _a : tall * 0.33, (_b = ends[Math.max(0, Math.ceil(at) - 1)]) !== null && _b !== void 0 ? _b : tall * 0.33, smooth((at - Math.ceil(at) + 1) / 0.3));
        const look = lookAt(at, tall, foot), view = [look[0] + 1.1 * Math.sin(t * 0.21), look[1] + 1.4 * Math.sin(t * 0.17 + 1), look[2], look[3]], [vx, vy, vw, vh] = view, bottom = vy + vh;
        const night = (0, exports.nightAt)(at), passing = along(PASSING, at), morning = along(MORNING, at), day = smooth((at - 6.42) / 0.5), hills = along(HILLS, at), breath = 0.5 - 0.5 * Math.cos((t / 5.4) * 2 * Math.PI), pulse = beat(t) * along([[2.5, 0], [2.7, 1], [4.3, 1], [5, 0.35], [6.4, 0.2]], at);
        const root = along(ROOT, at), rise = along(RISE, at), open = along(OPEN, at), dream = along(REACH, at) * (1 - day), dim = along(DIM, at), hush = along(HUSH, at);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.disable(gl.BLEND);
        if (vy < 492)
            sky(view, [vx, vy, vw, Math.min(vh, 492 - vy)], { base: unit('base'), dream: unit('dream'), dawn: unit('dawn'), maps: unit('maps'), flow: unit('flow'), t, arrive: along(ARRIVES, at), wet: along(WET, at), hush, sun: [along(SUN_X, at), along(SUN_Y, at)], reach: along(REACH, at), morning, dim, passing, spin: t * 0.0011 + night * 0.052, words: [vy + (said * 0.62 * vh) / tall, vy + ((said + 58) * vh) / tall] });
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const waned = along([[0, 1], [0.15, 1], [2.3, 0.04]], at), fill = Math.max(waned, 0.04 + 0.96 * Math.pow(night / 30, 0.9)) * 7.999, i = Math.floor(fill), mx = along(MOON_X, at), my = along(MOON_Y, at), size = 0.80;
        if (day < 1 && my + 90 > vy)
            moon(view, [mx - 96 * size, my - 96 * size, 192 * size, 192 * size], { art: unit('moons'), m: [mix(moonlight_1.FILLS[i], moonlight_1.FILLS[i + 1], fill - i), 0.30 + 0.62 * (fill / 8) + 0.10 * breath, 0.8 + 0.2 * (fill / 8)], seen: 1 - 0.86 * day }, [-54 / 84, -54 / 84, 192 / 84, 192 / 84]);
        if (hills > 0)
            sleeper(view, [-60, GROUND - 104 + (1 - hills) * 92, 540, 104], { art: unit('sleeper'), up: hills, trace: along(TRACE, at), breath, morning: day, dusk: 1 - 0.18 * dim - 0.42 * hush });
        const glow = along([[2.42, 0], [2.52, 1.5], [2.8, 0.8], [4, 0.75], [4.9, 1.05], [6, 0.8], [7, 0.45]], at) * (1 + 0.10 * breath + 0.35 * pulse);
        if (bottom > 440)
            ground(view, [vx, 440, vw, bottom - 440], { ground: unit('ground'), edge: unit('edge'), t, morning: day, light: [FERN.x, BURIED + 60 * root, glow, 62 + 120 * smooth((at - 4.1) / 0.8) - 40 * smooth((at - 5.1) / 0.6)] });
        const seen = along(SEEN, at), k = 1 / FERN.scale, page = [500 + (vx - FERN.x) * k, 668 + (vy - GROUND) * k, vw * k, vh * k];
        if (seen > 0) {
            const warm = 1 - 0.16 * smooth((at - 5) / 0.6);
            plant.look(page, [0.98 * warm, 0.88 * warm, 0.76 * warm], seen);
            plant.roots(root);
            plant.look(page, [mix(1, 1.12, day), mix(1, 1.0, day), mix(1, 0.86, day)], seen);
            plant.leaves(t, rise, open, { breath, pulse, wind: 1 });
            plant.lights(t, root, rise, open, { breath: seen * (0.5 + breath * 0.5), pulse, motes: 0, seed: seen });
        }
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const grown = along(MEADOW, at);
        if (grown > 0)
            meadow(view, [0, GROUND - 52, 393, 64], { art: unit('meadow'), grown, t });
        const up = smooth((at - 6.95) / 0.5), one = vh / tall, from = mix(bottom - vh * mix(0.05, 0.2, clamp((tall - 600) / 230)), bottom - ((foot || 298) - pad + 32) * one, up), to = mix(bottom, from + 38 * one, up);
        veil(view, [vx, from, vw, to - from], { deep: mix(0.82, 0.965, smooth(at - 7)) });
        if (to < bottom)
            veil(view, [vx, to, vw, bottom - to], { deep: 0.965 }, [0, 1, 1, 0]);
        if (dream > 0.02)
            for (let n = 0; n < 46; n++) {
                const v = 0.030 + 0.022 * any(n + 3), u = (any(n) + t * v) % 1;
                if (u > dream)
                    continue;
                const q = u * (RIVER.length - 2), j = Math.floor(q), a = RIVER[j], b = RIVER[j + 1], x = mix(a[0], b[0], q - j), y = mix(a[1], b[1], q - j), turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
                const wide = (u < 0.24 ? 3 + 44 * u : u < 0.55 ? 13.5 : 13.5 - 24 * (u - 0.55)) * (any(n + 50) * 2 - 1), end = smooth(u / 0.05) * smooth((dream - u) / 0.05) * smooth((1 - u) / 0.04), long = 5 + 9 * any(n + 90);
                light(x - Math.sin(turn) * wide, y + Math.cos(turn) * wide, long, 1.3 + 1.1 * any(n + 120), 0.62 * end * (1 - 0.6 * dim) * (1 - 0.72 * hush) * (1 - smooth((at - 6.37) / 0.13)), turn, 1);
            }
        const fed = smooth((dream - 0.93) / 0.07) * (1 - 0.7 * hush);
        if (fed > 0.02)
            for (let n = 0; n < 15; n++) {
                const u = (any(n + 600) + t * (0.34 + 0.10 * any(n + 620))) % 1, y = mix(428, BURIED - 14, u);
                light(FERN.x + 2.2 * Math.sin(y * 0.08 + n) * (1 - u), y, 9 + 4 * any(n + 640), 1.5, 0.52 * fed * Math.sin(u * Math.PI) ** 0.7, Math.PI / 2, 1);
            }
        const star = (_c = exports.STARS[chosen]) !== null && _c !== void 0 ? _c : exports.STARS[0], falling = clamp((at - 2.1) / (exports.LANDS - 2.1));
        exports.STARS.forEach((s, n) => {
            const on = smooth((at - 1.14 - n * 0.09) / 0.16) * (s === star ? (falling > 0 ? 0 : 1) : 1 - smooth((at - 2.02) / 0.14));
            if (on <= 0)
                return;
            const swell = 1 + 0.10 * Math.sin(t * 1.1 + n * 1.7) + (s === star ? 0.35 * smooth((at - 2) / 0.1) : 0);
            light(s.x, s.y, 23 * swell, 23 * swell, 0.95 * on);
            light(s.x, s.y, 8.5 * swell, 8.5 * swell, 1.1 * on);
        });
        if (falling > 0 && falling < 1) {
            for (let n = 0; n < 20; n++) {
                const back = falling - n * 0.022;
                if (back <= 0)
                    break;
                const [x, y] = fallAt(back, star), fade = 1 - n / 20;
                light(x + (any(n + 7) - 0.5) * n * 0.6, y, 3 + 9 * fade, 3 + 9 * fade, 0.85 * fade * fade);
            }
            const [x, y] = fallAt(falling, star);
            light(x, y, 44, 44, 0.95);
            light(x, y, 15, 15, 1.5);
        }
        const since = (at - exports.LANDS) / 0.42;
        if (since > 0 && since < 1) {
            const e = 1 - (1 - since) ** 3;
            light(FERN.x, GROUND + 3, 26 + 150 * e, 8 + 30 * e, 0.62 * (1 - since) ** 1.8);
            light(FERN.x, BURIED, 24 + 34 * e, 24 + 34 * e, 1.0 * (1 - since) ** 3);
            for (let n = 0; n < 14; n++) {
                const life = 0.45 + 0.55 * any(n + 200), a = since / life;
                if (a >= 1)
                    continue;
                const way = -Math.PI * (0.14 + 0.72 * any(n + 230)), far = (16 + 40 * any(n + 260)) * (1 - (1 - a) ** 2.4);
                light(FERN.x + Math.cos(way) * far, GROUND - 2 + Math.sin(way) * far + 14 * a * a, 3.4, 3.4, 0.95 * (1 - a) ** 1.6);
            }
        }
        const let_go = smooth((at - 6.3) / 0.4);
        if (let_go > 0)
            for (let n = 0; n < 22; n++) {
                const life = 5 + 4 * any(n + 430), a = ((t + life * any(n + 400)) % life) / life, x = FERN.x + (any(n + 460) - 0.5) * 230, y = 420 - 120 * any(n + 480) * (1 - Math.abs(x - FERN.x) / 150) - (30 + 60 * any(n + 490)) * a;
                light(x, y, 3.2 + 2.4 * any(n + 550), 3.2 + 2.4 * any(n + 550), 0.5 * let_go * Math.sin(a * Math.PI) ** 1.5);
            }
        gl.blendFunc(gl.ONE, gl.ONE);
        lights(view);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        (_d = gl.endFrameEXP) === null || _d === void 0 ? void 0 : _d.call(gl);
    };
}
};
M["tale"]=function(exports,require){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tale = exports.stands = exports.LAST = exports.namedAt = exports.PARTS = exports.BROUGHT = void 0;
exports.BROUGHT = ['A worry', 'Grief', 'A relationship', 'A stuck idea', 'Self-doubt'];
exports.PARTS = [
    { say: 'You’ll spend about\nsix years of your life\ndreaming.', then: ['About two hours of it will be tonight.'], build: 4.8, after: [2.7] },
    { say: 'What if you gave\nyour dreams something\nto work on?', build: 3.4, beside: exports.BROUGHT },
    { say: 'You plant it\nas you fall asleep.', then: ['A few quiet words.', 'A few minutes a night.'], build: 3.2, after: [1.5, 2.6] },
    { say: 'Then your dreams\nget to work.', then: ['In one study, ten nights of a practice', 'like this left people less troubled.'], build: 3.4, after: [1.5, 2.1] },
    { say: 'The first nights\ncan be quiet.', then: ['You may not remember a thing.', 'Roots come before leaves.'], build: 4.8, after: [1.5, 2.9] },
    { say: 'Then small things\ncan shift.', then: ['A lighter morning.', 'A softer reaction.', 'A thought you hadn’t had before.'], build: 5.2, after: [1.6, 2.8, 4.0] },
    { say: 'Give it thirty nights,\nand you could wake up\nto something new.', then: ['Something you feel in your days,', 'not only in your dreams.'], build: 6.0, after: [3.7, 4.4] },
    { say: 'Your 30-night adventure\nstarts tonight.', build: 3.2 },
];
const namedAt = (star) => (0.5 + star * 0.085) * exports.PARTS[1].build;
exports.namedAt = namedAt;
exports.LAST = exports.PARTS.length - 1;
const words = (p) => { var _a, _b; return [p.say, ...((_a = p.then) !== null && _a !== void 0 ? _a : []), ...((_b = p.beside) !== null && _b !== void 0 ? _b : [])].join(' ').split(/\s+/).length; };
const stands = (p) => { var _a; return Math.max(p.build + 0.9, 1.3 + words(p) / 3.6, ...((_a = p.after) !== null && _a !== void 0 ? _a : []).map((a, i) => a + 1.3 + (p.then[i].split(/\s+/).length) / 3.6)); };
exports.stands = stands;
const HURRY = 0.55, SKIP = 2.6;
class Tale {
    constructor(waits = false, still = false) {
        this.waits = waits;
        this.still = still;
        this.part = 0;
        this.at = 0;
        this.held = false;
        this.since = 0;
        this.rate = 0;
        if (still)
            this.at = 1;
    }
    tick(seconds) {
        if (this.still) {
            this.at = this.part + 1;
            return;
        }
        if (this.held)
            return;
        this.since += seconds;
        if (!this.waits && this.part < exports.LAST && this.since >= (0, exports.stands)(exports.PARTS[this.part])) {
            this.part++;
            this.since = 0;
            this.rate = 0;
        }
        const want = this.part + Math.min(1, this.since / exports.PARTS[this.part].build), gap = want - this.at, most = (this.rate || 1 / HURRY) * seconds;
        if (Math.abs(gap) <= most) {
            this.at = want;
            this.rate = 0;
        }
        else
            this.at += Math.sign(gap) * most;
    }
    turn(part, seconds) { this.held = false; this.rate = Math.max(1, Math.abs(part - this.at)) / seconds; this.part = part; this.since = 0; if (this.still)
        this.at = part + 1; }
    next() { if (this.part < exports.LAST)
        this.turn(this.part + 1, HURRY); }
    back() { if (!this.part)
        return false; this.turn(this.part - 1, HURRY); return true; }
    skip() { if (this.part < exports.LAST)
        this.turn(exports.LAST, SKIP); }
    get hurries() { return this.rate > 0; }
    get done() { return this.part === exports.LAST && this.at >= exports.LAST + 1; }
    get gone() { return this.part + (this.waits || this.still || this.part === exports.LAST ? 1 : Math.min(1, this.since / (0, exports.stands)(exports.PARTS[this.part]))); }
}
exports.Tale = Tale;
};
return Object.assign({},req("story"),M.tale?req("tale"):{})})();