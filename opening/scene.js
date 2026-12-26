/* Dreamroot opening screen: the painted sky moves.
   The brushstrokes turn slowly around the fern's curl, warm and cool light wanders through them,
   the stars twinkle and the grass leans. Everything is sampled from the painting itself.
   Without WebGL, or with reduced motion, the still painting underneath simply stays. */
(function () {
  var W = 393, H = 488, FPS = 30;
  var VS = 'attribute vec2 a; varying vec2 p; void main(){ p = vec2(a.x*.5+.5, .5-a.y*.5)*vec2(393., 488.); gl_Position = vec4(a, 0., 1.); }';
  var FS = [
    'precision highp float; varying vec2 p; uniform float t; uniform sampler2D sky, stars, edge;',
    'const vec2 C = vec2(128., 178.); const float PERIOD = 12.5;',                       // C: the middle of the fern's curl
    'float h(vec2 q){ q = fract(q*vec2(123.34, 345.45)); q += dot(q, q+34.345); return fract(q.x*q.y); }',
    'float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }',
    'float n2(vec2 q){ return n(q)*.65 + n(q*2.1+7.3)*.35; }',
    'vec2 curl(vec2 q){ float e = .12; return vec2(n(q+vec2(0,e))-n(q-vec2(0,e)), n(q-vec2(e,0))-n(q+vec2(e,0)))/(2.*e); }',
    'vec3 paint(vec2 q){ q.x = abs(q.x); q.x = W1 - abs(W1 - q.x); q.y = abs(q.y); q.y = 472. - abs(472. - q.y); return texture2D(sky, q/vec2(393., 480.)).rgb; }',
    // where the paint now at q was tau seconds ago
    'vec3 moved(vec2 q, float tau, float calm){',
    '  vec2 d = q - C; float r = length(d);',
    '  float a = -tau*calm*.068*smoothstep(4., 46., r)*(120./(120.+r)); float s = sin(a), c = cos(a);',
    '  d = mat2(c, s, -s, c)*d*(1. + .0045*tau*calm);',
    '  return paint(C + d - curl(q/92. + vec2(0., t*.013))*2.3*tau*calm); }',
    'void main(){',
    '  float calm = 1. - smoothstep(372., 462., p.y);',
    '  float ph = fract(t/PERIOD + .5*n(p/130.)), qh = fract(ph+.5), w = smoothstep(.12, .88, 1.-abs(2.*ph-1.));',
    '  vec3 c = mix(moved(p, (qh-.5)*PERIOD, calm), moved(p, (ph-.5)*PERIOD, calm), w);',
    // light and colour wandering through the paint
    '  vec2 dr = p - C; float ro = length(dr), an = atan(dr.y, dr.x);',
    '  vec2 sw = vec2(cos(an - t*.05 + ro*.012), sin(an - t*.05 + ro*.012))*ro/78.;',
    '  float l = n2(sw + 3.1) - .5, k = n2(sw*1.25 + vec2(11., t*.03)) - .5;',
    '  c *= 1. + calm*.62*l;',
    '  c *= mix(vec3(1.), k > 0. ? vec3(1.30, .98, .80) : vec3(.80, 1.04, 1.26), min(1., abs(k)*2.1)*calm*.62);',
    '  vec3 st = texture2D(stars, p/vec2(393., 380.)).rgb*step(p.y, 379.); float q = n(p/34.)*9.;',
    '  st *= .56 + .44*sin(vec3(t*.9+q, t*1.25+q*1.7+2., t*.66+q*.8+4.));',
    '  c = mix(c, vec3(.965, .88, .69), max(st.r, max(st.g, st.b)));',
    '  float up = clamp((476.-p.y)/20., 0., 1.), lean = up*up*(1.5*sin(t*.75 + p.x*.021) + .8*sin(t*1.3 + p.x*.06));',
    '  vec4 g = texture2D(edge, vec2((p.x + lean)/393., (p.y-440.)/52.))*step(440.5, p.y);',
    '  gl_FragColor = vec4(g.rgb + c*(1.-g.a), 1.); }'
  ].join('\n').replace(/W1/g, '393.');

  function load(u) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = u; }); }
  function run(cv) {
    var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    var k = Math.min(2, Math.max(1, window.devicePixelRatio || 1)); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    Promise.all(['sky.jpg', 'stars.png', 'edge.webp'].map(function (f) { return load('opening/' + f); })).then(function (im) {
      if (!cv.isConnected) return;
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      ['sky', 'stars', 'edge'].forEach(function (nm, i) {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z[0], z[1]); });
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im[i]); gl.uniform1i(gl.getUniformLocation(pr, nm), i);
      });
      var ut = gl.getUniformLocation(pr, 't'), t0 = 0, last = -1e9, free = gl.getExtension('WEBGL_lose_context');
      gl.viewport(0, 0, cv.width, cv.height);
      function draw(s) { gl.uniform1f(ut, s); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      cv.drawAt = draw;                                                            // for stepping through it frame by frame
      function tick(now) {
        if (!cv.isConnected) { if (free) free.loseContext(); return; }             // the screen has moved on
        requestAnimationFrame(tick);
        if (cv.held || now - last < 1000 / FPS - 3) return; last = now; if (!t0) t0 = now;
        draw((now - t0) / 1000);
      }
      draw(0); cv.style.opacity = 1; requestAnimationFrame(tick);
    }).catch(function (e) { if (window.console) console.info('Opening sky stays still:', e && e.message || 'image'); });
  }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () {                                                        // the opening can be shown again from the menu
    var cv = document.getElementById('op-sky');
    if (cv && !cv.seen && cv.getClientRects().length) { cv.seen = 1; run(cv); }
  }, 200);
})();
