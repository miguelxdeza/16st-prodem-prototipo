// Contenido del evento. Fuente: Pack Informativo 16ST-Prodem (insumos/).
window.DATOS = {
  apertura: '2027-01-18T00:00:00-05:00',
  cierreTemprana: '2027-03-12T23:59:59-05:00',
  cierreRegular: '2027-04-23T23:59:59-05:00',
  evento: '2027-05-18T00:00:00-05:00',
  ejes: [
    ['Ecosistema, formación y emprendedores', 'Quiénes emprenden, cómo se forman y qué necesitan de su entorno.', 'brote'],
    ['Ecosistema y organizaciones de soporte', 'Incubadoras, aceleradoras, cámaras y universidades que acompañan.', 'manos'],
    ['Financiación de impacto y ecosistema peruano', 'Fondos, banca e inversión, con la mirada puesta en el país anfitrión.', 'moneda'],
    ['Política pública, articulación y gobernanza', 'Reglas, alianzas y coordinación para que el ecosistema siga creciendo.', 'edificio']
  ],
  momentos: [
    ['Apertura de la jornada', 'Una sesión introductoria presenta los conceptos y conecta los aprendizajes del día.', 'sol'],
    ['Conferencia internacional', 'Especialistas invitados analizan tendencias y herramientas para leer los cambios.', 'micro'],
    ['Panel de conversación', 'Emprendedores cuentan su experiencia y el apoyo que necesitaron.', 'voces'],
    ['Intercambio entre participantes', 'Tiempo para conocer colegas, comparar experiencias y buscar colaboraciones.', 'red']
  ],
  dias: [['Mar', '18'], ['Mié', '19'], ['Jue', '20'], ['Vie', '21']],
  speakers: [
    { n: 'Erik Stam', r: 'Universidad de Utrecht y asesor de la OCDE', p: 'Países Bajos', e: 'Confirmado' },
    { n: 'Hugo Kantis', r: 'Prodem y GEIAL. Director del ST-Prodem', p: 'Argentina', e: 'Confirmado' },
    { n: 'Próximo anuncio', r: 'Speaker internacional', p: 'Por anunciar', e: 'Por confirmar' },
    { n: 'Próximo anuncio', r: 'Ecosistema peruano', p: 'Perú', e: 'Por confirmar' }
  ],
  aranceles: {
    st: { virtual: { regular: 300, temprana: 250, especial: 240 }, presencial: { regular: 690, temprana: 510, especial: 485 } },
    deei: { virtual: { regular: 900, temprana: 495, especial: 450 }, presencial: { regular: 1590, temprana: 869, especial: 695 } }
  },
  // Personas de ejemplo para la simulación de pagos.
  postulantes: [
    { n: 'Valeria Ejemplo', p: 'Colombia', prog: 'st', modo: 'presencial', tar: 'temprana', e: 'En evaluación' },
    { n: 'Mateo Ejemplo', p: 'Chile', prog: 'deei', modo: 'presencial', tar: 'temprana', e: 'Pagado' },
    { n: 'Camila Ejemplo', p: 'México', prog: 'st', modo: 'virtual', tar: 'temprana', e: 'Pagado' },
    { n: 'Bruno Ejemplo', p: 'Brasil', prog: 'st', modo: 'presencial', tar: 'temprana', e: 'En evaluación' }
  ],
  // Países representados en el 15ST-Prodem (2026), según prodem.ungs.edu.ar. Coordenadas de sus capitales.
  paises: [
    ['Argentina', -58.4, -34.6], ['Brasil', -47.9, -15.8], ['Chile', -70.7, -33.4], ['Colombia', -74.1, 4.7],
    ['Costa Rica', -84.1, 9.9], ['Cuba', -82.4, 23.1], ['Ecuador', -78.5, -0.2], ['El Salvador', -89.2, 13.7],
    ['México', -99.1, 19.4], ['Rep. Dominicana', -69.9, 18.5], ['Panamá', -79.5, 9], ['Paraguay', -57.6, -25.3],
    ['Perú', -77, -12], ['Uruguay', -56.2, -34.9]
  ],
  arequipa: [-71.5, -16.4],
  faq: [
    ['¿Puedo participar sin viajar?', 'Sí. El seminario se puede cursar de forma presencial en Arequipa o en modalidad virtual, y ambas dan acceso al certificado.'],
    ['¿Pago al momento de postular?', 'No. Primero postulas y el Comité de Selección evalúa tu perfil. Si te aceptan, tienes 10 días hábiles para pagar y reservar tu vacante.'],
    ['¿Qué incluye el arancel presencial?', 'Actividades, materiales, pausas para café, almuerzos y los cócteles de bienvenida y clausura.'],
    ['¿Quién accede a la tarifa especial?', 'Quienes participaron en ediciones anteriores (Red ST-Prodem), en workshops o en grupos de profesionales. La organización confirma las condiciones.'],
    ['¿Cómo obtengo el certificado?', 'Participando en al menos el 75 % de las sesiones, tanto en modalidad presencial como virtual.'],
    ['¿Hasta cuándo puedo presentar una propuesta?', 'El concurso y los workshops reciben propuestas hasta el 29 de marzo. Debes estar inscrito en el 16ST-Prodem.'],
    ['¿Es seguro pagar en la web?', 'Sí. El cobro ocurre en la pasarela, así que la web nunca ve ni guarda los datos de tu tarjeta. También puedes pagar por transferencia bancaria.'],
    ['¿Qué pasa con mis datos personales?', 'Se usan solo para gestionar tu postulación. La web oficial publicará su aviso de privacidad según la Ley 29733.']
  ]
};
