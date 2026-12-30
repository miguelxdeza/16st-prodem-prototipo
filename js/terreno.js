// Los tres volcanes de Arequipa tejidos con hilos. WebGL puro, sin librerías.
{
  const cv = document.getElementById('terreno');
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' });
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) document.documentElement.classList.add('sin-webgl');
  else {
    const chico = innerWidth < 720, C = chico ? 110 : 220, F = chico ? 64 : 100;
    const VS = `
      attribute vec2 p; uniform mat4 m; uniform float t, sube, golpe, linea; uniform vec2 toque;
      varying float h, z, fila, x;
      float cono(vec2 q, vec2 c, float w){ return pow(max(0., 1. - length((q-c)*vec2(1.,1.35))/w), 1.75); }
      float alto(vec2 q){
        float a = min(cono(q, vec2(.62,.10), 1.75)*2.15, 1.62);
        float b = cono(q, vec2(-1.55,.42), 1.7)*1.45 + cono(q, vec2(-.85,.5), 1.)*.6;
        float c = cono(q, vec2(2.55,.35), 1.35)*1.05;
        float r = sin(q.x*7.+sin(q.y*5.)*2.)*sin(q.y*9.+q.x*2.)*.045;
        float e = max(a, max(b, c));
        return e + r*(.4+e) + sin(q.x*17.+q.y*11.)*.018*(.3+e);
      }
      void main(){
        vec2 q = vec2(p.x*4.2, p.y*2.6 - 1.);
        float e = alto(q) * sube * smoothstep(1.75, .7, q.y);
        e += sin(q.x*2.2 + q.y*3. - t*.9)*.03 + sin(q.x*5. - t*1.4 + q.y*8.)*.012;
        float d = length(q - toque);
        e += sin(d*14. - golpe*9.) * exp(-d*2.2) * exp(-golpe*1.6) * .22;
        h = e; z = q.y; fila = p.y; x = p.x;
        gl_Position = m * vec4(q.x, e, q.y, 1.); gl_Position.z -= linea * .006 * gl_Position.w;
      }`;
    const FS = `
      precision highp float; varying float h, z, fila, x; uniform float t, linea;
      float az(float n){ return fract(sin(n*127.1)*43758.5); }
      void main(){
        if (linea < .5) { gl_FragColor = vec4(.055,.055,.063,1.); return; }
        float n = floor(fila*${F - 1}.+.5), r = az(n);
        vec3 rojo = vec3(.86,.07,.2), sillar = vec3(.93,.91,.88);
        vec3 c = mix(sillar*.42, sillar, smoothstep(.75, 1.6, h));
        float k = step(.72, r);
        c = mix(c, rojo, k*.9);
        float s = fract(x*.5 - t*(.05+r*.09) + r*7.);
        float pulso = smoothstep(.86, 1., s) * step(.45, az(n+3.));
        c += (rojo*1.1 + .22) * pulso;
        float a = (.32 + .5*smoothstep(.1, 1.3, h) + pulso) * smoothstep(1., .8, abs(x)) * smoothstep(1.6, 1., z);
        gl_FragColor = vec4(c*a, a);
      }`;
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const u = n => gl.getUniformLocation(pr, n), um = u('m'), ut = u('t'), us = u('sube'), ug = u('golpe'), uq = u('toque'), ul = u('linea');
    const v = new Float32Array(C * F * 2), tri = [], lin = [];
    for (let j = 0, k = 0; j < F; j++) for (let i = 0; i < C; i++) {
      v[k++] = i / (C - 1) * 2 - 1; v[k++] = j / (F - 1);
      const a = j * C + i;
      if (i < C - 1) { lin.push(a, a + 1); if (j < F - 1) tri.push(a, a + 1, a + C, a + 1, a + C + 1, a + C); }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const idx = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d), gl.STATIC_DRAW); return b; };
    const bt = idx(tri), bl = idx(lin);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 2);

    // Matriz perspectiva × lookAt
    const camara = (ojo, a, asp, fov) => {
      const f = 1 / Math.tan(fov / 2), res = (x, y) => x.map((q, i) => q - y[i]), nor = q => { const l = Math.hypot(...q); return q.map(w => w / l); };
      const cr = (x, y) => [x[1]*y[2]-x[2]*y[1], x[2]*y[0]-x[0]*y[2], x[0]*y[1]-x[1]*y[0]], dot = (x, y) => x[0]*y[0]+x[1]*y[1]+x[2]*y[2];
      const Z = nor(res(ojo, a)), X = nor(cr([0,1,0], Z)), Y = cr(Z, X), n = .1, l = 30, A = (l+n)/(n-l), B = 2*l*n/(n-l);
      const w = [-dot(X, ojo), -dot(Y, ojo), -dot(Z, ojo)], o = [];
      for (let i = 0; i < 3; i++) o.push(X[i]*f/asp, Y[i]*f, Z[i]*A, -Z[i]);
      o.push(w[0]*f/asp, w[1]*f, w[2]*A + B, -w[2]); return new Float32Array(o);
    };
    let mx = 0, my = 0, sx = 0, sy = 0, visible = true, t0 = performance.now(), tg = -9e4, asp = 1;
    const medir = () => { const d = Math.min(devicePixelRatio || 1, chico ? 1.75 : 1.6); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
      asp = cv.width / cv.height; gl.viewport(0, 0, cv.width, cv.height); };
    new ResizeObserver(() => { medir(); if (quieto) pinta(t0 + 9000); }).observe(cv);
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    cv.parentElement.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button')) return; tg = performance.now();
      gl.uniform2f(uq, (e.clientX / innerWidth - .5) * 4, 1.3 - e.clientY / innerHeight);
    });
    const pinta = a => {
      const t = (a - t0) / 1000, k = Math.min(1, Math.max(0, (t - .3) / 2.4)), s = Math.min(1, scrollY / innerHeight);
      sx += (mx - sx) * .05; sy += (my - sy) * .05;
      const lejos = asp < 1 ? 5.1 : 4.1, foco = asp < 1 ? .55 : 0;
      gl.uniformMatrix4fv(um, false, camara([foco + sx * 1.1 + Math.sin(t * .12) * .12, 1.35 + sy * .35 + s * 1.7, lejos - s * 1.5], [foco + sx * .3, (asp < 1 ? 1.25 : 1.3) - s * .5, 0], asp, .84));
      gl.uniform1f(ut, t); gl.uniform1f(us, 1 - Math.pow(1 - k, 4)); gl.uniform1f(ug, (a - tg) / 1000);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(ul, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bt); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
      gl.uniform1f(ul, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bl); gl.drawElements(gl.LINES, lin.length, gl.UNSIGNED_SHORT, 0);
    };
    medir();
    let rueda = 0;
    const bucle = a => { pinta(a); rueda = visible && !document.hidden ? requestAnimationFrame(bucle) : 0; };
    if (quieto) pinta(t0 + 9000);
    else {
      const arranca = () => { if (!rueda && visible && !document.hidden) rueda = requestAnimationFrame(bucle); };
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; arranca(); }).observe(cv);
      document.addEventListener('visibilitychange', arranca); arranca();
    }
  }
}
