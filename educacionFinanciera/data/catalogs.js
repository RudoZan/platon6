// Static Data Catalogs & Templates — educacionFinanciera

    // CATÁLOGO DE DIAPOSITIVAS DEL TALLER (CONTENIDO CONCEPTUAL DE LA PRESENTACIÓN)
    const slidesData = [
      {
        step: 1,
        tag: "ACTUALÍZATE ONLINE • UAH • EXPERIAN",
        title: "Finanzas Personales y Bienestar",
        desc: "La riqueza no es un fin en sí misma, sino un medio para tener la libertad de llevar el tipo de vida que valoramos (Amartya Sen, 2000).",
        view: "view-generic",
        genericTitle: "Simulador de Decisiones Financieras",
        genericDesc: "",
        genericIcon: "",
        figureIcon: "🌱",
        genericBodyHtml: `<div style="text-align: left; font-size: 0.82rem; color: #334155; line-height: 1.5; padding: 4px 6px;">
          <p style="margin-bottom: 8px;">Esta aplicación permite simular cómo impactan tus decisiones cotidianas en el tiempo.</p>
          <p style="margin-bottom: 16px;">Experimentarás en directo la interacción entre los componentes clave de tu economía: <strong>ahorro, inversión, endeudamiento y presupuesto</strong>, evaluando no solo tu dinero, sino el efecto en tu <strong>bienestar personal</strong>.</p>
          <div style="border-top: 1px dashed #cbd5e1; padding-top: 14px; margin-top: 6px;">
            <label style="display: block; font-size: 0.72rem; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
              Ingresa código de sesión
            </label>
            <div style="display: flex; gap: 8px; align-items: center;">
              <input type="text" id="session-code-input" placeholder="Ej: UAH-2026" 
                style="flex: 1; min-width: 0; padding: 8px 10px; font-size: 0.85rem; font-family: var(--font-title); font-weight: 700; color: #0f172a; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 8px; outline: none; text-transform: uppercase;">
              <button type="button" class="btn-step-next" style="margin: 0; padding: 8px 14px; font-size: 0.78rem; white-space: nowrap;" onclick="handleEnterSessionCode()">
                Ingresar código
              </button>
            </div>
            <div id="session-code-feedback" style="display: none; font-size: 0.70rem; margin-top: 5px; font-weight: 600;"></div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">
              <button type="button" id="simulation-start-button" class="btn-step-next" style="flex: 1; min-width: 150px; margin: 0; justify-content: center;" onclick="startSimulationClock()">
                <span>▶ Iniciar simulación</span>
              </button>
              <button type="button" class="btn-step-prev" style="flex: 1; min-width: 150px; margin: 0; justify-content: center;" onclick="resetSimulators()">
                <span>↻ Reiniciar simuladores</span>
              </button>
            </div>
          </div>
        </div>`
      },
      {
        step: 2,
        tag: "Perfil del personaje",
        title: "Intereses personales y preferencias",
        desc: "En la sección de Personal (ícono barra inferior) ingresa a Intereses Personales y Preferencias e indica tus intereses y preferencias. ",
        view: "view-step-4",
        figureIcon: "👤",
        figureSvg: `<svg viewBox="0 0 52 52" style="width: 40px; height: 40px; display: block;" fill="none"><circle cx="26" cy="14" r="8" fill="#0284c7" /><path d="M10 40C10 31.5 17 25 26 25C35 25 42 31.5 42 40" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" /></svg>`
      },
      {
        step: 3,
        tag: "Perfil del personaje",
        title: "Estilo de vida valorado",
        desc: "",
        view: "view-anchors",
        figureIcon: "👤",
        figureSvg: `<svg viewBox="0 0 52 52" style="width: 40px; height: 40px; display: block;" fill="none"><circle cx="26" cy="14" r="8" fill="#0284c7" /><path d="M10 40C10 31.5 17 25 26 25C35 25 42 31.5 42 40" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" /></svg>`
      },
      {
        step: 4,
        tag: "Perfil del personaje",
        title: "Resumen del perfil",
        desc: "Ficha consolidada de tu personaje: revisa sus intereses y los valores de estilo de vida.",
        view: "view-character-summary",
        figureIcon: "👤",
        figureSvg: `<svg viewBox="0 0 52 52" style="width: 40px; height: 40px; display: block;" fill="none"><circle cx="26" cy="14" r="8" fill="#0284c7" /><path d="M10 40C10 31.5 17 25 26 25C35 25 42 31.5 42 40" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" /></svg>`
      },
      {
        step: 5,
        tag: "PRESUPUESTO INTELIGENTE",
        title: "Presupuesto",
        desc: "Definición de presupuesto: 50% Gastos Fijos, 30% Estilo de Vida y 20% Reservas."
      },
      {
        step: 6,
        tag: "PRIMER MES Y REALIDAD",
        title: "Inicio del Simulador",
        desc: "Se procesan tus compromisos iniciales: revisa tu liquidez real y capacidad de ahorro."
      },
      {
        step: 7,
        tag: "ECOSISTEMA FINANCIERO",
        title: "Ahorro, Inversión y Crédito",
        desc: "Simulador corriendo: los tres pilares del ecosistema financiero.",
        view: "view-character-summary"
      },
      {
        step: 8,
        tag: "CRITERIOS DE DECISIÓN",
        title: "Consideraciones al Invertir",
        desc: "Simulador corriendo: rentabilidad, liquidez y nivel de riesgo."
      },
      {
        step: 9,
        tag: "VARIABLES DEL DINERO",
        title: "Triángulo de la Inversión",
        desc: "Simulador corriendo: ninguna alternativa maximiza las tres variables a la vez.",
        hasTriangle: true
      },
      {
        step: 10,
        tag: "AHORRO CON PROPÓSITO",
        title: "Ahorrar y Guardar Dinero",
        desc: "Ver instrumentos de ahorro: separa reservas con metas específicas."
      },
      {
        step: 11,
        tag: "ESTILO DE VIDA Y BIENESTAR",
        title: "Darse un Gusto",
        desc: "Evento de darse un gusto: 4 alternativas según el perfil de tu personaje."
      },
      {
        step: 12,
        tag: "INSTRUMENTOS 1 • RENTA FIJA",
        title: "Instrumentos Comunes de Inversión",
        desc: "Ver instrumentos comunes: depósitos a plazo (DAP) con capital garantizado."
      },
      {
        step: 13,
        tag: "AHORRO PREVISIONAL",
        title: "APV y Cuenta 2",
        desc: "Ver instrumentos APV y Cuenta 2: beneficios tributarios y horizontes de ahorro."
      },
      {
        step: 14,
        tag: "INSTRUMENTOS 2 • BALANCEADOS",
        title: "Instrumentos Tipo 2: Fondos Mutuos",
        desc: "Ver instrumentos Fondos Mutuos y Cuenta 2: diversificación profesional y liquidez."
      },
      {
        step: 15,
        tag: "INSTRUMENTOS 3 • RENTA VARIABLE",
        title: "Instrumentos Tipo 3: Acciones y Cripto",
        desc: "Ver instrumentos Acciones y Cripto: mayor rentabilidad potencial y volatilidad."
      },
      {
        step: 16,
        tag: "GESTIÓN DE CARTERA",
        title: "\"No poner todos los huevos en la misma canasta\"",
        desc: "Simulador corriendo: diversificación por instrumento, plazo y sector."
      },
      {
        step: 17,
        tag: "SIMULACIÓN DE IMPACTO",
        title: "Evento Simulador: Choque de Mercado",
        desc: "Choque de Mercado: caída del 20% en el sector tecnológico."
      },
      {
        step: 18,
        tag: "PERFIL DE INVERSOR",
        title: "Perfil de Riesgo y Tolerancia",
        desc: "Simulador corriendo: la cartera correcta es la que te permite dormir tranquilo."
      },
      {
        step: 19,
        tag: "EVALUACIÓN OFICIAL",
        title: "Test de Perfil de Riesgo",
        desc: "Test de Perfil de Riesgo: clasifícate en Conservador, Moderado o Arriesgado."
      },
      {
        step: 20,
        tag: "REFLEXIÓN Y PORTAFOLIO",
        title: "Reflexión sobre Riesgos y Estrategia",
        desc: "Resultados del perfil: alinea tus horizontes de tiempo y tolerancia al riesgo."
      },
      {
        step: 21,
        tag: "OPORTUNIDAD PATRIMONIAL",
        title: "Evento: Oportunidad",
        desc: "Oportunidad: adquiere un activo o bien de valor según tu personalidad."
      },
      {
        step: 22,
        tag: "AJUSTE ESTRATÉGICO",
        title: "Actividad: Ajuste de Inversiones",
        desc: "Simulador corriendo: rebalanceo libre de cartera según tu perfil diagnosticado.",
        view: "view-character-summary"
      },
      {
        step: 23,
        tag: "MUNDO DEL CRÉDITO",
        title: "Tipos de Créditos y Mecánicas",
        desc: "Ver tipos de crédito: adelantar consumo presente comprometiendo ingresos futuros."
      },
      {
        step: 24,
        tag: "CRÉDITO ROTATIVO",
        title: "Tarjetas de Crédito y Pago Mínimo",
        desc: "Simulador corriendo: el pago mínimo capitaliza intereses y alarga la deuda."
      },
      {
        step: 25,
        tag: "LÍNEA DE CRÉDITO",
        title: "Línea de Crédito y Sobregiro",
        desc: "Simulador corriendo: salvavidas de emergencia inmediata con costo diario elevado."
      },
      {
        step: 26,
        tag: "CRÉDITO HIPOTECARIO",
        title: "Crédito Hipotecario y Bienes Raíces",
        desc: "Simulador corriendo: dividendos a largo plazo, pie y seguros obligatorios."
      },
      {
        step: 27,
        tag: "CRÉDITO DE CONSUMO",
        title: "Crédito de Consumo en Cuotas Fijas",
        desc: "Simulador corriendo: préstamos en cuotas pactadas y evaluación del CTC."
      },
      {
        step: 28,
        tag: "EVENTO SOCIAL",
        title: "Actividad Evento: Celebración",
        desc: "Simulador presenta situación de gasto por celebración según tu perfil."
      },
      {
        step: 29,
        tag: "PROTECCIÓN Y BLINDAJE",
        title: "Seguros y Protección",
        desc: "Simulador corriendo: se revisan opciones de seguro para blindar tu patrimonio."
      },
      {
        step: 30,
        tag: "GESTIÓN DE CRISIS",
        title: "Actividad Evento Negativo: Cisne Negro",
        desc: "El Cisne Negro: imprevistos mayores según perfil con timer de 15 segundos."
      },
      {
        step: 31,
        tag: "COMPARACIÓN TRANSPARENTE",
        title: "El CAE (Costo Anual Equivalente)",
        desc: "Simulador corriendo: compara créditos por CAE y no solo por tasa nominal."
      },
      {
        step: 32,
        tag: "MATEMÁTICA FINANCIERA",
        title: "Sistema de Amortización Francés",
        desc: "Simulador corriendo: cuotas fijas donde al inicio casi todo es interés."
      },
      {
        step: 33,
        tag: "INTERÉS COMPUESTO",
        title: "Interés Simple vs. Interés Compuesto",
        desc: "Simulador corriendo: la fuerza multiplicadora de generar intereses sobre intereses."
      },
      {
        step: 34,
        tag: "SIMULACIÓN DE TIEMPO",
        title: "Impacto del Interés en el Tiempo",
        desc: "Simulador corriendo: brecha acumulada entre ahorro con rentabilidad e intereses de deuda."
      },
      {
        step: 35,
        tag: "CASO PRÁCTICO REAL",
        title: "Dilema: Renovar Computador de $600.000",
        desc: "Simulador plantea dilema según perfil: ahorro previo vs. compra a crédito hoy."
      },
      {
        step: 36,
        tag: "CONTROL DE MANDO",
        title: "Revisión General del Tablero",
        desc: "Simulador corriendo: inspecciona tus indicadores consolidados de liquidez y deuda.",
        view: "view-character-summary"
      },
      {
        step: 37,
        tag: "PATRIMONIO Y BIENESTAR",
        title: "Patrimonio",
        desc: "Simulador corriendo: balance entre activos construidos, pasivos y paz mental.",
        view: "view-character-summary"
      },
      {
        step: 38,
        tag: "ÚLTIMAS DECISIONES",
        title: "Actividad Patrimonio: Ajustes Finales",
        desc: "Simulador corriendo: 60 segundos para prepagar deudas y reasignar fondos.",
        view: "view-character-summary"
      },
      {
        step: 39,
        tag: "HORIZONTE 8 AÑOS",
        title: "Actividad Patrimonio: Proyección Simulador",
        desc: "Simulador corriendo: 8 Años de Vida. El motor ejecuta la inercia compuesta de tus hábitos."
      },
      {
        step: 40,
        tag: "REFLEXIÓN Y APRENDIZAJES",
        title: "Reflexión Final: ¿Con qué me quedo?",
        desc: "Simulador corriendo: síntesis de aprendizajes para la vida cotidiana."
      },
      {
        step: 41,
        tag: "ESPACIO DE PREGUNTAS",
        title: "Preguntas",
        desc: "Simulador corriendo: resolución de inquietudes prácticas con el facilitador."
      },
      {
        step: 42,
        tag: "CIERRE Y DESPEDIDA",
        title: "Cierre Final del Taller",
        desc: "Simulador corriendo: felicitaciones por completar la experiencia vivencial."
      }
    ];

    // OPCIONES GLOBALES DE ESTILO DE VIDA (CON ÍCONOS Y REFERENCIAS)
    const homeOptions = [
      { name: 'Condominio elegante', sub: 'Casa o departamento. Seguridad y espacios comunes.', icon: '🏠' },
      { name: 'Departamento Céntrico', sub: 'Cerca de servicios y transporte.', icon: '🏙️' },
      { name: 'Casa o departamento en vida de barrio', sub: 'Comercio local y vida de barrio.', icon: '🏡' },
      { name: 'Parcela de agrado', sub: 'Espacio y naturaleza.', icon: '🌳' }
    ];

    const corredoraHousingCatalog = [
      {
        id: 'condominio_casa', preferenceIndex: 0, preferenceName: 'Condominio Elegante',
        name: 'Casa en condominio', icon: '🏡', priceUF: 5500, monthlyRent: 1082500, value: 5500 * 41000, bedrooms: '4', bathrooms: 3,
        desc: 'Casa ubicada en un condominio privado con acceso controlado, áreas comunes y un entorno cuidado. Combina seguridad, comodidad y calidad de vida.'
      },
      {
        id: 'condominio_departamento', preferenceIndex: 0, preferenceName: 'Condominio Elegante',
        name: 'Departamento en condominio', icon: '🏢', priceUF: 3250, monthlyRent: 655000, value: 3250 * 41000, bedrooms: '3', bathrooms: 2,
        desc: 'Departamento moderno dentro de un condominio con espacios comunes y acceso controlado. Ofrece seguridad y un entorno residencial de buen nivel.'
      },
      {
        id: 'central_departamento_grande', preferenceIndex: 1, preferenceName: 'Tipo Conectividad Central',
        name: 'Departamento céntrico grande', icon: '🏙️', priceUF: 3750, monthlyRent: 830000, value: 3750 * 41000, bedrooms: '3', bathrooms: 2,
        desc: 'Departamento amplio ubicado cerca de centros comerciales, servicios, transporte público, oficinas y espacios de recreación. Ideal para familias que privilegian la conectividad y la vida urbana.'
      },
      {
        id: 'central_departamento_ambiente', preferenceIndex: 1, preferenceName: 'Tipo Conectividad Central',
        name: 'Departamento céntrico de un ambiente', icon: '🏢', priceUF: 1400, monthlyRent: 285000, value: 1400 * 41000, bedrooms: '1 ambiente', bathrooms: 1,
        desc: 'Departamento compacto en una ubicación céntrica, con acceso rápido a transporte, comercio y servicios esenciales. Ideal para una o dos personas.'
      },
      {
        id: 'barrio_casa', preferenceIndex: 2, preferenceName: 'Vida de Barrio',
        name: 'Casa en barrio residencial', icon: '🏘️', priceUF: 3000, monthlyRent: 725000, value: 3000 * 41000, bedrooms: '3', bathrooms: 2,
        desc: 'Casa familiar situada en un barrio tranquilo, con acceso a colegios, comercio local y espacios comunitarios. Ideal para una vida estable y cercana a la comunidad.'
      },
      {
        id: 'barrio_departamento', preferenceIndex: 2, preferenceName: 'Vida de Barrio',
        name: 'Departamento en barrio residencial', icon: '🏢', priceUF: 1750, monthlyRent: 460000, value: 1750 * 41000, bedrooms: '3', bathrooms: 1,
        desc: 'Departamento funcional en una zona residencial consolidada, con servicios básicos cercanos y un ambiente tranquilo.'
      },
      {
        id: 'parcela_casa_5000', preferenceIndex: 3, preferenceName: 'Parcela de Agrado',
        name: 'Parcela de agrado 5.000 m² con casa', icon: '🌲', priceUF: 4500, monthlyRent: 940000, value: 4500 * 41000, bedrooms: '4', bathrooms: 2, landArea: '5.000 m²',
        desc: 'Amplia parcela de 5.000 m² con una cómoda vivienda de 4 dormitorios y 2 baños. Ofrece privacidad, contacto con la naturaleza y espacio para proyectos familiares, recreativos o agrícolas a pequeña escala.'
      },
      {
        id: 'parcela_casa_3000', preferenceIndex: 3, preferenceName: 'Parcela de Agrado',
        name: 'Terreno amplio con casa 3.000 m²', icon: '🌳', priceUF: 3750, monthlyRent: 815000, value: 3750 * 41000, bedrooms: '3', bathrooms: 1, landArea: '3.000 m²',
        desc: 'Propiedad ubicada en un sector tranquilo y urbanizado, alejado del ruido de la ciudad. Cuenta con 3.000 m² de terreno y una casa de 3 dormitorios y 1 baño, ideal para quienes buscan calidad de vida y mayor espacio exterior.'
      }
    ];

    const jobOptions = [
      { name: 'Tener personal o gente a cargo', sub: 'Liderar y coordinar un equipo.', icon: '👥', salary: 1100000 },
      { name: 'Relacionarse con público o clientes', sub: 'Atención y trato directo.', icon: '🤝', salary: 1200000 },
      { name: 'Ingresos estables mensuales', sub: 'Ingresos fijos y previsibles.', icon: '💰', salary: 500000 },
      { name: 'Labores de oficio o dinámicas', sub: 'Trabajo más práctico o de terreno y menos administrativo.', icon: '🛠️', salary: 2400000 }
    ];

    const transportOptions = [
      { name: 'SUV o camioneta', sub: 'Espacio para pasajeros y carga.', icon: '🚙' },
      { name: 'City Car o Moto', sub: 'Traslado ágil y económico.', icon: '🚗🛵' },
      { name: 'Locomoción colectiva', sub: 'Bus, metro y transporte compartido.', icon: '🚌' },
      { name: 'Deportivo o de lujo', sub: 'Diseño, comodidad y alto rendimiento.', icon: '🏎️' }
    ];


    // CATÁLOGO DE SECCIONES POR LUGAR (100% ALINEADO A Opciones iconos.txt CON ÍCONOS CONTEXTUALES)
    const hubsData = {
      banco: {
        title: "Banco",
        subtitle: "Servicios financieros y cuentas bancarias",
        sections: [
          {
            id: "ahorro",
            name: "Cuenta Ahorro",
            icon: "🐖",
            desc: "Lugar seguro para guardar para el futuro donde nunca perderás.",
            detailDesc: "Diseñada especialmente para construir tu fondo de tranquilidad y resguardar tu capital a mediano y largo plazo. Ofrece un interés anual garantizado de UF + 1,0% (protegiéndote de la inflación). Opera bajo la modalidad de giro diferido con un máximo de 6 giros al año para conservar los intereses devengados, sin costo de mantención."
          },
          {
            id: "rut_vista",
            name: "Cuenta RUT / Vista",
            icon: "💳",
            desc: "Cuenta vista líquida para recibir, depositar y administrar tu dinero.",
            detailDesc: "Cuenta sin requisitos de renta mínima, costo de apertura ni mantención mensual. Permite mantener fondos disponibles, depositar, girar y transferir dinero."
          },
          {
            id: "corriente",
            name: "Cuenta Corriente",
            icon: "🏦",
            desc: "Manejo total de tu dinero con chequera, transferencias y respaldo.",
            detailDesc: "Servicio bancario integral para centralizar todos tus movimientos financieros de alto volumen. Incluye talonario de cheques, transferencias interbancarias sin límites básicos y acceso a la plataforma corporativa del banco para respaldar tu actividad profesional o comercial."
          },
          {
            id: "linea",
            name: "Líneas de Crédito",
            icon: "⚡",
            desc: "Un salvavidas de liquidez inmediata para salir de cualquier apuro.",
            detailDesc: "Un monto de respaldo precargado asociado a tu cuenta bancaria que se activa automáticamente solo cuando te quedas sin saldo. Funciona como un fondo de auxilio para emergencias imprevistas, calculando intereses diarios únicamente sobre los días y el monto exacto que utilices."
          },
          {
            id: "tarjeta",
            name: "Tarjeta de Crédito",
            icon: "💳",
            desc: "Compra hoy lo que necesitas y fináncialo en cómodas cuotas.",
            detailDesc: "Instrumento de financiamiento rotativo que te permite adquirir bienes y servicios de inmediato, difiriendo el pago a fin de mes o en cuotas mensuales. Si pagas el total facturado a tiempo evitas intereses; si pagas el mínimo, se acumulan altos cargos financieros."
          },
          {
            id: "credito_consumo",
            name: "Crédito de Consumo",
            icon: "💵",
            desc: "Financia proyectos personales con cuotas mensuales.",
            detailDesc: "Solicita un monto para tus proyectos y revisa una estimación de cuotas antes de confirmar."
          },
          {
            id: "credito_hipotecario",
            name: "Crédito Hipotecario",
            icon: "🏠",
            desc: "Financia una vivienda con pagos mensuales a largo plazo.",
            detailDesc: "Revisa el monto solicitado, el plazo y el dividendo mensual estimado antes de confirmar."
          },
          {
            id: "fondos",
            name: "Fondos Mutuos",
            icon: "📊",
            desc: "Haz crecer tu dinero en manos de expertos para multiplicar tu ahorro.",
            detailDesc: "Vehículo de inversión colectiva donde tu capital se une al de otros inversionistas para ser administrado por un equipo profesional. Diversifica automáticamente en decenas de instrumentos (renta fija, acciones o bonos) adaptándose a tu perfil de riesgo para ganarle a la inflación."
          },
          {
            id: "dap",
            name: "Depósitos a Plazo (DAP)",
            icon: "⏳",
            desc: "Rentabilidad fija y garantizada con cero riesgo para tu capital.",
            detailDesc: "Inversión a término fijo donde entregas un monto al banco por un periodo acordado (30, 60, 90 o 360 días) a cambio de una ganancia pactada de antemano. Es el instrumento más seguro del mercado: rentabilidad 100% garantizada, cero volatilidad y protección total del capital."
          },
          {
            id: "seguros",
            name: "Seguros",
            icon: "🛡️",
            desc: "Protege tu tranquilidad y tu patrimonio ante cualquier imprevisto.",
            detailDesc: "Pólizas de protección financiera (salud, vida, hogar, cesantía o auto) que blindan tu economía familiar. A cambio de una prima mensual accesible, transfieres el riesgo económico de accidentes, enfermedades o pérdidas materiales a la aseguradora, evitando la quiebra personal."
          }
        ]
      },
      inversiones: {
        title: "Cuentas e inversiones",
        subtitle: "Cuentas, créditos, seguros, inversiones e inmuebles",
        sections: [
          { id: "apv", name: "Ahorro Previsional Voluntario (APV)", icon: "🧓", desc: "Ahorro para pensión con beneficio estatal (15% Régimen A o tributario B)." },
          { id: "cuenta2", name: "Ahorro Cuenta 2", icon: "📈", desc: "Inversión libre en multifondos AFP con bajas comisiones y hasta 24 giros/año." },
          { id: "etf", name: "Fondos Indexados y ETF", icon: "🌐", desc: "ETFs y fondos mutuos que siguen índices locales e internacionales." },
          { id: "acciones", name: "Compra de Acciones", icon: "📉", desc: "Renta variable en Bolsa con dividendos, corretaje y alta volatilidad." },
          { id: "bonos_corp", name: "Bonos Corporativos", icon: "📜", desc: "Deuda emitida por empresas en UF con pago de interés periódico." },
          { id: "bonos_estado", name: "Bonos del Estado", icon: "🇨🇱", desc: "BTP/BTU, bonos del Banco Central y emisiones soberanas temáticas ESG." },
          { id: "cripto", name: "Compra/Venta Criptomonedas", icon: "🪙", desc: "Activos digitales descentralizados de extrema volatilidad y sin garantía CMF." },
          { id: "moneda_ext", name: "Compra/Venta Moneda Extranjera", icon: "💱", desc: "Dólares y Euros con tipo de cambio variable y diferencial (spread) cambiario." },
          { id: "fraccionada", name: "Inversión Inmobiliaria Fraccionada", icon: "🏢", desc: "Compra fracciones de propiedades en renta desde montos accesibles." },
          { id: "startups", name: "Participación en Startups", icon: "🚀", desc: "Capital de riesgo en empresas emergentes: alto potencial e iliquidez inicial." },
          { id: "billeteras", name: "Billeteras Electrónicas", icon: "📱", desc: "Cuentas digitales con rentabilidad diaria automática y liquidez inmediata." }
        ]
      },
      corredora: {
        title: "Corredora",
        subtitle: "Gestión inmobiliaria y corretaje de propiedades",
        sections: [
          { name: "Propiedades en venta y arriendo", icon: "🏘️", desc: "Amplia oferta de viviendas: departamentos y casas céntricos, en condominios, barrios residenciales, y parcelas.", action: "renderCorredoraStage('ambos')" },
          { name: "Gestionar Venta", icon: "🤝", desc: "Publica una propiedad propia, define el precio y sigue el proceso de venta.", action: "renderCorredoraSalesManagement()" },
          { name: "Gestionar Arriendo", icon: "📝", desc: "Publica tus propiedades en arriendo y administra los ingresos y comisiones.", action: "renderCorredoraRentalManagement()" }
        ]
      },
      comercio: {
        title: "Comercio y Servicios",
        subtitle: "Compras, consumo y servicios cotidianos",
        sections: [
          { name: "Comida", icon: "🛒", disabled: true },
          { name: "Farmacia", icon: "💊", desc: "Compra medicamentos recetados para recuperar tu bienestar.", action: "renderComercioStage('farmacia')" },
          { name: "Multitienda", icon: "🏬", disabled: true },
          { name: "Muebles y Electrónicos", icon: "🛋️", desc: "Muebles para el hogar y equipos electrónicos de distintas gamas.", action: "renderComercioStage('muebles_electronica')" },
          { name: "Automotora", icon: "🚗", desc: "Compra y venta de autos, motos, SUV y vehículos de lujo.", action: "renderComercioStage('automotora')" },
          { name: "Compra de Oro, Plata y Joyas", icon: "💍", disabled: true },
          { name: "Tienda de Hobbies", icon: "🎨", disabled: true },
          { name: "Ropa e implementos deportivos", icon: "🏅", disabled: true },
          { name: "Reparaciones del hogar", icon: "🛠️", desc: "Repara deterioros o realiza mejoras en tus propiedades.", action: "renderComercioStage('reparaciones')" },
          { name: "Mecánico", icon: "🔧", desc: "Taller para reparar daños menores o graves de tus vehículos.", action: "renderComercioStage('mecanico')" },
          { name: "Veterinario y albergue de adopciones", icon: "🐾", desc: "Adopta una mascota y atiende consultas veterinarias.", action: "renderComercioStage('veterinario')" },
          { name: "Hospital y Urgencia", icon: "🏥", desc: "Atención médica para molestias leves o graves de salud.", action: "renderComercioStage('hospital')" }
        ]
      },
      actividades: {
        title: "Actividades",
        subtitle: "Recreación, eventos y vida social",
        sections: [
          { name: "Cine y Teatro", icon: "🎬", desc: "Películas por género y obras de teatro.", action: "renderActividadesStage('cine_teatro')" },
          { name: "Conciertos", icon: "🎸", desc: "Bares locales, salas especializadas y grandes recintos.", action: "renderActividadesStage('conciertos')" },
          { name: "Restaurant", icon: "🍽️", desc: "Gastronomía variada desde fuente de soda hasta cocina gourmet.", action: "renderActividadesStage('restaurant')" },
          { name: "Deporte y Gimnasio", icon: "🏋️", desc: "Talleres, clases, ligas y planes de gimnasio.", action: "renderActividadesStage('deporte')" },
          { name: "Viajes y Turismo", icon: "✈️", desc: "Paseos, destinos nacionales e internacionales.", action: "renderActividadesStage('viajes')" },
          { name: "Celebraciones", icon: "🎉", desc: "Servicio a domicilio y reserva de salas de eventos.", action: "renderActividadesStage('celebraciones')" }
        ]
      },
      trabajo: {
        title: "Trabajo",
        subtitle: "Desarrollo profesional e ingresos laborales",
        sections: [
          { name: "Negociación Salarial", desc: "Ascensos y aumentos", icon: "📈", action: "renderTrabajoStage('negociacion')" },
          { name: "Capacitación", desc: "Cursos y certif.", icon: "🎓", action: "renderTrabajoStage('capacitacion')" },
          { name: "Búsqueda de Trabajo", desc: "Ofertas y postulación", icon: "🔍", action: "renderTrabajoStage('busqueda')" }
        ]
      },
      estado: {
        title: "Mi perfil",
        subtitle: "Vida personal, bienestar y finanzas del personaje",
        sections: [
          { name: "Grado de Bienestar", icon: "🧘", desc: "Tranquilidad, calidad de vida y salud integral" },
          { name: "Perfil del Personaje", icon: "👤", desc: "Estilo de vida, vivienda, trabajo e intereses personales" },
          { name: "Presupuesto de Gastos", icon: "📊", desc: "Distribución 50% fijos, 30% estilo de vida, 20% reservas" },
          { name: "Patrimonio & Liquidez", icon: "💰", desc: "Efectivo disponible, reservas e inversiones totales" },
          { name: "Perfil de Inversionista", icon: "🎯", desc: "Tolerancia al riesgo, liquidez y horizonte" }
        ]
      },
      asesor: {
        title: "Asesor Financiero",
        subtitle: "Guía práctica de conceptos y decisiones financieras",
        sections: []
      }
    };

    // CATÁLOGO DE CURSOS DE CAPACITACIÓN (8 CURSOS EN 4 ÁREAS)
    const coursesCatalogData = [
      // 1. ÁREA CAPACITACIÓN
      {
        id: "cap_intermedio",
        code: "a",
        name: "Curso de Capacitación Nivel Intermedio",
        shortName: "Capacitación Intermedio",
        area: "capacitacion",
        areaLabel: "Capacitación",
        areaIcon: "🎓",
        level: "intermedio",
        levelLabel: "Intermedio",
        price: 50000,
        hours: 24,
        durationMonths: 1,
        desc: "Herramientas operativas y técnicas para el desarrollo de competencias laborales.",
        prereqId: null,
        favorsJobs: ["job_op2", "job_op3", "job_op4", "job_op5", "job_op6"],
        gainFavored: 0.10,
        gainBase: 0.03,
        promotes: false
      },
      {
        id: "cap_avanzado",
        code: "b",
        name: "Curso de Capacitación Nivel Avanzado",
        shortName: "Capacitación Avanzado",
        area: "capacitacion",
        areaLabel: "Capacitación",
        areaIcon: "🎓",
        level: "avanzado",
        levelLabel: "Avanzado",
        price: 120000,
        hours: 160,
        durationMonths: 6,
        desc: "Metodologías avanzadas de optimización y liderazgo de equipos técnicos.",
        prereqId: "cap_intermedio",
        favorsJobs: ["job_op2", "job_op3", "job_op6"],
        gainFavored: 0.15,
        gainBase: 0.03,
        promotes: true
      },

      // 2. ÁREA COMERCIAL
      {
        id: "com_intermedio",
        code: "c",
        name: "Curso Comercial Nivel Intermedio",
        shortName: "Comercial Intermedio",
        area: "comercial",
        areaLabel: "Comercial",
        areaIcon: "🤝",
        level: "intermedio",
        levelLabel: "Intermedio",
        price: 250000,
        hours: 30,
        durationMonths: 1,
        desc: "Técnicas de negociación, prospección de clientes y gestión de relaciones comerciales.",
        prereqId: null,
        favorsJobs: ["job_op1", "job_op4", "job_op5"],
        gainFavored: 0.10,
        gainBase: 0.02,
        promotes: false
      },
      {
        id: "com_avanzado",
        code: "d",
        name: "Curso Comercial Nivel Avanzado",
        shortName: "Comercial Avanzado",
        area: "comercial",
        areaLabel: "Comercial",
        areaIcon: "🤝",
        level: "avanzado",
        levelLabel: "Avanzado",
        price: 1750000,
        hours: 176,
        durationMonths: 8,
        desc: "Estrategias de expansión comercial, dirección de cuentas clave y cierre de negocios.",
        prereqId: "com_intermedio",
        favorsJobs: ["job_op4"],
        gainFavored: 0.15,
        gainBase: 0.02,
        promotes: true
      },

      // 3. ÁREA ADMINISTRACIÓN
      {
        id: "adm_intermedio",
        code: "e",
        name: "Curso de Administración Nivel Intermedio",
        shortName: "Administración Intermedio",
        area: "administracion",
        areaLabel: "Administración",
        areaIcon: "📋",
        level: "intermedio",
        levelLabel: "Intermedio",
        price: 350000,
        hours: 38,
        durationMonths: 2,
        desc: "Control presupuestario, gestión documental y coordinación de procesos operativos.",
        prereqId: null,
        favorsJobs: ["job_op1", "job_op3", "job_op5", "job_op6"],
        gainFavored: 0.10,
        gainBase: 0.03,
        promotes: false
      },
      {
        id: "adm_avanzado",
        code: "f",
        name: "Curso de Administración Nivel Avanzado",
        shortName: "Administración Avanzado",
        area: "administracion",
        areaLabel: "Administración",
        areaIcon: "📋",
        level: "avanzado",
        levelLabel: "Avanzado",
        price: 1550000,
        hours: 180,
        durationMonths: 8,
        desc: "Planificación estratégica corporativa, gobierno interno y gestión organizacional.",
        prereqId: "adm_intermedio",
        favorsJobs: ["job_op1", "job_op3"],
        gainFavored: 0.15,
        gainBase: 0.03,
        promotes: true
      },

      // 4. ÁREA ESPECIALIZACIÓN
      {
        id: "esp_intermedio",
        code: "g",
        name: "Curso de Especialización Nivel Intermedio",
        shortName: "Especialización Intermedio",
        area: "especializacion",
        areaLabel: "Especialización",
        areaIcon: "🔬",
        level: "intermedio",
        levelLabel: "Intermedio",
        price: 550000,
        hours: 36,
        durationMonths: 2,
        desc: "Profundización técnica aplicada y metodologías analíticas de especialidad.",
        prereqId: null,
        favorsJobs: ["job_op1", "job_op2", "job_op4", "job_op5", "job_op6"],
        gainFavored: 0.10,
        gainBase: 0.05,
        promotes: false
      },
      {
        id: "esp_avanzado",
        code: "h",
        name: "Curso de Especialización Nivel Avanzado",
        shortName: "Especialización Avanzado",
        area: "especializacion",
        areaLabel: "Especialización",
        areaIcon: "🔬",
        level: "avanzado",
        levelLabel: "Avanzado",
        price: 1350000,
        hours: 190,
        durationMonths: 10,
        desc: "Innovación aplicada, arquitectura técnica compleja y dirección de proyectos clave.",
        prereqId: "esp_intermedio",
        favorsJobs: ["job_op2"],
        gainFavored: 0.15,
        gainBase: 0.05,
        promotes: true
      }
    ];

    // CATÁLOGO DE OFERTAS DE TRABAJO (6 OPCIONES EN 2 COLUMNAS)
    const jobOffersData = [
      {
        id: "job_op1",
        code: "Opción 1",
        name: "Responsabilidad Directiva",
        preferenceIndexes: [0, 2],
        badge: "Directivo",
        badgeClass: "job-badge-directiva",
        icon: "🏛️",
        grossSalary: 3125000,
        salary: 2500000,
        conditions: "Contrato formal, gestión estratégica y toma de decisiones, sin horario fijo.",
        requirements: "Requiere un año de experiencia laboral acumulada y al menos la certificación de un curso.",
        hasExpReq: true,
        hasCourseReq: true,
        reqs: [
          {
            id: 'exp',
            label: 'Experiencia laboral previa',
            desc: 'La experiencia se suma entre trabajos y períodos; no tiene que ser continua.',
            check: () => getTotalWorkExperienceMonths() >= 12
          },
          {
            id: 'course',
            label: 'Certificación de un curso',
            desc: 'Se requiere al menos la certificación de un curso.',
            check: () => Boolean(state.courses && state.courses.length >= 1)
          }
        ]
      },
      {
        id: "job_op2",
        code: "Opción 2",
        name: "Profesional Especializado",
        preferenceIndexes: [2, 3],
        badge: "Especializado",
        badgeClass: "job-badge-especializado",
        icon: "🔬",
        grossSalary: 2625000,
        salary: 2100000,
        conditions: "Contrato formal, funciones técnicas avanzadas, horario flexible.",
        requirements: "Requiere un año de experiencia laboral acumulada y al menos la certificación de un curso.",
        hasExpReq: true,
        hasCourseReq: true,
        reqs: [
          {
            id: 'exp',
            label: 'Experiencia laboral previa',
            desc: 'La experiencia se suma entre trabajos y períodos; no tiene que ser continua.',
            check: () => getTotalWorkExperienceMonths() >= 12
          },
          {
            id: 'course',
            label: 'Certificación de un curso',
            desc: 'Se requiere al menos la certificación de un curso.',
            check: () => Boolean(state.courses && state.courses.length >= 1)
          }
        ]
      },
      {
        id: "job_op3",
        code: "Opción 3",
        name: "Gestión Operativa / Administrativa",
        preferenceIndexes: [0, 2],
        badge: "Operativo",
        badgeClass: "job-badge-operativo",
        icon: "📋",
        grossSalary: 1185000,
        salary: 950000,
        conditions: "Contrato formal, jornada fija regular, funciones operativas continuas.",
        requirements: "Requiere al menos la certificación de un curso.",
        hasExpReq: false,
        hasCourseReq: true,
        reqs: [
          {
            id: 'course',
            label: 'Certificación de un curso',
            desc: 'Se requiere al menos la certificación de un curso.',
            check: () => Boolean(state.courses && state.courses.length >= 1)
          }
        ]
      },
      {
        id: "job_op4",
        code: "Opción 4",
        name: "Gestión Comercial & Servicios",
        preferenceIndexes: [1],
        badge: "Comercial",
        badgeClass: "job-badge-comercial",
        icon: "🤝",
        grossSalary: 812000,
        salary: 650000,
        isCommercial: true,
        conditions: "Contrato formal, gestión comercial con metas variables de desempeño.",
        requirements: "No requiere experiencia previa ni cursos de especialización.",
        hasExpReq: false,
        hasCourseReq: false,
        reqs: []
      },
      {
        id: "job_op5",
        code: "Opción 5",
        name: "Independiente / Freelance",
        preferenceIndexes: [1, 3],
        badge: "Freelance",
        badgeClass: "job-badge-freelance",
        icon: "⚡",
        salary: 950000,
        isFreelance: true,
        conditions: "Emisión de boletas de honorarios, flexibilidad y gestión autónoma del tiempo.",
        requirements: "No requiere experiencia previa ni cursos de especialización.",
        hasExpReq: false,
        hasCourseReq: false,
        reqs: []
      },
      {
        id: "job_op6",
        code: "Opción 6",
        name: "Apoyo Operativo",
        preferenceIndexes: [2, 3],
        badge: "Apoyo",
        badgeClass: "job-badge-apoyo",
        icon: "📦",
        grossSalary: 556000,
        salary: 450000,
        conditions: "Contrato formal con cotizaciones al día, jornada laboral completa estándar.",
        requirements: "No requiere experiencia previa ni cursos de especialización.",
        hasExpReq: false,
        hasCourseReq: false,
        reqs: []
      }
    ];


    function getInsuranceCoverages(insuranceId) {
      const map = {
        automotriz: [
          '✓ Daños materiales por colisión, volcamiento o choques.',
          '✓ Pérdida total y robo del vehículo asegurado.',
          '✓ Responsabilidad civil ante daños a terceras personas o vehículos.',
          '✓ Asistencia en ruta 24/7 (servicio de grúa, puente de batería y cerrajería).'
        ],
        vivienda: [
          '✓ Incendio estructural y daños por humo o explosión.',
          '✓ Terremotos, sismos y tsunamis (daños a la estructura del inmueble).',
          '✓ Inundaciones y desastres climáticos naturales.',
          '⛔ IMPORTANTE: NO cubre robos ni perdida de muebles o pertenencias.'
        ],
        incendio_sismo: [
          '✓ Daños estructurales por incendio.',
          '✓ Daños estructurales por sismo y terremoto.',
          '✓ Protección vinculada al crédito hipotecario activo.'
        ],
        fraude: [
          '✓ Robo de dinero en efectivo extraído por asalto físico en cajeros automáticos.',
          '✓ Giros, compras o transferencias forzadas bajo intimidación o coacción física.',
          'ℹ️ Nota: Clonaciones y fraudes electrónicos ya los cubre gratis la Ley de Fraudes.'
        ],
        desgravamen: [
          '✓ Pago íntegro del saldo adeudado de tu crédito o sobregiro ante fallecimiento.',
          '✓ Cobertura ante invalidez total y permanente del titular.',
          '✓ Libera a tus avales y familiares de asumir o heredar tus deudas bancarias.'
        ],
        cesantia: [
          '✓ Pago directo de 4 a 6 cuotas mensuales consecutivas de tu deuda crediticia.',
          '✓ Aplica ante despido involuntario (necesidades de la empresa).',
          '✓ Protege tu historial crediticio mientras buscas una nueva ocupación laboral.'
        ],
        vida: [
          '✓ Tus beneficiarios recibirán $20.000.000 en dinero en efectivo de libre disposición.',
          '✓ Cobertura total ante fallecimiento por cualquier causa.',
          '✓ Anticipo del 100% del capital ($20.000.000) ante invalidez total y permanente por accidente o enfermedad.'
        ],
        salud: [
          '✓ Reembolso de gastos hospitalarios, cirugías e internaciones clínicas.',
          '✓ Cobertura ambulatoria en consultas médicas, exámenes y urgencias.',
          '✓ Cubre el copago restante tras el descuento de Fonasa o Isapre.'
        ]
      };
      return map[insuranceId] || [];
    }

    const segurosCatalog = [
      {
        id: 'fraude',
        name: 'Seguro de Fraude',
        icon: '🛡️',
        costMonthly: 1150,
        costDisplay: '$1.150/mes',
        desc: 'Protección ante asaltos en cajeros, fraudes presenciales y compras forzadas.',
        requirementDesc: 'Requiere tener Cuenta RUT/Vista, Corriente o Tarjeta.',
        isMultiAsset: false,
        checkEligible: () => getUserInsuranceAssets('fraude').length > 0,
        note: 'Opcional: la Ley de Fraudes chilena ya cubre clonaciones y transferencias no autorizadas sin costo.'
      },
      {
        id: 'desgravamen',
        name: 'Seguro de Desgravamen',
        icon: '📑',
        costMonthly: 1900,
        costDisplay: '$1.900/mes',
        desc: 'Cubre el saldo insoluto de tu crédito o cupo utilizado ante fallecimiento.',
        requirementDesc: 'Requiere tener Línea de Crédito o Crédito/Deuda activa.',
        isMultiAsset: false,
        checkEligible: () => getUserInsuranceAssets('desgravamen').length > 0,
        note: 'Obligatorio en créditos y sobregiros para mantener el cupo disponible.'
      },
      {
        id: 'cesantia',
        name: 'Seguro de Cesantía',
        icon: '💼',
        costMonthly: 4500,
        costDisplay: '$4.500/mes',
        desc: 'Paga de 4 a 6 cuotas de tus compromisos de crédito en caso de desempleo involuntario.',
        requirementDesc: 'Requiere tener un Crédito activo y actividad laboral.',
        isMultiAsset: false,
        checkEligible: () => getUserInsuranceAssets('cesantia').length > 0 && state.currentJob !== null,
        note: 'Salvaguarda tu historial crediticio si pierdes tu trabajo involuntariamente.'
      },
      {
        id: 'automotriz',
        name: 'Seguro Automotriz',
        icon: '🚗',
        costMonthly: 28000,
        costDisplay: 'Desde $28.000/mes',
        desc: 'Póliza individual por vehículo ante choques, pérdida total y robo. El precio depende del vehículo asegurado.',
        requirementDesc: 'Requiere tener al menos un vehículo propio registrado a tu nombre.',
        isMultiAsset: true,
        checkEligible: () => getUserInsuranceAssets('automotriz').length > 0,
        note: 'Tarifa individual: cada vehículo asegurado cuenta con su propia prima según tasación comercial.'
      },
      {
        id: 'vivienda',
        name: 'Seguro de Vivienda / Hogar',
        icon: '🏠',
        costMonthly: 11000,
        costDisplay: 'Desde $11.000/mes',
        desc: 'Protege tu inmueble ante incendios, sismos y catástrofes (no cubre robos). El precio depende de la propiedad.',
        requirementDesc: 'Requiere tener al menos una propiedad o inmueble registrado a tu nombre.',
        isMultiAsset: true,
        checkEligible: () => getUserInsuranceAssets('vivienda').length > 0,
        note: 'Tarifa individual por inmueble según valor asegurable. No cubre robos ni perdida de muebles o pertenencias.'
      },
      {
        id: 'incendio_sismo',
        name: 'Seguro de Incendio y Sismo Hipotecario',
        icon: '🏠',
        costMonthly: 11000,
        costDisplay: '$11.000/mes (referencial)',
        desc: 'Protección estructural ante incendio y sismo asociada a un crédito hipotecario activo.',
        requirementDesc: 'Se mantiene mientras exista un crédito hipotecario activo.',
        isMultiAsset: false,
        checkEligible: () => getUserInsuranceAssets('incendio_sismo').length > 0,
        note: 'Póliza obligatoria vinculada al crédito hipotecario; no se puede terminar antes de liquidar el crédito.'
      },
      {
        id: 'vida',
        name: 'Seguro de Vida',
        icon: '❤️',
        costMonthly: 9500,
        costDisplay: '$9.500/mes',
        desc: '¡Protege hoy el futuro de quienes más amas! Garantiza un respaldo blindado en efectivo para que a tu familia nunca le falte nada, pase lo que pase.',
        requirementDesc: 'Libre contratación (beneficiarios legales o designados).',
        isMultiAsset: false,
        checkEligible: () => true,
        note: 'Capital asegurado de $20.000.000 (aprox. 525 UF), monto estándar de alta demanda en Chile para protección familiar.'
      },
      {
        id: 'salud',
        name: 'Seguro de Salud (Complementario)',
        icon: '🏥',
        costMonthly: 14000,
        costDisplay: '$14.000/mes',
        desc: 'Reembolsa copagos no cubiertos por Fonasa o Isapre en consultas, hospitalización y farmacia.',
        requirementDesc: 'Libre contratación (sin pre-requisitos de bienes).',
        isMultiAsset: false,
        checkEligible: () => true,
        note: 'Amortigua gastos médicos de alto costo y exámenes ambulatorios.'
      }
    ];


    // ==========================================================================
    // TEST OFICIAL DE PERFIL DE RIESGO (5 PREGUNTAS DEL PDF UAH / EXPERIAN)
    // ==========================================================================
    const officialRiskQuestions = [
      {
        question: "1. ¿Cuál es tu objetivo principal al momento de invertir?",
        options: [
          { text: "A) Proteger mi capital y evitar pérdidas a toda costa", points: 1 },
          { text: "B) Rentabilidad moderada asumiendo algo de fluctuación y posibles pérdidas", points: 2 },
          { text: "C) Maximizar ganancias asumiendo alta volatilidad y riesgos", points: 3 }
        ]
      },
      {
        question: "2. ¿Qué harías si tu inversión pierde un 15% de su valor en un solo mes?",
        options: [
          { text: "A) Vendo inmediatamente todo para no seguir perdiendo", points: 1 },
          { text: "B) Espero unos meses para ver si mi inversión se recupera", points: 2 },
          { text: "C) Aprovecho los precios bajos para invertir más", points: 3 }
        ]
      },
      {
        question: "3. ¿Por cuánto tiempo estás dispuesto a mantener tu inversión sin retirar el dinero?",
        options: [
          { text: "A) Menos de 1 año (necesito liquidez o acceso inmediato)", points: 1 },
          { text: "B) Entre 1 y 5 años (mediano plazo)", points: 2 },
          { text: "C) Más de 5 años (largo plazo)", points: 3 }
        ]
      },
      {
        question: "4. Si una inversión de alto riesgo cayera fuertemente, ¿cuál sería tu reacción emocional?",
        options: [
          { text: "A) Gran angustia; preferiría no volver a invertir en eso", points: 1 },
          { text: "B) Preocupación, pero evaluaría la situación con calma", points: 2 },
          { text: "C) Tranquilidad; entiendo que el riesgo es parte del retorno", points: 3 }
        ]
      },
      {
        question: "5. ¿Qué porcentaje de tus ingresos o ahorros mensuales estás dispuesto a destinar a inversión?",
        options: [
          { text: "A) Menos del 10% (solo pequeños excedentes)", points: 1 },
          { text: "B) Entre 10% y 25% (ahorro e inversión sostenida)", points: 2 },
          { text: "C) Más del 25% (apuesta fuerte al crecimiento)", points: 3 }
        ]
      }
    ];

    const financialDilemmasConfig = {
      nombre: "Dilemas financieros",
      textos: {
        cerrar: "Cerrar"
      },
      preguntas: [
        {
          id: "compra_computador",
          nombre: "Compra de computador",
          icono: "💻",
          texto: "Tienes un computador de varios años que está lento y debes reiniciarlo con frecuencia. Decides comprar uno nuevo que cuesta $600.000 y tiene todo lo que necesitas. ¿Qué haces?",
          opciones: [
            {
              id: "comprar_a_credito",
              texto: "Lo compraría a crédito en 12 cuotas mensuales de $57.800."
            },
            {
              id: "ahorrar_antes_de_comprar",
              texto: "Ahorraría $50.000 cada mes durante un año antes de comprarlo."
            }
          ]
        },
        {
          id: "ahorro_sorpresa",
          nombre: "Ahorro sorpresa",
          icono: "💰",
          texto: "Cuando empezaste a trabajar, aceptaste que se descontara automáticamente de tu sueldo un monto destinado a la Cuenta 2 de tu AFP. Olvidaste ese ahorro y recién descubres que, después de varios meses, tienes $1.200.000. Es tu único ahorro y no tienes deudas. ¿Qué haces?",
          opciones: [
            {
              id: "mantener_fondo_emergencia",
              texto: "Lo dejaría ahí como fondo de emergencia."
            },
            {
              id: "retirar_parte_para_un_gusto",
              texto: "Retiraría una parte para darme un gusto."
            },
            {
              id: "retirar_todo_para_invertir",
              texto: "Retiraría todo el dinero para invertirlo en algo más rentable."
            }
          ]
        },
        {
          id: "aumento_de_sueldo",
          nombre: "Aumento de sueldo",
          icono: "📈",
          texto: "Recibes un aumento de sueldo de $200.000 mensuales. No tienes deudas, pero vives al justo. ¿Qué haces?",
          opciones: [
            {
              id: "aumentar_gastos_mensuales",
              texto: "Mejoraría inmediatamente mi estilo de vida e incorporaría la mayor parte del aumento a mis gastos mensuales."
            },
            {
              id: "destinar_aumento_ahorro_inversion",
              texto: "Mantendría mi nivel de gastos actual y usaría el aumento para ahorrar o invertir."
            }
          ]
        },
        {
          id: "auto_nuevo",
          nombre: "El auto",
          icono: "🚗",
          texto: "Tienes un automóvil que funciona bien, pero tiene muchos años. ¿Qué haces?",
          opciones: [
            {
              id: "actualizar_auto",
              texto: "Lo cambiaría por uno más nuevo, aunque tuviera que comprarlo a crédito."
            },
            {
              id: "retirar_parte_para_un_gusto",
              texto: "Seguiría usando el mío mientras funcione para priorizar otros gastos o inversiones."
            }
          ]
        },
        {
          id: "series_de_streaming",
          nombre: "Series y películas",
          icono: "📺",
          texto: "Te gustan varias series que están repartidas entre dos plataformas de streaming. ¿Qué haces?",
          opciones: [
            {
              id: "contrato_las_dos",
              texto: "Contrataría ambas plataformas para no perderme ninguna serie o película."
            },
            {
              id: "alterno_entre_las_dos",
              texto: "Alternaría entre las dos plataformas. Contrataría una por unos meses y luego cancelaría el servicio para contratar la otra."
            }
          ]
        },
        {
          id: "tarjetas",
          nombre: "Las Tarjetas",
          icono: "💳",
          texto: "Tienes tres tarjetas, de débito y crédito. ¿Qué haces?",
          opciones: [
            {
              id: "ando_con_todas",
              texto: "Ando siempre con todas las tarjetas por si las necesitara."
            },
            {
              id: "solo_la_que_uso",
              texto: "Saldría solo con la tarjeta o las tarjetas que sé que usaré."
            }
          ]
        },
        {
          id: "saldo_fin_de_semana",
          nombre: "El saldo después del fin de semana",
          icono: "🙈",
          texto: "Tuviste un fin de semana con varias salidas y gastos extra. El lunes sabes que gastaste más de lo habitual y te da ansiedad pensar en cuánto queda en tu cuenta. ¿Qué haces?",
          opciones: [
            {
              id: "evitar_revisar_saldo",
              texto: "Evitaría revisar mi saldo por unos días para no amargarme y seguiría gastando con cuidado \"al ojo\"."
            },
            {
              id: "revisar_saldo_hoy",
              texto: "Revisaría el saldo y los movimientos hoy mismo para saber exactamente cuánto me queda y ajustar los gastos del resto del mes."
            }
          ]
        },
        {
          id: "clases_de_ski",
          nombre: "Clases de ski",
          icono: "⛷️",
          texto: "Pagaste por adelantado 6 clases de ski sin reembolso, pues te entusiasmaba la idea de aprender a esquiar. Las dos primeras clases fueron entretenidas, pero en la tercera ya no lo disfrutabas mucho, por lo que ya no te interesan tanto las clases. Además, el arriendo de equipamiento y transporte aumenta el costo. ¿Qué haces?",
          opciones: [
            {
              id: "completar_clases",
              texto: "Completaría las 6 clases para no perder el dinero ya pagado."
            },
            {
              id: "asumir_perdida_y_dejar",
              texto: "Asumiría la pérdida del dinero de las clases y dejaría de ir para no seguir gastando más en transporte y equipamiento."
            }
          ]
        },
        {
          id: "semana_de_examenes",
          nombre: "La semana agotadora",
          icono: "😵‍💫",
          texto: "Llega la noche del viernes de una semana agotadora donde viviste varias frustraciones. Tienes en casa comida lista para calentar, pero sientes que mereces darte un gusto de algo más rico. ¿Qué haces?",
          opciones: [
            {
              id: "comprar_comida_preparada",
              texto: "Compraría comida preparada para darme un gusto y aliviar el estrés aunque no esté presupuestado."
            },
            {
              id: "comer_en_casa",
              texto: "Comería lo que tengo en casa y buscaría otra forma de desconectarme, que no implique hacer un gasto que me saque del presupuesto."
            }
          ]
        },
        {
          id: "panorama_con_el_grupo",
          nombre: "El panorama con el grupo",
          icono: "🧑‍🤝‍🧑",
          texto: "Tu grupo de amistades organiza una salida a un restaurante caro y luego a un evento, lo que significa gastar unos $45.000 en una noche. Tú estás juntando dinero para un viaje o meta importante y ya agotaste tu presupuesto de ocio del mes. ¿Qué haces?",
          opciones: [
            {
              id: "ir_igual",
              texto: "Iría igual para no quedar fuera del grupo y después veo cómo ajustaré mis cuentas."
            },
            {
              id: "cuidar_presupuesto",
              texto: "Diría abiertamente que este mes estoy cuidando mi presupuesto y me sumo solo a lo que pueda pagar."
            }
          ]
        },
        {
          id: "primer_sueldo",
          nombre: "El primer sueldo",
          icono: "💵",
          texto: "Comienzas en tu primer trabajo y recibes tu primer sueldo. El dinero parece más que suficiente para tu estilo de vida. ¿Qué haces?",
          opciones: [
            {
              id: "plan_metas_inmediato",
              texto: "Decides hacer de inmediato un plan con metas futuras y estimar un presupuesto para controlar gastos innecesarios y lograr esas metas futuras."
            },
            {
              id: "esperar_evaluar_gastos",
              texto: "Decides esperar unos meses para evaluar bien tus gastos reales, ahorrando cierta cantidad de todos modos hasta tener la claridad para formular un plan y un presupuesto realista."
            }
          ]
        },
        {
          id: "ahorro_vivienda",
          nombre: "Ahorro para la vivienda",
          icono: "🏠",
          texto: "Decides juntar dinero para el pie de tu primera vivienda. Al poco tiempo te das cuenta de que, con lo que puedes destinar hoy a ese ahorro, demorarás 18 años en reunir el dinero del pie. ¿Qué haces?",
          opciones: [
            {
              id: "cambiar_objetivo_corto_plazo",
              texto: "Sigo ahorrando lo que puedo, pero cambio el objetivo por uno más alcanzable y a menor plazo, como un vehículo o un viaje soñado, confiando en que más adelante un mejor sueldo sí me permitirá hacer un ahorro significativo para la vivienda."
            },
            {
              id: "mantener_objetivo_vivienda",
              texto: "Sigo ahorrando lo que puedo para la vivienda tal como hoy, confiando en que más adelante un mejor sueldo sí me permitirá hacer un ahorro significativo para la vivienda."
            }
          ]
        }
      ]
    };

    const asesorTopicsCatalog = [
      {
        id: "regla_50_30_20",
        title: "Regla de 50/30/20 para presupuesto personal",
        icon: "📊",
        desc: "Guía práctica para distribuir ingresos entre gastos fijos, estilo de vida y ahorro.",
        lead: "La regla 50/30/20 propone dividir el ingreso líquido mensual en tres grandes bloques para equilibrar necesidades presentes, disfrute cotidiano y respaldo futuro.",
        blocks: [
          {
            title: "🏠 50% · Necesidades y gastos fijos",
            body: "Cubre los compromisos indispensables para vivir: arriendo o dividendo, servicios básicos (agua, luz, gas, internet), alimentación esencial, transporte obligatorio, salud y cuotas mínimas de deudas."
          },
          {
            title: "🎉 30% · Estilo de vida y gustos",
            body: "Incluye los gastos flexibles que aportan bienestar y recreación: salidas, restaurantes, suscripciones digitales, vestuario no esencial, pasatiempos y panoramas."
          },
          {
            title: "🛡️ 20% · Ahorro, inversión y metas",
            body: "Se destina a construir un fondo de emergencia (idealmente de 3 a 6 meses de gastos básicos), ahorrar para proyectos, invertir a mediano o largo plazo o prepagar deudas costosas."
          }
        ],
        tip: "Consejo práctico: úsala como punto de referencia flexible. Si hoy tus gastos fijos superan el 50%, prioriza revisar compromisos recurrentes antes de dejar el ahorro en 0%; incluso comenzar con un 5% o 10% crea el hábito y protege tu tranquilidad."
      },
      {
        id: "no_todos_huevos",
        title: "“No poner todos los huevos en la misma canasta”",
        icon: "🧺",
        desc: "Cómo la diversificación reduce el riesgo de perder patrimonio por una sola mala decisión.",
        lead: "Esta regla resume el principio de diversificación: repartir tus recursos en distintas alternativas para que un mal resultado en una inversión no comprometa toda tu estabilidad financiera.",
        blocks: [
          {
            title: "⚖️ ¿Por qué funciona?",
            body: "Los activos reaccionan de forma diferente frente a cambios en la economía, tasas de interés, inflación o crisis sectoriales. Mientras una inversión baja temporalmente, otra puede mantenerse estable o compensar parte de la caída."
          },
          {
            title: "🧩 Formas concretas de diversificar",
            bullets: [
              "<strong>Por tipo de instrumento:</strong> combinar liquidez (cuenta de ahorro), renta fija (DAP o bonos) y renta variable (ETF o acciones).",
              "<strong>Por plazo:</strong> separar el dinero que necesitarás pronto del capital invertido para metas a varios años.",
              "<strong>Por moneda o geografía:</strong> no depender exclusivamente de un solo país, empresa o sector económico."
            ]
          },
          {
            title: "⚠️ Error frecuente",
            body: "Tener dinero repartido en tres productos muy parecidos (por ejemplo, tres acciones del mismo rubro o tres criptomonedas) no diversifica realmente el riesgo, porque tienden a caer al mismo tiempo."
          }
        ],
        tip: "Consejo práctico: antes de buscar la inversión más rentable, asegúrate de contar con un fondo de emergencia líquido y separado de tus inversiones de mayor riesgo."
      },
      {
        id: "conceptos_clave",
        title: "Conceptos clave en inversiones",
        icon: "💡",
        desc: "Rentabilidad, liquidez y riesgo: los tres criterios básicos antes de invertir.",
        lead: "Toda alternativa de ahorro o inversión se puede analizar comparando tres pilares fundamentales: rentabilidad, liquidez y riesgo.",
        blocks: [
          {
            title: "📈 Rentabilidad",
            body: "Es la ganancia que genera una inversión en relación con el capital invertido. Los instrumentos de renta fija entregan una ganancia baja pero segura. Mientras que los instrumentos de renta variable no aseguran la ganancia e incluso pueden implicar pérdidas.",
            extra: "Al evaluar rentabilidad, conviene revisar siempre la ganancia real (descontando inflación, comisiones e impuestos) y no solo el porcentaje promocionado."
          },
          {
            title: "💧 Liquidez",
            body: "Es la facilidad con que un activo puede convertirse en dinero efectivo. En una cuenta de ahorro o fondo mutuo se puede tener el dinero en horas o días, mientras que con un bien raíz esto puede tomar meses o años.",
            extra: "Si eliges un instrumento poco líquido, asegúrate de no necesitar ese capital en el corto plazo para evitar vender apuradamente y perder valor."
          },
          {
            title: "⚡ Riesgo",
            body: "Es la probabilidad de que una inversión no genere el retorno esperado o incluso pierda valor. Usualmente un mayor riesgo se asocia a una posible alta rentabilidad.",
            extra: "Incluye tanto la posibilidad de pérdida definitiva como la volatilidad (subidas y bajadas fuertes), que puede presionar decisiones apresuradas si no se comprende bien el instrumento."
          }
        ],
        tip: "Consejo práctico: antes de invertir, responde tres preguntas: ¿cuánto puede ganar?, ¿cuánto podría perder? y ¿en cuánto tiempo puedo recuperar el dinero en efectivo?"
      },
      {
        id: "triangulo_inversion",
        title: "Triángulo de la inversión",
        icon: "🔺",
        desc: "Relación entre rentabilidad, liquidez y riesgo con ejemplos concretos.",
        lead: "Intentar maximizar o minimizar cualquiera de los extremos del triángulo afecta a los otros. Ningún instrumento real ofrece al mismo tiempo rentabilidad altísima, liquidez inmediata y cero riesgo.",
        hasTriangle: true,
        blocks: [
          {
            title: "📈 Rentabilidad · Ejemplos",
            bullets: [
              "<strong>Alta rentabilidad:</strong> Startups o acciones tecnológicas.",
              "<strong>Baja rentabilidad:</strong> Depósitos a plazo o cuentas de ahorro ofrecen entre 1% y 4% anual."
            ]
          },
          {
            title: "💧 Liquidez · Ejemplos",
            bullets: [
              "<strong>Alta liquidez:</strong> Fondos mutuos de dinero o cuentas de ahorro.",
              "<strong>Baja liquidez:</strong> Bienes raíces o inversiones en startups pueden tardar meses o años en venderse."
            ]
          },
          {
            title: "⚡ Riesgo · Ejemplos",
            bullets: [
              "<strong>Alto riesgo:</strong> Criptomonedas, pueden subir o bajar más del 10% en un solo día.",
              "<strong>Bajo riesgo:</strong> Bonos del Estado o fondos indexados diversificados."
            ]
          }
        ],
        tip: "Señal de alerta: si alguien promete ganancias extraordinarias, retiro inmediato en cualquier momento y riesgo cero, desconfía y verifica siempre si la entidad está regulada (por ejemplo, por la CMF)."
      },
      {
        id: "perfil_riesgo",
        title: "Perfil de riesgo",
        icon: "🎯",
        desc: "Conservador, moderado o arriesgado según tolerancia, situación y horizonte.",
        lead: "El perfil de riesgo es la combinación de características personales que determinan cuánto riesgo puedes y decides asumir al invertir. Incluye tu tolerancia emocional al riesgo, tu situación financiera y tu horizonte de inversión.",
        blocks: [
          {
            title: "🛡️ Perfil conservador → renta fija, bajo riesgo",
            body: "Prioriza proteger el capital y mantener estabilidad por sobre buscar ganancias elevadas. Suele preferir cuentas de ahorro, depósitos a plazo, bonos soberanos o fondos de renta fija de corto plazo."
          },
          {
            title: "⚖️ Perfil moderado → mezcla de renta fija y variable",
            body: "Busca un equilibrio entre crecimiento y seguridad, aceptando oscilaciones intermedias en el mediano plazo mediante carteras mixtas (bonos, fondos balanceados y ETFs diversificados)."
          },
          {
            title: "🚀 Perfil arriesgado → renta variable, largo plazo",
            body: "Tolera caídas temporales pronunciadas con el objetivo de maximizar el crecimiento patrimonial a varios años, invirtiendo principalmente en acciones, fondos de renta variable o capital de riesgo."
          },
          {
            title: "🕒 Factores que lo cambian con el tiempo",
            body: "Tu perfil no es estático: puede variar según la estabilidad de tus ingresos, tus cargas o compromisos financieros, tus reservas disponibles y cuánto tiempo falta para usar el dinero."
          }
        ],
        tip: "Consejo práctico: puedes evaluar tu tolerancia en cualquier momento respondiendo el Test de Perfil de Inversionista en la sección Mi perfil.",
        ctaLabel: "Ir al Test de Perfil de Inversionista",
        ctaAction: "selectHudTab('estado'); renderPersonalStage('inversionista');"
      },
      {
        id: "cae",
        title: "CAE · Carga Anual Equivalente",
        icon: "🧾",
        desc: "Indicador del costo total real de un crédito para comparar ofertas correctamente.",
        lead: "Refleja el costo total del crédito incluyendo intereses, las comisiones por apertura y seguros asociados como desgravamen o cesantía.",
        blocks: [
          {
            title: "🔍 ¿Qué incluye la CAE?",
            bullets: [
              "<strong>Tasa de interés del crédito:</strong> el costo base del dinero prestado.",
              "<strong>Gastos y comisiones:</strong> apertura, administración, impuestos y gastos operacionales.",
              "<strong>Seguros asociados:</strong> como seguro de desgravamen, cesantía o incendio/sismo según el tipo de crédito."
            ]
          },
          {
            title: "⚖️ Cómo usarla para comparar ofertas",
            body: "La CAE se expresa como un porcentaje anual estandarizado. Para comparar correctamente dos cotizaciones, pide ambas por el mismo monto y el mismo número de cuotas: en igualdad de condiciones, conviene la alternativa con menor CAE."
          },
          {
            title: "💵 Revisa también el CTC (Costo Total del Crédito)",
            body: "Además del porcentaje de la CAE, fija tu atención en el Costo Total del Crédito (CTC): muestra la suma total en pesos que terminarás pagando al completar todas las cuotas. Un plazo más largo reduce la cuota mensual, pero suele aumentar considerablemente el CTC."
          }
        ],
        tip: "Consejo práctico: nunca compares créditos solo por la tasa mensual o por el valor de la cuota. Revisa siempre CAE, CTC y condiciones de prepago antes de firmar."
      }
    ];

    const comercioVehiclesCatalog = [
      // Tipo City car o moto (preferenceIndex: 1)
      {
        id: 'veh_scooter_50',
        name: 'Scooter compacta 50 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🛵',
        price: 1200000,
        insuranceMonthly: 18000,
        desc: 'Movilidad urbana ultra económica y ágil para trayectos cortos.'
      },
      {
        id: 'veh_moto_150',
        name: 'Moto urbana baja cilindrada 150 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🏍️',
        price: 1900000,
        insuranceMonthly: 20000,
        desc: 'Bajo consumo de combustible y mantenimiento accesible para uso diario.'
      },
      {
        id: 'veh_vespa_125',
        name: 'Motoneta Vespa clásica 125 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🛵',
        price: 3200000,
        insuranceMonthly: 22000,
        desc: 'Diseño clásico italiano, cómoda y eficiente en ciudad.'
      },
      {
        id: 'veh_maxiscooter_300',
        name: 'Maxi-scooter 300 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🛵',
        price: 4500000,
        insuranceMonthly: 25000,
        desc: 'Mayor potencia y espacio bajo el asiento para ciudad y autopistas urbanas.'
      },
      {
        id: 'veh_citycar_usado',
        name: 'City car (usado)',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: false,
        icon: '🚗',
        price: 5500000,
        insuranceMonthly: 28000,
        desc: 'Compacto económico ya depreciado, ideal como primer automóvil.'
      },
      {
        id: 'veh_moto_450',
        name: 'Moto urbana media cilindrada 450 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🏍️',
        price: 5800000,
        insuranceMonthly: 28000,
        desc: 'Equilibrio entre agilidad urbana y capacidad para escapadas en carretera.'
      },
      {
        id: 'veh_citycar_nuevo',
        name: 'City car (nuevo)',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🚗',
        price: 9500000,
        insuranceMonthly: 28000,
        desc: 'Compacto cero kilómetro, bajo rendimiento de combustible y garantía.'
      },
      {
        id: 'veh_citycar_maleta',
        name: 'City car media maleta',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🚗',
        price: 10800000,
        insuranceMonthly: 28000,
        desc: 'Compacto con maletero ampliado para compras y viajes de fin de semana.'
      },
      {
        id: 'veh_hatchback',
        name: 'Hatchback',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🚗',
        price: 12500000,
        insuranceMonthly: 30000,
        desc: 'Versátil, con mejor equipamiento interior y estabilidad en ruta.'
      },
      {
        id: 'veh_moto_1200',
        name: 'Moto urbana alta cilindrada 1200 cc',
        category: 'city_moto',
        categoryLabel: 'City Car o Moto',
        preferenceIndex: 1,
        isNewAtPurchase: true,
        icon: '🏍️',
        price: 14500000,
        insuranceMonthly: 36000,
        desc: 'Alta cilindrada y prestaciones superiores; mayor costo de mantención.'
      },

      // Tipo SUV o Camioneta (preferenceIndex: 0)
      {
        id: 'veh_camioneta_simple',
        name: 'Camioneta cabina simple',
        category: 'suv_camioneta',
        categoryLabel: 'SUV o Camioneta',
        preferenceIndex: 0,
        isNewAtPurchase: true,
        icon: '🛻',
        price: 14000000,
        insuranceMonthly: 38000,
        desc: 'Orientada a carga y trabajo; amplia tolva y estructura robusta.'
      },
      {
        id: 'veh_suv_usada',
        name: 'SUV (usada)',
        category: 'suv_camioneta',
        categoryLabel: 'SUV o Camioneta',
        preferenceIndex: 0,
        isNewAtPurchase: false,
        icon: '🚙',
        price: 15000000,
        insuranceMonthly: 38000,
        desc: 'Comodidad familiar y buena altura al suelo a un precio ya ajustado.'
      },
      {
        id: 'veh_camioneta_doble_usada',
        name: 'Camioneta doble cabina (usada)',
        category: 'suv_camioneta',
        categoryLabel: 'SUV o Camioneta',
        preferenceIndex: 0,
        isNewAtPurchase: false,
        icon: '🛻',
        price: 16500000,
        insuranceMonthly: 38000,
        desc: 'Combina 5 plazas cómodas con pickup utilitaria ya depreciada.'
      },
      {
        id: 'veh_suv_nueva',
        name: 'SUV (nueva)',
        category: 'suv_camioneta',
        categoryLabel: 'SUV o Camioneta',
        preferenceIndex: 0,
        isNewAtPurchase: true,
        icon: '🚙',
        price: 24000000,
        insuranceMonthly: 38000,
        desc: 'Espaciosa, segura y equipada para familia, ciudad y caminos mixtos.'
      },
      {
        id: 'veh_camioneta_doble_nueva',
        name: 'Camioneta doble cabina (nueva)',
        category: 'suv_camioneta',
        categoryLabel: 'SUV o Camioneta',
        preferenceIndex: 0,
        isNewAtPurchase: true,
        icon: '🛻',
        price: 26000000,
        insuranceMonthly: 38000,
        desc: 'Doble cabina cero kilómetro con gran capacidad de carga y tracción.'
      },

      // Tipo Deportivo o de lujo (preferenceIndex: 3)
      {
        id: 'veh_sedan_deportivo_usado',
        name: 'Sedán deportivo (usado)',
        category: 'deportivo_lujo',
        categoryLabel: 'Deportivo o de lujo',
        preferenceIndex: 3,
        isNewAtPurchase: false,
        icon: '🏎️',
        price: 22000000,
        insuranceMonthly: 65000,
        desc: 'Desempeño deportivo y acabados premium con depreciación inicial absorbida.'
      },
      {
        id: 'veh_sedan_deportivo_nuevo',
        name: 'Sedán deportivo (nuevo)',
        category: 'deportivo_lujo',
        categoryLabel: 'Deportivo o de lujo',
        preferenceIndex: 3,
        isNewAtPurchase: true,
        icon: '🏎️',
        price: 38000000,
        insuranceMonthly: 65000,
        desc: 'Potencia, diseño y tecnología de gama alta; elevado costo de seguro.'
      },
      {
        id: 'veh_descapotable',
        name: 'Descapotable',
        category: 'deportivo_lujo',
        categoryLabel: 'Deportivo o de lujo',
        preferenceIndex: 3,
        isNewAtPurchase: true,
        icon: '🏎️',
        price: 45000000,
        insuranceMonthly: 65000,
        desc: 'Vehículo exclusivo de techo retráctil y alto estatus.'
      },
      {
        id: 'veh_limusina',
        name: 'Limusina',
        category: 'deportivo_lujo',
        categoryLabel: 'Deportivo o de lujo',
        preferenceIndex: 3,
        isNewAtPurchase: true,
        icon: '🚘',
        price: 65000000,
        insuranceMonthly: 75000,
        desc: 'Máximo lujo y amplitud interior con altos costos de operación.'
      }
    ];

    const comercioMueblesElectronicaCatalog = [
      // Muebles (5 tipos x 2 gamas = 10)
      { id: 'mueb_lampara_eco', group: 'Lámpara de pie', category: 'muebles', categoryLabel: 'Muebles', tier: 'Económica', icon: '🛋️', price: 29000, desc: 'Lámpara de pie básica de iluminación cálida.' },
      { id: 'mueb_lampara_prem', group: 'Lámpara de pie', category: 'muebles', categoryLabel: 'Muebles', tier: 'Gama alta', icon: '🛋️', price: 145000, desc: 'Lámpara de pie diseño arco con LED regulable.' },
      { id: 'mueb_sillon_eco', group: 'Sillón reclinable', category: 'muebles', categoryLabel: 'Muebles', tier: 'Económica', icon: '🛋️', price: 189000, desc: 'Sillón reclinable manual tapizado en tela.' },
      { id: 'mueb_sillon_prem', group: 'Sillón reclinable', category: 'muebles', categoryLabel: 'Muebles', tier: 'Gama alta', icon: '🛋️', price: 690000, desc: 'Sillón reclinable eléctrico tapizado en cuero.' },
      { id: 'mueb_sofa_eco', group: 'Sofá', category: 'muebles', categoryLabel: 'Muebles', tier: 'Económica', icon: '🛋️', price: 269000, desc: 'Sofá de 3 cuerpos en tela estándar.' },
      { id: 'mueb_sofa_prem', group: 'Sofá', category: 'muebles', categoryLabel: 'Muebles', tier: 'Gama alta', icon: '🛋️', price: 1290000, desc: 'Sofá seccional modular premium de gran formato.' },
      { id: 'mueb_comedor_eco', group: 'Juego de comedor', category: 'muebles', categoryLabel: 'Muebles', tier: 'Económica', icon: '🪑', price: 219000, desc: 'Juego de comedor compacto con 4 sillas.' },
      { id: 'mueb_comedor_prem', group: 'Juego de comedor', category: 'muebles', categoryLabel: 'Muebles', tier: 'Gama alta', icon: '🪑', price: 1150000, desc: 'Juego de comedor en madera sólida con 8 sillas.' },
      { id: 'mueb_terraza_eco', group: 'Juego de terraza', category: 'muebles', categoryLabel: 'Muebles', tier: 'Económica', icon: '🪴', price: 119000, desc: 'Juego de terraza para balcón: 2 sillas y mesa.' },
      { id: 'mueb_terraza_prem', group: 'Juego de terraza', category: 'muebles', categoryLabel: 'Muebles', tier: 'Gama alta', icon: '🪴', price: 890000, desc: 'Juego de terraza exterior para 6 personas en aluminio y ratán.' },

      // Electrónicos (4 tipos x 4 gamas = 16)
      { id: 'elec_pc_eco', group: 'Computador', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Básico', icon: '💻', price: 389000, desc: 'Notebook uso básico para navegación y ofimática.' },
      { id: 'elec_pc_med1', group: 'Computador', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio', icon: '💻', price: 649000, desc: 'Notebook gama media para estudio y teletrabajo fluido.' },
      { id: 'elec_pc_med2', group: 'Computador', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio alto', icon: '💻', price: 1090000, desc: 'Notebook rendimiento avanzado para diseño y multitarea exigente.' },
      { id: 'elec_pc_prem', group: 'Computador', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Gama alta', icon: '💻', price: 1650000, desc: 'Computador profesional de alto rendimiento y pantalla pro.' },

      { id: 'elec_tablet_eco', group: 'Tablet', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Básico', icon: '📱', price: 149000, desc: 'Tablet 10" estándar para lectura y contenido.' },
      { id: 'elec_tablet_med1', group: 'Tablet', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio', icon: '📱', price: 299000, desc: 'Tablet 11" multimedia con buena autonomía.' },
      { id: 'elec_tablet_med2', group: 'Tablet', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio alto', icon: '📱', price: 569000, desc: 'Tablet Air con pantalla de alta resolución y gran fluidez.' },
      { id: 'elec_tablet_prem', group: 'Tablet', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Gama alta', icon: '📱', price: 899000, desc: 'Tablet Pro con pantalla OLED y lápiz digital incluido.' },

      { id: 'elec_cel_eco', group: 'Celular', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Básico', icon: '📲', price: 139000, desc: 'Celular gama de entrada para mensajería y llamadas.' },
      { id: 'elec_cel_med1', group: 'Celular', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio', icon: '📲', price: 329000, desc: 'Celular gama media equilibrado con buena batería.' },
      { id: 'elec_cel_med2', group: 'Celular', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio alto', icon: '📲', price: 649000, desc: 'Celular gama media-alta con cámara avanzada y carga rápida.' },
      { id: 'elec_cel_prem', group: 'Celular', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Gama alta', icon: '📲', price: 1199000, desc: 'Celular gama alta de última generación.' },

      { id: 'elec_audio_eco', group: 'Equipo de música', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Básico', icon: '🔊', price: 89000, desc: 'Parlante Bluetooth compacto para habitación.' },
      { id: 'elec_audio_med1', group: 'Equipo de música', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio', icon: '🔊', price: 199000, desc: 'Parlante Bluetooth potente portátil con bajos reforzados.' },
      { id: 'elec_audio_med2', group: 'Equipo de música', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Intermedio alto', icon: '🔊', price: 379000, desc: 'Barra de sonido estéreo para living y cine en casa.' },
      { id: 'elec_audio_prem', group: 'Equipo de música', category: 'electronica', categoryLabel: 'Electrónicos', tier: 'Gama alta', icon: '🔊', price: 649000, desc: 'Equipo Hi-Fi de alta fidelidad con subwoofer inalámbrico.' }
    ];

    const actividadesCatalog = {
      cine_teatro: {
        title: 'Cine y Teatro',
        subtitle: 'Películas por género y obras de teatro',
        icon: '🎬',
        filters: [
          { id: 'all', label: 'Mostrar todo' },
          { id: 'Cine', label: 'Cine' },
          { id: 'Teatro', label: 'Teatro' }
        ],
        items: [
          { id: 'act_cine_accion', subtype: 'Cine', name: 'Película de acción', icon: '🎬', price: 6500, desc: 'Estreno en sala tradicional con adrenalina y efectos especiales.' },
          { id: 'act_cine_romantica', subtype: 'Cine', name: 'Película romántica', icon: '🎬', price: 6500, desc: 'Función de comedia o drama romántico en cartelera.' },
          { id: 'act_cine_terror', subtype: 'Cine', name: 'Película de terror', icon: '🎬', price: 6500, desc: 'Función nocturna de cine de terror.' },
          { id: 'act_cine_suspenso', subtype: 'Cine', name: 'Película de suspenso', icon: '🎬', price: 6500, desc: 'Thriller e intriga en pantalla grande.' },
          { id: 'act_cine_anime', subtype: 'Cine', name: 'Película de anime', icon: '🎬', price: 7000, desc: 'Función especial subtitulada de animación japonesa.' },
          { id: 'act_cine_clasica', subtype: 'Cine', name: 'Cine clásico', icon: '🎞️', price: 5500, desc: 'Ciclo de cine clásico y de autor en sala arte.' },
          { id: 'act_teatro_comedia', subtype: 'Teatro', name: 'Comedia clásica', icon: '🎭', price: 14000, desc: 'Montaje teatral de comedia clásica en sala cultural.' },
          { id: 'act_teatro_monologos', subtype: 'Teatro', name: 'Monólogos de un loco', icon: '🎭', price: 12000, desc: 'Obra unipersonal de teatro contemporáneo.' },
          { id: 'act_teatro_dialogos', subtype: 'Teatro', name: 'Diálogos y memorias', icon: '🎭', price: 16000, desc: 'Obra dramática de repertorio en teatro principal.' }
        ]
      },
      restaurant: {
        title: 'Restaurant',
        subtitle: 'Salidas gastronómicas para distintos presupuestos',
        icon: '🍽️',
        items: [
          { id: 'act_rest_fuente', subtype: 'Local', name: 'Fuente de soda', icon: '🥪', price: 11000, desc: 'Sándwiches clásicos, completos y jugos naturales.' },
          { id: 'act_rest_pizzeria', subtype: 'Local', name: 'Pizzería', icon: '🍕', price: 16000, desc: 'Pizza artesanal a la piedra con bebestible.' },
          { id: 'act_rest_china', subtype: 'Internacional', name: 'Comida china', icon: '🥡', price: 18000, desc: 'Platos tradicionales salteados al wok y arrollados.' },
          { id: 'act_rest_sushi', subtype: 'Internacional', name: 'Sushi', icon: '🍣', price: 22000, desc: 'Rolls variados y tablas frescas de cocina japonesa.' },
          { id: 'act_rest_turca', subtype: 'Internacional', name: 'Cocina turca', icon: '🥙', price: 23000, desc: 'Kebabs, mezze, pan pita y postres tradicionales.' },
          { id: 'act_rest_trattoria', subtype: 'Internacional', name: 'Trattoria Pastas', icon: '🍝', price: 24000, desc: 'Pastas frescas, salsas caseras y cocina italiana.' },
          { id: 'act_rest_india', subtype: 'Internacional', name: 'Comida de la India', icon: '🍛', price: 25000, desc: 'Currys aromáticos, pan naan y especias tradicionales.' },
          { id: 'act_rest_peruana', subtype: 'Internacional', name: 'Comida peruana', icon: '🍋', price: 27000, desc: 'Ceviche, lomo saltado y gastronomía peruana.' },
          { id: 'act_rest_restobar', subtype: 'Nocturno', name: 'Restobar', icon: '🍹', price: 28000, desc: 'Tablas para compartir, hamburguesas y coctelería.' },
          { id: 'act_rest_mariscos', subtype: 'Especialidad', name: 'Pescados y mariscos', icon: '🦞', price: 32000, desc: 'Paila marina, pescados frescos y preparaciones del mar.' },
          { id: 'act_rest_tematico', subtype: 'Experiencia', name: 'Restaurant temático', icon: '🎪', price: 35000, desc: 'Ambientación especial y carta conceptual.' },
          { id: 'act_rest_gourmet', subtype: 'Alta cocina', name: 'Cocina gourmet', icon: '🍷', price: 55000, desc: 'Menú de autor de varios tiempos y servicio de mesa.' }
        ]
      },
      conciertos: {
        title: 'Conciertos',
        subtitle: 'Música en vivo en bares, salas y arenas',
        icon: '🎸',
        items: [
          { id: 'act_conc_rockpop', subtype: 'Bar local', name: 'Bar local Rock & Pop', icon: '🎸', price: 12000, desc: 'Bandas en vivo en ambiente cercano y relajado.' },
          { id: 'act_conc_folklore', subtype: 'Peña / Cultural', name: 'La Pérgola del Folklore', icon: '🪕', price: 15000, desc: 'Música tradicional y raíces latinoamericanas en vivo.' },
          { id: 'act_conc_experimental', subtype: 'Sala indie', name: 'Sala de música experimental', icon: '🎛️', price: 18000, desc: 'Propuestas sonoras alternativas y electrónica en vivo.' },
          { id: 'act_conc_urbana', subtype: 'Club', name: 'La Casa de la Música Urbana', icon: '🎤', price: 25000, desc: 'Conciertos de hip-hop, trap y ritmos urbanos.' },
          { id: 'act_conc_jazz', subtype: 'Club de jazz', name: 'El Salón del Jazz & Blues', icon: '🎷', price: 28000, desc: 'Sesiones íntimas de jazz y blues en vivo.' },
          { id: 'act_conc_clasica', subtype: 'Teatro', name: 'Sala de música clásica', icon: '🎻', price: 32000, desc: 'Orquesta sinfónica y conciertos de cámara.' },
          { id: 'act_conc_arena', subtype: 'Masivo', name: 'Arena Internacional', icon: '🏟️', price: 85000, desc: 'Gira de artistas internacionales en gran recinto.' }
        ]
      },
      deporte: {
        title: 'Deporte y Gimnasio',
        subtitle: 'Talleres gratuitos, clases puntuales y planes de gimnasio',
        icon: '🏋️',
        items: [
          { id: 'act_dep_tenis_mesa', subtype: 'Gratuito', name: 'Taller de tenis de mesa', icon: '🏓', price: 0, mode: 'free', desc: 'Taller municipal comunitario sin costo.' },
          { id: 'act_dep_running', subtype: 'Gratuito', name: 'Club de running y trekking comunitario', icon: '🏃', price: 0, mode: 'free', desc: 'Salidas grupales al aire libre sin costo.' },
          { id: 'act_dep_ski', subtype: 'Pack 6 clases', name: 'Clases de ski (6 clases)', icon: '⛷️', price: 240000, mode: 'once', desc: 'Curso de 6 clases de esquí en centro de montaña (pago único).' },
          { id: 'act_dep_futbol', subtype: 'Mensual', name: 'Liga de fútbol', icon: '⚽', price: 20000, mode: 'monthly', supportsPrepaidPlans: false, desc: 'Inscripción mensual en liga amateur semanal.' },
          { id: 'act_dep_gym_barrio', subtype: 'Gimnasio · Económico', name: 'Gimnasio de barrio', icon: '🏋️', price: 22000, mode: 'gym', supportsPrepaidPlans: true, desc: 'Máquinas básicas y pesas cerca de casa. Permite plan 6m (-5%) o 12m (-15%).' },
          { id: 'act_dep_yoga', subtype: 'Bienestar · Medio-bajo', name: 'Yoga & Pilates', icon: '🧘', price: 32000, mode: 'gym', supportsPrepaidPlans: true, desc: 'Clases guiadas de flexibilidad, postura y respiración. Plan 6m (-5%) o 12m (-15%).' },
          { id: 'act_dep_bodystyle', subtype: 'Gimnasio · Medio', name: 'Body Style Fitness', icon: '💪', price: 45000, mode: 'gym', supportsPrepaidPlans: true, desc: 'Salas equipadas y clases grupales variadas. Plan 6m (-5%) o 12m (-15%).' },
          { id: 'act_dep_natacion', subtype: 'Deporte · Medio', name: 'Natación en piscina temperada', icon: '🏊', price: 48000, mode: 'gym', supportsPrepaidPlans: true, desc: 'Acceso a carriles temperados todo el año. Plan 6m (-5%) o 12m (-15%).' },
          { id: 'act_dep_gym_star', subtype: 'Gimnasio · Premium', name: 'Gimnasio STAR', icon: '⭐', price: 78000, mode: 'gym', supportsPrepaidPlans: true, desc: 'Instalaciones premium, spa y entrenamiento personalizado. Plan 6m (-5%) o 12m (-15%).' }
        ]
      },
      viajes: {
        title: 'Viajes y Turismo',
        subtitle: 'Reserva fecha, cantidad de días y tipo de habitación',
        icon: '✈️',
        allowConsumerCredit: true,
        filters: [
          { id: 'all', label: 'Mostrar todo' },
          { id: 'Nacional', label: 'Nacional' },
          { id: 'Internacional', label: 'Internacional' }
        ],
        items: [
          { id: 'com_viajes_lago_villarrica', subtype: 'Nacional', transport: 'Bus', name: 'Paseo al lago Villarrica', icon: '🏞️', ticketPrice: 38000, lodgingStandard: 45000, lodgingExclusive: 85000, desc: 'Escapada junto al lago Villarrica y entorno natural.' },
          { id: 'com_viajes_los_vilos', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Los Vilos', icon: '🌊', ticketPrice: 22000, lodgingStandard: 38000, lodgingExclusive: 70000, desc: 'Costa del Choapa, playas tranquilas y caleta pesquera.' },
          { id: 'com_viajes_vina_del_mar', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Viña del Mar / Valparaíso', icon: '🏖️', ticketPrice: 12000, lodgingStandard: 48000, lodgingExclusive: 95000, desc: 'Playas, cerros patrimoniales, miradores y ascensores.' },
          { id: 'com_viajes_constitucion_iloca', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Constitución / Iloca', icon: '🌊', ticketPrice: 24000, lodgingStandard: 40000, lodgingExclusive: 68000, desc: 'Litoral maulino, playas extensas y gastronomía costera.' },
          { id: 'com_viajes_tongoy_la_serena', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Tongoy / La Serena', icon: '☀️', ticketPrice: 36000, lodgingStandard: 48000, lodgingExclusive: 90000, desc: 'Playas del norte chico, Avenida del Mar y paseo costero.' },
          { id: 'com_viajes_valdivia', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Valdivia', icon: '🌉', ticketPrice: 38000, lodgingStandard: 48000, lodgingExclusive: 95000, desc: 'Ríos navegables, mercado fluvial y selva valdiviana.' },
          { id: 'com_viajes_valle_nevado', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Valle Nevado', icon: '🏔️', ticketPrice: 25000, lodgingStandard: 95000, lodgingExclusive: 190000, desc: 'Jornadas de nieve y montaña en la cordillera.' },
          { id: 'com_viajes_puerto_montt_varas', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Puerto Montt / Puerto Varas', icon: '🌋', ticketPrice: 42000, lodgingStandard: 52000, lodgingExclusive: 105000, desc: 'Lago Llanquihue, vista al volcán Osorno y Angelmó.' },
          { id: 'com_viajes_pucon', subtype: 'Nacional', transport: 'Bus', name: 'Viaje a Pucón', icon: '🌋', ticketPrice: 40000, lodgingStandard: 55000, lodgingExclusive: 115000, desc: 'Lagos, termas y turismo aventura en La Araucanía.' },
          { id: 'com_viajes_chiloe', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Chiloé', icon: '⛵', ticketPrice: 110000, lodgingStandard: 48000, lodgingExclusive: 95000, desc: 'Palafitos, iglesias patrimoniales y gastronomía sureña.' },
          { id: 'com_viajes_arica', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Arica', icon: '☀️', ticketPrice: 140000, lodgingStandard: 45000, lodgingExclusive: 85000, desc: 'Playas del norte grande y valles desérticos.' },
          { id: 'com_viajes_san_pedro_de_atacama', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a San Pedro de Atacama', icon: '🏜️', ticketPrice: 150000, lodgingStandard: 65000, lodgingExclusive: 145000, desc: 'Desierto, salares, géiseres y astroturismo.' },
          { id: 'com_viajes_puerto_natales', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Puerto Natales', icon: '🧭', ticketPrice: 180000, lodgingStandard: 62000, lodgingExclusive: 130000, desc: 'Fiordos y puerta de entrada a la Patagonia.' },
          { id: 'com_viajes_punta_arenas', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Punta Arenas', icon: '🐧', ticketPrice: 170000, lodgingStandard: 55000, lodgingExclusive: 105000, desc: 'Estrecho de Magallanes y patrimonio austral.' },
          { id: 'com_viajes_torres_del_paine', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Torres del Paine', icon: '⛰️', ticketPrice: 220000, lodgingStandard: 85000, lodgingExclusive: 175000, desc: 'Parque Nacional ícono mundial del trekking.' },
          { id: 'com_viajes_isla_de_pascua', subtype: 'Nacional', transport: 'Avión', name: 'Viaje a Isla de Pascua', icon: '🗿', ticketPrice: 290000, lodgingStandard: 80000, lodgingExclusive: 165000, desc: 'Rapa Nui: moáis, volcanes y cultura polinésica.' },
          { id: 'com_viajes_mendoza', subtype: 'Internacional', transport: 'Bus', name: 'Viaje a Mendoza', icon: '🍇', ticketPrice: 75000, lodgingStandard: 50000, lodgingExclusive: 100000, desc: 'Ruta del vino y gastronomía cruzando la cordillera.' },
          { id: 'com_viajes_buenos_aires', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Buenos Aires', icon: '🎭', ticketPrice: 210000, lodgingStandard: 65000, lodgingExclusive: 130000, desc: 'Cultura, teatros, librerías y barrios porteños.' },
          { id: 'com_viajes_lima', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Lima, Perú', icon: '🇵🇪', ticketPrice: 240000, lodgingStandard: 60000, lodgingExclusive: 125000, desc: 'Capital gastronómica e historia virreinal.' },
          { id: 'com_viajes_rio_de_janeiro', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Río de Janeiro, Brasil', icon: '🇧🇷', ticketPrice: 420000, lodgingStandard: 85000, lodgingExclusive: 170000, desc: 'Playas icónicas, Pan de Azúcar y música brasileña.' },
          { id: 'com_viajes_miami', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Miami, Estados Unidos', icon: '🇺🇸', ticketPrice: 650000, lodgingStandard: 140000, lodgingExclusive: 240000, desc: 'Playas, compras y vida urbana en Florida.' },
          { id: 'com_viajes_madrid', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Madrid, España', icon: '🇪🇸', ticketPrice: 950000, lodgingStandard: 130000, lodgingExclusive: 220000, desc: 'Museos, arquitectura y escapada europea.' },
          { id: 'com_viajes_londres', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Londres, Reino Unido', icon: '🇬🇧', ticketPrice: 1100000, lodgingStandard: 160000, lodgingExclusive: 270000, desc: 'Historia, parques reales y escena cultural global.' },
          { id: 'com_viajes_el_cairo', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a El Cairo, Egipto', icon: '🇪🇬', ticketPrice: 1250000, lodgingStandard: 75000, lodgingExclusive: 145000, desc: 'Pirámides de Guiza, río Nilo y cultura milenaria.' },
          { id: 'com_viajes_tokio', subtype: 'Internacional', transport: 'Avión', name: 'Viaje a Tokio, Japón', icon: '🇯🇵', ticketPrice: 1700000, lodgingStandard: 135000, lodgingExclusive: 235000, desc: 'Tradición, tecnología y gastronomía japonesa.' }
        ]
      },
      celebraciones: {
        title: 'Celebraciones',
        subtitle: 'Servicio a domicilio y reserva de salas de eventos',
        icon: '🎉',
        addons: [
          { id: 'coctel', label: 'Cóctel de bienvenida', pricePerPerson: 12000, fixedPrice: 0 },
          { id: 'comida_servicio', label: 'Comida y servicio de mesa', pricePerPerson: 24000, fixedPrice: 0 },
          { id: 'musica_vivo', label: 'Música en vivo', pricePerPerson: 0, fixedPrice: 280000 }
        ],
        items: [
          { id: 'cel_domicilio', subtype: 'A domicilio', name: 'Servicio a domicilio: cocina, garzones y meseras', icon: '🍽️', price: 30000, pricePerPerson: 8000, maxGuests: 30, defaultGuests: 12, allowAddons: false, desc: 'Personal de cocina y atención a la mesa en tu domicilio ($30.000 base + $8.000 por persona).' },
          { id: 'cel_sala_15', subtype: 'Hasta 15 personas', name: 'Sala de eventos hasta 15 personas con karaoke', icon: '🎤', price: 140000, maxGuests: 15, defaultGuests: 12, allowAddons: false, desc: 'Espacio privado equipado con sistema de karaoke y audio.' },
          { id: 'cel_sala_45', subtype: 'Hasta 45 personas', name: 'Sala de eventos hasta 45 personas con karaoke', icon: '🎤', price: 320000, maxGuests: 45, defaultGuests: 30, allowAddons: true, desc: 'Salón mediano con karaoke; permite sumar cóctel, comida y música en vivo.' },
          { id: 'cel_sala_90', subtype: 'Hasta 90 personas', name: 'Sala de eventos hasta 90 personas', icon: '🥂', price: 680000, maxGuests: 90, defaultGuests: 60, allowAddons: true, desc: 'Salón amplio para celebraciones grandes con servicios adicionales opcionales.' },
          { id: 'cel_sala_180', subtype: 'Hasta 180 personas', name: 'Sala de eventos hasta 180 personas', icon: '🏛️', price: 1350000, maxGuests: 180, defaultGuests: 120, allowAddons: true, desc: 'Gran centro de eventos para matrimonios, fiestas o galas con extras a elección.' }
        ]
      }
    };

    const veterinarioPetsCatalog = [
      { id: 'pet_perrito_pequeno', name: 'Perrito pequeño', species: 'perro', sex: 'M', size: 'pequeno', icon: '🐕', monthlyFoodCost: 22000, canGetSick: true, desc: 'Compañía alegre de tamaño pequeño.' },
      { id: 'pet_perrita_pequena', name: 'Perrita pequeña', species: 'perro', sex: 'F', size: 'pequeno', icon: '🐕', monthlyFoodCost: 22000, canGetSick: true, desc: 'Compañía alegre de tamaño pequeño.' },
      { id: 'pet_perrito_mediano', name: 'Perrito mediano', species: 'perro', sex: 'M', size: 'mediano', icon: '🐶', monthlyFoodCost: 38000, canGetSick: true, desc: 'Activo y sociable, disfruta de paseos diarios.' },
      { id: 'pet_perrita_mediana', name: 'Perrita mediana', species: 'perro', sex: 'F', size: 'mediano', icon: '🐶', monthlyFoodCost: 38000, canGetSick: true, desc: 'Activa y sociable, disfruta de paseos diarios.' },
      { id: 'pet_perro_grande', name: 'Perro grande', species: 'perro', sex: 'M', size: 'grande', icon: '🦮', monthlyFoodCost: 60000, canGetSick: true, desc: 'Noble, fiel y lleno de energía.' },
      { id: 'pet_perra_grande', name: 'Perra grande', species: 'perro', sex: 'F', size: 'grande', icon: '🦮', monthlyFoodCost: 60000, canGetSick: true, desc: 'Noble, fiel y llena de energía.' },
      { id: 'pet_gato', name: 'Gato', species: 'gato', sex: 'M', size: null, icon: '🐱', monthlyFoodCost: 28000, canGetSick: true, desc: 'Independiente y cariñoso, ideal para hogar o departamento.' },
      { id: 'pet_gata', name: 'Gata', species: 'gato', sex: 'F', size: null, icon: '🐱', monthlyFoodCost: 28000, canGetSick: true, desc: 'Independiente y cariñosa, ideal para hogar o departamento.' },
      { id: 'pet_pareja_aves', name: 'Pareja de aves', species: 'aves', sex: null, size: null, icon: '🐦', monthlyFoodCost: 12000, canGetSick: false, desc: 'Aves ornamentales que llenan de canto el hogar.' },
      { id: 'pet_pareja_cuyes', name: 'Pareja de cuyes', species: 'cuyes', sex: null, size: null, icon: '🐹', monthlyFoodCost: 15000, canGetSick: false, desc: 'Tranquilos y sociables, disfrutan de heno y verduras.' },
      { id: 'pet_pareja_hamsters', name: 'Pareja de hámsters', species: 'hamsters', sex: null, size: null, icon: '🐹', monthlyFoodCost: 10000, canGetSick: false, desc: 'Pequeños roedores activos y curiosos.' }
    ];

