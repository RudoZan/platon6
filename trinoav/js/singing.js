(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const SEMI_TO_DIATONIC = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6];
  const NOTE_LETTER_IDX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const IS_SHARP_SEMI = new Set([1, 3, 6, 8, 10]);

  const INTERVAL_META = {
    "2m": { key: "2m", semi: 1, label: "2ª Menor" },
    "2M": { key: "2M", semi: 2, label: "2ª Mayor" },
    "3m": { key: "3m", semi: 3, label: "3ª Menor" },
    "3M": { key: "3M", semi: 4, label: "3ª Mayor" },
    "4J": { key: "4J", semi: 5, label: "4ª Justa" },
    "4A": { key: "4A", semi: 6, label: "Tritono" },
    "5J": { key: "5J", semi: 7, label: "5ª Justa" },
    "6m": { key: "6m", semi: 8, label: "6ª Menor" },
    "6M": { key: "6M", semi: 9, label: "6ª Mayor" },
    "7m": { key: "7m", semi: 10, label: "7ª Menor" },
    "7M": { key: "7M", semi: 11, label: "7ª Mayor" },
    "8J": { key: "8J", semi: 12, label: "8ª Justa" },
  };

  const COMMON_INTERVALS = ["2M", "3m", "3M", "4J", "5J", "8J"];
  const UNCOMMON_INTERVALS = ["2m", "4A", "6m", "6M", "7m", "7M"];

  const LEVELS = {
    1: {
      id: 1,
      block: 1,
      group: "Nivel 1 · 2 notas",
      title: "2 notas",
      description: "Escucha y canta 2 notas con intervalos comunes y menos comunes, continuas o separadas por un silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes ascendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes descendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Menos comunes ascendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S6", title: "Menos comunes ascendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S7", title: "Menos comunes descendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes descendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    2: {
      id: 2,
      block: 2,
      group: "Nivel 2 · 3 notas (1 variante)",
      title: "3 notas · 1 variante",
      description: "Canta 3 notas combinando una tónica y una variante (repitiendo la tónica o la variante) seguidas de un silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · T T V -", pattern: "n3_ttv", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes ascendentes · T V T -", pattern: "n3_tvt", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes ascendentes · T V V -", pattern: "n3_tvv", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · T T V -", pattern: "n3_ttv", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Comunes descendentes · T V T -", pattern: "n3_tvt", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S6", title: "Comunes descendentes · T V V -", pattern: "n3_tvv", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S7", title: "Menos comunes ascendentes · T T V -", pattern: "n3_ttv", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes ascendentes · T V T -", pattern: "n3_tvt", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Menos comunes ascendentes · T V V -", pattern: "n3_tvv", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S10", title: "Menos comunes descendentes · T T V -", pattern: "n3_ttv", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S11", title: "Menos comunes descendentes · T V T -", pattern: "n3_tvt", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S12", title: "Menos comunes descendentes · T V V -", pattern: "n3_tvv", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    3: {
      id: 3,
      block: 3,
      group: "Nivel 3 · 3 notas (2 variantes)",
      title: "3 notas · 2 variantes",
      description: "Canta una tónica seguida de dos variantes distintas (en la misma dirección, intermedia o en dirección contraria) más silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · T V1↑ V2↑ -", pattern: "v2_asc_asc", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes descendentes · T V1↓ V2↓ -", pattern: "v2_desc_desc", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes ascendentes · T V1↑ V2 (entre T y V1) -", pattern: "v2_asc_between", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · T V1↓ V2 (entre T y V1) -", pattern: "v2_desc_between", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Comunes ascendentes · T V1↑ V2↓ (bajo T) -", pattern: "v2_asc_below", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S6", title: "Comunes descendentes · T V1↓ V2↑ (sobre T) -", pattern: "v2_desc_above", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S7", title: "Menos comunes ascendentes · T V1↑ V2↑ -", pattern: "v2_asc_asc", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes descendentes · T V1↓ V2↓ -", pattern: "v2_desc_desc", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Menos comunes ascendentes · T V1↑ V2 (entre T y V1) -", pattern: "v2_asc_between", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S10", title: "Menos comunes descendentes · T V1↓ V2 (entre T y V1) -", pattern: "v2_desc_between", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S11", title: "Menos comunes ascendentes · T V1↑ V2↓ (bajo T) -", pattern: "v2_asc_below", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S12", title: "Menos comunes descendentes · T V1↓ V2↑ (sobre T) -", pattern: "v2_desc_above", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
  };

  const MAX_LEVEL = 3;
  const GRADE_ORDER = ["admirable", "bueno", "aceptable", "casi", "malo"];
  const GRADE_LABEL = {
    admirable: "Admirable",
    bueno: "Bueno",
    aceptable: "Aceptable",
    casi: "Regular",
    malo: "Fallido",
  };

  const STORAGE_KEYS = {
    settings: "trino_singing_settings_v1",
    progress: "trino_singing_progress_v1",
    logs: "trino_singing_day_logs_v1",
  };

  const MAX_LOG_RECORDS = 500;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    bpm: 72,
    onlyFirstNote: false,
    timbre: "piano",
    noteVolume: 75,
    clickVolume: 90,
    showInstructions: true,
  };

  // Geometría del Gran Pentagrama en Canvas (referencia 440 × 235 px)
  const REF_W = 440;
  const REF_H = 235;
  const STEP_PX = 5; // 5 px por grado diatónico; 10 px entre líneas del pentagrama
  const Y_C4 = 112; // Do4 centrado entre clave de Sol y clave de Fa
  const TREBLE_TOP = Y_C4 - 10 * STEP_PX; // 62 (Fa5)
  const TREBLE_BOT = Y_C4 - 2 * STEP_PX; // 102 (Mi4)
  const BASS_TOP = Y_C4 + 2 * STEP_PX; // 122 (La3)
  const BASS_BOT = Y_C4 + 10 * STEP_PX; // 162 (Sol2)
  const MEASURES_X0 = 34;
  const MEASURES_X1 = REF_W; // 440
  const BAR_WIDTH = (MEASURES_X1 - MEASURES_X0) / 2; // 203 px por compás
  const BAR1_X0 = MEASURES_X0; // 34
  const BAR_MID_X = MEASURES_X0 + BAR_WIDTH; // 237
  const BAR2_X0 = BAR_MID_X; // 237
  const BAR2_X1 = MEASURES_X1; // 440
  const COL_W = BAR_WIDTH / 4; // 50.75 px por pulso
  const NOTE_ICON_Y = 196; // Icono por nota bajo el pentagrama inferior

  // Trazados vectoriales grabados de Clave de Sol y Clave de Fa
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
    const degree = diatonicAbs - 28; // Do4 (oct 4, idx 0) = 0
    return {
      degree,
      isSharp: IS_SHARP_SEMI.has(semi),
      y: Y_C4 - degree * STEP_PX,
    };
  }

  function calcMedian(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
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
  settings.bpm = Math.max(40, Math.min(140, Number(settings.bpm) || 72));
  settings.noteVolume = Math.max(0, Math.min(100, Number(settings.noteVolume ?? 75)));
  settings.clickVolume = Math.max(0, Math.min(100, Number(settings.clickVolume ?? 90)));
  settings.onlyFirstNote = Boolean(settings.onlyFirstNote);
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, subIdx: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.subIdx) progress.subIdx = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("singing", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
  }

  /* ==================== ESTADO DEL MÓDULO ==================== */
  let activeScreen = "levels";
  let activeLevelId = 1;
  let activeSubIdx = 0;
  let subStreak = 0;
  let subGoodOrRegCount = 0;
  let subAttempts = 0;
  let nextLevelBackdrop = null;
  let nextLevelBox = null;
  let prevSig1 = null;
  let prevSig2 = null;
  let currentExercise = null;
  let lastResult = null;
  let lastRecPcm = null;
  let lastRecSampleRate = 44100;
  let recPlaybackSource = null;
  let recPlayheadRaf = null;
  let lastBar2Dur = 0;
  let activeBeat = null; // null cuando no aparece; 0..3 en Compás 1; 4..7 en Compás 2
  let isRunning = false;
  let animRafId = null;
  let finishTimer = null;
  let introStartTimer = null;

  /* ==================== GENERACIÓN DE EJERCICIOS ==================== */
  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function getActiveSublevel(levelId = activeLevelId, subIdx = activeSubIdx) {
    const lvl = LEVELS[levelId] || LEVELS[1];
    const safeIdx = Math.max(0, Math.min(lvl.sublevels.length - 1, subIdx));
    return { lvl, sub: lvl.sublevels[safeIdx], subIdx: safeIdx };
  }

  function getTodayCountForLevel(levelId) {
    const today = getBusinessDayKey();
    let c = 0;
    for (const r of dayLogs) {
      if (r && r.dayKey === today && Number(r.levelId) === levelId) c += 1;
    }
    return c;
  }

  function getIntervalFailWeight(intervalKey) {
    const diffApi = window.TrinoDifficulty;
    if (!diffApi) return 1;
    const matching = [];
    for (let i = dayLogs.length - 1; i >= 0 && matching.length < 20; i--) {
      const r = dayLogs[i];
      if (r && r.intervalKey === intervalKey) matching.push(r);
    }
    const fails = matching.filter((r) => !r.correct).length;
    return diffApi.computeFailRateWeight(fails, matching.length);
  }

  function pickWeightedSingingItem(items, levelId, weightFn) {
    if (!items || !items.length) return null;
    const diffApi = window.TrinoDifficulty;
    if (items.length === 1 || !diffApi || !diffApi.shouldApplyWeight(getTodayCountForLevel(levelId))) {
      return items[Math.floor(Math.random() * items.length)];
    }
    const weights = items.map(weightFn);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function generateExercise(levelId, subIdx = activeSubIdx) {
    const { lvl, sub: outerSub, subIdx: safeSubIdx } = getActiveSublevel(levelId, subIdx);
    const baseSubs = lvl.sublevels.filter((s) => !s.isMix);
    const sub =
      outerSub.isMix && baseSubs.length
        ? baseSubs[Math.floor(Math.random() * baseSubs.length)]
        : outerSub;
    const { lowMidi, highMidi } = getVocalRange();
    const span = Math.max(2, highMidi - lowMidi);

    const validIntervals = sub.intervals.filter((k) => INTERVAL_META[k].semi <= span);
    const pool = validIntervals.length ? validIntervals : ["2M"];

    let chosen = null;
    for (let attempt = 0; attempt < 28; attempt++) {
      let slots = [60, 62, null, null];
      let intervalKey = pool[0];
      let intervalDisplay = intervalKey;

      if (sub.pattern.startsWith("v2_")) {
        // Nivel 3: 3 notas con 2 variantes distintas
        if (sub.pattern === "v2_asc_asc" || sub.pattern === "v2_desc_desc") {
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi < INTERVAL_META[pool[b]].semi) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[0], pool[pool.length - 1]];
          const s1 = INTERVAL_META[k1].semi;
          const s2 = Math.min(span, Math.max(s1 + 1, INTERVAL_META[k2].semi));
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_asc") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - s2));
            v1 = tonic + s1;
            v2 = tonic + s2;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + s2), highMidi);
            v1 = tonic - s1;
            v2 = tonic - s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        } else if (sub.pattern === "v2_asc_between" || sub.pattern === "v2_desc_between") {
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi > INTERVAL_META[pool[b]].semi) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[pool.length - 1], pool[0]];
          const s1 = Math.min(span, Math.max(2, INTERVAL_META[k1].semi));
          const s2 = Math.min(s1 - 1, INTERVAL_META[k2].semi);
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_between") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - s1));
            v1 = tonic + s1;
            v2 = tonic + s2;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + s1), highMidi);
            v1 = tonic - s1;
            v2 = tonic - s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        } else {
          // v2_asc_below (V2 < T < V1) o v2_desc_above (V1 < T < V2)
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi + INTERVAL_META[pool[b]].semi <= span) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[0], pool[0]];
          let s1 = INTERVAL_META[k1].semi;
          let s2 = INTERVAL_META[k2].semi;
          if (s1 + s2 > span) {
            s1 = Math.max(1, Math.floor(span / 2));
            s2 = Math.max(1, span - s1);
          }
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_below") {
            tonic = randInt(lowMidi + s2, Math.max(lowMidi + s2, highMidi - s1));
            v1 = tonic + s1;
            v2 = tonic - s2;
          } else {
            tonic = randInt(lowMidi + s1, Math.max(lowMidi + s1, highMidi - s2));
            v1 = tonic - s1;
            v2 = tonic + s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        }
      } else {
        // Nivel 1 (2 notas) y Nivel 2 (3 notas con 1 variante)
        const key = pickWeightedSingingItem(pool, levelId, getIntervalFailWeight);
        const semi = INTERVAL_META[key].semi;
        let tonic, variant;
        if (sub.direction === "up") {
          const maxStart = Math.max(lowMidi, highMidi - semi);
          tonic = randInt(lowMidi, maxStart);
          variant = tonic + semi;
        } else {
          const minStart = Math.min(highMidi, lowMidi + semi);
          tonic = randInt(minStart, highMidi);
          variant = tonic - semi;
        }

        if (sub.pattern === "n2_adj") slots = [tonic, variant, null, null];
        else if (sub.pattern === "n2_gap") slots = [tonic, null, variant, null];
        else if (sub.pattern === "n3_ttv") slots = [tonic, tonic, variant, null];
        else if (sub.pattern === "n3_tvt") slots = [tonic, variant, tonic, null];
        else slots = [tonic, variant, variant, null]; // n3_tvv

        intervalKey = key;
        intervalDisplay = key;
      }

      const sungNotes = [];
      slots.forEach((midi, beatIdx) => {
        if (midi !== null) sungNotes.push({ idx: sungNotes.length, beatIdx, midi });
      });
      const notes = sungNotes.map((n) => n.midi);
      const sig = `${outerSub.code}|${sub.code}|${intervalDisplay}|${slots.map((s) => (s === null ? "_" : s)).join(",")}`;
      chosen = {
        levelId,
        subIdx: safeSubIdx,
        subCode: outerSub.code,
        intervalKey,
        intervalDisplay,
        slots,
        sungNotes,
        notes,
        sig,
      };
      if (!(sig === prevSig1 && sig === prevSig2)) break;
    }

    prevSig2 = prevSig1;
    prevSig1 = chosen.sig;
    return chosen;
  }

  /* ==================== MOTOR DE AUDIO Y MICRÓFONO ==================== */
  let audioCtx = null;
  let activeAudioNodes = [];
  let micStream = null;
  let micSource = null;
  let micProcessor = null;
  let micZeroGain = null;

  let captureActive = false;
  let captureWindowStartCtx = 0;
  let captureWindowEndCtx = 0;
  let captureFirstBlockCtx = null;
  let captureChunks = [];
  let captureSampleRate = 44100;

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

  async function ensureMicrophoneReady() {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (_) {}
    }
    if (micStream && micStream.active && micProcessor) return true;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      captureSampleRate = ctx.sampleRate;
      micSource = ctx.createMediaStreamSource(micStream);
      micZeroGain = null;
      micProcessor = await window.TrinoMicCapture.attach(ctx, micSource, {
        chunkSize: 2048,
        onChunk: (buf, sr, blockStartCtx, blockEndCtx) => {
          if (!captureActive || !audioCtx) return;
          const sampleSr = sr || audioCtx.sampleRate;
          captureSampleRate = sampleSr;
          const nowCtx = Number.isFinite(blockEndCtx) ? blockEndCtx : audioCtx.currentTime;
          const startCtx = Number.isFinite(blockStartCtx) ? blockStartCtx : nowCtx - buf.length / sampleSr;

          if (nowCtx >= captureWindowStartCtx && startCtx <= captureWindowEndCtx) {
            if (captureFirstBlockCtx === null) captureFirstBlockCtx = startCtx;
            captureChunks.push(new Float32Array(buf));
          }
        },
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  function releaseMicrophone() {
    captureActive = false;
    captureChunks = [];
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
  }

  function stopRecordingPlayback() {
    if (recPlayheadRaf) {
      cancelAnimationFrame(recPlayheadRaf);
      recPlayheadRaf = null;
    }
    if (recPlaybackSource) {
      try {
        recPlaybackSource.onended = null;
        recPlaybackSource.stop();
      } catch (_) {}
      recPlaybackSource = null;
    }
    if (dom && dom.playheadLine) {
      dom.playheadLine.hidden = true;
    }
    if (dom && dom.playRecBtn) {
      dom.playRecBtn.classList.remove("is-playing");
      dom.playRecBtn.setAttribute("aria-label", "Reproducir grabación");
    }
  }

  function clearLastRecording() {
    stopRecordingPlayback();
    lastRecPcm = null;
    if (dom && dom.playRecBtn) {
      dom.playRecBtn.hidden = true;
    }
  }

  function toggleRecordingPlayback() {
    if (recPlaybackSource) {
      stopRecordingPlayback();
      return;
    }
    if (!lastRecPcm || !lastRecPcm.length || isRunning || lastBar2Dur <= 0) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();

    let peak = 0;
    for (let i = 0; i < lastRecPcm.length; i++) {
      const a = Math.abs(lastRecPcm[i]);
      if (a > peak) peak = a;
    }
    const normGain = peak > 0.005 ? Math.min(4.0, 0.85 / peak) : 1.0;

    const buf = ctx.createBuffer(1, lastRecPcm.length, lastRecSampleRate || ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < lastRecPcm.length; i++) {
      ch[i] = Math.max(-1, Math.min(1, lastRecPcm[i] * normGain));
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gainNode = ctx.createGain();
    gainNode.gain.value = Math.max(0.25, (settings.noteVolume || 75) / 100);
    src.connect(gainNode);
    gainNode.connect(ctx.destination);
    recPlaybackSource = src;

    if (dom && dom.playRecBtn) {
      dom.playRecBtn.classList.add("is-playing");
      dom.playRecBtn.setAttribute("aria-label", "Detener grabación");
    }

    const playbackStartCtx = ctx.currentTime;
    const segDur = buf.duration;

    src.onended = () => {
      if (recPlaybackSource === src) {
        stopRecordingPlayback();
      }
    };
    src.start(0);

    if (dom && dom.playheadLine) {
      dom.playheadLine.style.left = `${((BAR2_X0 + 1) / REF_W) * 100}%`;
      dom.playheadLine.hidden = false;
      const tickPlayhead = () => {
        if (recPlaybackSource !== src) return;
        const elapsed = Math.max(0, ctx.currentTime - playbackStartCtx);
        const tNorm = Math.min(1, elapsed / lastBar2Dur);
        const x = Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 3, BAR2_X0 + tNorm * BAR_WIDTH));
        dom.playheadLine.style.left = `${(x / REF_W) * 100}%`;
        if (elapsed < segDur && tNorm < 1) {
          recPlayheadRaf = requestAnimationFrame(tickPlayhead);
        } else {
          recPlayheadRaf = null;
        }
      };
      recPlayheadRaf = requestAnimationFrame(tickPlayhead);
    }
  }

  function stopAllAudio() {
    stopRecordingPlayback();
    if (introStartTimer) {
      window.clearTimeout(introStartTimer);
      introStartTimer = null;
    }
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    if (finishTimer) {
      window.clearTimeout(finishTimer);
      finishTimer = null;
    }
    captureActive = false;
    isRunning = false;
    activeBeat = null;
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.remove("is-recording");
    }
    for (const node of activeAudioNodes) {
      try {
        if (node.stop) node.stop();
      } catch (_) {}
      try {
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    }
    activeAudioNodes = [];
  }

  // Clic de metrónomo: 75 ms, 1250 Hz → 750 Hz
  function scheduleMetronomeClick(ctx, startTime) {
    const vol = (settings.clickVolume / 100) * 0.45;
    if (vol <= 0.001) return;
    const dur = 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1250, startTime);
    osc.frequency.exponentialRampToValueAtTime(750, startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
    activeAudioNodes.push(osc, gain);
  }

  function scheduleNoteTone(ctx, midi, startTime, durationSec) {
    const freq = midiToFreq(midi);
    const vol = Math.max(0.05, settings.noteVolume / 100) * 0.4;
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
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.5), stopAt - 0.05);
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
      masterGain.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.03, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "pure") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, startTime);
      o.connect(masterGain);
      masterGain.gain.linearRampToValueAtTime(vol * 0.9, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.9, Math.max(startTime + 0.03, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
      o.start(startTime);
      o.stop(stopAt + 0.02);
      activeAudioNodes.push(o);
    } else {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5800, freq * 9), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.5), stopAt);
      filter.connect(masterGain);
      [
        ["triangle", 1, 0.76],
        ["sine", 2, 0.22],
        ["sine", 3, 0.08],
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
      masterGain.gain.linearRampToValueAtTime(vol * 1.1, startTime + 0.008);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.6), Math.max(startTime + 0.05, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playPreviewNote(midi) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    scheduleNoteTone(ctx, midi, ctx.currentTime + 0.01, 0.65);
  }

  /* ==================== PENTAGRAMA EN CANVAS (440 × 235) ==================== */
  function deviationToColor(absSemi) {
    if (absSemi <= 0.4) return "#10b981";
    if (absSemi <= 0.8) return "#f59e0b";
    return "#ef4444";
  }

  function drawQuarterRest(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#111827";
    ctx.fillStyle = "#111827";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Trazo superior
    ctx.beginPath();
    ctx.lineWidth = 1.6;
    ctx.moveTo(-2.2, -11.5);
    ctx.lineTo(3.2, -4.5);
    ctx.stroke();

    // Diagonal central gruesa
    ctx.beginPath();
    ctx.lineWidth = 2.8;
    ctx.moveTo(3.0, -4.5);
    ctx.lineTo(-2.6, 1.5);
    ctx.stroke();

    // Diagonal inferior
    ctx.beginPath();
    ctx.lineWidth = 1.8;
    ctx.moveTo(-2.4, 1.5);
    ctx.lineTo(3.2, 7.2);
    ctx.stroke();

    // Gancho inferior en C
    ctx.beginPath();
    ctx.lineWidth = 1.8;
    ctx.moveTo(3.0, 7.0);
    ctx.bezierCurveTo(-2.6, 5.2, -3.4, 10.6, 0.8, 12.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawQuarterNote(ctx, cx, midi) {
    const { degree, isSharp, y } = midiToStaffPos(midi);

    // Líneas adicionales: Do4 (grado 0) y notas fuera de ambos pentagramas
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.1;
    if (degree === 0) {
      ctx.beginPath();
      ctx.moveTo(cx - 9, Y_C4);
      ctx.lineTo(cx + 9, Y_C4);
      ctx.stroke();
    } else if (degree >= 12) {
      for (let d = 12; d <= degree; d += 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - 9, ly);
        ctx.lineTo(cx + 9, ly);
        ctx.stroke();
      }
    } else if (degree <= -12) {
      for (let d = -12; d >= degree; d -= 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - 9, ly);
        ctx.lineTo(cx + 9, ly);
        ctx.stroke();
      }
    }

    // Sostenido a la izquierda
    if (isSharp) {
      ctx.save();
      ctx.fillStyle = "#111827";
      ctx.font = '700 13px "Times New Roman", Georgia, serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("♯", cx - 7, y + 0.5);
      ctx.restore();
    }

    // Cabeza rellena inclinada
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate((-20 * Math.PI) / 180);
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.4, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Plica hacia arriba si midi >= 60 (Do4 o más aguda), hacia abajo si más grave
    const stemUp = midi >= 60;
    const stemX = stemUp ? cx + 4.8 : cx - 4.8;
    const stemY2 = stemUp ? y - 27 : y + 27;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(stemX, y);
    ctx.lineTo(stemX, stemY2);
    ctx.stroke();
  }

  function drawEvaluationIcon(ctx, cx, cy, r, grade) {
    const g = grade === "regular" ? "casi" : grade === "fallido" ? "malo" : grade;
    ctx.save();

    if (g === "admirable") {
      // Fondo #059669 + anillo claro #34d399 + rombo estrellado
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 0.9, 0, Math.PI * 2);
      ctx.stroke();

      const outer = r * 0.56;
      const inner = r * 0.2;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(cx, cy - outer);
      ctx.quadraticCurveTo(cx + inner * 0.45, cy - inner * 0.45, cx + outer, cy);
      ctx.quadraticCurveTo(cx + inner * 0.45, cy + inner * 0.45, cx, cy + outer);
      ctx.quadraticCurveTo(cx - inner * 0.45, cy + inner * 0.45, cx - outer, cy);
      ctx.quadraticCurveTo(cx - inner * 0.45, cy - inner * 0.45, cx, cy - outer);
      ctx.closePath();
      ctx.fill();
    } else if (g === "bueno") {
      // #10b981 con tick
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.8, r * 0.22);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.38, cy + r * 0.04);
      ctx.lineTo(cx - r * 0.08, cy + r * 0.34);
      ctx.lineTo(cx + r * 0.42, cy - r * 0.3);
      ctx.stroke();
    } else if (g === "aceptable") {
      // #22c55e con círculo con punto
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, r * 0.17);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.17, 0, Math.PI * 2);
      ctx.fill();
    } else if (g === "casi") {
      // #f59e0b con onda doble
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.lineCap = "round";
      const hw = r * 0.46;
      const amp = r * 0.16;
      [-r * 0.2, r * 0.2].forEach((dy) => {
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy + dy);
        ctx.bezierCurveTo(
          cx - hw * 0.45,
          cy + dy - amp * 2,
          cx + hw * 0.45,
          cy + dy + amp * 2,
          cx + hw,
          cy + dy
        );
        ctx.stroke();
      });
    } else {
      // #ef4444 con cruz
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.8, r * 0.22);
      ctx.lineCap = "round";
      const d = r * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx - d, cy - d);
      ctx.lineTo(cx + d, cy + d);
      ctx.moveTo(cx + d, cy - d);
      ctx.lineTo(cx - d, cy + d);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawVoiceCurve(ctx, result, totalBar2Dur, exercise) {
    if (!result || !result.frames || !result.frames.length || !exercise || totalBar2Dur <= 0) return;

    const beatDur = totalBar2Dur / 4;
    const shiftSec = result.shiftSec || 0;
    const runs = [];
    let currentRun = null;

    for (const fr of result.frames) {
      if (fr.midi === null) {
        if (currentRun) {
          runs.push(currentRun);
          currentRun = null;
        }
        continue;
      }

      const relT = fr.tRel - shiftSec;
      const tNorm = relT / totalBar2Dur;
      if (tNorm < 0 || tNorm > 1) {
        if (currentRun) {
          runs.push(currentRun);
          currentRun = null;
        }
        continue;
      }

      const x = Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 5, BAR2_X0 + tNorm * BAR_WIDTH));
      const pulseIdx = Math.max(0, Math.min(3, Math.floor(relT / beatDur)));
      let targetMidi = exercise.slots && exercise.slots[pulseIdx] !== null ? exercise.slots[pulseIdx] : null;
      if (targetMidi === null && exercise.sungNotes && exercise.sungNotes.length) {
        // Si cantó sobre un pulso de silencio, usar la nota cantada más cercana (preferentemente la anterior)
        let best = exercise.sungNotes[0];
        let bestDist = Infinity;
        for (const sn of exercise.sungNotes) {
          const dist = Math.abs(sn.beatIdx - pulseIdx);
          if (dist < bestDist || (dist === bestDist && sn.beatIdx <= pulseIdx)) {
            bestDist = dist;
            best = sn;
          }
        }
        targetMidi = best.midi;
      }
      if (targetMidi === null) targetMidi = exercise.notes[0];
      const targetY = midiToStaffPos(targetMidi).y;
      const diffSemi = fr.midi - targetMidi;
      const clampedDiff = Math.max(-4, Math.min(4, diffSemi));
      const y = targetY - clampedDiff * STEP_PX;
      const color = deviationToColor(Math.abs(diffSemi));

      if (!currentRun) {
        currentRun = [];
      }
      currentRun.push({ x, y, color });
    }
    if (currentRun) runs.push(currentRun);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const run of runs) {
      if (run.length === 1) {
        const pt = run[0];
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineWidth = 2.5;
        for (let i = 1; i < run.length; i++) {
          const a = run[i - 1];
          const b = run[i];
          ctx.strokeStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function drawStaffCanvas() {
    if (!dom || !dom.staffCanvas) return;
    const canvas = dom.staffCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || REF_W;
    const targetPxW = Math.max(REF_W, Math.round(cssW * dpr));
    const targetPxH = Math.round((targetPxW * REF_H) / REF_W);
    if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
      canvas.width = targetPxW;
      canvas.height = targetPxH;
    }

    const scale = targetPxW / REF_W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // Fondo blanco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, REF_W, REF_H);

    // 1) Bloque de color del pulso activo (pulsos 0..3 Compás 1, 4..7 Compás 2)
    if (activeBeat !== null && activeBeat >= 0 && activeBeat <= 7) {
      const isBar1 = activeBeat < 4;
      const colIdx = isBar1 ? activeBeat : activeBeat - 4;
      const cx = (isBar1 ? BAR1_X0 : BAR2_X0) + (colIdx + 0.5) * COL_W;
      const blockW = Math.min(26, COL_W);
      const bx = cx - blockW / 2;
      const yTop = TREBLE_TOP - 6;
      const yBot = BASS_BOT + 6;

      ctx.fillStyle = isBar1 ? "rgba(2, 132, 199, 0.16)" : "rgba(245, 158, 11, 0.20)";
      ctx.fillRect(bx, yTop, blockW, yBot - yTop);

      ctx.fillStyle = isBar1 ? "#0284c7" : "#d97706";
      ctx.fillRect(bx, yTop, blockW, 4);
      ctx.fillRect(bx, yBot - 4, blockW, 4);
    }

    // 2) Gran pentagrama: líneas horizontales (#111827, 10 px entre líneas)
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const yt = TREBLE_TOP + i * 10;
      ctx.beginPath();
      ctx.moveTo(1, yt);
      ctx.lineTo(REF_W, yt);
      ctx.stroke();

      const yb = BASS_TOP + i * 10;
      ctx.beginPath();
      ctx.moveTo(1, yb);
      ctx.lineTo(REF_W, yb);
      ctx.stroke();
    }

    // Barra vertical inicial uniendo ambos pentagramas
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1, TREBLE_TOP);
    ctx.lineTo(1, BASS_BOT);
    ctx.stroke();

    // Barra de compás divisoria (mitad exacta entre 34 y 440)
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(BAR_MID_X, TREBLE_TOP);
    ctx.lineTo(BAR_MID_X, BASS_BOT);
    ctx.stroke();

    // Doble barra final: línea fina a 4 px del borde y línea gruesa en el borde
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(REF_W - 4, TREBLE_TOP);
    ctx.lineTo(REF_W - 4, BASS_BOT);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(REF_W - 1.5, TREBLE_TOP);
    ctx.lineTo(REF_W - 1.5, BASS_BOT);
    ctx.stroke();

    // 3) Clave de Sol (arriba) y Clave de Fa (abajo) dentro de x = 0..34
    ctx.fillStyle = "#111827";
    if (trebleClefPath) {
      ctx.save();
      // En el trazado original Sol4 estaba en y=78 y x=11.8..39.7; escalamos a 0.92 y centramos Sol4 en y=92
      ctx.translate(5 - 11.8 * 0.92, (Y_C4 - 4 * STEP_PX) - 78 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(trebleClefPath);
      ctx.restore();
    }
    if (bassClefPath) {
      ctx.save();
      // En el trazado original Fa3 estaba en y=138 y x=11.6..39.4; escalamos a 0.92 y centramos Fa3 en y=132
      ctx.translate(5 - 11.6 * 0.92, (Y_C4 + 4 * STEP_PX) - 138 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(bassClefPath);
      ctx.restore();
    }

    // 4) Rótulos superiores centrados sobre cada compás
    ctx.fillStyle = "#334155";
    ctx.font = '600 10px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Compás 1 (Escucha)", BAR1_X0 + BAR_WIDTH / 2, 10);
    ctx.fillText("Compás 2 (Canta)", BAR2_X0 + BAR_WIDTH / 2, 10);

    // 5) Notas y silencios idénticos en ambos compases (usando los 4 pulsos exactos de slots)
    if (currentExercise && currentExercise.slots && currentExercise.slots.length === 4) {
      const slots = currentExercise.slots;
      const firstNoteMidi = currentExercise.notes && currentExercise.notes.length ? currentExercise.notes[0] : 60;
      const firstIsTreble = firstNoteMidi >= 60;
      const restY = firstIsTreble ? Y_C4 - 6 * STEP_PX : Y_C4 + 6 * STEP_PX;

      [BAR1_X0, BAR2_X0].forEach((barX0) => {
        for (let beat = 0; beat < 4; beat++) {
          const cx = barX0 + (beat + 0.5) * COL_W;
          if (slots[beat] !== null) {
            drawQuarterNote(ctx, cx, slots[beat]);
          } else {
            drawQuarterRest(ctx, cx, restY);
          }
        }
      });
    }

    // 6) Curva de voz e iconos de evaluación después de cantar
    if (lastResult && currentExercise) {
      drawVoiceCurve(ctx, lastResult, lastBar2Dur, currentExercise);

      // Icono por nota (radio 9 px, bajo el pentagrama inferior, centrado en el pulso real de cada nota en Compás 2)
      lastResult.noteResults.forEach((nr) => {
        const beatPos = typeof nr.beatIdx === "number" ? nr.beatIdx : nr.idx;
        const cx = BAR2_X0 + (beatPos + 0.5) * COL_W;
        drawEvaluationIcon(ctx, cx, NOTE_ICON_Y, 9, nr.grade);
      });

      // Icono del ejercicio (radio 11 px, centrado entre ambos compases y pegado al borde inferior del pentagrama)
      drawEvaluationIcon(ctx, BAR_MID_X, REF_H - 16, 11, lastResult.overallGrade);
    }

    // 7) BPM en esquina inferior izquierda, 4 px sobre el borde inferior
    const bpmY = REF_H - 4;
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '400 18px Georgia, "Times New Roman", serif';
    const noteSymbol = "♩";
    ctx.fillText(noteSymbol, 6, bpmY);
    const symW = ctx.measureText(noteSymbol).width;

    ctx.font = '600 10px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`= ${settings.bpm} BPM`, 6 + symW + 3, bpmY - 2);
  }

  function handleCanvasClick(e) {
    if (!dom || !dom.staffCanvas || isRunning) return;
    const rect = dom.staffCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * REF_W;
    const y = ((e.clientY - rect.top) / rect.height) * REF_H;

    // Clic en la zona de BPM (esquina inferior izquierda) abre ventana rápida de BPM
    if (x <= 120 && y >= REF_H - 28) {
      stopRecordingPlayback();
      if (window.TrinoBpmModal) {
        window.TrinoBpmModal.open({
          title: "Cantar Notas",
          value: settings.bpm,
          min: 40,
          max: 140,
          step: 2,
          onChange: (val) => {
            settings.bpm = val;
            if (dom.setBpm) dom.setBpm.value = String(val);
            if (dom.setBpmVal) dom.setBpmVal.textContent = `${val} BPM`;
            saveAllState();
            updateModuleLauncherSummary();
            if (activeScreen === "play") {
              if (!isRunning && !lastResult) {
                dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
              }
              drawStaffCanvas();
            }
          },
        });
      }
      return;
    }

    if (!currentExercise) return;

    for (const barX0 of [BAR1_X0, BAR2_X0]) {
      for (const sn of currentExercise.sungNotes || []) {
        const cx = barX0 + (sn.beatIdx + 0.5) * COL_W;
        const cy = midiToStaffPos(sn.midi).y;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= 18 * 18) {
          stopRecordingPlayback();
          playPreviewNote(sn.midi);
          return;
        }
      }
    }
  }

  /* ==================== ANÁLISIS DE AUDIO (FRAMES DE 20 MS + SEGMENTACIÓN) ==================== */
  function analyzeRecordedSinging(pcm, sampleRate, firstBlockOffsetSec, beatDur, exercise) {
    const engine = window.TrinoPitchEngine;
    if (!engine) return null;

    const frameStep = Math.max(1, Math.round(sampleRate * 0.02)); // 20 ms
    const winSize = 2048;
    const rawMidis = [];
    const tRels = [];

    for (let pos = 0; pos + winSize <= pcm.length; pos += frameStep) {
      const slice = pcm.subarray(pos, pos + winSize);
      const freq = engine.detectPitchYIN(slice, sampleRate);
      rawMidis.push(freq ? 69 + 12 * Math.log2(freq / 440) : null);
      tRels.push(firstBlockOffsetSec + (pos + winSize * 0.5) / sampleRate);
    }

    const cleanedMidis = engine.despikeMidiFrames ? engine.despikeMidiFrames(rawMidis) : rawMidis;
    const frames = cleanedMidis.map((midi, idx) => ({ tRel: tRels[idx], midi }));

    // 1) Detectar tramos con voz y partirlos ante cambio sostenido >= 150 cents respecto a los 3 frames previos
    const PITCH_BREAK_FRAMES = 3;
    const rawSegments = [];
    let curSeg = null;
    for (let i = 0; i < frames.length; i++) {
      const m = frames[i].midi;
      if (m === null) {
        if (curSeg) {
          rawSegments.push(curSeg);
          curSeg = null;
        }
        continue;
      }
      if (!curSeg) {
        curSeg = { startIdx: i, endIdx: i, midis: [m] };
      } else {
        const recent = curSeg.midis.slice(-PITCH_BREAK_FRAMES);
        if (recent.length >= 2) {
          const recentMean = recent.reduce((acc, v) => acc + v, 0) / recent.length;
          if (Math.abs(m - recentMean) >= 1.5) {
            rawSegments.push(curSeg);
            curSeg = { startIdx: i, endIdx: i, midis: [m] };
            continue;
          }
        }
        curSeg.endIdx = i;
        curSeg.midis.push(m);
      }
    }
    if (curSeg) rawSegments.push(curSeg);

    // 2) Unir tramos separados por silencio corto (<= 5 frames) cuando afinación es parecida (< 120 cents)
    const mergedSegments = [];
    for (const seg of rawSegments) {
      const prev = mergedSegments[mergedSegments.length - 1];
      if (prev) {
        const gapFrames = seg.startIdx - prev.endIdx - 1;
        const medA = calcMedian(prev.midis);
        const medB = calcMedian(seg.midis);
        if (gapFrames <= 5 && Math.abs(medA - medB) < 1.2) {
          prev.endIdx = seg.endIdx;
          prev.midis = prev.midis.concat(seg.midis);
          continue;
        }
      }
      mergedSegments.push({ ...seg, midis: seg.midis.slice() });
    }

    // 3) Si el usuario empieza tarde (> 0.2 s respecto al pulso 0 del compás 2), desplazar pulsos
    const meaningfulSegs = mergedSegments.filter((s) => s.midis.length >= 2);
    let shiftSec = 0;
    if (meaningfulSegs.length > 0) {
      const firstStartSec = frames[meaningfulSegs[0].startIdx].tRel;
      if (firstStartSec > 0.2) {
        shiftSec = firstStartSec;
      }
    }

    // 4) Evaluar cada nota en su pulso real (respetando silencios intermedios como ♩ 𝄽 ♩ 𝄽)
    const sungList = exercise.sungNotes || exercise.notes.map((midi, idx) => ({ idx, beatIdx: idx, midi }));
    const noteResults = sungList.map((sn) => {
      const k = sn.beatIdx;
      const winStart = shiftSec + k * beatDur - (sn.idx === 0 ? 0.2 : 0.04);
      const winEnd = shiftSec + (k + 1) * beatDur - 0.02;
      const noteFramesMidi = [];
      for (const fr of frames) {
        if (fr.tRel >= winStart && fr.tRel <= winEnd) {
          noteFramesMidi.push(fr.midi);
        }
      }
      const analysis = engine.analyzeNotePitch(noteFramesMidi, sn.midi);
      return {
        idx: sn.idx,
        beatIdx: sn.beatIdx,
        targetMidi: sn.midi,
        analysis,
        grade: analysis.grade,
      };
    });

    // 5) El ejercicio entero toma el peor grado entre sus notas
    let worstIdx = 0;
    noteResults.forEach((nr) => {
      const gi = GRADE_ORDER.indexOf(nr.grade);
      if (gi > worstIdx) worstIdx = gi;
    });
    const overallGrade = GRADE_ORDER[worstIdx] || "malo";

    return {
      frames,
      shiftSec,
      noteResults,
      overallGrade,
    };
  }

  /* ==================== EJECUCIÓN DEL EJERCICIO ==================== */
  async function startSingingExercise(useExisting = false) {
    stopAllAudio();
    if (!dom) return;

    const micOk = await ensureMicrophoneReady();
    if (!micOk) {
      dom.phaseLabel.textContent = "Permite el acceso al micrófono para cantar.";
      return;
    }

    if (!useExisting || !currentExercise) {
      currentExercise = generateExercise(activeLevelId, activeSubIdx);
    }

    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeBeat = null;
    drawStaffCanvas();
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }
    dom.detailLine.textContent = "";

    const ctx = ensureAudioCtx();
    const beatDur = 60 / settings.bpm;
    const tPrep0 = ctx.currentTime + 0.05; // Pulso -2
    const tPrep1 = tPrep0 + beatDur;       // Pulso -1
    const tBar1 = tPrep0 + 2 * beatDur;    // Pulso 0 (Compás 1)
    const tBar2 = tBar1 + 4 * beatDur;     // Pulso 4 (Compás 2)
    const tEnd = tBar1 + 8 * beatDur;      // Pulso 8 (Fin)

    // Preparación: 2 clics agudos
    scheduleMetronomeClick(ctx, tPrep0);
    scheduleMetronomeClick(ctx, tPrep1);

    // Compás 1: notas en su pulso exacto (90% del pulso) — si onlyFirstNote, solo la primera nota
    (currentExercise.sungNotes || []).forEach((sn) => {
      if (settings.onlyFirstNote && sn.idx > 0) return;
      scheduleNoteTone(ctx, sn.midi, tBar1 + sn.beatIdx * beatDur, beatDur * 0.9);
    });

    // Ventana de grabación: 200 ms antes del Compás 2 hasta el final del Compás 2
    captureChunks = [];
    captureFirstBlockCtx = null;
    captureWindowStartCtx = tBar2 - 0.2;
    captureWindowEndCtx = tEnd + 0.08;
    captureActive = true;
    isRunning = true;
    if (dom.staffCanvas) {
      dom.staffCanvas.classList.add("is-recording");
    }

    dom.mainBtn.disabled = true;
    dom.repeatBtn.disabled = true;

    let lastPhaseText = "";
    function tick() {
      if (!isRunning || !audioCtx) return;
      const now = audioCtx.currentTime;
      let nextBeat = null;
      let nextPhaseText = "";
      if (now < tBar1) {
        const prepBeat = now < tPrep1 ? 1 : 2;
        nextPhaseText = `Preparación · ${prepBeat} / 2`;
        nextBeat = null;
      } else if (now < tBar2) {
        const beatIdx = Math.min(3, Math.floor((now - tBar1) / beatDur));
        nextPhaseText = `Escucha · Compás 1 (pulso ${beatIdx + 1}/4)`;
        nextBeat = beatIdx;
      } else if (now < tEnd) {
        const beatIdx = Math.min(3, Math.floor((now - tBar2) / beatDur));
        nextPhaseText = `Canta · Compás 2 (pulso ${beatIdx + 1}/4)`;
        nextBeat = 4 + beatIdx;
      } else {
        if (activeBeat !== null) {
          activeBeat = null;
          drawStaffCanvas();
        }
        return;
      }
      if (nextPhaseText !== lastPhaseText) {
        lastPhaseText = nextPhaseText;
        dom.phaseLabel.textContent = nextPhaseText;
      }
      if (nextBeat !== activeBeat) {
        activeBeat = nextBeat;
        drawStaffCanvas();
      }
      animRafId = requestAnimationFrame(tick);
    }
    animRafId = requestAnimationFrame(tick);

    const finishDelayMs = Math.max(50, Math.round((tEnd - ctx.currentTime + 0.1) * 1000));
    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      finishAndEvaluate(tBar2, beatDur);
    }, finishDelayMs);
  }

  function closeNextLevelPrompt() {
    if (!nextLevelBackdrop) return;
    nextLevelBackdrop.classList.remove("is-open");
    nextLevelBackdrop.setAttribute("aria-hidden", "true");
  }

  function openNextLevelPrompt(nextLevelId) {
    const nextLvl = LEVELS[nextLevelId];
    if (!nextLvl || typeof document === "undefined") return;
    if (!nextLevelBackdrop) {
      nextLevelBackdrop = document.createElement("div");
      nextLevelBackdrop.id = "sg-next-level-modal";
      nextLevelBackdrop.className = "piano-modal-backdrop";
      nextLevelBackdrop.setAttribute("aria-hidden", "true");
      nextLevelBox = document.createElement("div");
      nextLevelBox.className = "piano-modal challenge-modal";
      nextLevelBox.setAttribute("role", "dialog");
      nextLevelBox.setAttribute("aria-modal", "true");
      nextLevelBackdrop.appendChild(nextLevelBox);
      nextLevelBackdrop.addEventListener("click", (e) => {
        if (e.target === nextLevelBackdrop) closeNextLevelPrompt();
      });
      document.body.appendChild(nextLevelBackdrop);
    }

    nextLevelBox.innerHTML = `
      <div class="piano-modal-head">
        <h2 class="piano-modal-title">Nivel ${activeLevelId} dominado</h2>
        <button type="button" class="piano-modal-close" data-sg-stay aria-label="Cerrar">×</button>
      </div>
      <div class="challenge-modal-body">
        <p class="challenge-modal-copy">Parece que ya dominas este nivel. ¿Quieres pasar al siguiente?</p>
        <div class="challenge-modal-sub">Nivel ${nextLvl.id} · ${nextLvl.title}</div>
        <div class="challenge-modal-actions">
          <button type="button" class="challenge-btn" data-sg-stay>Quedarme</button>
          <button type="button" class="challenge-btn challenge-btn--primary" data-sg-go-next>Pasar al siguiente</button>
        </div>
      </div>
    `;

    nextLevelBox.querySelectorAll("[data-sg-stay]").forEach((btn) => {
      btn.addEventListener("click", closeNextLevelPrompt);
    });
    const goBtn = nextLevelBox.querySelector("[data-sg-go-next]");
    if (goBtn) {
      goBtn.addEventListener("click", () => {
        closeNextLevelPrompt();
        openPlayScreen(nextLevelId);
      });
    }

    nextLevelBackdrop.classList.add("is-open");
    nextLevelBackdrop.setAttribute("aria-hidden", "false");
  }

  function resetSubCounters() {
    subStreak = 0;
    subGoodOrRegCount = 0;
    subAttempts = 0;
  }

  function finishAndEvaluate(tBar2, beatDur) {
    captureActive = false;
    isRunning = false;
    activeBeat = null;
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.remove("is-recording");
    }
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }

    if (!dom || !currentExercise) return;
    dom.mainBtn.disabled = false;
    dom.repeatBtn.disabled = false;
    dom.mainBtn.textContent = "Siguiente";

    // Combinar chunks PCM
    const totalLen = captureChunks.reduce((acc, c) => acc + c.length, 0);
    const pcm = new Float32Array(totalLen);
    let offset = 0;
    for (const c of captureChunks) {
      pcm.set(c, offset);
      offset += c.length;
    }

    const firstOffsetSec = captureFirstBlockCtx !== null ? captureFirstBlockCtx - tBar2 : -0.2;
    const result = analyzeRecordedSinging(pcm, captureSampleRate, firstOffsetSec, beatDur, currentExercise);
    if (!result) {
      drawStaffCanvas();
      return;
    }

    lastResult = result;
    lastBar2Dur = 4 * beatDur;
    const shiftSec = result.shiftSec || 0;
    const segStartSample = Math.max(0, Math.round((shiftSec - firstOffsetSec) * captureSampleRate));
    const segEndSample = Math.min(pcm.length, Math.round((shiftSec + lastBar2Dur - firstOffsetSec) * captureSampleRate));
    if (segEndSample - segStartSample >= 1024) {
      lastRecPcm = pcm.slice(segStartSample, segEndSample);
      lastRecSampleRate = captureSampleRate;
      if (dom && dom.playRecBtn) dom.playRecBtn.hidden = false;
    } else {
      clearLastRecording();
    }
    drawStaffCanvas();
    renderEvaluationSummary(result);

    // Guardar en registro diario y progresión de subniveles
    const isPass = GRADE_ORDER.indexOf(result.overallGrade) <= 2; // admirable, bueno, aceptable
    const isRegular = result.overallGrade === "casi";
    const today = getBusinessDayKey();
    const newEntry = {
      dayKey: today,
      levelId: activeLevelId,
      subCode: currentExercise.subCode || "S1",
      notes: currentExercise.notes.map(midiToSolfeoWithOct).join("→"),
      intervalKey: currentExercise.intervalKey,
      bpm: settings.bpm,
      grade: result.overallGrade,
      correct: isPass,
    };
    if (currentExercise.intervalDisplay && currentExercise.intervalDisplay !== currentExercise.intervalKey) {
      newEntry.intervalDisplay = currentExercise.intervalDisplay;
    }
    dayLogs.push(newEntry);

    subAttempts += 1;
    if (isPass) {
      subStreak += 1;
      subGoodOrRegCount += 1;
    } else {
      subStreak = 0;
      if (isRegular) subGoodOrRegCount += 1;
    }

    const { lvl } = getActiveSublevel(activeLevelId, activeSubIdx);
    const isLastSub = activeSubIdx >= lvl.sublevels.length - 1;

    if (!isLastSub) {
      if (subStreak >= 2 || subGoodOrRegCount >= 4 || subAttempts >= 10) {
        resetSubCounters();
        activeSubIdx += 1;
        progress.subIdx[activeLevelId] = activeSubIdx;
        syncSublevelSelectorUI();
        if (dom.phaseLabel) {
          const nextSub = lvl.sublevels[activeSubIdx];
          dom.phaseLabel.textContent = `¡Avanzas a ${nextSub.code}!`;
        }
      }
    } else if (activeLevelId < MAX_LEVEL && subStreak >= 10) {
      subStreak = 0;
      openNextLevelPrompt(activeLevelId + 1);
    }

    saveAllState();
    updateStarsForLevel(activeLevelId);
    renderLogsTable();
  }

  function renderEvaluationSummary(result) {
    if (!dom) return;
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }

    dom.phaseLabel.textContent = "";

    const summaryParts = result.noteResults.map((nr) => {
      const a = nr.analysis;
      if (a.insufficientData || a.totalVoiced < 6) {
        return `N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): silencio / poca info`;
      }
      const pctOk =
        typeof a.zonePcts.ok === "number"
          ? a.zonePcts.ok
          : (a.zonePcts.admirable || 0) + (a.zonePcts.bueno || 0) + (a.zonePcts.aceptable || 0);
      const extras = [];
      if (a.voiceType === "vibrato" && a.vibratoHz) extras.push(`vib ${a.vibratoHz}Hz`);
      if (a.glissando) extras.push("gliss");
      return `N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): ${pctOk}%${extras.length ? ` (${extras.join(", ")})` : ""}`;
    });
    dom.detailLine.textContent = summaryParts.join(" · ");
  }

  function updateStarsForLevel(levelId) {
    const recs = dayLogs.filter((r) => r.levelId === levelId);
    if (recs.length < 10) return;
    const recent = recs.slice(-20);
    const acc = recent.filter((r) => r.correct).length / recent.length;
    let stars = 0;
    if (acc >= 0.9) stars = 3;
    else if (acc >= 0.8) stars = 2;
    else if (acc >= 0.7) stars = 1;
    progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, stars);
    saveAllState();
    updateModuleLauncherSummary();
  }

  /* ==================== UI DE PANTALLAS Y CONFIGURACIÓN ==================== */
  let dom = null;

  function updateModuleLauncherSummary() {
    const el = document.getElementById("mod-singing-summary");
    if (!el) return;
    el.textContent = `Entonación de secuencias al pulso (${MAX_LEVEL} niveles)`;
  }

  function renderLevelsList() {
    if (!dom) return;
    dom.levelsList.innerHTML = "";

    const sep = document.createElement("hr");
    sep.className = "iv-levels-sep";
    dom.levelsList.appendChild(sep);

    const heading = document.createElement("h3");
    heading.className = "iv-levels-section-title";
    heading.textContent = "Niveles";
    dom.levelsList.appendChild(heading);

    for (let id = 1; id <= MAX_LEVEL; id++) {
      const lvl = LEVELS[id];
      const savedSub = Math.max(0, Math.min(lvl.sublevels.length - 1, Number(progress.subIdx[id]) || 0));
      const curSub = lvl.sublevels[savedSub];
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${lvl.block}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-sg-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.sublevels.length} subniveles (${curSub.code})</span>
          <strong>${lvl.title}</strong>
          <span class="iv-level-card-sub">${lvl.description}</span>
        </button>
        <button type="button" class="iv-level-card-info" data-sg-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-sg-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.sgOpenLevel)));
    });
    dom.levelsList.querySelectorAll("[data-sg-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.sgInfoLevel));
      });
    });
  }

  function syncSublevelSelectorUI() {
    if (!dom) return;
    const { lvl, sub, subIdx } = getActiveSublevel(activeLevelId, activeSubIdx);
    activeSubIdx = subIdx;
    if (dom.sublevelSelect) {
      dom.sublevelSelect.innerHTML = lvl.sublevels
        .map((s, idx) => `<option value="${idx}">${s.code} · ${s.title}</option>`)
        .join("");
      dom.sublevelSelect.value = String(subIdx);
    }
    if (activeScreen === "play" && dom.headerTitle) {
      dom.headerTitle.textContent = `Cantar N${activeLevelId} · ${sub.code}`;
    }
  }

  function selectSublevel(newIdx) {
    const { lvl } = getActiveSublevel(activeLevelId, newIdx);
    activeSubIdx = Math.max(0, Math.min(lvl.sublevels.length - 1, Number(newIdx) || 0));
    progress.subIdx[activeLevelId] = activeSubIdx;
    resetSubCounters();
    saveAllState();
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(activeLevelId, activeSubIdx);
    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeBeat = null;
    syncSublevelSelectorUI();
    if (dom) {
      dom.mainBtn.disabled = false;
      dom.mainBtn.textContent = "Iniciar";
      dom.repeatBtn.disabled = false;
      dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
      dom.detailLine.textContent = "";
      drawStaffCanvas();
    }
  }

  function showLevelsScreen() {
    closeNextLevelPrompt();
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    stopAllAudio();
    clearLastRecording();
    currentExercise = null;
    if (!dom) return;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = "Cantar Notas";
    const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
    if (introEl) introEl.hidden = !settings.showInstructions;
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    const { lvl, sub } = getActiveSublevel(levelId, activeSubIdx);
    return `Nivel ${lvl.id} · ${lvl.title} (${sub.code}: ${sub.title}). ${lvl.description} Escucha los 2 clics de preparación, oye las notas en el Compás 1 y cántalas siguiendo el pulso en el Compás 2.`;
  }

  function setIntroGateVisible(visible) {
    if (!dom || !dom.introGate || !dom.exerciseStage) return;
    dom.introGate.hidden = !visible;
    dom.exerciseStage.hidden = visible;
    if (visible && dom.introHide) dom.introHide.checked = false;
  }

  function openPlayScreen(levelId) {
    activeScreen = "play";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("singing");
    activeLevelId = LEVELS[levelId] ? levelId : 1;
    const savedSub = Number(progress.subIdx[activeLevelId]) || 0;
    activeSubIdx = Math.max(0, Math.min(LEVELS[activeLevelId].sublevels.length - 1, savedSub));
    resetSubCounters();
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(activeLevelId, activeSubIdx);
    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeBeat = null;

    if (!dom) return;
    const lvl = LEVELS[activeLevelId];
    dom.levelsScreen.classList.remove("is-active");
    dom.playScreen.className = `iv-screen is-active iv-theme-${lvl.block}`;
    dom.infoBtn.style.display = "flex";
    syncSublevelSelectorUI();
    dom.root.scrollTop = 0;

    dom.mainBtn.disabled = false;
    dom.mainBtn.textContent = "Iniciar";
    dom.repeatBtn.disabled = false;
    dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }
    dom.detailLine.textContent = "";
    if (settings.showInstructions) {
      if (dom.introText) dom.introText.textContent = getLevelIntroText(activeLevelId);
      setIntroGateVisible(true);
    } else {
      setIntroGateVisible(false);
      drawStaffCanvas();
      requestAnimationFrame(drawStaffCanvas);
    }
    renderLogsTable();
  }

  function openModuleInfoModal() {
    if (!dom || !dom.infoModal) return;
    dom.infoTitle.textContent = "Cantar Notas";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Entonación guiada en pentagrama</h3>
        <p>Escucha las notas de referencia en el Compás 1 (tras 2 clics de preparación) y cántalas siguiendo el pulso en el Compás 2 con lectura en tiempo real de tu afinación.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango vocal y niveles</p>
        <p>Todas las melodías se generan dentro de tu rango vocal configurado, progresando desde notas individuales hasta saltos e intervalos amplios.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Configuración</p>
        <p>Ajusta el tempo (BPM), el timbre y el volumen de la referencia desde el engranaje superior.</p>
      </div>
    `;
    dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-2";
  }

  function openLevelInfoModal(levelId) {
    if (!dom) return;
    const lvl = LEVELS[levelId] || LEVELS[1];
    const vr = getVocalRange();
    const subList = lvl.sublevels
      .map((s) => `<li><strong>${s.code}:</strong> ${s.title}</li>`)
      .join("");
    dom.infoTitle.textContent = `Nivel ${lvl.id}`;
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Nivel ${lvl.id} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Subniveles (${lvl.sublevels.length})</p>
        <ul class="iv-info-list">${subList}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango vocal configurado</p>
        <p>${midiToSolfeoWithOct(vr.lowMidi)} a ${midiToSolfeoWithOct(vr.highMidi)} (editable en Configuración general).</p>
      </div>
    `;
    dom.infoModal.className = `piano-modal-backdrop is-open iv-theme-${lvl.block}`;
  }

  function syncSettingsControls() {
    if (!dom) return;
    dom.setBpm.value = String(settings.bpm);
    dom.setBpmVal.textContent = `${settings.bpm} BPM`;
    dom.setOnlyFirst.checked = settings.onlyFirstNote;
    dom.setTimbre.value = settings.timbre;
    dom.setNoteVol.value = String(settings.noteVolume);
    dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
    dom.setClickVol.value = String(settings.clickVolume);
    dom.setClickVolVal.textContent = `${settings.clickVolume}%`;
    if (dom.setShowInstructions) {
      dom.setShowInstructions.checked = Boolean(settings.showInstructions);
    }
  }

  function renderGradeIconHTML(grade) {
    const g = grade === "regular" ? "casi" : grade === "fallido" ? "malo" : grade;
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    const st = styleMap && styleMap[g] ? styleMap[g] : { svg: "✕", color: "#dc2626" };
    const label = GRADE_LABEL[g] || g || "";
    return `<span class="log-grade-icon" style="color:${st.color};" title="${label}" aria-label="${label}">${st.svg}</span>`;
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
        const resCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        const resIcon = renderGradeIconHTML(r.grade);
        const lvlCode = r.subCode ? `N${r.levelId}-${r.subCode}` : `N${r.levelId}`;
        const intTxt = r.intervalDisplay || r.intervalKey;
        return `<tr>
          <td>${idx}</td>
          <td>${lvlCode}</td>
          <td>${r.notes}</td>
          <td>${intTxt}</td>
          <td>${r.bpm}</td>
          <td class="${resCls}">${resIcon}</td>
        </tr>`;
      },
    });
  }

  function init() {
    const root = document.getElementById("singing-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("sg-header-title"),
      levelsScreen: document.getElementById("sg-levels-screen"),
      levelsList: document.getElementById("sg-levels-list"),
      playScreen: document.getElementById("sg-play-screen"),
      introGate: document.getElementById("sg-intro-gate"),
      introText: document.getElementById("sg-intro-text"),
      introHide: document.getElementById("sg-intro-hide"),
      introStart: document.getElementById("sg-intro-start"),
      exerciseStage: document.getElementById("sg-exercise-stage"),
      sublevelSelect: document.getElementById("sg-sublevel-select"),
      phaseLabel: document.getElementById("sg-phase-label"),
      staffCanvas: document.getElementById("sg-staff-canvas"),
      playRecBtn: document.getElementById("sg-play-rec-btn"),
      playheadLine: document.getElementById("sg-playhead-line"),
      gradesBar: document.getElementById("sg-grades-bar"),
      detailLine: document.getElementById("sg-detail-line"),
      mainBtn: document.getElementById("sg-main-btn"),
      repeatBtn: document.getElementById("sg-repeat-btn"),
      infoBtn: document.getElementById("sg-info-btn"),
      infoModal: document.getElementById("sg-info-modal"),
      infoTitle: document.getElementById("sg-info-title"),
      infoBody: document.getElementById("sg-info-body"),
      infoClose: document.getElementById("sg-info-close"),
      settingsBtn: document.getElementById("sg-settings-btn"),
      settingsModal: document.getElementById("sg-settings-modal"),
      settingsClose: document.getElementById("sg-settings-close"),
      settingsDone: document.getElementById("sg-settings-done"),
      inlineLogsCount: document.getElementById("sg-inline-logs-count"),
      inlineLogsBody: document.getElementById("sg-inline-logs-body"),
      setBpm: document.getElementById("sg-set-bpm"),
      setBpmVal: document.getElementById("sg-set-bpm-val"),
      setOnlyFirst: document.getElementById("sg-set-only-first"),
      setTimbre: document.getElementById("sg-set-timbre"),
      setNoteVol: document.getElementById("sg-set-note-vol"),
      setNoteVolVal: document.getElementById("sg-set-note-vol-val"),
      setClickVol: document.getElementById("sg-set-click-vol"),
      setClickVolVal: document.getElementById("sg-set-click-vol-val"),
      setShowInstructions: document.getElementById("sg-set-show-instructions"),
    };

    if (dom.introStart) {
      dom.introStart.addEventListener("click", () => {
        if (dom.introHide && dom.introHide.checked) {
          settings.showInstructions = false;
          saveAllState();
          if (dom.setShowInstructions) dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudioCtx();
        drawStaffCanvas();
        requestAnimationFrame(drawStaffCanvas);
        stopAllAudio();
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startSingingExercise(true);
        }, 2000);
      });
    }

    if (dom.sublevelSelect) {
      dom.sublevelSelect.addEventListener("change", () => {
        selectSublevel(Number(dom.sublevelSelect.value));
      });
    }

    dom.mainBtn.addEventListener("click", () => {
      const isFresh = dom.mainBtn.textContent === "Siguiente";
      startSingingExercise(!isFresh);
    });
    dom.repeatBtn.addEventListener("click", () => startSingingExercise(true));
    if (dom.playRecBtn) {
      dom.playRecBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleRecordingPlayback();
      });
    }

    dom.infoBtn.addEventListener("click", () => {
      if (activeScreen === "levels") openModuleInfoModal();
      else openLevelInfoModal(activeLevelId);
    });
    dom.infoClose.addEventListener("click", () => dom.infoModal.classList.remove("is-open"));
    dom.infoModal.addEventListener("click", (e) => {
      if (e.target === dom.infoModal) dom.infoModal.classList.remove("is-open");
    });

    dom.settingsBtn.addEventListener("click", () => {
      syncSettingsControls();
      dom.settingsModal.classList.add("is-open");
    });
    const closeSettings = () => dom.settingsModal.classList.remove("is-open");
    dom.settingsClose.addEventListener("click", closeSettings);
    dom.settingsDone.addEventListener("click", closeSettings);
    dom.settingsModal.addEventListener("click", (e) => {
      if (e.target === dom.settingsModal) closeSettings();
    });

    if (dom.staffCanvas) {
      dom.staffCanvas.addEventListener("click", handleCanvasClick);
    }
    window.addEventListener("resize", () => {
      if (activeScreen === "play") drawStaffCanvas();
    });

    dom.setBpm.addEventListener("input", () => {
      settings.bpm = Number(dom.setBpm.value);
      dom.setBpmVal.textContent = `${settings.bpm} BPM`;
      saveAllState();
      updateModuleLauncherSummary();
      if (activeScreen === "play") {
        if (!isRunning && !lastResult) {
          dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
        }
        drawStaffCanvas();
      }
    });
    dom.setOnlyFirst.addEventListener("change", () => {
      settings.onlyFirstNote = dom.setOnlyFirst.checked;
      saveAllState();
    });
    dom.setTimbre.addEventListener("change", () => {
      settings.timbre = dom.setTimbre.value;
      saveAllState();
    });
    dom.setNoteVol.addEventListener("input", () => {
      settings.noteVolume = Number(dom.setNoteVol.value);
      dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
      saveAllState();
    });
    dom.setClickVol.addEventListener("input", () => {
      settings.clickVolume = Number(dom.setClickVol.value);
      dom.setClickVolVal.textContent = `${settings.clickVolume}%`;
      saveAllState();
    });
    if (dom.setShowInstructions) {
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = dom.setShowInstructions.checked;
        saveAllState();
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });
    }

    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", renderSingingStats);
    }
    renderSingingStats();
  }

  /* ==================== ESTADÍSTICA DE CANTAR NOTAS (PROGRESO) ==================== */
  const SING_INTERVAL_LIST = Object.values(INTERVAL_META).sort((a, b) => a.semi - b.semi);

  function formatDayKeyDMY(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return "";
    const [y, m, d] = dayKey.split("-");
    return `${d}/${m}/${y}`;
  }

  function getStatsRowClass(good, bad) {
    const total = good + bad;
    if (total < 20) return "";
    if (bad / total > 0.2) return "is-row-bad";
    if (good / total >= 0.9) return "is-row-good";
    return "";
  }

  function formatGoodCell(n) {
    return n > 0 ? `<span class="stats-val-good">${n}</span>` : `<span class="stats-val-zero">-</span>`;
  }

  function formatBadCell(n) {
    return n > 0 ? `<span class="stats-val-bad">${n}</span>` : `<span class="stats-val-zero">-</span>`;
  }

  function formatAccCell(good, bad) {
    const total = good + bad;
    if (total === 0) return `<span class="stats-val-zero">-</span>`;
    return `${Math.round((good / total) * 100)}%`;
  }

  function renderSingingStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const report = selectEl.value;
    if (report !== "singing_abs" && report !== "singing_notes") return;

    let total = 0;
    let minDay = null;
    let maxDay = null;
    const validLogs = [];

    for (const r of dayLogs) {
      if (!r || typeof r !== "object" || !r.intervalKey || !INTERVAL_META[r.intervalKey]) continue;
      validLogs.push(r);
      total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!minDay || r.dayKey < minDay) minDay = r.dayKey;
        if (!maxDay || r.dayKey > maxDay) maxDay = r.dayKey;
      }
    }

    if (report === "singing_notes") {
      const map = new Map();
      for (const r of validLogs) {
        const notesLabel = typeof r.notes === "string" ? r.notes : "";
        if (!notesLabel) continue;
        const key = `${notesLabel}|${r.intervalKey}`;
        let row = map.get(key);
        if (!row) {
          row = {
            notesLabel,
            intervalKey: r.intervalKey,
            label: INTERVAL_META[r.intervalKey].label,
            semi: INTERVAL_META[r.intervalKey].semi,
            good: 0,
            bad: 0,
          };
          map.set(key, row);
        }
        if (r.correct) row.good += 1;
        else row.bad += 1;
      }

      const rows = Array.from(map.values()).sort((a, b) => {
        if (a.semi !== b.semi) return a.semi - b.semi;
        return a.notesLabel.localeCompare(b.notesLabel);
      });

      if (rows.length === 0) {
        containerEl.innerHTML = `<div class="stats-empty-msg">Sin registros aún.</div>`;
      } else {
        const bodyHtml = rows
          .map((row) => {
            const cls = getStatsRowClass(row.good, row.bad);
            return `<tr${cls ? ` class="${cls}"` : ""}>
              <td><strong>${row.notesLabel}</strong></td>
              <td>${row.label}</td>
              <td>${formatGoodCell(row.good)}</td>
              <td>${formatBadCell(row.bad)}</td>
              <td>${formatAccCell(row.good, row.bad)}</td>
            </tr>`;
          })
          .join("");

        containerEl.innerHTML = `<table class="stats-table">
          <thead>
            <tr>
              <th>Notas</th>
              <th>Intervalo</th>
              <th>Aprob.</th>
              <th>Fall.</th>
              <th>Acierto</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
        </table>`;
      }
    } else {
      const map = new Map();
      for (const it of SING_INTERVAL_LIST) {
        map.set(it.key, {
          key: it.key,
          label: it.label,
          good: 0,
          bad: 0,
          bestGradeIdx: 99,
        });
      }

      for (const r of validLogs) {
        const row = map.get(r.intervalKey);
        if (r.correct) row.good += 1;
        else row.bad += 1;
        const gi = GRADE_ORDER.indexOf(r.grade);
        if (gi >= 0 && gi < row.bestGradeIdx) row.bestGradeIdx = gi;
      }

      const bodyHtml = SING_INTERVAL_LIST.map((it) => {
        const row = map.get(it.key);
        const cls = getStatsRowClass(row.good, row.bad);
        const bestLabel =
          row.bestGradeIdx < GRADE_ORDER.length
            ? GRADE_LABEL[GRADE_ORDER[row.bestGradeIdx]]
            : `<span class="stats-val-zero">-</span>`;
        return `<tr${cls ? ` class="${cls}"` : ""}>
          <td><strong>${row.label}</strong></td>
          <td>${formatGoodCell(row.good)}</td>
          <td>${formatBadCell(row.bad)}</td>
          <td>${formatAccCell(row.good, row.bad)}</td>
          <td>${bestLabel}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr>
            <th>Intervalo</th>
            <th>Aprob.</th>
            <th>Fall.</th>
            <th>Acierto</th>
            <th>Mejor</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
    }

    if (total === 0) {
      footerEl.textContent = "Sin ejercicios de cantar notas registrados aún.";
    } else {
      const noun = total === 1 ? "ejercicio" : "ejercicios";
      const line1 = `Estadística respecto de ${total} ${noun}.`;
      const line2 =
        minDay && maxDay
          ? `<br>Durante el periodo del ${formatDayKeyDMY(minDay)} al ${formatDayKeyDMY(maxDay)}`
          : "";
      footerEl.innerHTML = `${line1}${line2}`;
    }
  }

  window.TrinoSinging = {
    init,
    onEnter() {
      showLevelsScreen();
      renderLogsTable();
    },
    onLeave() {
      stopAllAudio();
      releaseMicrophone();
    },
    handleBack() {
      if (activeScreen === "play") {
        showLevelsScreen();
        return true;
      }
      return false;
    },
    renderStats: renderSingingStats,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
