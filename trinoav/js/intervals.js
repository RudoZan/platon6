(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NATURAL_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
  const RESTRICTED_TONICS = [36, 38, 40, 41, 43, 45, 48, 50, 52, 53, 55, 57, 60, 62, 64, 65, 67, 69];

  const INTERVALS = {
    "1J": { key: "1J", semitones: 0, label: "Unísono" },
    "2m": { key: "2m", semitones: 1, label: "2ª Menor" },
    "2M": { key: "2M", semitones: 2, label: "2ª Mayor" },
    "3m": { key: "3m", semitones: 3, label: "3ª Menor" },
    "3M": { key: "3M", semitones: 4, label: "3ª Mayor" },
    "4J": { key: "4J", semitones: 5, label: "4ª Justa" },
    "4A": { key: "4A", semitones: 6, label: "Tritono" },
    "5J": { key: "5J", semitones: 7, label: "5ª Justa" },
    "6m": { key: "6m", semitones: 8, label: "6ª Menor" },
    "6M": { key: "6M", semitones: 9, label: "6ª Mayor" },
    "7m": { key: "7m", semitones: 10, label: "7ª Menor" },
    "7M": { key: "7M", semitones: 11, label: "7ª Mayor" },
    "8J": { key: "8J", semitones: 12, label: "8ª Justa" },
    "9m": { key: "9m", semitones: 13, label: "9ª Menor" },
    "9M": { key: "9M", semitones: 14, label: "9ª Mayor" },
    "10m": { key: "10m", semitones: 15, label: "10ª Menor" },
    "10M": { key: "10M", semitones: 16, label: "10ª Mayor" },
    "11J": { key: "11J", semitones: 17, label: "11ª Justa" },
    "11A": { key: "11A", semitones: 18, label: "11ª Aumentada" },
    "13m": { key: "13m", semitones: 20, label: "13ª Menor" },
    "13M": { key: "13M", semitones: 21, label: "13ª Mayor" },
  };

  const LEVELS = {
    1: {
      id: 1,
      mode: "restricted",
      title: "Unísono y 2ª Mayor",
      rangeText: "Do2 a Si4 (Octavas 2, 3 y 4 · Clave de Fa y Sol).",
      notesText: "Tónicas: Do, Re, Mi, Fa, Sol, La · Notas usadas: solo naturales (Do, Re, Mi, Fa, Sol, La, Si).",
      options: ["1J", "2M"],
    },
    2: {
      id: 2,
      mode: "restricted",
      title: "Unísono, 2ª y 3ª Mayor",
      rangeText: "Do2 a Si4 (Octavas 2, 3 y 4 · Clave de Fa y Sol).",
      notesText: "Tónicas: Do, Re, Mi, Fa, Sol, La · Notas usadas: solo naturales (Do, Re, Mi, Fa, Sol, La, Si).",
      options: ["1J", "2M", "3M"],
    },
    3: {
      id: 3,
      mode: "restricted",
      title: "Unísono, 2ª M, 3ª M y 5ª Justa",
      rangeText: "Do2 a Mi5 (Octavas 2, 3 y 4 · Clave de Fa y Sol).",
      notesText: "Tónicas: Do, Re, Mi, Fa, Sol, La · Notas usadas: solo naturales (Do, Re, Mi, Fa, Sol, La, Si).",
      options: ["1J", "2M", "3M", "5J"],
    },
    4: {
      id: 4,
      mode: "restricted",
      title: "Mayores y Justos",
      rangeText: "Do2 a La5 (Octavas 2, 3 y 4 · Clave de Fa y Sol).",
      notesText: "Tónicas: Do, Re, Mi, Fa, Sol, La · Notas usadas: solo naturales (Do, Re, Mi, Fa, Sol, La, Si).",
      options: ["1J", "2M", "3M", "4J", "5J", "8J"],
    },
    5: {
      id: 5,
      mode: "natural",
      title: "Unísono, 2ª Menor y 2ª Mayor",
      rangeText: "Tónica entre Do2 y Do5 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["1J", "2m", "2M"],
    },
    6: {
      id: 6,
      mode: "natural",
      title: "Segundas y Terceras Completas",
      rangeText: "Tónica entre Do2 y Do5 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["1J", "2m", "2M", "3m", "3M"],
    },
    7: {
      id: 7,
      mode: "natural",
      title: "Primera Mitad de la Octava",
      rangeText: "Tónica entre Do2 y Do5 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["1J", "2m", "2M", "3m", "3M", "4J", "5J"],
    },
    8: {
      id: 8,
      mode: "natural",
      title: "4ª Justa, Tritono y 5ª Justa",
      rangeText: "Tónica entre Do2 y Sol4 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["4J", "4A", "5J"],
    },
    9: {
      id: 9,
      mode: "natural",
      title: "Quinta y Sextas (6ª m y 6ª M)",
      rangeText: "Tónica entre Do2 y Fa4 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["5J", "6m", "6M"],
    },
    10: {
      id: 10,
      mode: "natural",
      title: "Séptimas y Octava (7ª m, 7ª M y 8ª J)",
      rangeText: "Tónica entre Do2 y Re4 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["7m", "7M", "8J"],
    },
    11: {
      id: 11,
      mode: "natural",
      title: "Intervalos Amplios (5ª a 8ª)",
      rangeText: "Tónica entre Do2 y Fa4 · 2ª nota hasta Do5.",
      notesText: "Tónica (1ª nota): solo escala de Do natural (Do, Re, Mi, Fa, Sol, La, Si) · 2ª nota: libre según el intervalo (incluye ♯).",
      options: ["5J", "6m", "6M", "7m", "7M", "8J"],
    },
    12: {
      id: 12,
      mode: "chromatic",
      title: "Escala Mayor / Justos (1 Octava)",
      rangeText: "De Do2 a Do5 · Desde Do2 hasta Do5.",
      notesText: "Tónica y 2ª nota: las 12 notas cromáticas (Do, Do#, Re, Re#, Mi, Fa, Fa#, Sol, Sol#, La, La#, Si).",
      options: ["1J", "2M", "3M", "4J", "5J", "6M", "7M", "8J"],
    },
    13: {
      id: 13,
      mode: "chromatic",
      title: "Todos los Intervalos (1 Octava)",
      rangeText: "De Do2 a Do5 · Desde Do2 hasta Do5.",
      notesText: "Tónica y 2ª nota: las 12 notas cromáticas (Do, Do#, Re, Re#, Mi, Fa, Fa#, Sol, Sol#, La, La#, Si).",
      options: ["1J", "2m", "2M", "3m", "3M", "4J", "4A", "5J", "6m", "6M", "7m", "7M", "8J"],
    },
    14: {
      id: 14,
      mode: "chromatic",
      title: "De 5ª a 13ª (Intervalos Compuestos)",
      rangeText: "De Do2 a Do5 · Desde Do2 hasta Do5.",
      notesText: "Tónica y 2ª nota: las 12 notas cromáticas (Do, Do#, Re, Re#, Mi, Fa, Fa#, Sol, Sol#, La, La#, Si).",
      options: ["5J", "6m", "6M", "7m", "7M", "8J", "9m", "9M", "10m", "10M", "11J", "11A", "13m", "13M"],
    },
  };

  const TONIC_SUBLEVELS = {
    1: [48],
    2: [60],
    3: [36, 48, 60],
    4: [43, 55, 67],
    5: null, // Cualquier tónica válida del nivel
  };

  const STORAGE_KEYS = {
    settings: "trino_settings_v2",
    progress: "trino_interval_progress_v1",
    progressive: "trino_progressive_state_v1",
    logs: "trino_day_logs_v1",
    diffArchive: "trino_interval_diff_archive_v1",
  };

  const MAX_LOGS = 1000;

  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    timbre: "piano",
    volume: 80,
    delayCorrect: 2, // 0, 1, 2, 3 o null
    delayWrong: null, // 0, 1, 2, 3 o null
    timeLimit: null, // null, 1, 2, 3, 5, 10
    showInstructions: true,
  };

  /* ==================== UTILIDADES DE FECHA Y NOTAS ==================== */
  function getBusinessDayKey(dateObj = new Date()) {
    const shifted = new Date(dateObj.getTime() - 2 * 3600 * 1000);
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, "0");
    const d = String(shifted.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function diffBusinessDays(dayKeyA, dayKeyB) {
    if (!dayKeyA || !dayKeyB) return 0;
    const [ya, ma, da] = dayKeyA.split("-").map(Number);
    const [yb, mb, db] = dayKeyB.split("-").map(Number);
    const utcA = Date.UTC(ya, ma - 1, da);
    const utcB = Date.UTC(yb, mb - 1, db);
    return Math.max(0, Math.round((utcA - utcB) / 86400000));
  }

  function midiToSolfeoNoOct(midi) {
    return SOLFEO[((midi % 12) + 12) % 12];
  }

  function midiToSolfeoWithOct(midi) {
    const oct = Math.floor(midi / 12) - 1;
    return `${midiToSolfeoNoOct(midi)}${oct}`;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function isNaturalMidi(midi) {
    return NATURAL_PCS.has(((midi % 12) + 12) % 12);
  }

  function progressiveLabel(subLevelId, tonicSubLevelId) {
    return subLevelId <= 11 ? `N${subLevelId}-S${tonicSubLevelId}` : `N${subLevelId}`;
  }

  function safeLoad(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignorar cuota o modo privado
    }
  }

  /* ==================== PARES VÁLIDOS POR NIVEL ==================== */
  function getValidTonicsFor(levelId, intervalKey, tonicSubLevelId = null) {
    const lvl = LEVELS[levelId];
    const semi = INTERVALS[intervalKey].semitones;
    const diffApi = window.TrinoDifficulty;
    const bounds = diffApi
      ? diffApi.getAudioRangeBounds(36, 72, semi)
      : { mode: "wide", minMidi: 36, maxMidi: 72 };
    let tonics = [];

    if (lvl.mode === "restricted") {
      if (bounds.mode === "vocal") {
        const restrictedPcs = new Set([0, 2, 4, 5, 7, 9]);
        const maxT = Math.max(bounds.minMidi, bounds.maxMidi - semi);
        for (let t = bounds.minMidi; t <= maxT; t++) {
          if (restrictedPcs.has(((t % 12) + 12) % 12) && isNaturalMidi(t + semi)) {
            tonics.push(t);
          }
        }
        if (!tonics.length) {
          tonics = RESTRICTED_TONICS.filter((t) => isNaturalMidi(t + semi));
          if (diffApi) tonics = diffApi.filterTonicsByAudioRange(tonics, 36, 72, semi);
        }
      } else {
        tonics = RESTRICTED_TONICS.filter((t) => isNaturalMidi(t + semi));
        if (diffApi) tonics = diffApi.filterTonicsByAudioRange(tonics, 36, 72, semi);
      }
    } else if (lvl.mode === "natural") {
      const minT = bounds.minMidi;
      const maxT = Math.max(minT, bounds.maxMidi - semi);
      for (let t = minT; t <= maxT; t++) {
        if (isNaturalMidi(t)) tonics.push(t);
      }
      if (!tonics.length) tonics.push(isNaturalMidi(minT) ? minT : minT + 1);
    } else {
      const minT = bounds.minMidi;
      const maxT = Math.max(minT, bounds.maxMidi - semi);
      for (let t = minT; t <= maxT; t++) {
        tonics.push(t);
      }
    }

    if (tonicSubLevelId && levelId <= 11) {
      const allowed = TONIC_SUBLEVELS[tonicSubLevelId];
      if (allowed) {
        const filtered = tonics.filter((t) => allowed.includes(t));
        if (filtered.length > 0) return filtered;
      }
    }
    return tonics;
  }

  function getAllValidTonicsOfLevel(levelId) {
    const lvl = LEVELS[levelId];
    const set = new Set();
    lvl.options.forEach((opt) => {
      getValidTonicsFor(levelId, opt, null).forEach((t) => set.add(t));
    });
    return Array.from(set).sort((a, b) => a - b);
  }

  function getCommonValidTonicsOfLevel(levelId) {
    const lvl = LEVELS[levelId];
    if (!lvl || !lvl.options || !lvl.options.length) return [];
    let common = null;
    lvl.options.forEach((opt) => {
      const validSet = new Set(getValidTonicsFor(levelId, opt, null));
      if (common === null) {
        common = validSet;
      } else {
        common = new Set(Array.from(common).filter((t) => validSet.has(t)));
      }
    });
    const res = common ? Array.from(common).sort((a, b) => a - b) : [];
    return res.length ? res : getAllValidTonicsOfLevel(levelId);
  }

  /* ==================== ESTADO PERSISTIDO ==================== */
  let settings = { ...DEFAULT_SETTINGS, ...safeLoad(STORAGE_KEYS.settings, {}) };
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) {
    settings.timbre = "piano";
  }
  if (settings.delayCorrect === 1 && !settings.customDelayOk) {
    settings.delayCorrect = 2;
  }
  let progress = safeLoad(STORAGE_KEYS.progress, { stars: {}, challengeStars: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.challengeStars) progress.challengeStars = {};

  let dayLogs = safeLoad(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  let diffArchive = safeLoad(STORAGE_KEYS.diffArchive, {});
  if (!diffArchive || typeof diffArchive !== "object" || Array.isArray(diffArchive)) {
    diffArchive = {};
  }

  let progState = {
    subLevelId: 1,
    tonicSubLevelId: 1,
    consecutiveGood: 0,
    exerciseNumber: 0,
    badExercises: [],
    lastUnisonMidi: null,
    lastDayKey: null,
    ...safeLoad(STORAGE_KEYS.progressive, {}),
  };

  let activeLevelId = 0; // -1 = Refuerzo, 0 = Progresivo, 1..14 = directos
  let activeScreen = "levels"; // "levels" | "play"
  let sessionStarted = false;
  let currentQuestion = null; // { midi1, midi2, interval, levelId, label, isRetry }
  let reinforceAnalysis = null;
  let reinforceSession = null;
  let pendingCycleCompleteStats = null;
  let challengeState = null;
  let pendingChallengeResult = null;
  let challengeTimer = null;
  let questionAnswered = false;
  let initialAnswerCorrect = false;
  let answerStartMs = null;
  let fullRepeatCount = 0;
  let singleNoteRepeatCount = 0;
  let currentQuestionExtraWrongClicks = 0;
  let currentLogEntry = null;
  let currentAnswerContext = null;
  let frozenWeights = null;
  let directCycle = { groupIdx: 0, countInGroup: 0, extendedCount: 0, fixedTonic: null, usedTonics: [] };
  let directBadExercises = [];
  let directExerciseNumber = 0;
  let progSubFails = 0;
  let playbackEndTimer = null;
  let noteHighlightTimers = [];
  let noteRevealFlashTimer = null;
  let autoAdvanceTimer = null;
  let introStartTimer = null;
  let limitRafId = null;
  let limitStartMs = 0;
  let audioCtx = null;
  let activeNodes = [];

  function saveAllState() {
    safeSave(STORAGE_KEYS.settings, settings);
    safeSave(STORAGE_KEYS.progress, progress);
    safeSave(STORAGE_KEYS.progressive, progState);
    if (dayLogs.length > MAX_LOGS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOGS);
      if (window.TrinoDifficulty) {
        window.TrinoDifficulty.archiveOverflowRecords(
          diffArchive,
          overflow,
          (r) => {
            const norm = normalizeIntervalLog(r);
            if (!norm || !norm.intervalKey) return [];
            const keys = [`abs:${norm.intervalKey}`];
            if (norm.midi1 !== null && norm.midi2 !== null) {
              keys.push(`notes:${norm.midi1}|${norm.midi2}|${norm.intervalKey}`);
            }
            const effId = r.effectiveLevelId || r.levelId;
            if (effId > 0) keys.push(`lvl:${effId}|${norm.intervalKey}`);
            return keys;
          },
          (r) => window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale)
        );
      }
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("intervals", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOGS);
    }
    safeSave(STORAGE_KEYS.logs, dayLogs);
    safeSave(STORAGE_KEYS.diffArchive, diffArchive);
  }

  /* ==================== REGLA COMBINADA DE INICIO DE DÍA ==================== */
  function isLabelMastered(label) {
    const matching = dayLogs.filter((r) => r.progressiveLabel === label);
    if (matching.length < 20) return false;
    const last20 = matching.slice(matching.length - 20);
    const hits = last20.filter((r) => r.correct).length;
    return hits / 20 >= 0.9;
  }

  function getProgressiveStartPosition() {
    const today = getBusinessDayKey();

    if (!progState.lastDayKey) {
      // Primer uso absoluto: buscar primer subnivel no dominado si hay historial, o N1-S1
      for (let lvl = 1; lvl <= 11; lvl++) {
        for (let s = 1; s <= 5; s++) {
          if (!isLabelMastered(progressiveLabel(lvl, s))) {
            return { subLevelId: lvl, tonicSubLevelId: s };
          }
        }
      }
      for (let lvl = 12; lvl <= 13; lvl++) {
        if (!isLabelMastered(progressiveLabel(lvl, 1))) {
          return { subLevelId: lvl, tonicSubLevelId: 1 };
        }
      }
      return { subLevelId: 14, tonicSubLevelId: 1 };
    }

    const daysElapsed = diffBusinessDays(today, progState.lastDayKey);
    if (daysElapsed === 0) {
      return {
        subLevelId: progState.subLevelId,
        tonicSubLevelId: progState.tonicSubLevelId,
      };
    }

    // Combinación de ambas reglas:
    // 1) Retrocede 1 nivel por cada día transcurrido (mínimo N1)
    const decayedLevel = Math.max(1, progState.subLevelId - daysElapsed);

    // 2) En N1–N11, arranca en el subnivel más alto que corresponda según dominio (≥90% en últimos 20)
    if (decayedLevel <= 11) {
      let chosenSub = 1;
      for (let s = 1; s <= 4; s++) {
        if (isLabelMastered(progressiveLabel(decayedLevel, s))) {
          chosenSub = s + 1;
        } else {
          break;
        }
      }
      return { subLevelId: decayedLevel, tonicSubLevelId: chosenSub };
    }

    return { subLevelId: decayedLevel, tonicSubLevelId: 1 };
  }

  function syncProgressiveDay() {
    const today = getBusinessDayKey();
    if (progState.lastDayKey !== today) {
      const startPos = getProgressiveStartPosition();
      progState.subLevelId = startPos.subLevelId;
      progState.tonicSubLevelId = startPos.tonicSubLevelId;
      progState.consecutiveGood = 0;
      progState.exerciseNumber = 0;
      progState.badExercises = [];
      progState.lastDayKey = today;
      saveAllState();
    }
  }

  /* ==================== PONDERACIÓN DE OPCIONES ==================== */
  function getReinforceCfg() {
    if (window.TrinoDifficulty && window.TrinoDifficulty.getReinforceConfig) {
      return window.TrinoDifficulty.getReinforceConfig();
    }
    return { key: "moderate", cleanStartCount: 5, maxWeight: 3, retryRepeats: 1, extendCycle: false };
  }

  function getTodayCountForLevel(effectiveLevelId) {
    const today = getBusinessDayKey();
    let count = 0;
    for (let i = 0; i < dayLogs.length; i++) {
      const r = dayLogs[i];
      if (r && r.dayKey === today && r.effectiveLevelId === effectiveLevelId) count++;
    }
    return count;
  }

  function computeFrozenWeights(effectiveLevelId) {
    const lvl = LEVELS[effectiveLevelId];
    const diffApi = window.TrinoDifficulty;
    const todayLevelCount = getTodayCountForLevel(effectiveLevelId);
    const shouldWeight = diffApi ? diffApi.shouldApplyWeight(todayLevelCount) : false;

    if (!shouldWeight) {
      const weights = {};
      lvl.options.forEach((opt) => {
        weights[opt] = 1;
      });
      frozenWeights = { levelId: effectiveLevelId, weights, weighted: false };
      return;
    }

    const bucketsByOpt = {};
    lvl.options.forEach((opt) => {
      const m = new Map();
      diffApi.mergeArchiveIntoDayBuckets(m, diffArchive[`lvl:${effectiveLevelId}|${opt}`]);
      bucketsByOpt[opt] = m;
    });

    dayLogs.forEach((r) => {
      if (r.effectiveLevelId !== effectiveLevelId || !bucketsByOpt[r.interval]) return;
      const d = diffApi.normalizeDifficulty(r.difficulty, r.diffScale);
      const dk = diffApi.extractDayKey(r);
      if (d !== null && dk) {
        diffApi.addToDayBuckets(bucketsByOpt[r.interval], dk, d);
      }
    });

    const aggByOpt = {};
    lvl.options.forEach((opt) => {
      aggByOpt[opt] = diffApi.aggregateFromDayBuckets(bucketsByOpt[opt], { activeDays: 10, minExercises: 5 });
    });

    const allHaveFive = lvl.options.every((opt) => aggByOpt[opt].count >= 5);
    const weights = {};
    lvl.options.forEach((opt) => {
      if (!allHaveFive) {
        weights[opt] = 1;
      } else {
        weights[opt] = diffApi.computeSamplingWeight(aggByOpt[opt].sum, aggByOpt[opt].count);
      }
    });
    frozenWeights = { levelId: effectiveLevelId, weights, weighted: true };
  }

  function pickWeightedInterval(options, weightsMap) {
    let total = 0;
    options.forEach((opt) => {
      total += weightsMap[opt] || 1;
    });
    let r = Math.random() * total;
    for (let i = 0; i < options.length; i++) {
      r -= weightsMap[options[i]] || 1;
      if (r <= 0) return options[i];
    }
    return options[options.length - 1];
  }

  /* ==================== GENERACIÓN DE PREGUNTAS ==================== */
  function getRecentExercises(isProgressive, levelId, count = 3) {
    const today = getBusinessDayKey();
    const filtered = isProgressive
      ? dayLogs.filter((r) => r.dayKey === today && r.levelId === 0)
      : dayLogs.filter((r) => r.dayKey === today && r.levelId === levelId);
    return filtered.slice(-count);
  }

  function isThirdConsecutiveIdentical(candidate, recentTwo) {
    if (recentTwo.length < 2) return false;
    return recentTwo.every(
      (r) => r.interval === candidate.interval && r.midi1 === candidate.midi1 && r.midi2 === candidate.midi2
    );
  }

  function isFourthConsecutiveSameInterval(intervalKey, recentThree) {
    if (recentThree.length < 3) return false;
    return recentThree.every((r) => r.interval === intervalKey);
  }

  function nextDirectTonic(levelId) {
    const cfg = getReinforceCfg();
    // 4 grupos de 5 preguntas con tónica fija; 5º grupo de 20 con tónica libre
    if (directCycle.groupIdx < 4) {
      if (directCycle.countInGroup === 0 || directCycle.fixedTonic === null) {
        const allT = getCommonValidTonicsOfLevel(levelId);
        const unused = allT.filter((t) => !directCycle.usedTonics.includes(t));
        const pool = unused.length ? unused : allT;
        directCycle.fixedTonic = pool[Math.floor(Math.random() * pool.length)];
        directCycle.usedTonics.push(directCycle.fixedTonic);
        directCycle.extendedCount = 0;
      }
      const chosen = directCycle.fixedTonic;
      directCycle.countInGroup++;
      if (directCycle.countInGroup >= 5) {
        const shouldExtend =
          cfg.retryRepeats > 0 && directBadExercises.length > 0 && directCycle.extendedCount < 3;
        if (shouldExtend) {
          directCycle.extendedCount++;
        } else {
          directCycle.groupIdx++;
          directCycle.countInGroup = 0;
          directCycle.extendedCount = 0;
          directCycle.fixedTonic = null;
          computeFrozenWeights(levelId);
        }
      }
      return chosen;
    }

    // 5º grupo: 20 preguntas con tónica libre
    directCycle.countInGroup++;
    if (directCycle.countInGroup >= 20) {
      directCycle = { groupIdx: 0, countInGroup: 0, extendedCount: 0, fixedTonic: null, usedTonics: [] };
      computeFrozenWeights(levelId);
    }
    return null;
  }

  function generateNextQuestion() {
    if (challengeState && challengeState.active && challengeState.deck && challengeState.deck[challengeState.current]) {
      return challengeState.deck[challengeState.current];
    }
    if (activeLevelId === -1 && reinforceSession) {
      const spec = reinforceSession.nextQuestionSpec();
      if (spec) {
        const semi = INTERVALS[spec.targetKey].semitones;
        const bounds = window.TrinoDifficulty
          ? window.TrinoDifficulty.getAudioRangeBounds(36, 72, semi)
          : { minMidi: 36, maxMidi: 72 };
        const maxT = Math.max(bounds.minMidi, bounds.maxMidi - semi);
        const tonics = [];
        for (let t = bounds.minMidi; t <= maxT; t++) tonics.push(t);
        const recentTwo = getRecentExercises(false, -1, 2);
        let chosen = null;
        for (let attempt = 0; attempt < 25; attempt++) {
          const midi1 = tonics[Math.floor(Math.random() * tonics.length)];
          const cand = {
            midi1,
            midi2: midi1 + semi,
            interval: spec.targetKey,
            levelId: -1,
            effectiveLevelId: -1,
            progressiveLabel: "Ref",
            isRetry: false,
            priorSessionFails: 0,
            reinforceOptions: spec.options,
            reinforceBadge: spec.stepBadge,
          };
          chosen = cand;
          if (!isThirdConsecutiveIdentical(cand, recentTwo)) break;
        }
        return chosen;
      }
    }

    const isProgressive = activeLevelId === 0;
    if (isProgressive) syncProgressiveDay();

    const effectiveLevelId = isProgressive ? progState.subLevelId : activeLevelId;
    const tonicSub = isProgressive && effectiveLevelId <= 11 ? progState.tonicSubLevelId : null;
    const lvl = LEVELS[effectiveLevelId];
    const cfg = getReinforceCfg();

    const shouldNowWeight = window.TrinoDifficulty
      ? window.TrinoDifficulty.shouldApplyWeight(getTodayCountForLevel(effectiveLevelId))
      : false;
    if (!frozenWeights || frozenWeights.levelId !== effectiveLevelId || frozenWeights.weighted !== shouldNowWeight) {
      computeFrozenWeights(effectiveLevelId);
    }

    const recentThree = getRecentExercises(isProgressive, activeLevelId, 3);
    const recentTwo = recentThree.slice(-2);
    const progLbl = isProgressive ? progressiveLabel(effectiveLevelId, progState.tonicSubLevelId) : null;

    // 1. Reintento obligatorio en Progresivo (si la configuración repite fallos)
    if (isProgressive && cfg.retryRepeats > 0 && progState.badExercises.length > 0) {
      const nextExNum = progState.exerciseNumber + 1;
      const eligibleIdxs = [];
      progState.badExercises.forEach((b, idx) => {
        if (nextExNum >= b.retryByExercise) eligibleIdxs.push(idx);
      });

      if (eligibleIdxs.length > 0) {
        let chosenRetryIdx = -1;
        for (const idx of eligibleIdxs) {
          const item = progState.badExercises[idx];
          if (!isThirdConsecutiveIdentical(item, recentTwo)) {
            chosenRetryIdx = idx;
            break;
          }
        }
        if (chosenRetryIdx !== -1) {
          const [retry] = progState.badExercises.splice(chosenRetryIdx, 1);
          saveAllState();
          return {
            midi1: retry.midi1,
            midi2: retry.midi2,
            interval: retry.interval,
            levelId: activeLevelId,
            effectiveLevelId,
            progressiveLabel: progLbl,
            isRetry: true,
            priorSessionFails: retry.failCount || 1,
            remainingRetries: retry.remainingRetries || 1,
          };
        }
      }
    }

    // 1b. Reintento en Niveles Directos (si la configuración repite fallos, sin consumir cuota del bloque)
    if (!isProgressive && cfg.retryRepeats > 0 && directBadExercises.length > 0) {
      const nextExNum = directExerciseNumber + 1;
      const eligibleIdx = directBadExercises.findIndex(
        (b) => nextExNum >= b.retryByExercise && !isThirdConsecutiveIdentical(b, recentTwo)
      );
      if (eligibleIdx !== -1) {
        const [retry] = directBadExercises.splice(eligibleIdx, 1);
        return {
          midi1: retry.midi1,
          midi2: retry.midi2,
          interval: retry.interval,
          levelId: activeLevelId,
          effectiveLevelId,
          progressiveLabel: null,
          isRetry: true,
          priorSessionFails: retry.failCount || 1,
          remainingRetries: retry.remainingRetries || 1,
        };
      }
    }

    // 2. Generación ponderada normal
    const forcedDirectTonic = !isProgressive ? nextDirectTonic(effectiveLevelId) : null;

    for (let attempt = 0; attempt < 40; attempt++) {
      let intervalKey = pickWeightedInterval(lvl.options, frozenWeights.weights);
      let tonics = getValidTonicsFor(effectiveLevelId, intervalKey, tonicSub);

      if (forcedDirectTonic !== null && tonics.includes(forcedDirectTonic)) {
        tonics = [forcedDirectTonic];
      }
      if (!tonics.length) continue;

      const midi1 = tonics[Math.floor(Math.random() * tonics.length)];

      // Evitar unísonos repetidos en la misma tónica
      if (intervalKey === "1J" && isProgressive && progState.lastUnisonMidi === midi1) {
        const altOpts = lvl.options.filter(
          (k) => k !== "1J" && getValidTonicsFor(effectiveLevelId, k, tonicSub).includes(midi1)
        );
        if (altOpts.length > 0) {
          intervalKey = pickWeightedInterval(altOpts, frozenWeights.weights);
        }
      }

      const midi2 = midi1 + INTERVALS[intervalKey].semitones;
      const candidate = {
        midi1,
        midi2,
        interval: intervalKey,
        levelId: activeLevelId,
        effectiveLevelId,
        progressiveLabel: progLbl,
        isRetry: false,
        priorSessionFails: 0,
      };

      const tooManySameInterval =
        lvl.options.length > 1 && isFourthConsecutiveSameInterval(candidate.interval, recentThree);
      if ((!isThirdConsecutiveIdentical(candidate, recentTwo) && !tooManySameInterval) || attempt === 39) {
        if (candidate.interval === "1J" && isProgressive) {
          progState.lastUnisonMidi = candidate.midi1;
        }
        return candidate;
      }
    }

    const fallbackOpt = lvl.options[0];
    const fallbackTonic = getValidTonicsFor(effectiveLevelId, fallbackOpt, tonicSub)[0] || 48;
    return {
      midi1: fallbackTonic,
      midi2: fallbackTonic + INTERVALS[fallbackOpt].semitones,
      interval: fallbackOpt,
      levelId: activeLevelId,
      effectiveLevelId,
      progressiveLabel: progLbl,
      isRetry: false,
      priorSessionFails: 0,
    };
  }

  /* ==================== AVANCE Y RETROCESO EN PROGRESIVO Y DIRECTO ==================== */
  function recordDirectIntervalAnswer(question, isCorrect) {
    directExerciseNumber++;
    const cfg = getReinforceCfg();
    if (cfg.retryRepeats <= 0) return;

    if (isCorrect) {
      if (question.isRetry && (question.remainingRetries || 1) > 1) {
        directBadExercises.push({
          midi1: question.midi1,
          midi2: question.midi2,
          interval: question.interval,
          retryByExercise: directExerciseNumber + 3,
          remainingRetries: question.remainingRetries - 1,
          failCount: question.priorSessionFails || 1,
        });
      }
    } else {
      if (directBadExercises.length < 12) {
        directBadExercises.push({
          midi1: question.midi1,
          midi2: question.midi2,
          interval: question.interval,
          retryByExercise: directExerciseNumber + 3,
          remainingRetries: cfg.retryRepeats,
          failCount: (question.priorSessionFails || 0) + 1,
        });
      }
    }
  }

  function recordProgressiveIntervalAnswer(question, isCorrect) {
    progState.exerciseNumber++;
    progState.lastDayKey = getBusinessDayKey();

    let levelChange = null; // "up" | "down" | null
    const cfg = getReinforceCfg();
    const lvl = LEVELS[progState.subLevelId];
    const goal = progState.subLevelId <= 11 ? lvl.options.length * 2 : 10;

    if (isCorrect) {
      if (cfg.retryRepeats > 0 && question.isRetry && (question.remainingRetries || 1) > 1) {
        progState.badExercises.push({
          midi1: question.midi1,
          midi2: question.midi2,
          interval: question.interval,
          retryByExercise: progState.exerciseNumber + 4,
          remainingRetries: question.remainingRetries - 1,
          failCount: question.priorSessionFails || 1,
        });
      }
      progState.consecutiveGood++;
      const retriesCleared = cfg.retryRepeats === 0 || progState.badExercises.length === 0;
      if (progState.consecutiveGood >= goal && retriesCleared) {
        progState.consecutiveGood = 0;
        progSubFails = 0;
        if (progState.subLevelId <= 11) {
          if (progState.tonicSubLevelId < 5) {
            progState.tonicSubLevelId++;
            levelChange = "up";
          } else {
            progState.subLevelId++;
            progState.tonicSubLevelId = 1;
            levelChange = "up";
          }
        } else if (progState.subLevelId < 14) {
          progState.subLevelId++;
          levelChange = "up";
        }
      }
    } else {
      progState.consecutiveGood = 0;
      progSubFails++;
      if (cfg.retryRepeats > 0) {
        progState.badExercises.push({
          midi1: question.midi1,
          midi2: question.midi2,
          interval: question.interval,
          retryByExercise: progState.exerciseNumber + 4,
          remainingRetries: cfg.retryRepeats,
          failCount: (question.priorSessionFails || 0) + 1,
        });
      }

      const failLoad = cfg.retryRepeats > 0 ? progState.badExercises.length : progSubFails;
      if (failLoad > 10) {
        progState.badExercises = [];
        progState.consecutiveGood = 0;
        progSubFails = 0;
        if (progState.subLevelId <= 11) {
          if (progState.tonicSubLevelId > 1) {
            progState.tonicSubLevelId--;
            levelChange = "down";
          } else if (progState.subLevelId > 1) {
            progState.subLevelId--;
            progState.tonicSubLevelId = 5;
            levelChange = "down";
          }
        } else if (progState.subLevelId === 12) {
          progState.subLevelId = 11;
          progState.tonicSubLevelId = 5;
          levelChange = "down";
        } else {
          progState.subLevelId--;
          levelChange = "down";
        }
      }
    }

    if (levelChange) {
      computeFrozenWeights(progState.subLevelId);
    }

    saveAllState();
    return levelChange;
  }

  /* ==================== AUDIO WEB AUDIO API ==================== */
  function ensureAudio() {
    if (window.TrinoAudio && window.TrinoAudio.getContext) {
      audioCtx = window.TrinoAudio.getContext();
      return audioCtx;
    }
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function clearNoteHighlights() {
    noteHighlightTimers.forEach((id) => window.clearTimeout(id));
    noteHighlightTimers = [];
    if (dom) {
      dom.noteBox1.classList.remove("is-playing");
      dom.noteBox2.classList.remove("is-playing");
    }
  }

  function stopAllAudio() {
    if (playbackEndTimer) {
      window.clearTimeout(playbackEndTimer);
      playbackEndTimer = null;
    }
    clearNoteHighlights();
    activeNodes.forEach((n) => {
      try {
        n.stop();
      } catch (_) {
        // Ya detenido
      }
    });
    activeNodes = [];
  }

  function scheduleTone(midi, startOffsetSec, durationSec) {
    const ctx = ensureAudio();
    if (!ctx) return;

    const now = ctx.currentTime + startOffsetSec;
    const freq = midiToFreq(midi);
    const maxGain = (settings.volume / 100) * 0.4;
    const releaseStart = Math.max(now + 0.035, now + durationSec - 0.05);
    const endAt = now + durationSec;

    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    const gain3 = ctx.createGain();

    if (settings.timbre === "electric") {
      osc1.type = "sine";
      osc2.type = "triangle";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 4, now);
      gain2.gain.setValueAtTime(0.24, now);
      gain2.gain.exponentialRampToValueAtTime(0.04, endAt);
      gain3.gain.setValueAtTime(0.12, now);
      gain3.gain.exponentialRampToValueAtTime(0.001, Math.min(endAt, now + 0.18));
      filter.frequency.setValueAtTime(Math.min(freq * 7, 5600), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 420), endAt);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(maxGain, now + 0.008);
      master.gain.exponentialRampToValueAtTime(maxGain * 0.55, releaseStart);
      master.gain.exponentialRampToValueAtTime(0.0001, endAt);
    } else if (settings.timbre === "organ") {
      osc1.type = "triangle";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.32, now);
      gain3.gain.setValueAtTime(0.16, now);
      filter.frequency.setValueAtTime(Math.min(freq * 5, 4200), now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(maxGain * 0.88, now + 0.025);
      master.gain.setValueAtTime(maxGain * 0.82, releaseStart);
      master.gain.exponentialRampToValueAtTime(0.0001, endAt);
    } else if (settings.timbre === "pure") {
      osc1.type = "sine";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.0001, now);
      gain3.gain.setValueAtTime(0.0001, now);
      filter.frequency.setValueAtTime(8000, now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(maxGain * 0.92, now + 0.02);
      master.gain.setValueAtTime(maxGain * 0.88, releaseStart);
      master.gain.exponentialRampToValueAtTime(0.0001, endAt);
    } else {
      // Piano Synth (mismo timbre que sección Teclado)
      osc1.type = "triangle";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.22, now);
      gain2.gain.exponentialRampToValueAtTime(0.03, endAt);
      gain3.gain.setValueAtTime(0.08, now);
      gain3.gain.exponentialRampToValueAtTime(0.001, Math.min(endAt, now + 0.25));
      filter.frequency.setValueAtTime(Math.min(freq * 6, 4800), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.8, 360), endAt);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(maxGain, now + 0.01);
      master.gain.exponentialRampToValueAtTime(maxGain * 0.52, releaseStart);
      master.gain.exponentialRampToValueAtTime(0.0001, endAt);
    }

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    osc3.connect(gain3);
    gain3.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(endAt + 0.02);
    osc2.stop(endAt + 0.02);
    osc3.stop(endAt + 0.02);
    activeNodes.push(osc1, osc2, osc3);
  }

  function playCurrentInterval(isInitialPlay = false, onFinished = null) {
    if (!currentQuestion) return;
    stopAllAudio();
    if (playbackEndTimer) {
      window.clearTimeout(playbackEndTimer);
      playbackEndTimer = null;
    }
    // Nota 1: 0 a 0.55s; Nota 2: 0.65s a 1.30s (duración 0.65s)
    scheduleTone(currentQuestion.midi1, 0, 0.55);
    scheduleTone(currentQuestion.midi2, 0.65, 0.65);

    if (dom) {
      dom.noteBox1.classList.add("is-playing");
      noteHighlightTimers.push(
        window.setTimeout(() => dom.noteBox1.classList.remove("is-playing"), 550),
        window.setTimeout(() => dom.noteBox2.classList.add("is-playing"), 650),
        window.setTimeout(() => dom.noteBox2.classList.remove("is-playing"), 1300)
      );
    }

    if (isInitialPlay || typeof onFinished === "function") {
      if (isInitialPlay) answerStartMs = null;
      playbackEndTimer = window.setTimeout(() => {
        playbackEndTimer = null;
        if (typeof onFinished === "function") {
          onFinished();
          return;
        }
        answerStartMs = performance.now();
        startLimitTimer();
      }, 1300);
    }
  }

  function playSingleHiddenNote(which) {
    if (challengeState && challengeState.active) return;
    if (!currentQuestion || !sessionStarted) return;
    stopAllAudio();
    const midi = which === 1 ? currentQuestion.midi1 : currentQuestion.midi2;
    scheduleTone(midi, 0, 0.65);
    if (dom) {
      const box = which === 1 ? dom.noteBox1 : dom.noteBox2;
      box.classList.add("is-playing");
      noteHighlightTimers.push(window.setTimeout(() => box.classList.remove("is-playing"), 650));
    }
    if (!questionAnswered) {
      singleNoteRepeatCount++;
    }
  }

  /* ==================== TEMPORIZADOR Y DIFICULTAD ==================== */
  function clearTimers() {
    if (introStartTimer) {
      window.clearTimeout(introStartTimer);
      introStartTimer = null;
    }
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (noteRevealFlashTimer) {
      window.clearTimeout(noteRevealFlashTimer);
      noteRevealFlashTimer = null;
    }
    if (limitRafId) {
      cancelAnimationFrame(limitRafId);
      limitRafId = null;
    }
    if (challengeTimer) {
      challengeTimer.stop();
      challengeTimer = null;
    }
  }

  function computeObservedDifficulty(params) {
    if (window.TrinoDifficulty) {
      return window.TrinoDifficulty.computeRecognitionDifficulty(params);
    }
    return params && params.correct ? 0 : 85;
  }

  function getMatchingLogsForLevel(levelId) {
    const lvl = LEVELS[levelId];
    if (!lvl) return [];
    const optSet = new Set(lvl.options);
    return dayLogs.filter(
      (r) => r && (r.levelId === levelId || r.effectiveLevelId === levelId || (r.interval && optSet.has(r.interval)))
    );
  }

  function isLevelChallengeUnlocked(levelId) {
    return window.TrinoStars ? window.TrinoStars.isLevelUnlocked(getMatchingLogsForLevel(levelId)) : false;
  }

  function getLevelChallengeStars(levelId) {
    return Math.max(0, Math.min(3, Math.floor(Number((progress.challengeStars && progress.challengeStars[levelId]) || 0))));
  }

  function buildChallengeDeck(levelId, total) {
    const lvl = LEVELS[levelId];
    if (!lvl) return [];
    const pool = [];
    lvl.options.forEach((opt) => {
      const semi = INTERVALS[opt].semitones;
      const tonics = getValidTonicsFor(levelId, opt, null);
      tonics.forEach((t) => {
        pool.push({
          midi1: t,
          midi2: t + semi,
          interval: opt,
          levelId,
          effectiveLevelId: levelId,
          progressiveLabel: null,
          isRetry: false,
        });
      });
    });
    return window.TrinoStars
      ? window.TrinoStars.buildDistinctDeck(pool, total, (q) => `${q.midi1}|${q.interval}`)
      : pool.slice(0, total);
  }

  function syncChallengeRepeatBtn() {
    if (!dom || !dom.repeatBtn) return;
    if (!(challengeState && challengeState.active)) {
      dom.repeatBtn.hidden = false;
      dom.repeatBtn.textContent = "Repetir";
      return;
    }
    if (challengeState.repeatsLeft <= 0) {
      dom.repeatBtn.hidden = true;
      dom.repeatBtn.disabled = true;
      return;
    }
    dom.repeatBtn.hidden = false;
    dom.repeatBtn.textContent = `Repetir ${challengeState.repeatsLeft}`;
    dom.repeatBtn.disabled = Boolean(questionAnswered || challengeState.isReplaying || !challengeState.audioReady);
  }

  function clearChallengeMode() {
    if (challengeTimer) {
      challengeTimer.stop();
      challengeTimer = null;
    }
    challengeState = null;
    pendingChallengeResult = null;
    if (window.TrinoDifficulty && window.TrinoDifficulty.setForcedWideRange) {
      window.TrinoDifficulty.setForcedWideRange(false);
    }
    if (window.TrinoStars && window.TrinoStars.setActiveChallenge) {
      window.TrinoStars.setActiveChallenge(null);
    }
    if (dom) {
      dom.repeatBtn.hidden = false;
      dom.repeatBtn.textContent = "Repetir";
      dom.mainBtn.disabled = false;
    }
  }

  function startChallengeCountdown() {
    if (!dom || !window.TrinoStars || !(challengeState && challengeState.active) || questionAnswered) return;
    const durMs = window.TrinoStars.CHALLENGE_TIME_LIMIT_MS || 5000;
    dom.timerWrap.classList.add("is-visible");
    dom.timerFill.style.width = "0%";
    dom.timerFill.style.backgroundColor = "#38b856";
    if (challengeTimer) challengeTimer.stop();
    challengeTimer = window.TrinoStars.createCountdown({
      durationMs: durMs,
      onTick: (ratio) => {
        if (!dom) return;
        dom.timerFill.style.width = `${(ratio * 100).toFixed(1)}%`;
        if (ratio < 0.5) dom.timerFill.style.backgroundColor = "#38b856";
        else if (ratio < 0.8) dom.timerFill.style.backgroundColor = "#d97706";
        else dom.timerFill.style.backgroundColor = "#dc2626";
      },
      onExpire: () => handleAnswer("Tiempo agotado", null, true),
    });
    challengeTimer.start();
  }

  function startLevelChallenge(levelId) {
    const total = window.TrinoStars ? window.TrinoStars.CHALLENGE_TOTAL : 20;
    const maxRepeats = window.TrinoStars ? window.TrinoStars.CHALLENGE_MAX_REPEATS : 3;
    if (window.TrinoDifficulty && window.TrinoDifficulty.setForcedWideRange) {
      window.TrinoDifficulty.setForcedWideRange(true);
    }
    const deck = buildChallengeDeck(levelId, total);
    challengeState = {
      active: true,
      levelId,
      total,
      current: 0,
      hits: 0,
      repeatsLeft: maxRepeats,
      isReplaying: false,
      audioReady: false,
      deck,
    };
    pendingChallengeResult = null;
    if (window.TrinoStars && window.TrinoStars.setActiveChallenge) {
      window.TrinoStars.setActiveChallenge(() => clearChallengeMode());
    }
    openPlayScreen(levelId, true);
    ensureAudioCtx();
    startExercise();
  }

  function showPendingChallengeResult() {
    const res = pendingChallengeResult;
    if (!res) return;
    clearTimers();
    stopAllAudio();
    clearChallengeMode();
    updateModuleLauncherSummary();
    if (window.TrinoStars) {
      window.TrinoStars.openChallengeResult({
        levelLabel: `Nivel ${res.levelId}`,
        levelTitle: res.levelTitle,
        hits: res.hits,
        total: res.total,
        earnedStars: res.earnedStars,
        onRetry: () => startLevelChallenge(res.levelId),
        onBack: () => showLevelsScreen(),
      });
    } else {
      showLevelsScreen();
    }
  }

  function updateStarsForLevel() {
    // Las estrellas por nivel se obtienen mediante el desafío de nivel
  }

  /* ==================== MONTAJE DE INTERFAZ ==================== */
  let dom = null;

  function startLimitTimer() {
    if (!dom || !settings.timeLimit || questionAnswered) return;
    const limitMs = settings.timeLimit * 1000;
    limitStartMs = performance.now();
    dom.timerWrap.classList.add("is-visible");
    dom.timerFill.style.width = "0%";
    dom.timerFill.style.backgroundColor = "#38b856";

    function tick(now) {
      if (questionAnswered) return;
      const elapsed = now - limitStartMs;
      const ratio = Math.min(1, elapsed / limitMs);
      dom.timerFill.style.width = `${(ratio * 100).toFixed(1)}%`;
      if (ratio < 0.5) dom.timerFill.style.backgroundColor = "#38b856";
      else if (ratio < 0.8) dom.timerFill.style.backgroundColor = "#d97706";
      else dom.timerFill.style.backgroundColor = "#dc2626";

      if (ratio >= 1) {
        handleAnswer("Tiempo agotado", null, true);
        return;
      }
      limitRafId = requestAnimationFrame(tick);
    }

    limitRafId = requestAnimationFrame(tick);
  }

  function flashTitle(dir) {
    if (!dom || !dir || !dom.headerTitle) return;
    const cls = dir === "up" ? "is-level-up" : "is-level-down";
    dom.headerTitle.classList.remove("is-level-up", "is-level-down");
    void dom.headerTitle.offsetWidth;
    dom.headerTitle.classList.add(cls);
    window.setTimeout(() => dom.headerTitle.classList.remove(cls), 900);
  }

  function getLevelBlock(id) {
    if (id === -2) return 1;
    if (id === -1) return 3;
    if (id === 0) return 0;
    if (id <= 4) return 1;
    if (id <= 7) return 2;
    if (id <= 11) return 3;
    return 4;
  }

  function getReinforceAnalysis() {
    if (!window.TrinoReinforcement) return null;
    return window.TrinoReinforcement.analyzeModule({
      moduleName: "Reconocer Intervalos",
      catalog: INTERVAL_CATALOG_SORTED,
      dayLogs,
      diffArchive,
      getItemKey: (r) => {
        const norm = normalizeIntervalLog(r);
        return norm ? norm.intervalKey : null;
      },
      archivePrefix: "abs:",
    });
  }

  function renderLevelsList() {
    if (!dom || !dom.levelsList) return;
    syncProgressiveDay();
    dom.levelsList.innerHTML = "";

    // Lecciones de intervalos (primero)
    const learnCard = document.createElement("div");
    learnCard.className = "iv-level-card-row iv-block-learn";
    learnCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-open-learn="intervals">
        <span class="iv-level-card-kicker">Guía interactiva</span>
        <strong>Lecciones de intervalos</strong>
        <span class="iv-level-card-sub">Aprende de intervalos en forma interactiva.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-info-level="-2" aria-label="Información Lecciones de intervalos">i</button>
    `;
    dom.levelsList.appendChild(learnCard);

    // Bloque 0: Práctica progresiva
    const progLbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
    const progCard = document.createElement("div");
    progCard.className = "iv-level-card-row iv-block-0";
    progCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-open-level="0">
        <span class="iv-level-card-kicker">Modo automático · Actual ${progLbl}</span>
        <strong>Práctica progresiva</strong>
        <span class="iv-level-card-sub">Avanza del nivel 1 al 14 en una secuencia continua.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-info-level="0" aria-label="Información Práctica progresiva">i</button>
    `;
    dom.levelsList.appendChild(progCard);

    // Refuerzo personalizado
    if (window.TrinoReinforcement) {
      const rfCard = document.createElement("div");
      rfCard.className = "iv-level-card-row iv-block-ref";
      rfCard.innerHTML = `
        <button type="button" class="iv-level-card-main" data-open-level="-1">
          <span class="iv-level-card-kicker">Práctica dirigida</span>
          <strong>Refuerzo personalizado</strong>
          <span class="iv-level-card-sub">Refuerza los ejercicios que más te cuesten.</span>
        </button>
        <button type="button" class="iv-level-card-info" data-info-level="-1" aria-label="Información Refuerzo personalizado">i</button>
      `;
      dom.levelsList.appendChild(rfCard);
    }

    const sep = document.createElement("hr");
    sep.className = "iv-levels-sep";
    dom.levelsList.appendChild(sep);

    const heading = document.createElement("h3");
    heading.className = "iv-levels-section-title";
    heading.textContent = "Niveles";
    dom.levelsList.appendChild(heading);

    // Niveles directos 1 a 14
    for (let id = 1; id <= 14; id++) {
      const lvl = LEVELS[id];
      const solidStars = getLevelChallengeStars(id);
      const unlocked = isLevelChallengeUnlocked(id);
      const starsBtnHtml = window.TrinoStars
        ? window.TrinoStars.renderLevelStarsButton({
            levelId: id,
            unlocked,
            solidStars,
            dataAttr: "data-iv-challenge-level",
          })
        : "";
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${getLevelBlock(id)}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.options.length} intervalos</span>
          <strong>${lvl.title}</strong>
        </button>
        ${starsBtnHtml}
        <button type="button" class="iv-level-card-info" data-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.openLevel);
        openPlayScreen(id);
      });
    });

    dom.levelsList.querySelectorAll("[data-iv-challenge-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.ivChallengeLevel);
        const lvl = LEVELS[id];
        if (!lvl || !window.TrinoStars) return;
        window.TrinoStars.openChallengePrompt({
          levelLabel: `Nivel ${id}`,
          levelTitle: lvl.title,
          solidStars: getLevelChallengeStars(id),
          onStart: () => startLevelChallenge(id),
        });
      });
    });

    dom.levelsList.querySelectorAll("[data-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.infoLevel), true);
      });
    });
  }

  function syncModuleIntroVisibility() {
    const el = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
    if (el) el.hidden = !settings.showInstructions;
  }

  function showLevelsScreen() {
    clearTimers();
    stopAllAudio();
    clearChallengeMode();
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    if (!dom) return;
    dom.mainBtn.disabled = false;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.headerTitle.textContent = "Reconocer Intervalos";
    dom.infoBtn.style.display = "flex";
    dom.root.scrollTop = 0;
    syncModuleIntroVisibility();
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    if (levelId === 0) {
      const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
      const lvl = LEVELS[progState.subLevelId];
      return `Modo progresivo (${lbl} · ${lvl.title}). Escucha las dos notas y elige el intervalo correcto. Al acumular aciertos avanzas automáticamente al siguiente paso.`;
    }
    const lvl = LEVELS[levelId];
    return `Nivel ${levelId} · ${lvl.title}. Escucha las dos notas y selecciona el intervalo que las separa. Puedes tocar cada cuadro o pulsar Repetir para volver a escuchar.`;
  }

  function setIntroGateVisible(visible) {
    if (!dom || !dom.introGate || !dom.exerciseStage) return;
    dom.introGate.hidden = !visible;
    if (dom.reinforceGate && visible) dom.reinforceGate.hidden = true;
    dom.exerciseStage.hidden = visible;
    if (visible && dom.introHide) dom.introHide.checked = false;
  }

  function setReinforceGateVisible(visible) {
    if (!dom || !dom.reinforceGate || !dom.exerciseStage) return;
    dom.reinforceGate.hidden = !visible;
    if (visible && dom.introGate) dom.introGate.hidden = true;
    dom.exerciseStage.hidden = visible;
  }

  function showReinforceSummary() {
    if (!dom || !dom.reinforceGate || !window.TrinoReinforcement) return;
    clearTimers();
    stopAllAudio();
    reinforceAnalysis = getReinforceAnalysis();
    reinforceSession = null;
    pendingCycleCompleteStats = null;
    dom.reinforceGate.innerHTML = window.TrinoReinforcement.renderSummaryHTML(reinforceAnalysis);
    setReinforceGateVisible(true);
    renderHeaderStatus();

    const startBtn = dom.reinforceGate.querySelector('[data-rf-action="start"]');
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        reinforceSession = window.TrinoReinforcement.createSession(reinforceAnalysis);
        if (!reinforceSession) return;
        setReinforceGateVisible(false);
        ensureAudio();
        startExercise();
      });
    }
    const goProgBtn = dom.reinforceGate.querySelector('[data-rf-action="go-progressive"]');
    if (goProgBtn) {
      goProgBtn.addEventListener("click", () => openPlayScreen(0));
    }
    const goConfigBtn = dom.reinforceGate.querySelector('[data-rf-action="go-config"]');
    if (goConfigBtn) {
      goConfigBtn.addEventListener("click", () => {
        if (window.TrinoNav && window.TrinoNav.setActiveTab) {
          window.TrinoNav.setActiveTab("config");
        }
      });
    }
  }

  function showReinforceCycleComplete(stats) {
    if (!dom || !dom.reinforceGate || !window.TrinoReinforcement) return;
    clearTimers();
    stopAllAudio();
    pendingCycleCompleteStats = null;
    dom.reinforceGate.innerHTML = window.TrinoReinforcement.renderCycleCompleteHTML(stats);
    setReinforceGateVisible(true);

    const repeatBtn = dom.reinforceGate.querySelector('[data-rf-action="repeat-cycle"]');
    if (repeatBtn) {
      repeatBtn.addEventListener("click", () => {
        if (!reinforceSession) return;
        reinforceSession.repeatCurrentStage();
        setReinforceGateVisible(false);
        ensureAudio();
        startExercise();
      });
    }
    const nextBtn = dom.reinforceGate.querySelector('[data-rf-action="next-cycle"]');
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (reinforceSession && reinforceSession.advanceStage()) {
          setReinforceGateVisible(false);
          ensureAudio();
          startExercise();
        } else {
          showReinforceSummary();
        }
      });
    }
  }

  function openPlayScreen(levelId, isChallenge = false) {
    activeScreen = "play";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("intervals");
    if (!dom) return;
    if (!isChallenge) {
      clearChallengeMode();
    }
    dom.levelsScreen.classList.remove("is-active");
    dom.playScreen.className = `iv-screen is-active iv-theme-${getLevelBlock(levelId)}`;
    dom.infoBtn.style.display = "flex";
    dom.root.scrollTop = 0;
    selectLevel(levelId, isChallenge);
    if (levelId === -1) {
      showReinforceSummary();
      return;
    }
    setReinforceGateVisible(false);
    if (!isChallenge && settings.showInstructions) {
      if (dom.introText) dom.introText.textContent = getLevelIntroText(levelId);
      setIntroGateVisible(true);
    } else {
      setIntroGateVisible(false);
    }
  }

  function formatLabelList(labels) {
    if (!labels.length) return "";
    if (labels.length === 1) return labels[0];
    return `${labels.slice(0, -1).join(", ")} y ${labels[labels.length - 1]}`;
  }

  function getDynamicRangeText(effId) {
    const lvl = LEVELS[effId];
    let minT = Infinity;
    let maxT = -Infinity;
    let maxN2 = -Infinity;
    lvl.options.forEach((k) => {
      const semi = INTERVALS[k].semitones;
      const tonics = getValidTonicsFor(effId, k, null);
      tonics.forEach((t) => {
        if (t < minT) minT = t;
        if (t > maxT) maxT = t;
        if (t + semi > maxN2) maxN2 = t + semi;
      });
    });
    if (!Number.isFinite(minT)) return lvl.rangeText;
    const mode = window.TrinoDifficulty ? window.TrinoDifficulty.getAudioRangeMode() : "wide";
    const modeLabel =
      mode === "mobile"
        ? "Parlante de celular"
        : mode === "vocal"
          ? "Mi rango vocal"
          : "Rango amplio";
    return `${midiToSolfeoWithOct(minT)} a ${midiToSolfeoWithOct(maxN2)} (tónicas de ${midiToSolfeoWithOct(minT)} a ${midiToSolfeoWithOct(maxT)} · ${modeLabel}).`;
  }

  function buildLevelInfoHTML(levelId, fromList = false) {
    if (levelId === -2) {
      return `
        <div class="iv-info-block">
          <h3>Lecciones de intervalos</h3>
          <p>
            Si no estás familiarizado con los intervalos o tienes dudas, revisa estas lecciones para aprender paso a
            paso cómo funcionan y cómo reconocerlos de oído.
          </p>
          <p>
            Podrás escuchar ejemplos directamente en un mini teclado interactivo, avanzar a tu ritmo por cada tema y
            poner a prueba lo aprendido al final de las lecciones antes de pasar a la práctica.
          </p>
        </div>
      `;
    }
    if (levelId === -1) {
      return `
        <div class="iv-info-block">
          <h3>Refuerzo personalizado</h3>
          <p>
            Repasa los ejercicios que más te han costado en los últimos días. Practica siguiendo una secuencia
            progresiva de ejercicios construida específicamente para ti, enfocada en los intervalos que más te cuestan.
          </p>
        </div>
      `;
    }
    const isProg = levelId === 0;
    if (fromList) {
      if (isProg) {
        return `
          <div class="iv-info-block">
            <h3>Práctica progresiva</h3>
            <p>
              Avanza del nivel 1 al 14 en una secuencia continua, realizando ejercicios de dificultad progresiva que se adaptarán según tu desempeño.
            </p>
          </div>
        `;
      }
      const lvl = LEVELS[levelId];
      const names = lvl.options.map((k) => INTERVALS[k].label);
      return `
        <div class="iv-info-block">
          <h3>Nivel ${levelId} · ${lvl.title}</h3>
          <p>Practica el reconocimiento de ${formatLabelList(names)}.</p>
        </div>
      `;
    }
    const effId = isProg ? progState.subLevelId : levelId;
    const lvl = LEVELS[effId];
    const parts = [];

    if (isProg) {
      const curLbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
      parts.push(`
        <div class="iv-info-block">
          <h3>Práctica progresiva (${curLbl})</h3>
          <p>
            Avanza del nivel 1 al 14 en una secuencia continua, realizando ejercicios de dificultad progresiva que se adaptarán según tu desempeño. A continuación se detalla el nivel en el que te encuentras ahora.
          </p>
        </div>
      `);
    }

    const intLines = lvl.options
      .map((k) => {
        const it = INTERVALS[k];
        const desc = it.semitones === 0 ? "misma nota" : `${it.semitones} ${it.semitones === 1 ? "semitono" : "semitonos"} · ascendente`;
        return `<li><strong>${it.label} (${it.key}):</strong> ${desc}.</li>`;
      })
      .join("");

    parts.push(`
      <div class="iv-info-block">
        <h3>Nivel ${effId} · ${lvl.title}</h3>
        <p class="iv-info-sub">Tipos de intervalos (${lvl.options.length})</p>
        <ul class="iv-info-list">${intLines}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango de alturas</p>
        <p>${getDynamicRangeText(effId)}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Notas utilizadas</p>
        <p>${lvl.notesText}</p>
      </div>
    `);

    if (effId >= 1 && effId <= 4) {
      let totalPairs = 0;
      const pairBlocks = lvl.options
        .map((k) => {
          const tonics = getValidTonicsFor(effId, k, null);
          const semi = INTERVALS[k].semitones;
          totalPairs += tonics.length;
          const listStr = tonics
            .map((t) => `${midiToSolfeoWithOct(t)} → ${midiToSolfeoWithOct(t + semi)}`)
            .join(", ");
          return `<p class="iv-info-pairs"><strong>${INTERVALS[k].label}:</strong> ${listStr}.</p>`;
        })
        .join("");
      parts.push(`
        <div class="iv-info-block">
          <p class="iv-info-sub">Ejercicios posibles (${totalPairs} combinaciones)</p>
          ${pairBlocks}
        </div>
      `);
    }

    return parts.join("");
  }

  function openModuleInfoModal() {
    if (!dom || !dom.infoModal) return;
    dom.infoTitle.textContent = "Reconocer Intervalos";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Entrenamiento de intervalos</h3>
        <p>Identifica de oído la distancia entre dos notas, desde el unísono y las segundas hasta la octava y los intervalos compuestos.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Modos de práctica</p>
        <p>Comienza con <strong>Lecciones de intervalos</strong> si necesitas aprender o repasar la teoría. Usa <strong>Práctica progresiva</strong> para avanzar del nivel 1 al 14 de forma continua, <strong>Refuerzo personalizado</strong> para enfocarte en lo que más te cuesta, o elige cualquier nivel específico de la lista.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Configuración</p>
        <p>Ajusta el timbre, el volumen, el avance automático, el límite de tiempo por ejercicio y las instrucciones desde el botón de configuración superior.</p>
      </div>
    `;
    dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-1";
  }

  function openLevelInfoModal(levelId, fromList = false) {
    if (!dom) return;
    const title =
      levelId === -2
        ? "Lecciones de intervalos"
        : levelId === -1
          ? "Refuerzo personalizado"
          : levelId === 0
            ? "Práctica progresiva"
            : `Nivel ${levelId}`;
    dom.infoTitle.textContent = title;
    dom.infoBody.innerHTML = buildLevelInfoHTML(levelId, fromList);
    dom.infoModal.className = `piano-modal-backdrop is-open iv-theme-${getLevelBlock(levelId)}`;
  }

  function renderHeaderStatus() {
    if (!dom) return;
    if (activeScreen === "play") {
      if (challengeState && challengeState.active) {
        const qNum = Math.min(challengeState.total, challengeState.current + (questionAnswered ? 0 : 1));
        dom.headerTitle.textContent = `Desafío N${challengeState.levelId} · ${Math.max(1, qNum)}/${challengeState.total}`;
      } else if (activeLevelId === -1) {
        dom.headerTitle.textContent =
          currentQuestion && currentQuestion.reinforceBadge
            ? `Refuerzo · ${currentQuestion.reinforceBadge}`
            : "Intervalos · Refuerzo";
      } else if (activeLevelId === 0) {
        const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
        dom.headerTitle.textContent = `Intervalos PR. ${lbl}`;
      } else {
        dom.headerTitle.textContent = `Intervalos N${activeLevelId}`;
      }
    }
    updateModuleLauncherSummary();
  }

  function renderAnswerOptions() {
    if (!dom) return;
    const opts =
      activeLevelId === -1
        ? (currentQuestion && currentQuestion.reinforceOptions) || []
        : LEVELS[activeLevelId === 0 ? progState.subLevelId : activeLevelId].options;
    dom.optionsGrid.innerHTML = "";
    dom.optionsGrid.classList.toggle("is-compact", opts.length >= 10);

    opts.forEach((key) => {
      const info = INTERVALS[key];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "iv-opt-btn";
      if (key === "1J" || key === "4A" || opts.length <= 3) {
        btn.classList.add("iv-opt-btn--wide");
      }
      btn.dataset.interval = key;
      btn.textContent = info.label;
      btn.disabled = !sessionStarted;
      btn.addEventListener("click", () => handleAnswer(key, btn, false));
      dom.optionsGrid.appendChild(btn);
    });
  }

  function resetNoteBoxes() {
    if (!dom) return;
    const isChallenge = Boolean(challengeState && challengeState.active);
    dom.noteBox1.textContent = "?";
    dom.noteBox2.textContent = "?";
    dom.noteBox1.classList.remove("is-revealed");
    dom.noteBox2.classList.remove("is-revealed");
    dom.noteBox1.disabled = !sessionStarted || isChallenge;
    dom.noteBox2.disabled = !sessionStarted || isChallenge;
  }

  function startExercise() {
    if (pendingChallengeResult) {
      showPendingChallengeResult();
      return;
    }
    clearTimers();
    stopAllAudio();
    sessionStarted = true;
    questionAnswered = false;
    initialAnswerCorrect = false;
    fullRepeatCount = 0;
    singleNoteRepeatCount = 0;
    currentQuestionExtraWrongClicks = 0;
    currentLogEntry = null;
    currentAnswerContext = null;

    currentQuestion = generateNextQuestion();

    const isChallenge = Boolean(challengeState && challengeState.active);
    dom.mainBtn.textContent = "Siguiente";
    dom.mainBtn.classList.add("is-next");
    dom.mainBtn.disabled = isChallenge;
    dom.timerWrap.classList.toggle("is-visible", isChallenge || Boolean(settings.timeLimit));
    dom.timerFill.style.width = "0%";
    dom.timerFill.style.backgroundColor = "#38b856";

    if (isChallenge) {
      challengeState.isReplaying = true;
      challengeState.audioReady = false;
      syncChallengeRepeatBtn();
    } else {
      dom.repeatBtn.hidden = false;
      dom.repeatBtn.textContent = "Repetir";
      dom.repeatBtn.disabled = false;
    }

    renderHeaderStatus();
    renderAnswerOptions();
    resetNoteBoxes();
    if (isChallenge) {
      playCurrentInterval(true, () => {
        if (!(challengeState && challengeState.active) || questionAnswered) return;
        challengeState.isReplaying = false;
        challengeState.audioReady = true;
        syncChallengeRepeatBtn();
        startChallengeCountdown();
      });
    } else {
      playCurrentInterval(true);
    }
  }

  function handleAnswer(selectedKey, clickedBtn, isTimeout) {
    if (!currentQuestion || !sessionStarted) return;

    if (challengeState && challengeState.active) {
      if (questionAnswered) return;
      questionAnswered = true;
      clearTimers();
      stopAllAudio();
      dom.optionsGrid.querySelectorAll(".iv-opt-btn").forEach((b) => {
        b.disabled = true;
      });
      if (clickedBtn) {
        clickedBtn.classList.add("is-selected-neutral");
      }
      const isCorrect = !isTimeout && selectedKey === currentQuestion.interval;
      challengeState.current += 1;
      if (isCorrect) challengeState.hits += 1;
      challengeState.isReplaying = false;
      syncChallengeRepeatBtn();
      dom.mainBtn.disabled = false;
      if (challengeState.current >= challengeState.total) {
        const earned = window.TrinoStars ? window.TrinoStars.computeChallengeStars(challengeState.hits) : 0;
        if (earned > getLevelChallengeStars(challengeState.levelId)) {
          progress.challengeStars[challengeState.levelId] = earned;
        }
        saveAllState();
        if (window.TrinoStars && window.TrinoStars.setActiveChallenge) {
          window.TrinoStars.setActiveChallenge(null);
        }
        pendingChallengeResult = {
          levelId: challengeState.levelId,
          levelTitle: LEVELS[challengeState.levelId].title,
          hits: challengeState.hits,
          total: challengeState.total,
          earnedStars: earned,
        };
        dom.mainBtn.textContent = "Ver resultado";
      }
      renderHeaderStatus();
      return;
    }

    // Después de responder: clics extra pintan su botón 1s; si acierta tras fallo revela notas 1s; si falla suma dificultad
    if (questionAnswered) {
      if (clickedBtn) {
        const isRight = selectedKey === currentQuestion.interval;
        const cls = isRight ? "is-flash-ok" : "is-flash-bad";
        clickedBtn.classList.add(cls);
        window.setTimeout(() => clickedBtn.classList.remove(cls), 1000);

        if (isRight && !initialAnswerCorrect) {
          if (noteRevealFlashTimer) {
            window.clearTimeout(noteRevealFlashTimer);
            noteRevealFlashTimer = null;
          }
          dom.noteBox1.textContent = midiToSolfeoNoOct(currentQuestion.midi1);
          dom.noteBox2.textContent = midiToSolfeoNoOct(currentQuestion.midi2);
          dom.noteBox1.classList.add("is-revealed");
          dom.noteBox2.classList.add("is-revealed");
          noteRevealFlashTimer = window.setTimeout(() => {
            noteRevealFlashTimer = null;
            if (!initialAnswerCorrect && questionAnswered && dom) {
              dom.noteBox1.textContent = "?";
              dom.noteBox2.textContent = "?";
              dom.noteBox1.classList.remove("is-revealed");
              dom.noteBox2.classList.remove("is-revealed");
            }
          }, 1000);
        }

        if (!isRight && currentLogEntry && currentAnswerContext) {
          currentQuestionExtraWrongClicks++;
          const updatedDifficulty = computeObservedDifficulty({
            ...currentAnswerContext,
            extraWrongClicks: currentQuestionExtraWrongClicks,
          });
          currentLogEntry.extraWrongClicks = currentQuestionExtraWrongClicks;
          currentLogEntry.difficulty = updatedDifficulty;
          saveAllState();
          renderIntervalStats();
        }
      }
      return;
    }

    questionAnswered = true;
    clearTimers();

    const elapsedSec =
      answerStartMs !== null ? Math.max(0, (performance.now() - answerStartMs) / 1000) : 0;
    const isCorrect = !isTimeout && selectedKey === currentQuestion.interval;
    initialAnswerCorrect = isCorrect;
    const optionCount =
      activeLevelId === -1 && currentQuestion.reinforceOptions
        ? currentQuestion.reinforceOptions.length
        : LEVELS[currentQuestion.effectiveLevelId].options.length;
    const priorSessionFails =
      !isCorrect && currentQuestion.isRetry ? currentQuestion.priorSessionFails || 1 : 0;
    currentAnswerContext = {
      correct: isCorrect,
      optionCount,
      fullRepeats: fullRepeatCount,
      singleNoteRepeats: singleNoteRepeatCount,
      elapsedSec,
      isTimeout: Boolean(isTimeout),
      priorSessionFails,
    };
    const difficulty = computeObservedDifficulty({
      ...currentAnswerContext,
      extraWrongClicks: 0,
    });

    if (clickedBtn) {
      clickedBtn.classList.add(isCorrect ? "is-correct" : "is-wrong");
    }

    if (isCorrect) {
      dom.noteBox1.textContent = midiToSolfeoNoOct(currentQuestion.midi1);
      dom.noteBox2.textContent = midiToSolfeoNoOct(currentQuestion.midi2);
      dom.noteBox1.classList.add("is-revealed");
      dom.noteBox2.classList.add("is-revealed");
    }

    // Guardar registro diario
    const today = getBusinessDayKey();
    const todayCount = dayLogs.filter((r) => r.dayKey === today).length + 1;
    const totalRepeats = fullRepeatCount + singleNoteRepeatCount;
    const newEntry = {
      dayKey: today,
      index: todayCount,
      notes: `${midiToSolfeoWithOct(currentQuestion.midi1)}→${midiToSolfeoWithOct(currentQuestion.midi2)}`,
      midi1: currentQuestion.midi1,
      midi2: currentQuestion.midi2,
      interval: currentQuestion.interval,
      levelId: activeLevelId,
      answer: selectedKey,
      correct: isCorrect,
      seconds: Number(elapsedSec.toFixed(2)),
      optionCount,
      difficulty,
      diffScale: 100,
    };
    if (currentQuestion.effectiveLevelId && currentQuestion.effectiveLevelId !== activeLevelId) {
      newEntry.effectiveLevelId = currentQuestion.effectiveLevelId;
    }
    if (currentQuestion.progressiveLabel) newEntry.progressiveLabel = currentQuestion.progressiveLabel;
    if (totalRepeats > 0) newEntry.repeats = totalRepeats;
    if (fullRepeatCount > 0) newEntry.fullRepeats = fullRepeatCount;
    if (singleNoteRepeatCount > 0) newEntry.singleNoteRepeats = singleNoteRepeatCount;
    if (priorSessionFails > 0) newEntry.priorSessionFails = priorSessionFails;
    dayLogs.push(newEntry);
    currentLogEntry = newEntry;

    if (challengeState && challengeState.active) {
      challengeState.current += 1;
      if (isCorrect) challengeState.hits += 1;
      dom.mainBtn.disabled = false;
      if (challengeState.current >= challengeState.total) {
        const earned = window.TrinoStars ? window.TrinoStars.computeChallengeStars(challengeState.hits) : 0;
        if (earned > getLevelChallengeStars(challengeState.levelId)) {
          progress.challengeStars[challengeState.levelId] = earned;
        }
        pendingChallengeResult = {
          levelId: challengeState.levelId,
          levelTitle: LEVELS[challengeState.levelId].title,
          hits: challengeState.hits,
          total: challengeState.total,
          earnedStars: earned,
        };
        dom.mainBtn.textContent = "Ver resultado";
      }
      saveAllState();
    } else if (activeLevelId === 0) {
      const dir = recordProgressiveIntervalAnswer(currentQuestion, isCorrect);
      flashTitle(dir);
    } else if (activeLevelId === -1 && reinforceSession) {
      const rfRes = reinforceSession.recordAnswer(currentQuestion.interval, isCorrect);
      if (rfRes.cycleComplete) {
        pendingCycleCompleteStats = rfRes.stats;
        dom.mainBtn.textContent = "Ver resumen del ciclo";
      }
      saveAllState();
    } else {
      recordDirectIntervalAnswer(currentQuestion, isCorrect);
      saveAllState();
    }

    renderHeaderStatus();
    renderLogsTable();

    const delaySec = isCorrect ? settings.delayCorrect : settings.delayWrong;
    if (delaySec !== null && delaySec !== undefined) {
      autoAdvanceTimer = window.setTimeout(() => {
        autoAdvanceTimer = null;
        if (pendingChallengeResult) {
          showPendingChallengeResult();
        } else if (pendingCycleCompleteStats) {
          showReinforceCycleComplete(pendingCycleCompleteStats);
        } else {
          startExercise();
        }
      }, delaySec * 1000);
    }
  }

  function selectLevel(levelId, keepChallenge = false) {
    clearTimers();
    stopAllAudio();
    if (!keepChallenge) {
      clearChallengeMode();
    }
    activeLevelId = levelId;
    sessionStarted = false;
    currentQuestion = null;
    questionAnswered = false;
    pendingCycleCompleteStats = null;
    directCycle = { groupIdx: 0, countInGroup: 0, extendedCount: 0, fixedTonic: null, usedTonics: [] };
    directBadExercises = [];
    directExerciseNumber = 0;
    progSubFails = 0;

    if (activeLevelId === 0) syncProgressiveDay();
    if (activeLevelId >= 0) {
      const effectiveId = activeLevelId === 0 ? progState.subLevelId : activeLevelId;
      computeFrozenWeights(effectiveId);
    }

    dom.mainBtn.textContent = "Iniciar";
    dom.mainBtn.classList.remove("is-next");
    dom.mainBtn.disabled = false;
    dom.repeatBtn.disabled = true;
    dom.timerWrap.classList.remove("is-visible");

    renderHeaderStatus();
    renderAnswerOptions();
    resetNoteBoxes();
    renderLogsTable();
  }

  /* ==================== CONFIGURACIÓN Y REGISTRO DEL MÓDULO ==================== */
  function syncSettingsForm() {
    if (!dom) return;
    dom.setTimbre.value = settings.timbre;
    dom.setVolume.value = String(settings.volume);
    dom.setVolumeVal.textContent = `${settings.volume}%`;
    dom.setDelayOk.value = settings.delayCorrect === null ? "none" : String(settings.delayCorrect);
    dom.setDelayBad.value = settings.delayWrong === null ? "none" : String(settings.delayWrong);
    dom.setTimeLimit.value = settings.timeLimit === null ? "none" : String(settings.timeLimit);
    if (dom.setShowInstructions) {
      dom.setShowInstructions.checked = Boolean(settings.showInstructions);
    }
  }

  function renderLogsTable() {
    if (!dom || !dom.inlineLogsBody || !window.TrinoSessionLog) return;
    window.TrinoSessionLog.render({
      tbody: dom.inlineLogsBody,
      countEl: dom.inlineLogsCount,
      logs: dayLogs,
      todayKey: getBusinessDayKey(),
      emptyText: "Sin ejercicios registrados.",
      hasRegular: false,
      classify: (r) => (r.correct ? "good" : "bad"),
      renderRow: (r, idx) => {
        const lvlTxt = r.progressiveLabel || `N${r.levelId}`;
        const ansTxt = INTERVALS[r.answer] ? INTERVALS[r.answer].key : r.answer;
        const okCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        return `<tr>
          <td>${r.index || idx}</td>
          <td>${lvlTxt}</td>
          <td>${r.notes}</td>
          <td>${r.interval}</td>
          <td>${ansTxt}</td>
          <td class="${okCls}">${r.correct ? "✓" : "✕"}</td>
        </tr>`;
      },
    });
  }

  function updateModuleLauncherSummary() {
    const el = document.getElementById("mod-intervals-summary");
    if (!el) return;
    syncProgressiveDay();
    const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
    const levelIds = Object.keys(LEVELS).map(Number);
    const minStars = window.TrinoStars
      ? window.TrinoStars.getModuleMinStars(levelIds, progress.challengeStars)
      : 0;
    const starSuffix = window.TrinoStars ? window.TrinoStars.formatModuleStarsSuffix(minStars) : "";
    el.textContent = `Distancias entre notas (${levelIds.length} niveles)${starSuffix}`;
  }

  function init() {
    const root = document.getElementById("intervals-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("iv-header-title"),
      levelsScreen: document.getElementById("iv-levels-screen"),
      levelsList: document.getElementById("iv-levels-list"),
      playScreen: document.getElementById("iv-play-screen"),
      introGate: document.getElementById("iv-intro-gate"),
      introText: document.getElementById("iv-intro-text"),
      introHide: document.getElementById("iv-intro-hide"),
      introStart: document.getElementById("iv-intro-start"),
      reinforceGate: document.getElementById("iv-reinforce-gate"),
      exerciseStage: document.getElementById("iv-exercise-stage"),
      noteBox1: document.getElementById("iv-note-1"),
      noteBox2: document.getElementById("iv-note-2"),
      timerWrap: document.getElementById("iv-timer-wrap"),
      timerFill: document.getElementById("iv-timer-fill"),
      optionsGrid: document.getElementById("iv-options-grid"),
      mainBtn: document.getElementById("iv-main-btn"),
      repeatBtn: document.getElementById("iv-repeat-btn"),
      infoBtn: document.getElementById("iv-info-btn"),
      infoModal: document.getElementById("iv-info-modal"),
      infoTitle: document.getElementById("iv-info-title"),
      infoBody: document.getElementById("iv-info-body"),
      infoClose: document.getElementById("iv-info-close"),
      settingsBtn: document.getElementById("iv-settings-btn"),
      settingsModal: document.getElementById("iv-settings-modal"),
      settingsClose: document.getElementById("iv-settings-close"),
      settingsDone: document.getElementById("iv-settings-done"),
      inlineLogsCount: document.getElementById("iv-inline-logs-count"),
      inlineLogsBody: document.getElementById("iv-inline-logs-body"),
      setTimbre: document.getElementById("iv-set-timbre"),
      setVolume: document.getElementById("iv-set-volume"),
      setVolumeVal: document.getElementById("iv-set-volume-val"),
      setDelayOk: document.getElementById("iv-set-delay-ok"),
      setDelayBad: document.getElementById("iv-set-delay-bad"),
      setTimeLimit: document.getElementById("iv-set-time-limit"),
      setShowInstructions: document.getElementById("iv-set-show-instructions"),
    };

    if (dom.introStart) {
      dom.introStart.addEventListener("click", () => {
        if (dom.introHide && dom.introHide.checked) {
          settings.showInstructions = false;
          saveAllState();
          if (dom.setShowInstructions) dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudio();
        clearTimers();
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startExercise();
        }, 2000);
      });
    }

    // Info modal
    const closeInfo = () => dom.infoModal.classList.remove("is-open");
    dom.infoBtn.addEventListener("click", () => {
      if (activeScreen === "levels") openModuleInfoModal();
      else openLevelInfoModal(activeLevelId);
    });
    dom.infoClose.addEventListener("click", closeInfo);
    dom.infoModal.addEventListener("click", (e) => {
      if (e.target === dom.infoModal) closeInfo();
    });

    dom.noteBox1.addEventListener("click", () => playSingleHiddenNote(1));
    dom.noteBox2.addEventListener("click", () => playSingleHiddenNote(2));

    dom.mainBtn.addEventListener("click", () => {
      if (pendingChallengeResult) {
        showPendingChallengeResult();
      } else if (pendingCycleCompleteStats) {
        showReinforceCycleComplete(pendingCycleCompleteStats);
      } else {
        startExercise();
      }
    });
    dom.repeatBtn.addEventListener("click", () => {
      if (!currentQuestion || !sessionStarted) return;
      if (challengeState && challengeState.active) {
        if (questionAnswered || challengeState.isReplaying || !challengeState.audioReady || challengeState.repeatsLeft <= 0) {
          return;
        }
        challengeState.repeatsLeft -= 1;
        challengeState.isReplaying = true;
        if (challengeTimer) challengeTimer.pause();
        syncChallengeRepeatBtn();
        playCurrentInterval(false, () => {
          if (!(challengeState && challengeState.active)) return;
          challengeState.isReplaying = false;
          syncChallengeRepeatBtn();
          if (!questionAnswered && challengeTimer) challengeTimer.resume();
        });
        return;
      }
      if (!questionAnswered) fullRepeatCount++;
      playCurrentInterval(false);
    });

    // Settings popup
    const closeSettings = () => dom.settingsModal.classList.remove("is-open");
    dom.settingsBtn.addEventListener("click", () => {
      syncSettingsForm();
      dom.settingsModal.classList.add("is-open");
    });
    dom.settingsClose.addEventListener("click", closeSettings);
    dom.settingsDone.addEventListener("click", closeSettings);
    dom.settingsModal.addEventListener("click", (e) => {
      if (e.target === dom.settingsModal) closeSettings();
    });

    dom.setTimbre.addEventListener("change", () => {
      settings.timbre = dom.setTimbre.value;
      saveAllState();
    });
    dom.setVolume.addEventListener("input", () => {
      settings.volume = Number(dom.setVolume.value);
      dom.setVolumeVal.textContent = `${settings.volume}%`;
      saveAllState();
    });
    dom.setDelayOk.addEventListener("change", () => {
      settings.delayCorrect = dom.setDelayOk.value === "none" ? null : Number(dom.setDelayOk.value);
      settings.customDelayOk = true;
      saveAllState();
    });
    dom.setDelayBad.addEventListener("change", () => {
      settings.delayWrong = dom.setDelayBad.value === "none" ? null : Number(dom.setDelayBad.value);
      saveAllState();
    });
    dom.setTimeLimit.addEventListener("change", () => {
      settings.timeLimit = dom.setTimeLimit.value === "none" ? null : Number(dom.setTimeLimit.value);
      saveAllState();
    });
    if (dom.setShowInstructions) {
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = dom.setShowInstructions.checked;
        saveAllState();
        syncModuleIntroVisibility();
      });
    }

    syncProgressiveDay();
    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", renderIntervalStats);
    }
    window.addEventListener("trino:reinforce-mode-changed", () => {
      if (activeLevelId >= 0) {
        const effId = activeLevelId === 0 ? progState.subLevelId : activeLevelId;
        computeFrozenWeights(effId);
      }
    });
    renderIntervalStats();
  }

  /* ==================== ESTADÍSTICA DE INTERVALOS (MÓDULO 1) ==================== */
  const INTERVAL_CATALOG_SORTED = Object.values(INTERVALS).sort((a, b) => a.semitones - b.semitones);
  const DIFFICULTY_LABELS = {
    1: "Muy fácil",
    2: "Fácil",
    3: "Regular",
    4: "Difícil",
    5: "Muy difícil",
  };
  const NOTE_PC_MAP = {
    do: 0,
    c: 0,
    re: 2,
    d: 2,
    mi: 4,
    e: 4,
    fa: 5,
    f: 5,
    sol: 7,
    g: 7,
    la: 9,
    a: 9,
    si: 11,
    b: 11,
  };

  function parseNoteTokenToMidi(token) {
    if (typeof token !== "string") return null;
    const m = token.trim().match(/^(Do|Re|Mi|Fa|Sol|La|Si|[CDEFGAB])([#♯b♭])?(\d)?$/i);
    if (!m) return null;
    const pc = NOTE_PC_MAP[m[1].toLowerCase()];
    if (pc === undefined) return null;
    const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
    const oct = m[3] !== undefined ? parseInt(m[3], 10) : 4;
    return (oct + 1) * 12 + pc + acc;
  }

  function resolveIntervalKey(raw) {
    if (typeof raw !== "string" || !raw.trim()) return null;
    const trimmed = raw.trim();
    if (INTERVALS[trimmed]) return trimmed;
    const low = trimmed.toLowerCase();
    for (const it of INTERVAL_CATALOG_SORTED) {
      if (it.label.toLowerCase() === low) return it.key;
    }
    return null;
  }

  function extractLogDayKey(r) {
    if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
      return r.dayKey;
    }
    const rawDate = r.timestamp || r.date || r.createdAt;
    if (rawDate) {
      const d = new Date(rawDate);
      if (!Number.isNaN(d.getTime())) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      }
    }
    return null;
  }

  function formatDayKeyDMY(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return "";
    const [y, m, d] = dayKey.split("-");
    return `${d}/${m}/${y}`;
  }

  function normalizeIntervalLog(r) {
    if (!r || typeof r !== "object") return null;
    if (r.module && r.module !== "intervals") return null;

    let midi1 =
      r.midi1 !== null && r.midi1 !== undefined && r.midi1 !== "" && Number.isFinite(Number(r.midi1))
        ? Number(r.midi1)
        : null;
    let midi2 =
      r.midi2 !== null && r.midi2 !== undefined && r.midi2 !== "" && Number.isFinite(Number(r.midi2))
        ? Number(r.midi2)
        : null;

    if ((midi1 === null || midi2 === null) && typeof r.notes === "string") {
      const parts = r.notes.split(/\s*(?:→|->|–|—|-)\s*/);
      if (parts.length >= 2) {
        const hadOct2 = /\d\s*$/.test(parts[1]);
        if (midi1 === null) midi1 = parseNoteTokenToMidi(parts[0]);
        if (midi2 === null) {
          midi2 = parseNoteTokenToMidi(parts[1]);
          if (midi1 !== null && midi2 !== null && !hadOct2 && midi2 < midi1) {
            midi2 += 12;
          }
        }
      }
    }

    let intervalKey = resolveIntervalKey(r.interval);
    if (!intervalKey && r.correct && r.answer) {
      intervalKey = resolveIntervalKey(r.answer);
    }
    if (!intervalKey && midi1 !== null && midi2 !== null) {
      const diff = midi2 - midi1;
      const match = INTERVAL_CATALOG_SORTED.find((it) => it.semitones === diff);
      if (match) intervalKey = match.key;
    }

    if (midi2 === null && midi1 !== null && intervalKey && INTERVALS[intervalKey]) {
      midi2 = midi1 + INTERVALS[intervalKey].semitones;
    } else if (midi1 === null && midi2 !== null && intervalKey && INTERVALS[intervalKey]) {
      midi1 = midi2 - INTERVALS[intervalKey].semitones;
    }

    const difficulty = window.TrinoDifficulty
      ? window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale)
      : null;

    return {
      midi1,
      midi2,
      intervalKey,
      correct: Boolean(r.correct),
      difficulty,
      dayKey: extractLogDayKey(r),
    };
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

  function formatDifficultyCell(diffByDay) {
    if (window.TrinoDifficulty) {
      return window.TrinoDifficulty.formatDifficultyCell(diffByDay, {
        activeDays: 10,
        minExercises: 10,
      });
    }
    return `<span class="stats-val-zero">-</span>`;
  }

  function renderIntervalStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!containerEl || !footerEl) return;

    const report = selectEl ? selectEl.value : "intervals_abs";
    if (report !== "intervals_abs" && report !== "intervals_notes") return;
    const records = [];
    let minDay = null;
    let maxDay = null;

    for (const raw of dayLogs) {
      const rec = normalizeIntervalLog(raw);
      if (!rec) continue;
      records.push(rec);
      if (rec.dayKey) {
        if (!minDay || rec.dayKey < minDay) minDay = rec.dayKey;
        if (!maxDay || rec.dayKey > maxDay) maxDay = rec.dayKey;
      }
    }

    if (report === "intervals_notes") {
      const map = new Map();
      for (const rec of records) {
        if (rec.midi1 === null || rec.midi2 === null || !rec.intervalKey || !INTERVALS[rec.intervalKey]) {
          continue;
        }
        const key = `${rec.midi1}|${rec.midi2}|${rec.intervalKey}`;
        let row = map.get(key);
        if (!row) {
          const diffByDay = new Map();
          if (window.TrinoDifficulty) {
            window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`notes:${key}`]);
          }
          row = {
            midi1: rec.midi1,
            midi2: rec.midi2,
            intervalKey: rec.intervalKey,
            good: 0,
            bad: 0,
            diffByDay,
          };
          map.set(key, row);
        }
        if (rec.correct) row.good += 1;
        else row.bad += 1;
        if (rec.difficulty !== null && rec.dayKey && window.TrinoDifficulty) {
          window.TrinoDifficulty.addToDayBuckets(row.diffByDay, rec.dayKey, rec.difficulty);
        }
      }

      const rows = Array.from(map.values()).sort((a, b) => {
        const sDiff = INTERVALS[a.intervalKey].semitones - INTERVALS[b.intervalKey].semitones;
        if (sDiff !== 0) return sDiff;
        if (a.midi1 !== b.midi1) return a.midi1 - b.midi1;
        return a.midi2 - b.midi2;
      });

      if (rows.length === 0) {
        containerEl.innerHTML = `<div class="stats-empty-msg">Sin registros aún.</div>`;
      } else {
        const bodyHtml = rows
          .map((row) => {
            const cls = getStatsRowClass(row.good, row.bad);
            const notesLabel = `${midiToSolfeoWithOct(row.midi1)}-${midiToSolfeoWithOct(row.midi2)}`;
            const intLabel = INTERVALS[row.intervalKey].label;
            return `<tr${cls ? ` class="${cls}"` : ""}>
              <td><strong>${notesLabel}</strong></td>
              <td>${intLabel}</td>
              <td>${formatGoodCell(row.good)}</td>
              <td>${formatBadCell(row.bad)}</td>
              <td>${formatDifficultyCell(row.diffByDay)}</td>
            </tr>`;
          })
          .join("");

        containerEl.innerHTML = `<table class="stats-table">
          <thead>
            <tr>
              <th>Notas</th>
              <th>Intervalo</th>
              <th>Buenas</th>
              <th>Fallidas</th>
              <th>Dificultad<br>observada</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
        </table>`;
      }
    } else {
      const map = new Map();
      for (const it of INTERVAL_CATALOG_SORTED) {
        const diffByDay = new Map();
        if (window.TrinoDifficulty) {
          window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`abs:${it.key}`]);
        }
        map.set(it.key, {
          intervalKey: it.key,
          label: it.label,
          good: 0,
          bad: 0,
          diffByDay,
        });
      }

      for (const rec of records) {
        if (!rec.intervalKey || !map.has(rec.intervalKey)) continue;
        const row = map.get(rec.intervalKey);
        if (rec.correct) row.good += 1;
        else row.bad += 1;
        if (rec.difficulty !== null && rec.dayKey && window.TrinoDifficulty) {
          window.TrinoDifficulty.addToDayBuckets(row.diffByDay, rec.dayKey, rec.difficulty);
        }
      }

      const bodyHtml = INTERVAL_CATALOG_SORTED.map((it) => {
        const row = map.get(it.key);
        const cls = getStatsRowClass(row.good, row.bad);
        return `<tr${cls ? ` class="${cls}"` : ""}>
          <td><strong>${row.label}</strong></td>
          <td>${formatGoodCell(row.good)}</td>
          <td>${formatBadCell(row.bad)}</td>
          <td>${formatDifficultyCell(row.diffByDay)}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr>
            <th>Intervalo</th>
            <th>Buenas</th>
            <th>Fallidas</th>
            <th>Dificultad<br>observada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
    }

    const total = records.length;
    if (total === 0) {
      footerEl.textContent = "Sin ejercicios registrados aún.";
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

  window.TrinoIntervals = {
    init,
    onEnter() {
      syncProgressiveDay();
      showLevelsScreen();
      renderLogsTable();
    },
    onLeave() {
      clearTimers();
      stopAllAudio();
    },
    handleBack() {
      if (activeScreen === "play") {
        showLevelsScreen();
        return true;
      }
      return false;
    },
    renderStats: renderIntervalStats,
    generateNextQuestion,
    recordProgressiveIntervalAnswer,
    getProgressiveStartPosition,
    playCurrentInterval,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
