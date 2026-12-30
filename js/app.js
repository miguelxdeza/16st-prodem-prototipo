{
  const D = window.DATOS, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const lim = x => Math.max(0, Math.min(1, x));

  // Navegación y progreso
  const barra = $('#barra'), menu = $('#menu'), hamb = $('#hamb'); let ult = 0;
  const abre = s => { menu.classList.toggle('on', s); hamb.setAttribute('aria-expanded', s); hamb.setAttribute('aria-label', s ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = s ? 'hidden' : ''; };
  hamb.onclick = () => abre(!menu.classList.contains('on'));
  menu.onclick = e => { if (e.target.matches('a')) abre(false); };
  $$('.letras>*').forEach((e, i) => e.style.setProperty('--i', i));

  // Texto que se enciende palabra por palabra
  const rev = $('.revela'); rev.setAttribute('aria-label', rev.textContent);
  rev.innerHTML = rev.textContent.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join(' ');
  const pal = [...rev.children], prog = $('.programa'), sede = $('.sede-img');
  const alScroll = () => {
    const y = scrollY, H = innerHeight;
    document.documentElement.style.setProperty('--p', y / (document.documentElement.scrollHeight - H));
    barra.classList.toggle('solida', y > 60);
    barra.classList.toggle('oculta', y > ult && y > H * .8 && !menu.classList.contains('on')); ult = y;
    const r = rev.getBoundingClientRect(), k = lim((H * .85 - r.top) / (H * .35 + r.height)) * pal.length * 1.08;
    pal.forEach((p, i) => p.classList.toggle('si', i < k || quieto));
    const q = prog.getBoundingClientRect(); prog.style.setProperty('--par', lim((H - q.top) / (H + q.height)));
    const s = sede.getBoundingClientRect(); sede.style.setProperty('--ab', quieto ? 1 : lim((H - s.top) / (H * .8)));
  };
  let pend = false; addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { alScroll(); pend = false; }); } }, { passive: true }); alScroll();
  const sec = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('aqui', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
  $$('nav a').forEach(a => sec.observe($(a.hash)));

  // Apariciones y cifras
  $$('.linea li').forEach((e, i) => e.style.setProperty('--i', i));
  $$('.dos .v').forEach(e => e.style.setProperty('--d', [...e.parentNode.children].indexOf(e) * .12 + 's'));
  const cuentaA = (e, a, b, ms, suf = '') => { if (quieto) { e.textContent = b + suf; return; } const t0 = performance.now(), id = e._id = {};
    const f = t => { if (e._id !== id) return; const k = lim((t - t0) / ms), z = 1 - Math.pow(1 - k, 4); e._v = Math.round(a + (b - a) * z); e.textContent = e._v.toLocaleString('es-PE') + suf; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const ver = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; ver.unobserve(e.target); e.target.classList.add('si'); if (e.target.dataset.n) cuentaA(e.target, 0, +e.target.dataset.n, 1700, e.target.dataset.s || ''); }), { threshold: .15 });
  $$('.v,.linea,[data-n]').forEach(e => ver.observe(e));

  // Cuenta regresiva
  const cu = $('#cuenta'), cel = ['días', 'horas', 'min', 'seg'].map(n => { const d = el('div'), b = el('b'); d.append(b, n); cu.append(d); return b; });
  const tic = () => { const a = Date.now(), ab = +new Date(D.apertura), ev = +new Date(D.evento), m = a < ab ? ab : ev, s = Math.max(0, Math.floor((m - a) / 1000));
    $('#cuenta-t').textContent = a < ab ? 'Las inscripciones abren en' : a < ev ? 'El seminario empieza en' : 'El seminario ya empezó';
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { const x = String(v).padStart(2, '0'); if (cel[i].textContent !== x) cel[i].replaceChildren(el('span', 'cae', x)); }); };
  tic(); setInterval(tic, 1000);

  // Ejes
  const ej = $('#ejes');
  ej.innerHTML = D.ejes.map(([t, d, i], n) => `<button type="button" class="eje" aria-expanded="false"><svg class="tr" viewBox="0 0 400 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 13 }, (_, k) => `<path d="M-20 ${60 + k * 28} C ${80 + n * 30} ${-20 + k * 34 + n * 14}, ${230 - n * 20} ${170 + k * 20}, 420 ${40 + k * 31}"/>`).join('')}</svg><svg class="ic" aria-hidden="true"><use href="#i-${i}"/></svg><span><b>${t}</b><small>${d}</small></span></button>`).join('');
  const ejes = [...ej.children], act = n => ejes.forEach((e, i) => { e.classList.toggle('on', i === n); e.setAttribute('aria-expanded', i === n); });
  ejes.forEach((e, i) => { e.onclick = () => act(i); e.onfocus = () => act(i); if (matchMedia('(hover:hover)').matches) e.onpointerenter = () => act(i); }); act(0);

  // Programa
  const ds = $('#dias'), jo = $('#jornada');
  const KA = 'prodem16-agenda', agBase = () => D.ejes.map(e => ({ t: e[0], s: D.momentos.map(m => m[0]) })); let ag, diaN = 0;
  try { const g = JSON.parse(localStorage.getItem(KA)); ag = Array.isArray(g) && g.length === 4 && g.every(x => typeof x.t === 'string' && Array.isArray(x.s) && x.s.length === 4) ? g : agBase(); } catch { ag = agBase(); }
  const dia = n => { diaN = n; [...ds.children].forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
    jo.innerHTML = `<h3></h3><ol>${D.momentos.map(([, d, i], k) => `<li style="--i:${k}">${ico(i)}<h4></h4><p>${d}</p></li>`).join('')}</ol>`; jo.querySelector('h3').textContent = ag[n].t; jo.querySelectorAll('h4').forEach((h, k) => { h.textContent = ag[n].s[k]; }); };
  ds.innerHTML = D.dias.map(([a, b]) => `<button type="button" role="tab">${a}<b>${b}</b></button>`).join('');
  [...ds.children].forEach((b, i) => { b.onclick = () => dia(i); b.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { const n = (i + s + 4) % 4; dia(n); ds.children[n].focus(); } }; }); dia(0);

  // Speakers y panel de edición
  const K = 'prodem16-speakers'; let sps, edita = -1;
  const orig = () => D.speakers.map(s => ({ ...s }));
  try { const g = JSON.parse(localStorage.getItem(K)); sps = Array.isArray(g) && g.every(s => s && typeof s.n === 'string') ? g : orig(); } catch { sps = orig(); }
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(sps)); } catch {} };
  const huella = txt => { let h = 9; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) % 99991; const a = 3 + h % 4, b = 2 + h % 3, f = h % 6; let o = '';
    for (let r = 0; r < 17; r++) { let d = ''; for (let i = 0; i <= 90; i++) { const q = i / 90 * Math.PI * 2, R = 34 + r * 10 + Math.sin(q * a + f + r * .22) * (4 + r * .9) + Math.cos(q * b - r * .3) * 5; d += (i ? 'L' : 'M') + (150 + Math.cos(q) * R).toFixed(1) + ' ' + (150 + Math.sin(q) * R).toFixed(1); }
      o += `<path d="${d}Z" stroke="${(r + h) % 4 ? '#ffffff' : '#e8284a'}" stroke-opacity="${(r + h) % 4 ? .32 : .95}"/>`; } return `<svg class="hu" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${o}</g></svg>`; };
  const tj = $('#tarjetas'), ls = $('#lista-sp');
  const pinta = nuevo => {
    tj.replaceChildren(...sps.map((s, i) => { const c = el('article', 'sp' + (nuevo === i ? ' nuevo' : '')), pen = s.e !== 'Confirmado', anon = s.n === 'Próximo anuncio'; c.style.setProperty('--i', nuevo == null ? i : 0);
      c.innerHTML = huella(s.n + s.r); c.append(el('div', 'ini', anon ? '?' : s.n.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()), el('span', 'est' + (pen ? ' pen' : ''), s.e));
      const t = el('div', 'tx'); t.append(el('span', '', s.p), el('h3', '', s.n), el('p', '', s.r)); c.append(t);
      c.onpointermove = e => { if (e.pointerType === 'touch' || quieto) return; const r = c.getBoundingClientRect(); c.style.animation = 'none'; c.style.setProperty('--rx', (e.clientX - r.left) / r.width * 2 - 1); c.style.setProperty('--ry', (e.clientY - r.top) / r.height * 2 - 1); };
      c.onpointerleave = () => { c.style.setProperty('--rx', 0); c.style.setProperty('--ry', 0); }; return c; }));
    ls.replaceChildren(...sps.map((s, i) => { const li = el('li'), d = el('div'); d.append(el('b', '', s.n), el('small', '', `${s.p}, ${s.e.toLowerCase()}`));
      const b = (n, l, f) => { const x = el('button'); x.type = 'button'; x.innerHTML = ico(n); x.setAttribute('aria-label', `${l} ${s.n}`); x.onclick = f; return x; };
      li.append(d, b('lapiz', 'Editar', () => { edita = i; ['n', 'r', 'p', 'e'].forEach(k => $('#sp-' + k).value = s[k]); $('#sp-ok').textContent = 'Guardar cambios'; $('#sp-no').hidden = false; $('#sp-n').focus(); }),
        b('basura', 'Quitar a', () => { const [q] = sps.splice(i, 1); limpia(); guarda(); pinta(-1); avisa(`${q.n} ya no aparece en la web`, () => { sps.splice(i, 0, q); guarda(); pinta(i); }); })); return li; }));
  };
  let tav; const av = $('#aviso'), avisa = (t, deshace) => { av.replaceChildren(el('span', '', t)); if (deshace) { const b = el('button', '', 'Deshacer'); b.type = 'button'; b.onclick = () => { deshace(); av.classList.remove('on'); }; av.append(b); } av.classList.add('on'); clearTimeout(tav); tav = setTimeout(() => av.classList.remove('on'), 5000); };
  const limpia = () => { edita = -1; $('#f-sp').reset(); $('#sp-ok').textContent = 'Agregar speaker'; $('#sp-no').hidden = true; };
  $('#f-sp').onsubmit = e => { e.preventDefault(); const s = Object.fromEntries(['n', 'r', 'p', 'e'].map(k => [k, $('#sp-' + k).value.trim()])); if (!s.n || !s.r || !s.p) return;
    let i = edita; if (i >= 0) sps[i] = s; else { i = sps.findIndex(x => x.n === 'Próximo anuncio'); if (i < 0) i = sps.length; sps.splice(i, 0, s); }
    const ed = edita >= 0; limpia(); guarda(); pinta(i); tj.children[i].scrollIntoView({ block: 'center', inline: 'center', behavior: quieto ? 'auto' : 'smooth' }); avisa(ed ? 'Cambios publicados' : `${s.n} ya está en la web`); };
  $('#sp-no').onclick = limpia; $('#sp-reset').onclick = () => { const a = sps; sps = orig(); limpia(); guarda(); pinta(); avisa('Lista original restablecida', () => { sps = a; guarda(); pinta(); }); };
  const pn = $('#panel'), abrePanel = s => { pn.classList.toggle('on', s); pn.inert = !s; if (s) { $('#speakers').scrollIntoView(); setTimeout(() => $('#sp-n').focus({ preventScroll: true }), 300); } else $('#abrir-panel').focus({ preventScroll: true }); };
  $('#abrir-panel').onclick = () => abrePanel(true); $('#cerrar-panel').onclick = () => abrePanel(false);
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (pn.classList.contains('on')) abrePanel(false); if (menu.classList.contains('on')) abre(false); } }); pinta();

  // Agenda editable
  const agCarga = () => { const a = ag[+$('#ag-d').value]; $('#ag-t').value = a.t; a.s.forEach((x, i) => { $('#ag-' + i).value = x; }); };
  const agGuarda = t => { try { localStorage.setItem(KA, JSON.stringify(ag)); } catch {} dia(+$('#ag-d').value); $('#dias').scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' }); avisa(t); };
  $('#ag-d').onchange = () => { agCarga(); dia(+$('#ag-d').value); }; $('#f-ag').onsubmit = e => { e.preventDefault(); ag[+$('#ag-d').value] = { t: $('#ag-t').value.trim(), s: [0, 1, 2, 3].map(i => $('#ag-' + i).value.trim()) }; agGuarda('Agenda publicada'); };
  $('#ag-r').onclick = () => { ag = agBase(); agCarga(); agGuarda('Agenda original restablecida'); }; agCarga();
  $('#pes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.t === 'ag'; $('#f-ag').hidden = !a; $('#f-sp').hidden = $('#lista-sp').hidden = $('#sp-reset').hidden = a; $(a ? '#programa .dias' : '#speakers').scrollIntoView({ block: a ? 'center' : 'start' }); });

  // Aranceles
  const el3 = { prog: 'st', modo: 'presencial', tar: 'temprana' }, pm = $('#p-monto'); pm._v = 510;
  const notas = { temprana: 'Del 18 de enero al 12 de marzo.', regular: 'Del 13 de marzo al 23 de abril.', especial: 'Para la Red ST-Prodem, workshops y grupos de profesionales.' };
  const nombre = () => (el3.prog === 'st' ? '16ST-Prodem ' : 'DEEI 7.0 ') + (el3.modo === 'virtual' ? 'virtual' : el3.prog === 'st' ? 'presencial' : 'híbrido');
  const pastilla = g => { const b = g.querySelector('[aria-pressed=true]'), p = g.querySelector('.pas'); p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft}px)`; };
  const precio = () => { const deei = el3.prog === 'deei'; $('[data-g=modo] [data-v=presencial]').textContent = deei ? 'Híbrida' : 'Presencial'; $('[data-g=tar] [data-v=temprana]').textContent = deei ? 'Beca 7.º año' : 'Temprana';
    $('#p-tit').textContent = nombre(); cuentaA(pm, pm._v, D.aranceles[el3.prog][el3.modo][el3.tar], 900); pm._v = D.aranceles[el3.prog][el3.modo][el3.tar];
    $('#p-nota').textContent = deei && el3.tar === 'temprana' ? 'Beca por la séptima edición del certificado.' : deei && el3.tar === 'regular' ? 'Incluye el seminario y los módulos de profundización virtuales.' : notas[el3.tar] + (el3.modo === 'presencial' && !deei ? ' Incluye materiales, almuerzos y cócteles.' : ''); };
  $$('.sel').forEach(g => { g.prepend(el('i', 'pas')); g.onclick = e => { const b = e.target.closest('button'); if (!b) return; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (g.dataset.g) { el3[g.dataset.g] = b.dataset.v; precio(); } $$('.sel').forEach(pastilla); }; new ResizeObserver(() => pastilla(g)).observe(g); }); precio();

  // Certificado
  const as = $('#asis'), dp = $('#diploma'); $('#dip-hilos').innerHTML = Array.from({ length: 24 }, (_, i) => `<path pathLength="1" d="M-10 ${70 + i * 9} C 120 ${10 + i * 14}, 260 ${230 - i * 3}, 430 ${20 + i * 11}" opacity="${i % 3 ? .3 : .8}"/>`).join('');
  as.oninput = () => { const v = +as.value; as.style.setProperty('--w', v + '%'); dp.style.setProperty('--a', v / 100); $('#asis-o').textContent = v + ' %'; dp.classList.toggle('listo', v >= 75); $('#asis-m').textContent = v >= 75 ? 'Listo: cumples el mínimo y tu certificado queda habilitado.' : `Te falta ${75 - v} % de asistencia para habilitarlo.`; }; as.oninput();

  $('#faq').innerHTML = D.faq.map(([p, r], i) => `<details name="faq"${i ? '' : ' open'}><summary>${p}</summary><p>${r}</p></details>`).join('');

  // Postulación simulada
  const dg = $('#d-post'), po = $('#post'); let reloj = [];
  const cierra = () => { reloj.forEach(clearTimeout); reloj = []; dg.close(); };
  dg.querySelector('.cerrar').onclick = cierra; dg.onclick = e => { if (e.target === dg) cierra(); }; dg.oncancel = () => reloj.forEach(clearTimeout);
  const paso1 = () => { po.innerHTML = `<h2 id="post-t">Postula en un minuto</h2><p>Elegiste <b id="po-op"></b>. Esta es una demostración: nada se envía.</p><form id="f-po"><label>Nombre completo<input id="po-n" required maxlength="40" autocomplete="off"></label><div class="fila"><label>País<select id="po-p">${D.paises.map(p => `<option>${p[0]}</option>`).join('')}<option>Otro</option></select></label><label>Perfil<select id="po-f"><option>Universidad o centro de innovación</option><option>Incubadora o aceleradora</option><option>Financiamiento o gobierno</option><option>Emprendimiento o consultoría</option></select></label></div><button class="btn">Enviar postulación de prueba ${ico('flecha')}</button></form>`;
    $('#po-op').textContent = `${nombre()}, USD ${D.aranceles[el3.prog][el3.modo][el3.tar].toLocaleString('es-PE')}`; $('#po-p').value = 'Perú'; $('#f-po').onsubmit = e => { e.preventDefault(); const n = $('#po-n').value.trim(); if (n) paso2(n, $('#po-p').value); }; };
  const paso2 = (n, p) => { po.innerHTML = `<h2 id="post-t">Así avanza tu postulación</h2><p>En la web real, cada paso llega por correo.</p><ol class="pista"><li>Postulación recibida</li><li>El Comité de Selección evalúa tu perfil</li><li>Postulación aceptada</li><li>Pago con tarjeta o transferencia, hasta 10 días hábiles después</li></ol><button class="btn" id="po-pago" disabled hidden>Simular el pago ${ico('flecha')}</button>`;
    const l = [...po.querySelectorAll('li')]; [0, 1, 2].forEach(i => reloj.push(setTimeout(() => { l[i].classList.add('ya'); if (i === 2) { const b = $('#po-pago'); b.hidden = b.disabled = false; b.focus(); } }, 350 + i * 950)));
    $('#po-pago').onclick = () => { l[3].classList.add('ya'); reloj.push(setTimeout(() => paso3(n, p), 800)); }; };
  const paso3 = (n, p) => { po.innerHTML = `<h2 id="post-t">Tu vacante está reservada</h2><div class="credencial">${`<svg viewBox="0 0 400 250" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<path d="M-10 ${20 + i * 14} C 110 ${-30 + i * 22}, 260 ${200 - i * 4}, 410 ${10 + i * 16}"/>`).join('')}</svg>`}<b>16ST PRODEM</b><strong id="cr-n"></strong><span id="cr-p"></span></div><p>Credencial de demostración. Cada participante recibiría la suya para compartir en redes.</p><button class="btn" type="button" id="cr-ok">Volver a la web</button>`;
    $('#cr-n').textContent = n; $('#cr-p').textContent = `${p}. ${nombre()}`; $('#cr-ok').onclick = cierra; };
  $$('[data-propuesta]').forEach(b => b.onclick = () => { const c = b.dataset.propuesta === 'Concurso'; po.innerHTML = `<h2 id="post-t">${c ? 'Presenta tu propuesta' : 'Propón un workshop'}</h2><p>Hasta el 29 de marzo. Esta es una demostración: nada se envía.</p><form id="f-pr"><label>Título<input id="pr-t" required maxlength="90" autocomplete="off"></label><label>${c ? 'Categoría' : 'Modalidad'}<select id="pr-c">${(c ? ['Experiencia aleccionadora', 'Propuesta innovadora', 'Investigación reciente'] : ['Presencial', 'Virtual']).map(x => `<option>${x}</option>`).join('')}</select></label><button class="btn">Enviar de prueba ${ico('flecha')}</button></form>`;
    $('#f-pr').onsubmit = e => { e.preventDefault(); cierra(); avisa('Propuesta de prueba registrada'); }; dg.showModal(); });
  $$('[data-postular]').forEach(b => b.onclick = () => { abre(false); paso1(); dg.showModal(); });
}
