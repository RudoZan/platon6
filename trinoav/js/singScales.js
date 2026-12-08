/* ==========================================================================
   TRINO AV — MÓDULO CANTAR ESCALAS (TrinoSingScales)
   8 niveles (Tríadas, Tríadas con Octava, Pedal de Tónica, Escalera Acumulativa,
   Escala Mayor, Escala Menor, Hanon 1, Hanon 2) dentro del rango vocal.
   Detección de voz en vivo nota por nota: colorea cada nota en el pentagrama
   (negro → verde afinado / naranjo casi / rojo desafinado o sin voz).
   ========================================================================== */
(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NOTE_LETTER_IDX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const IS_SHARP_SEMI = new Set([1, 3, 6, 8, 10]);
  const NATURAL_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);

  const SING_SCALE_LEVELS = [
    {
      id: 1,
      block: 1,
      group: "Bloque 1 · Tríadas",
      title: "1 · Tríadas",
      shortTitle: "Tríadas",
      desc: "Do Mi Sol Mi Do",
      fullDesc: "Arpegio de tríada mayor subiendo y bajando por tónicas naturales dentro de tu rango vocal.",
      spanSemitones: 7,
    },
    {
      id: 2,
      block: 1,
      group: "Bloque 1 · Tríadas",
      title: "2 · Tríadas con Octava",
      shortTitle: "Tríadas + 8ª",
      desc: "Do Mi Sol Do' Sol Mi Do",
      fullDesc: "Arpegio de tríada mayor extendido hasta la octava superior y de vuelta a la tónica.",
      spanSemitones: 12,
    },
    {
      id: 3,
      block: 2,
      group: "Bloque 2 · Flexibilidad",
      title: "3 · Pedal de Tónica",
      shortTitle: "Pedal tónica",
      desc: "Do Re Do Mi Do Fa Do Sol...",
      fullDesc: "Alterna cada grado de la escala con la tónica (ascendente) y luego con la octava (descendente).",
      spanSemitones: 12,
    },
    {
      id: 4,
      block: 2,
      group: "Bloque 2 · Flexibilidad",
      title: "4 · Escalera Acumulativa",
      shortTitle: "Escalera",
      desc: "Do Re · Do Re Mi · Do Re Mi Fa...",
      fullDesc: "Sub-frases progresivas de 7 escalones que añaden un grado cada vez, subiendo desde la tónica y bajando desde la octava.",
      spanSemitones: 12,
    },
    {
      id: 5,
      block: 3,
      group: "Bloque 3 · Escalas",
      title: "5 · Escala Mayor",
      shortTitle: "Escala Mayor",
      desc: "Do Re Mi Fa Sol La Si Do",
      fullDesc: "Escala mayor completa ascendente y descendente en cada tónica natural de tu rango vocal.",
      spanSemitones: 12,
    },
    {
      id: 6,
      block: 3,
      group: "Bloque 3 · Escalas",
      title: "6 · Escala Menor",
      shortTitle: "Escala Menor",
      desc: "Do Re Mib Fa Sol Lab Sib Do",
      fullDesc: "Escala menor natural completa ascendente y descendente dentro de tu rango vocal.",
      spanSemitones: 12,
    },
    {
      id: 7,
      block: 4,
      group: "Bloque 4 · Patrones Hanon",
      title: "7 · Hanon 1",
      shortTitle: "Hanon 1",
      desc: "Patrón Hanon n.º 1",
      fullDesc: "Secuencia diatónica Hanon n.º 1 en Do mayor subiendo de Do a Do' y descendiendo de regreso.",
      spanSemitones: 9,
    },
    {
      id: 8,
      block: 4,
      group: "Bloque 4 · Patrones Hanon",
      title: "8 · Hanon 2",
      shortTitle: "Hanon 2",
      desc: "Patrón Hanon n.º 2",
      fullDesc: "Secuencia diatónica Hanon n.º 2 con salto de sexta ascendente y descendente en Do mayor.",
      spanSemitones: 9,
    },
  ];

  const STORAGE_KEYS = {
    settings: "trino_singscales_settings_v1",
    progress: "trino_singscales_progress_v1",
    logs: "trino_singscales_day_logs_v1",
  };

  const MAX_LOG_RECORDS = 500;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    bpm: 110,
    timbre: "piano",
    noteVolume: 70,
    onlyReferenceTone: false,
    detectVoice: true,
    echoCancellation: false,
    showInstructions: true,
  };

  const NOTE_COLOR_HEX = {
    pending: "#111827",
    active: "#0284c7",
    green: "#16a34a",
    orange: "#f59e0b",
    red: "#ef4444",
  };

  // Geometría del Gran Pentagrama en Canvas (referencia 440 × 235 px)
  const REF_W = 440;
  const REF_H = 235;
  const STEP_PX = 5;
  const Y_C4 = 114;
  const TREBLE_TOP = Y_C4 - 10 * STEP_PX; // 64
  const BASS_BOT = Y_C4 + 10 * STEP_PX; // 164
  const STAFF_LEFT = 4;
  const STAFF_RIGHT = REF_W - 4;
  const NOTES_LEFT = 54;
  const NOTES_RIGHT = REF_W - 24;

  const TREBLE_CLEF_D =
    "M11.8 73.2 Q11.8 69.7 12.9 66.8 Q13.9 63.9 15.7 61.4 Q17.5 58.9 19.9 56.7 Q22.3 54.5 25.1 52.3 Q24.5 49.0 24.4 45.2 Q24.4 38.8 26.4 34.8 Q28.4 30.7 31.7 30.7 Q34.1 30.7 35.5 33.3 Q37.0 35.9 37.0 40.9 Q37.0 47.3 33.7 51.8 Q32.6 53.3 31.2 54.8 Q29.8 56.3 28.0 57.8 Q28.7 61.6 29.4 65.8 Q34.0 65.8 36.8 68.6 Q39.7 71.5 39.7 76.2 Q39.7 80.0 37.9 82.7 Q36.0 85.4 33.0 86.7 Q33.3 89.0 33.5 91.0 Q33.6 93.0 33.6 94.9 Q33.6 99.8 31.4 102.0 Q29.1 104.2 25.4 104.2 Q21.7 104.2 19.6 102.1 Q17.4 99.9 17.4 97.4 Q17.4 95.2 18.6 93.8 Q19.9 92.4 21.9 92.4 Q24.0 92.4 25.1 93.7 Q26.2 94.9 26.2 96.8 Q26.2 97.8 25.9 98.6 Q25.5 99.4 24.8 100.0 Q24.1 100.5 23.2 100.6 Q22.3 100.8 21.3 100.6 Q22.6 102.4 25.5 102.4 Q28.7 102.4 30.3 100.5 Q32.0 98.6 32.0 94.9 Q32.0 93.2 31.8 91.3 Q31.6 89.4 31.3 87.2 Q29.6 87.6 27.7 87.6 Q24.3 87.6 21.4 86.7 Q18.5 85.8 16.4 83.9 Q14.2 82.1 13.0 79.4 Q11.8 76.7 11.8 73.2 Z M30.0 78.6 Q29.4 75.0 28.8 71.5 Q26.5 71.5 25.0 72.8 Q23.6 74.2 23.6 76.6 Q23.6 78.1 24.3 79.3 Q25.1 80.4 26.4 81.1 Q26.2 81.7 26.1 82.0 Q23.9 81.5 22.3 79.6 Q20.7 77.7 20.7 74.5 Q20.7 70.9 23.2 68.3 Q25.2 66.5 27.8 65.9 Q26.9 61.1 26.4 59.1 Q24.4 60.7 22.5 62.4 Q20.7 64.2 19.2 66.1 Q17.7 68.0 16.8 70.1 Q16.0 72.3 16.0 74.8 Q16.0 77.6 16.9 79.6 Q17.8 81.7 19.5 83.0 Q21.1 84.3 23.3 84.9 Q25.5 85.6 28.1 85.6 Q29.7 85.6 31.0 85.2 Q30.5 81.9 30.0 78.6 Z M26.9 51.1 Q30.7 48.3 32.4 45.6 Q34.2 42.9 34.2 40.1 Q34.2 38.7 33.5 37.7 Q32.9 36.7 31.7 36.7 Q29.4 36.7 28.0 40.0 Q26.6 43.1 26.6 47.8 Q26.6 49.3 26.9 51.1 Z M36.4 77.8 Q36.4 76.4 35.9 75.2 Q35.4 74.1 34.5 73.2 Q33.7 72.4 32.6 71.9 Q31.5 71.5 30.4 71.5 Q30.9 73.8 31.4 77.2 Q31.9 80.3 32.5 84.5 Q34.6 83.4 35.5 81.5 Q36.4 79.6 36.4 77.8 Z";
  const BASS_CLEF_D =
    "M21.7 127.2 Q24.2 127.2 26.3 128.2 Q28.3 129.1 29.8 130.7 Q31.3 132.3 32.0 134.5 Q32.8 136.8 32.8 139.4 Q32.8 141.3 32.5 143.0 Q32.2 144.8 31.5 146.4 Q30.9 148.0 30.0 149.5 Q29.1 151.0 28.1 152.4 Q27.1 153.6 25.8 154.7 Q24.6 155.8 23.2 156.8 Q21.9 157.7 20.5 158.5 Q19.1 159.3 17.8 159.8 Q16.5 160.4 15.5 160.7 Q14.4 161.0 13.7 161.0 Q13.1 161.0 13.1 160.5 Q13.1 160.3 13.3 160.1 Q13.6 160.0 13.9 159.8 Q17.5 158.3 20.3 156.0 Q23.2 153.6 25.1 150.5 Q26.4 148.2 27.2 145.6 Q27.9 143.0 27.9 140.0 Q27.9 137.9 27.4 136.0 Q26.9 134.1 26.0 132.6 Q25.0 131.2 23.6 130.3 Q22.2 129.5 20.4 129.5 Q19.5 129.5 18.6 129.8 Q17.7 130.0 17.0 130.6 Q16.2 131.1 15.7 131.9 Q15.2 132.7 15.2 133.7 Q15.6 133.5 16.2 133.4 Q16.7 133.3 17.5 133.3 Q18.4 133.3 19.1 133.6 Q19.9 133.9 20.5 134.5 Q21.1 135.0 21.4 135.9 Q21.7 136.7 21.7 137.8 Q21.7 140.0 20.4 141.2 Q19.1 142.4 16.9 142.4 Q15.8 142.4 14.9 142.1 Q13.9 141.7 13.2 141.0 Q12.5 140.3 12.1 139.2 Q11.6 138.0 11.6 136.6 Q11.6 134.7 12.4 133.0 Q13.1 131.3 14.5 130.0 Q15.8 128.7 17.7 128.0 Q19.5 127.2 21.7 127.2 Z M35.1 133.0 Q35.1 133.9 35.7 134.5 Q36.3 135.1 37.2 135.1 Q38.1 135.1 38.8 134.5 Q39.4 133.9 39.4 133.0 Q39.4 132.1 38.8 131.5 Q38.1 130.9 37.2 130.9 Q36.3 130.9 35.7 131.5 Q35.1 132.1 35.1 133.0 Z M35.1 143.0 Q35.1 143.9 35.7 144.5 Q36.3 145.1 37.2 145.1 Q38.1 145.1 38.8 144.5 Q39.4 143.9 39.4 143.0 Q39.4 142.1 38.8 141.5 Q38.1 140.9 37.2 140.9 Q36.3 140.9 35.7 141.5 Q35.1 142.1 35.1 143.0 Z";
  const trebleClefPath = typeof Path2D !== "undefined" ? new Path2D(TREBLE_CLEF_D) : null;
  const bassClefPath = typeof Path2D !== "undefined" ? new Path2D(BASS_CLEF_D) : null;

  /* ==================== HELPERS ==================== */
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

  function midiToStaffPos(midi) {
    const semi = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1;
    const diatonicAbs = oct * 7 + NOTE_LETTER_IDX[semi];
    const degree = diatonicAbs - 28; // Do4 = 0
    return {
      degree,
      isSharp: IS_SHARP_SEMI.has(semi),
      y: Y_C4 - degree * STEP_PX,
    };
  }

  function gradeToColorKey(grade) {
    if (grade === "admirable" || grade === "bueno" || grade === "aceptable") return "green";
    if (grade === "casi" || grade === "regular") return "orange";
    return "red";
  }

  /* ==================== PERSISTENCIA ==================== */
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

  const savedSettings = loadJSON(STORAGE_KEYS.settings, {});
  const settings = { ...DEFAULT_SETTINGS, ...savedSettings };
  settings.bpm = Math.max(40, Math.min(220, Math.round(Number(settings.bpm) || 110)));
  settings.noteVolume = Math.max(0, Math.min(100, Number(settings.noteVolume ?? 70)));
  settings.onlyReferenceTone = Boolean(settings.onlyReferenceTone);
  settings.detectVoice = settings.detectVoice !== false;
  settings.echoCancellation = Boolean(settings.echoCancellation);
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {} });
  if (!progress.stars) progress.stars = {};
  if (!Array.isArray(progress.pcStats) || progress.pcStats.length !== 12) {
    progress.pcStats = Array.from({ length: 12 }, () => [0, 0, 0]);
  }

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  // Migración única: resumir noteDetails heredados en progress.pcStats y compactar dayLogs
  (function migrateLegacyNoteDetails() {
    let migrated = false;
    for (const r of dayLogs) {
      if (!r || typeof r !== "object") continue;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!progress.pcStatsFirstDay || r.dayKey < progress.pcStatsFirstDay) progress.pcStatsFirstDay = r.dayKey;
        if (!progress.pcStatsLastDay || r.dayKey > progress.pcStatsLastDay) progress.pcStatsLastDay = r.dayKey;
      }
      if (Array.isArray(r.noteDetails)) {
        for (const nd of r.noteDetails) {
          if (!nd || typeof nd.midi !== "number") continue;
          const pc = ((nd.midi % 12) + 12) % 12;
          const bucket = progress.pcStats[pc];
          if (nd.color === "green") bucket[0] += 1;
          else if (nd.color === "orange") bucket[1] += 1;
          else bucket[2] += 1;
        }
        delete r.noteDetails;
        migrated = true;
      }
      if ("ts" in r) {
        delete r.ts;
        migrated = true;
      }
    }
    if (migrated) {
      saveJSON(STORAGE_KEYS.progress, progress);
      saveJSON(STORAGE_KEYS.logs, dayLogs);
    }
  })();

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("singscales", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
  }

  /* ==================== GENERACIÓN DE PASADAS (8 NIVELES DE TRINO) ==================== */
  function buildSingScalePasses(level, minMidi, maxMidi) {
    const range = getVocalRange();
    const lo = typeof minMidi === "number" ? minMidi : range.lowMidi;
    const hi = typeof maxMidi === "number" ? maxMidi : range.highMidi;
    const span = level?.spanSemitones || 12;

    const roots = [];
    for (let m = lo; m <= hi - span; m++) {
      if (NATURAL_PCS.has(((m % 12) + 12) % 12)) {
        roots.push(m);
      }
    }
    if (roots.length === 0) {
      roots.push(lo);
    }

    const passes = [];
    const addPass = (rootMidi, direction, intervals, subLabel = "") => {
      const midis = intervals
        .map((st) => rootMidi + st)
        .filter((m) => m >= lo && m <= hi);
      if (midis.length > 0) {
        passes.push({
          rootMidi,
          direction,
          subLabel,
          midis,
        });
      }
    };

    const upRoots = [...roots];
    const downRoots = roots.length > 1 ? [...roots].reverse() : [...roots];

    if (level.id === 1) {
      const pat = [0, 4, 7, 4, 0];
      upRoots.forEach((r) => addPass(r, "up", pat));
      downRoots.slice(roots.length > 1 ? 1 : 0).forEach((r) => addPass(r, "down", pat));
    } else if (level.id === 2) {
      const pat = [0, 4, 7, 12, 7, 4, 0];
      upRoots.forEach((r) => addPass(r, "up", pat));
      downRoots.slice(roots.length > 1 ? 1 : 0).forEach((r) => addPass(r, "down", pat));
    } else if (level.id === 3) {
      const upPat = [0, 2, 0, 4, 0, 5, 0, 7, 0, 9, 0, 11, 0, 12];
      const downPat = [12, 11, 12, 9, 12, 7, 12, 5, 12, 4, 12, 2, 12, 0];
      [...upRoots, ...downRoots.slice(1)].forEach((r) => {
        addPass(r, "up", upPat);
        addPass(r, "down", downPat);
      });
    } else if (level.id === 4) {
      const upSteps = [
        [0, 2, 0],
        [0, 2, 4, 2, 0],
        [0, 2, 4, 5, 4, 2, 0],
        [0, 2, 4, 5, 7, 5, 4, 2, 0],
        [0, 2, 4, 5, 7, 9, 7, 5, 4, 2, 0],
        [0, 2, 4, 5, 7, 9, 11, 9, 7, 5, 4, 2, 0],
        [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0],
      ];
      const downSteps = [
        [12, 11, 12],
        [12, 11, 9, 11, 12],
        [12, 11, 9, 7, 9, 11, 12],
        [12, 11, 9, 7, 5, 7, 9, 11, 12],
        [12, 11, 9, 7, 5, 4, 5, 7, 9, 11, 12],
        [12, 11, 9, 7, 5, 4, 2, 4, 5, 7, 9, 11, 12],
        [12, 11, 9, 7, 5, 4, 2, 0, 2, 4, 5, 7, 9, 11, 12],
      ];
      upRoots.forEach((r) => {
        upSteps.forEach((pat, idx) => addPass(r, "up", pat, `Escalón ${idx + 1}/7`));
      });
      downRoots.forEach((r) => {
        downSteps.forEach((pat, idx) => addPass(r, "down", pat, `Escalón ${idx + 1}/7`));
      });
    } else if (level.id === 5) {
      const pat = [0, 2, 4, 5, 7, 9, 11, 12, 11, 9, 7, 5, 4, 2, 0];
      upRoots.forEach((r) => addPass(r, "up", pat));
      downRoots.slice(roots.length > 1 ? 1 : 0).forEach((r) => addPass(r, "down", pat));
    } else if (level.id === 6) {
      const pat = [0, 2, 3, 5, 7, 8, 10, 12, 10, 8, 7, 5, 3, 2, 0];
      upRoots.forEach((r) => addPass(r, "up", pat));
      downRoots.slice(roots.length > 1 ? 1 : 0).forEach((r) => addPass(r, "down", pat));
    } else if (level.id === 7 || level.id === 8) {
      const diatonicMidis = [];
      for (let m = 24; m <= 96; m++) {
        if (NATURAL_PCS.has(((m % 12) + 12) % 12)) {
          diatonicMidis.push(m);
        }
      }
      const cCandidates = [36, 48, 60];
      let baseCMidi = cCandidates.find((c) => c >= lo && c + 21 <= hi);
      if (!baseCMidi) {
        baseCMidi = cCandidates.find((c) => c >= lo) || 48;
      }
      const startCIdx = Math.max(5, diatonicMidis.indexOf(baseCMidi));
      const upIndices = [0, 1, 2, 3, 4, 5, 6, 7].map((offset) => startCIdx + offset);
      const downIndices = [...upIndices].reverse();

      if (level.id === 7) {
        const steps = [0, 2, 3, 4, 5, 4, 3, 2];
        upIndices.forEach((i) => {
          const midis = steps.map((d) => diatonicMidis[i + d]).filter((m) => m !== undefined);
          if (midis.length) passes.push({ rootMidi: midis[0], direction: "up", subLabel: "", midis });
        });
        downIndices.forEach((i) => {
          const midis = steps.map((d) => diatonicMidis[i + d]).filter((m) => m !== undefined);
          if (midis.length) passes.push({ rootMidi: midis[0], direction: "down", subLabel: "", midis });
        });
      } else {
        const upSteps = [0, 2, 5, 4, 3, 4, 3, 2];
        const downSteps = [0, -2, -5, -4, -3, -4, -3, -2];
        upIndices.forEach((i) => {
          const midis = upSteps.map((d) => diatonicMidis[i + d]).filter((m) => m !== undefined);
          if (midis.length) passes.push({ rootMidi: midis[0], direction: "up", subLabel: "", midis });
        });
        downIndices.forEach((i) => {
          const midis = downSteps.map((d) => diatonicMidis[i + d]).filter((m) => m !== undefined);
          if (midis.length) passes.push({ rootMidi: midis[0], direction: "down", subLabel: "", midis });
        });
      }
    }

    return passes;
  }

  /* ==================== ESTADO DEL MÓDULO ==================== */
  let activeScreen = "levels";
  let activeLevel = SING_SCALE_LEVELS[0];
  let passes = [];
  let passIdx = 0;
  let noteIdx = -1;
  let isPlaying = false;
  let isPaused = false;
  let timers = [];
  let activeAudioNodes = [];
  let noteColors = []; // null | "green" | "orange" | "red"
  let noteRipples = [];
  let noteRippleRank = new Map(); // idx -> 1 ("bueno") | 2 ("admirable")
  let noteRippleRaf = null;

  function clearNoteRipples() {
    if (noteRippleRaf) {
      cancelAnimationFrame(noteRippleRaf);
      noteRippleRaf = null;
    }
    noteRipples = [];
    noteRippleRank = new Map();
  }

  function tickNoteRipples() {
    noteRippleRaf = null;
    const now = performance.now();
    noteRipples = noteRipples.filter((rp) => now - rp.startMs < rp.durMs);
    drawStaffCanvas();
    if (noteRipples.length > 0) {
      noteRippleRaf = requestAnimationFrame(tickNoteRipples);
    }
  }

  function triggerGradeRipple(idx, grade) {
    const rank = grade === "admirable" ? 2 : grade === "bueno" ? 1 : 0;
    if (rank <= 0) return;
    const prevRank = noteRippleRank.get(idx) || 0;
    if (rank <= prevRank) return;
    noteRippleRank.set(idx, rank);
    noteRipples.push({
      idx,
      tier: rank === 2 ? "admirable" : "bueno",
      startMs: performance.now(),
      durMs: rank === 2 ? 680 : 440,
    });
    if (!noteRippleRaf) {
      noteRippleRaf = requestAnimationFrame(tickNoteRipples);
    }
  }
  let noteWindows = []; // [{ idx, midi, startCtx, endCtx, frames: [] }]
  let lastPassSummary = "";

  // Audio y micrófono en tiempo real
  let audioCtx = null;
  let micStream = null;
  let micSource = null;
  let micProcessor = null;
  let micZeroGain = null;
  let micAecSetting = null;
  let captureActive = false;
  let ring2048 = new Float32Array(2048);
  let ringPos = 0;
  let sampleAccum = 0;
  let hopSamples = 882; // 20 ms a 44.1 kHz

  let dom = null;

  /* ==================== MOTOR DE AUDIO ==================== */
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

  function scheduleNoteTone(ctx, midi, startTime, durationSec, volumeScale = 1) {
    const vol = Math.max(0, Math.min(1, (settings.noteVolume / 100) * volumeScale)) * 0.38;
    if (vol <= 0.001) return;

    const freq = midiToFreq(midi);
    const timbre = settings.timbre;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    const stopAt = startTime + durationSec;

    if (timbre === "electric") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4200, freq * 7), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.2), stopAt);
      filter.connect(masterGain);

      [
        ["sine", 1, 0.75],
        ["triangle", 2, 0.28],
        ["sine", 3, 0.1],
      ].forEach(([type, mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol, startTime + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.5), Math.max(startTime + 0.02, stopAt - 0.04));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "organ") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5000, freq * 8), startTime);
      filter.connect(masterGain);
      [
        [1, 0.55],
        [2, 0.3],
        [3, 0.16],
        [4, 0.1],
      ].forEach(([mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.02, stopAt - 0.04));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "pure") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, startTime);
      o.connect(masterGain);
      o.start(startTime);
      o.stop(stopAt + 0.02);
      activeAudioNodes.push(o);
      masterGain.gain.linearRampToValueAtTime(vol * 0.9, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.9, Math.max(startTime + 0.02, stopAt - 0.04));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else {
      // Piano Synth
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(6200, freq * 9), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 2.5), stopAt);
      filter.connect(masterGain);

      [
        ["triangle", 1, 0.65],
        ["sine", 2, 0.26],
        ["sine", 3, 0.12],
      ].forEach(([type, mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol, startTime + 0.01);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.45), Math.max(startTime + 0.02, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playPreviewNote(midi) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    scheduleNoteTone(ctx, midi, ctx.currentTime + 0.01, 0.55, 1);
  }

  /* ==================== DETECCIÓN DE VOZ EN VIVO ==================== */
  function evaluateNoteFrames(rawFrames, targetMidi) {
    const engine = window.TrinoPitchEngine;
    if (!engine || !engine.analyzeNotePitch) {
      return { grade: "malo", color: "red", meanCents: null };
    }
    const cleaned = engine.despikeMidiFrames ? engine.despikeMidiFrames(rawFrames) : rawFrames;
    const analysis = engine.analyzeNotePitch(cleaned, targetMidi);
    const color = gradeToColorKey(analysis.grade);
    return {
      grade: analysis.grade,
      color,
      insufficientData: Boolean(analysis.insufficientData),
      meanCents: Number.isFinite(analysis.meanCents) ? Math.round(analysis.meanCents) : null,
    };
  }

  function processLivePitchSample(midiVal, frameCtxTime, hopSec) {
    if (!captureActive || !noteWindows.length) return;
    let countedVoice = false;
    for (let i = 0; i < noteWindows.length; i++) {
      const win = noteWindows[i];
      // Ventana con pequeño margen de ataque/cola (30 ms inicio, 45 ms final)
      if (frameCtxTime >= win.startCtx + 0.03 && frameCtxTime <= win.endCtx + 0.045) {
        if (!countedVoice && midiVal !== null && hopSec > 0 && window.TrinoUsage && window.TrinoUsage.recordSingingSeconds) {
          window.TrinoUsage.recordSingingSeconds(hopSec);
          countedVoice = true;
        }
        win.frames.push(midiVal);
        // Coloreado en vivo durante la nota cuando ya hay al menos 6 frames con voz
        if (noteIdx === i) {
          let voiced = 0;
          for (let k = 0; k < win.frames.length; k++) {
            if (win.frames[k] !== null) voiced++;
          }
          if (voiced >= 6) {
            const liveEval = evaluateNoteFrames(win.frames, win.midi);
            const prevColor = noteColors[i];
            if (prevColor !== liveEval.color) {
              noteColors[i] = liveEval.color;
              renderPassUi();
            }
          }
        }
      }
    }
  }

  async function ensureMicrophoneReady() {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (micStream && micStream.active && micProcessor && micAecSetting === settings.echoCancellation) {
      return true;
    }
    releaseMicrophone();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: settings.echoCancellation,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      micAecSetting = settings.echoCancellation;
      hopSamples = Math.max(128, Math.round(ctx.sampleRate * 0.02));
      ring2048 = new Float32Array(2048);
      ringPos = 0;
      sampleAccum = 0;

      micSource = ctx.createMediaStreamSource(micStream);
      micZeroGain = null;
      const linearBuf = new Float32Array(2048);

      micProcessor = await window.TrinoMicCapture.attach(ctx, micSource, {
        chunkSize: 2048,
        onChunk: (input, sampleSr, startTime, endTime) => {
          if (!captureActive || !audioCtx) return;
          const engine = window.TrinoPitchEngine;
          if (!engine || !engine.detectPitchYIN) return;

          const sr = sampleSr || audioCtx.sampleRate;
          const blockEndCtx = Number.isFinite(endTime) ? endTime : audioCtx.currentTime;
          const blockStartCtx = Number.isFinite(startTime) ? startTime : blockEndCtx - input.length / sr;

          for (let i = 0; i < input.length; i++) {
            ring2048[ringPos] = input[i];
            ringPos = (ringPos + 1) & 2047;
            sampleAccum++;

            if (sampleAccum >= hopSamples) {
              sampleAccum -= hopSamples;
              const part1 = 2048 - ringPos;
              linearBuf.set(ring2048.subarray(ringPos), 0);
              linearBuf.set(ring2048.subarray(0, ringPos), part1);

              const freq = engine.detectPitchYIN(linearBuf, sr);
              const midiVal = freq ? 69 + 12 * Math.log2(freq / 440) : null;
              const frameCtx = blockStartCtx + i / sr - 1024 / sr;
              processLivePitchSample(midiVal, frameCtx, hopSamples / sr);
            }
          }
        },
      });
      return true;
    } catch (_) {
      releaseMicrophone();
      return false;
    }
  }

  function releaseMicrophone() {
    captureActive = false;
    if (micProcessor) {
      try {
        micProcessor.disconnect();
      } catch (_) {}
      micProcessor = null;
    }
    if (micSource) {
      try {
        micSource.disconnect();
      } catch (_) {}
      micSource = null;
    }
    if (micZeroGain) {
      try {
        micZeroGain.disconnect();
      } catch (_) {}
      micZeroGain = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    micAecSetting = null;
  }

  /* ==================== PENTAGRAMA EN CANVAS ==================== */
  function getNoteX(idx, total) {
    if (total <= 1) return (NOTES_LEFT + NOTES_RIGHT) / 2;
    return NOTES_LEFT + (idx / (total - 1)) * (NOTES_RIGHT - NOTES_LEFT);
  }

  function drawQuarterNote(ctx, cx, midi, rx, ry, color, isActive) {
    const { degree, isSharp, y } = midiToStaffPos(midi);

    // Líneas adicionales
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1.1;
    if (degree === 0) {
      ctx.beginPath();
      ctx.moveTo(cx - rx - 3, Y_C4);
      ctx.lineTo(cx + rx + 3, Y_C4);
      ctx.stroke();
    } else if (degree >= 12) {
      for (let d = 12; d <= degree; d += 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - rx - 3, ly);
        ctx.lineTo(cx + rx + 3, ly);
        ctx.stroke();
      }
    } else if (degree <= -12) {
      for (let d = -12; d >= degree; d -= 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - rx - 3, ly);
        ctx.lineTo(cx + rx + 3, ly);
        ctx.stroke();
      }
    }

    // Halo celeste sobre la nota que suena en el pulso actual
    if (isActive) {
      ctx.save();
      ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
      ctx.beginPath();
      ctx.arc(cx, y, rx + 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sostenido a la izquierda
    if (isSharp) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = rx < 5.5 ? '700 10px "Times New Roman", Georgia, serif' : '700 13px "Times New Roman", Georgia, serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("♯", cx - rx - 1.5, y + 0.5);
      ctx.restore();
    }

    // Cabeza rellena inclinada
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate((-20 * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Plica
    const stemUp = (degree >= 0 && degree < 6) || degree <= -6;
    const stemX = stemUp ? cx + rx - 0.6 : cx - rx + 0.6;
    const stemY2 = stemUp ? y - 24 : y + 24;
    ctx.strokeStyle = color;
    ctx.lineWidth = isActive ? 1.9 : 1.25;
    ctx.beginPath();
    ctx.moveTo(stemX, y);
    ctx.lineTo(stemX, stemY2);
    ctx.stroke();
  }

  function drawStaffCanvas() {
    if (!dom || !dom.staffCanvas) return;
    const canvas = dom.staffCanvas;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(REF_W * dpr);
    const targetH = Math.round(REF_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fondo blanco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, REF_W, REF_H);

    // 10 líneas del Gran Pentagrama
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1;
    [10, 8, 6, 4, 2, -2, -4, -6, -8, -10].forEach((deg) => {
      const y = Y_C4 - deg * STEP_PX;
      ctx.beginPath();
      ctx.moveTo(STAFF_LEFT, y);
      ctx.lineTo(STAFF_RIGHT, y);
      ctx.stroke();
    });

    // Barras extremas
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(STAFF_LEFT, TREBLE_TOP);
    ctx.lineTo(STAFF_LEFT, BASS_BOT);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(STAFF_RIGHT, TREBLE_TOP);
    ctx.lineTo(STAFF_RIGHT, BASS_BOT);
    ctx.stroke();

    // Clave de Sol y Clave de Fa
    ctx.fillStyle = "#111827";
    if (trebleClefPath) {
      ctx.save();
      ctx.translate(7 - 11.8 * 0.92, Y_C4 - 4 * STEP_PX - 78 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(trebleClefPath);
      ctx.restore();
    }
    if (bassClefPath) {
      ctx.save();
      ctx.translate(7 - 11.6 * 0.92, Y_C4 + 4 * STEP_PX - 138 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(bassClefPath);
      ctx.restore();
    }

    // Notas de la pasada actual
    const pass = passes[passIdx] || null;
    const midis = pass ? pass.midis : [];
    const n = midis.length;
    if (n > 0) {
      const rx = n > 11 ? 4.4 : 5.6;
      const ry = n > 11 ? 3.3 : 4.2;

      const nowMs = performance.now();
      midis.forEach((midi, idx) => {
        const cx = getNoteX(idx, n);
        const isActive = idx === noteIdx;
        const evalColorKey = noteColors[idx] || null;

        let colorHex = NOTE_COLOR_HEX.pending;
        if (evalColorKey) {
          colorHex = NOTE_COLOR_HEX[evalColorKey] || NOTE_COLOR_HEX.pending;
        } else if (isActive) {
          colorHex = NOTE_COLOR_HEX.active;
        } else if (!settings.detectVoice && noteIdx > idx) {
          // Sin micrófono activo, comportamiento visual clásico de Trino
          colorHex = NOTE_COLOR_HEX.green;
        }

        // Destello expansivo en verde solo para notas cerradas en verde ("bueno" tenue y "admirable" notorio)
        if (evalColorKey === "green") {
          for (let rIdx = 0; rIdx < noteRipples.length; rIdx++) {
            const rp = noteRipples[rIdx];
            if (rp.idx !== idx) continue;
            const t = Math.min(1, Math.max(0, (nowMs - rp.startMs) / rp.durMs));
            if (t >= 1) continue;
            const easeOut = 1 - (1 - t) * (1 - t);
            const pos = midiToStaffPos(midi);
            ctx.save();
            if (rp.tier === "admirable") {
              const sc = 1 + 1.75 * easeOut;
              const alpha = 0.68 * Math.pow(1 - t, 1.35);
              ctx.globalAlpha = 0.45 * (1 - t);
              ctx.strokeStyle = NOTE_COLOR_HEX.green;
              ctx.lineWidth = 1.8 * (1 - t * 0.5);
              ctx.beginPath();
              ctx.arc(cx, pos.y, rx * (1.15 + 2.3 * easeOut), 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = alpha;
              ctx.translate(cx, pos.y);
              ctx.scale(sc, sc);
              ctx.translate(-cx, -pos.y);
              drawQuarterNote(ctx, cx, midi, rx, ry, NOTE_COLOR_HEX.green, false);
            } else {
              const sc = 1 + 0.85 * easeOut;
              const alpha = 0.42 * (1 - t);
              ctx.globalAlpha = alpha;
              ctx.translate(cx, pos.y);
              ctx.scale(sc, sc);
              ctx.translate(-cx, -pos.y);
              drawQuarterNote(ctx, cx, midi, rx, ry, NOTE_COLOR_HEX.green, false);
            }
            ctx.restore();
          }
        }

        drawQuarterNote(ctx, cx, midi, rx, ry, colorHex, isActive);
      });
    }

    // Indicador de BPM abajo a la izquierda (clicable para abrir configuración)
    const bpmY = REF_H - 5;
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '400 18px Georgia, "Times New Roman", serif';
    const noteSym = "♩";
    ctx.fillText(noteSym, 8, bpmY);
    const symW = ctx.measureText(noteSym).width;
    ctx.font = '600 10.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`= ${settings.bpm} BPM`, 8 + symW + 3, bpmY - 2);

    // Leyenda compacta de afinación abajo a la derecha cuando la detección está activa
    if (settings.detectVoice) {
      const legendY = REF_H - 9;
      const items = [
        { label: "Bien", color: NOTE_COLOR_HEX.green },
        { label: "Regular", color: NOTE_COLOR_HEX.orange },
        { label: "Fallida", color: NOTE_COLOR_HEX.red },
      ];
      ctx.font = '600 9.5px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      let xCursor = REF_W - 8;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const tw = ctx.measureText(it.label).width;
        xCursor -= tw;
        ctx.fillStyle = "#334155";
        ctx.fillText(it.label, xCursor, legendY);
        xCursor -= 10;
        ctx.fillStyle = it.color;
        ctx.beginPath();
        ctx.arc(xCursor + 3, legendY, 3.3, 0, Math.PI * 2);
        ctx.fill();
        xCursor -= 8;
      }
    }
  }

  function handleCanvasClick(e) {
    if (!dom || !dom.staffCanvas) return;
    const rect = dom.staffCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * REF_W;
    const y = ((e.clientY - rect.top) / rect.height) * REF_H;

    // Clic en la zona de BPM (esquina inferior izquierda) abre ventana rápida de BPM
    if (x <= 120 && y >= REF_H - 28) {
      if (isPlaying) stopPlayback(true);
      if (window.TrinoBpmModal) {
        window.TrinoBpmModal.open({
          title: "Cantar Escalas",
          value: settings.bpm,
          min: 40,
          max: 220,
          step: 2,
          onChange: (val) => {
            settings.bpm = val;
            if (dom.setBpm) dom.setBpm.value = String(val);
            if (dom.setBpmVal) dom.setBpmVal.textContent = `${val} BPM`;
            saveAllState();
            updateModulosSummary();
            renderPassUi();
          },
        });
      } else {
        openSettingsModal();
      }
      return;
    }

    if (isPlaying) return;
    const pass = passes[passIdx];
    if (!pass || !pass.midis.length) return;
    const n = pass.midis.length;
    for (let idx = 0; idx < n; idx++) {
      const cx = getNoteX(idx, n);
      const cy = midiToStaffPos(pass.midis[idx]).y;
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= 16 * 16) {
        playPreviewNote(pass.midis[idx]);
        return;
      }
    }
  }

  /* ==================== REPRODUCCIÓN Y EVALUACIÓN DE PASADAS ==================== */
  function stopPlayback(resetPause = true) {
    clearNoteRipples();
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    for (const node of activeAudioNodes) {
      try {
        if (node.stop) node.stop();
      } catch (_) {}
      try {
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    }
    activeAudioNodes = [];
    captureActive = false;
    isPlaying = false;
    if (resetPause) {
      isPaused = false;
    }
    noteIdx = -1;
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.remove("is-recording");
    }
  }

  function pausePlayback() {
    stopPlayback(false);
    isPaused = true;
    renderPassUi();
  }

  function finalizeNoteAt(idx) {
    const win = noteWindows[idx];
    if (!win) return;
    const res = evaluateNoteFrames(win.frames, win.midi);
    noteColors[idx] = res.color;
    triggerGradeRipple(idx, res.grade);
    renderPassUi();
  }

  function finalizePassAndLog(pass) {
    if (!settings.detectVoice || !pass || !pass.midis.length) return;
    let greenCount = 0;
    let orangeCount = 0;
    let redCount = 0;
    let insufficientCount = 0;

    for (let i = 0; i < pass.midis.length; i++) {
      const win = noteWindows[i];
      const res = win ? evaluateNoteFrames(win.frames, pass.midis[i]) : { color: "red", insufficientData: true, meanCents: null };
      noteColors[i] = res.color;
      triggerGradeRipple(i, res.grade);
      if (res.insufficientData) insufficientCount++;
      const pc = ((pass.midis[i] % 12) + 12) % 12;
      const pcBucket = progress.pcStats[pc];
      if (res.color === "green") {
        greenCount++;
        if (pcBucket) pcBucket[0] += 1;
      } else if (res.color === "orange") {
        orangeCount++;
        if (pcBucket) pcBucket[1] += 1;
      } else {
        redCount++;
        if (pcBucket) pcBucket[2] += 1;
      }
    }

    const total = pass.midis.length;
    const pct = Math.round((greenCount / total) * 100);
    const overallColor = pct >= 75 && redCount / total <= 0.15 ? "green" : pct >= 45 ? "orange" : "red";

    lastPassSummary =
      insufficientCount === total
        ? "Silencio o poca información en esta pasada."
        : `Bien: ${greenCount}/${total} (${pct}%) · Regular: ${orangeCount} · Fallida: ${redCount}`;

    const passDayKey = getBusinessDayKey();
    if (!progress.pcStatsFirstDay || passDayKey < progress.pcStatsFirstDay) progress.pcStatsFirstDay = passDayKey;
    if (!progress.pcStatsLastDay || passDayKey > progress.pcStatsLastDay) progress.pcStatsLastDay = passDayKey;

    const entry = {
      dayKey: passDayKey,
      levelId: activeLevel.id,
      rootMidi: pass.rootMidi,
      rootLabel: midiToSolfeoWithOct(pass.rootMidi),
      direction: pass.direction,
      bpm: settings.bpm,
      totalNotes: total,
      greenCount,
      orangeCount,
      redCount,
      pct,
      overallColor,
    };
    dayLogs.push(entry);

    // Actualizar estrellas del nivel
    const curStars = progress.stars[activeLevel.id] || 0;
    let earned = curStars;
    if (pct >= 90) earned = Math.max(earned, 3);
    else if (pct >= 75) earned = Math.max(earned, 2);
    else if (pct >= 55) earned = Math.max(earned, 1);
    progress.stars[activeLevel.id] = earned;

    saveAllState();
    renderInlineLogs();
    updateModulosSummary();
    renderPassUi();
  }

  async function startPlayback() {
    if (!activeLevel) return;
    stopPlayback(false);
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    if (!passes.length) {
      passes = buildSingScalePasses(activeLevel);
    }
    if (passIdx >= passes.length) {
      passIdx = 0;
    }

    if (settings.detectVoice) {
      const micOk = await ensureMicrophoneReady();
      if (!micOk && dom && dom.detailLine) {
        dom.detailLine.textContent = "Sin acceso al micrófono: reproduciendo solo la guía.";
      }
    }

    isPlaying = true;
    isPaused = false;
    lastPassSummary = "";
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.add("is-recording");
    }
    renderPassUi();
    scheduleCurrentPass(false);
  }

  function scheduleCurrentPass(continueFromPrevious = false) {
    if (!isPlaying) return;
    const pass = passes[passIdx];
    if (!pass || !pass.midis.length) {
      stopPlayback(true);
      renderPassUi();
      return;
    }

    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const beatSec = 60 / Math.max(40, Math.min(220, settings.bpm || 110));
    const noteDur = beatSec * 0.9;
    const levelId = activeLevel.id;
    const nextPass = passes[passIdx + 1];
    const continuesToNext =
      levelId === 3 &&
      pass.direction === "up" &&
      nextPass &&
      nextPass.direction === "down" &&
      nextPass.rootMidi === pass.rootMidi;
    const hasRefTone = levelId >= 1 && levelId <= 6 && !continueFromPrevious;
    const scaleStartOffsetSec = continueFromPrevious ? 0 : hasRefTone ? beatSec * 3 : 0.1;
    const extendsFinalNote = levelId >= 1 && levelId <= 6 && !continuesToNext;
    const finalNoteDur = continuesToNext ? noteDur * 2 : extendsFinalNote ? beatSec * 1.9 : noteDur;
    const tailPauseSec = extendsFinalNote ? beatSec * 1.1 : continuesToNext ? beatSec * 1.2 : 0.25;
    const scheduleLeadSec = 0.04;
    const audioStartTime = ctx.currentTime + scheduleLeadSec;

    // Reiniciar colores y ventanas de evaluación para la pasada
    clearNoteRipples();
    noteColors = new Array(pass.midis.length).fill(null);
    noteWindows = pass.midis.map((midi, idx) => {
      const isLast = idx === pass.midis.length - 1;
      const dur = isLast ? finalNoteDur : noteDur;
      const startCtx = audioStartTime + scaleStartOffsetSec + idx * beatSec;
      return {
        idx,
        midi,
        startCtx,
        endCtx: startCtx + dur,
        frames: [],
      };
    });

    if (settings.detectVoice && micProcessor) {
      captureActive = true;
    }

    // Tónica de referencia (niveles 1..6)
    if (hasRefTone) {
      scheduleNoteTone(ctx, pass.midis[0], audioStartTime, beatSec * 1.9, 1);
    }

    // Programar notas de la escala y timers de UI / cierre de nota
    pass.midis.forEach((midi, idx) => {
      const isLast = idx === pass.midis.length - 1;
      const dur = isLast ? finalNoteDur : noteDur;
      const noteOffsetSec = scaleStartOffsetSec + idx * beatSec;

      if (!settings.onlyReferenceTone) {
        scheduleNoteTone(ctx, midi, audioStartTime + noteOffsetSec, dur, 1);
      } else if (idx === 0 && !hasRefTone) {
        // En Hanon con "solo tónica de referencia", dar al menos la primera nota de cada pasada
        scheduleNoteTone(ctx, midi, audioStartTime + noteOffsetSec, dur, 0.85);
      }

      const startTimer = window.setTimeout(() => {
        if (!isPlaying) return;
        noteIdx = idx;
        renderPassUi();
      }, Math.max(0, Math.round((scheduleLeadSec + noteOffsetSec) * 1000)));
      timers.push(startTimer);

      if (settings.detectVoice) {
        const evalDelayMs = Math.max(0, Math.round((scheduleLeadSec + noteOffsetSec + dur + 0.05) * 1000));
        const endTimer = window.setTimeout(() => {
          if (!isPlaying) return;
          finalizeNoteAt(idx);
        }, evalDelayMs);
        timers.push(endTimer);
      }
    });

    const lastNoteOffsetSec = scaleStartOffsetSec + (pass.midis.length - 1) * beatSec;
    const finishNotesSec = lastNoteOffsetSec + finalNoteDur + 0.08;
    const totalPassSec = lastNoteOffsetSec + finalNoteDur + tailPauseSec;

    // Registrar resumen de la pasada al terminar la última nota
    if (settings.detectVoice) {
      const logTimer = window.setTimeout(() => {
        if (!isPlaying) return;
        captureActive = false;
        finalizePassAndLog(pass);
      }, Math.max(0, Math.round((scheduleLeadSec + finishNotesSec) * 1000)));
      timers.push(logTimer);
    }

    // Avanzar a la siguiente tónica/pasada
    const nextTimer = window.setTimeout(() => {
      if (!isPlaying) return;
      activeAudioNodes = [];
      if (passIdx + 1 < passes.length) {
        passIdx += 1;
        noteIdx = -1;
        noteColors = new Array(passes[passIdx].midis.length).fill(null);
        renderPassUi();
        scheduleCurrentPass(continuesToNext);
      } else {
        stopPlayback(true);
        passIdx = 0;
        noteColors = passes[0] ? new Array(passes[0].midis.length).fill(null) : [];
        renderPassUi();
      }
    }, Math.max(0, Math.round((scheduleLeadSec + totalPassSec) * 1000)));
    timers.push(nextTimer);
  }

  function advancePass(delta) {
    if (!passes.length) return;
    const wasPlaying = isPlaying;
    const wasPaused = isPaused;
    stopPlayback(!wasPaused);
    passIdx = Math.max(0, Math.min(passes.length - 1, passIdx + delta));
    noteColors = new Array(passes[passIdx].midis.length).fill(null);
    lastPassSummary = "";
    renderPassUi();
    if (wasPlaying) {
      startPlayback();
    }
  }

  /* ==================== INTERFAZ Y RENDERIZADO ==================== */
  function renderLevelsList() {
    if (!dom || !dom.levelsList) return;
    dom.levelsList.innerHTML = "";

    const sep = document.createElement("hr");
    sep.className = "iv-levels-sep";
    dom.levelsList.appendChild(sep);

    const heading = document.createElement("h3");
    heading.className = "iv-levels-section-title";
    heading.textContent = "Niveles";
    dom.levelsList.appendChild(heading);

    SING_SCALE_LEVELS.forEach((lvl) => {
      const cleanTitle = lvl.title.replace(/^\d+\s*·\s*/, "");

      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${lvl.block}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-ss-level="${lvl.id}">
          <span class="iv-level-card-kicker">Nivel ${lvl.id}</span>
          <strong>${cleanTitle}</strong>
          <span class="iv-level-card-sub">${lvl.desc}</span>
        </button>
        <button type="button" class="iv-level-card-info" data-ss-info="${lvl.id}" aria-label="Información de ${lvl.title}">i</button>
      `;
      dom.levelsList.appendChild(row);
    });
  }

  let headphonesTipDismissed = false;

  function renderPassUi() {
    if (!dom) return;
    const range = getVocalRange();
    const pass = passes[passIdx] || null;

    if (dom.rangeBadge) {
      dom.rangeBadge.textContent = `Rango: ${midiToSolfeoWithOct(range.lowMidi)} – ${midiToSolfeoWithOct(range.highMidi)}`;
    }
    if (dom.stepLabel && pass) {
      const dirArrow = pass.direction === "up" ? "↑ Subiendo" : "↓ Bajando";
      const subTxt = pass.subLabel ? ` · ${pass.subLabel}` : "";
      dom.stepLabel.textContent = `${dirArrow} · Tónica ${midiToSolfeoWithOct(pass.rootMidi)}${subTxt} (${passIdx + 1}/${passes.length})`;
    }
    if (dom.notesStrip && pass) {
      dom.notesStrip.innerHTML = pass.midis
        .map((m, i) => {
          const classes = ["ss-note-pill"];
          if (i === noteIdx) classes.push("is-active");
          const c = noteColors[i];
          if (c === "green") classes.push("is-green");
          else if (c === "orange") classes.push("is-orange");
          else if (c === "red") classes.push("is-red");
          else if (!settings.detectVoice && noteIdx > i) classes.push("is-green");
          return `<span class="${classes.join(" ")}">${midiToSolfeoWithOct(m)}</span>`;
        })
        .join("");
    }
    if (dom.toggleBtn) {
      dom.toggleBtn.textContent = isPlaying ? "Pausar" : isPaused ? "Reanudar" : "Comenzar";
    }
    if (dom.prevBtn) {
      dom.prevBtn.disabled = passIdx <= 0;
    }
    if (dom.nextBtn) {
      dom.nextBtn.disabled = passIdx >= Math.max(0, passes.length - 1);
    }
    if (dom.headphonesTip) {
      dom.headphonesTip.hidden = !settings.detectVoice || headphonesTipDismissed;
    }
    if (dom.detailLine) {
      if (lastPassSummary) {
        dom.detailLine.textContent = lastPassSummary;
      } else if (isPlaying) {
        dom.detailLine.textContent = settings.detectVoice
          ? "Canta siguiendo el pulso · cada nota cambia de color según tu afinación."
          : "Vocaliza siguiendo el pulso de la escala.";
      } else {
        dom.detailLine.textContent = `${settings.bpm} BPM · Toca una nota del pentagrama para escucharla o pulsa Comenzar.`;
      }
    }

    drawStaffCanvas();
  }

  function renderScaleGradeIconHTML(overallColor, pct) {
    const grade =
      overallColor === "green"
        ? pct >= 90
          ? "admirable"
          : pct >= 75
            ? "bueno"
            : "aceptable"
        : overallColor === "orange"
          ? "casi"
          : "malo";
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    const st = styleMap && styleMap[grade] ? styleMap[grade] : { svg: "✕", color: "#dc2626" };
    const label = `${pct}%`;
    return `<span class="log-grade-icon" style="color:${st.color};" title="${label}" aria-label="${label}">${st.svg}</span>`;
  }

  function renderInlineLogs() {
    if (!dom || !dom.inlineLogsBody || !window.TrinoSessionLog) return;
    window.TrinoSessionLog.render({
      tbody: dom.inlineLogsBody,
      countEl: dom.inlineLogsCount,
      logs: dayLogs,
      todayKey: getBusinessDayKey(),
      emptyText: "Sin pasadas evaluadas.",
      hasRegular: true,
      classify: (rec) => (rec.overallColor === "green" ? "good" : rec.overallColor === "orange" ? "regular" : "bad"),
      renderRow: (rec, num) => {
        const dir = rec.direction === "up" ? "↑" : "↓";
        const cls = rec.overallColor === "green" ? "iv-log-ok" : "iv-log-bad";
        return `<tr>
          <td>${num}</td>
          <td>N${rec.levelId}</td>
          <td>${dir} ${rec.rootLabel}</td>
          <td>${rec.bpm}</td>
          <td>${rec.greenCount}/${rec.totalNotes}</td>
          <td class="${cls}">${renderScaleGradeIconHTML(rec.overallColor, rec.pct)}</td>
        </tr>`;
      },
    });
  }

  function updateModulosSummary() {
    const el = document.getElementById("mod-singscales-summary");
    if (!el) return;
    el.textContent = `Vocalización de arpegios y escalas (${SING_SCALE_LEVELS.length} niveles)`;
  }

  function openLevel(levelId) {
    const lvl = SING_SCALE_LEVELS.find((l) => l.id === levelId) || SING_SCALE_LEVELS[0];
    stopPlayback(true);
    activeLevel = lvl;
    passes = buildSingScalePasses(lvl);
    passIdx = 0;
    noteIdx = -1;
    noteColors = passes[0] ? new Array(passes[0].midis.length).fill(null) : [];
    lastPassSummary = "";

    activeScreen = "play";
    if (dom) {
      dom.levelsScreen.classList.remove("is-active");
      dom.playScreen.classList.add("is-active");
      dom.headerTitle.textContent = lvl.title;

      if (settings.showInstructions && dom.introGate && dom.exerciseStage) {
        dom.introText.textContent =
          `${lvl.fullDesc} Usa audífonos para que la detección de voz en vivo coloree cada nota en verde (afinado), naranjo (casi) o rojo (desafinado) sin captar el sonido de los parlantes.`;
        dom.introHide.checked = false;
        dom.introGate.hidden = false;
        dom.exerciseStage.hidden = true;
      } else if (dom.introGate && dom.exerciseStage) {
        dom.introGate.hidden = true;
        dom.exerciseStage.hidden = false;
      }
    }

    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("singscales");
    renderPassUi();
    renderInlineLogs();
  }

  function showLevelsScreen() {
    stopPlayback(true);
    releaseMicrophone();
    activeScreen = "levels";
    if (dom) {
      dom.playScreen.classList.remove("is-active");
      dom.levelsScreen.classList.add("is-active");
      dom.headerTitle.textContent = "Cantar Escalas";
      const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
      if (introEl) introEl.hidden = !settings.showInstructions;
    }
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    renderLevelsList();
    updateModulosSummary();
  }

  /* ==================== MODALES (INFO Y CONFIGURACIÓN) ==================== */
  function openInfoModal(levelId = null) {
    if (!dom || !dom.infoModal) return;
    if (levelId) {
      const lvl = SING_SCALE_LEVELS.find((l) => l.id === levelId) || activeLevel;
      dom.infoTitle.textContent = lvl.title;
      dom.infoBody.innerHTML = `
        <p>${lvl.fullDesc}</p>
        <p><strong>Patrón:</strong> ${lvl.desc}</p>
        <p><strong>Colores en el pentagrama:</strong></p>
        <ul>
          <li><strong style="color:#16a34a;">Verde:</strong> nota afinada.</li>
          <li><strong style="color:#f59e0b;">Naranjo:</strong> ligeramente desviada (casi).</li>
          <li><strong style="color:#ef4444;">Rojo:</strong> desafinada o sin voz detectada.</li>
        </ul>
      `;
    } else {
      dom.infoTitle.textContent = "Cantar Escalas";
      dom.infoBody.innerHTML = `
        <p>Vocaliza escalas, arpegios y patrones Hanon dentro de tu rango vocal al ritmo del metrónomo.</p>
        <p>Mientras suena la escala, el micrófono detecta tu afinación nota por nota y colorea cada nota en el pentagrama: <strong style="color:#16a34a;">verde</strong> (afinado), <strong style="color:#f59e0b;">naranjo</strong> (casi) o <strong style="color:#ef4444;">rojo</strong> (desafinado / sin voz).</p>
        <p><strong>Recomendación:</strong> utiliza audífonos para evitar que el micrófono capte la guía. Si practicas con parlantes, activa <em>Cancelación de eco</em> o <em>Solo tónica de referencia</em> en Configuración.</p>
      `;
    }
    dom.infoModal.classList.add("is-open");
  }

  function closeInfoModal() {
    if (dom && dom.infoModal) dom.infoModal.classList.remove("is-open");
  }

  function syncSettingsUI() {
    if (!dom) return;
    dom.setBpm.value = String(settings.bpm);
    dom.setBpmVal.textContent = `${settings.bpm} BPM`;
    dom.setTimbre.value = settings.timbre;
    dom.setNoteVol.value = String(settings.noteVolume);
    dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
    dom.setOnlyRef.checked = settings.onlyReferenceTone;
    dom.setDetectVoice.checked = settings.detectVoice;
    dom.setEchoCancel.checked = settings.echoCancellation;
    dom.setShowInstructions.checked = settings.showInstructions;
  }

  function openSettingsModal() {
    if (!dom || !dom.settingsModal) return;
    if (isPlaying) pausePlayback();
    syncSettingsUI();
    dom.settingsModal.classList.add("is-open");
  }

  function closeSettingsModal() {
    if (dom && dom.settingsModal) dom.settingsModal.classList.remove("is-open");
    renderPassUi();
    updateModulosSummary();
  }

  /* ==================== ESTADÍSTICAS EN PROGRESO ==================== */
  function formatDayKeyDMY(dayKey) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayKey || ""));
    if (!m) return String(dayKey || "");
    return `${m[3]}/${m[2]}/${m[1]}`;
  }

  function getMinMaxDay(records) {
    let minDay = null;
    let maxDay = null;
    for (const r of records) {
      const dk = r && typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey) ? r.dayKey : null;
      if (!dk) continue;
      if (!minDay || dk < minDay) minDay = dk;
      if (!maxDay || dk > maxDay) maxDay = dk;
    }
    return { minDay, maxDay };
  }

  function renderStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const mode = selectEl.value;
    if (mode !== "singscales_levels" && mode !== "singscales_notes") return;

    const records = dayLogs;
    const range = getMinMaxDay(records);
    if (mode === "singscales_levels") {
      const byLvl = new Map();
      SING_SCALE_LEVELS.forEach((l) => {
        byLvl.set(l.id, { title: l.title, passes: 0, notes: 0, green: 0, orange: 0, red: 0 });
      });
      for (const r of records) {
        const b = byLvl.get(r.levelId);
        if (!b) continue;
        b.passes += 1;
        b.notes += r.totalNotes || 0;
        b.green += r.greenCount || 0;
        b.orange += r.orangeCount || 0;
        b.red += r.redCount || 0;
      }

      const rows = [...byLvl.values()]
        .map((b) => {
          const pctG = b.notes ? `${Math.round((b.green / b.notes) * 100)}%` : "—";
          const pctO = b.notes ? `${Math.round((b.orange / b.notes) * 100)}%` : "—";
          const pctR = b.notes ? `${Math.round((b.red / b.notes) * 100)}%` : "—";
          return `<tr>
            <td>${b.title}</td>
            <td>${b.passes}</td>
            <td>${b.notes}</td>
            <td style="color:#4ade80;">${pctG}</td>
            <td style="color:#fbbf24;">${pctO}</td>
            <td style="color:#f87171;">${pctR}</td>
          </tr>`;
        })
        .join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr><th>Nivel</th><th>Pas.</th><th>Notas</th><th>Bien</th><th>Regular</th><th>Fallido</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;

      const totNotes = records.reduce((s, r) => s + (r.totalNotes || 0), 0);
      const totGreen = records.reduce((s, r) => s + (r.greenCount || 0), 0);
      const gPct = totNotes ? Math.round((totGreen / totNotes) * 100) : 0;
      const periodLine =
        range.minDay && range.maxDay
          ? `<br>Durante el periodo del ${formatDayKeyDMY(range.minDay)} al ${formatDayKeyDMY(range.maxDay)}`
          : "";
      footerEl.innerHTML = `Pasadas evaluadas: <strong>${records.length}</strong> · Notas cantadas: <strong>${totNotes}</strong> · Bien afinadas: <strong>${gPct}%</strong>${periodLine}`;
      return;
    }

    // singscales_notes: desglose acumulado por nota (Do..Si) desde progress.pcStats
    const byPc = SOLFEO.map((name, pc) => {
      const triple = Array.isArray(progress.pcStats[pc]) ? progress.pcStats[pc] : [0, 0, 0];
      const green = Number(triple[0]) || 0;
      const orange = Number(triple[1]) || 0;
      const red = Number(triple[2]) || 0;
      return { name, total: green + orange + red, green, orange, red };
    });

    const rows = byPc
      .map((b) => {
        const pctG = b.total ? `${Math.round((b.green / b.total) * 100)}%` : "—";
        const pctO = b.total ? `${Math.round((b.orange / b.total) * 100)}%` : "—";
        const pctR = b.total ? `${Math.round((b.red / b.total) * 100)}%` : "—";
        return `<tr>
          <td>${b.name}</td>
          <td>${b.total}</td>
          <td style="color:#4ade80;">${pctG}</td>
          <td style="color:#fbbf24;">${pctO}</td>
          <td style="color:#f87171;">${pctR}</td>
        </tr>`;
      })
      .join("");

    containerEl.innerHTML = `<table class="stats-table">
      <thead>
        <tr><th>Nota</th><th>Cant.</th><th>Bien</th><th>Regular</th><th>Fallido</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;

    const tot = byPc.reduce((s, b) => s + b.total, 0);
    const totG = byPc.reduce((s, b) => s + b.green, 0);
    const noteMinDay = progress.pcStatsFirstDay || range.minDay;
    const noteMaxDay = progress.pcStatsLastDay || range.maxDay;
    const notePeriodLine =
      tot > 0 && noteMinDay && noteMaxDay
        ? `<br>Durante el periodo del ${formatDayKeyDMY(noteMinDay)} al ${formatDayKeyDMY(noteMaxDay)}`
        : "";
    footerEl.innerHTML = `Total notas registradas: <strong>${tot}</strong> · Bien: <strong>${tot ? Math.round((totG / tot) * 100) : 0}%</strong>${notePeriodLine}`;
  }

  /* ==================== INICIALIZACIÓN Y CICLO DE VIDA ==================== */
  function init() {
    const root = document.getElementById("singscales-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("ss-header-title"),
      infoBtn: document.getElementById("ss-info-btn"),
      settingsBtn: document.getElementById("ss-settings-btn"),
      levelsScreen: document.getElementById("ss-levels-screen"),
      playScreen: document.getElementById("ss-play-screen"),
      levelsList: document.getElementById("ss-levels-list"),
      introGate: document.getElementById("ss-intro-gate"),
      introText: document.getElementById("ss-intro-text"),
      introHide: document.getElementById("ss-intro-hide"),
      introStart: document.getElementById("ss-intro-start"),
      exerciseStage: document.getElementById("ss-exercise-stage"),
      headphonesTip: document.getElementById("ss-headphones-tip"),
      headphonesTipClose: document.getElementById("ss-headphones-tip-close"),
      stepLabel: document.getElementById("ss-step-label"),
      rangeBadge: document.getElementById("ss-range-badge"),
      staffCanvas: document.getElementById("ss-staff-canvas"),
      notesStrip: document.getElementById("ss-notes-strip"),
      detailLine: document.getElementById("ss-detail-line"),
      prevBtn: document.getElementById("ss-prev-btn"),
      nextBtn: document.getElementById("ss-next-btn"),
      toggleBtn: document.getElementById("ss-toggle-btn"),
      inlineLogsCount: document.getElementById("ss-inline-logs-count"),
      inlineLogsBody: document.getElementById("ss-inline-logs-body"),
      infoModal: document.getElementById("ss-info-modal"),
      infoTitle: document.getElementById("ss-info-title"),
      infoBody: document.getElementById("ss-info-body"),
      infoClose: document.getElementById("ss-info-close"),
      settingsModal: document.getElementById("ss-settings-modal"),
      settingsClose: document.getElementById("ss-settings-close"),
      settingsDone: document.getElementById("ss-settings-done"),
      setBpm: document.getElementById("ss-set-bpm"),
      setBpmVal: document.getElementById("ss-set-bpm-val"),
      setTimbre: document.getElementById("ss-set-timbre"),
      setNoteVol: document.getElementById("ss-set-note-vol"),
      setNoteVolVal: document.getElementById("ss-set-note-vol-val"),
      setOnlyRef: document.getElementById("ss-set-only-ref"),
      setDetectVoice: document.getElementById("ss-set-detect-voice"),
      setEchoCancel: document.getElementById("ss-set-echo-cancel"),
      setShowInstructions: document.getElementById("ss-set-show-instructions"),
    };

    dom.levelsList.addEventListener("click", (e) => {
      const infoBtn = e.target.closest("[data-ss-info]");
      if (infoBtn) {
        openInfoModal(Number(infoBtn.getAttribute("data-ss-info")));
        return;
      }
      const cardBtn = e.target.closest("[data-ss-level]");
      if (cardBtn) {
        openLevel(Number(cardBtn.getAttribute("data-ss-level")));
      }
    });

    if (dom.headphonesTipClose && dom.headphonesTip) {
      dom.headphonesTipClose.addEventListener("click", () => {
        headphonesTipDismissed = true;
        dom.headphonesTip.hidden = true;
      });
    }

    if (dom.introStart) {
      dom.introStart.addEventListener("click", () => {
        if (dom.introHide && dom.introHide.checked) {
          settings.showInstructions = false;
          saveAllState();
        }
        dom.introGate.hidden = true;
        dom.exerciseStage.hidden = false;
        renderPassUi();
      });
    }

    if (dom.toggleBtn) {
      dom.toggleBtn.addEventListener("click", () => {
        if (isPlaying) pausePlayback();
        else startPlayback();
      });
    }
    if (dom.prevBtn) dom.prevBtn.addEventListener("click", () => advancePass(-1));
    if (dom.nextBtn) dom.nextBtn.addEventListener("click", () => advancePass(1));
    if (dom.staffCanvas) dom.staffCanvas.addEventListener("click", handleCanvasClick);

    if (dom.infoBtn) {
      dom.infoBtn.addEventListener("click", () => {
        openInfoModal(activeScreen === "play" ? activeLevel.id : null);
      });
    }
    if (dom.infoClose) dom.infoClose.addEventListener("click", closeInfoModal);
    if (dom.infoModal) {
      dom.infoModal.addEventListener("click", (e) => {
        if (e.target === dom.infoModal) closeInfoModal();
      });
    }

    if (dom.settingsBtn) dom.settingsBtn.addEventListener("click", openSettingsModal);
    if (dom.settingsClose) dom.settingsClose.addEventListener("click", closeSettingsModal);
    if (dom.settingsDone) dom.settingsDone.addEventListener("click", closeSettingsModal);
    if (dom.settingsModal) {
      dom.settingsModal.addEventListener("click", (e) => {
        if (e.target === dom.settingsModal) closeSettingsModal();
      });
    }

    if (dom.setBpm) {
      dom.setBpm.addEventListener("input", () => {
        settings.bpm = Math.max(40, Math.min(220, Math.round(Number(dom.setBpm.value) || 110)));
        dom.setBpmVal.textContent = `${settings.bpm} BPM`;
        saveAllState();
        renderPassUi();
      });
    }
    if (dom.setTimbre) {
      dom.setTimbre.addEventListener("change", () => {
        if (VALID_TIMBRES.has(dom.setTimbre.value)) {
          settings.timbre = dom.setTimbre.value;
          saveAllState();
        }
      });
    }
    if (dom.setNoteVol) {
      dom.setNoteVol.addEventListener("input", () => {
        settings.noteVolume = Math.max(0, Math.min(100, Number(dom.setNoteVol.value) || 0));
        dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
        saveAllState();
      });
    }
    if (dom.setOnlyRef) {
      dom.setOnlyRef.addEventListener("change", () => {
        settings.onlyReferenceTone = Boolean(dom.setOnlyRef.checked);
        saveAllState();
      });
    }
    if (dom.setDetectVoice) {
      dom.setDetectVoice.addEventListener("change", () => {
        settings.detectVoice = Boolean(dom.setDetectVoice.checked);
        if (!settings.detectVoice) releaseMicrophone();
        saveAllState();
        renderPassUi();
      });
    }
    if (dom.setEchoCancel) {
      dom.setEchoCancel.addEventListener("change", () => {
        settings.echoCancellation = Boolean(dom.setEchoCancel.checked);
        releaseMicrophone();
        saveAllState();
      });
    }
    if (dom.setShowInstructions) {
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = Boolean(dom.setShowInstructions.checked);
        saveAllState();
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });
    }

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", renderStats);
    }

    const initIntroEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
    if (initIntroEl) initIntroEl.hidden = !settings.showInstructions;
    renderLevelsList();
    updateModulosSummary();
  }

  function onEnter() {
    if (activeScreen === "play") {
      // Regenerar pasadas si el usuario cambió su rango vocal en Configuración
      passes = buildSingScalePasses(activeLevel);
      passIdx = Math.min(passIdx, Math.max(0, passes.length - 1));
      noteColors = passes[passIdx] ? new Array(passes[passIdx].midis.length).fill(null) : [];
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode("singscales");
      renderPassUi();
      renderInlineLogs();
    } else {
      renderLevelsList();
      updateModulosSummary();
    }
  }

  function onLeave() {
    stopPlayback(true);
    releaseMicrophone();
    closeInfoModal();
    closeSettingsModal();
  }

  function handleBack() {
    if (activeScreen === "play") {
      showLevelsScreen();
      return true;
    }
    return false;
  }

  window.TrinoSingScales = {
    onEnter,
    onLeave,
    handleBack,
    renderStats,
    buildSingScalePasses,
    evaluateNoteFrames,
    LEVELS: SING_SCALE_LEVELS,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
