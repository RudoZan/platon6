/* ==========================================================================
   TRINO AV — TUTOR Y MI PERFIL (js/tutor.js)
   Motor local de perfil del estudiante (resumen + cuestionario en blanco
   paginado), diagnóstico general, plan detallado, sugerencia de metas,
   rango vocal y consejo dinámico en el listado de Módulos.
   ========================================================================== */
(() => {
  const PROFILE_STORAGE_KEY = "trinoav_tutor_profile_v1";
  const VOCAL_RANGE_STORAGE_KEY = "trinoav_vocal_range_v1";
  const PRIORITY_BUDGET_MAX = 10;

  const ENGRAVED_TREBLE_CLEF_PATH =
    "M11.8 73.2 Q11.8 69.7 12.9 66.8 Q13.9 63.9 15.7 61.4 Q17.5 58.9 19.9 56.7 Q22.3 54.5 25.1 52.3 Q24.5 49.0 24.4 45.2 Q24.4 38.8 26.4 34.8 Q28.4 30.7 31.7 30.7 Q34.1 30.7 35.5 33.3 Q37.0 35.9 37.0 40.9 Q37.0 47.3 33.7 51.8 Q32.6 53.3 31.2 54.8 Q29.8 56.3 28.0 57.8 Q28.7 61.6 29.4 65.8 Q34.0 65.8 36.8 68.6 Q39.7 71.5 39.7 76.2 Q39.7 80.0 37.9 82.7 Q36.0 85.4 33.0 86.7 Q33.3 89.0 33.5 91.0 Q33.6 93.0 33.6 94.9 Q33.6 99.8 31.4 102.0 Q29.1 104.2 25.4 104.2 Q21.7 104.2 19.6 102.1 Q17.4 99.9 17.4 97.4 Q17.4 95.2 18.6 93.8 Q19.9 92.4 21.9 92.4 Q24.0 92.4 25.1 93.7 Q26.2 94.9 26.2 96.8 Q26.2 97.8 25.9 98.6 Q25.5 99.4 24.8 100.0 Q24.1 100.5 23.2 100.6 Q22.3 100.8 21.3 100.6 Q22.6 102.4 25.5 102.4 Q28.7 102.4 30.3 100.5 Q32.0 98.6 32.0 94.9 Q32.0 93.2 31.8 91.3 Q31.6 89.4 31.3 87.2 Q29.6 87.6 27.7 87.6 Q24.3 87.6 21.4 86.7 Q18.5 85.8 16.4 83.9 Q14.2 82.1 13.0 79.4 Q11.8 76.7 11.8 73.2 Z M30.0 78.6 Q29.4 75.0 28.8 71.5 Q26.5 71.5 25.0 72.8 Q23.6 74.2 23.6 76.6 Q23.6 78.1 24.3 79.3 Q25.1 80.4 26.4 81.1 Q26.2 81.7 26.1 82.0 Q23.9 81.5 22.3 79.6 Q20.7 77.7 20.7 74.5 Q20.7 70.9 23.2 68.3 Q25.2 66.5 27.8 65.9 Q26.9 61.1 26.4 59.1 Q24.4 60.7 22.5 62.4 Q20.7 64.2 19.2 66.1 Q17.7 68.0 16.8 70.1 Q16.0 72.3 16.0 74.8 Q16.0 77.6 16.9 79.6 Q17.8 81.7 19.5 83.0 Q21.1 84.3 23.3 84.9 Q25.5 85.6 28.1 85.6 Q29.7 85.6 31.0 85.2 Q30.5 81.9 30.0 78.6 Z M26.9 51.1 Q30.7 48.3 32.4 45.6 Q34.2 42.9 34.2 40.1 Q34.2 38.7 33.5 37.7 Q32.9 36.7 31.7 36.7 Q29.4 36.7 28.0 40.0 Q26.6 43.1 26.6 47.8 Q26.6 49.3 26.9 51.1 Z M36.4 77.8 Q36.4 76.4 35.9 75.2 Q35.4 74.1 34.5 73.2 Q33.7 72.4 32.6 71.9 Q31.5 71.5 30.4 71.5 Q30.9 73.8 31.4 77.2 Q31.9 80.3 32.5 84.5 Q34.6 83.4 35.5 81.5 Q36.4 79.6 36.4 77.8 Z";

  const UNCONFIGURED_PROFILE_MSG =
    "Te recomiendo ir a Mi perfil y responder el cuestionario para poder guiarte mejor y acompañar tu práctica regular. Puedes abrirlo desde el menú de arriba a la derecha de la pantalla.";

  const DAY_ITEMS = [
    { day: 1, short: "L", name: "Lunes" },
    { day: 2, short: "M", name: "Martes" },
    { day: 3, short: "X", name: "Miércoles" },
    { day: 4, short: "J", name: "Jueves" },
    { day: 5, short: "V", name: "Viernes" },
    { day: 6, short: "S", name: "Sábado" },
    { day: 0, short: "D", name: "Domingo" },
  ];

  function createBlankWeekPlan() {
    const out = {};
    for (const d of DAY_ITEMS) out[d.day] = { prob: "none", mins: 20 };
    return out;
  }

  function createBlankDraft() {
    return {
      completed: false,
      updatedAt: null,
      focus: null,
      theoryTopics: {
        intervals: null,
        chords: null,
        scales: null,
        air: null,
      },
      knownConcepts: [],
      staffRead: null,
      staffQuizAnswer: null,
      staffQuizCorrect: null,
      staffQuizTarget: null,
      pianoKeys: null,
      bpmKnowledge: null,
      priorities: {
        intervals: 0,
        chords: 0,
        scales: 0,
        tuning: 0,
        singing: 0,
        air: 0,
      },
      selfEval: {
        earIntervals: null,
        earChords: null,
        earScales: null,
        tuning: null,
        sustain: null,
        vocalRange: null,
      },
      weekPlan: createBlankWeekPlan(),
      vocalWindowEnabled: null,
      vocalStartHour: 9,
      vocalEndHour: 22,
      tone: null,
      showModulosBanner: true,
      recommendCount: 2,
    };
  }

  const DEFAULT_PROFILE = {
    completed: false,
    updatedAt: null,
    focus: "both",
    theoryTopics: {
      intervals: "none",
      chords: "none",
      scales: "none",
      air: "general",
    },
    knownConcepts: [],
    staffRead: "no",
    staffQuizAnswer: null,
    staffQuizCorrect: null,
    staffQuizTarget: null,
    pianoKeys: "no",
    bpmKnowledge: "no",
    priorities: {
      intervals: 2,
      chords: 1,
      scales: 1,
      tuning: 2,
      singing: 1,
      air: 1,
    },
    selfEval: {
      earIntervals: "basic",
      earChords: "initial",
      earScales: "initial",
      tuning: "basic",
      sustain: "basic",
      vocalRange: "initial",
    },
    weekPlan: createBlankWeekPlan(),
    vocalWindowEnabled: true,
    vocalStartHour: 9,
    vocalEndHour: 22,
    tone: "balanced",
    showModulosBanner: true,
    recommendCount: 2,
  };

  const MODULES = [
    {
      id: "intervals",
      name: "Reconocer Intervalos",
      category: "ear",
      totalLevels: 14,
      loudVocal: false,
      priorityKey: "intervals",
      theoryKey: "intervals",
      evalKey: "earIntervals",
      progressKey: "trino_interval_progress_v1",
      logsKey: "trino_day_logs_v1",
      focusTag: "las distancias entre notas",
      learnTopic: "intervals",
      learnTitle: "Guía de Intervalos",
    },
    {
      id: "chords",
      name: "Reconocer Acordes",
      category: "ear",
      totalLevels: 9,
      loudVocal: false,
      priorityKey: "chords",
      theoryKey: "chords",
      evalKey: "earChords",
      progressKey: "trino_chords_progress_v1",
      logsKey: "trino_chords_day_logs_v1",
      focusTag: "las tríadas y acordes con séptima",
      learnTopic: "chords",
      learnTitle: "Guía de Acordes",
    },
    {
      id: "scales",
      name: "Reconocer Escalas",
      category: "ear",
      totalLevels: 14,
      loudVocal: false,
      priorityKey: "scales",
      theoryKey: "scales",
      evalKey: "earScales",
      progressKey: "trino_scales_progress_v1",
      logsKey: "trino_scales_day_logs_v1",
      focusTag: "las escalas mayores, menores y modos",
      learnTopic: "scales",
      learnTitle: "Guía de Escalas",
    },
    {
      id: "tuning",
      name: "Detectar Afinación",
      category: "ear",
      totalLevels: 4,
      loudVocal: false,
      priorityKey: "tuning",
      theoryKey: "tuning",
      evalKey: "tuning",
      progressKey: "trino_tuning_progress_v1",
      logsKey: "trino_tuning_day_logs_v1",
      focusTag: "la precisión auditiva en afinación",
      learnTopic: "tuning",
      learnTitle: "Guía de Afinación",
    },
    {
      id: "singing",
      name: "Cantar Notas",
      category: "vocal",
      totalLevels: 6,
      loudVocal: false,
      priorityKey: "singing",
      theoryKey: "tuning",
      evalKey: "tuning",
      progressKey: "trino_singing_progress_v1",
      logsKey: "trino_singing_day_logs_v1",
      focusTag: "la entonación de notas al pulso",
      learnTopic: "singing",
      learnTitle: "Guía de Entonación",
    },
    {
      id: "singscales",
      name: "Cantar Escalas",
      category: "vocal",
      totalLevels: 8,
      loudVocal: true,
      priorityKey: "singing",
      theoryKey: "scales",
      evalKey: "vocalRange",
      progressKey: "trino_singscales_progress_v1",
      logsKey: "trino_singscales_day_logs_v1",
      focusTag: "la vocalización de arpegios y escalas",
      learnTopic: "singscales",
      learnTitle: "Guía de Escalas Cantadas",
    },
    {
      id: "air",
      name: "Práctica de Sonidos Sostenidos",
      category: "vocal",
      totalLevels: 6,
      loudVocal: false,
      priorityKey: "air",
      theoryKey: "air",
      evalKey: "sustain",
      progressKey: "trino_air_b1_progress_v1",
      logsKey: "trino_air_logs_v1",
      focusTag: "el control y estabilidad del aire",
      learnTopic: "air",
      learnTitle: "Guía de Sonidos Sostenidos",
    },
    {
      id: "airvol",
      name: "Práctica de Altura e Intensidad",
      category: "vocal",
      totalLevels: 6,
      loudVocal: true,
      priorityKey: "air",
      theoryKey: "air",
      evalKey: "sustain",
      progressKey: "trino_airvol_progress_v1",
      logsKey: "trino_airvol_logs_v1",
      focusTag: "el control simultáneo de afinación y volumen",
      learnTopic: "airvol",
      learnTitle: "Guía de Altura e Intensidad",
    },
  ];

  const FOCUS_LABELS = {
    ear: "Solo entrenamiento auditivo",
    vocal: "Solo práctica vocal",
    both: "Oído y canto equilibrados",
    vocal_ear: "Más canto con apoyo de oído",
  };

  const THEORY_TOPICS = [
    { key: "intervals", question: "¿Cuánto sabes sobre intervalos musicales?" },
    { key: "chords", question: "¿Cuánto sabes sobre acordes y tríadas?" },
    { key: "scales", question: "¿Cuánto sabes sobre escalas y modos?" },
    { key: "air", question: "¿Cuánto conoces sobre apoyo, aire e intensidad vocal?" },
  ];

  const THEORY_ANSWERS = [
    ["none", "No sé qué es"],
    ["general", "Algo sé"],
    ["exact", "Lo domino bien"],
  ];

  const CONCEPT_CHECK_ITEMS = [
    { id: "m3", label: "Tercera menor" },
    { id: "p5", label: "Quinta justa" },
    { id: "triad_aug", label: "Tríada aumentada" },
    { id: "maj7", label: "Acorde maj7" },
    { id: "dorian", label: "Escala dórica" },
  ];

  const STAFF_READ_LABELS = {
    no: "No",
    hard: "Sí, pero me cuesta",
    easy: "Sí, perfectamente",
  };

  const PIANO_KEYS_LABELS = {
    no: "No",
    hard: "Me cuesta un poco",
    easy: "Sí, perfectamente",
  };

  const BPM_LABELS = {
    no: "No sé qué son",
    general: "Algo sé",
    exact: "Sí, perfectamente",
  };

  const PRIORITY_ITEMS = [
    { key: "intervals", label: "Reconocer intervalos" },
    { key: "chords", label: "Reconocer acordes" },
    { key: "scales", label: "Reconocer escalas" },
    { key: "tuning", label: "Afinación (oído y voz)" },
    { key: "singing", label: "Cantar notas y escalas" },
    { key: "air", label: "Control de aire e intensidad" },
  ];

  const SELF_EVAL_ITEMS = [
    { key: "earIntervals", label: "Oído para reconocer intervalos", hint: "Distinguir distancias entre dos notas al escucharlas" },
    { key: "earChords", label: "Oído para reconocer acordes", hint: "Diferenciar acordes mayores, menores y con séptima" },
    { key: "earScales", label: "Oído para reconocer escalas", hint: "Identificar el carácter de escalas mayores, menores o modos" },
    { key: "tuning", label: "Nivel de afinación", hint: "Percibir y corregir si una nota suena justa, alta o baja" },
    { key: "sustain", label: "Resistencia para mantener una nota", hint: "Sostener un sonido estable sin perder afinación ni aire" },
    { key: "vocalRange", label: "Control de tu rango vocal", hint: "Cantar con comodidad entre tus notas graves y agudas" },
  ];

  const SELF_EVAL_LEVELS = [
    ["initial", "Inicial"],
    ["basic", "Básico"],
    ["inter", "Intermedio"],
    ["solid", "Sólido"],
  ];

  const DAY_PROB_OPTIONS = [
    ["none", "No practico"],
    ["maybe", "Quizás practique"],
    ["likely", "Probable que practique"],
    ["sure", "Seguro practico"],
  ];

  const TONE_LABELS = {
    soft: "Suave",
    balanced: "Equilibrado",
    strict: "Exigente",
  };

  const PERIOD_LABELS = {
    none: "Sin meta",
    daily: "Diaria",
    every2days: "Cada 2 días",
    weekly_mon: "Semanal (lunes)",
    weekly_sun: "Semanal (domingo)",
    monthly: "Mensual",
  };

  let bannerRotationOffset = 0;
  let perfilEditingMode = false;
  let forceEditNextPerfilOpen = false;
  let activeRecommended = []; // array de { moduleId, level } (al menos 1 de oído y 1 vocal si aplica)

  /* -------------------- Ilustraciones SVG -------------------- */
  function getTutorAvatarSvg(sizeClass) {
    return `<svg class="tutor-avatar ${sizeClass || ""}" viewBox="0 0 48 48" aria-hidden="true">
      <circle class="tutor-avatar-ring" cx="24" cy="24" r="22" />
      <circle class="tutor-avatar-ink" cx="21.5" cy="18.5" r="5.8" />
      <path class="tutor-avatar-smile" d="M19.4 20.1c.7.9 1.4 1.2 2.1 1.2s1.4-.3 2.1-1.2" />
      <path class="tutor-avatar-ink" d="M11.5 38.2c1.4-6.2 5.2-9.4 10-9.4s8.6 3.2 10 9.4" />
      <path class="tutor-avatar-accent" d="M33.5 14v8.2" />
      <path class="tutor-avatar-accent" d="M33.5 14l4-1.2v2.4l-4 1.2" />
      <circle class="tutor-avatar-accent-fill" cx="31.8" cy="22.6" r="1.9" />
    </svg>`;
  }

  function getToneIconSvg(tone) {
    if (tone === "soft") {
      return `<svg class="perfil-tone-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 15c2.5-3 5.5-3 8 0s5.5 3 8 0" />
        <path d="M4 10c2.5-3 5.5-3 8 0s5.5 3 8 0" />
      </svg>`;
    }
    if (tone === "strict") {
      return `<svg class="perfil-tone-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 20L10.5 4h3L18 20H6z" />
        <line x1="12" y1="16" x2="17" y2="8" />
        <circle cx="15.5" cy="10.4" r="1.3" fill="currentColor" />
      </svg>`;
    }
    return `<svg class="perfil-tone-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <polygon points="12,6.5 14.2,12 12,17.5 9.8,12" />
    </svg>`;
  }

  // 4 casos distintos (pero similares) para el paso de lectura de partitura
  const SINGLE_NOTE_CASES = [
    { name: "Si", y: 46, stemDown: true },
    { name: "La", y: 51, stemDown: false },
    { name: "Fa", y: 61, stemDown: false },
    { name: "Re", y: 36, stemDown: true },
  ];

  const FOUR_NOTES_QUIZ_CASES = [
    {
      targetName: "Fa",
      correct: "C",
      notes: [
        { id: "A", x: 86, y: 41, stemDown: true },
        { id: "B", x: 134, y: 66, stemDown: false },
        { id: "C", x: 182, y: 61, stemDown: false },
        { id: "D", x: 230, y: 46, stemDown: true },
      ],
    },
    {
      targetName: "Sol",
      correct: "A",
      notes: [
        { id: "A", x: 86, y: 56, stemDown: false },
        { id: "B", x: 134, y: 41, stemDown: true },
        { id: "C", x: 182, y: 36, stemDown: true },
        { id: "D", x: 230, y: 66, stemDown: false },
      ],
    },
    {
      targetName: "La",
      correct: "B",
      notes: [
        { id: "A", x: 86, y: 61, stemDown: false },
        { id: "B", x: 134, y: 51, stemDown: false },
        { id: "C", x: 182, y: 31, stemDown: true },
        { id: "D", x: 230, y: 66, stemDown: false },
      ],
    },
    {
      targetName: "Re",
      correct: "D",
      notes: [
        { id: "A", x: 86, y: 56, stemDown: false },
        { id: "B", x: 134, y: 46, stemDown: true },
        { id: "C", x: 182, y: 61, stemDown: false },
        { id: "D", x: 230, y: 36, stemDown: true },
      ],
    },
  ];

  function getSingleNoteStaffSvg(singleCase) {
    const c = singleCase || SINGLE_NOTE_CASES[0];
    const stem = c.stemDown
      ? `<line x1="138.2" y1="${c.y + 1}" x2="138.2" y2="${c.y + 28}" class="staff-stem" />`
      : `<line x1="149.8" y1="${c.y - 1}" x2="149.8" y2="${c.y - 28}" class="staff-stem" />`;
    return `<svg class="perfil-staff-svg" viewBox="0 10 260 76" aria-label="Pentagrama con una nota en clave de Sol">
      <line x1="8" y1="26" x2="252" y2="26" class="staff-ln" />
      <line x1="8" y1="36" x2="252" y2="36" class="staff-ln" />
      <line x1="8" y1="46" x2="252" y2="46" class="staff-ln" />
      <line x1="8" y1="56" x2="252" y2="56" class="staff-ln" />
      <line x1="8" y1="66" x2="252" y2="66" class="staff-ln" />
      <path fill="#000000" transform="translate(2, -22)" d="${ENGRAVED_TREBLE_CLEF_PATH}" />
      <ellipse cx="144" cy="${c.y}" rx="6.2" ry="4.4" transform="rotate(-18 144 ${c.y})" class="staff-note" />
      ${stem}
    </svg>`;
  }

  function getFourNotesStaffSvg(quizCase, selected) {
    const notes = (quizCase || FOUR_NOTES_QUIZ_CASES[0]).notes;
    return `<svg class="perfil-staff-svg perfil-staff-svg--wide" viewBox="0 10 272 90" aria-label="Pentagrama con cuatro notas marcadas A, B, C y D">
      <line x1="8" y1="26" x2="264" y2="26" class="staff-ln" />
      <line x1="8" y1="36" x2="264" y2="36" class="staff-ln" />
      <line x1="8" y1="46" x2="264" y2="46" class="staff-ln" />
      <line x1="8" y1="56" x2="264" y2="56" class="staff-ln" />
      <line x1="8" y1="66" x2="264" y2="66" class="staff-ln" />
      <path fill="#000000" transform="translate(2, -22)" d="${ENGRAVED_TREBLE_CLEF_PATH}" />
      ${notes
        .map((n) => {
          const sel = selected === n.id;
          const stem = n.stemDown
            ? `<line x1="${n.x - 5.6}" y1="${n.y + 1}" x2="${n.x - 5.6}" y2="${n.y + 24}" class="staff-stem${sel ? " is-sel" : ""}" />`
            : `<line x1="${n.x + 5.6}" y1="${n.y - 1}" x2="${n.x + 5.6}" y2="${n.y - 24}" class="staff-stem${sel ? " is-sel" : ""}" />`;
          return `<g>
            <ellipse cx="${n.x}" cy="${n.y}" rx="6" ry="4.2" transform="rotate(-18 ${n.x} ${n.y})" class="staff-note${sel ? " is-sel" : ""}" />
            ${stem}
            <text x="${n.x}" y="90" text-anchor="middle" class="staff-lbl${sel ? " is-sel" : ""}">${n.id}</text>
          </g>`;
        })
        .join("")}
    </svg>`;
  }

  /* -------------------- Utilidades seguras -------------------- */
  function safeLoad(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toDayKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDayKey(dayKey) {
    const [y, m, d] = String(dayKey || "").split("-").map(Number);
    return new Date(y || 2026, (m || 1) - 1, d || 1);
  }

  function diffDays(dayKeyA, dayKeyB) {
    const a = parseDayKey(dayKeyA);
    const b = parseDayKey(dayKeyB);
    return Math.round((a.getTime() - b.getTime()) / (24 * 3600 * 1000));
  }

  function formatDateDDMMYYYY(ts) {
    if (!ts) return "Sin fecha";
    const d = new Date(ts);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  function formatHour(h) {
    const clamped = Math.max(0, Math.min(24, Math.floor(Number(h) || 0)));
    if (clamped === 24) return "24:00";
    return `${String(clamped).padStart(2, "0")}:00`;
  }

  function formatMinutesShort(totalSec) {
    const mins = Math.round((totalSec || 0) / 60);
    if (mins < 1) return totalSec > 0 ? "< 1 min" : "0 min";
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }

  /* -------------------- Normalización de perfil -------------------- */
  function normalizeProfile(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const p = {
      ...DEFAULT_PROFILE,
      completed: Boolean(src.completed),
      updatedAt: src.updatedAt || null,
      focus: FOCUS_LABELS[src.focus] ? src.focus : DEFAULT_PROFILE.focus,
      staffRead: STAFF_READ_LABELS[src.staffRead] ? src.staffRead : DEFAULT_PROFILE.staffRead,
      staffQuizAnswer: ["A", "B", "C", "D"].includes(src.staffQuizAnswer) ? src.staffQuizAnswer : null,
      staffQuizCorrect:
        typeof src.staffQuizCorrect === "boolean"
          ? src.staffQuizCorrect
          : src.staffQuizAnswer
            ? src.staffQuizAnswer === "C"
            : null,
      staffQuizTarget: typeof src.staffQuizTarget === "string" ? src.staffQuizTarget : null,
      pianoKeys: PIANO_KEYS_LABELS[src.pianoKeys] ? src.pianoKeys : DEFAULT_PROFILE.pianoKeys,
      bpmKnowledge: BPM_LABELS[src.bpmKnowledge] ? src.bpmKnowledge : DEFAULT_PROFILE.bpmKnowledge,
      vocalWindowEnabled:
        typeof src.vocalWindowEnabled === "boolean" ? src.vocalWindowEnabled : DEFAULT_PROFILE.vocalWindowEnabled,
      vocalStartHour: Math.min(23, Math.max(0, Math.floor(Number(src.vocalStartHour ?? 9) || 0))),
      vocalEndHour: Math.min(24, Math.max(1, Math.floor(Number(src.vocalEndHour ?? 22) || 22))),
      tone: TONE_LABELS[src.tone] ? src.tone : DEFAULT_PROFILE.tone,
      showModulosBanner: typeof src.showModulosBanner === "boolean" ? src.showModulosBanner : true,
      recommendCount: [0, 1, 2].includes(Number(src.recommendCount)) ? Number(src.recommendCount) : 2,
    };
    if (p.vocalEndHour <= p.vocalStartHour) {
      p.vocalEndHour = Math.min(24, p.vocalStartHour + 1);
    }

    const validTheory = new Set(["none", "general", "exact"]);
    p.theoryTopics = {};
    for (const item of THEORY_TOPICS) {
      const val = src.theoryTopics && src.theoryTopics[item.key];
      p.theoryTopics[item.key] = validTheory.has(val) ? val : DEFAULT_PROFILE.theoryTopics[item.key];
    }

    const validConcepts = new Set(CONCEPT_CHECK_ITEMS.map((c) => c.id));
    p.knownConcepts = Array.isArray(src.knownConcepts)
      ? Array.from(new Set(src.knownConcepts.filter((id) => validConcepts.has(id))))
      : [];

    p.priorities = {};
    let used = 0;
    for (const item of PRIORITY_ITEMS) {
      const rawVal =
        src.priorities && typeof src.priorities[item.key] === "number"
          ? src.priorities[item.key]
          : DEFAULT_PROFILE.priorities[item.key];
      const clamped = Math.max(0, Math.min(3, Math.round(rawVal || 0)));
      const allowed = Math.min(clamped, Math.max(0, PRIORITY_BUDGET_MAX - used));
      p.priorities[item.key] = allowed;
      used += allowed;
    }

    const validEval = new Set(["initial", "basic", "inter", "solid"]);
    p.selfEval = {};
    for (const item of SELF_EVAL_ITEMS) {
      const val = src.selfEval && src.selfEval[item.key];
      p.selfEval[item.key] = validEval.has(val) ? val : DEFAULT_PROFILE.selfEval[item.key];
    }

    const validProb = new Set(["none", "maybe", "likely", "sure"]);
    const validMins = [5, 10, 20, 30, 45];
    p.weekPlan = {};
    for (const d of DAY_ITEMS) {
      const rawDay = src.weekPlan && (src.weekPlan[d.day] || src.weekPlan[String(d.day)]);
      p.weekPlan[d.day] = {
        prob: rawDay && validProb.has(rawDay.prob) ? rawDay.prob : "none",
        mins: rawDay && validMins.includes(Number(rawDay.mins)) ? Number(rawDay.mins) : 20,
      };
    }

    return p;
  }

  let profile = normalizeProfile(safeLoad(PROFILE_STORAGE_KEY, null));
  let syncTutorConfigUIFn = null;

  function saveProfile(next) {
    profile = normalizeProfile({
      ...next,
      showModulosBanner: profile.showModulosBanner,
      recommendCount: profile.recommendCount,
      completed: true,
      updatedAt: Date.now(),
    });
    safeSave(PROFILE_STORAGE_KEY, profile);
    if (syncTutorConfigUIFn) syncTutorConfigUIFn();
    return profile;
  }

  function updateTutorSettings(patch) {
    profile = normalizeProfile({ ...profile, ...patch, completed: profile.completed, updatedAt: profile.updatedAt });
    safeSave(PROFILE_STORAGE_KEY, profile);
    if (syncTutorConfigUIFn) syncTutorConfigUIFn();
    renderModulosBanner(false);
  }

  /* -------------------- Cálculos derivados -------------------- */
  function getWeekStats(prof) {
    let sureDays = 0;
    let likelyDays = 0;
    let maybeDays = 0;
    let totalPlannedMins = 0;
    let activeDays = 0;

    for (const d of DAY_ITEMS) {
      const entry = prof.weekPlan[d.day] || { prob: "none", mins: 20 };
      if (entry.prob === "sure") {
        sureDays++;
        activeDays++;
        totalPlannedMins += entry.mins;
      } else if (entry.prob === "likely") {
        likelyDays++;
        activeDays++;
        totalPlannedMins += entry.mins;
      } else if (entry.prob === "maybe") {
        maybeDays++;
        totalPlannedMins += Math.round(entry.mins * 0.4);
      }
    }

    const expectedDaysPerWeek = Math.max(1, sureDays + likelyDays + Math.round(maybeDays * 0.4));
    const avgSessionMins = activeDays > 0 ? Math.round(totalPlannedMins / Math.max(1, expectedDaysPerWeek)) : 20;
    return {
      sureDays,
      likelyDays,
      maybeDays,
      expectedDaysPerWeek: Math.min(7, expectedDaysPerWeek),
      avgSessionMins: Math.max(5, Math.min(45, avgSessionMins)),
      totalPlannedMins,
    };
  }

  function hasConfiguredVocalRange() {
    try {
      const raw = window.localStorage.getItem(VOCAL_RANGE_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && typeof parsed === "object" && (parsed.lowMidi || parsed.minMidi || parsed.low));
    } catch (_) {
      return false;
    }
  }

  function evaluateVocalWindow(prof, now) {
    if (prof.focus === "ear") {
      return { status: "not_needed", minutesLeft: null, minutesUntilStart: null };
    }
    if (!prof.vocalWindowEnabled) {
      return { status: "open", minutesLeft: null, minutesUntilStart: null };
    }
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const startMin = prof.vocalStartHour * 60;
    const endMin = prof.vocalEndHour * 60;
    if (nowMin < startMin) {
      return { status: "before", minutesLeft: 0, minutesUntilStart: startMin - nowMin };
    }
    if (nowMin >= endMin) {
      return { status: "closed", minutesLeft: 0, minutesUntilStart: null };
    }
    const left = endMin - nowMin;
    if (left <= 30) {
      return { status: "closing_soon", minutesLeft: left, minutesUntilStart: 0 };
    }
    return { status: "open", minutesLeft: left, minutesUntilStart: 0 };
  }

  /* -------------------- Lectura de datos reales de los 8 módulos -------------------- */
  function inspectModule(mod, usageDays, todayKey) {
    const prog = safeLoad(mod.progressKey, {});
    const logs = safeLoad(mod.logsKey, []);
    const logArr = Array.isArray(logs) ? logs : [];

    let highestCompleted = 0;
    if (prog && prog.stars && typeof prog.stars === "object") {
      for (let lv = 1; lv <= mod.totalLevels; lv++) {
        const val = prog.stars[lv] ?? prog.stars[String(lv)];
        if (Number(val) > 0) highestCompleted = lv;
      }
    } else if (prog && typeof prog.unlockedLevel === "number") {
      highestCompleted = Math.max(0, Math.min(mod.totalLevels, prog.unlockedLevel - 1));
    }

    let recentTotal = 0;
    let recentOk = 0;
    let lastLogTs = 0;
    let lastLevelUsed = 0;
    const recentSlice = logArr.slice(-30);
    for (const entry of recentSlice) {
      if (!entry || typeof entry !== "object") continue;
      const ts = Number(entry.ts || entry.t || entry.time || 0);
      if (ts > lastLogTs) lastLogTs = ts;
      const lv = Number(entry.level || entry.lv || entry.lvl || 0);
      if (lv >= 1 && lv <= mod.totalLevels) lastLevelUsed = lv;

      if (typeof entry.correct === "boolean") {
        recentTotal++;
        if (entry.correct) recentOk++;
      } else if (typeof entry.ok === "boolean") {
        recentTotal++;
        if (entry.ok) recentOk++;
      } else if (typeof entry.hit === "boolean") {
        recentTotal++;
        if (entry.hit) recentOk++;
      } else if (typeof entry.pct === "number") {
        recentTotal++;
        if (entry.pct >= 70) recentOk++;
      } else if (typeof entry.score === "number") {
        recentTotal++;
        if (entry.score >= 70) recentOk++;
      } else if (typeof entry.greenPct === "number") {
        recentTotal++;
        if (entry.greenPct >= 65) recentOk++;
      }
    }

    const recentAccuracy = recentTotal >= 5 ? Math.round((recentOk / recentTotal) * 100) : null;

    let lastUsageKey = null;
    let totalSec7d = 0;
    let todaySec = 0;
    const dayKeys = Object.keys(usageDays || {});
    for (const dk of dayKeys) {
      const rec = usageDays[dk];
      const sec = Math.floor((rec && rec.views && rec.views[mod.id]) || 0);
      if (sec <= 0) continue;
      if (dk === todayKey) todaySec = sec;
      const delta = diffDays(todayKey, dk);
      if (delta >= 0 && delta < 7) totalSec7d += sec;
      if (delta >= 0 && (!lastUsageKey || dk > lastUsageKey)) {
        lastUsageKey = dk;
      }
    }

    let daysAgo = null;
    if (lastUsageKey) {
      daysAgo = Math.max(0, diffDays(todayKey, lastUsageKey));
    } else if (lastLogTs > 0) {
      daysAgo = Math.max(0, diffDays(todayKey, toDayKey(new Date(lastLogTs))));
    }

    let suggestedLevel = 1;
    if (recentAccuracy !== null && recentAccuracy < 72 && lastLevelUsed >= 1) {
      suggestedLevel = lastLevelUsed;
    } else if (highestCompleted > 0) {
      suggestedLevel = Math.min(mod.totalLevels, highestCompleted + 1);
    } else if (lastLevelUsed >= 1) {
      suggestedLevel = lastLevelUsed;
    }

    return {
      ...mod,
      highestCompleted,
      suggestedLevel,
      recentAccuracy,
      recentTotal,
      attemptsTotal: logArr.length,
      daysAgo,
      todaySec,
      totalSec7d,
    };
  }

  /* -------------------- Análisis global -------------------- */
  function analyzeUserState(prof, nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const todayKey = toDayKey(now);
    const todayDow = now.getDay();
    const store = window.TrinoUsage && window.TrinoUsage.getStore ? window.TrinoUsage.getStore() : { days: {} };
    const usageDays = (store && store.days) || {};

    const earIds = new Set(["intervals", "chords", "scales", "tuning"]);
    const vocalIds = new Set(["singing", "singscales", "air", "airvol"]);

    let todaySec = 0;
    let todayEarSec = 0;
    let todayVocalSec = 0;
    let weekEarSec = 0;
    let weekVocalSec = 0;
    let activeDays7d = 0;
    let activeDays14d = 0;
    let activeDays28d = 0;
    let lastPracticeKey = null;
    let plannedDaysHit7d = 0;
    let plannedDaysExpected7d = 0;

    for (let offset = 0; offset < 28; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const dk = toDayKey(d);
      const rec = usageDays[dk];
      let dayPractice = 0;
      let dayEar = 0;
      let dayVocal = 0;
      if (rec && rec.views) {
        for (const [vid, s] of Object.entries(rec.views)) {
          const sec = Math.floor(s || 0);
          if (earIds.has(vid)) {
            dayEar += sec;
            dayPractice += sec;
          } else if (vocalIds.has(vid)) {
            dayVocal += sec;
            dayPractice += sec;
          } else if (vid === "piano") {
            dayPractice += sec;
          }
        }
      }
      if (offset === 0) {
        todaySec = dayPractice;
        todayEarSec = dayEar;
        todayVocalSec = dayVocal;
      }
      if (dayPractice >= 20) {
        activeDays28d++;
        if (offset < 14) activeDays14d++;
        if (offset < 7) activeDays7d++;
        if (!lastPracticeKey) lastPracticeKey = dk;
      }
      if (offset < 7) {
        weekEarSec += dayEar;
        weekVocalSec += dayVocal;
        const planDay = prof.weekPlan[d.getDay()];
        if (planDay && (planDay.prob === "sure" || planDay.prob === "likely")) {
          plannedDaysExpected7d++;
          if (dayPractice >= 20) plannedDaysHit7d++;
        }
      }
    }

    if (!lastPracticeKey) {
      const allKeys = Object.keys(usageDays).sort().reverse();
      for (const dk of allKeys) {
        const rec = usageDays[dk];
        if (!rec || !rec.views) continue;
        const total = Object.entries(rec.views).reduce((acc, [vid, s]) => {
          if (earIds.has(vid) || vocalIds.has(vid) || vid === "piano") return acc + Math.floor(s || 0);
          return acc;
        }, 0);
        if (total >= 20 && diffDays(todayKey, dk) >= 0) {
          lastPracticeKey = dk;
          break;
        }
      }
    }

    const daysSinceLastPractice = lastPracticeKey ? Math.max(0, diffDays(todayKey, lastPracticeKey)) : null;
    const todayPlan = prof.weekPlan[todayDow] || { prob: "maybe", mins: 20 };
    const weekStats = getWeekStats(prof);
    const vocalWindow = evaluateVocalWindow(prof, now);
    const modules = MODULES.map((m) => inspectModule(m, usageDays, todayKey));
    const vocalRangeConfigured = hasConfiguredVocalRange();

    return {
      now,
      todayKey,
      todayDow,
      todayPlan,
      weekStats,
      todaySec,
      todayEarSec,
      todayVocalSec,
      weekEarSec,
      weekVocalSec,
      activeDays7d,
      activeDays14d,
      activeDays28d,
      daysSinceLastPractice,
      plannedDaysHit7d,
      plannedDaysExpected7d,
      vocalWindow,
      vocalRangeConfigured,
      modules,
    };
  }

  /* -------------------- Sugerencia de metas -------------------- */
  function computeSuggestedGoals(prof) {
    const ws = getWeekStats(prof);
    const days = ws.expectedDaysPerWeek;
    const mins = ws.avgSessionMins;
    const period = days >= 5 ? "daily" : days >= 3 ? "every2days" : "weekly_mon";

    const sessionFactor = mins <= 10 ? 20 : mins <= 20 ? 40 : mins <= 30 ? 60 : 80;
    const mult = period === "daily" ? 1 : period === "every2days" ? 1.5 : Math.min(4, Math.max(2, days));

    let earRatio = 0.5;
    let vocalRatio = 0.5;
    if (prof.focus === "ear") {
      earRatio = 1;
      vocalRatio = 0;
    } else if (prof.focus === "vocal") {
      earRatio = 0;
      vocalRatio = 1;
    } else if (prof.focus === "vocal_ear") {
      earRatio = 0.35;
      vocalRatio = 0.65;
    }

    const round10 = (v) => Math.max(10, Math.min(500, Math.round(v / 10) * 10));

    return {
      ear: {
        period: earRatio > 0 ? period : "none",
        target: earRatio > 0 ? round10(sessionFactor * mult * earRatio) : 100,
      },
      vocal: {
        period: vocalRatio > 0 ? period : "none",
        target: vocalRatio > 0 ? round10(sessionFactor * mult * vocalRatio * 0.7) : 50,
      },
    };
  }

  /* -------------------- Selección inteligente de módulos -------------------- */
  function scoreModuleForNow(mod, prof, analysis) {
    const vw = analysis.vocalWindow;
    const loudVocalAllowed = vw.status === "open" || vw.status === "closing_soon";

    if (mod.category === "vocal" && prof.focus === "ear") return -1000;
    if (mod.loudVocal && !loudVocalAllowed) return -1000;
    if (mod.category === "ear" && prof.focus === "vocal" && loudVocalAllowed) return -500;

    let score = 45;

    const prio = (prof.priorities && prof.priorities[mod.priorityKey]) || 0;
    score += prio * 14;

    const ev = prof.selfEval && prof.selfEval[mod.evalKey];
    if (ev === "initial") score += 12;
    else if (ev === "basic") score += 6;

    if (prof.focus === "vocal_ear" && mod.category === "vocal") score += 10;

    if (vw.status === "closing_soon" && mod.category === "vocal") {
      if (vw.minutesLeft > 15 && mod.loudVocal) score += 36;
      else if (vw.minutesLeft <= 15 && !mod.loudVocal) score += 30;
      else score += 20;
    }

    if ((vw.status === "closed" || vw.status === "before") && mod.category === "vocal" && !mod.loudVocal) {
      score -= 8;
    }

    if (mod.recentAccuracy !== null && mod.recentAccuracy < 75) {
      score += Math.min(30, 85 - mod.recentAccuracy);
    }

    if (mod.daysAgo === null) score += 10;
    else if (mod.daysAgo >= 4) score += Math.min(22, mod.daysAgo * 3);

    if (mod.todaySec >= 180) score -= 28;
    else if (mod.todaySec >= 60) score -= 12;

    if ((prof.focus === "both" || prof.focus === "vocal_ear") && loudVocalAllowed) {
      const totalW = analysis.weekEarSec + analysis.weekVocalSec;
      if (totalW >= 180) {
        const earShare = analysis.weekEarSec / totalW;
        if (earShare > 0.65 && mod.category === "vocal") score += 15;
        if (earShare < 0.35 && mod.category === "ear") score += 15;
      }
    }

    return score;
  }

  function reasonForModule(mod, prof, analysis) {
    const vw = analysis.vocalWindow;
    if (vw.status === "closing_soon" && mod.category === "vocal") {
      return mod.loudVocal
        ? `aprovecha los ${vw.minutesLeft} min restantes de tu horario de canto fuerte`
        : `opción vocal a volumen moderado para los últimos ${vw.minutesLeft} min`;
    }
    if (mod.recentAccuracy !== null && mod.recentAccuracy < 75) {
      return `tu precisión reciente es de ${mod.recentAccuracy} %, conviene reforzar ${mod.focusTag}`;
    }
    if (mod.daysAgo === null) {
      return `aún no lo has explorado y trabaja ${mod.focusTag}`;
    }
    if (mod.daysAgo >= 4) {
      return `llevas ${mod.daysAgo} días sin practicarlo, ideal para retomar ${mod.focusTag}`;
    }
    return `para avanzar en ${mod.focusTag}`;
  }

  function buildSessionPlan(prof, analysis) {
    const scored = analysis.modules
      .map((m) => ({ mod: m, score: scoreModuleForNow(m, prof, analysis) }))
      .filter((x) => x.score > -200)
      .sort((a, b) => b.score - a.score);

    const primary = scored[0] ? scored[0].mod : analysis.modules[0];
    let secondary = null;
    if (scored.length > 1) {
      const wantOtherCat =
        (prof.focus === "both" || prof.focus === "vocal_ear") &&
        (analysis.vocalWindow.status === "open" || analysis.vocalWindow.status === "closing_soon");
      const otherCat = wantOtherCat
        ? scored.find((x) => x.mod.id !== primary.id && x.mod.category !== primary.category)
        : null;
      secondary = otherCat ? otherCat.mod : scored[1].mod;
    }

    const totalMins = analysis.todayPlan.prob === "none" ? 10 : analysis.todayPlan.mins || 20;
    const steps = [];

    const topicKnow = primary ? prof.theoryTopics[primary.theoryKey] : "exact";
    const needsTheory =
      topicKnow === "none" ||
      (topicKnow === "general" && primary && primary.recentAccuracy !== null && primary.recentAccuracy < 75);

    let remainingMins = totalMins;
    if (needsTheory && primary && primary.learnTopic) {
      const learnMins = Math.min(5, Math.max(3, Math.round(totalMins * 0.2)));
      remainingMins = Math.max(6, totalMins - learnMins);
      steps.push({
        type: "learn",
        id: primary.learnTopic,
        title: primary.learnTitle,
        subtitle:
          topicKnow === "none"
            ? "Recomendada porque indicaste que aún no conoces este tema"
            : "Repaso breve en Lecciones Teóricas antes de practicar",
        minutes: learnMins,
        actionLabel: "Leer guía",
      });
    }

    if (primary) {
      const m1 = secondary ? Math.round(remainingMins * 0.6) : remainingMins;
      steps.push({
        type: "module",
        id: primary.id,
        title: primary.name,
        level: primary.suggestedLevel,
        subtitle: `Nivel ${primary.suggestedLevel} · ${reasonForModule(primary, prof, analysis)}`,
        minutes: Math.max(5, m1),
        actionLabel: "Ir",
      });
    }

    if (secondary && remainingMins >= 12) {
      const m2 = Math.max(5, remainingMins - Math.round(remainingMins * 0.6));
      steps.push({
        type: "module",
        id: secondary.id,
        title: secondary.name,
        level: secondary.suggestedLevel,
        subtitle: `Nivel ${secondary.suggestedLevel} · ${reasonForModule(secondary, prof, analysis)}`,
        minutes: m2,
        actionLabel: "Ir",
      });
    }

    return { primary, secondary, steps, scored, totalMins };
  }

  /* -------------------- Consejos por tipo -------------------- */
  function buildProfileAdvice(prof, analysis) {
    if (!prof.completed) {
      return {
        type: "Perfil",
        status: "warn",
        text: UNCONFIGURED_PROFILE_MSG,
        actionType: null,
        actionLabel: "",
        targetId: "",
      };
    }

    const nowMs = analysis.now.getTime();
    const updatedMs = Number(prof.updatedAt || 0);
    const daysSinceUpdate = updatedMs > 0 ? Math.floor((nowMs - updatedMs) / (24 * 3600 * 1000)) : 0;
    const totalCompletedLevels = analysis.modules.reduce((acc, m) => acc + (m.highestCompleted || 0), 0);
    const expected4Weeks = analysis.weekStats.expectedDaysPerWeek * 4;

    if (daysSinceUpdate >= 28 && analysis.activeDays28d < Math.max(2, Math.floor(expected4Weeks * 0.5))) {
      return {
        type: "Perfil",
        status: "warn",
        text: `En las últimas 4 semanas practicaste ${analysis.activeDays28d} día${analysis.activeDays28d === 1 ? "" : "s"} frente a tu plan de ~${analysis.weekStats.expectedDaysPerWeek} por semana. Conviene revisar Mi perfil desde el menú superior para ajustar días o metas a un ritmo más sostenible.`,
        actionType: null,
        actionLabel: "",
        targetId: "",
      };
    }

    if (daysSinceUpdate >= 60) {
      return {
        type: "Perfil",
        status: "neutral",
        text: `Han pasado ${daysSinceUpdate} días desde la última actualización de tu perfil. Puedes revisarlo en Mi perfil si tus prioridades, horarios o base musical cambiaron.`,
        actionType: null,
        actionLabel: "",
        targetId: "",
      };
    }

    const allUnknown = Object.values(prof.theoryTopics).filter((v) => v === "none").length >= 3;
    if (allUnknown && totalCompletedLevels >= 6) {
      return {
        type: "Perfil",
        status: "good",
        text: `Ya superaste ${totalCompletedLevels} niveles en distintos módulos. Buen momento para actualizar Mi perfil y reflejar tu avance.`,
        actionType: null,
        actionLabel: "",
        targetId: "",
      };
    }

    return null;
  }

  function buildVocalRangeAdvice(prof, analysis) {
    if (!prof.completed || prof.focus === "ear") return null;
    if (analysis.vocalRangeConfigured) return null;
    return {
      type: "Rango vocal",
      status: "warn",
      text: "Aún no has configurado tu rango vocal. Definir tus notas más grave y más aguda en Configuración permite adaptar los ejercicios de canto a tu tesitura sin forzar la voz.",
      actionType: "config",
      actionLabel: "Configurar rango vocal",
      targetId: "config",
    };
  }

  function buildGoalsAdvice(prof, suggestedGoals) {
    if (!prof.completed) return null;
    const current = window.TrinoUsage && window.TrinoUsage.getGoalsConfig ? window.TrinoUsage.getGoalsConfig() : null;
    if (!current) return null;

    const noGoals = current.ear.period === "none" && current.vocal.period === "none";
    if (noGoals) {
      return {
        type: "Metas",
        status: "warn",
        text: "Actualmente no tienes metas activas. Activar las metas sugeridas según tu perfil ayuda a sostener la constancia semana a semana.",
        actionType: "apply_goals",
        actionLabel: "Aplicar metas sugeridas",
        targetId: "",
      };
    }

    const differs =
      current.ear.period !== suggestedGoals.ear.period ||
      current.vocal.period !== suggestedGoals.vocal.period ||
      Math.abs((current.ear.target || 0) - suggestedGoals.ear.target) >= 30 ||
      Math.abs((current.vocal.target || 0) - suggestedGoals.vocal.target) >= 20;

    if (differs) {
      return {
        type: "Metas",
        status: "neutral",
        text: "Tus metas actuales difieren de la disponibilidad que indicaste en tu perfil. Puedes alinearlas con un toque o ajustarlas en Configuración.",
        actionType: "apply_goals",
        actionLabel: "Alinear metas",
        targetId: "",
      };
    }
    return null;
  }

  function buildBasicLessonsAdvice(prof) {
    if (!prof.completed) return null;
    const lessons = [];
    const reasons = [];

    if (prof.staffRead === "no" || prof.staffRead === "hard") {
      lessons.push({ id: "staff", label: "Leer partitura" });
      reasons.push(
        prof.staffRead === "no"
          ? "indicaste que aún no lees partituras"
          : "indicaste que todavía te cuesta leer partituras"
      );
    } else if (prof.staffQuizCorrect === false) {
      lessons.push({ id: "staff", label: "Leer partitura" });
      const tName = prof.staffQuizTarget || "la nota pedida";
      reasons.push(`en la comprobación rápida del perfil marcaste una nota distinta a ${tName} en el pentagrama`);
    }

    if (prof.pianoKeys === "no" || prof.pianoKeys === "hard") {
      lessons.push({ id: "piano_keys", label: "Notas en el piano" });
      reasons.push(
        prof.pianoKeys === "no"
          ? "indicaste que aún no ubicas las notas en el teclado"
          : "indicaste que todavía te cuesta ubicar las notas en el teclado"
      );
    }

    if (prof.bpmKnowledge === "no") {
      lessons.push({ id: "bpm", label: "Entender los BPM" });
      reasons.push("indicaste que aún no conoces cómo funcionan los BPM");
    }

    if (!lessons.length) return null;

    const reasonText =
      reasons.length === 1
        ? `Te recomiendo revisar esta lección básica porque ${reasons[0]}.`
        : `Te recomiendo revisar estas lecciones básicas porque ${reasons.slice(0, -1).join(", ")} y ${reasons[reasons.length - 1]}.`;

    return {
      type: "Lecciones básicas",
      status: "neutral",
      text: reasonText,
      multiLessons: lessons,
    };
  }

  function buildPlanAdvice(prof, analysis) {
    if (!prof.completed) return null;

    if (prof.focus === "both" || prof.focus === "vocal_ear") {
      const totalW = analysis.weekEarSec + analysis.weekVocalSec;
      if (totalW >= 180) {
        const earPct = Math.round((analysis.weekEarSec / totalW) * 100);
        if (earPct > 70) {
          return {
            type: "Plan",
            status: "warn",
            text: `Esta semana dedicaste ${earPct} % de tu tiempo a oído. Conviene equilibrar el plan sumando práctica vocal dentro de tu horario permitido.`,
            actionType: "module",
            actionLabel: "Ir a canto",
            targetId: "singing",
          };
        }
        if (earPct < 30) {
          return {
            type: "Plan",
            status: "warn",
            text: `Esta semana dedicaste ${100 - earPct} % de tu tiempo a canto. Sumar bloques cortos de oído fortalecerá tu afinación.`,
            actionType: "module",
            actionLabel: "Ir a oído",
            targetId: "intervals",
          };
        }
      }
    }

    const ws = analysis.weekStats;
    return {
      type: "Plan",
      status: "good",
      text: `Tu plan semanal contempla ~${ws.expectedDaysPerWeek} días de práctica con sesiones de ${ws.avgSessionMins} min en promedio. Prioriza bloques cortos y constantes.`,
      actionType: null,
      actionLabel: "",
      targetId: "",
    };
  }

  function buildHeroAdvice(prof, analysis, plan, rotationIdx) {
    const vw = analysis.vocalWindow;
    const tone = prof.tone || "balanced";
    const gap = analysis.daysSinceLastPractice;
    const primary = plan.primary;
    const targetSec = (plan.totalMins || 20) * 60;

    if (!prof.completed) {
      return {
        type: "Perfil",
        status: "warn",
        text: UNCONFIGURED_PROFILE_MSG,
        actionType: null,
        actionLabel: "",
        targetId: "",
      };
    }

    if (vw.status === "closing_soon" && primary && primary.category === "vocal") {
      const msg =
        vw.minutesLeft <= 15
          ? `Te quedan ${vw.minutesLeft} min de tu horario para cantar fuerte (hasta las ${formatHour(prof.vocalEndHour)}). Aprovecha con ${primary.name} (Nivel ${primary.suggestedLevel}) a volumen controlado antes de que se haga tarde.`
          : `Quedan ${vw.minutesLeft} min de tu horario para cantar fuerte. Buen momento para practicar ${primary.name} (Nivel ${primary.suggestedLevel}) antes de pasar a oído.`;
      return {
        text: msg,
        actionType: "module",
        actionLabel: "Practicar",
        targetId: primary.id,
      };
    }

    if ((vw.status === "closed" || vw.status === "before") && prof.focus !== "ear") {
      const windowTxt = `${formatHour(prof.vocalStartHour)} a ${formatHour(prof.vocalEndHour)}`;
      if (primary && primary.category === "ear") {
        return {
          text: `Estás fuera de tu horario de canto fuerte (${windowTxt}). Aprovecha para entrenar el oído con ${primary.name} (Nivel ${primary.suggestedLevel}) sin forzar volumen.`,
          actionType: "module",
          actionLabel: "Practicar",
          targetId: primary.id,
        };
      }
      if (primary && !primary.loudVocal) {
        return {
          text: `Estás fuera de tu horario de canto fuerte (${windowTxt}). Puedes trabajar a volumen suave con ${primary.name} (Nivel ${primary.suggestedLevel}).`,
          actionType: "module",
          actionLabel: "Practicar",
          targetId: primary.id,
        };
      }
    }

    if (analysis.todaySec >= targetSec) {
      const nextMod = plan.secondary || primary;
      const doneMsg =
        tone === "strict"
          ? `Cumpliste tus ${plan.totalMins} min de hoy. Si te queda energía, cierra con ${nextMod.name} (Nivel ${nextMod.suggestedLevel}).`
          : `Excelente sesión hoy (${formatMinutesShort(analysis.todaySec)}). Ya cumpliste lo previsto, puedes descansar o repasar ${nextMod.name} (Nivel ${nextMod.suggestedLevel}).`;
      return {
        text: doneMsg,
        actionType: "module",
        actionLabel: "Repasar",
        targetId: nextMod.id,
      };
    }

    if (gap !== null && gap >= 2 && analysis.todaySec < 20) {
      let lead = `Hace ${gap} días que no practicabas.`;
      if (tone === "soft") lead = `Han pasado ${gap} días desde tu última práctica, retomemos con calma.`;
      else if (tone === "strict") lead = `Llevas ${gap} días sin practicar y conviene recuperar el ritmo hoy.`;
      return {
        text: `${lead} Te recomiendo comenzar por ${primary.name} (Nivel ${primary.suggestedLevel}) para fortalecer ${primary.focusTag}.`,
        actionType: "module",
        actionLabel: "Empezar",
        targetId: primary.id,
      };
    }

    if (analysis.todayPlan.prob === "none" && analysis.todaySec < 20) {
      return {
        text: `Hoy marcaste descanso en tu perfil, pero si tienes 10 min puedes hacer un repaso liviano en ${primary.name} (Nivel ${primary.suggestedLevel}).`,
        actionType: "module",
        actionLabel: "Repaso corto",
        targetId: primary.id,
      };
    }

    const pool = plan.scored.slice(0, 3).map((x) => x.mod);
    const picked = pool.length ? pool[(rotationIdx || 0) % pool.length] : primary;

    if (picked.recentAccuracy !== null && picked.recentAccuracy < 75) {
      const toneLine =
        tone === "strict"
          ? `Tu precisión en ${picked.name} va en ${picked.recentAccuracy} %. Enfócate hoy en el Nivel ${picked.suggestedLevel} hasta estabilizarlo.`
          : `Buen momento para reforzar ${picked.name} (Nivel ${picked.suggestedLevel}), donde tu precisión reciente es de ${picked.recentAccuracy} %.`;
      return {
        text: toneLine,
        actionType: "module",
        actionLabel: "Reforzar",
        targetId: picked.id,
      };
    }

    const intro =
      analysis.todaySec >= 30
        ? `Buen avance hoy (${formatMinutesShort(analysis.todaySec)}). Sigue con`
        : tone === "strict"
          ? "Vamos al grano hoy: comienza por"
          : "Para la sesión de hoy te sugiero comenzar por";

    return {
      text: `${intro} ${picked.name} (Nivel ${picked.suggestedLevel}) para trabajar ${picked.focusTag}.`,
      actionType: "module",
      actionLabel: "Empezar",
      targetId: picked.id,
    };
  }

  /* -------------------- Diagnóstico general -------------------- */
  function buildDiagnosisItems(prof, analysis) {
    const items = [];
    const expected = analysis.weekStats.expectedDaysPerWeek;
    const okConst = analysis.activeDays7d >= expected;
    items.push({
      label: "Constancia semanal",
      value: `${analysis.activeDays7d} de ~${expected} días`,
      detail:
        analysis.activeDays7d === 0
          ? "No registras práctica en los últimos 7 días. Empieza hoy con una sesión breve."
          : okConst
            ? "Ritmo sólido esta semana, estás cumpliendo tu disponibilidad."
            : `Llevas ${analysis.activeDays7d} días de práctica en la última semana.`,
      status: okConst ? "good" : analysis.activeDays7d > 0 ? "neutral" : "warn",
    });

    if (prof.focus === "both" || prof.focus === "vocal_ear") {
      const totalW = analysis.weekEarSec + analysis.weekVocalSec;
      if (totalW >= 60) {
        const earPct = Math.round((analysis.weekEarSec / totalW) * 100);
        const vocalPct = 100 - earPct;
        const balanced = earPct >= 30 && earPct <= 70;
        items.push({
          label: "Balance oído y canto (7 días)",
          value: `Oído ${earPct} % · Canto ${vocalPct} %`,
          detail: balanced
            ? "Buen equilibrio entre entrenamiento auditivo y práctica vocal."
            : earPct > 70
              ? "Predomina el oído esta semana. Suma bloques de canto dentro de tu horario."
              : "Predomina el canto esta semana. Un bloque breve de oído ayudará a afinar mejor.",
          status: balanced ? "good" : "warn",
        });
      }
    }

    const withAcc = analysis.modules.filter((m) => m.recentAccuracy !== null);
    if (withAcc.length > 0) {
      withAcc.sort((a, b) => a.recentAccuracy - b.recentAccuracy);
      const weakest = withAcc[0];
      const strongest = withAcc[withAcc.length - 1];
      items.push({
        label: "Área a reforzar",
        value: `${weakest.name} (${weakest.recentAccuracy} %)`,
        detail:
          weakest.recentAccuracy < 75
            ? `Conviene repetir el Nivel ${weakest.suggestedLevel} con calma antes de subir.`
            : `Buen piso general. Incluso tu módulo más exigente supera el ${weakest.recentAccuracy} %.`,
        status: weakest.recentAccuracy < 75 ? "warn" : "good",
      });
      if (strongest.id !== weakest.id && strongest.recentAccuracy >= 80) {
        items.push({
          label: "Punto fuerte",
          value: `${strongest.name} (${strongest.recentAccuracy} %)`,
          detail: `Muy buen rendimiento reciente. Puedes avanzar al Nivel ${strongest.suggestedLevel}.`,
          status: "good",
        });
      }
    }

    return items;
  }

  /* -------------------- Navegación directa -------------------- */
  function executeAction(actionType, targetId) {
    if (actionType === "perfil") {
      forceEditNextPerfilOpen = true;
      if (window.TrinoNav) window.TrinoNav.setActiveTab("perfil");
      return;
    }
    if (actionType === "tutor") {
      if (window.TrinoNav) window.TrinoNav.setActiveTab("tutor");
      return;
    }
    if (actionType === "config") {
      if (window.TrinoNav) window.TrinoNav.setActiveTab("config");
      return;
    }
    if (actionType === "piano") {
      if (window.TrinoNav) window.TrinoNav.setActiveTab("piano");
      return;
    }
    if (actionType === "learn") {
      if (window.TrinoLearn && window.TrinoLearn.open) {
        window.TrinoLearn.open(targetId || "intervals", "tutor");
      }
      return;
    }
    if (actionType === "module" && targetId) {
      if (window.TrinoNav) window.TrinoNav.setActiveTab(targetId);
    }
  }

  /* -------------------- Etiqueta "Recomendado" en módulos y niveles -------------------- */
  function computeRecommendedList(prof, analysis, plan, advice) {
    if (!prof.completed) return [];
    const maxRec = [0, 1, 2].includes(Number(prof.recommendCount)) ? Number(prof.recommendCount) : 2;
    if (maxRec === 0) return [];

    const list = [];
    const addUnique = (mod) => {
      if (!mod || list.length >= maxRec || list.some((x) => x.moduleId === mod.id)) return;
      list.push({ moduleId: mod.id, level: mod.suggestedLevel || 1 });
    };

    // 1. Módulo destacado en el consejo actual
    const advisedMod =
      advice && advice.actionType === "module" && advice.targetId
        ? analysis.modules.find((m) => m.id === advice.targetId)
        : plan.primary;
    addUnique(advisedMod || plan.primary);

    if (maxRec === 1) return list;

    // 2. Asegurar al menos 1 de oído y 1 vocal cuando el enfoque incluye ambos
    const wantEar = prof.focus !== "vocal";
    const wantVocal = prof.focus !== "ear";

    if (wantEar && !list.some((x) => analysis.modules.find((m) => m.id === x.moduleId && m.category === "ear"))) {
      const bestEar = plan.scored.find((x) => x.mod.category === "ear");
      if (bestEar) addUnique(bestEar.mod);
    }

    if (wantVocal && !list.some((x) => analysis.modules.find((m) => m.id === x.moduleId && m.category === "vocal"))) {
      const bestVocal = plan.scored.find((x) => x.mod.category === "vocal");
      if (bestVocal) {
        addUnique(bestVocal.mod);
      } else {
        const softVocals = analysis.modules
          .filter((m) => m.category === "vocal" && !m.loudVocal)
          .sort((a, b) => (b.daysAgo ?? 999) - (a.daysAgo ?? 999));
        if (softVocals[0]) addUnique(softVocals[0]);
      }
    }

    return list;
  }

  function syncModuleCardRecommendedBadge() {
    document.querySelectorAll(".modulo-card-frame.is-tutor-recommended").forEach((el) => {
      el.classList.remove("is-tutor-recommended");
    });
    document.querySelectorAll(".tutor-rec-badge--card").forEach((el) => el.remove());

    if (!profile.completed || !Array.isArray(activeRecommended) || !activeRecommended.length) return;
    activeRecommended.forEach((rec) => {
      const frame = document.querySelector(`.modulo-card--${rec.moduleId}`);
      if (!frame) return;
      frame.classList.add("is-tutor-recommended");
      const btn = frame.querySelector(".modulo-card-btn");
      if (btn) {
        const badge = document.createElement("span");
        badge.className = "tutor-rec-badge tutor-rec-badge--card";
        badge.textContent = "Recomendado";
        btn.appendChild(badge);
      }
    });
  }

  function findModuleLevelBtn(moduleId, levelNum) {
    const lv = Math.max(1, Number(levelNum) || 1);
    if (moduleId === "intervals") return document.querySelector(`#intervals-module-root [data-open-level="${lv}"]`);
    if (moduleId === "chords") return document.querySelector(`#chords-module-root [data-ch-open-level="${lv}"]`);
    if (moduleId === "scales") return document.querySelector(`#scales-module-root [data-sc-open-level="${lv}"]`);
    if (moduleId === "tuning") return document.querySelector(`#tuning-module-root [data-tn-open-level="${lv}"]`);
    if (moduleId === "singing") return document.querySelector(`#singing-module-root [data-sg-open-level="${lv}"]`);
    if (moduleId === "singscales") return document.querySelector(`#singscales-module-root [data-ss-level="${lv}"]`);
    if (moduleId === "air") {
      const list = document.querySelectorAll("#air-module-root [data-air-sound]");
      return list[lv - 1] || null;
    }
    if (moduleId === "airvol") {
      const list = document.querySelectorAll("#airvol-module-root [data-av-dyn]");
      return list[lv - 1] || null;
    }
    return null;
  }

  function syncModuleLevelRecommendedBadge(moduleId) {
    const rootIds = {
      intervals: "intervals-module-root",
      chords: "chords-module-root",
      scales: "scales-module-root",
      tuning: "tuning-module-root",
      singing: "singing-module-root",
      singscales: "singscales-module-root",
      air: "air-module-root",
      airvol: "airvol-module-root",
    };
    const rootId = rootIds[moduleId];
    if (!rootId) return;
    const rootEl = document.getElementById(rootId);
    if (!rootEl) return;

    rootEl.querySelectorAll(".is-tutor-recommended").forEach((el) => el.classList.remove("is-tutor-recommended"));
    rootEl.querySelectorAll(".tutor-rec-badge--level").forEach((el) => el.remove());

    if (!profile.completed) return;
    if (!Array.isArray(activeRecommended) || !activeRecommended.length) {
      const an = analyzeUserState(profile, new Date());
      const pl = buildSessionPlan(profile, an);
      activeRecommended = computeRecommendedList(profile, an, pl, null);
    }

    const match = activeRecommended.find((x) => x.moduleId === moduleId);
    if (!match) return;

    const btn = findModuleLevelBtn(moduleId, match.level);
    if (!btn) return;
    const row = btn.closest(".iv-level-card-row");
    if (row) row.classList.add("is-tutor-recommended");
    const badge = document.createElement("span");
    badge.className = "tutor-rec-badge tutor-rec-badge--level";
    badge.textContent = "Recomendado";
    btn.appendChild(badge);
  }

  const VOCAL_HEALTH_NOTICE_SEC = 30 * 60;

  function buildVocalHealthAdvice() {
    const sungSec =
      window.TrinoUsage && window.TrinoUsage.getTodaySingingSeconds
        ? window.TrinoUsage.getTodaySingingSeconds()
        : 0;
    if (sungSec < VOCAL_HEALTH_NOTICE_SEC) return null;
    const mins = Math.floor(sungSec / 60);
    return {
      type: "Cuidado vocal",
      status: "warn",
      text: `Llevas más de ${mins} minutos cantando hoy. Toma una breve pausa e hidrata tu voz antes de seguir.`,
      actionType: null,
      actionLabel: "",
      targetId: "",
    };
  }

  /* -------------------- Render: Franja de consejo en Módulos -------------------- */
  function renderModulosBanner(rotate) {
    const box = document.getElementById("modulos-tutor-banner");
    if (!box) return;
    if (rotate) bannerRotationOffset++;

    const analysis = analyzeUserState(profile, new Date());
    const plan = buildSessionPlan(profile, analysis);
    const advice = buildHeroAdvice(profile, analysis, plan, bannerRotationOffset);

    activeRecommended = computeRecommendedList(profile, analysis, plan, advice);
    syncModuleCardRecommendedBadge();

    const vocalHealthActive =
      window.TrinoUsage && window.TrinoUsage.isVocalHealthNoticeActive
        ? window.TrinoUsage.isVocalHealthNoticeActive()
        : false;
    const vocalHealthAdv = vocalHealthActive ? buildVocalHealthAdvice() : null;

    if (!vocalHealthAdv && !profile.showModulosBanner) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }

    const bannerAdvice = vocalHealthAdv || advice;
    box.hidden = false;
    box.innerHTML = `
      <div class="tutor-strip-body">
        ${getTutorAvatarSvg("tutor-avatar--sm")}
        <div class="tutor-strip-copy">
          <span class="tutor-strip-tag">${vocalHealthAdv ? "TUTOR · CUIDADO VOCAL" : "TUTOR"}</span>
          <p class="tutor-strip-text">${escapeHtml(bannerAdvice.text)}</p>
        </div>
      </div>
    `;
  }

  /* -------------------- Render: Vista Tutor -------------------- */
  function renderAdviceCardHtml(item) {
    let actionsHtml = "";
    if (item.multiLessons && item.multiLessons.length) {
      actionsHtml = `<div class="tutor-inline-links">${item.multiLessons
        .map(
          (l) =>
            `<button type="button" class="tutor-chip-action" data-tutor-act="learn" data-tutor-target="${escapeHtml(l.id)}">${escapeHtml(l.label)}</button>`
        )
        .join("")}</div>`;
    } else if (item.actionType && item.actionLabel) {
      actionsHtml = `<button type="button" class="${item.primary ? "tutor-primary-btn" : "tutor-link-btn"}" data-tutor-act="${escapeHtml(item.actionType)}" data-tutor-target="${escapeHtml(item.targetId || "")}">${escapeHtml(item.actionLabel)}</button>`;
    }

    return `<div class="tutor-advice-item tutor-advice-item--${item.status || "neutral"}">
      <div class="tutor-advice-type">${escapeHtml(item.type)}</div>
      <p class="tutor-advice-text">${escapeHtml(item.text)}</p>
      ${actionsHtml}
    </div>`;
  }

  function renderTutorView() {
    const root = document.getElementById("tutor-content");
    if (!root) return;

    const analysis = analyzeUserState(profile, new Date());
    const storageNoticeHtml = `<p class="tutor-storage-note">Nota: tu perfil, plan e historial se guardan solo en la memoria local de este navegador. En algunos sistemas (como Safari en iPhone o iPad), esa memoria puede borrarse automáticamente si pasan varios días sin abrir la aplicación.</p>`;

    const vocalHealthAdv = buildVocalHealthAdvice();

    // Caso 1: Sin perfil -> solo consejo de perfil (sin enlaces a Mi perfil) y nota de memoria local
    if (!profile.completed) {
      const profileAdvice = buildProfileAdvice(profile, analysis);
      const unconfiguredCards = vocalHealthAdv ? [vocalHealthAdv, profileAdvice] : [profileAdvice];
      root.innerHTML = `
        <div class="tutor-presence-head">
          ${getTutorAvatarSvg("tutor-avatar--lg")}
          <div class="tutor-presence-copy">
            <div class="tutor-presence-title">Tu Tutor AVOCH</div>
            <div class="tutor-presence-sub">Acompañamiento personalizado de práctica</div>
          </div>
        </div>
        <section class="tutor-section">
          <div class="tutor-section-head">
            <span class="tutor-kicker">Consejo del Tutor</span>
          </div>
          <div class="tutor-advice-list">
            ${unconfiguredCards.map(renderAdviceCardHtml).join("")}
          </div>
          ${storageNoticeHtml}
        </section>
      `;
      return;
    }

    // Caso 2: Con perfil configurado
    const plan = buildSessionPlan(profile, analysis);
    const suggestedGoals = computeSuggestedGoals(profile);

    const adviceCards = [
      {
        ...buildHeroAdvice(profile, analysis, plan, 0),
        type: "Sesión de hoy",
        status: "good",
        primary: true,
      },
    ];
    if (vocalHealthAdv) adviceCards.unshift(vocalHealthAdv);
    const basicLessonsAdv = buildBasicLessonsAdvice(profile);
    if (basicLessonsAdv) adviceCards.push(basicLessonsAdv);
    const vocalRangeAdv = buildVocalRangeAdvice(profile, analysis);
    if (vocalRangeAdv) adviceCards.push(vocalRangeAdv);
    const goalsAdv = buildGoalsAdvice(profile, suggestedGoals);
    if (goalsAdv) adviceCards.push(goalsAdv);
    const planAdv = buildPlanAdvice(profile, analysis);
    if (planAdv) adviceCards.push(planAdv);
    const profileAdv = buildProfileAdvice(profile, analysis);
    if (profileAdv) adviceCards.push(profileAdv);

    const diagnosis = buildDiagnosisItems(profile, analysis);

    const activeDaysList = DAY_ITEMS.filter((d) => profile.weekPlan[d.day].prob !== "none")
      .map((d) => `${d.short} (${profile.weekPlan[d.day].mins}m)`)
      .join(" · ");

    const vocalWindowSummary =
      profile.focus === "ear"
        ? "No aplica (solo oído)"
        : profile.vocalWindowEnabled
          ? `${formatHour(profile.vocalStartHour)} a ${formatHour(profile.vocalEndHour)}`
          : "Sin restricción horaria";

    const stepsHtml = plan.steps
      .map(
        (step, idx) => `<div class="tutor-plan-step">
          <div class="tutor-plan-step-num">${idx + 1}</div>
          <div class="tutor-plan-step-info">
            <div class="tutor-plan-step-title">${escapeHtml(step.title)} <span class="tutor-plan-step-min">${step.minutes} min</span></div>
            <p class="tutor-plan-step-sub">${escapeHtml(step.subtitle)}</p>
          </div>
          <button type="button" class="tutor-link-btn" data-tutor-act="${escapeHtml(step.type)}" data-tutor-target="${escapeHtml(step.id)}">${escapeHtml(step.actionLabel)}</button>
        </div>`
      )
      .join("");

    const earGoalTxt =
      suggestedGoals.ear.period === "none"
        ? "Sin meta de oído"
        : `Oído: ${suggestedGoals.ear.target} ejercicios (${PERIOD_LABELS[suggestedGoals.ear.period]})`;
    const vocalGoalTxt =
      suggestedGoals.vocal.period === "none"
        ? "Sin meta de canto"
        : `Canto: ${suggestedGoals.vocal.target} ejercicios (${PERIOD_LABELS[suggestedGoals.vocal.period]})`;

    const diagHtml = diagnosis
      .map(
        (item) => `<div class="tutor-diag-row tutor-diag-row--${item.status}">
          <div class="tutor-diag-top">
            <span class="tutor-diag-label">${escapeHtml(item.label)}</span>
            <strong class="tutor-diag-val">${escapeHtml(item.value)}</strong>
          </div>
          <p class="tutor-diag-detail">${escapeHtml(item.detail)}</p>
        </div>`
      )
      .join("");

    root.innerHTML = `
      <div class="tutor-presence-head">
        ${getTutorAvatarSvg("tutor-avatar--lg")}
        <div class="tutor-presence-copy">
          <div class="tutor-presence-title">Tu Tutor AVOCH</div>
          <div class="tutor-presence-sub">Estilo ${escapeHtml(TONE_LABELS[profile.tone])} · Hoy ${escapeHtml(formatMinutesShort(analysis.todaySec))}</div>
        </div>
      </div>

      <section class="tutor-section">
        <div class="tutor-section-head">
          <span class="tutor-kicker">Consejos del Tutor</span>
        </div>
        <div class="tutor-advice-list">
          ${adviceCards.map(renderAdviceCardHtml).join("")}
        </div>
      </section>

      <section class="tutor-section">
        <div class="tutor-section-head">
          <span class="tutor-kicker">Plan de práctica sugerido</span>
          <span class="tutor-status-chip">Hoy: ${plan.totalMins} min</span>
        </div>
        <div class="tutor-plan-list">${stepsHtml}</div>
        <div class="tutor-schedule-summary">
          <div class="tutor-meta-line"><span>Rutina semanal:</span> <strong>${escapeHtml(activeDaysList || "Sin días definidos")}</strong></div>
          <div class="tutor-meta-line"><span>Horario canto fuerte:</span> <strong>${escapeHtml(vocalWindowSummary)}</strong></div>
          <div class="tutor-meta-line"><span>Enfoque:</span> <strong>${escapeHtml(FOCUS_LABELS[profile.focus])}</strong></div>
        </div>
      </section>

      <section class="tutor-section">
        <div class="tutor-section-head">
          <span class="tutor-kicker">Metas recomendadas</span>
        </div>
        <p class="tutor-section-note">Basadas en tu disponibilidad semanal y enfoque:</p>
        <div class="tutor-goals-preview">
          <span>${escapeHtml(earGoalTxt)}</span>
          <span>${escapeHtml(vocalGoalTxt)}</span>
        </div>
        <button type="button" class="tutor-secondary-btn" id="tutor-apply-goals-btn">Aplicar estas metas</button>
        <span class="tutor-inline-feedback" id="tutor-goals-applied-msg" hidden>Metas actualizadas en Módulos y Progreso.</span>
      </section>

      <section class="tutor-section">
        <div class="tutor-section-head">
          <span class="tutor-kicker">Diagnóstico general</span>
          <span class="tutor-status-chip">Últimos 7 días</span>
        </div>
        <div class="tutor-diag-list">${diagHtml}</div>
      </section>

      <section class="tutor-section">
        ${storageNoticeHtml}
      </section>
    `;

    const applyGoalsNow = () => {
      if (window.TrinoUsage && window.TrinoUsage.setGoalsConfig) {
        window.TrinoUsage.setGoalsConfig(suggestedGoals);
      }
      const appliedMsg = document.getElementById("tutor-goals-applied-msg");
      const applyBtn = document.getElementById("tutor-apply-goals-btn");
      if (appliedMsg) appliedMsg.hidden = false;
      if (applyBtn) applyBtn.textContent = "Metas aplicadas";
    };

    root.querySelectorAll("[data-tutor-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-tutor-act");
        if (act === "apply_goals") {
          applyGoalsNow();
          renderTutorView();
          return;
        }
        executeAction(act, btn.getAttribute("data-tutor-target"));
      });
    });

    const applyGoalsBtn = document.getElementById("tutor-apply-goals-btn");
    if (applyGoalsBtn) {
      applyGoalsBtn.addEventListener("click", applyGoalsNow);
    }
  }

  /* -------------------- Render: Mi perfil (Resumen vs Cuestionario) -------------------- */
  function buildHourOptions(minH, maxH, selected) {
    let html = "";
    for (let h = minH; h <= maxH; h++) {
      html += `<option value="${h}"${h === selected ? " selected" : ""}>${formatHour(h)}</option>`;
    }
    return html;
  }

  function renderProfileSummary(root) {
    const p = profile;
    const prioRowsHtml = PRIORITY_ITEMS.filter((it) => (p.priorities[it.key] || 0) > 0)
      .sort((a, b) => (p.priorities[b.key] || 0) - (p.priorities[a.key] || 0))
      .map(
        (it) =>
          `<div class="perfil-sum-prio-row"><span>${escapeHtml(it.label)}</span><strong class="perfil-sum-notes">${"♪".repeat(p.priorities[it.key])}</strong></div>`
      )
      .join("");

    const probMap = {
      none: "No practico",
      maybe: "Quizás practique",
      likely: "Probable que practique",
      sure: "Seguro practico",
    };
    const weekHtml = DAY_ITEMS.map((d) => {
      const entry = p.weekPlan[d.day];
      const val = entry.prob === "none" ? "No practico" : `${probMap[entry.prob]} · ${entry.mins} min`;
      return `<div class="perfil-sum-day"><span>${d.name}</span><strong>${val}</strong></div>`;
    }).join("");

    const vocalWindowTxt =
      p.focus === "ear"
        ? "No aplica (enfoque solo oído)"
        : p.vocalWindowEnabled
          ? `${formatHour(p.vocalStartHour)} a ${formatHour(p.vocalEndHour)}`
          : "Sin restricción";

    // Redacción natural en un solo párrafo para lectura musical, teclado y BPM
    const staffPhrase =
      p.staffRead === "easy"
        ? "lees partituras perfectamente"
        : p.staffRead === "hard"
          ? "lees partituras aunque todavía te cuesta"
          : "aún no lees partituras";
    const tNote = p.staffQuizTarget || "Fa";
    const quizPhrase =
      p.staffQuizCorrect === true
        ? ` (y acertaste la nota ${tNote} en la comprobación rápida)`
        : p.staffQuizCorrect === false
          ? ` (aunque en la comprobación rápida marcaste una nota distinta a ${tNote})`
          : "";
    const pianoPhrase =
      p.pianoKeys === "easy"
        ? "ubicas perfectamente las teclas del piano"
        : p.pianoKeys === "hard"
          ? "te cuesta un poco ubicar las teclas del piano"
          : "todavía no ubicas las notas en el teclado";
    const bpmPhrase =
      p.bpmKnowledge === "exact"
        ? "sabes cómo funcionan los BPM"
        : p.bpmKnowledge === "general"
          ? "tienes una noción básica de los BPM"
          : "aún no conoces cómo funcionan los BPM";

    const readingParagraph = `Indicaste que ${staffPhrase}${quizPhrase}, ${pianoPhrase} y ${bpmPhrase}.`;

    root.innerHTML = `
      <div class="perfil-summary-head">
        <div>
          <div class="tutor-kicker">Resumen de tu perfil</div>
          <div class="perfil-summary-date">Realizado el ${escapeHtml(formatDateDDMMYYYY(p.updatedAt))}</div>
        </div>
        <button type="button" class="tutor-secondary-btn" id="perfil-start-redefine-btn">Redefinir perfil</button>
      </div>

      <section class="tutor-section">
        <div class="perfil-sum-grid">
          <div class="perfil-sum-item">
            <span>Enfoque principal</span>
            <strong>${escapeHtml(FOCUS_LABELS[p.focus])}</strong>
          </div>
          <div class="perfil-sum-item">
            <span>Lectura musical, teclado y BPM</span>
            <p class="perfil-sum-para">${escapeHtml(readingParagraph)}</p>
          </div>
          <div class="perfil-sum-item">
            <span>Prioridades asignadas</span>
            <div class="perfil-sum-prio-list">${prioRowsHtml || "<strong>Sin prioridades marcadas</strong>"}</div>
          </div>
          <div class="perfil-sum-item">
            <span>Horario de canto fuerte</span>
            <strong>${escapeHtml(vocalWindowTxt)}</strong>
          </div>
          <div class="perfil-sum-item">
            <span>Estilo del Tutor</span>
            <strong>${escapeHtml(TONE_LABELS[p.tone])}</strong>
          </div>
        </div>
      </section>

      <section class="tutor-section">
        <div class="tutor-kicker">Disponibilidad semanal</div>
        <div class="perfil-sum-week">${weekHtml}</div>
      </section>
    `;

    const redefBtn = document.getElementById("perfil-start-redefine-btn");
    if (redefBtn) {
      redefBtn.addEventListener("click", () => {
        perfilEditingMode = true;
        renderProfileForm(root);
        const v = document.querySelector('.view[data-view="perfil"]');
        if (v) v.scrollTop = 0;
      });
    }
  }

  function renderProfileForm(root) {
    const p = profile;
    // Sin perfil previo: cuestionario completamente en blanco (sin respuestas premarcadas)
    const draft = p.completed ? normalizeProfile(JSON.parse(JSON.stringify(p))) : createBlankDraft();
    // Al redefinir también se renueva el caso de comprobación rápida en pentagrama (4 variantes)
    draft.staffQuizAnswer = null;
    draft.staffQuizCorrect = null;
    const singleNoteCase = SINGLE_NOTE_CASES[Math.floor(Math.random() * SINGLE_NOTE_CASES.length)];
    const fourNotesCase = FOUR_NOTES_QUIZ_CASES[Math.floor(Math.random() * FOUR_NOTES_QUIZ_CASES.length)];
    draft.staffQuizTarget = fourNotesCase.targetName;
    let currentStepIdx = 0;
    let stepErrorMsg = "";

    const focusOptions = [
      ["ear", "Solo entrenamiento auditivo"],
      ["vocal", "Solo práctica vocal"],
      ["both", "Ambos equilibrados"],
      ["vocal_ear", "Más canto con apoyo de oído"],
    ];

    const toneOptions = [
      ["soft", "Suave", "Solo orienta sin presionar"],
      ["balanced", "Equilibrado", "Motiva y recuerda con calma"],
      ["strict", "Exigente", "Empuja metas y señala rezagos"],
    ];

    const calcRemainingBudget = () => {
      const used = PRIORITY_ITEMS.reduce((acc, it) => acc + (draft.priorities[it.key] || 0), 0);
      return Math.max(0, PRIORITY_BUDGET_MAX - used);
    };

    const getStepIds = () => {
      const list = ["intro", "focus", "theory", "staffRead", "keysBpm", "priorities", "selfEval", "weekPlan"];
      if (draft.focus !== "ear") list.push("vocalWindow");
      list.push("tone");
      return list;
    };

    const validateCurrentStep = (stepId) => {
      if (stepId === "focus" && !draft.focus) return "Selecciona una opción para continuar.";
      if (stepId === "theory") {
        const missing = THEORY_TOPICS.some((t) => !draft.theoryTopics[t.key]);
        if (missing) return "Responde los 4 temas teóricos antes de avanzar.";
      }
      if (stepId === "staffRead") {
        if (!draft.staffRead) return "Indica si puedes leer la nota del pentagrama.";
      }
      if (stepId === "keysBpm") {
        if (!draft.pianoKeys || !draft.bpmKnowledge) return "Responde ambas preguntas para continuar.";
      }
      if (stepId === "priorities") {
        const used = PRIORITY_ITEMS.reduce((acc, it) => acc + (draft.priorities[it.key] || 0), 0);
        if (used === 0) return "Asigna al menos 1 nota musical (♪) a tu prioridad.";
      }
      if (stepId === "selfEval") {
        const missing = SELF_EVAL_ITEMS.some((it) => !draft.selfEval[it.key]);
        if (missing) return "Marca tu nivel actual en las 6 habilidades.";
      }
      if (stepId === "vocalWindow") {
        if (draft.vocalWindowEnabled === null) return "Indica si prefieres definir un horario o dejarlo sin restricción.";
      }
      if (stepId === "tone" && !draft.tone) return "Elige un estilo de acompañamiento para el Tutor.";
      return "";
    };

    const renderRadioList = (groupKey, options, selectedVal) =>
      `<div class="perfil-radio-list" data-choice-group="${groupKey}">
        ${options
          .map(
            ([val, txt]) => `<button type="button" class="perfil-radio-row${selectedVal === val ? " is-selected" : ""}" data-value="${val}">
              <span class="perfil-radio-dot" aria-hidden="true"></span>
              <span class="perfil-radio-txt">${txt}</span>
            </button>`
          )
          .join("")}
      </div>`;

    const renderSegBar = (attrName, attrVal, options, selectedVal) =>
      `<div class="perfil-seg-bar" ${attrName}="${attrVal}">
        ${options
          .map(
            ([val, txt]) =>
              `<button type="button" class="perfil-seg-btn${selectedVal === val ? " is-selected" : ""}" data-value="${val}">${txt}</button>`
          )
          .join("")}
      </div>`;

    const renderStepHtml = (stepId, stepNum, totalQuestionSteps) => {
      if (stepId === "intro") {
        return `
          <div class="perfil-page-card">
            <div class="tutor-kicker">Cuestionario de perfil</div>
            <h2 class="perfil-page-title">Define cómo quieres practicar</h2>
            <p class="perfil-intro-text">Este cuestionario breve recoge tus objetivos, tu base musical, tus prioridades y tu disponibilidad semanal.</p>
            <p class="perfil-intro-text">Con tus respuestas, el Tutor armará un plan a tu medida, recomendará lecciones básicas cuando sea útil y adaptará cada consejo a tu ritmo.</p>
          </div>
          <div class="perfil-pager">
            ${p.completed ? `<button type="button" class="tutor-secondary-btn" id="perfil-cancel-edit-btn">Volver al resumen</button>` : `<span></span>`}
            <button type="button" class="tutor-primary-btn" id="perfil-next-btn">Comenzar</button>
          </div>
        `;
      }

      let bodyHtml = "";
      if (stepId === "focus") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Enfoque principal</span>
          <p class="perfil-question">¿Qué quieres mejorar con tu práctica usando esta aplicación?</p>
          ${renderRadioList("focus", focusOptions, draft.focus)}
        `;
      } else if (stepId === "theory") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Base teórica</span>
          <p class="perfil-question">Indica cuánto conoces de cada tema para saber si te conviene revisar las lecciones teóricas.</p>
          <div class="perfil-theory-list">
            ${THEORY_TOPICS.map(
              (topic) => `<div class="perfil-theory-row">
                <span class="perfil-subquestion">${topic.question}</span>
                <div class="perfil-radio-list" data-theory-topic="${topic.key}">
                  ${THEORY_ANSWERS.map(
                    ([val, txt]) => `<button type="button" class="perfil-radio-row${draft.theoryTopics[topic.key] === val ? " is-selected" : ""}" data-value="${val}">
                      <span class="perfil-radio-dot" aria-hidden="true"></span>
                      <span class="perfil-radio-txt">${txt}</span>
                    </button>`
                  ).join("")}
                </div>
              </div>`
            ).join("")}
          </div>
          <div class="perfil-concepts-block">
            <span class="perfil-subquestion">Opcional: marca los conceptos que sabes qué son:</span>
            <div class="perfil-concept-chips" id="perfil-concept-chips">
              ${CONCEPT_CHECK_ITEMS.map(
                (c) =>
                  `<button type="button" class="perfil-chip-btn${draft.knownConcepts.includes(c.id) ? " is-selected" : ""}" data-concept="${c.id}">${c.label}</button>`
              ).join("")}
            </div>
          </div>
        `;
      } else if (stepId === "staffRead") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Lectura de partitura</span>
          <p class="perfil-question">¿Sabes leer partituras? Mira esta nota: ¿puedes decir cuál es?</p>
          <div class="perfil-staff-wrap">${getSingleNoteStaffSvg(singleNoteCase)}</div>
          ${renderRadioList("staffRead", Object.entries(STAFF_READ_LABELS), draft.staffRead)}

          <p class="perfil-subquestion perfil-mt">Comprobación rápida (opcional): ¿cuál de estas 4 notas es <strong>${fourNotesCase.targetName}</strong>?</p>
          <div class="perfil-staff-wrap" id="perfil-quiz-staff-wrap">${getFourNotesStaffSvg(fourNotesCase, draft.staffQuizAnswer)}</div>
          ${renderSegBar(
            "data-choice-group",
            "staffQuizAnswer",
            [
              ["A", "Nota A"],
              ["B", "Nota B"],
              ["C", "Nota C"],
              ["D", "Nota D"],
            ],
            draft.staffQuizAnswer
          )}
        `;
      } else if (stepId === "keysBpm") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Teclado y pulso (BPM)</span>
          <p class="perfil-question">¿Sabes ubicar las notas en las teclas del piano?</p>
          ${renderRadioList("pianoKeys", Object.entries(PIANO_KEYS_LABELS), draft.pianoKeys)}

          <p class="perfil-question perfil-mt">¿Sabes qué son los BPM y cómo funcionan con las figuras musicales?</p>
          ${renderRadioList("bpmKnowledge", Object.entries(BPM_LABELS), draft.bpmKnowledge)}
        `;
      } else if (stepId === "priorities") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Prioridades de práctica</span>
          <p class="perfil-question">Asigna notas de 0 a 3 a los aspectos que más te interesan. Mientras más te interese un área, más notas asígnale.</p>
          <div class="perfil-budget-bar perfil-budget-bar--compact">
            <strong id="perfil-budget-left">${calcRemainingBudget()} / ${PRIORITY_BUDGET_MAX} ♪</strong>
          </div>
          <div class="perfil-prio-list" id="perfil-prio-list">
            ${PRIORITY_ITEMS.map((item) => {
              const val = draft.priorities[item.key] || 0;
              return `<div class="perfil-prio-row" data-prio-key="${item.key}">
                <span class="perfil-prio-name">${item.label}</span>
                <div class="perfil-note-rating" role="group" aria-label="Prioridad ${item.label}">
                  ${[1, 2, 3]
                    .map(
                      (lvl) =>
                        `<button type="button" class="perfil-note-btn${val >= lvl ? " is-on" : ""}" data-prio-level="${lvl}" aria-label="${lvl} nota${lvl > 1 ? "s" : ""}">♪</button>`
                    )
                    .join("")}
                </div>
              </div>`;
            }).join("")}
          </div>
        `;
      } else if (stepId === "selfEval") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Tu nivel actual</span>
          <p class="perfil-question">Marca cómo evalúas tu nivel actual en cada habilidad:</p>
          <div class="perfil-eval-legend-grid">
            <div class="perfil-eval-legend-col"><strong>Inicial</strong><span>Recién comienzo</span></div>
            <div class="perfil-eval-legend-col"><strong>Básico</strong><span>Resuelvo lo simple</span></div>
            <div class="perfil-eval-legend-col"><strong>Intermedio</strong><span>Manejo varios casos</span></div>
            <div class="perfil-eval-legend-col"><strong>Sólido</strong><span>Fluidez y precisión</span></div>
          </div>
          <div class="perfil-theory-list">
            ${SELF_EVAL_ITEMS.map(
              (item) => `<div class="perfil-theory-row">
                <span class="perfil-subquestion"><strong>${item.label}</strong></span>
                <span class="perfil-eval-hint">${item.hint}</span>
                ${renderSegBar("data-eval-key", item.key, SELF_EVAL_LEVELS, draft.selfEval[item.key])}
              </div>`
            ).join("")}
          </div>
        `;
      } else if (stepId === "weekPlan") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Disponibilidad semanal</span>
          <p class="perfil-question">Para cada día de la semana, indica qué tan probable es que practiques y cuánto tiempo podrías dedicarle:</p>
          <div class="perfil-week-grid">
            ${DAY_ITEMS.map((d) => {
              const entry = draft.weekPlan[d.day];
              return `<div class="perfil-week-row" data-week-day="${d.day}">
                <span class="perfil-week-day-name">${d.name}</span>
                <select class="range-select perfil-week-prob" aria-label="Probabilidad ${d.name}">
                  ${DAY_PROB_OPTIONS.map(
                    ([val, txt]) => `<option value="${val}"${entry.prob === val ? " selected" : ""}>${txt}</option>`
                  ).join("")}
                </select>
                <select class="range-select perfil-week-mins" aria-label="Minutos ${d.name}"${entry.prob === "none" ? " disabled" : ""}>
                  ${[5, 10, 20, 30, 45]
                    .map((m) => `<option value="${m}"${entry.mins === m ? " selected" : ""}>${m === 45 ? "45+ min" : `${m} min`}</option>`)
                    .join("")}
                </select>
              </div>`;
            }).join("")}
          </div>
        `;
      } else if (stepId === "vocalWindow") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Horario de canto fuerte</span>
          <p class="perfil-question">¿En qué horario puedes practicar canto a volumen fuerte o muy fuerte sin incomodar?</p>
          ${renderRadioList(
            "vocalWindowEnabled",
            [
              ["true", "Definir horario permitido"],
              ["false", "Sin restricción horaria"],
            ],
            draft.vocalWindowEnabled === null ? null : String(draft.vocalWindowEnabled)
          )}
          <div class="perfil-hours-row" id="perfil-hours-row"${draft.vocalWindowEnabled === true ? "" : " hidden"}>
            <div class="perfil-hour-col">
              <label class="perfil-sublabel" for="perfil-vocal-start">Desde</label>
              <select class="range-select range-select--full" id="perfil-vocal-start">
                ${buildHourOptions(0, 23, draft.vocalStartHour)}
              </select>
            </div>
            <div class="perfil-hour-col">
              <label class="perfil-sublabel" for="perfil-vocal-end">Hasta</label>
              <select class="range-select range-select--full" id="perfil-vocal-end">
                ${buildHourOptions(1, 24, draft.vocalEndHour)}
              </select>
            </div>
          </div>
        `;
      } else if (stepId === "tone") {
        bodyHtml = `
          <span class="perfil-label">Paso ${stepNum} de ${totalQuestionSteps} · Estilo del Tutor</span>
          <p class="perfil-question">¿Cómo prefieres que te acompañe el Tutor en tus sesiones?</p>
          <div class="perfil-radio-list" data-choice-group="tone">
            ${toneOptions
              .map(
                ([val, title, desc]) =>
                  `<button type="button" class="perfil-radio-row perfil-tone-row${draft.tone === val ? " is-selected" : ""}" data-value="${val}">
                    <span class="perfil-radio-dot" aria-hidden="true"></span>
                    ${getToneIconSvg(val)}
                    <span class="perfil-tone-copy"><strong>${title}</strong><span>${desc}</span></span>
                  </button>`
              )
              .join("")}
          </div>
        `;
      }

      const pct = Math.round((stepNum / totalQuestionSteps) * 100);
      const isLast = stepNum === totalQuestionSteps;
      const errHtml = stepErrorMsg ? `<p class="perfil-step-error" role="alert">${escapeHtml(stepErrorMsg)}</p>` : "";
      return `
        <div class="perfil-progress-track" aria-hidden="true">
          <span class="perfil-progress-fill" style="width:${pct}%"></span>
        </div>
        <div class="perfil-page-card">
          ${bodyHtml}
          ${errHtml}
        </div>
        <div class="perfil-pager">
          <button type="button" class="tutor-secondary-btn" id="perfil-prev-btn">Anterior</button>
          <span class="perfil-pager-count">${stepNum} / ${totalQuestionSteps}</span>
          <button type="button" class="tutor-primary-btn" id="perfil-next-btn">${isLast ? "Guardar perfil" : "Siguiente"}</button>
        </div>
      `;
    };

    const drawStep = () => {
      const stepIds = getStepIds();
      if (currentStepIdx >= stepIds.length) currentStepIdx = stepIds.length - 1;
      const stepId = stepIds[currentStepIdx];
      const totalQuestionSteps = stepIds.length - 1;
      const stepNum = currentStepIdx;

      root.innerHTML = `<div class="perfil-wizard">${renderStepHtml(stepId, stepNum, totalQuestionSteps)}</div>`;

      const clearErr = () => {
        if (!stepErrorMsg) return;
        stepErrorMsg = "";
        const errEl = root.querySelector(".perfil-step-error");
        if (errEl) errEl.remove();
      };

      // Wire choice groups (radio lists + segmented bars)
      root.querySelectorAll("[data-choice-group]").forEach((group) => {
        const key = group.getAttribute("data-choice-group");
        group.querySelectorAll("[data-value]").forEach((btn) => {
          btn.addEventListener("click", () => {
            clearErr();
            group.querySelectorAll("[data-value]").forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            const rawVal = btn.getAttribute("data-value");
            if (key === "vocalWindowEnabled") {
              draft.vocalWindowEnabled = rawVal === "true";
              const hr = document.getElementById("perfil-hours-row");
              if (hr) hr.hidden = !draft.vocalWindowEnabled;
            } else {
              draft[key] = rawVal;
            }
            if (key === "staffQuizAnswer") {
              draft.staffQuizCorrect = rawVal === fourNotesCase.correct;
              const wrap = document.getElementById("perfil-quiz-staff-wrap");
              if (wrap) wrap.innerHTML = getFourNotesStaffSvg(fourNotesCase, draft.staffQuizAnswer);
            }
          });
        });
      });

      // Wire theory topics
      root.querySelectorAll("[data-theory-topic]").forEach((group) => {
        const tKey = group.getAttribute("data-theory-topic");
        group.querySelectorAll("[data-value]").forEach((btn) => {
          btn.addEventListener("click", () => {
            clearErr();
            group.querySelectorAll("[data-value]").forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            draft.theoryTopics[tKey] = btn.getAttribute("data-value");
          });
        });
      });

      // Wire concept chips
      root.querySelectorAll("[data-concept]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.getAttribute("data-concept");
          const idx = draft.knownConcepts.indexOf(cid);
          if (idx >= 0) {
            draft.knownConcepts.splice(idx, 1);
            btn.classList.remove("is-selected");
          } else {
            draft.knownConcepts.push(cid);
            btn.classList.add("is-selected");
          }
        });
      });

      // Wire clickable musical-note priority ratings (0..3, max 8 total)
      if (stepId === "priorities") {
        const refreshPrioUI = () => {
          const rem = calcRemainingBudget();
          const leftEl = document.getElementById("perfil-budget-left");
          if (leftEl) leftEl.textContent = `${rem} / ${PRIORITY_BUDGET_MAX} ♪`;
          root.querySelectorAll(".perfil-prio-row").forEach((row) => {
            const k = row.getAttribute("data-prio-key");
            const cur = draft.priorities[k] || 0;
            row.querySelectorAll(".perfil-note-btn").forEach((btn) => {
              const lvl = Number(btn.getAttribute("data-prio-level"));
              btn.classList.toggle("is-on", cur >= lvl);
              const needed = lvl - cur;
              btn.disabled = needed > 0 && needed > rem;
            });
          });
        };
        root.querySelectorAll(".perfil-prio-row").forEach((row) => {
          const k = row.getAttribute("data-prio-key");
          row.querySelectorAll(".perfil-note-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
              clearErr();
              const lvl = Number(btn.getAttribute("data-prio-level"));
              const cur = draft.priorities[k] || 0;
              const rem = calcRemainingBudget();
              if (lvl === cur) {
                draft.priorities[k] = cur - 1;
              } else if (lvl < cur) {
                draft.priorities[k] = lvl;
              } else if (lvl - cur <= rem) {
                draft.priorities[k] = lvl;
              }
              refreshPrioUI();
            });
          });
        });
        refreshPrioUI();
      }

      // Wire self-eval
      root.querySelectorAll("[data-eval-key]").forEach((group) => {
        const eKey = group.getAttribute("data-eval-key");
        group.querySelectorAll("[data-value]").forEach((btn) => {
          btn.addEventListener("click", () => {
            clearErr();
            group.querySelectorAll("[data-value]").forEach((b) => b.classList.remove("is-selected"));
            btn.classList.add("is-selected");
            draft.selfEval[eKey] = btn.getAttribute("data-value");
          });
        });
      });

      // Wire 7-day schedule
      root.querySelectorAll(".perfil-week-row").forEach((row) => {
        const d = Number(row.getAttribute("data-week-day"));
        const probSel = row.querySelector(".perfil-week-prob");
        const minsSel = row.querySelector(".perfil-week-mins");
        if (probSel && minsSel) {
          probSel.addEventListener("change", () => {
            draft.weekPlan[d].prob = probSel.value;
            minsSel.disabled = probSel.value === "none";
          });
          minsSel.addEventListener("change", () => {
            draft.weekPlan[d].mins = Number(minsSel.value);
          });
        }
      });

      const startEl = document.getElementById("perfil-vocal-start");
      const endEl = document.getElementById("perfil-vocal-end");
      if (startEl) {
        startEl.addEventListener("change", () => {
          draft.vocalStartHour = Number(startEl.value);
        });
      }
      if (endEl) {
        endEl.addEventListener("change", () => {
          draft.vocalEndHour = Number(endEl.value);
        });
      }

      const cancelBtn = document.getElementById("perfil-cancel-edit-btn");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          perfilEditingMode = false;
          renderProfileView();
        });
      }

      const prevBtn = document.getElementById("perfil-prev-btn");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (currentStepIdx > 0) {
            stepErrorMsg = "";
            currentStepIdx--;
            drawStep();
            root.scrollTop = 0;
          }
        });
      }

      const nextBtn = document.getElementById("perfil-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          const ids = getStepIds();
          const err = validateCurrentStep(stepId);
          if (err) {
            stepErrorMsg = err;
            drawStep();
            return;
          }
          stepErrorMsg = "";
          if (currentStepIdx < ids.length - 1) {
            currentStepIdx++;
            drawStep();
            root.scrollTop = 0;
          } else {
            if (draft.vocalEndHour <= draft.vocalStartHour) {
              draft.vocalEndHour = Math.min(24, draft.vocalStartHour + 1);
            }
            saveProfile(draft);
            perfilEditingMode = false;
            renderModulosBanner(false);
            if (window.TrinoNav) {
              window.TrinoNav.setActiveTab("tutor");
            }
          }
        });
      }
    };

    drawStep();
  }

  function renderProfileView() {
    const root = document.getElementById("perfil-content");
    if (!root) return;
    if (profile.completed && !perfilEditingMode) {
      renderProfileSummary(root);
    } else {
      renderProfileForm(root);
    }
  }

  /* -------------------- Configuración General: Acordeón Tutor -------------------- */
  function initTutorConfigUI() {
    if (typeof document === "undefined") return;
    const toneSel = document.getElementById("tutor-cfg-tone");
    const recSel = document.getElementById("tutor-cfg-rec-count");
    const showChk = document.getElementById("tutor-cfg-show-banner");
    const sumEl = document.getElementById("tutor-config-summary");
    const badgeEl = document.getElementById("config-save-badge");
    if (!toneSel || !recSel || !showChk) return;

    let badgeTimer = null;
    const flashSaved = () => {
      if (!badgeEl) return;
      badgeEl.textContent = "Guardado ✓";
      if (badgeTimer) window.clearTimeout(badgeTimer);
      badgeTimer = window.setTimeout(() => {
        badgeEl.textContent = "Guardado";
      }, 1400);
    };

    const syncUI = () => {
      toneSel.value = profile.tone || "balanced";
      recSel.value = String(profile.recommendCount ?? 2);
      showChk.checked = Boolean(profile.showModulosBanner);
      if (sumEl) {
        const recTxt =
          profile.recommendCount === 0
            ? "Sin recomendar"
            : profile.recommendCount === 1
              ? "1 módulo"
              : "2 módulos";
        const parts = [TONE_LABELS[profile.tone] || "Equilibrado", recTxt];
        if (!profile.showModulosBanner) parts.push("Sin consejos");
        sumEl.textContent = parts.join(" · ");
      }
    };
    syncTutorConfigUIFn = syncUI;

    toneSel.addEventListener("change", () => {
      updateTutorSettings({ tone: toneSel.value });
      flashSaved();
    });
    recSel.addEventListener("change", () => {
      updateTutorSettings({ recommendCount: Number(recSel.value) });
      flashSaved();
    });
    showChk.addEventListener("change", () => {
      updateTutorSettings({ showModulosBanner: showChk.checked });
      flashSaved();
    });

    syncUI();
  }

  /* -------------------- Ciclo de vida y API pública -------------------- */
  function init() {
    initTutorConfigUI();
    renderModulosBanner(false);
  }

  window.TrinoTutor = {
    init,
    onEnterTutor() {
      renderTutorView();
      const v = document.querySelector('.view[data-view="tutor"]');
      if (v) v.scrollTop = 0;
    },
    onEnterPerfil() {
      perfilEditingMode = !profile.completed || forceEditNextPerfilOpen;
      forceEditNextPerfilOpen = false;
      renderProfileView();
      const v = document.querySelector('.view[data-view="perfil"]');
      if (v) v.scrollTop = 0;
    },
    refreshModulosBanner(rotate) {
      renderModulosBanner(Boolean(rotate));
    },
    syncModuleLevelBadge(moduleId) {
      syncModuleLevelRecommendedBadge(moduleId);
    },
    getProfile: () => ({ ...profile }),
    _test: {
      analyzeUserState,
      buildSessionPlan,
      computeSuggestedGoals,
      buildHeroAdvice,
      buildProfileAdvice,
      buildPlanAdvice,
      buildVocalRangeAdvice,
      buildGoalsAdvice,
      buildBasicLessonsAdvice,
      buildVocalHealthAdvice,
      evaluateVocalWindow,
      getWeekStats,
      createBlankDraft,
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
