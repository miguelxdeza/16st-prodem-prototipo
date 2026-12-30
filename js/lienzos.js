// Dos lienzos 2D: el relato telar -> arco -> red, y el mapa de conexiones.
{
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzo = (cv, pinta) => {
    const g = cv.getContext('2d'); let w = 0, h = 0, vis = false, raf = 0;
    const cuadro = t => { g.clearRect(0, 0, w, h); pinta(g, w, h, t / 1000); };
    const bucle = t => { cuadro(t); raf = vis && !document.hidden ? requestAnimationFrame(bucle) : 0; };
    const arranca = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(bucle); };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); if (w) cuadro(performance.now()); }).observe(cv);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; arranca(); }).observe(cv);
    document.addEventListener('visibilitychange', arranca);
  };
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2, lim = x => Math.max(0, Math.min(1, x));
  let sem = 7; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;

  // --- Relato ---
  const rel = document.getElementById('relato'), cv = document.getElementById('hilo'), pasos = [...rel.querySelectorAll('.paso')];
  const X = innerWidth < 720 ? 16 : 26, Y = innerWidth < 720 ? 16 : 18, N = X * Y;
  // Arco de sillar (coordenadas -1..1)
  const arco = [], linea = (a, b, n) => { for (let i = 0; i < n; i++) arco.push([a[0] + (b[0]-a[0])*i/n, a[1] + (b[1]-a[1])*i/n]); };
  const curva = (cx, cy, r, n) => { for (let i = 0; i <= n; i++) { const q = Math.PI * (1 + i / n); arco.push([cx + Math.cos(q)*r, cy + Math.sin(q)*r]); } };
  curva(0, .1, .42, 44); curva(0, .1, .52, 48); curva(0, .1, .47, 30);
  for (const s of [-1, 1]) { linea([s*.42,.1],[s*.42,.95],20); linea([s*.52,.1],[s*.52,.95],20); linea([s*.72,-.5],[s*.72,.95],30); linea([s*.86,-.5],[s*.86,.95],30); }
  linea([-.98,-.5],[.98,-.5],50); linea([-.94,-.58],[.94,-.58],44); linea([-.98,-.66],[.98,-.66],44); linea([-1,.95],[1,.95],36);
  linea([-.3,-.66],[-.3,-.86],8); linea([.3,-.66],[.3,-.86],8); linea([-.3,-.86],[0,-1.15],14); linea([0,-1.15],[.3,-.86],14); linea([0,-1.15],[0,-1.32],7);
  const pts = [];
  for (let i = 0; i < N; i++) {
    const cx = i % X, cy = Math.floor(i / X), r = Math.sqrt(az()), a = az() * 6.283;
    const ar = arco[Math.floor(i / N * arco.length)];
    pts.push({ cx, cy, tx: (cx / (X-1) * 2 - 1) * 1.25, ty: (cy / (Y-1) * 2 - 1) * .95, ax: ar[0], ay: ar[1] + .1,
      rx: Math.cos(a) * r * 1.22, ry: Math.sin(a) * r * 1.02, f: az() * 6.283, d: az() * .35, s: az() < .13 ? 3.4 : 1.1 + az() * .9, x: 0, y: 0 });
  }
  const aristas = [];
  pts.forEach((p, i) => { pts.map((q, j) => [Math.hypot(p.rx-q.rx, p.ry-q.ry), j]).sort((a, b) => a[0]-b[0]).slice(1, p.s > 3 ? 7 : 3).forEach(([, j]) => aristas.push([i, j, az()])); });
  let avance = 0, suave = 0, antes = 0;
  const mide = () => { const r = rel.getBoundingClientRect(); avance = lim(-r.top / (r.height - innerHeight));
    const n = Math.min(2, Math.floor(avance * 3)); pasos.forEach((p, i) => p.classList.toggle('activo', i === n)); rel.style.setProperty('--av', avance); };
  addEventListener('scroll', mide, { passive: true }); mide();
  lienzo(cv, (g, w, h, t) => {
    suave += (avance - suave) * (quieto ? 1 : 1 - Math.exp(-6 * Math.min(.5, Math.max(0, t - antes)))); antes = t; if (quieto) t = 0;
    const movil = w < 720, k = Math.min(w * (movil ? .4 : .24), h * (movil ? .25 : .36)), ox = movil ? w / 2 : w * .71, oy = movil ? h * .36 : h * .52;
    const A = lim((suave - .2) / .2), B = lim((suave - .56) / .2);
    for (const p of pts) {
      const a = ease(lim((A - p.d) / .65)), b = ease(lim((B - p.d) / .65));
      const tx = p.tx, ty = p.ty + Math.sin(p.cx * .9 + p.cy * Math.PI + t * 1.3) * .022;
      const rx = p.rx + Math.cos(t * .5 + p.f) * .03, ry = p.ry + Math.sin(t * .6 + p.f) * .03;
      const vuelo = Math.sin(a * Math.PI) * .25 + Math.sin(b * Math.PI) * .2;
      p.x = ox + (((tx + (p.ax - tx) * a) * (1-b) + rx * b) + Math.cos(p.f) * vuelo) * k;
      p.y = oy + (((ty + (p.ay - ty) * a) * (1-b) + ry * b) + Math.sin(p.f) * vuelo) * k;
    }
    const tela = 1 - lim(A * 1.8);
    if (tela > 0) {
      g.lineCap = 'round';
      for (let x = 0; x < X; x++) { g.beginPath(); for (let y = 0; y < Y; y++) { const p = pts[y*X+x]; y ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
        g.strokeStyle = `rgba(238,232,224,${.2*tela})`; g.lineWidth = 1.2; g.stroke(); }
      for (let y = 0; y < Y; y++) { g.beginPath(); for (let x = 0; x < X; x++) { const p = pts[y*X+x]; x ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
        const rojo = y % 3 !== 1; g.strokeStyle = rojo ? `rgba(214,20,52,${.9*tela})` : `rgba(238,232,224,${.55*tela})`; g.lineWidth = rojo ? 3 : 1.6; g.stroke(); }
    }
    if (B > .25) {
      const z = lim((B - .25) / .75);
      for (const [i, j, f] of aristas) { const p = pts[i], q = pts[j];
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.strokeStyle = f < .4 ? `rgba(224,24,58,${.75*z})` : `rgba(238,232,224,${.2*z})`; g.lineWidth = f < .4 ? 1.3 : .8; g.stroke();
        if (f < .22 && !quieto) { const s = (t * .5 + f * 40) % 1; g.fillStyle = `rgba(255,255,255,${z})`; g.beginPath(); g.arc(p.x + (q.x-p.x)*s, p.y + (q.y-p.y)*s, 1.7, 0, 7); g.fill(); } }
    }
    const punto = .25 + .75 * Math.max(A, B);
    for (const p of pts) { const gr = p.s > 3; g.fillStyle = gr ? `rgba(224,24,58,${punto})` : `rgba(242,238,232,${punto*.9})`; g.beginPath(); g.arc(p.x, p.y, p.s * (gr ? .55 + B * .65 : 1), 0, 7); g.fill(); }
  });

  // --- Mapa ---
  const D = window.DATOS, M = window.MAPA, mapa = document.getElementById('mapa'); let inicio = 0, foco = -1;
  const lista = document.getElementById('paises');
  D.paises.forEach(([n], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n;
    const on = () => { foco = i; }, off = () => { foco = -1; };
    b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off); b.addEventListener('focus', on); b.addEventListener('blur', off); lista.append(b); });
  lienzo(mapa, (g, w, h, t) => {
    if (!inicio) inicio = t; const T = quieto ? 99 : t - inicio, e = Math.min(w / 86, h / 91), ox = (w - 86 * e) / 2;
    const pr = (lo, la) => [ox + (lo + 119) * e, (33.5 - la) * e], [ax, ay] = pr(...D.arequipa);
    for (let i = 0; i < M.length; i += 2) { const [x, y] = pr(M[i], M[i+1]), d = Math.hypot(x-ax, y-ay), o = Math.max(0, 1 - Math.abs(d - (T * 95) % (h * 1.4)) / 34);
      g.fillStyle = o > .02 ? `rgba(${235-15*o|0},${230-190*o|0},${225-165*o|0},${.26+.7*o})` : 'rgba(235,230,225,.26)'; g.beginPath(); g.arc(x, y, e * .42, 0, 7); g.fill(); }
    D.paises.forEach(([n, lo, la], i) => {
      const [x, y] = pr(lo, la), k = ease(lim((T - i * .13) / 1.3)), mxx = (x+ax)/2 + (y-ay)*.22, myy = (y+ay)/2 - Math.abs(x-ax)*.28 - 12, act = foco === i, ap = foco >= 0 && !act;
      const en = s => [(1-s)**2*x + 2*(1-s)*s*mxx + s*s*ax, (1-s)**2*y + 2*(1-s)*s*myy + s*s*ay];
      g.beginPath(); g.moveTo(x, y); for (let s = 0; s <= k; s += .04) g.lineTo(...en(s)); if (k === 1) g.lineTo(ax, ay);
      g.strokeStyle = ap ? 'rgba(224,24,58,.18)' : act ? '#fff' : 'rgba(224,24,58,.9)'; g.lineWidth = act ? 2.4 : 1.4; g.stroke();
      if (k === 1 && !quieto && !ap) { const [px, py] = en((t * .35 + i * .19) % 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 2.1, 0, 7); g.fill(); }
      g.fillStyle = ap ? 'rgba(255,255,255,.35)' : '#fff'; g.beginPath(); g.arc(x, y, act ? 5 : 3, 0, 7); g.fill();
      if (act) { g.font = '600 15px "DM Sans", sans-serif'; const tw = g.measureText(n).width, iz = x + tw + 24 > w; g.fillStyle = '#0e0e10'; g.fillRect(iz ? x-tw-22 : x+8, y-13, tw+14, 26); g.fillStyle = '#fff'; g.fillText(n, iz ? x-tw-15 : x+15, y+5); }
    });
    for (let i = 0; i < 3; i++) { const s = quieto ? .4 * i : (t * .5 + i / 3) % 1; g.strokeStyle = `rgba(255,60,90,${1-s})`; g.lineWidth = 1.5; g.beginPath(); g.arc(ax, ay, 4 + s * 26, 0, 7); g.stroke(); }
    g.fillStyle = '#e0183a'; g.beginPath(); g.arc(ax, ay, 6, 0, 7); g.fill();
    if (foco < 0) { g.font = '600 16px Oswald, sans-serif'; const tw = g.measureText('Arequipa').width; g.fillStyle = '#e0183a'; g.fillRect(ax - tw - 28, ay + 10, tw + 16, 27); g.fillStyle = '#fff'; g.fillText('Arequipa', ax - tw - 20, ay + 29); }
  });
}
