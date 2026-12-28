"use strict";
var Fern = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/ui/alive/fern.ts
  var fern_exports = {};
  __export(fern_exports, {
    BED: () => BED,
    fernScene: () => fernScene
  });
  var BED = { width: 1e3, height: 1120 };
  var SEED = { x: 500, y: 748, w: 84, h: 96 };
  var GROUND = 668;
  var clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  var ease = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  var mix = (a, b, t) => a + (b - a) * t;
  function dice(seed) {
    let s = seed;
    return () => {
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var BED_V = `attribute vec2 a; uniform vec4 view; varying vec2 p; void main(){ p = view.xy + a*view.zw; gl_Position = vec4(a.x*2.-1., 1.-a.y*2., 0., 1.); }`;
  var BED_F = `precision highp float; varying vec2 p; uniform sampler2D art; uniform float t, warm, wind; uniform vec3 light; 
float h(vec2 q){ q = fract(q*vec2(123.34, 345.45)); q += dot(q, q+34.345); return fract(q.x*q.y); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 q = p + 9.*vec2(n(p/95. + vec2(t*.13, 0.)) - .5, n(p/95. + vec2(7., t*.12)) - .5);
  float up = clamp((676. - q.y)/58., 0., 1.)*step(596., q.y); q.x -= wind*up*(7.*sin(t*.9 + p.x*.016) + 3.*sin(t*1.7 + p.x*.05));
  vec2 u = clamp(q/vec2(1000., 1120.), .001, .999);
  vec3 c = texture2D(art, vec2(u.x, u.y*.5)).rgb; float al = smoothstep(.05, .95, texture2D(art, vec2(u.x, .5 + u.y*.5)).r)*step(abs(p.x - 500.), 500.)*step(abs(p.y - 560.), 560.);
  float l = n(p/230. + vec2(t*.05, -t*.035)) - .5, v = n(p/190. + vec2(11. - t*.04, t*.03)) - .5, sky = 1. - smoothstep(600., 660., p.y);
  c *= 1. + l*mix(.16, .42, sky); c *= mix(vec3(1.), v > 0. ? vec3(1.18, .98, .86) : vec3(.86, 1.03, 1.16), min(1., abs(v)*2.2)*mix(.2, .6, sky));
  float d = length((p - light.xy)*vec2(1., .92)); float g = light.z*exp(-d*d/40000.)*mix(1., .3, sky);
  c *= 1. + g*vec3(.95, .68, .36); c += g*vec3(.12, .07, .022);
  c *= .9; c *= 1. + warm*.14*exp(-pow(length(p - vec2(500., 420.))/330., 2.));
  gl_FragColor = vec4(min(c, vec3(1.))*al, al); }`;
  var BIT_V = `attribute vec2 a; attribute vec2 u; attribute vec4 k; uniform vec4 view; varying vec2 w; varying vec4 c; void main(){ w = u; c = k; vec2 q = (a - view.xy)/view.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
  var BIT_F = `precision highp float; varying vec2 w; varying vec4 c; uniform sampler2D art;
void main(){ float al = smoothstep(.08, .92, texture2D(art, vec2(w.x, .5 + w.y*.5)).r)*c.a; gl_FragColor = vec4(min(texture2D(art, vec2(w.x, w.y*.5)).rgb*c.rgb, vec3(1.))*al, al); }`;
  var GLOW_F = `precision highp float; varying vec2 w; varying vec4 c; void main(){ float d = dot(w, w); float g = max(0., exp(-d*3.2) - .04)*c.a; gl_FragColor = vec4(c.rgb*g, g*.35); }`;
  var Mesh = class {
    v;
    ix;
    nv = 0;
    ni = 0;
    constructor(verts) {
      this.v = new Float32Array(verts * 8);
      this.ix = new Uint16Array(verts * 3);
    }
    clear() {
      this.nv = this.ni = 0;
    }
    put(x, y, u, w, r, g, b, a) {
      const i = this.nv++ * 8, v = this.v;
      v[i] = x;
      v[i + 1] = y;
      v[i + 2] = u;
      v[i + 3] = w;
      v[i + 4] = r;
      v[i + 5] = g;
      v[i + 6] = b;
      v[i + 7] = a;
    }
    /** Joins the last two points put down to the two before them. */
    join() {
      const n = this.nv, x = this.ix;
      x[this.ni++] = n - 4;
      x[this.ni++] = n - 3;
      x[this.ni++] = n - 2;
      x[this.ni++] = n - 3;
      x[this.ni++] = n - 1;
      x[this.ni++] = n - 2;
    }
    room(n) {
      return this.nv + n < this.v.length / 8 && this.ni + n * 3 < this.ix.length;
    }
  };
  function plantRoots() {
    const r = dice(12), out = [];
    const strand = (x, y, angle, long, w, from, to, depth) => {
      const pts = [[x, y]], at = [0], step = 9;
      let a = angle, d = 0, turn = 0;
      while (d < long) {
        turn = turn * 0.82 + (r() - 0.5) * 0.16;
        a = clamp(a + turn + (Math.PI / 2 - a) * 0.012, 0.07 * Math.PI, 0.93 * Math.PI);
        x += Math.cos(a) * step;
        y += Math.sin(a) * step;
        d += step;
        if (y > 984 || x < 170 || x > 830) break;
        pts.push([x, y]);
        at.push(d);
        if (depth < 2 && d > 34 && r() < (depth ? 0.05 : 0.105)) {
          const s = r() < 0.5 ? -1 : 1, t = from + (to - from) * (d / long);
          strand(x, y, a + s * (0.45 + r() * 0.5), (long - d) * (0.45 + r() * 0.45) + 24, w * (1 - d / long) * 0.62 + 2.4, t, Math.min(1, t + (to - from) * 0.75), depth + 1);
        }
      }
      out.push({ pts, at, long: d, w, from, to, u: r() * 0.55, tone: 0.8 + r() * 0.25 });
    };
    const n = 8;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), a = Math.PI * (0.94 - 0.88 * f) + (r() - 0.5) * 0.14, mid = 1 - Math.abs(f - 0.5) * 2;
      strand(SEED.x + Math.cos(a) * 26, SEED.y + 30 + Math.sin(a) * 14, a, 170 + mid * 70 + r() * 60, 15 + mid * 5, 0.02 + r() * 0.16 * (1 - mid * 0.6), 0.8 + r() * 0.2, 0);
    }
    return out;
  }
  var FRONDS = [
    { x: -7, lean: -1, arc: -0.92, long: 455, pairs: 17, wide: 0.6, after: 0.34, tone: 0.62, way: -1, seed: 3 },
    { x: 7, lean: 1.06, arc: 0.86, long: 470, pairs: 17, wide: 0.6, after: 0.42, tone: 0.64, way: 1, seed: 4 },
    { x: 5, lean: 0.52, arc: 0.72, long: 540, pairs: 19, wide: 0.74, after: 0.26, tone: 0.8, way: 1, seed: 6 },
    { x: -5, lean: -0.56, arc: -0.66, long: 520, pairs: 19, wide: 0.74, after: 0.17, tone: 0.84, way: -1, seed: 5 },
    { x: 0, lean: -0.1, arc: 0.3, long: 610, pairs: 21, wide: 0.92, after: 0, tone: 1.04, way: 1, seed: 7 }
  ];
  function fernScene(gl, pictures, view = [0, 0, BED.width, BED.height]) {
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(String(gl.getShaderInfoLog(s)));
      return s;
    };
    const program = (v, f) => {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, v));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(String(gl.getProgramInfoLog(p)));
      return p;
    };
    const picture = (unit, image) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      const copies = "texStorage2D" in gl;
      if (copies) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, copies ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    };
    const bedP = program(BED_V, BED_F), bitP = program(BIT_V, BIT_F), glowP = program(BIT_V, GLOW_F);
    picture(0, pictures.bed);
    picture(1, pictures.bits);
    const at = (p, n) => gl.getUniformLocation(p, n);
    const B = { view: at(bedP, "view"), art: at(bedP, "art"), t: at(bedP, "t"), warm: at(bedP, "warm"), wind: at(bedP, "wind"), light: at(bedP, "light") };
    gl.useProgram(bedP);
    gl.uniform1i(B.art, 0);
    gl.uniform4f(B.view, view[0], view[1], view[2], view[3]);
    gl.useProgram(bitP);
    gl.uniform1i(at(bitP, "art"), 1);
    gl.uniform4f(at(bitP, "view"), view[0], view[1], view[2], view[3]);
    gl.useProgram(glowP);
    gl.uniform4f(at(glowP, "view"), view[0], view[1], view[2], view[3]);
    const page = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, page);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const spots = [bitP, glowP].map((p) => [gl.getAttribLocation(p, "a"), gl.getAttribLocation(p, "u"), gl.getAttribLocation(p, "k")]), bedA = gl.getAttribLocation(bedP, "a");
    const buffers = () => ({ v: gl.createBuffer(), ix: gl.createBuffer() });
    const rootsM = new Mesh(5200), plantM = new Mesh(6e3), glowM = new Mesh(900), rootsB = buffers(), plantB = buffers(), glowB = buffers();
    const send = (m2, b) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b.v);
      gl.bufferData(gl.ARRAY_BUFFER, m2.v.subarray(0, m2.nv * 8), gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ix);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m2.ix.subarray(0, m2.ni), gl.DYNAMIC_DRAW);
    };
    const show = (m2, b, which) => {
      if (!m2.ni) return;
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
      gl.drawElements(gl.TRIANGLES, m2.ni, gl.UNSIGNED_SHORT, 0);
    };
    const roots = plantRoots();
    let rooted = -1;
    const growRoots = (g) => {
      if (Math.abs(g - rooted) < 1e-4) return;
      rooted = g;
      rootsM.clear();
      for (const s of roots) {
        const f = clamp((g - s.from) / (s.to - s.from)), now = s.long * (1 - (1 - f) * (1 - f));
        if (now < 4 || !rootsM.room(s.pts.length * 2)) continue;
        const lit = 1.12 - 0.2 * (1 - f);
        for (let i = 0; i < s.pts.length; i++) {
          const d = Math.min(s.at[i], now), last = s.at[i] >= now, j = Math.max(1, Math.min(i, s.pts.length - 1)), [x1, y1] = s.pts[j], [x0, y0] = s.pts[j - 1], q = last && i ? clamp((now - s.at[i - 1]) / Math.max(1, s.at[i] - s.at[i - 1])) : 1;
          const x = i ? mix(x0, x1, q) : s.pts[0][0], y = i ? mix(y0, y1, q) : s.pts[0][1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
          const w = s.w * Math.pow(1 - d / (s.long + 12), 0.8) * Math.min(1, (now - d) / 34 + 0.12) * 0.72, deep = 1 - 0.3 * clamp((y - 800) / 220), c = s.tone * lit * deep;
          rootsM.put(x + nx * w, y + ny * w, s.u + d / 640, 0.861, c, c, c, 1);
          rootsM.put(x - nx * w, y - ny * w, s.u + d / 640, 0.971, c, c, c, 1);
          if (i) rootsM.join();
          if (last && i) break;
        }
      }
      send(rootsM, rootsB);
    };
    const SEG = 54, px = new Float32Array(SEG + 1), py = new Float32Array(SEG + 1), pa = new Float32Array(SEG + 1);
    const growFrond = (f, rise, open, t, wind) => {
      if (rise <= 2e-3) return;
      const long = f.long * mix(0.07, 1, Math.pow(rise, 0.9)) * mix(0.74, 1, open), curlFrom = mix(0.2, 0.76, open), turns = mix(5.1 * Math.PI, 1.25 * Math.PI, ease(0, 1, open)) * mix(0.5, 1, clamp(rise * 1.6));
      let x = SEED.x + f.x, y = SEED.y - 34, a = -Math.PI / 2 + f.lean * mix(0.35, 1, open) * 0.55;
      const ds = long / SEG;
      for (let i = 0; i <= SEG; i++) {
        const s = i / SEG;
        px[i] = x;
        py[i] = y;
        pa[i] = a;
        const c = clamp((s - curlFrom) / (1 - curlFrom)), sway = wind * (0.01 * Math.sin(t * 0.72 + f.seed * 1.7 + s * 2.1) + 5e-3 * Math.sin(t * 1.33 + f.seed + s * 4)) * s;
        a += (f.lean * 0.45 * open + f.arc * s * 1.7 * open) / SEG + f.way * turns * 2.1 * Math.pow(c, 1.25) * (1 / (SEG * (1 - curlFrom))) + sway;
        x += Math.cos(a) * ds;
        y += Math.sin(a) * ds;
      }
      const at2 = (s) => {
        const q = clamp(s) * SEG, i = Math.min(SEG - 1, Math.floor(q)), k = q - i;
        return [mix(px[i], px[i + 1], k), mix(py[i], py[i + 1], k), mix(pa[i], pa[i + 1], k)];
      };
      const buried = (h) => mix(0.62, 1, clamp((GROUND + 8 - h) / 26)), girth = 15.5 * f.wide * mix(0.62, 1, rise) * mix(1.12, 0.56, open);
      const r = dice(f.seed * 97), leaves = () => {
        for (let i = f.pairs - 1; i >= 0; i--) {
          const k = i / (f.pairs - 1), s = 0.24 + 0.74 * Math.pow(k, 0.92), o = ease(s * 0.72 - 0.16, s * 0.72 + 0.22, open), [bx, by, ba] = at2(s);
          const size = f.long * (0.225 * Math.pow(1 - k, 0.62) * (0.42 + 0.58 * Math.min(1, k * 3.4)) + 0.026) * mix(0.17, 1, o) * mix(0.55, 1, rise);
          for (const side of [-1, 1]) {
            const cell = Math.floor(r() * 8), odd = r(), flutter = wind * o * (0.05 * Math.sin(t * 1.5 + i * 0.7 + side + f.seed) + 0.03 * Math.sin(t * 2.6 + i * 1.9));
            if (!plantM.room(10)) return;
            let la = ba + side * (mix(0.34, 1.22 - 0.36 * k, o) + (odd - 0.5) * 0.16) + flutter, lx = bx, ly = by;
            const u0 = cell % 2 * 0.25, v0 = Math.floor(cell / 2) * 0.17021, wide = size * mix(0.3, 0.15, o) * (0.9 + odd * 0.25), bend = side * -0.16 * o + 0.09 * o * Math.sign(Math.cos(la)), light = f.tone * buried(by) * (0.86 + odd * 0.3) * (side * f.way > 0 ? 1.08 : 0.92);
            for (let q = 0; q <= 4; q++) {
              const d = q / 4, nx = -Math.sin(la), ny = Math.cos(la), c = light * (0.84 + 0.26 * d), flip = side > 0 ? 1 : -1;
              plantM.put(lx + nx * wide * flip, ly + ny * wide * flip, u0 + 8e-3 + d * 0.236, v0 + 0.166, c, c, c * 0.98, 1);
              plantM.put(lx - nx * wide * flip, ly - ny * wide * flip, u0 + 8e-3 + d * 0.236, v0 + 4e-3, c, c, c * 0.98, 1);
              if (q) plantM.join();
              lx += Math.cos(la) * size / 4;
              ly += Math.sin(la) * size / 4;
              la += bend;
            }
          }
        }
      };
      const stem = () => {
        if (!plantM.room(SEG * 2 + 4)) return;
        for (let i = 0; i <= SEG; i++) {
          const s = i / SEG, w = girth * (Math.pow(1 - s, 0.7) * 0.86 + 0.14) * Math.min(1, (1 - s) * 14 + 0.25), nx = -Math.sin(pa[i]), ny = Math.cos(pa[i]), c = f.tone * buried(py[i]) * 1.06;
          plantM.put(px[i] + nx * w, py[i] + ny * w, f.seed * 0.05 + s * long / 1200, 0.826, c, c, c, 1);
          plantM.put(px[i] - nx * w, py[i] - ny * w, f.seed * 0.05 + s * long / 1200, 0.705, c, c, c, 1);
          if (i) plantM.join();
        }
      };
      if (open < 0.5) {
        leaves();
        stem();
      } else {
        stem();
        leaves();
      }
    };
    const glow = (x, y, r, c, a) => {
      if (a <= 2e-3 || !glowM.room(4)) return;
      glowM.put(x - r, y - r, -1.6, -1.6, c[0], c[1], c[2], a);
      glowM.put(x + r, y - r, 1.6, -1.6, c[0], c[1], c[2], a);
      glowM.put(x - r, y + r, -1.6, 1.6, c[0], c[1], c[2], a);
      glowM.put(x + r, y + r, 1.6, 1.6, c[0], c[1], c[2], a);
      glowM.join();
    };
    const m = dice(29), motes = Array.from({ length: 34 }, () => ({ x: m(), y: m(), v: 0.035 + m() * 0.05, r: 5 + m() * 9, s: m() * 6.28, w: 8 + m() * 26, warm: m() }));
    const sparks = Array.from({ length: 12 }, (_, i) => ({ s: roots[i * 7 % roots.length], o: m(), v: 0.12 + m() * 0.12 }));
    let bloomed = -100, before = 0;
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    return function draw(t, grown, pulse = 0, wind = 1) {
      if (grown > 0.985 && before <= 0.985) bloomed = t;
      before = grown;
      const root = ease(0, 0.46, grown), rise = ease(0.2, 0.68, grown), open = ease(0.52, 1, grown), burst = Math.exp(-Math.pow(Math.max(0, t - bloomed - 0.5) / 1.5, 2)) * (bloomed > -50 ? ease(0, 0.6, t - bloomed) : 0);
      const breath = 0.5 + 0.5 * Math.sin(t * 1.15);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(bedP);
      gl.bindBuffer(gl.ARRAY_BUFFER, page);
      gl.enableVertexAttribArray(bedA);
      gl.vertexAttribPointer(bedA, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(B.t, t);
      gl.uniform1f(B.wind, wind);
      gl.uniform1f(B.warm, open * (0.8 + 0.3 * breath) + burst * 1.4);
      gl.uniform3f(B.light, SEED.x, SEED.y - rise * 40, 1 + 0.28 * breath + pulse * 0.9 + root * 0.35 - open * 0.45);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      growRoots(root);
      show(rootsM, rootsB, 0);
      plantM.clear();
      const k = 1 + 0.018 * breath + pulse * 0.07 - 0.1 * open, w = SEED.w / 2 * k, h = SEED.h / 2 * k, c = 1.02 + pulse * 0.16 + 0.05 * breath - 0.16 * open;
      const seedQuad = () => {
        plantM.put(SEED.x - w, SEED.y - h, 0.5625, 0, c, c, c, 1);
        plantM.put(SEED.x + w, SEED.y - h, 0.9375, 0, c, c, c, 1);
        plantM.put(SEED.x - w, SEED.y + h, 0.5625, 0.5106, c, c, c, 1);
        plantM.put(SEED.x + w, SEED.y + h, 0.9375, 0.5106, c, c, c, 1);
        plantM.join();
      };
      for (const f of FRONDS) growFrond(f, clamp((rise - f.after) / (1 - f.after)), clamp((open - f.after * 0.7) / (1 - f.after * 0.7)), t, wind);
      seedQuad();
      send(plantM, plantB);
      show(plantM, plantB, 0);
      glowM.clear();
      glow(SEED.x, SEED.y, 118 + pulse * 40, [1, 0.8, 0.46], (0.3 + 0.1 * breath + pulse * 0.42) * (1 - 0.6 * open));
      glow(500, mix(640, 420, open), mix(130, 420, open), [1, 0.86, 0.56], rise * 0.1 + open * 0.05 + burst * 0.24);
      for (const s of sparks) {
        const d = (s.o + t * s.v) % 1 * s.s.long, reach = root * s.s.long, i = Math.min(s.s.pts.length - 1, Math.floor(d / s.s.long * s.s.pts.length));
        if (d < reach) glow(s.s.pts[i][0], s.s.pts[i][1], 13, [1, 0.88, 0.6], 0.55 * Math.sin(d / s.s.long * Math.PI) * root * (1 - open * 0.5));
      }
      const alive = 0.12 * rise + 0.6 * open + burst * 0.7;
      for (const o of motes) {
        const y = 1 - (o.y + t * o.v * (1 + burst * 0.5)) % 1, x = 500 + (o.x - 0.5) * 700 + Math.sin(t * 0.5 + o.s) * o.w, fade = Math.sin(y * Math.PI) * (0.55 + 0.45 * Math.sin(t * 1.7 + o.s * 3));
        glow(x, 130 + y * 520, o.r * (1 + burst * 0.5), o.warm > 0.35 ? [1, 0.9, 0.62] : [0.72, 0.9, 0.84], alive * Math.max(0, fade) * 0.9);
      }
      gl.blendFunc(gl.ONE, gl.ONE);
      send(glowM, glowB);
      show(glowM, glowB, 1);
      gl.endFrameEXP?.();
    };
  }
  return __toCommonJS(fern_exports);
})();
