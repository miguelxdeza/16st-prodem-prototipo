// Panel de la organización: evaluación, pagos y actividad. Simulación en memoria; no envía correos ni cobra.
{
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TC = 3.4, CUPO = 12, HOY = new Date(2027, 0, 25), COM = .04 * 1.18; // tipo de cambio, cupos y comisión de ejemplo
  const fecha = d => d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
  const habiles = (d, n) => { const r = new Date(d); while (n) { r.setDate(r.getDate() + 1); if (r.getDay() % 6) n--; } return r; };
  const din = (n, m) => (m === 'PEN' ? 'S/ ' : 'USD ') + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const base = () => [
    ['Valeria', 'Colombia', 'Universidad de ejemplo', 'Coordina la incubadora', 'st', 'presencial', 'temprana', 'Por evaluar', 'USD', 'Acompaño a 30 equipos al año y quiero comparar mi metodología con la de otros países.'],
    ['Bruno', 'Brasil', 'Aceleradora de ejemplo', 'Dirige programas', 'st', 'presencial', 'temprana', 'Por evaluar', 'USD', 'Busco alianzas con incubadoras andinas para un programa conjunto.'],
    ['Lucía', 'Perú', 'Municipalidad de ejemplo', 'Gestiona desarrollo económico', 'st', 'presencial', 'temprana', 'Por evaluar', 'PEN', 'Queremos diseñar un fondo local para emprendimientos.'],
    ['Andrés', 'Ecuador', 'Cámara de ejemplo', 'Analista', 'st', 'virtual', 'temprana', 'Observada', 'USD', 'Me interesa el eje de organizaciones de soporte.'],
    ['Mateo', 'Chile', 'Fondo de ejemplo', 'Gerente de inversión', 'deei', 'presencial', 'temprana', 'Pagada', 'USD', 'Quiero completar la certificación DEEI.'],
    ['Camila', 'México', 'Universidad de ejemplo', 'Docente', 'st', 'virtual', 'temprana', 'Pagada', 'USD', 'Enseño emprendimiento y actualizo mi curso.'],
    ['Diego', 'Perú', 'Incubadora de ejemplo', 'Mentor', 'st', 'virtual', 'especial', 'Pagada', 'PEN', 'Participé en la edición anterior.'],
    ['Sofía', 'Argentina', 'Red de ejemplo', 'Consultora', 'st', 'presencial', 'especial', 'Aceptada', 'USD', 'Vuelvo con un caso para el concurso.']
  ].map(([n, pais, inst, cargo, prog, modo, tar, e, mon, mot], i) => ({ id: i, cod: '16ST-' + (1042 + i * 7), n: n + ' Ejemplo', pais, inst, cargo, prog, modo, tar, e, mon, mot,
    env: new Date(2027, 0, 18 + i % 5), vence: ['Aceptada', 'Pagada'].includes(e) ? habiles(new Date(2027, 0, 21), 10) : null,
    medio: e === 'Pagada' ? (mon === 'PEN' ? 'Yape' : i === 5 ? 'Transferencia' : 'Tarjeta Visa') : '', conc: i === 4, cert: ['CERT-7Q4M', 'CERT-K2VA', 'CERT-9XRD', 'CERT-H5TN', 'CERT-3WLE', 'CERT-P8ZC', 'CERT-6JYB', 'CERT-R4GU'][i], emi: false }));
  // Asistencia de ejemplo: 16 sesiones, 4 por día; la última queda por registrar.
  const NS = 16, asiBase = () => [13, 14, 9, 0, 15, 13, 11, 12].map(k => Array.from({ length: NS }, (_, j) => j < k));
  let L, log, A, ses = 15, vista = 'post', filtro = 'Todas', busca = '', rol = 'admin';
  const ROL = { admin: 'Evalúa, gestiona pagos y ve toda la actividad.', comite: 'Evalúa postulaciones. No ve los pagos.', finanzas: 'Concilia pagos y emite constancias. No evalúa.', puerta: 'Registra asistencia y emite certificados. No ve pagos ni evaluaciones.' };
  const QUIEN = { admin: 'Administración', comite: 'Comité de Selección', finanzas: 'Finanzas', puerta: 'Acreditación' };
  const puede = a => rol === 'admin' || rol === { evaluar: 'comite', pagos: 'finanzas', asis: 'puerta' }[a];
  const usd = p => window.DATOS.aranceles[p.prog][p.modo][p.tar], monto = p => p.mon === 'PEN' ? usd(p) * TC : usd(p);
  const comi = p => p.medio === 'Transferencia' ? 0 : monto(p) * COM;
  const prog = p => p.prog === 'st' ? '16ST ' + p.modo : 'DEEI ' + (p.modo === 'virtual' ? 'virtual' : 'híbrido');
  const clase = e => ({ 'Por evaluar': 'rojo', Observada: 'amb', Aceptada: 'rosa', Pagada: 'ok' }[e] || '');
  const sello = e => `<span class="es ${clase(e)}">${e}</span>`;
  const anota = (t, q = QUIEN[rol]) => log.unshift([new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }), t, q]);
  const aviso = t => { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 3600); };
  const ocupa = () => L.filter(p => p.modo === 'presencial' && ['Aceptada', 'Pagada'].includes(p.e)).length;
  const reinicia = () => { L = base(); A = asiBase(); log = [['22 ene, 17:10', 'Pago de Mateo Ejemplo conciliado con el depósito', 'Finanzas'], ['22 ene, 11:32', 'Pago confirmado de Mateo Ejemplo', 'Pasarela'], ['21 ene, 16:05', 'Postulación de Andrés Ejemplo observada: falta constancia laboral', 'Comité de Selección'], ['21 ene, 15:48', 'Postulación de Sofía Ejemplo aceptada, enlace de pago enviado', 'Comité de Selección']]; };

  const vistas = {
    post: ['Postulaciones', () => {
      const c = e => L.filter(p => p.e === e).length, o = ocupa();
      const f = L.filter(p => (filtro === 'Todas' || p.e === filtro) && (p.n + p.pais + p.inst + p.cod).toLowerCase().includes(busca.toLowerCase()));
      return `<div class="kpi"><p>Recibidas<b>${L.length}</b></p><p>Por evaluar<b>${c('Por evaluar')}</b></p><p>Esperan pago<b>${c('Aceptada')}</b></p><p>Inscritas<b>${c('Pagada')}</b></p><p>Cupos presenciales<b>${o} de ${CUPO}</b><span class="barra"><i style="width:${o / CUPO * 100}%"></i></span></p></div>
      <div class="filtros">${['Todas', 'Por evaluar', 'Observada', 'Aceptada', 'Pagada', 'Rechazada'].map(x => `<button type="button" data-f="${x}" aria-pressed="${x === filtro}">${x === 'Todas' ? x : x === 'Por evaluar' ? x : x + 's'}</button>`).join('')}<input id="busca" type="search" placeholder="Buscar persona o país" aria-label="Buscar persona o país" value="${esc(busca)}"></div>
      <div class="tabla"><table><thead><tr><th>Persona</th><th>Institución</th><th>Programa</th><th>Recibida</th><th>Estado</th><th></th></tr></thead><tbody>${f.map(p => `<tr><td><b>${p.n}</b><small>${p.pais}, ${p.cod}</small></td><td>${p.inst}<small>${p.cargo}</small></td><td>${prog(p)}<small>Tarifa ${p.tar}</small></td><td>${fecha(p.env)}</td><td>${sello(p.e)}</td><td><button type="button" class="ver" data-ver="${p.id}">${p.e === 'Por evaluar' && puede('evaluar') ? 'Evaluar' : 'Ver ficha'}</button></td></tr>`).join('') || '<tr><td colspan="6" class="vacio">Ninguna postulación coincide con la búsqueda.</td></tr>'}</tbody></table></div>`;
    }],
    pagos: ['Pagos y conciliación', () => {
      const P = L.filter(p => p.e === 'Pagada'), s = m => P.filter(p => p.mon === m).reduce((a, p) => a + monto(p), 0), por = P.filter(p => !p.conc).length;
      return `<div class="kpi"><p>Cobrado en dólares<b>${din(s('USD'), 'USD')}</b></p><p>Cobrado en soles<b>${din(s('PEN'), 'PEN')}</b></p><p>Pagos confirmados<b>${P.length}</b></p><p>Por conciliar<b>${por}</b></p></div>
      <div class="tabla"><table><thead><tr><th>Persona</th><th>Medio</th><th class="num">Cobrado</th><th class="num">Comisión</th><th class="num">Abono esperado</th><th>Banco</th><th></th></tr></thead><tbody>${P.map(p => `<tr><td><b>${p.n}</b><small>${prog(p)}</small></td><td>${p.medio}</td><td class="num">${din(monto(p), p.mon)}</td><td class="num">${din(comi(p), p.mon)}</td><td class="num"><b>${din(monto(p) - comi(p), p.mon)}</b></td><td>${p.conc ? '<span class="es ok">Conciliado</span>' : `<button type="button" class="ver" data-conc="${p.id}">Marcar depósito</button>`}</td><td><button type="button" class="ver" data-rec="${p.id}">Constancia</button></td></tr>`).join('')}</tbody></table></div>`;
    }],
    asis: ['Asistencia y certificados', () => {
      const G = L.filter(p => [0, 1, 2, 4, 5, 6, 7].includes(p.id)), pc = p => Math.round(A[p.id].filter(Boolean).length / NS * 100), hab = G.filter(p => pc(p) >= 75).length;
      return `<div class="kpi"><p>Participantes<b>${G.length}</b></p><p>Presentes en esta sesión<b>${G.filter(p => A[p.id][ses]).length}</b></p><p>Cumplen el 75 %<b>${hab}</b></p><p>Certificados emitidos<b>${G.filter(p => p.emi).length}</b></p></div>
      <div class="sesiones"><label for="ses">Sesión</label><select id="ses">${Array.from({ length: NS }, (_, j) => `<option value="${j}"${j === ses ? ' selected' : ''}>${['Martes 18', 'Miércoles 19', 'Jueves 20', 'Viernes 21'][j / 4 | 0]}, sesión ${j % 4 + 1}</option>`).join('')}</select><p>El certificado pide 12 de 16 sesiones de ejemplo</p></div>
      <div class="tabla"><table><thead><tr><th>Persona</th><th>Programa</th><th>Asistencia acumulada</th><th>Esta sesión</th><th>Certificado</th></tr></thead><tbody>${G.map(p => { const v = pc(p), ok = v >= 75; return `<tr><td><b>${p.n}</b><small>${p.pais}</small></td><td>${prog(p)}</td><td><span class="asis"><span class="barra ${ok ? 'ok' : ''}"><i style="width:${v}%"></i></span>${v} %</span></td><td>${A[p.id][ses] ? '<span class="es ok">Presente</span>' : `<button type="button" class="ver" data-pres="${p.id}">${p.modo === 'virtual' ? 'Registrar conexión' : 'Registrar ingreso'}</button>`}</td><td>${ok ? `<button type="button" class="ver" data-cert="${p.id}">${p.emi ? 'Ver certificado' : 'Emitir'}</button>` : (f => `<span class="es">${f === 1 ? 'Le falta 1 sesión' : `Le faltan ${f} sesiones`}</span>`)(Math.ceil(NS * .75) - A[p.id].filter(Boolean).length)}</td></tr>`; }).join('')}</tbody></table></div>`;
    }],
    log: ['Registro de actividad', () => `<ul class="log">${log.map(([t, x, q]) => `<li><time>${t}</time><b>${esc(x)}</b><span>${q}</span></li>`).join('')}</ul>`]
  };
  const pinta = () => {
    if (rol === 'puerta' && vista !== 'asis') vista = 'asis'; else if (['pagos', 'asis'].includes(vista) && !puede(vista)) vista = 'post';
    $('#nav').innerHTML = [['post', 'Postulaciones', L.filter(p => p.e === 'Por evaluar').length], ['pagos', 'Pagos', ''], ['asis', 'Asistencia', ''], ['log', 'Actividad', '']].map(([k, t, n]) => `<button type="button" data-v="${k}" ${k === vista ? 'aria-current="page"' : ''} ${(['pagos', 'asis'].includes(k) && !puede(k)) || (rol === 'puerta' && k !== 'asis') ? 'disabled' : ''}>${t}<span>${n || ''}</span></button>`).join('');
    $('#hoy').textContent = vista === 'asis' ? '21 de mayo de 2027' : '25 de enero de 2027'; $('#tit').textContent = vistas[vista][0]; $('#vista').innerHTML = vistas[vista][1](); $('#rol-txt').textContent = ROL[rol]; $('#csv').hidden = ['log', 'asis'].includes(vista);
  };
  const D = $('#ficha');
  const abre = h => { D.innerHTML = h; if (!D.open) D.showModal(); D.scrollTop = 0; };
  const cab = (p, t) => `<header><div><h2 id="f-nom">${t}</h2>${p ? sello(p.e) : ''}</div><button type="button" class="x no-imp" data-x>Cerrar</button></header>`;
  const ficha = p => abre(`<div class="f">${cab(p, p.n)}
    <dl><dt>Código</dt><dd>${p.cod}</dd><dt>País</dt><dd>${p.pais}</dd><dt>Institución</dt><dd>${p.inst}</dd><dt>Función</dt><dd>${p.cargo}</dd><dt>Programa</dt><dd>${prog(p)}, tarifa ${p.tar}</dd></dl>
    <div><h3>Por qué quiere participar</h3><p>${p.mot}</p></div>${p.nota ? `<div><h3>Nota del Comité</h3><p>${esc(p.nota)}</p></div>` : ''}
    <div class="caja"><p>Arancel calculado</p><p class="m">${din(monto(p), p.mon)}</p>${p.mon === 'PEN' ? `<p>Equivale a ${din(usd(p), 'USD')} con tipo de cambio de ejemplo ${TC.toFixed(2)}</p>` : ''}${p.vence && p.e === 'Aceptada' ? `<p class="enl">pago.16st-prodem.ejemplo/${p.cod.slice(5)}-k92f</p><p>Vence el ${fecha(p.vence)}</p>` : ''}</div>
    ${['Por evaluar', 'Observada'].includes(p.e) ? puede('evaluar') ? `<label>Comentario, se envía si observas o rechazas<textarea id="nota" rows="3"></textarea></label><div class="acc"><button type="button" class="btn" data-ev="Aceptada">Aceptar y enviar enlace</button><button type="button" class="btn claro" data-ev="Observada">Observar</button><button type="button" class="btn claro" data-ev="Rechazada">Rechazar</button></div>` : '<p>Tu rol puede ver esta ficha, pero no evaluarla.</p>' : ''}
    ${p.e === 'Aceptada' && puede('pagos') ? `<div class="acc"><button type="button" class="btn osc" data-pago="${p.id}">Simular pago del participante</button><button type="button" class="btn claro" data-pro="${p.id}">Ampliar 5 días hábiles</button></div>` : ''}
    ${p.e === 'Pagada' && puede('pagos') ? `<div class="acc"><button type="button" class="btn" data-rec="${p.id}">Ver constancia</button></div>` : ''}</div>`), act = { p: null };
  const recibo = p => abre(`<div class="f rec">${cab(null, '<span>16</span>ST PRODEM')}<div><h3>Constancia de pago</h3><p>Ejemplo sin valor tributario</p></div>
    <dl><dt>Participante</dt><dd>${p.n}</dd><dt>Concepto</dt><dd>${prog(p)}, tarifa ${p.tar}</dd><dt>Recibe</dt><dd>Razón social y RUC de la institución</dd><dt>Medio</dt><dd>${p.medio}</dd><dt>Operación</dt><dd>${p.cod}-A7K92F</dd><dt>Estado</dt><dd>Pago confirmado</dd></dl><div class="caja"><p>Importe recibido</p><p class="m">${din(monto(p), p.mon)}</p></div><div class="acc no-imp"><button type="button" class="btn" data-imp>Guardar en PDF</button></div></div>`);

  const diploma = p => abre(`<div class="f">${cab(null, 'Certificado')}<div class="dip"><svg class="hilos" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<path d="M-10 ${30 + i * 15} C 120 ${-20 + i * 20}, 260 ${230 - i * 6}, 410 ${20 + i * 17}"/>`).join('')}</svg><b>16ST PRODEM</b><span>Certificado de asistencia</span><strong>${p.n}</strong><span>${prog(p)}</span><div class="pie"><span>Arequipa, 18 al 21 de mayo de 2027<br>${p.cert}</span>${window.qrSvg(p.cert)}</div></div><p>Ejemplo sin valor oficial. El código QR abre la página que confirma si el certificado es válido.</p><div class="acc no-imp"><button type="button" class="btn" data-imp>Guardar en PDF</button></div></div>`);

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) { if (e.target === D) D.close(); return; }
    const d = b.dataset, p = L[d.ver ?? d.rec ?? d.conc ?? d.pago ?? d.pro ?? d.pres ?? d.cert];
    if (d.v) { vista = d.v; pinta(); } else if (d.f) { filtro = d.f; pinta(); }
    else if ('x' in d) D.close(); else if ('imp' in d) print();
    else if (d.ver) { act.p = p; ficha(p); } else if (d.rec) recibo(p);
    else if (d.pres) { A[p.id][ses] = true; anota(`Asistencia de ${p.n} registrada`); aviso('Asistencia registrada'); pinta(); }
    else if (d.cert) { if (!p.emi) { p.emi = true; anota(`Certificado ${p.cert} emitido para ${p.n}`); pinta(); } diploma(p); }
    else if (d.conc) { p.conc = true; anota(`Pago de ${p.n} conciliado con el depósito`); aviso('Depósito conciliado'); pinta(); }
    else if (d.pro) { p.vence = habiles(p.vence, 5); anota(`Plazo de ${p.n} ampliado al ${fecha(p.vence)}`); aviso('Plazo ampliado'); ficha(p); }
    else if (d.pago) { p.e = 'Pagada'; p.medio = p.mon === 'PEN' ? 'Yape' : 'Tarjeta Visa'; anota(`Pago confirmado de ${p.n}`, 'Pasarela'); aviso('Pago confirmado. La vacante queda reservada.'); ficha(p); pinta(); }
    else if (d.ev) {
      const q = act.p, n = $('#nota').value.trim();
      if (d.ev !== 'Aceptada' && !n) { aviso('Escribe un comentario para la persona'); $('#nota').focus(); return; }
      if (d.ev === 'Aceptada' && q.modo === 'presencial' && ocupa() >= CUPO) { aviso('No quedan cupos presenciales'); return; }
      q.e = d.ev; q.nota = n; if (d.ev === 'Aceptada') q.vence = habiles(HOY, 10);
      anota(`Postulación de ${q.n} ${d.ev.toLowerCase()}${d.ev === 'Aceptada' ? ', enlace de pago enviado' : ': ' + n}`);
      aviso(d.ev === 'Aceptada' ? 'Aceptada. Se enviaría el enlace de pago por correo.' : 'Guardado. Se enviaría el aviso por correo.'); ficha(q); pinta();
    } else if (b.id === 'reinicia') { reinicia(); filtro = 'Todas'; busca = ''; pinta(); aviso('Demostración reiniciada'); }
    else if (b.id === 'csv') {
      const P = vista === 'pagos', f = P ? [['Nombre', 'Programa', 'Medio', 'Moneda', 'Cobrado', 'Comisión', 'Abono', 'Conciliado'], ...L.filter(p => p.e === 'Pagada').map(p => [p.n, prog(p), p.medio, p.mon, monto(p).toFixed(2), comi(p).toFixed(2), (monto(p) - comi(p)).toFixed(2), p.conc ? 'Sí' : 'No'])]
        : [['Código', 'Nombre', 'País', 'Institución', 'Programa', 'Estado'], ...L.map(p => [p.cod, p.n, p.pais, p.inst, prog(p), p.e])];
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + f.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = P ? 'pagos-ejemplo.csv' : 'postulaciones-ejemplo.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });
  document.addEventListener('input', e => { if (e.target.id === 'busca') { busca = e.target.value; pinta(); const i = $('#busca'); i.focus(); i.setSelectionRange(busca.length, busca.length); } });
  document.addEventListener('change', e => { if (e.target.id === 'ses') { ses = +e.target.value; pinta(); } });
  $('#rol').onchange = e => { rol = e.target.value; D.open && D.close(); pinta(); };
  reinicia(); pinta();
}
