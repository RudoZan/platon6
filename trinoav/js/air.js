/* ==========================================================================
   TRINO AV - PRÁCTICA VOCAL (TrinoAir) Y PRÁCTICA DE ALTURA E INTENSIDAD (TrinoAirVol)
   Registro continuo: el usuario sostiene todo lo que puede y al detenerse
   se registra automáticamente cualquier toma >= mínimo configurado (5 a 45 s).
   ========================================================================== */
(() => {
  "use strict";

  /* ==================== CONSTANTES Y CATÁLOGOS ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NATURAL_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const GRADE_ORDER = ["admirable", "bueno", "aceptable", "casi", "malo"];

  const B1_SOUNDS = [
    { id: "m", symbol: "m", voiced: true, title: "Sonido «m»", desc: "Voz continua con boca cerrada y vibración nasal estable." },
    { id: "z", symbol: "z", voiced: true, title: "Sonido «z»", desc: "Fricción continua de aire como una «s», con la voz activada." },
    { id: "f", symbol: "f", voiced: false, title: "Sonido «f»", desc: "Solo flujo de aire suave y parejo entre labio inferior y dientes superiores, sin activar la voz." },
    { id: "sh", symbol: "sh", voiced: false, title: "Sonido «sh»", desc: "Solo aire continuo y enfocado con labios ligeramente proyectados, sin activar la voz." },
    { id: "s", symbol: "s", voiced: false, title: "Sonido «s»", desc: "Solo flujo de aire en chorro fino y parejo, sin activar la voz." },
    { id: "r", symbol: "r", voiced: true, title: "Sonido «r»", desc: "Vibrante múltiple continua manteniendo voz y apoyo parejos." },
  ];

  const B2_DYNAMICS = [
    { id: "free", symbol: "Libre", title: "Intensidad libre", desc: "Canta la nota objetivo a una intensidad cómoda y constante, sin un nivel calibrado fijo.", freeVol: true },
    { id: "pp", symbol: "pp", title: "Pianissimo (pp)", desc: "Muy suave, casi susurro, manteniendo el apoyo del aire." },
    { id: "p", symbol: "p", title: "Piano (p)", desc: "Suave e íntimo, como hablar en voz baja." },
    { id: "mp", symbol: "mp", title: "Mezzo piano (mp)", desc: "Moderadamente suave, tranquilo y relajado." },
    { id: "mf", symbol: "mf", title: "Mezzo forte (mf)", desc: "Intensidad normal al hablar con claridad." },
    { id: "f", symbol: "f", title: "Forte (f)", desc: "Proyectado y con energía, sin gritar ni forzar." },
  ];

  const AV_VOWELS = ["a", "e", "i", "o", "u"];

  const AV_EXERCISE_DURATION_SEC = 12;

  function makeAVExercise(id, label, steps) {
    const count = steps.length;
    const hasExplicitDurations = steps.every((step) => Number.isFinite(step.duration));
    const firstDuration = count === 1 ? AV_EXERCISE_DURATION_SEC : Math.max(2, AV_EXERCISE_DURATION_SEC / count);
    const lastDuration = count === 1 ? AV_EXERCISE_DURATION_SEC : Math.min(firstDuration, AV_EXERCISE_DURATION_SEC / count);
    const middleCount = Math.max(0, count - 2);
    const middleDuration = middleCount ? (AV_EXERCISE_DURATION_SEC - firstDuration - lastDuration) / middleCount : 0;
    const phases = steps.map((step, index) => ({
      ...step,
      duration: hasExplicitDurations
        ? step.duration
        : count === 1
          ? AV_EXERCISE_DURATION_SEC
          : index === 0
            ? firstDuration
            : index === count - 1
              ? lastDuration
              : middleDuration,
    }));
    return { id, label, phases, duration: AV_EXERCISE_DURATION_SEC };
  }

  const AV_MODULES = [
    { id: "reference", title: "1. Referencia: nota e intensidad fijas", description: "Identifica y reproduce una altura y una intensidad objetivo." },
    { id: "pitch", title: "2. Altura variable, intensidad fija", description: "Cambia de nota sin cambiar la intensidad." },
    { id: "dynamics", title: "3. Intensidad variable, altura fija", description: "Recorre un patrón de intensidades sin cambiar de nota." },
    { id: "combined", title: "4. Coordinación de altura e intensidad", description: "Coordina cambios de nota e intensidad en un mismo patrón." },
  ];

  const AV_LEVELS = [
    {
      id: "reference",
      moduleId: "reference",
      level: 1,
      symbol: "Base",
      title: "Nota e intensidad objetivo",
      desc: "Canta una nota y una intensidad estables. Elige la altura y la dinámica antes de empezar.",
      patterns: [
        ...B2_DYNAMICS.slice(1).map((dynamic) => makeAVExercise(`target-${dynamic.id}`, `Intensidad ${dynamic.symbol}`, [{ pitch: 0, dyn: dynamic.id }])),
      ],
    },
    {
      id: "pitch-1",
      moduleId: "pitch",
      level: 2,
      symbol: "2 notas",
      title: "Dos notas",
      desc: "Alterna entre dos notas manteniendo una intensidad constante.",
      patterns: [
        makeAVExercise("ab-a", "Sube y vuelve", [{ pitch: 0 }, { pitch: 1 }, { pitch: 0 }]),
        makeAVExercise("ba-b", "Baja y vuelve", [{ pitch: 1 }, { pitch: 0 }, { pitch: 1 }]),
      ],
    },
    {
      id: "pitch-2",
      moduleId: "pitch",
      level: 3,
      symbol: "3–4 notas",
      title: "Secuencias cortas",
      desc: "Canta secuencias de tres o cuatro notas con intensidad constante.",
      patterns: [
        makeAVExercise("ascending", "Secuencia ascendente", [{ pitch: 0 }, { pitch: 1 }, { pitch: 2 }, { pitch: 3 }]),
        makeAVExercise("descending", "Secuencia descendente", [{ pitch: 3 }, { pitch: 2 }, { pitch: 1 }, { pitch: 0 }]),
      ],
    },
    {
      id: "pitch-3",
      moduleId: "pitch",
      level: 4,
      symbol: "Saltos",
      title: "Saltos y direcciones combinadas",
      desc: "Combina saltos y cambios de dirección sin variar la intensidad.",
      patterns: [
        makeAVExercise("mixed-a", "Saltos combinados A", [{ pitch: 0 }, { pitch: 3 }, { pitch: 1 }, { pitch: 4 }, { pitch: 2 }]),
        makeAVExercise("mixed-b", "Saltos combinados B", [{ pitch: 4 }, { pitch: 1 }, { pitch: 3 }, { pitch: 0 }, { pitch: 2 }]),
      ],
    },
    {
      id: "dynamics-1",
      moduleId: "dynamics",
      level: 5,
      symbol: "2 intens.",
      title: "Dos intensidades",
      desc: "Practica una o más variaciones entre dos intensidades en una nota fija.",
      patterns: [
        makeAVExercise("p-one-change", "Suave, sube y sostén", [
          { pitch: 0, dyn: "p", duration: 4 },
          { pitch: 0, fromDyn: "p", toDyn: "f", duration: 6 },
          { pitch: 0, dyn: "f", duration: 2 },
        ]),
        makeAVExercise("f-one-change", "Fuerte, baja y sostén", [
          { pitch: 0, dyn: "f", duration: 4 },
          { pitch: 0, fromDyn: "f", toDyn: "p", duration: 6 },
          { pitch: 0, dyn: "p", duration: 2 },
        ]),
        makeAVExercise("p-ramp-f", "Suave, sube y sostén", [{ pitch: 0, dyn: "p" }, { pitch: 0, fromDyn: "p", toDyn: "f" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("f-ramp-p", "Fuerte, baja y sostén", [{ pitch: 0, dyn: "f" }, { pitch: 0, fromDyn: "f", toDyn: "p" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("p-f-p", "Suave, fuerte y suave", [{ pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("f-p-f", "Fuerte, suave y fuerte", [{ pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("p-f-p-f", "Tres cambios entre suave y fuerte", [{ pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("f-p-f-p", "Tres cambios entre fuerte y suave", [{ pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("mf-mp-mf", "Cambia y vuelve con transiciones rápidas", [
          { pitch: 0, dyn: "mf", duration: 4 },
          { pitch: 0, fromDyn: "mf", toDyn: "mp", duration: 0.5 },
          { pitch: 0, dyn: "mp", duration: 4 },
          { pitch: 0, fromDyn: "mp", toDyn: "mf", duration: 0.5 },
          { pitch: 0, dyn: "mf", duration: 3 },
        ]),
      ],
    },
    {
      id: "dynamics-2",
      moduleId: "dynamics",
      level: 6,
      symbol: "3 intens.",
      title: "Tres intensidades",
      desc: "Cambia entre tres intensidades con recorridos de dos a cuatro variaciones.",
      patterns: [
        makeAVExercise("p-mp-f", "Suave a fuerte", [{ pitch: 0, dyn: "p" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("f-mp-p", "Fuerte a suave", [{ pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("p-f-mp-p", "Sube y vuelve por el medio", [{ pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("f-p-mp-f", "Baja y vuelve por el medio", [{ pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("p-f-mp-f-p", "Cuatro cambios con tres intensidades", [{ pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "p" }]),
      ],
    },
    {
      id: "dynamics-3",
      moduleId: "dynamics",
      level: 7,
      symbol: "4–5 intens.",
      title: "Cuatro y cinco intensidades",
      desc: "Recorre cuatro o cinco intensidades con tres o más variaciones.",
      patterns: [
        makeAVExercise("pp-p-mp-mf", "Escalera ascendente de cuatro", [{ pitch: 0, dyn: "pp" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "mf" }]),
        makeAVExercise("mf-mp-p-pp", "Escalera descendente de cuatro", [{ pitch: 0, dyn: "mf" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "pp" }]),
        makeAVExercise("pp-p-mp-mf-f", "Escalera ascendente de cinco", [{ pitch: 0, dyn: "pp" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "mf" }, { pitch: 0, dyn: "f" }]),
        makeAVExercise("f-mf-mp-p-pp", "Escalera descendente de cinco", [{ pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mf" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "pp" }]),
        makeAVExercise("pp-mp-f-mf-p", "Sube dos niveles y baja", [{ pitch: 0, dyn: "pp" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mf" }, { pitch: 0, dyn: "p" }]),
        makeAVExercise("pp-p-f-mp-mf-p", "Recorrido de cinco cambios", [{ pitch: 0, dyn: "pp" }, { pitch: 0, dyn: "p" }, { pitch: 0, dyn: "f" }, { pitch: 0, dyn: "mp" }, { pitch: 0, dyn: "mf" }, { pitch: 0, dyn: "p" }]),
      ],
    },
    {
      id: "combined-1",
      moduleId: "combined",
      level: 8,
      symbol: "2 × 2",
      title: "Dos notas y dos intensidades",
      desc: "Coordina cambios sencillos de nota e intensidad.",
      patterns: [
        makeAVExercise("ab-p-f", "Alterna notas e intensidades", [{ pitch: 0, dyn: "p" }, { pitch: 1, dyn: "f" }, { pitch: 0, dyn: "f" }, { pitch: 1, dyn: "p" }]),
        makeAVExercise("ba-f-p", "Alterna en sentido inverso", [{ pitch: 1, dyn: "f" }, { pitch: 0, dyn: "p" }, { pitch: 1, dyn: "p" }, { pitch: 0, dyn: "f" }]),
      ],
    },
    {
      id: "combined-2",
      moduleId: "combined",
      level: 9,
      symbol: "Avanz.",
      title: "Secuencia combinada",
      desc: "Coordina varias notas con tres o más intensidades.",
      patterns: [
        makeAVExercise("a-mix-up", "Altura e intensidad ascendentes", [{ pitch: 0, dyn: "p" }, { pitch: 1, dyn: "mp" }, { pitch: 2, dyn: "mf" }, { pitch: 3, dyn: "f" }]),
        makeAVExercise("mixed-contour", "Recorrido combinado", [{ pitch: 0, dyn: "pp" }, { pitch: 3, dyn: "mf" }, { pitch: 1, dyn: "f" }, { pitch: 4, dyn: "mp" }, { pitch: 2, dyn: "p" }]),
      ],
    },
  ];

  const DIFFICULTY_LEVELS = [
    { id: 1, name: "Muy fácil", dbTol: 3.0, centsTol: 48 },
    { id: 2, name: "Fácil", dbTol: 2.0, centsTol: 36 },
    { id: 3, name: "Regular", dbTol: 1.2, centsTol: 24 },
    { id: 4, name: "Difícil", dbTol: 0.8, centsTol: 12 },
    { id: 5, name: "Muy difícil", dbTol: 0.5, centsTol: 6 },
  ];

  function getDifficultyConfig(diffId) {
    const id = Math.max(1, Math.min(5, Math.round(Number(diffId) || 3)));
    return DIFFICULTY_LEVELS.find((d) => d.id === id) || DIFFICULTY_LEVELS[2];
  }

  function updateDiffBarsEl(containerEl, diffId) {
    if (!containerEl) return;
    const id = Math.max(1, Math.min(5, Math.round(Number(diffId) || 3)));
    containerEl.className = `tn-diff-bars is-g${id}`;
    const bars = containerEl.querySelectorAll(".tn-diff-bar");
    bars.forEach((b, idx) => b.classList.toggle("is-on", idx < id));
  }

  function setLiveIndicatorUI(indEl, textEl, fillEl, state, label) {
    if (indEl) {
      indEl.classList.remove("is-idle", "is-ok", "is-warn", "is-bad");
      indEl.classList.add(`is-${state || "idle"}`);
    }
    if (textEl && typeof label === "string") {
      textEl.textContent = label;
    }
    if (fillEl) {
      fillEl.classList.remove("is-warn", "is-bad");
      if (state === "warn") fillEl.classList.add("is-warn");
      else if (state === "bad") fillEl.classList.add("is-bad");
    }
  }

  const SCROLL_WINDOW_SEC = 6.0;
  const SCROLL_MAX_POINTS = Math.round(SCROLL_WINDOW_SEC / 0.02); // 300 frames a 50 Hz
  const MAX_LOG_RECORDS = 500;
  const NOISE_CALIBRATION_SEC = 2.5;
  const SILENCE_RESET_SEC = 0.16; // > 160 ms de silencio cierra/reinicia toma sin detener
  const EXTREME_BREAK_SEC = 0.4; // > 400 ms en zona roja cierra/reinicia toma y reancla referencia
  const POST_GOAL_BREATH_SEC = 2.0; // breve pausa automática de respiración tras registrar una toma
  const HEALTH_NOTICE_SEC = 1800; // 30 minutos de práctica vocal hoy
  const MIN_RECORD_DURATIONS = [5, 10, 15, 20, 30, 45];

  /* ==================== UTILIDADES COMPARTIDAS ==================== */
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function midiToSolfeoNoOct(midi) {
    return SOLFEO[((midi % 12) + 12) % 12];
  }

  function midiToSolfeoWithOct(midi) {
    const oct = Math.floor(midi / 12) - 1;
    return `${midiToSolfeoNoOct(midi)}${oct}`;
  }

  function formatDayKeyDMY(dayKey) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayKey || ""));
    if (!m) return String(dayKey || "");
    return `${m[3]}/${m[2]}/${m[1]}`;
  }

  function getLogPeriodLine(logs) {
    let minDay = null;
    let maxDay = null;
    for (const r of logs) {
      const dk = r && typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey) ? r.dayKey : null;
      if (!dk) continue;
      if (!minDay || dk < minDay) minDay = dk;
      if (!maxDay || dk > maxDay) maxDay = dk;
    }
    return minDay && maxDay ? `<br>Durante el periodo del ${formatDayKeyDMY(minDay)} al ${formatDayKeyDMY(maxDay)}` : "";
  }

  function getBusinessDayKey(dateObj = new Date()) {
    const shifted = new Date(dateObj.getTime() - 2 * 3600 * 1000);
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, "0");
    const d = String(shifted.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getVocalRange() {
    if (window.TrinoPitchEngine && window.TrinoPitchEngine.getVocalRange) {
      return window.TrinoPitchEngine.getVocalRange();
    }
    try {
      const raw = window.localStorage.getItem("trinoav_vocal_range_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.lowMidi === "number" && typeof parsed.highMidi === "number") {
          return { lowMidi: parsed.lowMidi, highMidi: parsed.highMidi };
        }
      }
    } catch (_) {}
    return { lowMidi: 48, highMidi: 72 };
  }

  function getCentralNaturalNotes() {
    const { lowMidi, highMidi } = getVocalRange();
    const span = Math.max(12, highMidi - lowMidi);
    const collect = (lo, hi) => {
      const arr = [];
      for (let m = lo; m <= hi; m++) {
        if (NATURAL_PCS.has(((m % 12) + 12) % 12)) arr.push(m);
      }
      return arr;
    };
    let pool = collect(Math.round(lowMidi + span * 0.2), Math.round(lowMidi + span * 0.8));
    if (pool.length < 3) pool = collect(Math.round(lowMidi + span * 0.1), Math.round(lowMidi + span * 0.9));
    if (pool.length < 3) pool = collect(lowMidi, highMidi);
    return pool.length ? pool : [60, 62, 64];
  }

  function getMiddleCalibrationMidi() {
    const pool = getCentralNaturalNotes();
    return pool[Math.floor(pool.length / 2)];
  }

  function calcMedian(arr) {
    if (!arr || !arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function computeLiveRefDb(frames) {
    if (!frames || !frames.length) return -30;
    const steady = [];
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].t >= 0.3) steady.push(frames[i].db);
    }
    if (steady.length >= 5) return calcMedian(steady);
    return calcMedian(frames.map((f) => f.db));
  }

  function computeNoiseFloorDb(samples) {
    if (!samples || !samples.length) return -55;
    // Descarta los primeros ~300 ms para evitar que el clic/toque de Iniciar infle el piso de ruido
    const trimmed = samples.length > 25 ? samples.slice(15) : samples;
    const sorted = trimmed.slice().sort((a, b) => a - b);
    const p30 = sorted[Math.floor(sorted.length * 0.3)];
    return Math.max(-85, Math.min(-22, p30));
  }

  function computeDynamicMinRms(silenceThresholdDb) {
    const linear = Math.pow(10, (Number.isFinite(silenceThresholdDb) ? silenceThresholdDb : -52) / 20);
    return Math.max(0.002, Math.min(0.01, linear));
  }

  function fmtNum(n, dec = 1) {
    return Number(n).toFixed(dec).replace(".", ",");
  }

  function worstGrade(grades) {
    let worstIdx = 0;
    for (const g of grades) {
      const idx = GRADE_ORDER.indexOf(g);
      if (idx > worstIdx) worstIdx = idx;
    }
    return GRADE_ORDER[worstIdx] || "malo";
  }

  function isPassingGrade(grade) {
    const idx = GRADE_ORDER.indexOf(grade);
    return idx >= 0 && idx <= 2;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function linearSlope(xs, ys) {
    const n = xs.length;
    if (n < 2) return 0;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let i = 0; i < n; i++) {
      sx += xs[i];
      sy += ys[i];
      sxx += xs[i] * xs[i];
      sxy += xs[i] * ys[i];
    }
    const denom = n * sxx - sx * sx;
    return Math.abs(denom) > 1e-9 ? (n * sxy - sx * sy) / denom : 0;
  }

  function renderGradeIconHTML(grade) {
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    const st = styleMap && styleMap[grade] ? styleMap[grade] : { svg: "", color: "#dc2626", lightText: true };
    const lightCls = st.lightText ? " is-light-text" : "";
    return `<span class="air-grade-icon${lightCls}" style="background-color:${st.color};">${st.svg}</span>`;
  }

  function renderLogGradeIconHTML(grade) {
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    const st = styleMap && styleMap[grade] ? styleMap[grade] : { svg: "✕", color: "#dc2626" };
    return `<span class="log-grade-icon" style="color:${st.color};">${st.svg}</span>`;
  }

  /* ==================== DSP COMPARTIDO ==================== */
  const FFT_SIZE = 1024;
  const HANN_WIN = new Float32Array(FFT_SIZE);
  for (let i = 0; i < FFT_SIZE; i++) {
    HANN_WIN[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (FFT_SIZE - 1)));
  }

  function computeFFTMagnitude(samples) {
    const n = FFT_SIZE;
    const re = new Float32Array(n);
    const im = new Float32Array(n);
    const offset = Math.max(0, samples.length - n);
    for (let i = 0; i < n; i++) {
      re[i] = (samples[offset + i] || 0) * HANN_WIN[i];
    }
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        const tmp = re[i];
        re[i] = re[j];
        re[j] = tmp;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len;
      const wlenRe = Math.cos(ang);
      const wlenIm = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let wRe = 1, wIm = 0;
        const half = len >> 1;
        for (let j = 0; j < half; j++) {
          const uRe = re[i + j], uIm = im[i + j];
          const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
          const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
          re[i + j] = uRe + vRe;
          im[i + j] = uIm + vIm;
          re[i + j + half] = uRe - vRe;
          im[i + j + half] = uIm - vIm;
          const nextRe = wRe * wlenRe - wIm * wlenIm;
          wIm = wRe * wlenIm + wIm * wlenRe;
          wRe = nextRe;
        }
      }
    }
    const halfN = n >> 1;
    const mag = new Float32Array(halfN);
    for (let i = 0; i < halfN; i++) mag[i] = Math.hypot(re[i], im[i]);
    return mag;
  }

  function analyzeSpectrum(samples, sampleRate) {
    const mag = computeFFTMagnitude(samples);
    const binHz = sampleRate / FFT_SIZE;
    let totalEnergy = 0, lowEnergy = 0, midFormantEnergy = 0, shBandEnergy = 0, highEnergy = 0, sBandEnergy = 0;
    let weightedFreq = 0, magSum = 0;
    let flatLogSum = 0, flatLinSum = 0, flatCount = 0;
    for (let k = 1; k < mag.length; k++) {
      const f = k * binHz;
      const m = mag[k];
      const e = m * m;
      totalEnergy += e;
      weightedFreq += f * m;
      magSum += m;
      if (f < 1500) lowEnergy += e;
      if (f >= 1000 && f <= 3000) midFormantEnergy += e;
      if (f >= 1800 && f <= 4000) shBandEnergy += e;
      if (f >= 3500) highEnergy += e;
      if (f >= 4500) sBandEnergy += e;
      if (f >= 1000 && f <= 8000) {
        flatLogSum += Math.log(Math.max(m, 1e-9));
        flatLinSum += m;
        flatCount++;
      }
    }
    const safeE = Math.max(totalEnergy, 1e-12);
    const flatness = flatCount > 0 && flatLinSum > 1e-9
      ? Math.exp(flatLogSum / flatCount) / (flatLinSum / flatCount)
      : 0;
    return {
      centroidHz: magSum > 1e-9 ? weightedFreq / magSum : 0,
      lowRatio: lowEnergy / safeE,
      shRatio: shBandEnergy / safeE,
      highRatio: highEnergy / safeE,
      sRatio: sBandEnergy / safeE,
      flatness,
      formantRatio: midFormantEnergy / Math.max(lowEnergy, 1e-12),
    };
  }

  function computeTrillModulation(env5msHistory) {
    const N = env5msHistory.length;
    if (N < 24) return 0;
    const fsEnv = 200;
    let mean = 0;
    for (let i = 0; i < N; i++) mean += env5msHistory[i];
    mean /= N;
    if (mean < 1e-5) return 0;

    let maxNormMag = 0;
    for (let hz = 15; hz <= 40; hz += 2.5) {
      let c = 0, s = 0;
      const w = (2 * Math.PI * hz) / fsEnv;
      for (let i = 0; i < N; i++) {
        const val = env5msHistory[i] - mean;
        c += val * Math.cos(w * i);
        s += val * Math.sin(w * i);
      }
      const ratio = (2 * Math.hypot(c, s)) / (N * mean);
      if (ratio > maxNormMag) maxNormMag = ratio;
    }
    return maxNormMag;
  }

  function classifySoundFrame(isActive, pitchHz, spec, trillMod) {
    if (!isActive) return "silencio";
    const isVoiced = pitchHz !== null && Number.isFinite(pitchHz);
    if (!isVoiced) {
      if (spec.lowRatio >= 0.78) return "otro";
      // Fricativa alveolar «s»: energía concentrada en agudos (> 4,5 kHz)
      if (spec.sRatio >= 0.48 && spec.centroidHz >= 4300 && spec.sRatio > spec.shRatio * 1.15) return "s";
      // Fricativa postalveolar «sh»: concentración marcada en medios-agudos (1,8–4,0 kHz)
      if (spec.shRatio >= 0.42 && spec.centroidHz >= 1800 && spec.centroidHz < 4500 && spec.shRatio >= spec.sRatio * 0.9 && spec.flatness < 0.62) return "sh";
      // Fricativa labiodental «f»: flujo de aire difuso/plano de banda ancha sin voz
      if (spec.flatness >= 0.52 || (spec.highRatio + spec.shRatio) >= 0.25) return "f";
      return "otro";
    }
    if (trillMod >= 0.16) return "r";
    if (spec.highRatio >= 0.12 || (spec.centroidHz >= 1750 && spec.highRatio >= 0.06)) return "z";
    if (spec.lowRatio >= 0.8 && spec.formantRatio < 0.35) return "m";
    return "voz";
  }

  function computeTargetsFromCalibration(ppDb, mfDb, fDb) {
    const pDb = ppDb + (mfDb - ppDb) / 3;
    const mpDb = ppDb + (2 * (mfDb - ppDb)) / 3;
    const levels = { pp: ppDb, p: pDb, mp: mpDb, mf: mfDb, f: fDb };
    const gaps = [pDb - ppDb, mpDb - pDb, mfDb - mpDb, fDb - mfDb];
    const minGap = Math.min(...gaps);
    return {
      pp: ppDb,
      mf: mfDb,
      f: fDb,
      targets: levels,
      minGap,
      reliable: minGap >= 3,
      updatedAt: new Date().toISOString(),
    };
  }

  function gradeByDurationAndPct(durationSec, inBandPct) {
    const t = Math.min(60, Math.max(0, Number(durationSec) || 0));
    const thAdm = Math.max(80, 100 - t / 3);
    const thGood = Math.max(70, 98 - t / 2);
    const thAcc = Math.max(55, 95 - (3 * t) / 4);
    if (inBandPct >= thAdm) return "admirable";
    if (inBandPct >= thGood) return "bueno";
    if (inBandPct >= thAcc) return "aceptable";
    return "casi";
  }

  function gradeByPatternPct(inBandPct) {
    if (inBandPct >= 90) return "admirable";
    if (inBandPct >= 80) return "bueno";
    if (inBandPct >= 65) return "aceptable";
    if (inBandPct >= 45) return "casi";
    return "malo";
  }

  function computeRecordInfo(logs, matchFn, achievedDur, todayKey) {
    let prevAllBest = 0;
    let prevTodayBest = 0;
    for (const r of logs || []) {
      if (!r || !matchFn(r)) continue;
      const d = Number(r.achievedDur);
      if (!Number.isFinite(d) || d <= 0) continue;
      if (d > prevAllBest) prevAllBest = d;
      if (r.dayKey === todayKey && d > prevTodayBest) prevTodayBest = d;
    }
    let recordType = null;
    if (prevAllBest > 0 && achievedDur > prevAllBest) recordType = "all";
    else if (prevTodayBest > 0 && achievedDur > prevTodayBest) recordType = "today";
    return {
      prevAllBest,
      prevTodayBest,
      allBest: Math.max(prevAllBest, achievedDur),
      todayBest: Math.max(prevTodayBest, achievedDur),
      recordType,
    };
  }

  function renderRecordBadgeHTML(recordType) {
    if (recordType === "all") return `<span class="air-record-badge air-record-badge--all">Récord histórico</span>`;
    if (recordType === "today") return `<span class="air-record-badge">Récord del día</span>`;
    return "";
  }

  /* ==================== MOTOR COMPARTIDO DE AUDIO Y MICRÓFONO ==================== */
  let audioCtx = null;
  let activeAudioNodes = [];
  let micStream = null;
  let micSource = null;
  let micProcessor = null;
  let micZeroGain = null;
  let micSampleRate = 44100;
  let activeMicConsumer = null; // callback(Float32Array)

  function ensureAudioCtx() {
    if (window.TrinoAudio && window.TrinoAudio.getContext) {
      audioCtx = window.TrinoAudio.getContext();
      return audioCtx;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  async function ensureMicFor(consumerFn) {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    activeMicConsumer = consumerFn;
    if (micStream && micStream.active && micProcessor) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      micSampleRate = ctx.sampleRate;
      micSource = ctx.createMediaStreamSource(micStream);
      micZeroGain = null;
      micProcessor = await window.TrinoMicCapture.attach(ctx, micSource, {
        chunkSize: 1024,
        onChunk: (samples, sr) => {
          if (sr) micSampleRate = sr;
          if (activeMicConsumer) {
            activeMicConsumer(samples);
          }
        },
      });
      return true;
    } catch (_) {
      activeMicConsumer = null;
      return false;
    }
  }

  function releaseSharedMic(consumerFn) {
    if (consumerFn && activeMicConsumer !== consumerFn) return;
    activeMicConsumer = null;
    if (micProcessor) {
      try { micProcessor.disconnect(); } catch (_) {}
      micProcessor = null;
    }
    if (micSource) {
      try { micSource.disconnect(); } catch (_) {}
      micSource = null;
    }
    if (micZeroGain) {
      try { micZeroGain.disconnect(); } catch (_) {}
      micZeroGain = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  function stopScheduledAudio() {
    for (const node of activeAudioNodes) {
      try { if (node.stop) node.stop(); } catch (_) {}
      try { if (node.disconnect) node.disconnect(); } catch (_) {}
    }
    activeAudioNodes = [];
  }

  function playGoalChime() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.01;
    [880, 1174.66].forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, t0 + i * 0.09);
      g.gain.setValueAtTime(0.0001, t0 + i * 0.09);
      g.gain.linearRampToValueAtTime(0.16, t0 + i * 0.09 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.09 + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + i * 0.09);
      o.stop(t0 + i * 0.09 + 0.24);
      activeAudioNodes.push(o, g);
    });
  }

  function scheduleRefNote(ctx, midi, startTime, durationSec, timbre, volumePct) {
    const freq = midiToFreq(midi);
    const vol = Math.max(0.05, (volumePct || 75) / 100) * 0.36;
    const stopAt = startTime + durationSec;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    if (timbre === "pure") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, startTime);
      o.connect(masterGain);
      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.02);
      masterGain.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.05, stopAt - 0.06));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
      o.start(startTime);
      o.stop(stopAt + 0.02);
      activeAudioNodes.push(o);
    } else if (timbre === "organ") {
      [[1, 0.55], [2, 0.28], [3, 0.14]].forEach(([mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(masterGain);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o, g);
      });
      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.02);
      masterGain.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.05, stopAt - 0.06));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4800, freq * 8), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.3), stopAt);
      filter.connect(masterGain);
      activeAudioNodes.push(filter);
      [[timbre === "electric" ? "sine" : "triangle", 1, 0.76], ["sine", 2, 0.24], ["sine", 3, 0.08]].forEach(
        ([type, mult, amp]) => {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.setValueAtTime(freq * mult, startTime);
          const g = ctx.createGain();
          g.gain.setValueAtTime(amp, startTime);
          o.connect(g).connect(filter);
          o.start(startTime);
          o.stop(stopAt + 0.02);
          activeAudioNodes.push(o, g);
        }
      );
      masterGain.gain.linearRampToValueAtTime(vol, startTime + 0.01);
      masterGain.gain.exponentialRampToValueAtTime(
        Math.max(0.0001, vol * 0.55),
        Math.max(startTime + 0.08, stopAt - 0.08)
      );
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  /* ==================== GRÁFICAS CON SCROLL DERECHA → IZQUIERDA ==================== */
  function setupHiDPICanvas(canvas, refW, refH) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || refW;
    const pxW = Math.max(refW, Math.round(cssW * dpr));
    const pxH = Math.round((pxW * refH) / refW);
    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }
    const scale = pxW / refW;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return ctx;
  }

  function pushScrollPoint(buf, pt) {
    buf.push(pt);
    if (buf.length > SCROLL_MAX_POINTS) {
      buf.splice(0, buf.length - SCROLL_MAX_POINTS);
    }
  }

  function drawScrollingVolumeCanvas(canvas, scrollBuf, opts) {
    if (!canvas) return;
    const compact = Boolean(opts && opts.compact);
    const REF_W = 440;
    const REF_H = compact ? 120 : 148;
    const ctx = setupHiDPICanvas(canvas, REF_W, REF_H);
    if (!ctx) return;

    const tolDb = opts && Number.isFinite(opts.tolDb) ? opts.tolDb : 3;
    const hasRef = opts && Number.isFinite(opts.refDb);
    const centerDb = hasRef ? opts.refDb : -30;
    const labelText = opts && typeof opts.label === "string" ? opts.label : "";

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 38, padR = 4, padT = labelText ? 22 : 10, padB = 10;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;
    const dbSpan = opts && Number.isFinite(opts.dbSpan) ? opts.dbSpan : 5;

    const dbToY = (db) => {
      const clamped = Math.max(centerDb - dbSpan, Math.min(centerDb + dbSpan, db));
      return padT + plotH * (1 - (clamped - (centerDb - dbSpan)) / (2 * dbSpan));
    };

    const yCenter = dbToY(centerDb);
    const variableBand = Boolean(opts && opts.variableBand);
    const previewBandFn = opts && typeof opts.previewBandFn === "function" ? opts.previewBandFn : null;
    const yAxisLabels = opts && Array.isArray(opts.yAxisLabels) ? opts.yAxisLabels : null;

    if (variableBand) {
      const stepX = plotW / Math.max(1, SCROLL_MAX_POINTS - 1);
      const pts = [];
      const hasActivePts =
        scrollBuf && scrollBuf.some((p) => p && p.active && Number.isFinite(p.refDb));
      if (hasActivePts) {
        const n = scrollBuf.length;
        for (let i = 0; i < n; i++) {
          const x = padL + plotW - (n - 1 - i) * stepX;
          if (x < padL - 1) continue;
          const p = scrollBuf[i];
          const rdb = p && Number.isFinite(p.refDb) ? p.refDb : centerDb;
          pts.push({ x, rdb });
        }
      } else if (previewBandFn) {
        const samples = 80;
        for (let i = 0; i <= samples; i++) {
          const frac = i / samples;
          pts.push({ x: padL + frac * plotW, rdb: previewBandFn(frac) });
        }
      }
      if (pts.length >= 2) {
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, dbToY(pts[0].rdb + tolDb));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb + tolDb));
        for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb - tolDb));
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(16, 185, 129, 0.48)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, dbToY(pts[0].rdb + tolDb));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb + tolDb));
        ctx.moveTo(pts[0].x, dbToY(pts[0].rdb - tolDb));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb - tolDb));
        ctx.stroke();

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, dbToY(pts[0].rdb));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb));
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Banda verde objetivo horizontal
      const yBandTop = dbToY(centerDb + tolDb);
      const yBandBot = dbToY(centerDb - tolDb);

      ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
      ctx.fillRect(padL, yBandTop, plotW, yBandBot - yBandTop);

      ctx.strokeStyle = "rgba(16, 185, 129, 0.48)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, yBandTop);
      ctx.lineTo(padL + plotW, yBandTop);
      ctx.moveTo(padL, yBandBot);
      ctx.lineTo(padL + plotW, yBandBot);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.beginPath();
      ctx.moveTo(padL, yCenter);
      ctx.lineTo(padL + plotW, yCenter);
      ctx.stroke();
      ctx.restore();
    }

    if (labelText) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.font = "700 13px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(labelText, padL, 4);
    }

    // Números o etiquetas del eje Y
    ctx.font = "700 12.5px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    if (yAxisLabels && yAxisLabels.length) {
      for (const lbl of yAxisLabels) {
        const y = Math.max(padT + 6, Math.min(padT + plotH - 6, dbToY(lbl.db)));
        ctx.fillStyle = lbl.color || "#6ee7b7";
        ctx.fillText(lbl.text, padL - 5, y);
      }
    } else {
      const yBandTop = dbToY(centerDb + tolDb);
      const yBandBot = dbToY(centerDb - tolDb);
      const tolTxt = fmtNum(tolDb, 1).replace(",0", "");
      const yTopLbl = Math.max(padT + 6, Math.min(yBandTop, yCenter - 13));
      const yBotLbl = Math.min(padT + plotH - 6, Math.max(yBandBot, yCenter + 13));
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(`+${tolTxt}`, padL - 5, yTopLbl);
      ctx.fillText(`−${tolTxt}`, padL - 5, yBotLbl);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.fillText("0", padL - 5, yCenter);
    }

    // Línea vertical sutil en el borde derecho (presente = ahora)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL + plotW, padT);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Trazado derecha → izquierda (índice más reciente en el borde derecho)
    if (scrollBuf && scrollBuf.length) {
      const stepX = plotW / Math.max(1, SCROLL_MAX_POINTS - 1);
      const n = scrollBuf.length;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      let prev = null;
      let lastLive = null;

      for (let i = 0; i < n; i++) {
        const pt = scrollBuf[i];
        if (!pt || !pt.active || !Number.isFinite(pt.db)) {
          prev = null;
          continue;
        }
        const x = padL + plotW - (n - 1 - i) * stepX;
        if (x < padL - 1) {
          prev = null;
          continue;
        }
        const y = dbToY(pt.db);
        const refForColor = Number.isFinite(pt.refDb) ? pt.refDb : centerDb;
        const diff = Math.abs(pt.db - refForColor);
        const color = pt.isNoise
          ? "#ffffff"
          : diff <= tolDb
            ? "#10b981"
            : diff <= tolDb * 1.65
              ? "#f59e0b"
              : "#ef4444";

        if (prev) {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        prev = { x, y };
        if (i === n - 1) lastLive = { x, y, color };
      }

      if (lastLive) {
        ctx.fillStyle = lastLive.color;
        ctx.beginPath();
        ctx.arc(lastLive.x, lastLive.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (opts && opts.noiseBanner) {
      const boxW = Math.min(plotW - 14, 304);
      const boxH = compact ? 48 : 54;
      const boxX = padL + (plotW - boxW) / 2;
      const boxY = Math.max(padT + 2, Math.min(padT + plotH - boxH - 2, yCenter - boxH / 2));
      ctx.fillStyle = "rgba(13, 17, 18, 0.88)";
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = compact ? "800 16px system-ui, -apple-system, sans-serif" : "800 18px system-ui, -apple-system, sans-serif";
      ctx.fillText("Mantén silencio", boxX + boxW / 2, boxY + boxH * 0.35);
      ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
      ctx.font = "600 11.5px system-ui, -apple-system, sans-serif";
      ctx.fillText(opts.noiseBanner, boxX + boxW / 2, boxY + boxH * 0.74);
    }
  }

  function drawScrollingPitchCanvas(canvas, scrollBuf, opts) {
    if (!canvas) return;
    const REF_W = 440;
    const REF_H = 120;
    const ctx = setupHiDPICanvas(canvas, REF_W, REF_H);
    if (!ctx) return;

    const tolCents = opts && Number.isFinite(opts.tolCents) ? opts.tolCents : 24;
    const noteLabel = (opts && opts.noteLabel) || "Do4";
    const hideTitle = Boolean(opts && opts.hideTitle);
    const dual = opts && opts.dualNotes ? opts.dualNotes : null;

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 44, padR = 4, padT = hideTitle ? 10 : 22, padB = 10;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;

    if (dual) {
      const centerMidi = (dual.noteA + dual.noteB) / 2;
      const centsSpan = Math.max(130, Math.abs(dual.noteB - dual.noteA) * 50 + 70);
      const midiToY = (m) => {
        const c = (m - centerMidi) * 100;
        const clamped = Math.max(-centsSpan, Math.min(centsSpan, c));
        return padT + plotH * (1 - (clamped + centsSpan) / (2 * centsSpan));
      };

      const stepX = plotW / Math.max(1, SCROLL_MAX_POINTS - 1);
      const pts = [];
      const hasActivePts = scrollBuf && scrollBuf.some((p) => p && p.active && Number.isFinite(p.targetMidi));
      if (hasActivePts) {
        const n = scrollBuf.length;
        for (let i = 0; i < n; i++) {
          const x = padL + plotW - (n - 1 - i) * stepX;
          if (x < padL - 1) continue;
          const p = scrollBuf[i];
          const tm = p && Number.isFinite(p.targetMidi) ? p.targetMidi : dual.activeMidi;
          pts.push({ x, tm });
        }
      } else if (typeof dual.previewStepFn === "function") {
        const samples = 80;
        for (let i = 0; i <= samples; i++) {
          const frac = i / samples;
          pts.push({ x: padL + frac * plotW, tm: dual.previewStepFn(frac) });
        }
      }

      const tolSemi = tolCents / 100;
      if (pts.length >= 2) {
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, midiToY(pts[0].tm + tolSemi));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm + tolSemi));
        for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, midiToY(pts[i].tm - tolSemi));
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(16, 185, 129, 0.48)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, midiToY(pts[0].tm + tolSemi));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm + tolSemi));
        ctx.moveTo(pts[0].x, midiToY(pts[0].tm - tolSemi));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm - tolSemi));
        ctx.stroke();

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, midiToY(pts[0].tm));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm));
        ctx.stroke();
        ctx.restore();
      }

      ctx.font = "700 12px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      [dual.noteA, dual.noteB].forEach((m) => {
        const y = Math.max(padT + 7, Math.min(padT + plotH - 7, midiToY(m)));
        ctx.fillStyle = m === dual.activeMidi ? "#6ee7b7" : "rgba(255, 255, 255, 0.78)";
        ctx.fillText(midiToSolfeoWithOct(m), padL - 5, y);
      });

      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL + plotW, padT);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();

      if (scrollBuf && scrollBuf.length) {
        const n = scrollBuf.length;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        let prev = null;
        let lastLive = null;
        let gapFrames = 0;

        for (let i = 0; i < n; i++) {
          const pt = scrollBuf[i];
          if (!pt || !pt.active || !Number.isFinite(pt.midi)) {
            gapFrames += 1;
            if (gapFrames > 4) prev = null;
            continue;
          }
          const x = padL + plotW - (n - 1 - i) * stepX;
          if (x < padL - 1) {
            prev = null;
            gapFrames = 0;
            continue;
          }
          gapFrames = 0;
          const y = midiToY(pt.midi);
          const tm = Number.isFinite(pt.targetMidi) ? pt.targetMidi : dual.activeMidi;
          const absC = Math.abs((pt.midi - tm) * 100);
          const color = absC <= tolCents ? "#10b981" : absC <= tolCents * 1.8 ? "#f59e0b" : "#ef4444";

          if (prev && Math.abs((pt.midi - prev.midi) * 100) <= 220) {
            ctx.strokeStyle = color;
            ctx.beginPath();
            ctx.moveTo(prev.x, prev.y);
            ctx.lineTo(x, y);
            ctx.stroke();
          } else {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          prev = { x, y, midi: pt.midi };
          if (i === n - 1) lastLive = { x, y, color };
        }
        if (lastLive) {
          ctx.fillStyle = lastLive.color;
          ctx.beginPath();
          ctx.arc(lastLive.x, lastLive.y, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    const centsSpan = 100; // ±1 semitono visible

    const cToY = (c) => {
      const clamped = Math.max(-centsSpan, Math.min(centsSpan, c));
      return padT + plotH * (1 - (clamped + centsSpan) / (2 * centsSpan));
    };

    const yBandTop = cToY(tolCents);
    const yBandBot = cToY(-tolCents);
    const yCenter = cToY(0);

    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.fillRect(padL, yBandTop, plotW, yBandBot - yBandTop);

    ctx.strokeStyle = "rgba(16, 185, 129, 0.48)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, yBandTop);
    ctx.lineTo(padL + plotW, yBandTop);
    ctx.moveTo(padL, yBandBot);
    ctx.lineTo(padL + plotW, yBandBot);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.moveTo(padL, yCenter);
    ctx.lineTo(padL + plotW, yCenter);
    ctx.stroke();
    ctx.restore();

    if (!hideTitle) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.font = "700 13px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`Altura · ${noteLabel}`, padL, 4);
    }

    ctx.font = "700 12.5px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const yTopLbl = Math.max(padT + 6, Math.min(yBandTop, yCenter - 13));
    const yBotLbl = Math.min(padT + plotH - 6, Math.max(yBandBot, yCenter + 13));
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(`+${tolCents}c`, padL - 5, yTopLbl);
    ctx.fillText(`−${tolCents}c`, padL - 5, yBotLbl);
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillText(noteLabel, padL - 5, yCenter);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL + plotW, padT);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    if (scrollBuf && scrollBuf.length) {
      const stepX = plotW / Math.max(1, SCROLL_MAX_POINTS - 1);
      const n = scrollBuf.length;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      let prev = null;
      let lastLive = null;
      let gapFrames = 0;

      for (let i = 0; i < n; i++) {
        const pt = scrollBuf[i];
        if (!pt || !pt.active || !Number.isFinite(pt.cents)) {
          gapFrames += 1;
          if (gapFrames > 4) prev = null; // puentea micro-cortes <= 80 ms, corta en silencios reales
          continue;
        }
        const x = padL + plotW - (n - 1 - i) * stepX;
        if (x < padL - 1) {
          prev = null;
          gapFrames = 0;
          continue;
        }
        gapFrames = 0;
        const y = cToY(pt.cents);
        const absC = Math.abs(pt.cents);
        const color = absC <= tolCents ? "#10b981" : absC <= tolCents * 1.8 ? "#f59e0b" : "#ef4444";

        if (prev && Math.abs(pt.cents - prev.cents) <= 120) {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        prev = { x, y, cents: pt.cents };
        if (i === n - 1) lastLive = { x, y, color };
      }

      if (lastLive) {
        ctx.fillStyle = lastLive.color;
        ctx.beginPath();
        ctx.arc(lastLive.x, lastLive.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ==================== GRÁFICAS FIJAS IZQUIERDA → DERECHA (Niveles 2, 3 y 4) ==================== */
  function drawFixedVolumeCanvas(canvas, holdFrames, opts) {
    if (!canvas) return;
    const REF_W = 440;
    const REF_H = 120;
    const ctx = setupHiDPICanvas(canvas, REF_W, REF_H);
    if (!ctx) return;

    const tolDb = opts && Number.isFinite(opts.tolDb) ? opts.tolDb : 1.2;
    const centerDb = opts && Number.isFinite(opts.refDb) ? opts.refDb : -26;
    const dbSpan = opts && Number.isFinite(opts.dbSpan) ? opts.dbSpan : 5;
    const totalSec = Math.max(1, (opts && Number(opts.totalSec)) || 5);
    const targetFn = opts && typeof opts.targetDbAt === "function" ? opts.targetDbAt : () => centerDb;
    const yAxisLabels = opts && Array.isArray(opts.yAxisLabels) ? opts.yAxisLabels : null;

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 38, padR = 6, padT = 10, padB = 10;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;

    const dbToY = (db) => {
      const clamped = Math.max(centerDb - dbSpan, Math.min(centerDb + dbSpan, db));
      return padT + plotH * (1 - (clamped - (centerDb - dbSpan)) / (2 * dbSpan));
    };
    const tToX = (t) => padL + Math.max(0, Math.min(1, t / totalSec)) * plotW;

    // Franja verde fija a lo largo de todo el recorrido (0 -> totalSec)
    const steps = 100;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * totalSec;
      pts.push({ x: tToX(t), rdb: targetFn(t) });
    }

    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, dbToY(pts[0].rdb + tolDb));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb + tolDb));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb - tolDb));
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(16, 185, 129, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, dbToY(pts[0].rdb + tolDb));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb + tolDb));
    ctx.moveTo(pts[0].x, dbToY(pts[0].rdb - tolDb));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb - tolDb));
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, dbToY(pts[0].rdb));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, dbToY(pts[i].rdb));
    ctx.stroke();
    ctx.restore();

    // Eje Y
    const yCenter = dbToY(centerDb);
    ctx.font = "700 12.5px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    if (yAxisLabels && yAxisLabels.length) {
      for (const lbl of yAxisLabels) {
        const y = Math.max(padT + 6, Math.min(padT + plotH - 6, dbToY(lbl.db)));
        ctx.fillStyle = lbl.color || "#6ee7b7";
        ctx.fillText(lbl.text, padL - 5, y);
      }
    } else {
      const yBandTop = dbToY(centerDb + tolDb);
      const yBandBot = dbToY(centerDb - tolDb);
      const tolTxt = fmtNum(tolDb, 1).replace(",0", "");
      const yTopLbl = Math.max(padT + 6, Math.min(yBandTop, yCenter - 13));
      const yBotLbl = Math.min(padT + plotH - 6, Math.max(yBandBot, yCenter + 13));
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(`+${tolTxt}`, padL - 5, yTopLbl);
      ctx.fillText(`−${tolTxt}`, padL - 5, yBotLbl);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.fillText("0", padL - 5, yCenter);
    }

    // Línea de meta al borde derecho
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL + plotW, padT);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Trazo en vivo de izquierda a derecha
    if (holdFrames && holdFrames.length) {
      const curT = holdFrames[holdFrames.length - 1].t;
      const curX = tToX(curT);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curX, padT);
      ctx.lineTo(curX, padT + plotH);
      ctx.stroke();

      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      let prev = null;
      let lastLive = null;
      for (let i = 0; i < holdFrames.length; i++) {
        const f = holdFrames[i];
        if (!f || !f.active || !Number.isFinite(f.db)) {
          prev = null;
          continue;
        }
        const x = tToX(f.t);
        const y = dbToY(f.db);
        const refAtT = Number.isFinite(f.targetDb) ? f.targetDb : targetFn(f.t);
        const diff = Math.abs(f.db - refAtT);
        const color = f.inVolTransition
          ? "#10b981"
          : diff <= tolDb
            ? "#10b981"
            : diff <= tolDb * 1.65
              ? "#f59e0b"
              : "#ef4444";
        if (prev) {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        prev = { x, y };
        lastLive = { x, y, color };
      }
      if (lastLive) {
        ctx.fillStyle = lastLive.color;
        ctx.beginPath();
        ctx.arc(lastLive.x, lastLive.y, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawFixedPitchCanvas(canvas, holdFrames, opts) {
    if (!canvas) return;
    const REF_W = 440;
    const REF_H = 120;
    const ctx = setupHiDPICanvas(canvas, REF_W, REF_H);
    if (!ctx) return;

    const tolCents = opts && Number.isFinite(opts.tolCents) ? opts.tolCents : 24;
    const totalSec = Math.max(1, (opts && Number(opts.totalSec)) || 5);
    const dual = opts && opts.dualNotes ? opts.dualNotes : null;
    const singleMidi = opts && Number.isFinite(opts.targetMidi) ? opts.targetMidi : 60;
    const noteLabel = (opts && opts.noteLabel) || midiToSolfeoWithOct(singleMidi);
    const targetMidiFn = opts && typeof opts.targetMidiAt === "function" ? opts.targetMidiAt : () => singleMidi;

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 44, padR = 6, padT = 10, padB = 10;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;
    const tToX = (t) => padL + Math.max(0, Math.min(1, t / totalSec)) * plotW;

    const centerMidi = dual ? (dual.noteA + dual.noteB) / 2 : singleMidi;
    const centsSpan = dual ? Math.max(130, Math.abs(dual.noteB - dual.noteA) * 50 + 70) : 100;
    const midiToY = (m) => {
      const c = (m - centerMidi) * 100;
      const clamped = Math.max(-centsSpan, Math.min(centsSpan, c));
      return padT + plotH * (1 - (clamped + centsSpan) / (2 * centsSpan));
    };

    const tolSemi = tolCents / 100;
    const steps = 100;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * totalSec;
      pts.push({ x: tToX(t), tm: targetMidiFn(t) });
    }

    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, midiToY(pts[0].tm + tolSemi));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm + tolSemi));
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x, midiToY(pts[i].tm - tolSemi));
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(16, 185, 129, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, midiToY(pts[0].tm + tolSemi));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm + tolSemi));
    ctx.moveTo(pts[0].x, midiToY(pts[0].tm - tolSemi));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm - tolSemi));
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, midiToY(pts[0].tm));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, midiToY(pts[i].tm));
    ctx.stroke();
    ctx.restore();

    // Eje Y
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    if (dual) {
      ctx.font = "700 12px system-ui, -apple-system, sans-serif";
      [dual.noteA, dual.noteB].forEach((m) => {
        const y = Math.max(padT + 7, Math.min(padT + plotH - 7, midiToY(m)));
        ctx.fillStyle = m === dual.activeMidi ? "#6ee7b7" : "rgba(255, 255, 255, 0.8)";
        ctx.fillText(midiToSolfeoWithOct(m), padL - 5, y);
      });
    } else {
      ctx.font = "700 12.5px system-ui, -apple-system, sans-serif";
      const yCenter = midiToY(singleMidi);
      const yTop = Math.max(padT + 6, Math.min(midiToY(singleMidi + tolSemi), yCenter - 13));
      const yBot = Math.min(padT + plotH - 6, Math.max(midiToY(singleMidi - tolSemi), yCenter + 13));
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText(`+${tolCents}c`, padL - 5, yTop);
      ctx.fillText(`−${tolCents}c`, padL - 5, yBot);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.fillText(noteLabel, padL - 5, yCenter);
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL + plotW, padT);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Trazo en vivo de izquierda a derecha
    if (holdFrames && holdFrames.length) {
      const curT = holdFrames[holdFrames.length - 1].t;
      const curX = tToX(curT);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curX, padT);
      ctx.lineTo(curX, padT + plotH);
      ctx.stroke();

      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      let prev = null;
      let lastLive = null;
      let gapFrames = 0;

      for (let i = 0; i < holdFrames.length; i++) {
        const f = holdFrames[i];
        if (!f || !f.active || !Number.isFinite(f.midi)) {
          gapFrames += 1;
          if (gapFrames > 4) prev = null;
          continue;
        }
        gapFrames = 0;
        const x = tToX(f.t);
        const y = midiToY(f.midi);
        const tm = Number.isFinite(f.targetMidi) ? f.targetMidi : targetMidiFn(f.t);
        const absC = Math.abs((f.midi - tm) * 100);
        const color = f.inPitchTransition
          ? "#10b981"
          : absC <= tolCents
            ? "#10b981"
            : absC <= tolCents * 1.8
              ? "#f59e0b"
              : "#ef4444";
        const maxJump = dual ? 220 : 120;
        if (prev && Math.abs((f.midi - prev.midi) * 100) <= maxJump) {
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        prev = { x, y, midi: f.midi };
        lastLive = { x, y, color };
      }
      if (lastLive) {
        ctx.fillStyle = lastLive.color;
        ctx.beginPath();
        ctx.arc(lastLive.x, lastLive.y, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ==========================================================================
     MÓDULO 1: PRÁCTICA VOCAL (TrinoAir — Sonidos sostenidos m, z, f, sh, s, r)
     ========================================================================== */
  function createPracticeVocalModule() {
    const KEYS = {
      settings: "trino_air_settings_v1",
      progress: "trino_air_b1_progress_v1",
      logs: "trino_air_logs_v1",
    };

    const B1_DURATIONS = MIN_RECORD_DURATIONS;
    const normalizeDur = (v) => (B1_DURATIONS.includes(Number(v)) ? Number(v) : 15);

    const settings = {
      duration: 15,
      difficulty: 3,
      showInstructions: true,
      ...loadJSON(KEYS.settings, {}),
    };
    settings.duration = normalizeDur(settings.duration);
    settings.difficulty = Math.max(1, Math.min(5, Math.round(Number(settings.difficulty) || 3)));
    settings.showInstructions = settings.showInstructions !== false;
    const getDiff = () => getDifficultyConfig(settings.difficulty);

    const progress = loadJSON(KEYS.progress, {
      dayKey: getBusinessDayKey(),
      progIndex: 0,
      streak: 0,
      completed: {}, // { "m_5": count, ... }
    });
    if (!progress.completed) progress.completed = {};
    if (!Number.isFinite(progress.progIndex)) progress.progIndex = 0;
    if (!Number.isFinite(progress.streak)) progress.streak = 0;

    let dayLogs = loadJSON(KEYS.logs, []);
    if (!Array.isArray(dayLogs)) dayLogs = [];

    function getLevelBestStats(soundId) {
      const today = getBusinessDayKey();
      let allBest = 0;
      let todayBest = 0;
      for (const r of dayLogs) {
        if (!r || r.soundId !== soundId) continue;
        const d = Number(r.achievedDur);
        if (!Number.isFinite(d) || d <= 0) continue;
        if (d > allBest) allBest = d;
        if (r.dayKey === today && d > todayBest) todayBest = d;
      }
      return { allBest, todayBest };
    }

    function syncDay() {
      const today = getBusinessDayKey();
      if (progress.dayKey !== today) {
        progress.dayKey = today;
        progress.streak = 0;
        saveJSON(KEYS.progress, progress);
      }
    }

    function saveAll() {
      if (dayLogs.length > MAX_LOG_RECORDS) {
        const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
        if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
          window.TrinoUsageTracker.recordExerciseOverflow("air", overflow);
        }
        dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
      }
      saveJSON(KEYS.settings, settings);
      saveJSON(KEYS.progress, progress);
      saveJSON(KEYS.logs, dayLogs);
    }

    let dom = null;
    let activeScreen = "levels";
    let currentSound = B1_SOUNDS[0];
    let isProgressive = false;
    let healthDismissed = false;
    let introStartTimer = null;
    let noiseTimer = null;
    let animRafId = null;

    const live = {
      listening: false,
      phase: "idle", // idle | noise | listening | breath
      breathRemainingSec: 0,
      noiseSamplesDb: [],
      noiseFloorDb: -55,
      silenceThresholdDb: -49,
      sampleAccum: [],
      ring2048: new Float32Array(2048),
      ringWriteIdx: 0,
      sub5msAccum: [],
      env5msHistory: [],
      rawDbWindow: [],
      holdSec: 0,
      silenceRunSec: 0,
      outOfTargetSec: 0,
      goalReached: false,
      goalFrameCount: 0,
      cleanFramesCount: 0,
      holdFrames: [],
      scrollBuffer: [],
      refDb: null,
      lastRefDb: -30,
      indicatorState: "idle",
      indicatorText: "Pulsa Iniciar",
    };

    function evaluateHold(soundObj, frames, targetDur, bandMargin) {
      const activeFrames = frames.filter((f) => f.active);
      const achievedDur = activeFrames.length ? activeFrames[activeFrames.length - 1].t : 0;
      const steadyEnd = achievedDur * 0.9;
      let steady = activeFrames.filter((f) => f.t >= 0.5 && f.t <= steadyEnd);
      if (steady.length < 5) steady = activeFrames;

      const steadyXs = steady.map((f) => f.t);
      const steadyDbs = steady.map((f) => f.db);
      const driftDbPerSec = linearSlope(steadyXs, steadyDbs);
      const refDb = calcMedian(steadyDbs);

      const matchingCount = activeFrames.filter((f) => f.sound === soundObj.id).length;
      const soundMatchPct = activeFrames.length ? matchingCount / activeFrames.length : 0;

      const absDevs = steadyDbs.map((d) => Math.abs(d - refDb));
      const stabilityDb = absDevs.length ? absDevs.reduce((a, b) => a + b, 0) / absDevs.length : 0;
      const inBandPct = absDevs.length
        ? Math.round((absDevs.filter((d) => d <= bandMargin).length / absDevs.length) * 100)
        : 0;
      let finalGrade = gradeByDurationAndPct(achievedDur, inBandPct);
      if (soundMatchPct < 0.7) {
        finalGrade = "casi";
      }

      return {
        sound: soundObj,
        refDb,
        targetDur,
        achievedDur,
        soundMatchPct,
        inBandPct,
        stabilityDb,
        driftDbPerSec,
        finalGrade,
        passed: isPassingGrade(finalGrade),
      };
    }

    function resetHold(statusMsg, indState = "idle", indLabel = "Silencio · Emite el sonido") {
      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.outOfTargetSec = 0;
      live.extremeBreakSec = 0;
      live.preBreakFrameCount = 0;
      live.goalReached = false;
      live.holdFrames = [];
      live.refDb = null;
      live.indicatorState = indState;
      live.indicatorText = indLabel;
      if (dom) {
        if (typeof statusMsg === "string") dom.phaseStatus.textContent = statusMsg;
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, indState, indLabel);
      }
    }

    function getOrderedRing() {
      const out = new Float32Array(2048);
      const tailLen = 2048 - live.ringWriteIdx;
      out.set(live.ring2048.subarray(live.ringWriteIdx), 0);
      out.set(live.ring2048.subarray(0, live.ringWriteIdx), tailLen);
      return out;
    }

    function onAudioBlock(buf) {
      if (!live.listening) return;

      const step5 = Math.max(1, Math.round(micSampleRate * 0.005));
      const step20 = Math.max(1, Math.round(micSampleRate * 0.02));
      for (let i = 0; i < buf.length; i++) {
        const sample = buf[i];
        live.ring2048[live.ringWriteIdx] = sample;
        live.ringWriteIdx = (live.ringWriteIdx + 1) & 2047;

        live.sub5msAccum.push(sample);
        if (live.sub5msAccum.length >= step5) {
          let sumSq = 0;
          for (let k = 0; k < step5; k++) sumSq += live.sub5msAccum[k] * live.sub5msAccum[k];
          live.env5msHistory.push(Math.sqrt(sumSq / step5));
          if (live.env5msHistory.length > 50) live.env5msHistory.shift();
          live.sub5msAccum.length = 0;
        }

        live.sampleAccum.push(sample);
        if (live.sampleAccum.length >= step20) {
          processFrame(live.sampleAccum.splice(0, step20));
        }
      }
    }

    function processFrame(frameBuf) {
      let sumSq = 0;
      for (let i = 0; i < frameBuf.length; i++) sumSq += frameBuf[i] * frameBuf[i];
      const rawDb = 20 * Math.log10(Math.max(Math.sqrt(sumSq / frameBuf.length), 1e-7));

      live.rawDbWindow.push(rawDb);
      if (live.rawDbWindow.length > 5) live.rawDbWindow.shift();
      const smoothDb = calcMedian(live.rawDbWindow);

      if (live.phase === "noise") {
        live.noiseSamplesDb.push(rawDb);
        pushScrollPoint(live.scrollBuffer, { active: true, db: smoothDb, isNoise: true, refDb: null });
        return;
      }
      if (live.phase === "breath") {
        live.breathRemainingSec -= 0.02;
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, refDb: null });
        if (live.breathRemainingSec <= 0) {
          live.phase = "listening";
          resetHold("", "idle", `Escuchando · sostén «${currentSound.symbol}»`);
        }
        return;
      }
      if (live.phase !== "listening") return;

      const diff = getDiff();
      const isActive = smoothDb > live.silenceThresholdDb;

      // En silencio el scroll sigue avanzando hacia la izquierda
      if (!isActive) {
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, refDb: live.refDb });
        if (live.holdSec === 0) {
          live.indicatorState = "idle";
          live.indicatorText = `Silencio · sostén «${currentSound.symbol}»`;
          return;
        }
        live.silenceRunSec += 0.02;
        if (live.silenceRunSec > SILENCE_RESET_SEC) {
          if (live.goalReached && live.holdSec >= settings.duration) {
            completeHoldGoal(false);
          } else {
            resetHold("", "idle", `Silencio · sostén «${currentSound.symbol}»`);
          }
        } else {
          live.indicatorState = live.goalReached ? "ok" : "warn";
          live.indicatorText = live.goalReached ? "Registrando toma…" : "Corte breve…";
        }
        return;
      }

      live.silenceRunSec = 0;

      const ring = getOrderedRing();
      const engine = window.TrinoPitchEngine;
      let pitchHz = null;
      let midi = null;
      if (engine && engine.detectPitchYIN) {
        pitchHz = engine.detectPitchYIN(ring, micSampleRate, computeDynamicMinRms(live.silenceThresholdDb));
        if (pitchHz) midi = 69 + 12 * Math.log2(pitchHz / 440);
      }

      const spec = analyzeSpectrum(ring, micSampleRate);
      const trillMod = currentSound.id === "r" ? computeTrillModulation(live.env5msHistory) : 0;
      const soundCls = classifySoundFrame(true, pitchHz, spec, trillMod);
      if ((pitchHz !== null || (currentSound.voiced && soundCls === currentSound.id)) && window.TrinoUsage && window.TrinoUsage.recordSingingSeconds) {
        window.TrinoUsage.recordSingingSeconds(0.02);
      }

      live.holdSec += 0.02;
      live.holdFrames.push({
        t: Number(live.holdSec.toFixed(2)),
        db: smoothDb,
        pitchHz,
        midi,
        sound: soundCls,
        active: true,
      });

      // Reacomodo con mediana acumulada de la toma estable (actualiza cada frame los primeros 2 s, luego a 10 Hz)
      if (live.refDb === null || live.holdFrames.length <= 100 || live.holdFrames.length % 5 === 0) {
        live.refDb = computeLiveRefDb(live.holdFrames);
      }
      live.lastRefDb = live.refDb;

      pushScrollPoint(live.scrollBuffer, { active: true, db: smoothDb, refDb: live.refDb });

      const dbDiff = Math.abs(smoothDb - live.refDb);
      const outBand = dbDiff > diff.dbTol;
      const extremeVol = dbDiff > diff.dbTol * 1.65;
      const wrongSound = soundCls !== currentSound.id;

      if (!live.goalReached && live.holdSec >= settings.duration) {
        live.goalReached = true;
        playGoalChime();
      }

      if (live.holdSec > 0.35) {
        if (extremeVol) {
          live.extremeBreakSec = (live.extremeBreakSec || 0) + 0.02;
          if (live.extremeBreakSec > EXTREME_BREAK_SEC) {
            if (live.goalReached && live.holdSec >= settings.duration) {
              completeHoldGoal(false, true);
            } else {
              resetHold("", "warn", "Quiebre de intensidad · reacomodando…");
            }
            return;
          }
        } else {
          live.extremeBreakSec = 0;
          live.preBreakFrameCount = live.holdFrames.length;
        }

        if (outBand || wrongSound) {
          const severe = extremeVol || wrongSound;
          live.indicatorState = severe ? "bad" : "warn";
          live.indicatorText = wrongSound
            ? `Sonido distinto (${soundCls})`
            : `Ajusta intensidad (±${fmtNum(dbDiff, 1)} dB)`;
        } else {
          live.indicatorState = "ok";
          live.indicatorText = live.goalReached
            ? `Registrando «${currentSound.symbol}» · sigue todo lo que puedas`
            : `Bien · sostén «${currentSound.symbol}»`;
        }
      } else {
        live.extremeBreakSec = 0;
        live.preBreakFrameCount = live.holdFrames.length;
        live.indicatorState = "warn";
        live.indicatorText = `Estabilizando «${currentSound.symbol}»…`;
      }
    }

    function completeHoldGoal(fromStop = false, fromBreak = false) {
      const preCount = fromBreak && live.preBreakFrameCount > 0 ? live.preBreakFrameCount : live.holdFrames.length;
      const preSlice = live.holdFrames.slice(0, preCount);
      const preDur = preSlice.length ? preSlice[preSlice.length - 1].t : 0;
      const captured = fromBreak && preDur >= settings.duration ? preSlice : live.holdFrames.slice();
      const minDur = settings.duration;
      const diff = getDiff();
      const result = evaluateHold(currentSound, captured, minDur, diff.dbTol);
      live.lastRefDb = result.refDb;

      syncDay();
      const todayKey = getBusinessDayKey();
      const recordInfo = computeRecordInfo(
        dayLogs,
        (r) => r.soundId === result.sound.id,
        result.achievedDur,
        todayKey
      );

      let advMsg = "";
      const compKey = `${currentSound.id}_${minDur}`;
      if (result.passed) {
        progress.completed[compKey] = (progress.completed[compKey] || 0) + 1;
        if (isProgressive) {
          progress.streak += 1;
          if (progress.streak >= 2) {
            progress.streak = 0;
            progress.progIndex = (progress.progIndex + 1) % B1_SOUNDS.length;
            currentSound = B1_SOUNDS[progress.progIndex];
            advMsg = `Pasas a «${currentSound.symbol}»`;
          }
        }
      } else if (isProgressive) {
        progress.streak = 0;
      }

      dayLogs.push({
        dayKey: todayKey,
        soundId: result.sound.id,
        label: result.sound.symbol,
        targetDur: minDur,
        achievedDur: Number(result.achievedDur.toFixed(2)),
        difficulty: diff.name,
        inBandPct: result.inBandPct,
        stabilityDb: Number(result.stabilityDb.toFixed(2)),
        driftDbPerSec: Number(result.driftDbPerSec.toFixed(2)),
        grade: result.finalGrade,
        correct: result.passed,
      });
      saveAll();

      renderFeedback(result, diff, recordInfo);
      renderLogsTable();
      updatePromptUI();
      updateHeaderTitle();
      updateSummary();
      checkHealthNotice();

      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.extremeBreakSec = 0;
      live.preBreakFrameCount = 0;
      live.goalReached = false;
      live.holdFrames = [];
      live.refDb = null;

      if (!fromStop) {
        live.phase = "breath";
        live.breathRemainingSec = POST_GOAL_BREATH_SEC;
        live.indicatorState = "ok";
        live.indicatorText = `Toma registrada (${fmtNum(result.achievedDur, 1)} s) · Respira…`;
        if (dom) {
          dom.phaseStatus.textContent = advMsg;
          setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "ok", live.indicatorText);
        }
      }
    }

    function renderFeedback(result, diff, recordInfo) {
      if (!dom) return;
      dom.feedbackCard.hidden = false;
      const recBadge = renderRecordBadgeHTML(recordInfo && recordInfo.recordType);
      dom.fbRow1.innerHTML = `
        <span class="air-fb-title">Sonido «${result.sound.symbol}» · ${fmtNum(result.achievedDur, 1)} s · ${diff.name}</span>
        <span class="air-fb-grade-pill">${recBadge}${renderGradeIconHTML(result.finalGrade)}</span>
      `;
      const todayBestTxt = recordInfo ? `Mejor de hoy: ${fmtNum(recordInfo.todayBest, 1)} s` : "";
      dom.fbRow2.textContent = `En banda: ${result.inBandPct}%${todayBestTxt ? ` · ${todayBestTxt}` : ""}`;
      if (dom.fbRow3) {
        dom.fbRow3.textContent = "";
        dom.fbRow3.hidden = true;
      }
    }

    function stopListening() {
      if (live.listening && live.goalReached && live.holdSec >= settings.duration) {
        completeHoldGoal(true);
      }
      if (introStartTimer) { window.clearTimeout(introStartTimer); introStartTimer = null; }
      if (noiseTimer) { window.clearTimeout(noiseTimer); noiseTimer = null; }
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = null; }
      live.listening = false;
      live.phase = "idle";
      live.goalReached = false;
      releaseSharedMic(onAudioBlock);
      if (dom) {
        dom.curveCanvas.classList.remove("is-recording");
        dom.mainBtn.textContent = "Iniciar";
        dom.phaseStatus.textContent = "";
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "En pausa · Pulsa Iniciar");
      }
    }

    async function startListening() {
      if (live.listening) {
        stopListening();
        return;
      }
      if (!dom) return;

      const micOk = await ensureMicFor(onAudioBlock);
      if (!micOk) {
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "bad", "Permite el acceso al micrófono");
        return;
      }

      live.listening = true;
      live.phase = "noise";
      live.noiseEndMs = Date.now() + Math.round(NOISE_CALIBRATION_SEC * 1000);
      live.noiseSamplesDb = [];
      live.sampleAccum = [];
      live.sub5msAccum = [];
      live.env5msHistory = [];
      live.rawDbWindow = [];
      live.scrollBuffer = [];
      resetHold("", "warn", `Midiendo ruido de fondo (${fmtNum(NOISE_CALIBRATION_SEC, 1)} s)…`);
      dom.mainBtn.textContent = "Detener";
      dom.curveCanvas.classList.add("is-recording");

      noiseTimer = window.setTimeout(() => {
        noiseTimer = null;
        if (!live.listening) return;
        live.noiseFloorDb = computeNoiseFloorDb(live.noiseSamplesDb);
        live.silenceThresholdDb = live.noiseFloorDb + 4.5;
        live.phase = "listening";
        live.indicatorState = "idle";
        live.indicatorText = `Escuchando · sostén «${currentSound.symbol}»`;
      }, Math.round(NOISE_CALIBRATION_SEC * 1000));

      function loop() {
        if (!live.listening) return;
        const diff = getDiff();
        const isNoise = live.phase === "noise";
        let noiseBanner = null;
        let refToDraw;
        if (isNoise) {
          const remSec = Math.max(0, (live.noiseEndMs - Date.now()) / 1000);
          noiseBanner = `Midiendo ruido de fondo · ${fmtNum(remSec, 1)} s`;
          live.indicatorText = `Midiendo ruido de fondo (${fmtNum(remSec, 1)} s)…`;
          refToDraw = live.noiseSamplesDb.length ? calcMedian(live.noiseSamplesDb) : -55;
        } else {
          refToDraw = live.refDb !== null ? live.refDb : live.lastRefDb;
        }
        drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
          refDb: refToDraw,
          tolDb: diff.dbTol,
          isFreeMode: true,
          label: "",
          noiseBanner,
        });
        const minDur = settings.duration;
        const held = live.holdSec;
        dom.timerReadout.textContent = live.goalReached
          ? `${fmtNum(held, 1)} s`
          : `${fmtNum(held, 1)} / ${fmtNum(minDur, 1)} s`;
        dom.progressFill.style.width = `${Math.min(100, (held / minDur) * 100).toFixed(1)}%`;
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, live.indicatorState, live.indicatorText);
        animRafId = requestAnimationFrame(loop);
      }
      animRafId = requestAnimationFrame(loop);
    }

    function updateSummary() {
      const el = document.getElementById("mod-air-summary");
      if (!el) return;
      el.textContent = `Control y estabilidad del aire (${B1_SOUNDS.length} niveles)`;
    }

    function updateHeaderTitle() {
      if (!dom || activeScreen !== "play") return;
      dom.headerTitle.textContent = isProgressive
        ? `Sonidos PR. «${currentSound.symbol}»`
        : `Sonido «${currentSound.symbol}»`;
    }

    function updateDifficultyUI() {
      if (!dom) return;
      const diff = getDiff();
      updateDiffBarsEl(dom.diffBars, diff.id);
      updateDiffBarsEl(dom.playDiffBars, diff.id);
      if (dom.diffLabel) dom.diffLabel.textContent = diff.name;
    }

    function updatePromptUI() {
      if (!dom) return;
      const bests = getLevelBestStats(currentSound.id);
      if (dom.targetSymbol) dom.targetSymbol.textContent = currentSound.symbol;
      const bestTxt = bests.todayBest > 0 ? ` Mejor de hoy: <strong>${fmtNum(bests.todayBest, 1)} s</strong>.` : "";
      dom.targetSub.innerHTML =
        `Sostén <strong>«${currentSound.symbol}»</strong> todo el tiempo que puedas dentro de la franja verde. ` +
        `Se registra desde <strong>${settings.duration} segundos</strong>.${bestTxt}`;
      dom.timerReadout.textContent = `0,0 / ${fmtNum(settings.duration, 1)} s`;
      if (dom.durIndicator) dom.durIndicator.textContent = `${settings.duration} segundos`;
      updateDifficultyUI();
    }

    function checkHealthNotice() {
      if (window.TrinoUsage && window.TrinoUsage.updateVocalHealthBanners) {
        window.TrinoUsage.updateVocalHealthBanners();
        return;
      }
      if (!dom || !dom.healthBanner || healthDismissed) return;
      const sec = window.TrinoUsage && window.TrinoUsage.getTodayVocalSeconds ? window.TrinoUsage.getTodayVocalSeconds() : 0;
      dom.healthBanner.hidden = sec < HEALTH_NOTICE_SEC;
    }

    function renderLevelsList() {
      if (!dom) return;
      syncDay();
      checkHealthNotice();
      if (dom.durIndicator) dom.durIndicator.textContent = `${settings.duration} segundos`;
      updateDifficultyUI();

      const nextS = B1_SOUNDS[Math.min(progress.progIndex, B1_SOUNDS.length - 1)];
      dom.b1List.innerHTML = "";

      const progRow = document.createElement("div");
      progRow.className = "iv-level-card-row iv-block-0";
      progRow.innerHTML = `
        <button type="button" class="iv-level-card-main" data-air-prog="1">
          <span class="iv-level-card-kicker">Progresivo · Mín. ${settings.duration} s · Racha ${progress.streak}/2</span>
          <strong>Siguiente: ${nextS.title}</strong>
        </button>
        <button type="button" class="iv-level-card-info" data-air-info="${nextS.id}" aria-label="Información Progresivo">i</button>
      `;
      dom.b1List.appendChild(progRow);

      const sep = document.createElement("hr");
      sep.className = "iv-levels-sep";
      dom.b1List.appendChild(sep);

      const heading = document.createElement("h3");
      heading.className = "iv-levels-section-title";
      heading.textContent = "Niveles";
      dom.b1List.appendChild(heading);

      B1_SOUNDS.forEach((s, idx) => {
        const bests = getLevelBestStats(s.id);
        const bestPart = bests.todayBest > 0
          ? ` · Mejor hoy ${fmtNum(bests.todayBest, 1)} s`
          : bests.allBest > 0
            ? ` · Récord ${fmtNum(bests.allBest, 1)} s`
            : "";
        const row = document.createElement("div");
        row.className = `iv-level-card-row iv-block-${(idx % 4) + 1}`;
        row.innerHTML = `
          <button type="button" class="iv-level-card-main" data-air-sound="${s.id}">
            <span class="iv-level-card-kicker">Nivel ${idx + 1} · Mín. ${settings.duration} s${bestPart}</span>
            <strong>${s.title}</strong>
          </button>
          <button type="button" class="iv-level-card-info" data-air-info="${s.id}" aria-label="Información ${s.title}">i</button>
        `;
        dom.b1List.appendChild(row);
      });

      dom.b1List.querySelectorAll("[data-air-prog]").forEach((btn) => {
        btn.addEventListener("click", () => openPlayScreen(B1_SOUNDS[progress.progIndex], true));
      });
      dom.b1List.querySelectorAll("[data-air-sound]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const s = B1_SOUNDS.find((x) => x.id === btn.dataset.airSound);
          if (s) openPlayScreen(s, false);
        });
      });
      dom.b1List.querySelectorAll("[data-air-info]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const s = B1_SOUNDS.find((x) => x.id === btn.dataset.airInfo);
          if (s) openSoundInfoModal(s);
        });
      });
    }

    function openModuleInfoModal() {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = "Práctica de Sonidos Sostenidos";
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>Sonidos sostenidos (m, z, f, sh, s, r)</h3>
          <p>Entrena la constancia del flujo de aire manteniendo cada sonido sin cortes a una intensidad cómoda y estable.</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Gráfica continua y tolerancia</p>
          <p>La curva avanza de derecha a izquierda en todo momento (incluso en silencio). Solo importa mantener una intensidad constante dentro de la dificultad elegida: <strong>${diff.name} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)</strong>.</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Registro continuo y mínimo (editable en Configuración)</p>
          <p>Sostén el sonido todo el tiempo que puedas. Al detenerte se guarda automáticamente cualquier toma desde <strong>${settings.duration} segundos</strong> (opciones: 5, 10, 15, 20, 30 o 45 s) y la calificación depende del porcentaje en la franja verde ajustado a tu duración.</p>
        </div>
      `;
      dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-3";
    }

    function openSoundInfoModal(soundObj) {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = soundObj.title;
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>${soundObj.title} (mín. ${settings.duration} s)</h3>
          <p>${soundObj.desc}</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Evaluación de constancia</p>
          <p>No exige un volumen específico: se ancla a tu propia intensidad cómoda y verifica que se mantenga constante dentro de ±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB (${diff.name}).</p>
        </div>
      `;
      dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-3";
    }

    function setIntroGateVisible(visible) {
      if (!dom) return;
      dom.introGate.hidden = !visible;
      dom.exerciseStage.hidden = visible;
      if (visible && dom.introHide) dom.introHide.checked = false;
    }

    function showLevelsScreen() {
      activeScreen = "levels";
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
      stopListening();
      if (!dom) return;
      dom.levelsScreen.classList.add("is-active");
      dom.playScreen.classList.remove("is-active");
      dom.infoBtn.style.display = "flex";
      dom.headerTitle.textContent = "Práctica de Sonidos Sostenidos";
      const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
      if (introEl) introEl.hidden = !settings.showInstructions;
      dom.root.scrollTop = 0;
      renderLevelsList();
      updateSummary();
    }

    function openPlayScreen(soundObj, prog) {
      activeScreen = "play";
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode("air");
      stopListening();
      currentSound = soundObj;
      isProgressive = Boolean(prog);

      if (!dom) return;
      dom.levelsScreen.classList.remove("is-active");
      dom.playScreen.className = "iv-screen is-active iv-theme-3";
      dom.infoBtn.style.display = "flex";
      dom.root.scrollTop = 0;

      live.holdFrames = [];
      live.scrollBuffer = [];
      live.refDb = null;
      dom.feedbackCard.hidden = true;
      dom.progressFill.style.width = "0%";
      dom.phaseStatus.textContent = "";
      setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "Pulsa Iniciar");

      updateHeaderTitle();
      updatePromptUI();

      if (settings.showInstructions) {
        dom.introText.textContent = `${isProgressive ? "Modo progresivo (avanzas con 2 tomas con al menos 1 tick seguidas). " : ""}${soundObj.title}: ${soundObj.desc} Sostén una intensidad cómoda y estable todo el tiempo que puedas. Al detenerte se registrará cada toma desde ${settings.duration} segundos.`;
        setIntroGateVisible(true);
      } else {
        setIntroGateVisible(false);
        const diff = getDiff();
        drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: diff.dbTol, isFreeMode: true, label: "" });
        requestAnimationFrame(() => drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: diff.dbTol, isFreeMode: true, label: "" }));
      }
      renderLogsTable();
    }

    function syncSettingsUI() {
      if (!dom) return;
      dom.setDuration.value = String(settings.duration);
      dom.setDifficulty.value = String(settings.difficulty);
      dom.setShowInstructions.checked = Boolean(settings.showInstructions);
    }

    function renderLogsTable() {
      if (!dom || !dom.inlineLogsBody || !window.TrinoSessionLog) return;
      window.TrinoSessionLog.render({
        tbody: dom.inlineLogsBody,
        countEl: dom.inlineLogsCount,
        logs: dayLogs,
        todayKey: getBusinessDayKey(),
        emptyText: "Sin ejercicios registrados.",
        hasRegular: true,
        classify: (r) => window.TrinoSessionLog.classifyGrade(r.grade, r.correct),
        renderRow: (r, idx) => {
          const cls = r.correct ? "iv-log-ok" : "iv-log-bad";
          return `<tr>
            <td>${idx}</td>
            <td>${r.label}</td>
            <td>${fmtNum(r.achievedDur, 1)}s</td>
            <td>${r.difficulty || "-"}</td>
            <td class="${cls}">${renderLogGradeIconHTML(r.grade)}</td>
          </tr>`;
        },
        colspan: 5,
      });
    }

    function renderStats() {
      const selectEl = document.getElementById("stats-report-select");
      const containerEl = document.getElementById("stats-table-container");
      const footerEl = document.getElementById("stats-footer");
      if (!selectEl || !containerEl || !footerEl || selectEl.value !== "air_b1") return;

      const rowsHtml = B1_SOUNDS.map((s) => {
        const recs = dayLogs.filter((r) => r.soundId === s.id || r.exerciseId === s.id || (r.exerciseId && r.exerciseId.startsWith(`b1_${s.id}_`)));
        const passed = recs.filter((r) => r.correct).length;
        const failed = recs.length - passed;
        const bestDur = recs.length ? Math.max(...recs.map((r) => r.achievedDur || 0)) : null;
        const avgStab = recs.length ? recs.reduce((a, r) => a + (r.stabilityDb || 0), 0) / recs.length : null;
        return `<tr>
          <td><strong>${s.title}</strong></td>
          <td>${passed > 0 ? `<span class="stats-val-good">${passed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${failed > 0 ? `<span class="stats-val-bad">${failed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${bestDur !== null ? `${fmtNum(bestDur, 1)} s` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${avgStab !== null ? `±${fmtNum(avgStab, 1)} dB` : '<span class="stats-val-zero">-</span>'}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead><tr><th>Sonido</th><th>Aprob.</th><th>Fall.</th><th>Mejor dur.</th><th>Estab.</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
      const ok = dayLogs.filter((r) => r.correct).length;
      if (dayLogs.length) {
        footerEl.innerHTML = `Control de Aire: ${dayLogs.length} intento${dayLogs.length === 1 ? "" : "s"} (${ok} aprobados).${getLogPeriodLine(dayLogs)}`;
      } else {
        footerEl.textContent = "Sin intentos registrados en Control de Aire aún.";
      }
    }

    function init() {
      const root = document.getElementById("air-module-root");
      if (!root) return;
      dom = {
        root,
        headerTitle: document.getElementById("air-header-title"),
        levelsScreen: document.getElementById("air-levels-screen"),
        healthBanner: document.getElementById("air-health-banner"),
        healthClose: document.getElementById("air-health-close"),
        durIndicator: document.getElementById("air-dur-indicator"),
        diffBars: document.getElementById("air-diff-bars"),
        diffLabel: document.getElementById("air-diff-label"),
        playDiffBars: document.getElementById("air-play-diff-bars"),
        b1List: document.getElementById("air-b1-list"),
        playScreen: document.getElementById("air-play-screen"),
        introGate: document.getElementById("air-intro-gate"),
        introText: document.getElementById("air-intro-text"),
        introHide: document.getElementById("air-intro-hide"),
        introStart: document.getElementById("air-intro-start"),
        exerciseStage: document.getElementById("air-exercise-stage"),
        targetSymbol: document.getElementById("air-target-symbol"),
        targetSub: document.getElementById("air-target-sub"),
        liveIndicator: document.getElementById("air-live-indicator"),
        liveText: document.getElementById("air-live-text"),
        timerReadout: document.getElementById("air-timer-readout"),
        phaseStatus: document.getElementById("air-phase-status"),
        curveCanvas: document.getElementById("air-curve-canvas"),
        progressFill: document.getElementById("air-progress-fill"),
        feedbackCard: document.getElementById("air-feedback-card"),
        fbRow1: document.getElementById("air-fb-row1"),
        fbRow2: document.getElementById("air-fb-row2"),
        fbRow3: document.getElementById("air-fb-row3"),
        mainBtn: document.getElementById("air-main-btn"),
        infoBtn: document.getElementById("air-info-btn"),
        infoModal: document.getElementById("air-info-modal"),
        infoTitle: document.getElementById("air-info-title"),
        infoBody: document.getElementById("air-info-body"),
        infoClose: document.getElementById("air-info-close"),
        settingsBtn: document.getElementById("air-settings-btn"),
        settingsModal: document.getElementById("air-settings-modal"),
        settingsClose: document.getElementById("air-settings-close"),
        settingsDone: document.getElementById("air-settings-done"),
        setDuration: document.getElementById("air-set-duration"),
        setDifficulty: document.getElementById("air-set-difficulty"),
        setShowInstructions: document.getElementById("air-set-show-instructions"),
        inlineLogsCount: document.getElementById("air-inline-logs-count"),
        inlineLogsBody: document.getElementById("air-inline-logs-body"),
      };

      if (dom.healthClose) {
        dom.healthClose.addEventListener("click", () => {
          healthDismissed = true;
          dom.healthBanner.hidden = true;
        });
      }

      dom.introStart.addEventListener("click", () => {
        if (dom.introHide.checked) {
          settings.showInstructions = false;
          saveAll();
          dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudioCtx();
        drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: getDiff().dbTol, isFreeMode: true, label: "" });
        if (introStartTimer) window.clearTimeout(introStartTimer);
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startListening();
        }, 2000);
      });

      dom.mainBtn.addEventListener("click", () => startListening());

      dom.infoBtn.addEventListener("click", () => {
        if (activeScreen === "levels") openModuleInfoModal();
        else openSoundInfoModal(currentSound);
      });
      dom.infoClose.addEventListener("click", () => dom.infoModal.classList.remove("is-open"));
      dom.infoModal.addEventListener("click", (e) => {
        if (e.target === dom.infoModal) dom.infoModal.classList.remove("is-open");
      });

      dom.settingsBtn.addEventListener("click", () => {
        syncSettingsUI();
        dom.settingsModal.classList.add("is-open");
      });
      const closeSettings = () => dom.settingsModal.classList.remove("is-open");
      dom.settingsClose.addEventListener("click", closeSettings);
      dom.settingsDone.addEventListener("click", closeSettings);
      dom.settingsModal.addEventListener("click", (e) => {
        if (e.target === dom.settingsModal) closeSettings();
      });

      dom.setDuration.addEventListener("change", () => {
        settings.duration = normalizeDur(dom.setDuration.value);
        saveAll();
        updatePromptUI();
        renderLevelsList();
        updateSummary();
      });
      dom.setDifficulty.addEventListener("change", () => {
        settings.difficulty = Math.max(1, Math.min(5, Math.round(Number(dom.setDifficulty.value) || 3)));
        saveAll();
        updatePromptUI();
        renderLevelsList();
        if (activeScreen === "play" && !live.listening) {
          const diff = getDiff();
          const refToDraw = live.refDb !== null ? live.refDb : live.lastRefDb;
          drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
            refDb: refToDraw,
            tolDb: diff.dbTol,
            isFreeMode: true,
            label: "",
          });
        }
      });
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = dom.setShowInstructions.checked;
        saveAll();
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });

      const statsSelect = document.getElementById("stats-report-select");
      if (statsSelect) statsSelect.addEventListener("change", renderStats);

      showLevelsScreen();
      renderLogsTable();
      updateSummary();
    }

    return {
      init,
      onEnter() {
        showLevelsScreen();
        renderLogsTable();
      },
      onLeave() {
        stopListening();
      },
      handleBack() {
        if (activeScreen === "play") {
          showLevelsScreen();
          return true;
        }
        return false;
      },
      renderStats,
      _test: { evaluateHold, analyzeSpectrum, classifySoundFrame, gradeByDurationAndPct, computeRecordInfo, B1_SOUNDS, settings, progress },
    };
  }

  /* ==========================================================================
     MÓDULO 2: PRÁCTICA DE ALTURA E INTENSIDAD (TrinoAirVol - 4 niveles)
     1. Nota sostenida (constancia libre / fija / mixta)
     2. Crescendo / Decrescendo (messa di voce)
     3. Escalones de intensidad (p <-> f, mp <-> f, pp <-> mf)
     4. Notas ligadas (cambio de altura a igual intensidad)
     ========================================================================== */
  function createToneVolumeModule() {
    const KEYS = {
      settings: "trino_airvol_settings_v1",
      progress: "trino_airvol_progress_v1",
      calibration: "trino_air_calibration_v1",
      logs: "trino_airvol_logs_v1",
      sessions: "trino_airvol_sessions_v1",
    };

    const VALID_ZONES = new Set(["full", "low", "mid", "high"]);

    const settings = {
      difficulty: 3,
      timbre: "piano",
      volume: 75,
      showInstructions: true,
      heightZone: "mid",
      fixedNote: "random",
      volMode: "free",
      ...loadJSON(KEYS.settings, {}),
    };
    settings.difficulty = Math.max(1, Math.min(5, Math.round(Number(settings.difficulty) || 3)));
    settings.volume = Math.max(10, Math.min(100, Number(settings.volume) || 75));
    settings.showInstructions = settings.showInstructions !== false;
    if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";
    if (!VALID_ZONES.has(settings.heightZone)) settings.heightZone = "mid";
    if (settings.fixedNote !== "random" && !Number.isFinite(Number(settings.fixedNote))) {
      settings.fixedNote = "random";
    }
    const getDiff = () => getDifficultyConfig(settings.difficulty);

    const progress = loadJSON(KEYS.progress, {
      dayKey: getBusinessDayKey(),
      progIndex: 0,
      streak: 0,
      completed: {},
    });
    if (!progress.completed) progress.completed = {};
    if (!Number.isFinite(progress.progIndex) || progress.progIndex >= AV_LEVELS.length) progress.progIndex = 0;
    if (!Number.isFinite(progress.streak)) progress.streak = 0;

    let calibration = loadJSON(KEYS.calibration, null);
    let dayLogs = loadJSON(KEYS.logs, []);
    if (!Array.isArray(dayLogs)) dayLogs = [];
    let sessionHistory = loadJSON(KEYS.sessions, []);
    if (!Array.isArray(sessionHistory)) sessionHistory = [];

    function isCalibrated() {
      return Boolean(calibration && calibration.targets && Number.isFinite(calibration.targets.mf));
    }

    function getProgressionConfig() {
      const reinforce = window.TrinoDifficulty && window.TrinoDifficulty.getReinforceConfig
        ? window.TrinoDifficulty.getReinforceConfig()
        : { retryRepeats: 1, extendCycle: false };
      const retryRepeats = Number.isFinite(Number(reinforce.retryRepeats))
        ? Math.max(0, Math.round(Number(reinforce.retryRepeats)))
        : 1;
      return {
        streakGoal: reinforce.extendCycle ? 3 : 2,
        maxFailsBeforeNewQuestion: retryRepeats + 1,
      };
    }

    function chooseAVPattern(level, previousPatternId = null) {
      const alternatives = previousPatternId === null
        ? level.patterns
        : level.patterns.filter((pattern) => pattern.id !== previousPatternId);
      const choices = alternatives.length ? alternatives : level.patterns;
      return choices[Math.floor(Math.random() * choices.length)] || level.patterns[0];
    }

    function getNextAVLevel(level) {
      const index = AV_LEVELS.findIndex((item) => item.id === level.id);
      return index >= 0 ? AV_LEVELS[index + 1] || null : null;
    }

    function getAVProgressionAfterSuccess(level, streak) {
      const { streakGoal } = getProgressionConfig();
      const nextStreak = streak + 1;
      if (nextStreak < streakGoal) {
        return { level, streak: nextStreak, streakGoal, advanced: false, atMax: false };
      }
      const nextLevel = getNextAVLevel(level);
      return {
        level: nextLevel || level,
        streak: 0,
        streakGoal,
        advanced: Boolean(nextLevel),
        atMax: !nextLevel,
      };
    }

    function syncDay() {
      const today = getBusinessDayKey();
      if (progress.dayKey !== today) {
        progress.dayKey = today;
        progress.streak = 0;
        saveJSON(KEYS.progress, progress);
      }
    }

    function saveAll() {
      if (dayLogs.length > MAX_LOG_RECORDS) {
        const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
        if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
          window.TrinoUsageTracker.recordExerciseOverflow("airvol", overflow);
        }
        dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
      }
      if (sessionHistory.length > 60) {
        sessionHistory = sessionHistory.slice(sessionHistory.length - 60);
      }
      saveJSON(KEYS.settings, settings);
      saveJSON(KEYS.progress, progress);
      saveJSON(KEYS.logs, dayLogs);
      saveJSON(KEYS.sessions, sessionHistory);
      if (calibration) saveJSON(KEYS.calibration, calibration);
    }

    function recordSessionUsage(levelId, vowel, zone, volMode) {
      const today = getBusinessDayKey();
      let entry = sessionHistory.find((s) => s && s.dayKey === today);
      if (!entry) {
        entry = { dayKey: today, levelId, vowel, zone, volMode, takes: 0 };
        sessionHistory.push(entry);
      }
      entry.levelId = levelId;
      entry.vowel = vowel;
      entry.zone = zone;
      entry.volMode = volMode;
      entry.takes = (entry.takes || 0) + 1;
    }

    function getZoneNotes(zoneId) {
      const { lowMidi, highMidi } = getVocalRange();
      const span = Math.max(12, highMidi - lowMidi);
      const collect = (loFrac, hiFrac) => {
        const lo = Math.round(lowMidi + span * loFrac);
        const hi = Math.round(lowMidi + span * hiFrac);
        const arr = [];
        for (let m = lo; m <= hi; m++) {
          if (NATURAL_PCS.has(((m % 12) + 12) % 12)) arr.push(m);
        }
        return arr;
      };
      let pool;
      if (zoneId === "low") pool = collect(0.08, 0.48);
      else if (zoneId === "mid") pool = collect(0.32, 0.68);
      else if (zoneId === "high") pool = collect(0.52, 0.86);
      else pool = collect(0.2, 0.8);
      if (pool.length < 2) pool = getCentralNaturalNotes();
      return pool;
    }

    function getZoneLabel(zoneId, withNotes = true) {
      const names = {
        full: "Rango completo",
        low: "Grave-medio",
        mid: "Zona media",
        high: "Medio-agudo",
      };
      const base = names[zoneId] || names.mid;
      if (!withNotes) return base;
      const pool = getZoneNotes(zoneId);
      if (!pool.length) return base;
      return `${base} (${midiToSolfeoWithOct(pool[0])}–${midiToSolfeoWithOct(pool[pool.length - 1])})`;
    }

    function getVolOptionsForLevel(levelId) {
      const level = AV_LEVELS.find((item) => item.id === levelId);
      if (level && level.moduleId !== "pitch") {
        return [{ id: "pattern", label: "Según el patrón" }];
      }
      return [
        { id: "free", label: "Intensidad libre" },
        { id: "mix", label: "Rotar dinámicas" },
        { id: "pp", label: "pp (pianissimo)" },
        { id: "p", label: "p (piano)" },
        { id: "mp", label: "mp (mezzo piano)" },
        { id: "mf", label: "mf (mezzo forte)" },
        { id: "f", label: "f (forte)" },
      ];
    }

    function normalizeVolModeForLevel(levelId, mode) {
      const opts = getVolOptionsForLevel(levelId);
      if (opts.some((o) => o.id === mode)) return mode;
      return opts[0].id;
    }

    function isLevelRecentlyMastered(levelId) {
      const recent = [];
      for (let i = dayLogs.length - 1; i >= 0 && recent.length < 3; i--) {
        const r = dayLogs[i];
        if (r && (r.levelId || r.dynId) === levelId) recent.push(r);
      }
      if (recent.length < 3) return false;
      return recent.every((r) => r.grade === "bueno" || r.grade === "admirable");
    }

    function isCurrentExerciseMastered(levelId, noteTxt, dynSym) {
      const recent = [];
      for (let i = dayLogs.length - 1; i >= 0 && recent.length < 3; i--) {
        const r = dayLogs[i];
        if (!r || (r.levelId || r.dynId) !== levelId) continue;
        const sameDyn = r.dynSymbol
          ? r.dynSymbol === dynSym
          : String(r.label || "").endsWith(`· ${dynSym}`);
        if (r.note === noteTxt && sameDyn) {
          recent.push(r);
        } else {
          break;
        }
      }
      if (recent.length < 3) return false;
      return recent.every((r) => r.grade === "bueno" || r.grade === "admirable");
    }

    function computeTutorSuggestion() {
      const today = getBusinessDayKey();
      const prevSessions = sessionHistory.filter((s) => s && s.dayKey !== today);
      const last = prevSessions.length ? prevSessions[prevSessions.length - 1] : null;
      const countPrev = prevSessions.length;

      // Rotación saludable de vocal por sesión/día
      let vowelIdx = 0;
      if (last && AV_VOWELS.includes(last.vowel)) {
        vowelIdx = (AV_VOWELS.indexOf(last.vowel) + 1) % AV_VOWELS.length;
      } else {
        const dayNum = Math.floor(Date.now() / 86400000);
        vowelIdx = dayNum % AV_VOWELS.length;
      }
      const vowel = AV_VOWELS[vowelIdx];

      // Rotación de zona de altura evitando dos sesiones seguidas en agudos
      const zoneCycle = ["mid", "low", "mid", "high", "full"];
      let zone = zoneCycle[countPrev % zoneCycle.length];
      if (last && last.zone === "high" && zone === "high") zone = "mid";

      // Rotación de nivel e intensidad respetando calibración y saltando niveles recién dominados
      let levelId = "reference";
      let volMode = "free";
      if (!isCalibrated()) {
        const candidates = [
          { levelId: "reference", volMode: "free" },
          { levelId: "pitch-1", volMode: "free" },
        ];
        const unmastered = candidates.find((c) => !isLevelRecentlyMastered(c.levelId));
        const picked = unmastered || candidates[countPrev % candidates.length];
        levelId = picked.levelId;
        volMode = picked.volMode;
      } else {
        const planCycle = [
          { levelId: "reference", volMode: "mf" },
          { levelId: "pitch-1", volMode: "mf" },
          { levelId: "dynamics-1", volMode: "pattern" },
          { levelId: "pitch-2", volMode: "p" },
          { levelId: "dynamics-2", volMode: "pattern" },
          { levelId: "pitch-3", volMode: "mp" },
          { levelId: "dynamics-3", volMode: "pattern" },
          { levelId: "combined-1", volMode: "pattern" },
          { levelId: "combined-2", volMode: "pattern" },
        ];
        const startIdx = countPrev % planCycle.length;
        let picked = planCycle[startIdx];
        for (let k = 0; k < planCycle.length; k++) {
          const cand = planCycle[(startIdx + k) % planCycle.length];
          if (!isLevelRecentlyMastered(cand.levelId)) {
            picked = cand;
            break;
          }
        }
        levelId = picked.levelId;
        volMode = picked.volMode;
        if (last && (last.volMode === "f" || last.volMode === "pp") && (volMode === "f" || volMode === "pp")) {
          volMode = "mf";
        }
      }

      const lvl = AV_LEVELS.find((l) => l.id === levelId) || AV_LEVELS[0];
      const volOpt = getVolOptionsForLevel(levelId).find((o) => o.id === volMode) || { label: volMode };
      const zoneName = getZoneLabel(zone, false);
      const prevTxt = last
        ? `En tu sesión anterior trabajaste vocal «${last.vowel}» (${getZoneLabel(last.zone, false)}). `
        : "";
      const calHint = !isCalibrated()
        ? " Calibra pp/mf/f cuando quieras desbloquear dinámicas exactas."
        : "";
      const text = `${prevTxt}Hoy te sugiero ${lvl.title} con vocal «${vowel}», ${zoneName.toLowerCase()} y ${volOpt.label.toLowerCase()}.${calHint}`;

      return { levelId, vowel, zone, volMode, text };
    }

    function getTargetDb(dynId) {
      if (calibration && calibration.targets && Number.isFinite(calibration.targets[dynId])) {
        return calibration.targets[dynId];
      }
      const fallback = { pp: -40, p: -35, mp: -30, mf: -25, f: -19 };
      return fallback[dynId] ?? -25;
    }

    let dom = null;
    let activeScreen = "levels";
    let currentLevel = AV_LEVELS[0];
    let currentExercise = chooseAVPattern(currentLevel);
    let progressionStreak = 0;
    let sameExerciseFails = 0;
    let currentPatternNotes = [60];
    let isProgressive = false;
    let activeVowel = "a";
    let currentZone = settings.heightZone || "mid";
    let currentFixedNote = settings.fixedNote === "random" ? "random" : Number(settings.fixedNote);
    let currentVolMode = normalizeVolModeForLevel(currentLevel.id, settings.volMode);
    let activeSubDyn = "mf"; // dinámica resuelta cuando volMode === "mix" en sustain/legato
    let currentTargetMidi = 60;
    let currentTargetMidi2 = 64;
    let prevTargetMidi = null;
    let healthDismissed = false;
    let introStartTimer = null;
    let phaseTimers = [];
    let animRafId = null;

    const live = {
      listening: false,
      phase: "idle", // idle | ref | noise | listening | breath
      breathRemainingSec: 0,
      noiseSamplesDb: [],
      noiseFloorDb: -55,
      silenceThresholdDb: -49,
      sampleAccum: [],
      ring2048: new Float32Array(2048),
      ringWriteIdx: 0,
      rawDbWindow: [],
      holdSec: 0,
      silenceRunSec: 0,
      outOfTargetSec: 0,
      extremeBreakSec: 0,
      preBreakFrameCount: 0,
      goalReached: false,
      goalFrameCount: 0,
      cleanFramesCount: 0,
      holdFrames: [],
      scrollBuffer: [],
      freeRefDb: null,
      lastFreeRefDb: -30,
      lastCents: null,
      lastStableMidi: null,
      pitchWindow: [],
      missedPitchFrames: 0,
      pendingSpikeMidi: null,
      pendingSpikeCount: 0,
      indicatorState: "idle",
      indicatorText: "Pulsa Iniciar",
    };

    function resolveSubModesForNextTake() {
      if (currentLevel.moduleId === "reference") {
        activeSubDyn = currentExercise.phases[0].dyn || "mf";
      } else if (currentLevel.moduleId === "pitch") {
        if (currentVolMode === "mix") {
          const pool = ["p", "mp", "mf", "f", "pp"].filter((d) => d !== activeSubDyn);
          activeSubDyn = pool[Math.floor(Math.random() * pool.length)] || "mf";
        } else {
          activeSubDyn = currentVolMode;
        }
      } else {
        activeSubDyn = "pattern";
      }
    }

    function getActiveDynamicSymbol() {
      if (currentLevel.moduleId === "reference" || currentLevel.moduleId === "pitch") {
        return activeSubDyn === "free" ? "Libre" : activeSubDyn;
      }
      const dynamics = [];
      for (const phase of currentExercise.phases) {
        const keys = phase.fromDyn && phase.toDyn ? [phase.fromDyn, phase.toDyn] : [phase.dyn];
        keys.filter(Boolean).forEach((key) => {
          if (dynamics[dynamics.length - 1] !== key) dynamics.push(key);
        });
      }
      return dynamics.join(" → ") || "Intensidad fija";
    }

    function getPatternNoteIndices() {
      return [...new Set(currentExercise.phases.map((phase) => Number.isFinite(phase.pitch) ? phase.pitch : 0))];
    }

    function isVariableVolumeLevel() {
      return currentLevel.moduleId === "dynamics" || currentLevel.moduleId === "combined";
    }

    function isVariablePitchLevel() {
      return currentLevel.moduleId === "pitch" || currentLevel.moduleId === "combined";
    }

    function isCurrentFreeVolume() {
      return currentLevel.moduleId === "pitch" && activeSubDyn === "free";
    }

    function getDynamicBoundsDb() {
      const order = ["pp", "p", "mp", "mf", "f"];
      const keys = currentExercise.phases.flatMap((phase) => [phase.dyn, phase.fromDyn, phase.toDyn]).filter(Boolean);
      const loKey = keys.length ? keys.reduce((lo, key) => order.indexOf(key) < order.indexOf(lo) ? key : lo, keys[0]) : "p";
      const hiKey = keys.length ? keys.reduce((hi, key) => order.indexOf(key) > order.indexOf(hi) ? key : hi, keys[0]) : "f";
      let loDb = getTargetDb(loKey);
      let hiDb = getTargetDb(hiKey);
      if (hiDb - loDb < 6) {
        const mid = (loDb + hiDb) / 2;
        loDb = mid - 4;
        hiDb = mid + 4;
      }
      return { loDb, hiDb, loKey, hiKey };
    }

    function isFixedSweepLevel() {
      return true;
    }

    function getSweepDurationSec() {
      return AV_EXERCISE_DURATION_SEC;
    }

    function getExercisePhaseAtTime(t) {
      let phaseStart = 0;
      const phases = currentExercise.phases;
      for (let index = 0; index < phases.length; index++) {
        const phase = phases[index];
        const phaseEnd = phaseStart + phase.duration;
        if (t < phaseEnd || index === phases.length - 1) {
          return { ...phase, index, phaseStart, elapsed: Math.max(0, t - phaseStart) };
        }
        phaseStart = phaseEnd;
      }
      return { ...phases[phases.length - 1], index: phases.length - 1, phaseStart, elapsed: 0 };
    }

    function getTargetDbAtTime(t) {
      if (isCurrentFreeVolume()) {
        const ref = live.freeRefDb !== null ? live.freeRefDb : live.lastFreeRefDb;
        return { targetDb: ref, inVolTransition: false, dynTag: "Libre" };
      }
      const phase = getExercisePhaseAtTime(t);
      if (phase.fromDyn && phase.toDyn) {
        const fromDb = getTargetDb(phase.fromDyn);
        const toDb = getTargetDb(phase.toDyn);
        const frac = Math.min(1, phase.elapsed / phase.duration);
        return { targetDb: fromDb + (toDb - fromDb) * frac, inVolTransition: false, dynTag: `${phase.fromDyn}→${phase.toDyn}` };
      }
      const dynTag = phase.dyn || activeSubDyn;
      const previousPhase = currentExercise.phases[phase.index - 1];
      const previousDyn = previousPhase
        ? previousPhase.toDyn || previousPhase.dyn || previousPhase.fromDyn || activeSubDyn
        : dynTag;
      return {
        targetDb: getTargetDb(dynTag),
        inVolTransition: previousDyn !== dynTag && phase.elapsed < 0.35,
        dynTag,
      };
    }

    function getTargetMidiAtTime(t) {
      const phase = getExercisePhaseAtTime(t);
      const pitchIndex = Number.isFinite(phase.pitch) ? phase.pitch : 0;
      const previousPhase = currentExercise.phases[phase.index - 1];
      const previousPitchIndex = previousPhase && Number.isFinite(previousPhase.pitch) ? previousPhase.pitch : 0;
      return {
        targetMidi: currentPatternNotes[pitchIndex] ?? currentTargetMidi,
        inPitchTransition: previousPitchIndex !== pitchIndex && phase.elapsed < 0.35,
      };
    }

    function pickNextNote() {
      const pool = getZoneNotes(currentZone);
      let chosen;
      if (currentFixedNote !== "random" && pool.includes(Number(currentFixedNote))) {
        chosen = Number(currentFixedNote);
      } else {
        const filtered = pool.length > 1 ? pool.filter((m) => m !== prevTargetMidi) : pool;
        const diffApi = window.TrinoDifficulty;
        const today = getBusinessDayKey();
        const todayCount = dayLogs.filter(
          (r) => r && r.dayKey === today && (r.levelId || r.dynId) === currentLevel.id
        ).length;

        if (filtered.length > 1 && diffApi && diffApi.shouldApplyWeight(todayCount)) {
          const weights = filtered.map((midi) => {
            const noteLabel = midiToSolfeoWithOct(midi);
            const recent = [];
            for (let i = dayLogs.length - 1; i >= 0 && recent.length < 20; i--) {
              const r = dayLogs[i];
              if (r && (r.targetMidi === midi || r.note === noteLabel)) recent.push(r);
            }
            const fails = recent.filter((r) => !r.correct).length;
            return diffApi.computeFailRateWeight(fails, recent.length);
          });
          const total = weights.reduce((a, b) => a + b, 0);
          let r = Math.random() * total;
          chosen = filtered[filtered.length - 1];
          for (let i = 0; i < filtered.length; i++) {
            r -= weights[i];
            if (r <= 0) {
              chosen = filtered[i];
              break;
            }
          }
        } else {
          chosen = filtered[Math.floor(Math.random() * filtered.length)];
        }
      }
      prevTargetMidi = chosen;

      // Para nivel 4 (legato), elegir una segunda nota natural dentro de la misma zona (intervalo de 2ª a 5ª)
      const secondCandidates = pool.filter((m) => m !== chosen && Math.abs(m - chosen) >= 2 && Math.abs(m - chosen) <= 7);
      const fallbackSecond = pool.filter((m) => m !== chosen);
      if (secondCandidates.length) {
        currentTargetMidi2 = secondCandidates[Math.floor(Math.random() * secondCandidates.length)];
      } else if (fallbackSecond.length) {
        currentTargetMidi2 = fallbackSecond[Math.floor(Math.random() * fallbackSecond.length)];
      } else {
        currentTargetMidi2 = chosen + 2;
      }

      return chosen;
    }

    function resolvePatternNotes() {
      const maxPitchIndex = currentExercise.phases.reduce(
        (max, phase) => Math.max(max, Number.isFinite(phase.pitch) ? phase.pitch : 0),
        0
      );
      let pool = getZoneNotes(currentZone).slice().sort((a, b) => a - b);
      if (pool.length <= maxPitchIndex) pool = getZoneNotes("full").slice().sort((a, b) => a - b);
      const firstIndex = Math.max(0, pool.indexOf(currentTargetMidi));
      const start = Math.min(firstIndex, Math.max(0, pool.length - maxPitchIndex - 1));
      currentPatternNotes = Array.from({ length: maxPitchIndex + 1 }, (_, index) => (
        pool[(start + index) % pool.length] ?? currentTargetMidi
      ));
      currentTargetMidi = currentPatternNotes[0] ?? currentTargetMidi;
      currentTargetMidi2 = currentPatternNotes[1] ?? currentTargetMidi;
    }

    function evaluateHold(levelOrDyn, frames, targetMidi, minDur, dbTol, centsTol = 24) {
      const activeFrames = frames.filter((f) => f.active);
      const achievedDur = activeFrames.length ? activeFrames[activeFrames.length - 1].t : 0;
      const steady = activeFrames.filter((f) => f.t >= 0.1);

      const isFreeMode = Boolean(
        levelOrDyn && (levelOrDyn.freeVol || (["reference", "pitch"].includes(levelOrDyn.moduleId) && activeSubDyn === "free"))
      );
      const steadyDbs = steady.map((f) => f.db);
      const freeMedianDb = calcMedian(steadyDbs);

      const volEvalFrames = steady.filter((f) => !f.inVolTransition);
      const volBase = volEvalFrames.length ? volEvalFrames : steady;
      const absDevs = volBase.map((f) => {
        const ref = isFreeMode
          ? freeMedianDb
          : Number.isFinite(f.targetDb)
            ? f.targetDb
            : getTargetDb(levelOrDyn && levelOrDyn.id ? levelOrDyn.id : activeSubDyn);
        return Math.abs(f.db - ref);
      });
      const stabilityDb = absDevs.length ? absDevs.reduce((a, b) => a + b, 0) / absDevs.length : 0;
      const driftDbPerSec = linearSlope(steady.map((f) => f.t), steadyDbs);
      const volInBandPct = absDevs.length
        ? Math.round((absDevs.filter((d) => d <= dbTol).length / absDevs.length) * 100)
        : 0;

      const pitchEvalFrames = steady.filter((f) => !f.inPitchTransition);
      const pitchBase = pitchEvalFrames.length ? pitchEvalFrames : steady;
      const pitchInBandCount = pitchBase.filter((f) => {
        const tm = Number.isFinite(f.targetMidi) ? f.targetMidi : targetMidi;
        return Number.isFinite(f.midi) && Math.abs((f.midi - tm) * 100) <= centsTol;
      }).length;
      const pitchInBandPct = pitchBase.length ? Math.round((pitchInBandCount / pitchBase.length) * 100) : 0;

      const pitchGrade = gradeByPatternPct(pitchInBandPct);
      const volumeGrade = gradeByPatternPct(volInBandPct);
      const finalGrade = worstGrade([pitchGrade, volumeGrade]);

      const dynSym = getActiveDynamicSymbol();
      return {
        level: currentLevel,
        dyn: levelOrDyn || currentLevel,
        dynSymbol: dynSym,
        vowel: activeVowel,
        targetMidi,
        targetMidi2: currentPatternNotes.length > 1 ? currentTargetMidi2 : null,
        targetDb: isFreeMode ? freeMedianDb : getTargetDb(activeSubDyn),
        targetDur: minDur,
        achievedDur,
        stabilityDb,
        driftDbPerSec,
        inBandPct: volInBandPct,
        volInBandPct,
        pitchInBandPct,
        subGrades: { pitch: pitchGrade, volume: volumeGrade },
        finalGrade,
        passed: isPassingGrade(finalGrade),
      };
    }

    function resetHold(statusMsg, indState = "idle", indLabel = "Silencio · Canta la nota") {
      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.outOfTargetSec = 0;
      live.extremeBreakSec = 0;
      live.preBreakFrameCount = 0;
      live.goalReached = false;
      live.goalFrameCount = 0;
      live.cleanFramesCount = 0;
      live.holdFrames = [];
      live.freeRefDb = null;
      live.lastStableMidi = null;
      live.pitchWindow = [];
      live.missedPitchFrames = 0;
      live.pendingSpikeMidi = null;
      live.pendingSpikeCount = 0;
      live.indicatorState = indState;
      live.indicatorText = indLabel;
      if (dom) {
        if (typeof statusMsg === "string") dom.phaseStatus.textContent = statusMsg;
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, indState, indLabel);
      }
    }

    function getOrderedRing() {
      const out = new Float32Array(2048);
      const tailLen = 2048 - live.ringWriteIdx;
      out.set(live.ring2048.subarray(live.ringWriteIdx), 0);
      out.set(live.ring2048.subarray(0, live.ringWriteIdx), tailLen);
      return out;
    }

    function onAudioBlock(buf) {
      if (!live.listening) return;
      const step20 = Math.max(1, Math.round(micSampleRate * 0.02));
      for (let i = 0; i < buf.length; i++) {
        const sample = buf[i];
        live.ring2048[live.ringWriteIdx] = sample;
        live.ringWriteIdx = (live.ringWriteIdx + 1) & 2047;
        live.sampleAccum.push(sample);
        if (live.sampleAccum.length >= step20) {
          processFrame(live.sampleAccum.splice(0, step20));
        }
      }
    }

    function getPromptNoteLabel() {
      const pitchIndices = [...new Set(currentExercise.phases.map((phase) => Number.isFinite(phase.pitch) ? phase.pitch : 0))];
      return pitchIndices.map((index) => midiToSolfeoWithOct(currentPatternNotes[index] ?? currentTargetMidi)).join(" → ");
    }

    function scheduleCurrentRefNotes(ctx, startOffset = 0.03) {
      if (!ctx) return 1580;
      const t0 = ctx.currentTime + startOffset;
      const pitchIndices = [...new Set(currentExercise.phases.map((phase) => Number.isFinite(phase.pitch) ? phase.pitch : 0))];
      if (pitchIndices.length > 1) {
        pitchIndices.forEach((index, i) => {
          scheduleRefNote(ctx, currentPatternNotes[index] ?? currentTargetMidi, t0 + i * 0.68, 0.58, settings.timbre, settings.volume);
        });
        return Math.round((pitchIndices.length * 0.68 + 0.2) * 1000);
      }
      scheduleRefNote(ctx, currentTargetMidi, t0, 1.5, settings.timbre, settings.volume);
      return 1580;
    }

    function processFrame(frameBuf) {
      let sumSq = 0;
      for (let i = 0; i < frameBuf.length; i++) sumSq += frameBuf[i] * frameBuf[i];
      const rawDb = 20 * Math.log10(Math.max(Math.sqrt(sumSq / frameBuf.length), 1e-7));

      live.rawDbWindow.push(rawDb);
      if (live.rawDbWindow.length > 5) live.rawDbWindow.shift();
      const smoothDb = calcMedian(live.rawDbWindow);

      if (live.phase === "ref") {
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, midi: null, refDb: null, targetMidi: null });
        return;
      }
      if (live.phase === "noise") {
        live.noiseSamplesDb.push(rawDb);
        pushScrollPoint(live.scrollBuffer, { active: true, db: smoothDb, isNoise: true, cents: null, midi: null, refDb: null, targetMidi: null });
        return;
      }
      if (live.phase === "breath") {
        live.breathRemainingSec -= 0.02;
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, midi: null, refDb: null, targetMidi: null });
        if (live.breathRemainingSec <= 0) {
          live.phase = "listening";
          resetHold("", "idle", `Canta ${getPromptNoteLabel()} · ${getActiveDynamicSymbol()}`);
        }
        return;
      }
      if (live.phase !== "listening") return;

      const diff = getDiff();
      const isFree = isCurrentFreeVolume();
      const isActive = smoothDb > live.silenceThresholdDb;

      if (!isActive) {
        live.lastCents = null;
        const idleTarget = getTargetDbAtTime(0).targetDb;
        pushScrollPoint(live.scrollBuffer, {
          active: false,
          db: null,
          cents: null,
          midi: null,
          refDb: idleTarget,
          targetMidi: currentTargetMidi,
        });
        if (live.holdSec === 0) {
          live.indicatorState = "idle";
          live.indicatorText = `Silencio · canta ${getPromptNoteLabel()} (${getActiveDynamicSymbol()})`;
          return;
        }
        live.silenceRunSec += 0.02;
        if (live.silenceRunSec > SILENCE_RESET_SEC) {
          if (live.goalReached && live.holdSec >= getSweepDurationSec()) {
            completeHoldGoal(false);
          } else {
            resetHold("", "idle", `Silencio · canta ${getPromptNoteLabel()} (${getActiveDynamicSymbol()})`);
          }
        } else {
          live.indicatorState = live.goalReached ? "ok" : "warn";
          live.indicatorText = live.goalReached ? "Cerrando toma…" : "Corte breve…";
        }
        return;
      }
      live.silenceRunSec = 0;

      const nextHoldSec = live.holdSec + 0.02;
      const pitchTargetInfo = getTargetMidiAtTime(nextHoldSec);
      const activeTargetMidi = pitchTargetInfo.targetMidi;

      const ring = getOrderedRing();
      const engine = window.TrinoPitchEngine;
      let pitchHz = null, midi = null, cents = null;
      let spikeRejected = false;
      if (engine && engine.detectPitchYIN) {
        const rawHz = engine.detectPitchYIN(ring, micSampleRate, computeDynamicMinRms(live.silenceThresholdDb));
        if (rawHz) {
          const rawMidi = 69 + 12 * Math.log2(rawHz / 440);
          const jumpLim = currentLevel.moduleId === "pitch" || currentLevel.moduleId === "combined" ? 7.5 : 1.5;
          if (live.lastStableMidi !== null && Math.abs(rawMidi - live.lastStableMidi) >= jumpLim) {
            if (live.pendingSpikeMidi !== null && Math.abs(rawMidi - live.pendingSpikeMidi) < 1.2) {
              live.pendingSpikeCount += 1;
            } else {
              live.pendingSpikeMidi = rawMidi;
              live.pendingSpikeCount = 1;
            }
            if (live.pendingSpikeCount >= 3) {
              live.pitchWindow = [rawMidi];
              live.missedPitchFrames = 0;
              pitchHz = rawHz;
              midi = rawMidi;
              cents = Math.round((midi - activeTargetMidi) * 100);
              live.lastStableMidi = rawMidi;
              live.pendingSpikeMidi = null;
              live.pendingSpikeCount = 0;
            } else {
              spikeRejected = true;
              live.missedPitchFrames += 1;
              if (live.missedPitchFrames <= 2) {
                midi = live.lastStableMidi;
                pitchHz = midiToFreq(midi);
                cents = Math.round((midi - activeTargetMidi) * 100);
              }
            }
          } else {
            live.missedPitchFrames = 0;
            live.pitchWindow.push(rawMidi);
            if (live.pitchWindow.length > 5) live.pitchWindow.shift();
            const smoothMidi = calcMedian(live.pitchWindow);
            pitchHz = midiToFreq(smoothMidi);
            midi = smoothMidi;
            cents = Math.round((midi - activeTargetMidi) * 100);
            live.lastStableMidi = smoothMidi;
            live.pendingSpikeMidi = null;
            live.pendingSpikeCount = 0;
          }
        } else {
          live.missedPitchFrames += 1;
          if (live.missedPitchFrames > 4) {
            live.pitchWindow = [];
          }
        }
      }
      live.lastCents = cents;
      if (pitchHz !== null && window.TrinoUsage && window.TrinoUsage.recordSingingSeconds) {
        window.TrinoUsage.recordSingingSeconds(0.02);
      }

      live.holdSec = nextHoldSec;

      if (isFree) {
        if (live.freeRefDb === null || live.holdFrames.length <= 100 || live.holdFrames.length % 5 === 0) {
          live.freeRefDb = computeLiveRefDb(live.holdFrames.concat([{ t: live.holdSec, db: smoothDb }]));
        }
        live.lastFreeRefDb = live.freeRefDb;
      }

      const volTargetInfo = getTargetDbAtTime(live.holdSec);
      const targetDb = volTargetInfo.targetDb;

      live.holdFrames.push({
        t: Number(live.holdSec.toFixed(2)),
        db: smoothDb,
        targetDb,
        inVolTransition: volTargetInfo.inVolTransition,
        pitchHz,
        midi,
        cents,
        targetMidi: activeTargetMidi,
        inPitchTransition: pitchTargetInfo.inPitchTransition,
        sound: pitchHz ? "voz" : "otro",
        active: true,
      });

      pushScrollPoint(live.scrollBuffer, {
        active: true,
        db: smoothDb,
        cents,
        midi,
        refDb: targetDb,
        targetMidi: activeTargetMidi,
      });

      const dbDiff = Math.abs(smoothDb - targetDb);
      const outVol = !volTargetInfo.inVolTransition && dbDiff > diff.dbTol;
      const severeVol = !volTargetInfo.inVolTransition && dbDiff > diff.dbTol * 1.65;
      const outPitch = !pitchTargetInfo.inPitchTransition && !spikeRejected && (cents === null || Math.abs(cents) > diff.centsTol);

      const fixedSweep = isFixedSweepLevel();
      const sweepDur = getSweepDurationSec();
      if (!live.goalReached && live.holdSec >= sweepDur) {
        live.goalReached = true;
        playGoalChime();
        if (fixedSweep) {
          completeHoldGoal(false, false);
          return;
        }
      }

      if (live.holdSec > 0.35) {
        if (!fixedSweep && severeVol) {
          live.extremeBreakSec = (live.extremeBreakSec || 0) + 0.02;
          if (live.extremeBreakSec > EXTREME_BREAK_SEC) {
            if (live.goalReached && live.holdSec >= getSweepDurationSec()) {
              completeHoldGoal(false, true);
            } else {
              resetHold("", "warn", "Quiebre de intensidad · reacomodando…");
            }
            return;
          }
        } else {
          live.extremeBreakSec = 0;
          live.preBreakFrameCount = live.holdFrames.length;
        }

        if (outVol || outPitch) {
          const severePitch = !pitchTargetInfo.inPitchTransition && (cents === null || Math.abs(cents) > diff.centsTol * 1.8);
          const state = severeVol || severePitch ? "bad" : "warn";
          let label;
          if (outPitch && outVol) label = "Ajusta altura e intensidad";
          else if (outPitch) label = cents === null ? "Sin altura clara" : cents > 0 ? "Altura alta (baja un poco)" : "Altura baja (sube un poco)";
          else label = smoothDb > targetDb ? (isFree ? "Intensidad subió" : "Muy fuerte (baja)") : (isFree ? "Intensidad bajó" : "Muy suave (sube)");
          live.indicatorState = state;
          live.indicatorText = label;
        } else {
          live.indicatorState = "ok";
          const curNoteTxt = midiToSolfeoWithOct(activeTargetMidi);
          const curDynTxt = volTargetInfo.dynTag || getActiveDynamicSymbol();
          live.indicatorText = fixedSweep
            ? `Sigue la franja · ${curNoteTxt} (${curDynTxt})`
            : live.goalReached
              ? `Registrando ${curNoteTxt} (${curDynTxt}) · sigue`
              : `Bien · ${curNoteTxt} (${curDynTxt})`;
        }
      } else {
        live.extremeBreakSec = 0;
        live.preBreakFrameCount = live.holdFrames.length;
        live.indicatorState = "warn";
        live.indicatorText = `Estabilizando ${midiToSolfeoWithOct(activeTargetMidi)}…`;
      }
    }

    function completeHoldGoal(fromStop = false, fromBreak = false) {
      const preCount = fromBreak && live.preBreakFrameCount > 0 ? live.preBreakFrameCount : live.holdFrames.length;
      const preSlice = live.holdFrames.slice(0, preCount);
      const preDur = preSlice.length ? preSlice[preSlice.length - 1].t : 0;
      const captured = fromBreak && preDur >= getSweepDurationSec() ? preSlice : live.holdFrames.slice();
      const minDur = getSweepDurationSec();
      const diff = getDiff();
      const result = evaluateHold(currentLevel, captured, currentTargetMidi, minDur, diff.dbTol, diff.centsTol);

      syncDay();
      const todayKey = getBusinessDayKey();

      const noteTxt = getPromptNoteLabel();
      result.exerciseLabel = currentExercise.label;
      result.noteLabel = noteTxt;

      dayLogs.push({
        dayKey: todayKey,
        levelId: currentLevel.id,
        exerciseId: currentExercise.id,
        dynId: currentLevel.id,
        dynSymbol: result.dynSymbol,
        label: `${currentLevel.symbol} · ${currentExercise.label}`,
        levelTitle: currentLevel.title,
        exerciseLabel: result.exerciseLabel,
        vowel: result.vowel,
        zone: currentZone,
        targetMidi: result.targetMidi,
        note: noteTxt,
        targetDur: minDur,
        achievedDur: Number(result.achievedDur.toFixed(2)),
        difficulty: diff.name,
        pitchInBandPct: result.pitchInBandPct,
        volInBandPct: result.volInBandPct,
        stabilityDb: Number(result.stabilityDb.toFixed(2)),
        driftDbPerSec: Number(result.driftDbPerSec.toFixed(2)),
        grade: result.finalGrade,
        correct: result.passed,
      });
      recordSessionUsage(currentLevel.id, activeVowel, currentZone, currentVolMode);
      const progression = getProgressionConfig();
      let progressionMessage;
      if (result.passed) {
        sameExerciseFails = 0;
        const previousLevelId = currentLevel.id;
        const nextProgression = getAVProgressionAfterSuccess(currentLevel, progressionStreak);
        currentLevel = nextProgression.level;
        progressionStreak = nextProgression.streak;
        if (nextProgression.advanced) {
          currentVolMode = normalizeVolModeForLevel(currentLevel.id, currentVolMode);
          progressionMessage = `Avanzas al nivel ${currentLevel.level}.`;
        } else if (nextProgression.atMax) {
          progressionMessage = "Nivel máximo alcanzado; continúa practicando.";
        } else {
          progressionMessage = `Aciertos seguidos: ${progressionStreak}/${nextProgression.streakGoal}.`;
        }
        currentExercise = chooseAVPattern(currentLevel, currentLevel.id === previousLevelId ? currentExercise.id : null);
        resolveSubModesForNextTake();
        currentTargetMidi = pickNextNote();
        resolvePatternNotes();
      } else {
        progressionStreak = 0;
        sameExerciseFails += 1;
        if (sameExerciseFails >= progression.maxFailsBeforeNewQuestion) {
          sameExerciseFails = 0;
          currentExercise = chooseAVPattern(currentLevel, currentExercise.id);
          resolveSubModesForNextTake();
          currentTargetMidi = pickNextNote();
          resolvePatternNotes();
          progressionMessage = "Se generó otra variación para este nivel.";
        } else {
          progressionMessage = "Repite el mismo patrón.";
        }
      }
      saveAll();

      if (isProgressive) {
        currentLevel = AV_LEVELS[0];
        currentExercise = chooseAVPattern(currentLevel);
        progressionStreak = 0;
        sameExerciseFails = 0;
        if (isCalibrated()) {
          const dynCycle = ["mp", "mf", "p", "f", "pp"].filter((d) => d !== activeSubDyn);
          activeSubDyn = dynCycle[Math.floor(Math.random() * dynCycle.length)] || "mf";
          currentVolMode = activeSubDyn;
        } else {
          activeSubDyn = "free";
          currentVolMode = "free";
        }
        currentFixedNote = "random";
        currentTargetMidi = pickNextNote();
        resolvePatternNotes();
        syncChartCombos();
        hidePlayTutorTip();
      } else {
        maybeRenderPlayTutorMasteryTip(noteTxt, result.dynSymbol);
      }

      renderFeedback(result, diff, null);
      renderLogsTable();
      updatePromptUI();
      updateHeaderTitle();
      updateSummary();
      checkHealthNotice();

      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.extremeBreakSec = 0;
      live.preBreakFrameCount = 0;
      live.goalReached = false;
      live.holdFrames = [];
      live.freeRefDb = null;
      live.lastCents = null;
      live.lastStableMidi = null;
      live.pitchWindow = [];
      live.missedPitchFrames = 0;
      live.pendingSpikeMidi = null;
      live.pendingSpikeCount = 0;

      if (!fromStop) {
        live.phase = "breath";
        live.breathRemainingSec = POST_GOAL_BREATH_SEC;
        live.indicatorState = "ok";
        live.indicatorText = `${result.passed ? "Ejercicio logrado" : "Intento terminado"} · Escucha ${getPromptNoteLabel()}…`;
        const ctx = ensureAudioCtx();
        if (ctx) {
          scheduleCurrentRefNotes(ctx, 0.25);
        }
        if (dom) {
          if (dom.goalBanner) dom.goalBanner.hidden = true;
          dom.phaseStatus.textContent = result.passed
            ? `Ejercicio logrado. ${progressionMessage} Sigue con ${currentExercise.label}.`
            : `Intento no logrado. ${progressionMessage}`;
          setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "ok", live.indicatorText);
        }
      }
    }

    function renderFeedback(result, diff, recordInfo) {
      if (!dom) return;
      dom.feedbackCard.hidden = false;
      const noteTxt = result.noteLabel || getPromptNoteLabel();
      dom.fbRow1.innerHTML = `
        <span class="air-fb-title">${result.exerciseLabel} · ${noteTxt} · «${result.vowel}» · ${diff.name}</span>
        <span class="air-fb-grade-pill">${renderGradeIconHTML(result.finalGrade)}</span>
      `;
      dom.fbSubgrades.innerHTML = `
        <span class="air-fb-subgrade-item">Altura ${renderGradeIconHTML(result.subGrades.pitch)} ${result.pitchInBandPct}%</span>
        <span class="air-fb-subgrade-item">Intensidad ${renderGradeIconHTML(result.subGrades.volume)} ${result.volInBandPct}%</span>
      `;
      dom.fbRow2.textContent = result.passed ? "Ejercicio logrado." : "Puedes volver a intentarlo.";
      if (dom.fbRow3) {
        dom.fbRow3.textContent = "";
        dom.fbRow3.hidden = true;
      }
    }

    function clearTimers() {
      if (introStartTimer) { window.clearTimeout(introStartTimer); introStartTimer = null; }
      phaseTimers.forEach((id) => window.clearTimeout(id));
      phaseTimers = [];
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = null; }
    }

    function stopListening() {
      if (live.listening && live.goalReached && live.holdSec >= getSweepDurationSec()) {
        completeHoldGoal(true);
      }
      clearTimers();
      stopScheduledAudio();
      live.listening = false;
      live.phase = "idle";
      live.goalReached = false;
      live.lastCents = null;
      releaseSharedMic(onAudioBlock);
      if (dom) {
        dom.curveCanvas.classList.remove("is-recording");
        dom.mainBtn.textContent = "Iniciar";
        dom.phaseStatus.textContent = "";
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "En pausa · Pulsa Iniciar");
      }
    }

    function buildChartRenderOpts(diff, isNoise, noiseBanner) {
      const isFree = isCurrentFreeVolume();
      const isVariableVol = isVariableVolumeLevel();

      let volOpts;
      if (isNoise) {
        volOpts = {
          compact: true,
          refDb: live.noiseSamplesDb.length ? calcMedian(live.noiseSamplesDb) : -55,
          tolDb: diff.dbTol,
          isFreeMode: true,
          label: "",
          noiseBanner,
        };
      } else if (isVariableVol) {
        const { loDb, hiDb, loKey, hiKey } = getDynamicBoundsDb();
        const midDb = (loDb + hiDb) / 2;
        const dbSpan = Math.max(6, Math.ceil((hiDb - loDb) / 2 + diff.dbTol + 2));
        const previewSec = getSweepDurationSec();
        volOpts = {
          compact: true,
          refDb: midDb,
          tolDb: diff.dbTol,
          dbSpan,
          variableBand: true,
          previewBandFn: (frac) => getTargetDbAtTime(frac * previewSec).targetDb,
          yAxisLabels: [
            { db: hiDb, text: hiKey, color: "#6ee7b7" },
            { db: loDb, text: loKey, color: "#6ee7b7" },
          ],
          label: "",
          noiseBanner: null,
        };
      } else {
        const refDb = isFree
          ? (live.freeRefDb !== null ? live.freeRefDb : live.lastFreeRefDb)
          : getTargetDb(activeSubDyn);
        volOpts = {
          compact: true,
          refDb,
          tolDb: diff.dbTol,
          isFreeMode: isFree,
          label: "",
          noiseBanner: null,
        };
      }

      let pitchOpts;
      if (isVariablePitchLevel()) {
        const activeMidi = getTargetMidiAtTime(live.holdSec).targetMidi;
        pitchOpts = {
          hideTitle: true,
          noteLabel: getPromptNoteLabel(),
          tolCents: diff.centsTol,
          dualNotes: {
            noteA: currentTargetMidi,
            noteB: currentTargetMidi2,
            activeMidi,
            previewStepFn: (frac) => getTargetMidiAtTime(frac * getSweepDurationSec()).targetMidi,
          },
        };
      } else {
        pitchOpts = {
          hideTitle: true,
          noteLabel: midiToSolfeoWithOct(currentTargetMidi),
          tolCents: diff.centsTol,
        };
      }

      return { volOpts, pitchOpts };
    }

    function drawChartsSnapshot(isNoise = false, noiseBanner = null) {
      if (!dom) return;
      const diff = getDiff();
      const fixedSweep = isFixedSweepLevel();

      if (isNoise || !fixedSweep) {
        const { volOpts, pitchOpts } = buildChartRenderOpts(diff, isNoise, noiseBanner);
        drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, volOpts);
        if (fixedSweep) {
          // La gráfica de altura muestra el patrón de notas mientras se calibra el ruido.
          const totalSec = getSweepDurationSec();
          drawFixedPitchCanvas(dom.pitchCanvas, [], {
            totalSec,
            tolCents: diff.centsTol,
            targetMidi: currentTargetMidi,
            noteLabel: midiToSolfeoWithOct(currentTargetMidi),
            targetMidiAt: (t) => getTargetMidiAtTime(t).targetMidi,
            dualNotes: isVariablePitchLevel()
              ? { noteA: currentTargetMidi, noteB: currentTargetMidi2, activeMidi: currentTargetMidi }
              : null,
          });
        } else {
          drawScrollingPitchCanvas(dom.pitchCanvas, live.scrollBuffer, pitchOpts);
        }
      } else {
        const totalSec = getSweepDurationSec();
        const isVariableVol = isVariableVolumeLevel();
        let volOpts;
        if (isVariableVol) {
          const { loDb, hiDb, loKey, hiKey } = getDynamicBoundsDb();
          const midDb = (loDb + hiDb) / 2;
          const dbSpan = Math.max(6, Math.ceil((hiDb - loDb) / 2 + diff.dbTol + 2));
          volOpts = {
            totalSec,
            refDb: midDb,
            tolDb: diff.dbTol,
            dbSpan,
            targetDbAt: (t) => getTargetDbAtTime(t).targetDb,
            yAxisLabels: [
              { db: hiDb, text: hiKey, color: "#6ee7b7" },
              { db: loDb, text: loKey, color: "#6ee7b7" },
            ],
          };
        } else {
          const isFree = isCurrentFreeVolume();
          const refDb = isFree
            ? (live.freeRefDb !== null ? live.freeRefDb : live.lastFreeRefDb)
            : getTargetDb(activeSubDyn);
          volOpts = {
            totalSec,
            refDb,
            tolDb: diff.dbTol,
            dbSpan: 5,
            targetDbAt: () => refDb,
          };
        }
        drawFixedVolumeCanvas(dom.curveCanvas, live.holdFrames, volOpts);

        const activeMidi = getTargetMidiAtTime(live.holdSec).targetMidi;
        drawFixedPitchCanvas(dom.pitchCanvas, live.holdFrames, {
          totalSec,
          tolCents: diff.centsTol,
          targetMidi: currentTargetMidi,
          noteLabel: midiToSolfeoWithOct(currentTargetMidi),
          targetMidiAt: (t) => getTargetMidiAtTime(t).targetMidi,
          dualNotes: isVariablePitchLevel()
            ? { noteA: currentTargetMidi, noteB: currentTargetMidi2, activeMidi }
            : null,
        });
      }

      if (dom.volBarTitle) {
        dom.volBarTitle.textContent = `Intensidad · ${getActiveDynamicSymbol()}`;
      }
      if (dom.pitchBarTitle) {
        dom.pitchBarTitle.textContent = `Altura · ${getPromptNoteLabel()}`;
      }
    }

    async function startListening() {
      if (live.listening) {
        stopListening();
        return;
      }
      if (!dom) return;

      const micOk = await ensureMicFor(onAudioBlock);
      if (!micOk) {
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "bad", "Permite el acceso al micrófono");
        return;
      }

      live.listening = true;
      live.phase = "ref";
      live.noiseSamplesDb = [];
      live.sampleAccum = [];
      live.rawDbWindow = [];
      live.scrollBuffer = [];
      if (dom.goalBanner) dom.goalBanner.hidden = true;
      resetHold("", "warn", `Escucha la referencia (${getPromptNoteLabel()})…`);
      dom.mainBtn.textContent = "Detener";
      dom.curveCanvas.classList.add("is-recording");

      const ctx = ensureAudioCtx();
      const refMs = scheduleCurrentRefNotes(ctx, 0.03);

      phaseTimers.push(
        window.setTimeout(() => {
          if (!live.listening) return;
          live.phase = "noise";
          live.noiseEndMs = Date.now() + Math.round(NOISE_CALIBRATION_SEC * 1000);
          live.noiseSamplesDb = [];
          live.indicatorState = "warn";
          live.indicatorText = `Midiendo ruido de fondo (${fmtNum(NOISE_CALIBRATION_SEC, 1)} s)…`;
        }, refMs)
      );

      phaseTimers.push(
        window.setTimeout(() => {
          if (!live.listening) return;
          live.noiseFloorDb = computeNoiseFloorDb(live.noiseSamplesDb);
          live.silenceThresholdDb = live.noiseFloorDb + 4.5;
          live.phase = "listening";
          live.indicatorState = "idle";
          live.indicatorText = `Canta ${getPromptNoteLabel()} · ${getActiveDynamicSymbol()}`;
        }, refMs + Math.round(NOISE_CALIBRATION_SEC * 1000))
      );

      function loop() {
        if (!live.listening) return;
        const isNoise = live.phase === "noise";
        let noiseBanner = null;
        if (isNoise) {
          const remSec = Math.max(0, (live.noiseEndMs - Date.now()) / 1000);
          noiseBanner = `Midiendo ruido de fondo · ${fmtNum(remSec, 1)} s`;
          live.indicatorText = `Midiendo ruido de fondo (${fmtNum(remSec, 1)} s)…`;
        }
        drawChartsSnapshot(isNoise, noiseBanner);

        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, null, live.indicatorState, live.indicatorText);
        animRafId = requestAnimationFrame(loop);
      }
      animRafId = requestAnimationFrame(loop);
    }

    /* ---- Calibración de 3 pasos (pp / mf / f) ---- */
    const CAL_STEPS = [
      { key: "pp", title: "Paso 1/3 · Pianissimo (pp)", desc: "A unos 20 cm del micrófono, canta «aaa» durante 3 s lo más suave posible con voz." },
      { key: "mf", title: "Paso 2/3 · Mezzo forte (mf)", desc: "Canta «aaa» durante 3 s a intensidad normal de conversación clara." },
      { key: "f", title: "Paso 3/3 · Forte (f)", desc: "Canta «aaa» durante 3 s lo más fuerte posible sin gritar ni forzar." },
    ];
    const cal = { active: false, stepIdx: 0, samplesDb: [], startMs: 0, recorded: {}, rafId: null, timerId: null };

    function onCalAudioBlock(buf) {
      let sumSq = 0;
      for (let i = 0; i < buf.length; i++) sumSq += buf[i] * buf[i];
      const db = 20 * Math.log10(Math.max(Math.sqrt(sumSq / buf.length), 1e-7));
      cal.samplesDb.push(db);
      if (dom && dom.calMeterFill) {
        dom.calMeterFill.style.width = `${Math.max(0, Math.min(100, ((db + 65) / 55) * 100)).toFixed(1)}%`;
      }
    }

    function updateCalBanner() {
      if (!dom) return;
      if (!calibration || !calibration.targets) {
        dom.calBanner.classList.add("is-warn");
        dom.calStatus.textContent = "Calibra tus intensidades (pp, mf, f) a ~20 cm del micrófono antes de practicar.";
        dom.openCalBtn.textContent = "Calibrar";
      } else if (!calibration.reliable) {
        dom.calBanner.classList.add("is-warn");
        dom.calStatus.textContent = "Calibración poco fiable (< 3 dB entre niveles consecutivos). Recalibra a ~20 cm.";
        dom.openCalBtn.textContent = "Recalibrar";
      } else {
        dom.calBanner.classList.remove("is-warn");
        const t = calibration.targets;
        dom.calStatus.textContent = `Calibrado (pp ${fmtNum(t.pp, 0)} · mf ${fmtNum(t.mf, 0)} · f ${fmtNum(t.f, 0)} dB). Recalibra si cambias micrófono o distancia.`;
        dom.openCalBtn.textContent = "Recalibrar";
      }
    }

    function updateCalModalUI() {
      if (!dom) return;
      const step = CAL_STEPS[cal.stepIdx] || CAL_STEPS[0];
      dom.calDesc.innerHTML = `<strong>${step.title}</strong><br>${step.desc}<br><span style="opacity:0.7;">Nota sugerida: ${midiToSolfeoWithOct(getMiddleCalibrationMidi())}</span>`;
      const parts = [];
      if (Number.isFinite(cal.recorded.pp)) parts.push(`pp: ${fmtNum(cal.recorded.pp, 1)} dB`);
      if (Number.isFinite(cal.recorded.mf)) parts.push(`mf: ${fmtNum(cal.recorded.mf, 1)} dB`);
      if (Number.isFinite(cal.recorded.f)) parts.push(`f: ${fmtNum(cal.recorded.f, 1)} dB`);

      if (calibration && calibration.targets && !parts.length) {
        const t = calibration.targets;
        dom.calSummary.textContent = `Actual: pp ${fmtNum(t.pp, 1)} · p ${fmtNum(t.p, 1)} · mp ${fmtNum(t.mp, 1)} · mf ${fmtNum(t.mf, 1)} · f ${fmtNum(t.f, 1)} dB`;
      } else {
        dom.calSummary.textContent = parts.length
          ? `Registrado: ${parts.join(" · ")}`
          : "Repite la calibración si cambias de micrófono, dispositivo o distancia.";
      }
      dom.calWarn.hidden = !(calibration && !calibration.reliable);
      if (!dom.calWarn.hidden) {
        dom.calWarn.textContent = "Calibración poco fiable: hay niveles consecutivos con menos de 3 dB de separación.";
      }
    }

    function openCalModal() {
      stopListening();
      cal.active = false;
      cal.stepIdx = 0;
      cal.recorded = {};
      dom.calMeterFill.style.width = "0%";
      dom.calProgFill.style.width = "0%";
      dom.calRecordBtn.disabled = false;
      dom.calRecordBtn.textContent = "Grabar paso (3 s)";
      updateCalModalUI();
      dom.calModal.classList.add("is-open");
    }

    function closeCalModal() {
      cal.active = false;
      if (cal.rafId) cancelAnimationFrame(cal.rafId);
      if (cal.timerId) window.clearTimeout(cal.timerId);
      releaseSharedMic(onCalAudioBlock);
      if (dom) dom.calModal.classList.remove("is-open");
    }

    async function recordCalStep() {
      if (cal.active || !dom) return;
      const micOk = await ensureMicFor(onCalAudioBlock);
      if (!micOk) {
        dom.calSummary.textContent = "Permite el acceso al micrófono para calibrar.";
        return;
      }
      const step = CAL_STEPS[cal.stepIdx];
      cal.samplesDb = [];
      cal.startMs = performance.now();
      cal.active = true;
      dom.calRecordBtn.disabled = true;
      dom.calRecordBtn.textContent = `Grabando ${step.key}…`;

      const durMs = 3000;
      function pLoop() {
        if (!cal.active) return;
        dom.calProgFill.style.width = `${Math.min(100, ((performance.now() - cal.startMs) / durMs) * 100).toFixed(1)}%`;
        cal.rafId = requestAnimationFrame(pLoop);
      }
      cal.rafId = requestAnimationFrame(pLoop);

      cal.timerId = window.setTimeout(() => {
        cal.active = false;
        if (cal.rafId) cancelAnimationFrame(cal.rafId);
        dom.calProgFill.style.width = "100%";
        const arr = cal.samplesDb;
        const s0 = Math.floor(arr.length * 0.18);
        const s1 = Math.max(s0 + 1, Math.floor(arr.length * 0.9));
        cal.recorded[step.key] = arr.slice(s0, s1).length ? calcMedian(arr.slice(s0, s1)) : -30;

        if (cal.stepIdx < CAL_STEPS.length - 1) {
          cal.stepIdx += 1;
          dom.calRecordBtn.disabled = false;
          dom.calRecordBtn.textContent = "Grabar siguiente (3 s)";
          updateCalModalUI();
        } else {
          calibration = computeTargetsFromCalibration(cal.recorded.pp, cal.recorded.mf, cal.recorded.f);
          saveAll();
          releaseSharedMic(onCalAudioBlock);
          cal.stepIdx = 0;
          dom.calRecordBtn.disabled = false;
          dom.calRecordBtn.textContent = "Recalibrar";
          updateCalModalUI();
          updateCalBanner();
          if (activeScreen === "play") {
            drawChartsSnapshot(false, null);
          }
          renderTutorStrip();
        }
      }, durMs);
    }

    function updateSummary() {
      const el = document.getElementById("mod-airvol-summary");
      if (!el) return;
      el.textContent = `Afinación e intensidad · ${AV_MODULES.length} módulos y ${AV_LEVELS.length} niveles`;
    }

    function updateHeaderTitle() {
      if (!dom || activeScreen !== "play") return;
      const module = AV_MODULES.find((item) => item.id === currentLevel.moduleId);
      dom.headerTitle.textContent = isProgressive
        ? "Progresivo · Nota e intensidad fijas"
        : `${module ? module.title : "Práctica"} · ${currentLevel.title}`;
    }

    function hidePlayTutorTip() {
      if (!dom || !dom.playTutorTip) return;
      dom.playTutorTip.hidden = true;
      dom.playTutorTip.innerHTML = "";
    }

    function maybeRenderPlayTutorMasteryTip(noteTxt, dynSym) {
      if (!dom || !dom.playTutorTip) return;
      if (!isCurrentExerciseMastered(currentLevel.id, noteTxt, dynSym)) {
        hidePlayTutorTip();
        return;
      }
      const curIdx = AV_LEVELS.findIndex((l) => l.id === currentLevel.id);
      const nextLvl = AV_LEVELS[(curIdx + 1) % AV_LEVELS.length];
      const nextVol = normalizeVolModeForLevel(nextLvl.id, isCalibrated() ? "mix" : "free");
      const canSwitchLevel = curIdx < AV_LEVELS.length - 1;
      const tipText = canSwitchLevel
        ? `Ya dominas ${noteTxt} (${dynSym}) con 3 tomas seguidas de 2+ ticks. Te sugiero cambiar de nota o probar ${nextLvl.title}.`
        : `Ya dominas ${noteTxt} (${dynSym}) con 3 tomas seguidas de 2+ ticks. Te sugiero cambiar a otra nota o dinámica en los selectores.`;

      dom.playTutorTip.hidden = false;
      dom.playTutorTip.innerHTML = `
        <div class="tutor-strip-body">
          <svg class="tutor-avatar tutor-avatar--sm" viewBox="0 0 48 48" aria-hidden="true">
            <circle class="tutor-avatar-ring" cx="24" cy="24" r="22" />
            <circle class="tutor-avatar-ink" cx="21.5" cy="18.5" r="5.8" />
            <path class="tutor-avatar-smile" d="M19.4 20.1c.7.9 1.4 1.2 2.1 1.2s1.4-.3 2.1-1.2" />
            <path class="tutor-avatar-ink" d="M11.5 38.2c1.4-6.2 5.2-9.4 10-9.4s8.6 3.2 10 9.4" />
            <path class="tutor-avatar-accent" d="M33.5 14v8.2" />
            <path class="tutor-avatar-accent" d="M33.5 14l4-1.2v2.4l-4 1.2" />
            <circle class="tutor-avatar-accent-fill" cx="31.8" cy="22.6" r="1.9" />
          </svg>
          <div class="tutor-strip-copy">
            <span class="tutor-strip-tag">TUTOR · EJERCICIO DOMINADO</span>
            <p class="tutor-strip-text">${tipText}</p>
          </div>
        </div>
        <div class="air-tutor-strip-actions">
          <button type="button" class="air-tutor-apply-btn" data-av-next-suggestion>${canSwitchLevel ? `Ir a ${nextLvl.title}` : "Cambiar ejercicio"}</button>
        </div>
      `;
      const btn = dom.playTutorTip.querySelector("[data-av-next-suggestion]");
      if (btn) {
        btn.addEventListener("click", () => {
          if (canSwitchLevel) {
            openPlayScreen(nextLvl, false, { zone: currentZone, volMode: nextVol });
          } else {
            currentFixedNote = "random";
            settings.fixedNote = "random";
            resolveSubModesForNextTake();
            currentTargetMidi = pickNextNote();
            resolvePatternNotes();
            syncChartCombos();
            hidePlayTutorTip();
            updatePromptUI();
            drawChartsSnapshot(false, null);
            const ctx = ensureAudioCtx();
            if (ctx) scheduleCurrentRefNotes(ctx, 0.05);
          }
        });
      }
    }

    function updateDifficultyUI() {
      if (!dom) return;
      const diff = getDiff();
      updateDiffBarsEl(dom.diffBars, diff.id);
      updateDiffBarsEl(dom.playDiffBars, diff.id);
      if (dom.diffLabel) dom.diffLabel.textContent = diff.name;
    }

    function syncChartCombos() {
      if (!dom) return;
      if (dom.volSelect) {
        const volOpts = getVolOptionsForLevel(currentLevel.id);
        currentVolMode = normalizeVolModeForLevel(currentLevel.id, currentVolMode);
        dom.volSelect.innerHTML = volOpts
          .map((o) => `<option value="${o.id}">${o.label}</option>`)
          .join("");
        dom.volSelect.value = currentVolMode;
        dom.volSelect.hidden = !["reference", "pitch"].includes(currentLevel.moduleId);
      }
      if (dom.pitchSelect) {
        const zones = ["full", "low", "mid", "high"];
        dom.pitchSelect.innerHTML = zones
          .map((z) => `<option value="${z}">${getZoneLabel(z, true)}</option>`)
          .join("");
        dom.pitchSelect.value = currentZone;
      }
      if (dom.noteSelect) {
        const pool = getZoneNotes(currentZone);
        if (currentFixedNote !== "random" && !pool.includes(Number(currentFixedNote))) {
          currentFixedNote = "random";
          settings.fixedNote = "random";
        }
        dom.noteSelect.innerHTML =
          `<option value="random">Al azar</option>` +
          pool.map((m) => `<option value="${m}">${midiToSolfeoWithOct(m)}</option>`).join("");
        dom.noteSelect.value = String(currentFixedNote);
        dom.noteSelect.hidden = !["reference", "dynamics"].includes(currentLevel.moduleId);
      }
    }

    function renderTutorStrip() {
      if (!dom || !dom.tutorStrip) return;
      const sug = computeTutorSuggestion();
      activeVowel = sug.vowel;
      dom.tutorStrip.innerHTML = `
        <div class="tutor-strip-body">
          <svg class="tutor-avatar tutor-avatar--sm" viewBox="0 0 48 48" aria-hidden="true">
            <circle class="tutor-avatar-ring" cx="24" cy="24" r="22" />
            <circle class="tutor-avatar-ink" cx="21.5" cy="18.5" r="5.8" />
            <path class="tutor-avatar-smile" d="M19.4 20.1c.7.9 1.4 1.2 2.1 1.2s1.4-.3 2.1-1.2" />
            <path class="tutor-avatar-ink" d="M11.5 38.2c1.4-6.2 5.2-9.4 10-9.4s8.6 3.2 10 9.4" />
            <path class="tutor-avatar-accent" d="M33.5 14v8.2" />
            <path class="tutor-avatar-accent" d="M33.5 14l4-1.2v2.4l-4 1.2" />
            <circle class="tutor-avatar-accent-fill" cx="31.8" cy="22.6" r="1.9" />
          </svg>
          <div class="tutor-strip-copy">
            <span class="tutor-strip-tag">TUTOR · SUGERENCIA DE HOY</span>
            <p class="tutor-strip-text">${sug.text}</p>
          </div>
        </div>
        <div class="air-tutor-strip-actions">
          <button type="button" class="air-tutor-apply-btn" data-av-apply-tutor>Practicar sugerencia</button>
        </div>
      `;
      const applyBtn = dom.tutorStrip.querySelector("[data-av-apply-tutor]");
      if (applyBtn) {
        applyBtn.addEventListener("click", () => {
          const lvl = AV_LEVELS.find((l) => l.id === sug.levelId) || AV_LEVELS[0];
          openPlayScreen(lvl, false, { vowel: sug.vowel, zone: sug.zone, volMode: sug.volMode });
        });
      }
    }

    function updatePromptUI() {
      if (!dom) return;
      if (dom.targetSymbol) dom.targetSymbol.textContent = currentLevel.symbol;
      const noteName = getPromptNoteLabel();
      let bodyText;
      if (currentLevel.moduleId === "reference") {
        bodyText = `Canta la vocal «${activeVowel.toUpperCase()}» en <strong>${noteName}</strong>, manteniendo una intensidad <strong>${getActiveDynamicSymbol()}</strong> estable. La nota se puede cambiar en el selector; practicarás cada dinámica como un ejercicio distinto.`;
      } else if (currentLevel.moduleId === "pitch") {
        bodyText = `Canta la vocal «${activeVowel.toUpperCase()}», pasando por <strong>${noteName}</strong> y manteniendo una intensidad <strong>${getActiveDynamicSymbol()}</strong> constante. Sigue el patrón completo.`;
      } else if (currentLevel.moduleId === "dynamics") {
        bodyText = `Canta la vocal «${activeVowel.toUpperCase()}» en <strong>${noteName}</strong>. Sigue el patrón <strong>${currentExercise.label}</strong>: ${getActiveDynamicSymbol()}. Mantén estable el primer tramo antes de variar.`;
      } else {
        bodyText = `Canta la vocal «${activeVowel.toUpperCase()}» siguiendo las notas <strong>${noteName}</strong> y las intensidades <strong>${getActiveDynamicSymbol()}</strong>. Sigue el patrón completo.`;
      }
      dom.targetSub.innerHTML = bodyText;
      if (dom.timerReadout) dom.timerReadout.textContent = "";
      if (dom.durIndicator) dom.durIndicator.textContent = "";
      updateDifficultyUI();
    }

    function checkHealthNotice() {
      if (window.TrinoUsage && window.TrinoUsage.updateVocalHealthBanners) {
        window.TrinoUsage.updateVocalHealthBanners();
        return;
      }
      if (!dom || !dom.healthBanner || healthDismissed) return;
      const sec = window.TrinoUsage && window.TrinoUsage.getTodayVocalSeconds ? window.TrinoUsage.getTodayVocalSeconds() : 0;
      dom.healthBanner.hidden = sec < HEALTH_NOTICE_SEC;
    }

    function renderLevelsList() {
      if (!dom) return;
      syncDay();
      updateCalBanner();
      renderTutorStrip();
      checkHealthNotice();
      updateDifficultyUI();

      dom.b2List.innerHTML = "";
      const heading = document.createElement("h3");
      heading.className = "iv-levels-section-title";
      heading.textContent = "Niveles";
      dom.b2List.appendChild(heading);

      AV_LEVELS.forEach((level) => {
        const row = document.createElement("div");
        const moduleIndex = AV_MODULES.findIndex((module) => module.id === level.moduleId);
        row.className = `iv-level-card-row iv-block-${moduleIndex + 1}`;
        row.innerHTML = `
          <button type="button" class="iv-level-card-main" data-av-dyn="${level.id}">
            <span class="iv-level-card-kicker">Nivel ${level.level}</span>
            <strong>${level.title}</strong>
          </button>
          <button type="button" class="iv-level-card-info" data-av-info="${level.id}" aria-label="Información ${level.title}">i</button>
        `;
        dom.b2List.appendChild(row);
      });
      dom.b2List.querySelectorAll("[data-av-dyn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lvl = AV_LEVELS.find((x) => x.id === btn.dataset.avDyn);
          if (lvl) openPlayScreen(lvl, false);
        });
      });
      dom.b2List.querySelectorAll("[data-av-info]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const lvl = AV_LEVELS.find((x) => x.id === btn.dataset.avInfo);
          if (lvl) openDynInfoModal(lvl);
        });
      });
    }

    function openModuleInfoModal() {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = "Práctica de Altura e Intensidad";
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>4 módulos · 9 niveles</h3>
          <p>${AV_MODULES.map((module) => `<strong>${module.title}:</strong> ${module.description}`).join("<br>")}</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Logros y errores</p>
          <p>Cada patrón logrado queda marcado en su nivel. Los errores se registran como intentos y puedes repetir el mismo patrón; no hay récord ni calificación por duración. Dificultad actual: <strong>${diff.name} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB · ±${diff.centsTol} cents)</strong>.</p>
        </div>
      `;
      dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-4";
    }

    function openDynInfoModal(levelObj) {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = levelObj.title;
      const moduleTitle = AV_MODULES.find((module) => module.id === levelObj.moduleId)?.title || levelObj.moduleId;
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>${moduleTitle} · Nivel ${levelObj.level}</h3>
          <p>${levelObj.desc}</p>
          <p>Variaciones: ${levelObj.patterns.map((pattern) => pattern.label).join(" · ")}.</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Tolerancia (${diff.name})</p>
          <p>Se evalúan por separado la altura (±${diff.centsTol} cents) y la intensidad (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB). Se registra el logro del ejercicio, no un tiempo récord.</p>
        </div>
      `;
      dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-4";
    }

    function setIntroGateVisible(visible) {
      if (!dom) return;
      dom.introGate.hidden = !visible;
      dom.exerciseStage.hidden = visible;
      if (visible && dom.introHide) dom.introHide.checked = false;
    }

    function showLevelsScreen() {
      activeScreen = "levels";
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
      stopListening();
      if (!dom) return;
      dom.levelsScreen.classList.add("is-active");
      dom.playScreen.classList.remove("is-active");
      dom.infoBtn.style.display = "flex";
      dom.headerTitle.textContent = "Práctica de Altura e Intensidad";
      const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
      if (introEl) introEl.hidden = !settings.showInstructions;
      dom.root.scrollTop = 0;
      renderLevelsList();
      updateSummary();
    }

    function openPlayScreen(levelObj, prog, preset = null) {
      activeScreen = "play";
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode("airvol");
      stopListening();
      currentLevel = levelObj || AV_LEVELS[0];
      currentExercise = chooseAVPattern(currentLevel);
      progressionStreak = 0;
      sameExerciseFails = 0;
      isProgressive = Boolean(prog);
      if (preset) {
        if (preset.vowel && AV_VOWELS.includes(preset.vowel)) activeVowel = preset.vowel;
        if (preset.zone && VALID_ZONES.has(preset.zone)) {
          currentZone = preset.zone;
          settings.heightZone = currentZone;
        }
        if (preset.volMode) {
          currentVolMode = normalizeVolModeForLevel(currentLevel.id, preset.volMode);
          settings.volMode = currentVolMode;
        }
        saveAll();
      } else {
        currentVolMode = normalizeVolModeForLevel(currentLevel.id, settings.volMode);
      }

      resolveSubModesForNextTake();
      currentTargetMidi = pickNextNote();
      resolvePatternNotes();

      if (!dom) return;
      dom.levelsScreen.classList.remove("is-active");
      dom.playScreen.className = "iv-screen is-active iv-theme-4";
      dom.infoBtn.style.display = "flex";
      dom.root.scrollTop = 0;

      live.holdFrames = [];
      live.scrollBuffer = [];
      live.freeRefDb = null;
      if (dom.goalBanner) dom.goalBanner.hidden = true;
      dom.feedbackCard.hidden = true;
      hidePlayTutorTip();
      if (dom.progressFill) dom.progressFill.style.width = "0%";
      dom.phaseStatus.textContent = "";
      setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "Pulsa Iniciar");

      syncChartCombos();
      updateHeaderTitle();
      updatePromptUI();

      if (settings.showInstructions) {
        dom.introText.textContent = `${currentLevel.title}: ${currentLevel.desc} Ejercicio actual: ${currentExercise.label}. El ejercicio dura 12 segundos; si fallas algún tramo, puedes repetirlo hasta lograrlo.`;
        setIntroGateVisible(true);
      } else {
        setIntroGateVisible(false);
        drawChartsSnapshot(false, null);
        requestAnimationFrame(() => drawChartsSnapshot(false, null));
      }
      renderLogsTable();
    }

    function syncSettingsUI() {
      if (!dom) return;
      dom.setDifficulty.value = String(settings.difficulty);
      dom.setTimbre.value = settings.timbre;
      dom.setVolume.value = String(settings.volume);
      dom.setVolumeVal.textContent = `${settings.volume}%`;
      dom.setShowInstructions.checked = Boolean(settings.showInstructions);
    }

    function renderLogsTable() {
      if (!dom || !dom.inlineLogsBody || !window.TrinoSessionLog) return;
      window.TrinoSessionLog.render({
        tbody: dom.inlineLogsBody,
        countEl: dom.inlineLogsCount,
        logs: dayLogs,
        todayKey: getBusinessDayKey(),
        emptyText: "Sin ejercicios registrados.",
        hasRegular: true,
        classify: (r) => window.TrinoSessionLog.classifyGrade(r.grade, r.correct),
        renderRow: (r, idx) => {
          const cls = r.correct ? "iv-log-ok" : "iv-log-bad";
          return `<tr>
            <td>${idx}</td>
            <td>${r.levelTitle || r.label}</td>
            <td>${r.exerciseLabel || "-"}</td>
            <td>${r.note || "-"}</td>
            <td>${r.difficulty || "-"}</td>
            <td class="${cls}">${renderLogGradeIconHTML(r.grade)}</td>
          </tr>`;
        },
        colspan: 6,
      });
    }

    function renderStats() {
      const selectEl = document.getElementById("stats-report-select");
      const containerEl = document.getElementById("stats-table-container");
      const footerEl = document.getElementById("stats-footer");
      if (!selectEl || !containerEl || !footerEl || selectEl.value !== "air_b2") return;

      const rowsHtml = AV_LEVELS.map((lvl) => {
        const recs = dayLogs.filter((r) => (r.levelId || r.dynId) === lvl.id || r.exerciseId === lvl.id);
        const passed = recs.filter((r) => r.correct).length;
        const failed = recs.filter((r) => !r.correct).length;
        return `<tr>
          <td><strong>${lvl.title}</strong></td>
          <td>${passed > 0 ? `<span class="stats-val-good">${passed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${failed > 0 ? `<span class="stats-val-bad">${failed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead><tr><th>Nivel</th><th>Aciertos</th><th>Fallos</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
      const ok = dayLogs.filter((r) => r.correct).length;
      if (dayLogs.length) {
        footerEl.innerHTML = `Altura e Intensidad: ${dayLogs.length} intento${dayLogs.length === 1 ? "" : "s"} (${ok} ejercicios logrados).${getLogPeriodLine(dayLogs)}`;
      } else {
        footerEl.textContent = "Sin intentos registrados en Altura e Intensidad aún.";
      }
    }

    function init() {
      const root = document.getElementById("airvol-module-root");
      if (!root) return;
      dom = {
        root,
        headerTitle: document.getElementById("av-header-title"),
        levelsScreen: document.getElementById("av-levels-screen"),
        healthBanner: document.getElementById("av-health-banner"),
        healthClose: document.getElementById("av-health-close"),
        diffBars: document.getElementById("av-diff-bars"),
        diffLabel: document.getElementById("av-diff-label"),
        playDiffBars: document.getElementById("av-play-diff-bars"),
        calBanner: document.getElementById("av-cal-banner"),
        calStatus: document.getElementById("av-cal-status"),
        openCalBtn: document.getElementById("av-open-cal-btn"),
        tutorStrip: document.getElementById("av-tutor-strip"),
        b2List: document.getElementById("av-b2-list"),
        playScreen: document.getElementById("av-play-screen"),
        introGate: document.getElementById("av-intro-gate"),
        introText: document.getElementById("av-intro-text"),
        introHide: document.getElementById("av-intro-hide"),
        introStart: document.getElementById("av-intro-start"),
        exerciseStage: document.getElementById("av-exercise-stage"),
        targetSymbol: document.getElementById("av-target-symbol"),
        targetSub: document.getElementById("av-target-sub"),
        liveIndicator: document.getElementById("av-live-indicator"),
        liveText: document.getElementById("av-live-text"),
        phaseStatus: document.getElementById("av-phase-status"),
        volBarTitle: document.getElementById("av-vol-bar-title"),
        volSelect: document.getElementById("av-vol-select"),
        pitchBarTitle: document.getElementById("av-pitch-bar-title"),
        pitchSelect: document.getElementById("av-pitch-select"),
        noteSelect: document.getElementById("av-note-select"),
        curveCanvas: document.getElementById("av-curve-canvas"),
        pitchCanvas: document.getElementById("av-pitch-canvas"),
        goalBanner: document.getElementById("av-goal-banner"),
        goalTicks: document.getElementById("av-goal-ticks"),
        goalMeta: document.getElementById("av-goal-meta"),
        goalNext: document.getElementById("av-goal-next"),
        continueBtn: document.getElementById("av-continue-btn"),
        feedbackCard: document.getElementById("av-feedback-card"),
        fbRow1: document.getElementById("av-fb-row1"),
        fbSubgrades: document.getElementById("av-fb-subgrades"),
        fbRow2: document.getElementById("av-fb-row2"),
        fbRow3: document.getElementById("av-fb-row3"),
        playTutorTip: document.getElementById("av-play-tutor-tip"),
        mainBtn: document.getElementById("av-main-btn"),
        refBtn: document.getElementById("av-ref-btn"),
        infoBtn: document.getElementById("av-info-btn"),
        infoModal: document.getElementById("av-info-modal"),
        infoTitle: document.getElementById("av-info-title"),
        infoBody: document.getElementById("av-info-body"),
        infoClose: document.getElementById("av-info-close"),
        settingsBtn: document.getElementById("av-settings-btn"),
        settingsModal: document.getElementById("av-settings-modal"),
        settingsClose: document.getElementById("av-settings-close"),
        settingsDone: document.getElementById("av-settings-done"),
        setDifficulty: document.getElementById("av-set-difficulty"),
        setTimbre: document.getElementById("av-set-timbre"),
        setVolume: document.getElementById("av-set-volume"),
        setVolumeVal: document.getElementById("av-set-volume-val"),
        settingsCalBtn: document.getElementById("av-settings-cal-btn"),
        setShowInstructions: document.getElementById("av-set-show-instructions"),
        calModal: document.getElementById("av-cal-modal"),
        calClose: document.getElementById("av-cal-close"),
        calDesc: document.getElementById("av-cal-desc"),
        calMeterFill: document.getElementById("av-cal-meter-fill"),
        calProgFill: document.getElementById("av-cal-prog-fill"),
        calSummary: document.getElementById("av-cal-summary"),
        calWarn: document.getElementById("av-cal-warn"),
        calRecordBtn: document.getElementById("av-cal-record-btn"),
        calRefBtn: document.getElementById("av-cal-ref-btn"),
        inlineLogsCount: document.getElementById("av-inline-logs-count"),
        inlineLogsBody: document.getElementById("av-inline-logs-body"),
      };

      if (dom.healthClose) {
        dom.healthClose.addEventListener("click", () => {
          healthDismissed = true;
          dom.healthBanner.hidden = true;
        });
      }

      if (dom.volSelect) {
        dom.volSelect.addEventListener("change", () => {
          currentVolMode = normalizeVolModeForLevel(currentLevel.id, dom.volSelect.value);
          settings.volMode = currentVolMode;
          saveAll();
          resolveSubModesForNextTake();
          hidePlayTutorTip();
          if (live.listening) {
            resetHold("", "idle", `Canta ${getPromptNoteLabel()} · ${getActiveDynamicSymbol()}`);
          }
          updatePromptUI();
          drawChartsSnapshot(false, null);
        });
      }

      if (dom.pitchSelect) {
        dom.pitchSelect.addEventListener("change", () => {
          const val = dom.pitchSelect.value;
          currentZone = VALID_ZONES.has(val) ? val : "mid";
          settings.heightZone = currentZone;
          currentFixedNote = "random";
          settings.fixedNote = "random";
          saveAll();
          syncChartCombos();
          currentTargetMidi = pickNextNote();
          resolvePatternNotes();
          hidePlayTutorTip();
          if (live.listening) {
            resetHold("", "idle", `Canta ${getPromptNoteLabel()} · ${getActiveDynamicSymbol()}`);
            const ctx = ensureAudioCtx();
            if (ctx) scheduleCurrentRefNotes(ctx, 0.05);
          }
          updatePromptUI();
          drawChartsSnapshot(false, null);
        });
      }

      if (dom.noteSelect) {
        dom.noteSelect.addEventListener("change", () => {
          const val = dom.noteSelect.value;
          currentFixedNote = val === "random" ? "random" : Number(val);
          settings.fixedNote = currentFixedNote;
          saveAll();
          currentTargetMidi = pickNextNote();
          resolvePatternNotes();
          hidePlayTutorTip();
          if (live.listening) {
            resetHold("", "idle", `Canta ${getPromptNoteLabel()} · ${getActiveDynamicSymbol()}`);
            const ctx = ensureAudioCtx();
            if (ctx) scheduleCurrentRefNotes(ctx, 0.05);
          }
          updatePromptUI();
          drawChartsSnapshot(false, null);
        });
      }

      dom.introStart.addEventListener("click", () => {
        if (dom.introHide.checked) {
          settings.showInstructions = false;
          saveAll();
          dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudioCtx();
        drawChartsSnapshot(false, null);
        if (introStartTimer) window.clearTimeout(introStartTimer);
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startListening();
        }, 2000);
      });

      dom.mainBtn.addEventListener("click", () => startListening());
      if (dom.continueBtn) {
        dom.continueBtn.addEventListener("click", () => startListening());
      }
      dom.refBtn.addEventListener("click", () => {
        const ctx = ensureAudioCtx();
        if (ctx) scheduleCurrentRefNotes(ctx, 0.02);
      });

      dom.infoBtn.addEventListener("click", () => {
        if (activeScreen === "levels") openModuleInfoModal();
        else openDynInfoModal(currentLevel);
      });
      dom.infoClose.addEventListener("click", () => dom.infoModal.classList.remove("is-open"));
      dom.infoModal.addEventListener("click", (e) => {
        if (e.target === dom.infoModal) dom.infoModal.classList.remove("is-open");
      });

      dom.settingsBtn.addEventListener("click", () => {
        syncSettingsUI();
        dom.settingsModal.classList.add("is-open");
      });
      const closeSettings = () => dom.settingsModal.classList.remove("is-open");
      dom.settingsClose.addEventListener("click", closeSettings);
      dom.settingsDone.addEventListener("click", closeSettings);
      dom.settingsModal.addEventListener("click", (e) => {
        if (e.target === dom.settingsModal) closeSettings();
      });

      dom.setDifficulty.addEventListener("change", () => {
        settings.difficulty = Math.max(1, Math.min(5, Math.round(Number(dom.setDifficulty.value) || 3)));
        saveAll();
        updatePromptUI();
        renderLevelsList();
        if (activeScreen === "play" && !live.listening) {
          drawChartsSnapshot(false, null);
        }
      });
      dom.setTimbre.addEventListener("change", () => {
        settings.timbre = dom.setTimbre.value;
        saveAll();
      });
      dom.setVolume.addEventListener("input", () => {
        settings.volume = Number(dom.setVolume.value);
        dom.setVolumeVal.textContent = `${settings.volume}%`;
        saveAll();
      });
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = dom.setShowInstructions.checked;
        saveAll();
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });

      dom.openCalBtn.addEventListener("click", openCalModal);
      dom.settingsCalBtn.addEventListener("click", () => {
        closeSettings();
        openCalModal();
      });
      dom.calClose.addEventListener("click", closeCalModal);
      dom.calModal.addEventListener("click", (e) => {
        if (e.target === dom.calModal) closeCalModal();
      });
      dom.calRecordBtn.addEventListener("click", recordCalStep);
      dom.calRefBtn.addEventListener("click", () => {
        const ctx = ensureAudioCtx();
        if (ctx) scheduleRefNote(ctx, getMiddleCalibrationMidi(), ctx.currentTime + 0.02, 1.5, settings.timbre, settings.volume);
      });

      const statsSelect = document.getElementById("stats-report-select");
      if (statsSelect) statsSelect.addEventListener("change", renderStats);

      showLevelsScreen();
      renderLogsTable();
      updateSummary();
    }

    return {
      init,
      onEnter() {
        showLevelsScreen();
        renderLogsTable();
      },
      onLeave() {
        stopListening();
        closeCalModal();
      },
      handleBack() {
        if (activeScreen === "play") {
          showLevelsScreen();
          return true;
        }
        return false;
      },
      renderStats,
      _test: {
        evaluateHold,
        computeTargetsFromCalibration,
        gradeByDurationAndPct,
        computeRecordInfo,
        computeTutorSuggestion,
        isLevelRecentlyMastered,
        isCurrentExerciseMastered,
        getZoneNotes,
        getTargetDbAtTime,
        getTargetMidiAtTime,
        gradeByPatternPct,
        makeAVExercise,
        AV_MODULES,
        DIFFICULTY_LEVELS,
        AV_LEVELS,
        B2_DYNAMICS,
        settings,
        progress,
      },
    };
  }

  /* ==================== EXPORTAR AMBOS MÓDULOS ==================== */
  window.TrinoAir = createPracticeVocalModule();
  window.TrinoAirVol = createToneVolumeModule();

  function initBoth() {
    window.TrinoAir.init();
    window.TrinoAirVol.init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBoth);
  } else {
    initBoth();
  }
})();
