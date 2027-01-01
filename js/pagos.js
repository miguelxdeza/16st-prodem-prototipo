// Cómo se genera cada pago: simulación en dos pantallas (organización y participante). No procesa dinero real.
{
  const $ = s => document.querySelector(s), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`, usd = n => 'USD ' + n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const D = window.DATOS, lista = D.postulantes.map(p => ({ ...p }));
  const monto = p => D.aranceles[p.prog][p.modo][p.tar], prog = p => (p.prog === 'st' ? '16ST-Prodem ' : 'DEEI 7.0 ') + (p.modo === 'virtual' ? 'virtual' : p.prog === 'st' ? 'presencial' : 'híbrido');
  const P = lista[0], M = monto(P), com = M * .04, igv = com * .18;
  let paso = -1, medio = 'tarjeta', auto = !quieto, reloj = 0, visto = false;
  const pasos = [
    ['ok', 'Aceptación', 'El Comité aprueba y el sistema calcula el arancel según programa, modalidad, tarifa y moneda.'],
    ['enlace', 'Enlace único', 'Se crea un enlace personal con monto fijo y vencimiento de 10 días hábiles.'],
    ['correo', 'Correo', 'La persona recibe el enlace. Si no paga, le llegan recordatorios automáticos.'],
    ['tarjeta', 'Pago', 'Elige tarjeta, transferencia o, si paga en soles, billetera digital. Los datos de la tarjeta los ve solo la pasarela.'],
    ['escudo', 'Verificación', 'El banco autoriza y la pasarela avisa a la web con una notificación firmada.'],
    ['ticket', 'Confirmación', 'La vacante queda reservada, sale el comprobante y el panel se actualiza solo.']
  ];
  const ruta = $('#pg-ruta');
  ruta.innerHTML = `<div class="pg-hilo"><i></i></div>` + pasos.map(([i, t], n) => `<button type="button" data-n="${n}"><span>${ico(i)}</span><b>${t}</b></button>`).join('');
  const tel = $('#pg-tel'), org = $('#pg-lista'), det = $('#pg-det'), txt = $('#pg-txt');
  const estado = () => ['Aceptada', 'Enlace creado', 'Enlace enviado', 'Pagando', 'Verificando', 'Pagado'][paso];
  const clase = e => ({ Pagado: 'bien', 'En evaluación': 'gris', Aceptada: 'rosa' }[e] || 'rojo');
  const codigo = '<span class="pg-cod">pago.16st-prodem.ejemplo/<b>a7k-92f</b></span>';
  const pantallas = [
    () => `<div class="t-centro"><div class="t-ic late">${ico('correo')}</div><h4>Tu postulación fue aceptada</h4><p>Estamos preparando tu enlace de pago.</p></div>`,
    () => `<div class="t-centro"><div class="t-ic gira">${ico('enlace')}</div><h4>Generando tu enlace</h4><div class="t-barra"><i></i></div><p>${prog(P)}</p></div>`,
    () => `<div class="t-correo"><small>Organización 16ST-Prodem</small><h4>Reserva tu vacante</h4><p>Hola, ${P.n.split(' ')[0]}. Tu perfil fue aceptado.</p><div class="t-monto"><span>${prog(P)}</span><b>${usd(M)}</b></div><p>Tienes 10 días hábiles para pagar.</p><button type="button" class="btn" data-av>Pagar ahora ${ico('flecha')}</button></div>`,
    () => `<div class="t-pago"><small>Pasarela segura (simulación)</small><b class="t-grande">${usd(M)}</b><div class="t-medios"><button type="button" data-m="tarjeta" aria-pressed="${medio === 'tarjeta'}">${ico('tarjeta')}Tarjeta</button><button type="button" data-m="transferencia" aria-pressed="${medio === 'transferencia'}">${ico('edificio')}Transferencia</button></div>${medio === 'tarjeta' ? `<div class="t-card"><i></i><span>Tarjeta de ejemplo</span><b>•••• •••• •••• 0000</b></div>` : `<div class="t-trans"><p>Los datos de la cuenta los define la organización. Se sube la constancia y el equipo la valida desde el panel.</p><span>Referencia: 16ST-A7K92F</span></div>`}<button type="button" class="btn" data-av>${medio === 'tarjeta' ? 'Simular el pago' : 'Simular la transferencia'}</button></div>`,
    () => `<div class="t-centro"><div class="t-radar"><i></i><i></i><i></i>${ico('escudo')}</div><h4>${medio === 'tarjeta' ? 'Autorizando con el banco' : 'Validando la constancia'}</h4><p>No cierres esta pantalla.</p></div>`,
    () => `<div class="t-centro t-ok"><div class="t-check"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/><path d="m24 41 11 12 22-25"/></svg></div><h4>Pago confirmado</h4><b class="t-grande">${usd(M)}</b><div class="t-recibo"><p><span>Participante</span>${P.n}</p><p><span>Programa</span>${prog(P)}</p><p><span>Operación</span>A7K-92F</p></div></div>`
  ];
  const pintaOrg = () => {
    if (paso >= 0) P.e = estado();
    org.innerHTML = lista.map((p, i) => `<li class="${i ? '' : 'foco'}"><span class="av">${p.n.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><div><b>${p.n}</b><small>${p.p}, ${prog(p)}</small></div><em>${monto(p).toLocaleString('es-PE')}</em><span class="es ${clase(p.e)}">${p.e}</span></li>`).join('');
    const pag = lista.filter(p => p.e === 'Pagado'); $('#pg-rec').textContent = usd(pag.reduce((a, p) => a + monto(p), 0)); $('#pg-num').textContent = `${pag.length} de ${lista.length}`;
  };
  const detalle = [
    () => `<div class="fx"><span>${P.prog === 'st' ? '16ST-Prodem' : 'DEEI'}</span><i>+</i><span>${P.modo === 'virtual' ? 'Virtual' : 'Presencial'}</span><i>+</i><span>Tarifa ${P.tar}</span><i>=</i><b>${usd(M)}</b></div>`,
    () => `<div class="fx">${codigo}<span>Un solo uso</span><span>Vence en 10 días hábiles</span></div>`,
    () => `<div class="fx"><span>Aviso hoy</span><i>→</i><span>Recordatorio día 5</span><i>→</i><span>Último aviso día 9</span><i>→</i><span>Vacante liberada si vence</span></div>`,
    () => `<div class="fx"><span>${medio === 'tarjeta' ? 'Visa o Mastercard' : 'Transferencia bancaria'}</span><span>La web no guarda datos de tarjetas</span></div>`,
    () => `<div class="fx"><span>${medio === 'tarjeta' ? 'Banco' : 'Constancia'}</span><i>→</i><span>${medio === 'tarjeta' ? 'Pasarela' : 'Equipo organizador'}</span><i>→</i><span>Firma verificada</span><i>→</i><b>Web</b></div>`,
    () => medio === 'tarjeta' ? `<div class="fx neto"><p><span>Arancel</span>${usd(M)}</p><p><span>Comisión referencial, 4 %</span>- ${usd(com)}</p><p><span>IGV de la comisión</span>- ${usd(igv)}</p><p class="tot"><span>Abono estimado a la organización</span><b>${usd(M - com - igv)}</b></p></div>` : `<div class="fx neto"><p><span>Arancel recibido</span>${usd(M)}</p><p class="tot"><span>Sin comisión de pasarela; el banco puede cobrar la suya</span><b>${usd(M)}</b></p></div>`
  ];
  const ir = (n, manual) => {
    clearTimeout(reloj); paso = (n + 6) % 6; if (manual) { auto = false; boton(); }
    ruta.style.setProperty('--k', paso / 5);
    [...ruta.querySelectorAll('button')].forEach((b, i) => { b.classList.toggle('ya', i <= paso); b.classList.toggle('on', i === paso); b.setAttribute('aria-current', i === paso ? 'step' : 'false'); });
    txt.replaceChildren(Object.assign(document.createElement('p'), { textContent: pasos[paso][2] }));
    tel.innerHTML = pantallas[paso](); det.innerHTML = detalle[paso](); pintaOrg();
    const h = $('#pg-pulso'); h.classList.remove('va', 'vuelve'); void h.getBoundingClientRect(); h.classList.add(paso === 3 || paso === 4 || paso === 5 ? 'vuelve' : 'va');
    if (auto && visto) reloj = setTimeout(() => ir(paso + 1), [2900, 2900, 3400, 3400, 2700, 5200][paso]);
  };
  const bt = $('#pg-auto'), boton = () => { bt.textContent = auto ? 'Pausar' : 'Reproducir'; };
  bt.onclick = () => { auto = !auto; boton(); auto ? ir(paso === 5 ? 0 : paso + 1) : clearTimeout(reloj); };
  $('#pg-sig').onclick = () => ir(paso + 1, true);
  ruta.onclick = e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.n, true); };
  tel.onclick = e => { const m = e.target.closest('[data-m]'); if (m) { medio = m.dataset.m; ir(3, true); return; } if (e.target.closest('[data-av]')) { ir(paso + 1, true); if (paso === 4) reloj = setTimeout(() => ir(5, true), 2200); } };
  $('#pg-csv').onclick = () => { const q = s => `"${String(s).replace(/"/g, '""')}"`, c = '\ufeff' + [['Nombre', 'País', 'Programa', 'Monto USD', 'Estado'], ...lista.map(p => [p.n, p.p, prog(p), monto(p), p.e])].map(f => f.map(q).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([c], { type: 'text/csv' })); a.download = 'postulantes-ejemplo.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  boton(); ir(0);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; clearTimeout(reloj); if (visto && auto) reloj = setTimeout(() => ir(paso + 1), 1800); }, { threshold: .3 }).observe($('.pg'));
}
