import type { SurveyCopy } from './surveyCopy';

/** Survey page — Spanish (neutral international, formal "usted" register). */
export const es: SurveyCopy = {
  meta: {
    title: 'Encuesta Global de Benchmarking de Compensación — Participe | CryptoPayScale.io',
    description:
      'Únase a más de 150 organizaciones en la Encuesta Global de Benchmarking de Compensación de CryptoPayScale. Envíe sus datos una vez por ciclo y reciba gratis benchmarks calibrados de salario, bonos y rotación como participante completo y puntual.',
    ogTitle: 'Participe — Encuesta Global de Benchmarking de Compensación',
    ogDescription:
      'Envíe una vez por ciclo. Compárese todo el año. Los participantes completos y puntuales reciben resultados de mercado calibrados sin coste.',
    pageName: 'Encuesta Global de Benchmarking de Compensación — Invitación a participar',
    pageDescription:
      'Invitación a participar en la Encuesta Global de Benchmarking de Compensación de CryptoPayScale: recopilación trimestral de datos sobre salarios, bonos, movimiento de estructuras salariales, contratación y rotación, con resultados gratuitos para quienes envíen datos completos y a tiempo.',
  },
  chrome: {
    sections: {
      problem: 'Por qué',
      products: 'Productos',
      frontier: 'La Frontera',
      roadmap: 'Hoja de ruta',
      ecosystem: 'Ecosistema',
    },
    survey: 'Encuesta',
    jobBenchmark: 'Benchmark de puestos',
    openPlatform: 'Abrir la plataforma',
    menu: 'Menú',
    backToTop: 'Volver arriba',
    footerPreparedBy: 'Elaborado por',
    footerTagline: 'Estrategia y asesoría Web3',
  },
  languageLabel: 'Idioma',
  hero: {
    tag: 'Invitación a participar · Ciclos 2027',
    title: {
      lead: 'Encuesta Global de Benchmarking de Compensación — ',
      accent: 'envíe una vez, compárese todo el año',
      trail: '',
    },
    sub: 'Le invitamos a sumarse a las organizaciones que contribuyen a la Encuesta Global de Benchmarking de Compensación de CryptoPayScale. Los participantes completos y puntuales reciben resultados de mercado calibrados —salario, bonos, movimiento de estructuras y rotación— sin coste, a través de la plataforma en vivo y no de un informe estático.',
    ctaPrimary: 'Inscribirse para participar →',
    ctaSecondary: 'Ver qué cubre la encuesta',
    stats: {
      organizations: 'Organizaciones participantes',
      cycles: 'Ciclos de recopilación al año',
      sectors: 'Clústeres sectoriales cubiertos',
      cost: 'Coste para participantes completos y puntuales',
    },
  },
  about: {
    eyebrow: 'Sobre el estudio',
    title: 'Un benchmark continuo, no una foto anual',
    lede: 'Realizada cuatro veces al año, la encuesta ofrece a las organizaciones participantes una visión actual de los niveles salariales, la evolución de los salarios y la dinámica de la plantilla en la red de CryptoPayScale: HR Tech, fintech, Web3 y la economía digital en general. Como la recopilación es trimestral y los datos se actualizan a una fecha común, los participantes se comparan con el mercado tal como es hoy, no como era cuando cerró la encuesta del año pasado.',
    takeaway:
      'Todos los resultados de prácticas de mercado de CryptoPayScale están disponibles para los participantes, y son gratuitos para cualquier organización que realice un envío completo y puntual en un ciclo determinado.',
  },
  coverage: {
    eyebrow: 'Prácticas cubiertas',
    title: 'Qué mide la encuesta',
    lede: 'Ocho áreas de práctica, recopiladas por nivel de carrera —de Analista a Principal— y segmentadas por país, sector y tamaño de la organización.',
    practices: {
      salary: {
        title: 'Niveles de salario base',
        text: 'Rango de mercado por subnivel —mínimo–máximo, percentiles 25 a 75 y mediana— para cada puesto comparado.',
      },
      bonus: {
        title: 'Bonos y retribución variable',
        text: 'Valores de bono reales y objetivo y prácticas de porcentaje de bono, junto con la compensación total en efectivo.',
      },
      increases: {
        title: 'Presupuestos de incremento salarial',
        text: 'Incrementos generales y por mérito, reales y presupuestados, para el año en curso y el siguiente.',
      },
      structure: {
        title: 'Movimiento de estructuras salariales',
        text: 'Cómo se mueven los rangos y los puntos medios: el dato que realmente necesita la actualización de su estructura.',
      },
      hiring: {
        title: 'Contratación y crecimiento de plantilla',
        text: 'Volúmenes de contratación previstos y crecimiento de plantilla por familia de puestos y geografía.',
      },
      turnover: {
        title: 'Tasas de rotación',
        text: 'Rotación voluntaria e involuntaria, incluida la pérdida no deseada de talento en puestos críticos.',
      },
      transparency: {
        title: 'Preparación para la transparencia salarial',
        text: 'Prácticas de publicación de rangos, divulgación y reporte de brechas según la Directiva de la UE.',
      },
      digitalAssets: {
        title: 'Prácticas de pago en activos digitales',
        text: 'Pago denominado en stablecoins y tokens, incentivos en tokens, y preferencias de frecuencia de pago y de blockchain.',
      },
    },
  },
  receive: {
    eyebrow: 'Qué reciben los participantes',
    title: 'Resultados en un panel en vivo, no un PDF olvidado en un cajón',
    benefits: {
      dashboard: {
        lead: 'Acceso al Summary Dashboard',
        text: ' en cada ciclo que complete: rango de mercado por subnivel, vistas ponderadas por empresa y por ocupante, con la mediana de su empresa superpuesta a la curva de percentiles del mercado.',
      },
      percentile: {
        lead: 'Benchmark diferenciado por percentil',
        text: ': su máximo / mediana / mínimo frente a la curva de mercado en el percentil objetivo que elija, por nivel de carrera de Analista a Principal.',
      },
      competitiveness: {
        lead: 'Índice de competitividad global',
        text: ' frente al percentil 50 del mercado, además de la distribución de ocupantes frente a la plantilla de mercado por nivel.',
      },
      workbooks: {
        lead: 'Resultados de incrementos, movimiento de estructuras y rotación',
        text: ' en libros de trabajo descargables para la planificación presupuestaria, segmentados por país, sector y tamaño cuando los umbrales de muestra lo permiten.',
      },
      methodology: {
        lead: 'Una metodología auditable',
        text: ': cada cifra es trazable hasta datos de origen actualizados y normalizados, lista para los requisitos de evidencia de la Directiva de Transparencia Salarial de la UE.',
      },
    },
    imageAlt: 'Summary Dashboard de CryptoPayScale — vista de resultados para participantes',
  },
  timing: {
    eyebrow: 'Calendario 2027',
    title: 'Cuatro ciclos. Elija uno o manténgase al día todo el año.',
    lede: 'Cada ciclo tiene una ventana de recopilación de seis semanas. Los resultados se publican en los paneles de los participantes unas seis semanas después del cierre de la recopilación.',
    regionLabel: 'Calendario de la encuesta 2027',
    columns: {
      edition: 'Edición',
      collection: 'Recopilación de datos',
      published: 'Publicación de resultados',
      status: 'Estado',
    },
    cycles: {
      q1: {
        edition: 'Edición T1 2027',
        collection: 'Enero – mediados de febrero de 2027',
        published: 'Finales de marzo de 2027',
        status: 'Inscripción abierta',
      },
      q2: {
        edition: 'Edición T2 2027',
        collection: 'Abril – mediados de mayo de 2027',
        published: 'Finales de junio de 2027',
        status: 'Abre en marzo de 2027',
      },
      q3: {
        edition: 'Edición T3 2027',
        collection: 'Julio – mediados de agosto de 2027',
        published: 'Finales de septiembre de 2027',
        status: 'Abre en junio de 2027',
      },
      q4: {
        edition: 'Actualización T4 2027',
        collection: 'Octubre – mediados de noviembre de 2027',
        published: 'Mediados de diciembre de 2027',
        status: 'Abre en septiembre de 2027',
      },
    },
  },
  how: {
    eyebrow: 'Cómo funciona la participación',
    title: 'Una extracción, cuatro pasos, sin fatiga de encuestas',
    steps: {
      register: {
        title: 'Inscríbase',
        text: 'Complete el formulario de abajo. Confirmamos su elegibilidad y su clúster sectorial en un plazo de dos días hábiles.',
      },
      template: {
        title: 'Reciba su plantilla',
        text: 'Una plantilla de envío segura adaptada a los campos de su HRIS, o una carga directa a través del módulo Data Ingestion de la plataforma.',
      },
      validate: {
        title: 'Envíe y valide',
        text: 'El emparejamiento de puestos con IA asigna sus roles a la arquitectura de benchmark con ~70 % de similitud de contenido, con revisión humana de cada coincidencia no resuelta.',
      },
      access: {
        title: 'Acceda a los resultados',
        text: 'Su panel se desbloquea cuando se publica el ciclo. Envíos completos y puntuales: gratis. Los envíos parciales reciben resultados de los países cubiertos.',
      },
    },
    confidentiality: {
      aggregated: {
        title: 'Anonimizado y agregado',
        text: 'Los resultados se publican solo de forma agregada. Ninguna cifra de una empresa individual es identificable, y los registros de empleados se seudonimizan al incorporarse.',
      },
      thresholds: {
        title: 'Umbrales mínimos de muestra',
        text: 'Ningún corte se publica por debajo de un número mínimo de participantes y ocupantes, lo que protege a quienes aportan datos en mercados reducidos y puestos de nicho.',
      },
      ownership: {
        title: 'Sus datos siguen siendo suyos',
        text: 'Los envíos se usan únicamente para producir resultados de benchmark. Protocolos de recopilación conformes con el derecho de la competencia rigen qué se recopila y cómo se comparte.',
      },
    },
  },
  participate: {
    eyebrow: 'Participe',
    title: 'Inscríbase para el próximo ciclo',
    lede: 'La inscripción lleva dos minutos. Nuestro equipo de benchmarking confirmará su participación, compartirá la plantilla de datos y, si lo desea, programará una breve llamada de incorporación.',
    clientNoteLead: '¿Ya es cliente de la plataforma?',
    clientNoteText:
      ' Recibe una invitación automática en cada ciclo: envíe sus datos directamente a través de Data Ingestion en su espacio de trabajo.',
    takeaway:
      'Las organizaciones que se suman a la encuesta no necesitan una suscripción a la plataforma: la participación es abierta y quienes envían datos completos reciben sus resultados gratis.',
  },
  form: {
    title: 'Solicitud de participación',
    requiredNote: 'Los campos marcados con * son obligatorios.',
    fields: {
      firstName: 'Nombre',
      lastName: 'Apellidos',
      jobTitle: 'Cargo',
      email: 'Correo corporativo',
      organization: 'Organización',
      country: 'País',
      industry: 'Sector',
      headcount: 'Número de empleados',
      cycle: 'Ciclo de interés',
    },
    selectPlaceholder: 'Seleccione…',
    industries: {
      hrTech: 'HR Tech / SaaS',
      fintech: 'Fintech',
      web3: 'Web3 / Activos digitales',
      professionalServices: 'Servicios profesionales',
      financialServices: 'Servicios financieros',
      technologyOther: 'Tecnología — Otros',
      other: 'Otro',
    },
    registrationOpenSuffix: ' (inscripción abierta)',
    allCycles: 'Todos los ciclos de 2027',
    consent:
      'Acepto que me contacten sobre la participación en la encuesta y entiendo que los datos enviados solo se usan de forma anonimizada y agregada conforme a los protocolos de confidencialidad de CryptoPayScale.',
    submit: 'Solicitar participación →',
    directPrefix: 'O escríbanos directamente: ',
    success: {
      title: 'Solicitud preparada ✓',
      bodyBeforeInbox: 'Su aplicación de correo se ha abierto con la solicitud de participación dirigida a ',
      bodyAfterInbox:
        '. Envíela y nuestro equipo de benchmarking le responderá en un plazo de dos días hábiles.',
      retryPrefix: '¿No se abrió nada? ',
      retryLink: 'Abrir el correo de nuevo',
      retryMiddle: ' o escriba directamente a ',
      retrySuffix: '.',
      edit: 'Editar la solicitud',
    },
  },
  finalCta: {
    title: { lead: 'El mejor benchmark es aquel ', accent: 'en el que usted participa', trail: '.' },
    text: 'Cada organización participante enriquece el conjunto de datos y recibe a cambio una respuesta más precisa. Únase al próximo ciclo o conozca la plataforma donde vivirán sus resultados.',
    primary: 'Inscribirse para participar →',
    secondary: 'Abrir la plataforma',
  },
};
