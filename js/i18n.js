// VCC50000 · i18n (EN / ES)
// English static text lives in index.html and is captured at load time.
// "es" covers static keys; "dyn" holds keys used by the tools in both languages.
(function () {
  const VCC = (window.VCC = window.VCC || {});

  const ES = {
    'nav.services': 'Servicios', 'nav.method': 'Método', 'nav.analyzer': 'Analizador de propiedades', 'nav.portfolio': 'Chequeo de portafolio',
    'nav.re': 'Bienes raíces en Florida', 'nav.tools': 'Herramientas', 'nav.home': 'Inicio', 'nav.about': 'Nosotros', 'nav.allsv': 'Todos los servicios', 'nav.plan': 'Mi plan', 'nav.p1': '1. Perfil de inversor', 'nav.p2': '2. Portafolio', 'nav.p3': '3. Proyección', 'nav.svtools': 'Herramientas por servicio', 'nav.ai': 'Asistente de IA', 'nav.faq': 'Preguntas', 'nav.skip': 'Ir al contenido',
    'pl.1.t': 'Paso 1: tu perfil de inversor.', 'pl.1.d': 'Diez respuestas definen cuánto riesgo quieres y puedes asumir. Con ellas se construye tu portafolio.',
    'pl.2.t': 'Paso 2: tu portafolio.', 'pl.2.d': 'Compara escenarios para tu perfil, elige uno y ajústalo. Los bienes raíces son uno de los tipos de inversión.',
    'pl.3.t': 'Paso 3: rentabilidad proyectada a 1, 3, 5 y 10 años.', 'pl.3.d': 'Mira cada tipo de inversión por separado y el portafolio completo.',
    'fl.t': 'De tu perfil a un portafolio proyectado.', 'fl.d': 'Tres pasos, en orden. Puedes cambiar cualquier respuesta después.', 'fl.1.t': 'Perfil de inversor', 'fl.1.d': 'Responde diez preguntas sobre metas, plazo, reservas y reacción ante pérdidas.', 'fl.2.t': 'Portafolio', 'fl.2.d': 'Elige un escenario y decide cuánto va a acciones, renta fija, bienes raíces y otros tipos.', 'fl.3.t': 'Proyección', 'fl.3.d': 'Compara la rentabilidad a 1, 3, 5 y 10 años, por tipo y en total.',
    'ab.t': 'Un solo marco para mercados, portafolios y bienes raíces en Florida.', 'ab.1': 'VCC50000 ayuda a los inversionistas a tomar mejores decisiones en portafolios, inteligencia de mercado, marcos de trading y oportunidades inmobiliarias en Florida.', 'ab.2': 'Atendemos a inversionistas individuales, traders activos, compradores de inmuebles, family offices y empresas. La meta es definir la estrategia correcta antes de invertir el capital.',
    'fq.t': 'Preguntas frecuentes', 'fq.1.q': '¿Debo completar primero el perfil?', 'fq.1.a': 'Sí. El portafolio y la proyección usan tus respuestas. El analizador de propiedades y las demás herramientas se pueden abrir sin perfil.', 'fq.2.q': '¿Los bienes raíces hacen parte del portafolio?', 'fq.2.a': 'Sí. Son uno de siete tipos de inversión. Puedes usar un supuesto general o la propiedad que analizaste.', 'fq.3.q': '¿La rentabilidad proyectada está garantizada?', 'fq.3.a': 'No. Son estimaciones con supuestos que puedes cambiar. El resultado real puede ser menor y puedes perder dinero.', 'fq.4.q': '¿Por qué una propiedad puede dar negativo a un año?', 'fq.4.a': 'Porque supone venderla ese año, y los costos de venta pesan más en plazos cortos.', 'fq.5.q': '¿Dónde se guarda mi información?', 'fq.5.a': 'Tus respuestas y cifras se guardan en este navegador. Solo salen si envías un correo, eliges compartirlas con el asesor o usas un servicio externo.',
    'lg.p.t': 'Privacidad', 'lg.p.1': 'Este sitio no tiene cuentas. Tu perfil, portafolio y cifras se guardan en tu navegador; borra los datos del sitio para eliminarlos o usa el botón de abajo.', 'lg.p.2': 'El formulario de contacto prepara un correo en tu propia aplicación. El chat del asesor envía tu mensaje a su servicio solo cuando está conectado, y tu análisis solo si marcas esa opción. Los enlaces a ChatGPT y WhatsApp abren servicios externos con sus propias políticas. El sitio está alojado en GitHub Pages, que puede registrar datos técnicos de la visita.', 'lg.clear': 'Borrar mis datos de este navegador',
    'lg.t.t': 'Términos y aviso legal', 'lg.t.1': 'El contenido y las herramientas son informativos e ilustrativos. No son asesoría de inversión, tributaria ni legal, ni una oferta de compra o venta. Las proyecciones no son garantías e invertir puede causar pérdidas.', 'lg.t.2': 'Los servicios pueden estar sujetos a licencias, registros y requisitos profesionales aplicables. Consulta a profesionales con licencia antes de decidir.',
    'ft.tag': 'Gestión de activos · Inteligencia de trading · Bienes raíces en Florida', 'ft.company': 'Compañía',
    'go.pf': 'Revisar mi asignación', 'go.tr': 'Crear un plan de trading', 'go.se': 'Calificar acciones y ETFs', 'go.an': 'Analizar una propiedad', 'go.rk': 'Probar mi portafolio', 'go.by': 'Abrir la ruta del comprador', 'go.rn': 'Comparar tipos de renta', 'go.fi': 'Revisar mi financiación', 'go.mk': 'Comparar mercados',
    'tb.title': 'Herramientas: una respuesta práctica para cada servicio.', 'tb.lead': 'Trading, acciones y ETFs, riesgo, financiación, rentas, mercados y la ruta del comprador. Tus cifras se quedan en este navegador.', 'ct.copy': 'Copiar mensaje', 'nav.contact': 'Contacto', 'cta.book': 'Agendar consulta',

    'hero.eyebrow': 'Estrategia multiactivo · Mercados · Bienes raíces en Florida',
    'hero.title': 'Visión de gestión de activos para inversionistas que construyen valor a largo plazo.',
    'hero.lead': 'VCC50000 ayuda a los inversionistas a tomar mejores decisiones en portafolios, inteligencia de mercado, marcos de trading y oportunidades inmobiliarias en Florida.',
    'hero.question': 'Una pregunta guía cada decisión: ¿la ruta que más valor crea es también la que mejor se ajusta a tus metas?',
    'hero.cta1': 'Crear perfil de inversionista', 'hero.cta2': 'Analizar una propiedad', 'hero.cta3': 'Abrir VCC50000 AI',
    'hero.note': 'Orientación estratégica para inversionistas, traders, empresarios y compradores que quieren diversificar su capital con un proceso disciplinado.',
    'dash.sub': 'Ejemplo en vivo · Propiedad de renta en Florida', 'dash.status': 'Modelo en vivo',
    'dash.chart': 'Valor de cada ruta · VPN a la tasa mínima', 'dash.prov': 'Datos ilustrativos. Usa tus propias cifras en el analizador.',

    'ob.q1': '1. ¿Qué tipo de cliente eres?', 'ob.h1': 'Elige el perfil que mejor describe tu objetivo actual.',
    'ob.c1': 'Inversionista individual', 'ob.c2': 'Trader activo', 'ob.c3': 'Comprador de inmuebles', 'ob.c4': 'Family office / Empresa',
    'ob.q2': '2. ¿Qué te interesa más?', 'ob.h2': 'Puedes elegir varias áreas.',
    'ob.i4': 'Estrategias de trading', 'ob.i5': 'Investigación de mercado', 'ob.i7': 'Activos alternativos',
    'ob.q3': '3. ¿Cuál es tu nivel de experiencia?', 'ob.h3': 'Así adaptamos la conversación.',
    'ob.e1': 'Principiante', 'ob.e2': 'Intermedio', 'ob.e3': 'Avanzado',
    'ob.continue': 'Continuar', 'ob.reset': 'Borrar selección',

    'sv.title': 'Servicios integrados para hacer crecer y proteger el capital.',
    'sv.lead': 'VCC50000 une inteligencia de mercado, visión de portafolio y análisis inmobiliario en un solo marco estratégico de inversión.',
    'sv.get': 'Recibes:',
    'sv.am': 'Gestión de activos', 'sv.am.d': 'Asignación de capital, seguimiento del portafolio, marcos de diversificación y apoyo a decisiones ajustadas por riesgo.',
    'sv.am.x': 'plan de asignación con umbrales y revisión A–E trimestral.',
    'sv.pa': 'Asesoría de portafolio', 'sv.pa.d': 'Estructura a la medida en acciones, ETFs, renta fija, bienes raíces y activos alternativos.',
    'sv.pa.x': 'asignación objetivo, reglas de rebalanceo y alertas de desvío.',
    'sv.ti': 'Inteligencia de trading', 'sv.ti.d': 'Investigación de mercado, listas de seguimiento, ideas de operación, análisis de tendencia y marcos de ejecución disciplinada.',
    'sv.ti.x': 'lista de seguimiento con reglas de entrada, salida y tamaño escritas de antemano.',
    'sv.se': 'Acciones y ETFs', 'sv.se.d': 'Filtros de inversión, rotación sectorial, temas de largo plazo, mapa de ETFs y análisis de oportunidades.',
    'sv.se.x': 'lista filtrada y calificada en las mismas 5 dimensiones que todo activo.',
    'sv.fre': 'Bienes raíces en Florida', 'sv.fre.d': 'Orientación para compradores e inversionistas que evalúan vivienda, renta y patrimonio de largo plazo en Florida.',
    'sv.fre.x': 'un Book de 2 páginas por propiedad: dónde está y qué decidir.',
    'sv.rm': 'Gestión de riesgo', 'sv.rm.d': 'Análisis de escenarios, tamaño de posiciones, control de caídas, revisión de concentración y resiliencia del portafolio.',
    'sv.rm.x': 'tabla de choques: cuánto ingreso se lleva cada riesgo.',

    'me.title': 'Las decisiones se califican antes de mover el capital.',
    'me.lead': 'Inspirado en cómo deciden los comités de inversión institucionales, adaptado a inversionistas, familias y empresas.',
    'me.1.t': 'Un solo juego de umbrales', 'me.1.d': 'Tú y tu asesor acuerdan los mínimos: cap rate, retorno en efectivo, cobertura de deuda, rentabilidad objetivo. Todas las herramientas leen las mismas cifras y cada resultado muestra con qué versión se calculó.',
    'me.2.t': 'Una nota A–E que se puede explicar', 'me.2.d': '10 indicadores en 5 dimensiones: rentabilidad, eficiencia, caja, resistencia y valor. Cada indicador se ancla en tu umbral, así la nota dice qué la baja.',
    'me.3.t': 'Cinco rutas comparadas', 'me.3.d': 'Mantener, mejorar, cambiar la estrategia, traer un socio o salir. Cada ruta se proyecta a 10 años y se valora a tu tasa mínima.',
    'me.4.t': 'Un árbol de decisión con probabilidades', 'me.4.d': '2.000 futuros simulados (rentas, vacancia, seguro, valorización). Una ruta se acepta solo si cumple tu meta en suficientes de ellos.',
    'me.5.t': 'Un Book de 2 páginas por activo', 'me.5.d': 'Página 1: dónde estamos. Página 2: qué decidimos, con hitos y el indicador a seguir. Imprimible, listo para tu familia o socios.',
    'me.6.t': 'Cada cifra tiene etiqueta', 'me.6.d': 'Cada número se marca como dato tuyo, estimación del modelo o ejemplo. Lo que no se puede saber se muestra como “—”, con la razón.',
    'prov.input': 'Tu dato', 'prov.est': 'Estimado', 'prov.example': 'Ejemplo', 'cm.open': 'Umbrales de inversión',

    're.title': 'Soluciones inmobiliarias en Florida',
    're.lead': 'Acompañamos a clientes locales e internacionales a identificar, evaluar y adquirir propiedades en Florida. Desde la orientación de financiación hasta el análisis del potencial de renta, VCC50000 da apoyo estratégico en todo el proceso de compra.',
    're.cta': 'Solicitar estrategia inmobiliaria', 're.cta2': 'Analizar una propiedad',
    're.1.t': 'Representación del comprador', 're.1.d': 'Apoyo para definir presupuesto, ubicación, tipo de propiedad, estrategia de oferta, inspección y coordinación del cierre.',
    're.2.t': 'Evaluación de inversión', 're.2.d': 'Análisis según zona, potencial de renta, cuotas HOA, seguro, impuestos y perspectiva de reventa.',
    're.3.t': 'Análisis de ingresos por renta', 're.3.d': 'Evaluación de renta anual y de temporada, supuestos de vacancia, costos de administración y gastos operativos.',
    're.4.t': 'Orientación ROI / Cap rate', 're.4.d': 'Métricas claras: NOI, flujo de caja, cap rate, retorno en efectivo e impacto de la deuda.',
    're.5.t': 'Orientación de financiación', 're.5.d': 'Preaprobación, cuota inicial, requisitos del prestamista, costos de cierre y reservas de efectivo.',
    're.6.t': 'Selección de mercado', 're.6.d': 'Miami, Orlando, Tampa, Fort Lauderdale, Jacksonville y otros mercados de Florida según la estrategia del cliente.',

    'an.title': 'Analizador de propiedades: nota, rutas y decisión en una pantalla.',
    'an.lead': 'Ingresa una propiedad de renta en Florida. El modelo la califica A–E, compara cinco rutas a 10 años y recomienda una con tus umbrales.',
    'pf.title': 'Chequeo de portafolio: ¿tu asignación está hecha para tu perfil?',
    'pf.lead': 'Ingresa lo que tienes por clase de activo. Recibes diversificación, liquidez y ajuste al riesgo calificados A–E, y el siguiente paso.',

    'ai.title': 'Accede al asistente de IA de VCC50000.',
    'ai.lead': 'Usa el asistente como puerta de entrada guiada para orientación en gestión de activos, preguntas de mercado, preparación del portafolio y apoyo al comprador en Florida.',
    'ai.box': 'Conéctate con el asistente GPT para recibir orientación estructurada antes de agendar una consulta.',
    'ai.cta': 'Abrir asistente GPT',

    'pr.title': 'Un proceso disciplinado para cada perfil de inversionista.',
    'pr.lead': 'Del descubrimiento a la ejecución, la meta es definir la estrategia correcta antes de invertir el capital.',
    'pr.out': 'Resultado:',
    'pr.1.t': 'Descubrimiento', 'pr.1.d': 'Identificamos tus metas, experiencia, horizonte, perfil de riesgo, presupuesto y clases de activo preferidas.', 'pr.1.o': 'perfil de inversionista',
    'pr.2.t': 'Estrategia', 'pr.2.d': 'Construimos un plan estructurado de asignación, mercados, bienes raíces, liquidez y resultados esperados.', 'pr.2.o': 'umbrales acordados y asignación objetivo',
    'pr.3.t': 'Análisis', 'pr.3.d': 'Evaluamos oportunidades con datos, activos comparables, factores de riesgo y eficiencia del capital.', 'pr.3.o': 'nota A–E y ruta por activo',
    'pr.4.t': 'Ejecución', 'pr.4.d': 'Guiamos los siguientes pasos, documentación, coordinación con socios, seguimiento y revisión estratégica.', 'pr.4.o': 'Book de 2 páginas, hitos y un indicador a seguir',

    'ct.title': 'Construye tu estrategia de inversión con VCC50000.',
    'ct.lead': 'Cuéntanos qué quieres lograr. Te ayudamos a organizar el siguiente paso en gestión de activos, inteligencia de mercado, trading o bienes raíces en Florida.',
    'ct.focus': 'Enfoque: Estados Unidos · Bienes raíces en Florida', 'ct.appt': 'Consulta con cita previa',
    'ct.name': 'Nombre completo', 'ct.email': 'Correo electrónico', 'ct.service': 'Servicio de interés', 'ct.range': 'Rango de inversión',
    'ct.r1': 'Menos de $100,000', 'ct.msg': 'Cuéntanos tu objetivo', 'ct.attach': 'Adjuntar mi perfil y el resumen del último análisis',
    'ct.submit': 'Preparar mensaje', 'ct.note': 'Este formulario abre un borrador en tu correo. No se envía nada hasta que presiones enviar.',

    'adv.lead': 'Escribe el tema o pregunta que quieres consultar.',
    'adv.hello': 'Hola, soy Asesor Principal.ai. Cuéntame el tema que quieres revisar.',
    'adv.ph': 'Ejemplo: necesito orientación para estructurar una estrategia de inversión...', 'adv.send': 'Enviar',
    'adv.ctx': 'Incluir mi perfil y el último análisis como contexto',
    'cm.badge': 'Fuente única', 'cm.title': 'Umbrales de inversión',
    'cm.lead': 'Cada nota, ruta y Book lee estos valores. Si los cambias, todos los resultados se actualizan con un nuevo código de versión.',
    'ft.rights': 'Todos los derechos reservados.',
    'ft.legal': 'Contenido informativo. El plan, el analizador y las herramientas son modelos ilustrativos, no asesoría de inversión, tributaria ni legal. Los servicios pueden estar sujetos a licencias, registros y requisitos profesionales aplicables.'
  };

  // Overrides where the English text in the HTML is Spanish (advisor modal).
  const EN_OVERRIDE = {
    'adv.lead': 'Write the topic or question you want to discuss.',
    'adv.hello': 'Hi, I am Asesor Principal.ai. Tell me what you want to review.',
    'adv.ph': 'Example: I need guidance to structure an investment strategy...',
    'adv.send': 'Send',
    'adv.ctx': 'Include my profile and latest analysis as context'
  };

  // Dynamic strings used by the tools: [en, es]
  const DYN = {
    'k.cap': ['Cap rate', 'Cap rate'], 'k.coc': ['Cash-on-cash', 'Retorno en efectivo'], 'k.dscr': ['DSCR', 'DSCR'],
    'k.irr': ['10-yr IRR', 'TIR 10 años'], 'k.noi': ['NOI (yr 1)', 'NOI (año 1)'], 'k.cf': ['Cash flow / month', 'Flujo / mes'],
    'k.beocc': ['Break-even occupancy', 'Ocupación de equilibrio'], 'k.berent': ['Break-even rent', 'Renta de equilibrio'],
    'k.equity': ['Equity invested', 'Capital propio'], 'k.npv': ['NPV', 'VPN'], 'k.prob': ['P(meet target)', 'P(cumplir meta)'],
    'k.exp': ['Expense ratio', 'Razón de gastos'], 'k.ltv': ['Loan-to-value', 'Préstamo / valor'],

    'g.A': ['Strong', 'Sólido'], 'g.B': ['Good', 'Bueno'], 'g.C': ['On watch', 'En vigilancia'], 'g.D': ['Weak', 'Débil'], 'g.E': ['Critical', 'Crítico'],
    'd.prof': ['Profitability', 'Rentabilidad'], 'd.eff': ['Efficiency', 'Eficiencia'], 'd.cash': ['Cash', 'Caja'],
    'd.res': ['Resilience', 'Resistencia'], 'd.val': ['Value', 'Valor'],
    'r.cap': ['Cap rate', 'Cap rate'], 'r.coc': ['Cash-on-cash', 'Retorno en efectivo'], 'r.exp': ['Expense ratio', 'Razón de gastos'],
    'r.rtp': ['Monthly rent ÷ price', 'Renta mensual ÷ precio'], 'r.dscr': ['Debt coverage (DSCR)', 'Cobertura de deuda (DSCR)'],
    'r.cf100': ['Cash flow / mo per $100k equity', 'Flujo / mes por $100k de capital'], 'r.beocc': ['Break-even occupancy', 'Ocupación de equilibrio'],
    'r.shock': ['NOI lost if insurance +40%', 'NOI perdido si el seguro sube 40%'], 'r.irr': ['10-yr IRR', 'TIR a 10 años'], 'r.prob': ['P(IRR ≥ target)', 'P(TIR ≥ meta)'],
    'g.pulls': ['Pulls the grade down most:', 'Lo que más baja la nota:'], 'g.score': ['score', 'puntaje'],

    's.S0': ['Hold as is', 'Mantener'], 's.S1': ['Improve (value-add)', 'Mejorar (valor agregado)'],
    's.S2': ['Seasonal / short-term rental', 'Renta de temporada / corta'], 's.S3': ['Bring a partner (JV)', 'Traer un socio (JV)'],
    's.S4buy': ['Pass (keep capital at hurdle)', 'No comprar (capital a la tasa mínima)'], 's.S4own': ['Exit (sell now)', 'Salir (vender hoy)'],
    's.S0.d': ['Current rent and costs, no changes.', 'Renta y costos actuales, sin cambios.'],
    's.S1.d': ['Renovation capex, higher rent, lower maintenance, higher resale.', 'CAPEX de renovación, renta más alta, menos mantenimiento, mejor reventa.'],
    's.S2.d': ['Higher gross rent, higher vacancy and management, furnishing cost.', 'Renta bruta mayor, más vacancia y administración, costo de amoblar.'],
    's.S3.d': ['Partner pays its share: funds the renovation, then pays down debt. Flows split by capital contributed.', 'El socio paga su parte: cubre la renovación y luego abona a la deuda. Los flujos se reparten según el capital aportado.'],
    's.S4.d': ['Capital stays invested at your hurdle rate (NPV = 0 by definition).', 'El capital queda invertido a tu tasa mínima (VPN = 0 por definición).'],
    's.S4own.d': ['Sell today: you avoid future risk but pay selling costs.', 'Vender hoy: evitas el riesgo futuro pero pagas costos de venta.'],
    's.na': ['Not eligible', 'No aplica'],

    'an.inputs': ['Property inputs', 'Datos de la propiedad'], 'an.mode': ['Situation', 'Situación'],
    'an.buy': ['Evaluating a purchase', 'Evaluando una compra'], 'an.own': ['I already own it', 'Ya la tengo'],
    'an.name': ['Property name', 'Nombre de la propiedad'], 'an.market': ['Market', 'Mercado'],
    'an.price': ['Price / market value ($)', 'Precio / valor de mercado ($)'], 'an.closing': ['Closing costs (%)', 'Costos de cierre (%)'],
    'an.down': ['Down payment (%)', 'Cuota inicial (%)'], 'an.loan': ['Current loan balance ($)', 'Saldo actual del préstamo ($)'],
    'an.rate': ['Mortgage rate (%)', 'Tasa hipotecaria (%)'], 'an.term': ['Term (years)', 'Plazo (años)'],
    'an.rent': ['Monthly rent ($)', 'Renta mensual ($)'], 'an.vac': ['Vacancy (%)', 'Vacancia (%)'],
    'an.mgmt': ['Management (% of collected rent)', 'Administración (% de renta cobrada)'], 'an.hoa': ['HOA / month ($)', 'HOA / mes ($)'],
    'an.ins': ['Insurance / year ($)', 'Seguro / año ($)'], 'an.tax': ['Property tax (% of value)', 'Impuesto predial (% del valor)'],
    'an.maint': ['Maintenance (% of rent)', 'Mantenimiento (% de renta)'], 'an.res': ['Capex reserve (% of rent)', 'Reserva CAPEX (% de renta)'],
    'an.rg': ['Rent growth (%/yr)', 'Crecimiento de renta (%/año)'], 'an.ap': ['Appreciation (%/yr)', 'Valorización (%/año)'],
    'an.infl': ['Cost inflation (%/yr)', 'Inflación de costos (%/año)'], 'an.sell': ['Selling costs (%)', 'Costos de venta (%)'],
    'an.str': ['Short-term rental allowed (HOA / city)', 'Renta corta permitida (HOA / ciudad)'],
    'an.keep': ['Must keep (family use, 1031, other constraint)', 'Debo conservarla (uso familiar, 1031, otra restricción)'],
    'an.more': ['More assumptions', 'Más supuestos'], 'an.levers': ['Route levers (editable)', 'Palancas de las rutas (editables)'],
    'an.reset': ['Load example', 'Cargar ejemplo'], 'an.book': ['Download 2-page Book (PDF)', 'Descargar Book de 2 páginas (PDF)'],
    'an.where': ['Where it stands', 'Dónde está'], 'an.decide': ['What to decide', 'Qué decidir'],
    'an.pnl': ['Year-1 P&L', 'Estado de resultados año 1'], 'an.routes': ['Five routes, 10 years', 'Cinco rutas a 10 años'],
    'an.tree': ['How the route was decided', 'Cómo se decidió la ruta'], 'an.risks': ['Florida shocks: income lost', 'Choques en Florida: ingreso perdido'],
    'an.best': ['Highest value', 'Mayor valor'], 'an.fit': ['Best fit (probability)', 'Mejor ajuste (probabilidad)'],
    'an.rec': ['Recommended route', 'Ruta recomendada'], 'an.same': ['Highest value and best fit agree.', 'Mayor valor y mejor ajuste coinciden.'],
    'an.diff': ['Highest value and best fit differ: review with your advisor.', 'Mayor valor y mejor ajuste no coinciden: revísalo con tu asesor.'],
    'an.version': ['Thresholds version', 'Versión de umbrales'], 'an.runs': ['simulations', 'simulaciones'],
    'an.three': ['In three lines', 'En tres líneas'], 'an.kpi': ['Indicator to track', 'Indicador a seguir'],
    'an.miles': ['Milestones', 'Hitos'], 'an.assump': ['Assumptions and limits', 'Supuestos y límites'],
    'an.limits': ['No tax modelling (depreciation, capital gains); constant growth rates; route levers are generic, not an inspection. Insurance and taxes vary widely by county and flood zone.', 'Sin modelo tributario (depreciación, ganancia de capital); tasas de crecimiento constantes; las palancas son genéricas, no una inspección. Seguro e impuestos varían mucho por condado y zona de inundación.'],

    'pl.gpr': ['Gross rent', 'Renta bruta'], 'pl.vac': ['Vacancy', 'Vacancia'], 'pl.egi': ['Collected rent', 'Renta cobrada'],
    'pl.mgmt': ['Management', 'Administración'], 'pl.hoa': ['HOA', 'HOA'], 'pl.ins': ['Insurance', 'Seguro'], 'pl.tax': ['Property tax', 'Impuesto predial'],
    'pl.maint': ['Maintenance', 'Mantenimiento'], 'pl.res': ['Capex reserve', 'Reserva CAPEX'], 'pl.noi': ['Net operating income (NOI)', 'Ingreso operativo neto (NOI)'],
    'pl.ds': ['Mortgage payments', 'Pagos de hipoteca'], 'pl.cf': ['Cash flow', 'Flujo de caja'],

    't.q1': ['Meets cap rate and debt coverage?', '¿Cumple cap rate y cobertura de deuda?'],
    't.q2': ['Meets target return with enough probability?', '¿Cumple la rentabilidad meta con suficiente probabilidad?'],
    't.q3': ['Does improving add value with enough probability?', '¿Mejorar agrega valor con suficiente probabilidad?'],
    't.q4': ['Does a seasonal strategy solve it?', '¿La renta de temporada lo resuelve?'],
    't.q5': ['Does a partner solve it?', '¿Un socio lo resuelve?'],
    't.q6': ['Is there a binding reason to keep it?', '¿Hay una razón vinculante para conservarla?'],
    't.yes': ['yes', 'sí'], 't.no': ['no', 'no'],
    'leaf.hold': ['Hold as is', 'Mantener sin cambios'], 'leaf.holdimp': ['Hold and improve', 'Mantener y mejorar'],
    'leaf.improve': ['Improve to reach thresholds', 'Mejorar para cumplir umbrales'], 'leaf.str': ['Switch to seasonal rental', 'Pasar a renta de temporada'],
    'leaf.partner': ['Bring a partner', 'Traer un socio'], 'leaf.keepbest': ['Keep, apply the best option', 'Conservar con la mejor opción'],
    'leaf.exit': ['Exit / pass', 'Salir / no comprar'],

    'rk.ins': ['Insurance premium +40% (hurricane market)', 'Prima de seguro +40% (mercado de huracanes)'],
    'rk.tax': ['Tax reassessment +25% (non-homestead)', 'Revalúo predial +25% (no homestead)'],
    'rk.hoa': ['HOA special assessment (condo reserves law)', 'Cuota extraordinaria HOA (ley de reservas de condominios)'],
    'rk.rent': ['Rents −10% (new supply)', 'Rentas −10% (nueva oferta)'],
    'rk.vac': ['Vacancy +8 pts', 'Vacancia +8 pts'],
    'rk.repair': ['Major repair: roof / AC (2.5% of value)', 'Reparación mayor: techo / aire (2,5% del valor)'],
    'rk.loss': ['NOI lost', 'NOI perdido'], 'rk.months': ['months of NOI', 'meses de NOI'],
    'rk.note': ['Illustrative shocks, one year each. Not a forecast.', 'Choques ilustrativos, un año cada uno. No es un pronóstico.'],

    'm.1': ['Month 0–1: confirm insurance quote, HOA rules and tax estimate with the county.', 'Mes 0–1: confirmar cotización de seguro, reglas HOA y predial con el condado.'],
    'm.2': ['Month 1–3: execute the route (offer, renovation, listing or partner terms).', 'Mes 1–3: ejecutar la ruta (oferta, renovación, publicación o términos del socio).'],
    'm.3': ['Month 6: first review against thresholds; re-grade.', 'Mes 6: primera revisión contra umbrales; recalificar.'],
    'm.4': ['Month 12: annual Book update and route confirmation.', 'Mes 12: actualización anual del Book y confirmación de la ruta.'],
    'kpi.S0': ['Collected rent vs. plan (monthly)', 'Renta cobrada vs. plan (mensual)'],
    'kpi.S1': ['Rent after renovation vs. +10% target', 'Renta tras renovación vs. meta +10%'],
    'kpi.S2': ['Occupancy and average nightly rate', 'Ocupación y tarifa promedio por noche'],
    'kpi.S3': ['Distributions received vs. JV plan', 'Distribuciones recibidas vs. plan del JV'],
    'kpi.S4': ['Net proceeds reinvested within 90 days', 'Producto neto reinvertido en 90 días'],

    'cm.capMin': ['Minimum cap rate (%)', 'Cap rate mínimo (%)'], 'cm.cocMin': ['Minimum cash-on-cash (%)', 'Retorno en efectivo mínimo (%)'],
    'cm.dscrMin': ['Minimum debt coverage (DSCR ×)', 'Cobertura de deuda mínima (DSCR ×)'], 'cm.expMax': ['Maximum expense ratio (%)', 'Razón de gastos máxima (%)'],
    'cm.irrMin': ['Target return / hurdle (IRR %)', 'Rentabilidad meta / tasa mínima (TIR %)'], 'cm.pMin': ['Minimum probability of meeting target (%)', 'Probabilidad mínima de cumplir (%)'],
    'cm.beMax': ['Maximum break-even occupancy (%)', 'Ocupación de equilibrio máxima (%)'], 'cm.years': ['Horizon (years)', 'Horizonte (años)'],
    'cm.save': ['Apply', 'Aplicar'], 'cm.reset': ['Restore defaults', 'Restablecer'],
    'cm.local': ['Saved in this browser only.', 'Guardado solo en este navegador.'],

    'pf.inputs': ['What you hold (USD)', 'Lo que tienes (USD)'], 'pf.profile': ['Risk profile', 'Perfil de riesgo'],
    'pf.cons': ['Conservative', 'Conservador'], 'pf.bal': ['Balanced', 'Balanceado'], 'pf.grow': ['Growth', 'Crecimiento'],
    'pf.horizon': ['Horizon (years)', 'Horizonte (años)'], 'pf.need': ['Cash needed within 12 months ($)', 'Efectivo que necesitas en 12 meses ($)'],
    'pf.us': ['US stocks & ETFs', 'Acciones y ETFs de EE. UU.'], 'pf.intl': ['International stocks', 'Acciones internacionales'],
    'pf.bond': ['Bonds / fixed income', 'Bonos / renta fija'], 'pf.re': ['Real estate', 'Bienes raíces'],
    'pf.alt': ['Alternatives', 'Alternativos'], 'pf.cash': ['Cash', 'Efectivo'],
    'pf.total': ['Total', 'Total'], 'pf.now': ['Now', 'Hoy'], 'pf.target': ['Target', 'Objetivo'],
    'pf.ret': ['Expected return / yr', 'Retorno esperado / año'], 'pf.vol': ['Volatility', 'Volatilidad'],
    'pf.bad': ['Bad year (1 in 20)', 'Año malo (1 en 20)'], 'pf.liq': ['Liquid', 'Líquido'], 'pf.effn': ['Effective # of asset classes', 'N.º efectivo de clases'],
    'pf.d.div': ['Diversification', 'Diversificación'], 'pf.d.liq': ['Liquidity', 'Liquidez'], 'pf.d.risk': ['Risk fit', 'Ajuste al riesgo'],
    'pf.d.drift': ['Drift from target', 'Desvío del objetivo'], 'pf.d.cash': ['Cash use', 'Uso del efectivo'],
    'pf.next': ['Next move', 'Siguiente paso'],
    'pf.mv.keep': ['Maintain: allocation is within bands. Review quarterly.', 'Mantener: la asignación está dentro de las bandas. Revisar cada trimestre.'],
    'pf.mv.reb': ['Rebalance toward target: move about {x} to close the largest gaps.', 'Rebalancear hacia el objetivo: mover cerca de {x} para cerrar las brechas mayores.'],
    'pf.mv.derisk': ['De-risk: volatility is above your profile. Shift growth assets to bonds or cash.', 'Reducir riesgo: la volatilidad supera tu perfil. Pasar activos de crecimiento a bonos o efectivo.'],
    'pf.mv.liq': ['Raise liquidity: keep at least your 12-month cash need outside illiquid assets.', 'Subir liquidez: guarda al menos tu necesidad de 12 meses fuera de activos ilíquidos.'],
    'pf.mv.re': ['Consider real estate: you are below target. Screen a Florida rental in the analyzer.', 'Considerar bienes raíces: estás por debajo del objetivo. Evalúa una renta en Florida en el analizador.'],
    'pf.mv.cash': ['Put idle cash to work: cash is well above what your plan needs.', 'Poner a trabajar el efectivo ocioso: supera lo que tu plan necesita.'],
    'pf.cma': ['Return and volatility use generic long-term assumptions by asset class (estimates, not forecasts).', 'Retorno y volatilidad usan supuestos genéricos de largo plazo por clase de activo (estimados, no pronósticos).'],
    'pf.empty': ['Enter at least one amount.', 'Ingresa al menos un monto.'],

    'ob.next.t': ['Suggested next step for your profile', 'Siguiente paso sugerido para tu perfil'],
    'ob.next.re': ['Run a property in the Property Analyzer', 'Analiza una propiedad en el Analizador'],
    'ob.next.pf': ['Check your allocation in Portfolio Check', 'Revisa tu asignación en el Chequeo de portafolio'],
    'ob.next.tr': ['Talk to Asesor Principal.ai about your trading rules', 'Habla con Asesor Principal.ai sobre tus reglas de trading'],
    'ob.withProfile': ['Continue with My Profile', 'Continuar con mi perfil'],

    'bk.title': ['Property Book', 'Book de la propiedad'], 'bk.p1': ['Page 1 · Where we stand', 'Página 1 · Dónde estamos'],
    'bk.p2': ['Page 2 · What we decide', 'Página 2 · Qué decidimos'], 'bk.date': ['Date', 'Fecha'],
    'bk.ask': ['Decisions requested', 'Decisiones que se solicitan'],
    'bk.ask1': ['Approve the recommended route and its budget.', 'Aprobar la ruta recomendada y su presupuesto.'],
    'bk.ask2': ['Confirm thresholds version used for this Book.', 'Confirmar la versión de umbrales usada en este Book.'],
    'bk.ask3': ['Assign who executes and who reviews at month 6.', 'Asignar quién ejecuta y quién revisa en el mes 6.'],
    'bk.foot': ['VCC50000 · Illustrative model, not investment advice. Inputs labeled by source.', 'VCC50000 · Modelo ilustrativo, no es asesoría de inversión. Datos etiquetados por fuente.'],

    'sum.title': ['Latest analysis', 'Último análisis'], 'sum.profile': ['Investor profile', 'Perfil del inversionista'],
    'none': ['Not completed', 'Sin completar']
  };

  let lang = 'en';
  try { const s = localStorage.getItem('vcc-lang'); if (s === 'es' || s === 'en') lang = s; } catch (e) {}

  const EN = {};
  const listeners = [];

  function capture() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (!(k in EN)) EN[k] = el.textContent.trim().replace(/\s+/g, ' ');
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const k = el.dataset.i18nPh;
      if (!(k in EN)) EN[k] = el.getAttribute('placeholder');
    });
    Object.assign(EN, EN_OVERRIDE);
  }

  function t(k, vars) {
    let s;
    if (DYN[k]) s = DYN[k][lang === 'es' ? 1 : 0];
    else s = (lang === 'es' ? ES[k] : EN[k]) || EN[k] || ES[k] || k;
    if (vars) Object.keys(vars).forEach((v) => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }

  function setLang(l) {
    lang = l === 'es' ? 'es' : 'en';
    try { localStorage.setItem('vcc-lang', lang); } catch (e) {}
    apply();
    listeners.forEach((fn) => { try { fn(lang); } catch (e) { console.error(e); } });
  }

  // Number formatting
  function loc() { return lang === 'es' ? 'es-CO' : 'en-US'; }
  function usd(v, d = 0) {
    if (v == null || !isFinite(v)) return '—';
    return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function usdK(v) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v), sg = v < 0 ? '−' : '';
    if (a >= 1e6) return sg + '$' + (a / 1e6).toLocaleString(loc(), { maximumFractionDigits: 2 }) + 'M';
    if (a >= 1e3) return sg + '$' + (a / 1e3).toLocaleString(loc(), { maximumFractionDigits: 0 }) + 'k';
    return sg + '$' + a.toFixed(0);
  }
  function pct(v, d = 1) {
    if (v == null || !isFinite(v)) return '—';
    return (v < 0 ? '−' : '') + Math.abs(v * 100).toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d }) + '%';
  }
  function num(v, d = 2) {
    if (v == null || !isFinite(v)) return '—';
    return v.toLocaleString(loc(), { maximumFractionDigits: d, minimumFractionDigits: d });
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  VCC.i18n = {
    t, setLang, get lang() { return lang; },
    onChange(fn) { listeners.push(fn); },
    init() { capture(); apply(); }
  };
  VCC.fmt = { usd, usdK, pct, num, esc };
})();
