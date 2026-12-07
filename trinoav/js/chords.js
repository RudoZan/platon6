(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const ROOT_MIN = 48; // Do3
  const ROOT_MAX = 72; // Do5

  const CHORDS = {
    maj: {
      key: "maj",
      label: "Mayor",
      short: "May",
      intervals: [0, 4, 7],
      desc: "Tríada mayor · 1, 3ª Mayor, 5ª Justa",
    },
    min: {
      key: "min",
      label: "Menor",
      short: "Men",
      intervals: [0, 3, 7],
      desc: "Tríada menor · 1, 3ª Menor, 5ª Justa",
    },
    aug: {
      key: "aug",
      label: "Aumentado",
      short: "Aum",
      intervals: [0, 4, 8],
      desc: "Tríada aumentada · 1, 3ª Mayor, 5ª Aumentada",
    },
    dim: {
      key: "dim",
      label: "Disminuido",
      short: "Dis",
      intervals: [0, 3, 6],
      desc: "Tríada disminuida · 1, 3ª Menor, 5ª Disminuida",
    },
    sus2: {
      key: "sus2",
      label: "Sus2",
      short: "Sus2",
      intervals: [0, 2, 7],
      desc: "Tríada suspendida 2ª · 1, 2ª Mayor, 5ª Justa",
    },
    sus4: {
      key: "sus4",
      label: "Sus4",
      short: "Sus4",
      intervals: [0, 5, 7],
      desc: "Tríada suspendida 4ª · 1, 4ª Justa, 5ª Justa",
    },
    dom7: {
      key: "dom7",
      label: "Séptima dominante",
      short: "7",
      intervals: [0, 4, 7, 10],
      desc: "Cuatríada dominante · 1, 3ª Mayor, 5ª Justa, 7ª Menor",
    },
    maj7: {
      key: "maj7",
      label: "Séptima mayor",
      short: "Maj7",
      intervals: [0, 4, 7, 11],
      desc: "Cuatríada mayor 7 · 1, 3ª Mayor, 5ª Justa, 7ª Mayor",
    },
    min7: {
      key: "min7",
      label: "Séptima menor",
      short: "m7",
      intervals: [0, 3, 7, 10],
      desc: "Cuatríada menor 7 · 1, 3ª Menor, 5ª Justa, 7ª Menor",
    },
    dim7: {
      key: "dim7",
      label: "Séptima disminuida",
      short: "°7",
      intervals: [0, 3, 6, 9],
      desc: "Cuatríada disminuida 7 · 1, 3ª Menor, 5ª Disminuida, 7ª Disminuida",
    },
    m7b5: {
      key: "m7b5",
      label: "Séptima semidisminuida",
      short: "ø7",
      intervals: [0, 3, 6, 10],
      desc: "Cuatríada semidisminuida · 1, 3ª Menor, 5ª Disminuida, 7ª Menor",
    },
  };

  const LEVELS = {
    1: {
      id: 1,
      title: "Tríadas I · Mayores y menores",
      description: "Identifica tríadas mayores y menores en posición fundamental.",
      options: ["maj", "min"],
      questionPool: ["maj", "min"],
    },
    2: {
      id: 2,
      title: "Tríadas II · Aumentadas y disminuidas",
      description: "Distingue tríadas mayores, menores, aumentadas y disminuidas.",
      options: ["maj", "min", "aug", "dim"],
      questionPool: ["maj", "min", "aug", "dim"],
    },
    3: {
      id: 3,
      title: "Tríadas III · Sus2 y Sus4",
      description: "Compara tríadas mayores y menores con acordes suspendidos.",
      options: ["maj", "min", "sus2", "sus4"],
      questionPool: ["maj", "min", "sus2", "sus4"],
    },
    4: {
      id: 4,
      title: "Tríadas IV · Repaso completo",
      description: "Repasa todas las tríadas estudiadas.",
      options: ["maj", "min", "aug", "dim", "sus2", "sus4"],
      questionPool: ["maj", "min", "aug", "dim", "sus2", "sus4"],
    },
    5: {
      id: 5,
      title: "Cuatríadas I · Séptima dominante",
      description: "Reconoce la séptima dominante y distínguela de tríadas conocidas.",
      options: ["maj", "min", "dom7"],
      questionPool: ["dom7"],
    },
    6: {
      id: 6,
      title: "Cuatríadas II · Séptimas mayores y menores",
      description: "Distingue acordes de séptima mayor y menor.",
      options: ["maj7", "min7"],
      questionPool: ["maj7", "min7"],
    },
    7: {
      id: 7,
      title: "Cuatríadas III · Disminuidas",
      description: "Compara séptimas disminuidas y semidisminuidas.",
      options: ["dim7", "m7b5"],
      questionPool: ["dim7", "m7b5"],
    },
    8: {
      id: 8,
      title: "Cuatríadas IV · Repaso de séptimas",
      description: "Reconoce todos los tipos de séptima estudiados.",
      options: ["dom7", "maj7", "min7", "dim7", "m7b5"],
      questionPool: ["dom7", "maj7", "min7", "dim7", "m7b5"],
    },
    9: {
      id: 9,
      title: "Tríadas y Cuatríadas",
      description: "Mezcla las tríadas y cuatríadas de los niveles anteriores.",
      options: ["maj", "min", "aug", "dim", "sus2", "sus4", "dom7", "maj7", "min7", "dim7", "m7b5"],
      questionPool: ["maj", "min", "aug", "dim", "sus2", "sus4", "dom7", "maj7", "min7", "dim7", "m7b5"],
    },
  };

  const MAX_LEVEL = 9;
  const SUBLEVEL_TONICS = {
    1: [48], // Do3
    2: [60], // Do4
    3: [48, 60, 72], // Do3, Do4, Do5
    4: [55, 67], // Sol3, Sol4
    5: null, // Todas las cromáticas de Do3 a Do5
  };

  const STORAGE_KEYS = {
    settings: "trino_chords_settings_v1",
    progress: "trino_chords_progress_v1",
    progressive: "trino_chords_progressive_state_v1",
    logs: "trino_chords_day_logs_v1",
    diffArchive: "trino_chords_diff_archive_v1",
  };

  const MAX_LOG_RECORDS = 1000;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);
  const VALID_PLAYMODES = new Set(["simultaneous", "arpeggio", "both"]);

  const DEFAULT_SETTINGS = {
    timbre: "piano",
    playMode: "simultaneous",
    volume: 75,
    delayCorrect: 2,
    delayWrong: null,
    timeLimit: null,
    showInstructions: true,
  };

  /* ==================== HELPERS DE NOTAS Y FECHAS ==================== */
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

  function getChordMidis(rootMidi, chordKey) {
    const ch = CHORDS[chordKey];
    if (!ch) return [rootMidi];
    return ch.intervals.map((semi) => rootMidi + semi);
  }

  function getLevelBlock(levelId) {
    if (levelId === -2) return 1;
    if (levelId === -1) return 3;
    if (levelId === 0) return 0;
    if (levelId <= 4) return 1;
    if (levelId <= 8) return 2;
    return 4;
  }

  function getBusinessDayKey(dateObj = new Date()) {
    const shifted = new Date(dateObj.getTime() - 2 * 3600 * 1000);
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, "0");
    const d = String(shifted.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function progressiveLabel(subLevelId, tonicSubLevelId) {
    return `N${subLevelId}-S${tonicSubLevelId}`;
  }

  function getAllProgressiveSteps() {
    const steps = [];
    for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
      for (let sub = 1; sub <= 5; sub++) {
        steps.push({ subLevelId: lvl, tonicSubLevelId: sub, label: progressiveLabel(lvl, sub) });
      }
    }
    return steps;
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
    } catch (_) {
      // Sin acceso a localStorage
    }
  }

  const savedSettings = loadJSON(STORAGE_KEYS.settings, {});
  const settings = { ...DEFAULT_SETTINGS, ...savedSettings };
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";
  if (!VALID_PLAYMODES.has(settings.playMode)) settings.playMode = "simultaneous";
  if (settings.delayCorrect === 0.5) settings.delayCorrect = 1;
  if (settings.delayWrong === 0.5) settings.delayWrong = 1;

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, challengeStars: {}, stats: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.challengeStars) progress.challengeStars = {};
  if (!progress.stats) progress.stats = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  let diffArchive = loadJSON(STORAGE_KEYS.diffArchive, {});
  if (!diffArchive || typeof diffArchive !== "object" || Array.isArray(diffArchive)) {
    diffArchive = {};
  }

  const progState = loadJSON(STORAGE_KEYS.progressive, {
    subLevelId: 1,
    tonicSubLevelId: 1,
    consecutiveGood: 0,
    badExercises: [],
    lastDayKey: null,
  });
  if (!Array.isArray(progState.badExercises)) progState.badExercises = [];
  if (typeof progState.subLevelId !== "number" || progState.subLevelId < 1 || progState.subLevelId > MAX_LEVEL) {
    progState.subLevelId = 1;
  }
  if (typeof progState.tonicSubLevelId !== "number" || progState.tonicSubLevelId < 1 || progState.tonicSubLevelId > 5) {
    progState.tonicSubLevelId = 1;
  }

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      if (window.TrinoDifficulty) {
        window.TrinoDifficulty.archiveOverflowRecords(
          diffArchive,
          overflow,
          (r) => {
            if (!r || !r.chord || !CHORDS[r.chord]) return [];
            const keys = [`abs:${r.chord}`];
            const rootMidi = typeof r.rootMidi === "number" && Number.isFinite(r.rootMidi) ? r.rootMidi : null;
            const noteLabel =
              rootMidi !== null
                ? midiToSolfeoWithOct(rootMidi)
                : typeof r.notes === "string"
                  ? r.notes.split("-")[0]
                  : "";
            if (noteLabel) {
              keys.push(`notes:${rootMidi !== null ? rootMidi : noteLabel}|${r.chord}`);
            }
            const effId = r.effectiveLevelId || r.levelId;
            if (effId > 0) keys.push(`lvl:${effId}|${r.chord}`);
            return keys;
          },
          (r) => window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale)
        );
      }
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("chords", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.progressive, progState);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
    saveJSON(STORAGE_KEYS.diffArchive, diffArchive);
  }

  /* ==================== PROGRESIVO: INICIO DIARIO ==================== */
  function isSublevelMastered(label) {
    const matching = dayLogs.filter((r) => r.progressiveLabel === label);
    if (matching.length < 20) return false;
    const recent = matching.slice(-20);
    const good = recent.filter((r) => r.correct).length;
    return good / recent.length >= 0.9;
  }

  function getProgressiveStartPosition() {
    const steps = getAllProgressiveSteps();
    for (const step of steps) {
      if (!isSublevelMastered(step.label)) {
        return { subLevelId: step.subLevelId, tonicSubLevelId: step.tonicSubLevelId };
      }
    }
    return { subLevelId: MAX_LEVEL, tonicSubLevelId: 5 };
  }

  function syncProgressiveDay() {
    const today = getBusinessDayKey();
    if (progState.lastDayKey === today) return;
    if (progState.lastDayKey !== null) {
      const start = getProgressiveStartPosition();
      progState.subLevelId = start.subLevelId;
      progState.tonicSubLevelId = start.tonicSubLevelId;
      progState.consecutiveGood = 0;
      progState.badExercises = [];
    }
    progState.lastDayKey = today;
    saveAllState();
  }

  /* ==================== GENERACIÓN DE EJERCICIOS ==================== */
  let activeScreen = "levels";
  let activeLevelId = 0;
  let directCycleCount = 0;
  let directExtendedCount = 0;
  let directFixedRoot = null;
  let directBadExercises = [];
  let progSubFails = 0;
  let lastQuestionSig = null;
  let currentQuestion = null;
  let reinforceAnalysis = null;
  let reinforceSession = null;
  let pendingCycleCompleteStats = null;
  let challengeState = null;
  let pendingChallengeResult = null;
  let challengeTimer = null;
  let challengePlayEndTimer = null;
  let questionAnswered = false;
  let questionStartMs = 0;
  let repeatCount = 0;
  let autoAdvanceTimer = null;
  let introStartTimer = null;
  let limitRafId = null;
  let limitStartMs = 0;
  let audioVisualTimers = [];

  function getValidRoots(tonicSubLevelId) {
    const diffApi = window.TrinoDifficulty;
    const bounds = diffApi
      ? diffApi.getAudioRangeBounds(ROOT_MIN, ROOT_MAX, 11)
      : { mode: "wide", minMidi: ROOT_MIN, maxMidi: ROOT_MAX };

    if (tonicSubLevelId !== null && SUBLEVEL_TONICS[tonicSubLevelId]) {
      const subRoots = SUBLEVEL_TONICS[tonicSubLevelId].slice();
      return diffApi ? diffApi.filterTonicsByAudioRange(subRoots, ROOT_MIN, ROOT_MAX, 11) : subRoots;
    }

    const minR = bounds.minMidi;
    const maxR = Math.max(
      minR,
      bounds.mode === "vocal" || bounds.mode === "mobile" ? bounds.maxMidi - 11 : bounds.maxMidi
    );
    const all = [];
    for (let m = minR; m <= maxR; m++) all.push(m);
    return all.length ? all : [minR];
  }

  function computeObservedDifficulty(params) {
    if (window.TrinoDifficulty) {
      return window.TrinoDifficulty.computeRecognitionDifficulty(params);
    }
    return params && params.correct ? 0 : 85;
  }

  function getReinforceCfg() {
    if (window.TrinoDifficulty && window.TrinoDifficulty.getReinforceConfig) {
      return window.TrinoDifficulty.getReinforceConfig();
    }
    return { key: "moderate", cleanStartCount: 5, maxWeight: 3, retryRepeats: 1, extendCycle: false };
  }

  function getTodayCountForLevel(effectiveLevelId) {
    const today = getBusinessDayKey();
    let c = 0;
    for (const r of dayLogs) {
      if (r && r.dayKey === today && (r.effectiveLevelId || r.levelId) === effectiveLevelId) c += 1;
    }
    return c;
  }

  function getWeightedChordChoice(pool, effectiveLevelId) {
    if (pool.length === 1) return pool[0];
    const diffApi = window.TrinoDifficulty;
    if (!diffApi || !diffApi.shouldApplyWeight(getTodayCountForLevel(effectiveLevelId))) {
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const neutral = diffApi.getNeutralWeight();
    const weights = pool.map((key) => {
      const buckets = new Map();
      diffApi.mergeArchiveIntoDayBuckets(buckets, diffArchive[`lvl:${effectiveLevelId}|${key}`]);
      for (const r of dayLogs) {
        const effId = r.effectiveLevelId || r.levelId;
        if (effId !== effectiveLevelId || r.chord !== key) continue;
        const d = diffApi.normalizeDifficulty(r.difficulty, r.diffScale);
        const dk = diffApi.extractDayKey(r);
        if (d !== null && dk) diffApi.addToDayBuckets(buckets, dk, d);
      }
      const agg = diffApi.aggregateFromDayBuckets(buckets, { activeDays: 10, minExercises: 5 });
      if (agg.count < 5) return neutral;
      return diffApi.computeSamplingWeight(agg.sum, agg.count);
    });

    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function pickDirectRoot() {
    const cfg = getReinforceCfg();
    const phase = directCycleCount % 40;
    let root;
    if (phase < 20) {
      if (phase % 5 === 0 || directFixedRoot === null) {
        const shouldExtend =
          directFixedRoot !== null &&
          cfg.retryRepeats > 0 &&
          directBadExercises.length > 0 &&
          directExtendedCount < 3;
        if (shouldExtend) {
          directExtendedCount += 1;
          return directFixedRoot;
        }
        const all = getValidRoots(null);
        directFixedRoot = all[Math.floor(Math.random() * all.length)];
        directExtendedCount = 0;
      }
      root = directFixedRoot;
    } else {
      const all = getValidRoots(null);
      root = all[Math.floor(Math.random() * all.length)];
    }
    directCycleCount += 1;
    return root;
  }

  function generateNextQuestion() {
    if (challengeState && challengeState.active && challengeState.deck && challengeState.deck[challengeState.current]) {
      return challengeState.deck[challengeState.current];
    }
    if (activeLevelId === -1 && reinforceSession) {
      const spec = reinforceSession.nextQuestionSpec();
      if (spec) {
        const roots = getValidRoots(null);
        let best = null;
        for (let attempt = 0; attempt < 16; attempt++) {
          const rootMidi = roots[Math.floor(Math.random() * roots.length)];
          const sig = `${rootMidi}|${spec.targetKey}`;
          best = {
            rootMidi,
            midis: getChordMidis(rootMidi, spec.targetKey),
            chordKey: spec.targetKey,
            levelId: -1,
            effectiveLevelId: -1,
            progressiveLabel: "Ref",
            fromRetryIdx: -1,
            priorSessionFails: 0,
            reinforceOptions: spec.options,
            reinforceBadge: spec.stepBadge,
          };
          if (sig !== lastQuestionSig) break;
        }
        lastQuestionSig = `${best.rootMidi}|${best.chordKey}`;
        return best;
      }
    }

    const isProg = activeLevelId === 0;
    const effectiveId = isProg ? progState.subLevelId : activeLevelId;
    const lvl = LEVELS[effectiveId];
    const pool = lvl.questionPool || lvl.options;
    const tonicSub = isProg ? progState.tonicSubLevelId : null;
    const progLbl = isProg ? progressiveLabel(progState.subLevelId, progState.tonicSubLevelId) : null;
    const cfg = getReinforceCfg();

    if (isProg && cfg.retryRepeats > 0 && progState.badExercises.length > 0) {
      for (const item of progState.badExercises) {
        item.countdown -= 1;
      }
      const dueIdx = progState.badExercises.findIndex((item) => item.countdown <= 0);
      if (dueIdx !== -1) {
        const due = progState.badExercises[dueIdx];
        const midis = getChordMidis(due.rootMidi, due.chordKey);
        return {
          rootMidi: due.rootMidi,
          midis,
          chordKey: due.chordKey,
          levelId: activeLevelId,
          effectiveLevelId: effectiveId,
          progressiveLabel: progLbl,
          fromRetryIdx: dueIdx,
          priorSessionFails: due.failCount || 1,
        };
      }
    }

    if (!isProg && cfg.retryRepeats > 0 && directBadExercises.length > 0) {
      for (const item of directBadExercises) {
        item.countdown -= 1;
      }
      const dueIdx = directBadExercises.findIndex((item) => item.countdown <= 0);
      if (dueIdx !== -1) {
        const due = directBadExercises[dueIdx];
        return {
          rootMidi: due.rootMidi,
          midis: getChordMidis(due.rootMidi, due.chordKey),
          chordKey: due.chordKey,
          levelId: activeLevelId,
          effectiveLevelId: effectiveId,
          progressiveLabel: null,
          fromRetryIdx: dueIdx,
          priorSessionFails: due.failCount || 1,
        };
      }
    }

    const roots = getValidRoots(tonicSub);
    let best = null;
    for (let attempt = 0; attempt < 16; attempt++) {
      const chordKey = getWeightedChordChoice(pool, effectiveId);
      const rootMidi = isProg
        ? roots[Math.floor(Math.random() * roots.length)]
        : pickDirectRoot();
      const sig = `${rootMidi}|${chordKey}`;
      best = {
        rootMidi,
        midis: getChordMidis(rootMidi, chordKey),
        chordKey,
        levelId: activeLevelId,
        effectiveLevelId: effectiveId,
        progressiveLabel: progLbl,
        fromRetryIdx: -1,
        priorSessionFails: 0,
      };
      if (sig !== lastQuestionSig) break;
    }

    lastQuestionSig = `${best.rootMidi}|${best.chordKey}`;
    return best;
  }

  function recordDirectChordAnswer(question, isCorrect) {
    const cfg = getReinforceCfg();
    if (cfg.retryRepeats <= 0) return;

    if (isCorrect) {
      if (question.fromRetryIdx >= 0 && question.fromRetryIdx < directBadExercises.length) {
        const item = directBadExercises[question.fromRetryIdx];
        const rem = (item.remainingRetries || 1) - 1;
        if (rem > 0) {
          item.remainingRetries = rem;
          item.countdown = 3;
        } else {
          directBadExercises.splice(question.fromRetryIdx, 1);
        }
      }
    } else if (question.fromRetryIdx >= 0 && question.fromRetryIdx < directBadExercises.length) {
      const item = directBadExercises[question.fromRetryIdx];
      item.countdown = 3;
      item.failCount = (item.failCount || 1) + 1;
      item.remainingRetries = cfg.retryRepeats;
    } else if (directBadExercises.length < 12) {
      directBadExercises.push({
        rootMidi: question.rootMidi,
        chordKey: question.chordKey,
        countdown: 3,
        failCount: 1,
        remainingRetries: cfg.retryRepeats,
      });
    }
  }

  function recordProgressiveChordAnswer(question, isCorrect) {
    const cfg = getReinforceCfg();
    const lvl = LEVELS[progState.subLevelId];
    const pool = lvl.questionPool || lvl.options;
    const goal = pool.length * 2;
    let direction = null;

    if (isCorrect) {
      if (question.fromRetryIdx >= 0 && question.fromRetryIdx < progState.badExercises.length) {
        const item = progState.badExercises[question.fromRetryIdx];
        const rem = (item.remainingRetries || 1) - 1;
        if (cfg.retryRepeats > 0 && rem > 0) {
          item.remainingRetries = rem;
          item.countdown = 1 + Math.floor(Math.random() * 4);
        } else {
          progState.badExercises.splice(question.fromRetryIdx, 1);
        }
      }
      progState.consecutiveGood += 1;

      const retriesCleared = cfg.retryRepeats === 0 || progState.badExercises.length === 0;
      if (progState.consecutiveGood >= goal && retriesCleared) {
        progSubFails = 0;
        if (progState.tonicSubLevelId < 5) {
          progState.tonicSubLevelId += 1;
          progState.consecutiveGood = 0;
          direction = "up";
        } else if (progState.subLevelId < MAX_LEVEL) {
          progState.subLevelId += 1;
          progState.tonicSubLevelId = 1;
          progState.consecutiveGood = 0;
          direction = "up";
        }
      }
    } else {
      progState.consecutiveGood = 0;
      progSubFails += 1;
      if (cfg.retryRepeats > 0) {
        if (question.fromRetryIdx >= 0 && question.fromRetryIdx < progState.badExercises.length) {
          progState.badExercises[question.fromRetryIdx].countdown = 1 + Math.floor(Math.random() * 4);
          progState.badExercises[question.fromRetryIdx].failCount =
            (progState.badExercises[question.fromRetryIdx].failCount || 1) + 1;
          progState.badExercises[question.fromRetryIdx].remainingRetries = cfg.retryRepeats;
        } else if (progState.badExercises.length >= 10) {
          // Fallo número 11: baja un subnivel y vacía la lista
          progState.badExercises = [];
          progSubFails = 0;
          if (progState.tonicSubLevelId > 1) {
            progState.tonicSubLevelId -= 1;
            direction = "down";
          } else if (progState.subLevelId > 1) {
            progState.subLevelId -= 1;
            progState.tonicSubLevelId = 5;
            direction = "down";
          }
        } else {
          progState.badExercises.push({
            rootMidi: question.rootMidi,
            chordKey: question.chordKey,
            countdown: 1 + Math.floor(Math.random() * 4),
            failCount: 1,
            remainingRetries: cfg.retryRepeats,
          });
        }
      } else if (progSubFails > 10) {
        progSubFails = 0;
        if (progState.tonicSubLevelId > 1) {
          progState.tonicSubLevelId -= 1;
          direction = "down";
        } else if (progState.subLevelId > 1) {
          progState.subLevelId -= 1;
          progState.tonicSubLevelId = 5;
          direction = "down";
        }
      }
    }

    progState.lastDayKey = getBusinessDayKey();
    saveAllState();
    return direction;
  }

  function getMatchingLogsForLevel(levelId) {
    const lvl = LEVELS[levelId];
    if (!lvl) return [];
    const pool = new Set(lvl.questionPool || lvl.options || []);
    return dayLogs.filter(
      (r) => r && (r.levelId === levelId || r.effectiveLevelId === levelId || (r.chord && pool.has(r.chord)))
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
    const chordPool = lvl.questionPool || lvl.options;
    const roots = getValidRoots(null);
    const pool = [];
    chordPool.forEach((chordKey) => {
      roots.forEach((rootMidi) => {
        pool.push({
          rootMidi,
          midis: getChordMidis(rootMidi, chordKey),
          chordKey,
          effectiveLevelId: levelId,
          progressiveLabel: null,
          fromRetryIdx: -1,
        });
      });
    });
    return window.TrinoStars
      ? window.TrinoStars.buildDistinctDeck(pool, total, (q) => `${q.rootMidi}|${q.chordKey}`)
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
    if (challengePlayEndTimer) {
      window.clearTimeout(challengePlayEndTimer);
      challengePlayEndTimer = null;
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

  /* ==================== MOTOR DE AUDIO (TIMBRES UNIFICADOS CON TECLADO) ==================== */
  let audioCtx = null;
  let activeAudioNodes = [];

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

  function stopAllAudio() {
    audioVisualTimers.forEach((t) => window.clearTimeout(t));
    audioVisualTimers = [];
    for (const node of activeAudioNodes) {
      try {
        if (node.stop) node.stop();
      } catch (_) {}
      try {
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    }
    activeAudioNodes = [];
    if (dom && dom.chordBox) {
      dom.chordBox.classList.remove("is-playing");
    }
  }

  function scheduleTone(ctx, midi, startTime, durationSec, polyScale) {
    const freq = midiToFreq(midi);
    const vol = (Math.max(0.05, settings.volume / 100) * 0.42) * polyScale;
    const timbre = settings.timbre;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    const stopAt = startTime + durationSec + 0.14;

    if (timbre === "electric") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4200, freq * 7), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.2), startTime + Math.min(0.65, durationSec));
      filter.connect(masterGain);

      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.75, startTime);
      osc1.connect(g1).connect(filter);

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.28, startTime);
      g2.gain.exponentialRampToValueAtTime(0.03, startTime + Math.min(0.45, durationSec));
      osc2.connect(g2).connect(filter);

      const osc3 = ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 3, startTime);
      const g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.12, startTime);
      g3.gain.exponentialRampToValueAtTime(0.005, startTime + 0.14);
      osc3.connect(g3).connect(filter);

      masterGain.gain.linearRampToValueAtTime(vol, startTime + 0.008);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.45), startTime + durationSec * 0.7);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      [osc1, osc2, osc3].forEach((o) => {
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
    } else if (timbre === "organ") {
      const partials = [
        [1, 0.55],
        [2, 0.3],
        [3, 0.16],
        [4, 0.1],
      ];
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5000, freq * 8), startTime);
      filter.connect(masterGain);

      partials.forEach(([mult, amp]) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        osc.connect(g).connect(filter);
        osc.start(startTime);
        osc.stop(stopAt + 0.02);
        activeAudioNodes.push(osc);
      });

      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.85, startTime + Math.max(0.03, durationSec - 0.06));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "pure") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(masterGain);

      masterGain.gain.linearRampToValueAtTime(vol * 0.9, startTime + 0.012);
      masterGain.gain.setValueAtTime(vol * 0.85, startTime + Math.max(0.03, durationSec - 0.08));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      osc.start(startTime);
      osc.stop(stopAt + 0.02);
      activeAudioNodes.push(osc);
    } else {
      // Piano Synth (predeterminado)
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(6200, freq * 10), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.4), startTime + Math.min(1.1, durationSec));
      filter.connect(masterGain);

      const partials = [
        ["triangle", 1, 0, 0.72],
        ["sawtooth", 1, 2.2, 0.16],
        ["sine", 2, -1.5, 0.24],
        ["sine", 3, 1.0, 0.09],
      ];
      partials.forEach(([type, mult, detune, amp]) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq * mult, startTime);
        osc.detune.setValueAtTime(detune, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        osc.connect(g).connect(filter);
        osc.start(startTime);
        osc.stop(stopAt + 0.02);
        activeAudioNodes.push(osc);
      });

      masterGain.gain.linearRampToValueAtTime(vol * 1.15, startTime + 0.005);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.52), startTime + Math.min(0.28, durationSec * 0.35));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playCurrentChord(isRepeat = false, onFinished = null) {
    if (!currentQuestion) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();
    if (challengePlayEndTimer) {
      window.clearTimeout(challengePlayEndTimer);
      challengePlayEndTimer = null;
    }
    if (isRepeat && !questionAnswered) repeatCount += 1;

    const midis = currentQuestion.midis;
    const polyScale = 1 / Math.sqrt(midis.length);
    const now = ctx.currentTime + 0.02;
    const mode = settings.playMode;
    let totalVisualMs = 1150;

    if (mode === "arpeggio") {
      const step = 0.2;
      const hold = 1.0;
      midis.forEach((m, idx) => {
        scheduleTone(ctx, m, now + idx * step, hold + (midis.length - 1 - idx) * step * 0.4, polyScale);
      });
      totalVisualMs = Math.round(((midis.length - 1) * step + hold) * 1000);
    } else if (mode === "both") {
      const harmDur = 0.95;
      midis.forEach((m) => scheduleTone(ctx, m, now, harmDur, polyScale));
      const arpStart = now + harmDur + 0.25;
      const step = 0.18;
      const hold = 0.9;
      midis.forEach((m, idx) => {
        scheduleTone(ctx, m, arpStart + idx * step, hold, polyScale);
      });
      totalVisualMs = Math.round((harmDur + 0.25 + (midis.length - 1) * step + hold) * 1000);
    } else {
      // Simultáneo
      const dur = 1.25;
      midis.forEach((m, idx) => scheduleTone(ctx, m, now + idx * 0.008, dur, polyScale));
      totalVisualMs = Math.round(dur * 1000);
    }

    if (dom && dom.chordBox) {
      dom.chordBox.classList.add("is-playing");
      audioVisualTimers.push(
        window.setTimeout(() => {
          if (dom && dom.chordBox) dom.chordBox.classList.remove("is-playing");
        }, totalVisualMs)
      );
    }
    if (typeof onFinished === "function") {
      challengePlayEndTimer = window.setTimeout(() => {
        challengePlayEndTimer = null;
        onFinished();
      }, totalVisualMs);
    }
  }

  /* ==================== TEMPORIZADORES Y UI ==================== */
  let dom = null;

  function clearTimers() {
    if (introStartTimer) {
      window.clearTimeout(introStartTimer);
      introStartTimer = null;
    }
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (limitRafId) {
      cancelAnimationFrame(limitRafId);
      limitRafId = null;
    }
    if (challengeTimer) {
      challengeTimer.stop();
      challengeTimer = null;
    }
    if (challengePlayEndTimer) {
      window.clearTimeout(challengePlayEndTimer);
      challengePlayEndTimer = null;
    }
  }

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

  function flashTitle(direction) {
    if (!dom || !direction || !dom.headerTitle) return;
    const cls = direction === "up" ? "is-level-up" : "is-level-down";
    dom.headerTitle.classList.remove("is-level-up", "is-level-down");
    void dom.headerTitle.offsetWidth;
    dom.headerTitle.classList.add(cls);
    window.setTimeout(() => dom.headerTitle.classList.remove(cls), 900);
  }

  function updateModuleLauncherSummary() {
    const el = document.getElementById("mod-chords-summary");
    if (!el) return;
    const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
    const levelIds = Object.keys(LEVELS).map(Number);
    const minStars = window.TrinoStars
      ? window.TrinoStars.getModuleMinStars(levelIds, progress.challengeStars)
      : 0;
    const starSuffix = window.TrinoStars ? window.TrinoStars.formatModuleStarsSuffix(minStars) : "";
    el.textContent = `Tríadas y acordes con séptima (${levelIds.length} niveles)${starSuffix}`;
  }

  function getReinforceAnalysis() {
    if (!window.TrinoReinforcement) return null;
    return window.TrinoReinforcement.analyzeModule({
      moduleName: "Reconocer Acordes",
      catalog: CHORD_CATALOG_LIST,
      dayLogs,
      diffArchive,
      getItemKey: (r) => (r && r.chord && CHORDS[r.chord] ? r.chord : null),
      archivePrefix: "abs:",
    });
  }

  function renderLevelsList() {
    if (!dom) return;
    dom.levelsList.innerHTML = "";

    const learnCard = document.createElement("div");
    learnCard.className = "iv-level-card-row iv-block-learn";
    learnCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-open-learn="chords">
        <span class="iv-level-card-kicker">Guía interactiva</span>
        <strong>Lecciones de acordes</strong>
        <span class="iv-level-card-sub">Aprende de acordes en forma interactiva.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-ch-info-level="-2" aria-label="Información Lecciones de acordes">i</button>
    `;
    dom.levelsList.appendChild(learnCard);

    const progLbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
    const progCard = document.createElement("div");
    progCard.className = "iv-level-card-row iv-block-0";
    progCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-ch-open-level="0">
        <span class="iv-level-card-kicker">Modo automático · Actual ${progLbl}</span>
        <strong>Práctica progresiva</strong>
        <span class="iv-level-card-sub">Avanza del nivel 1 al 9 en una secuencia continua.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-ch-info-level="0" aria-label="Información Práctica progresiva">i</button>
    `;
    dom.levelsList.appendChild(progCard);

    if (window.TrinoReinforcement) {
      const rfCard = document.createElement("div");
      rfCard.className = "iv-level-card-row iv-block-ref";
      rfCard.innerHTML = `
        <button type="button" class="iv-level-card-main" data-ch-open-level="-1">
          <span class="iv-level-card-kicker">Práctica dirigida</span>
          <strong>Refuerzo personalizado</strong>
          <span class="iv-level-card-sub">Refuerza los ejercicios que más te cuesten.</span>
        </button>
        <button type="button" class="iv-level-card-info" data-ch-info-level="-1" aria-label="Información Refuerzo personalizado">i</button>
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

    for (let id = 1; id <= MAX_LEVEL; id++) {
      const lvl = LEVELS[id];
      const solidStars = getLevelChallengeStars(id);
      const unlocked = isLevelChallengeUnlocked(id);
      const starsBtnHtml = window.TrinoStars
        ? window.TrinoStars.renderLevelStarsButton({
            levelId: id,
            unlocked,
            solidStars,
            dataAttr: "data-ch-challenge-level",
          })
        : "";
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${getLevelBlock(id)}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-ch-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.options.length} acordes</span>
          <strong>${lvl.title}</strong>
        </button>
        ${starsBtnHtml}
        <button type="button" class="iv-level-card-info" data-ch-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-ch-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.chOpenLevel)));
    });
    dom.levelsList.querySelectorAll("[data-ch-challenge-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.chChallengeLevel);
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
    dom.levelsList.querySelectorAll("[data-ch-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.chInfoLevel), true);
      });
    });
  }

  function syncModuleIntroVisibility() {
    const el = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
    if (el) el.hidden = !settings.showInstructions;
  }

  function showLevelsScreen() {
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    clearTimers();
    stopAllAudio();
    clearChallengeMode();
    currentQuestion = null;
    if (!dom) return;
    dom.mainBtn.disabled = false;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = "Reconocer Acordes";
    dom.root.scrollTop = 0;
    syncModuleIntroVisibility();
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    if (levelId === 0) {
      const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
      const lvl = LEVELS[progState.subLevelId];
      return `Modo progresivo (${lbl} · ${lvl.title}). Escucha el acorde y selecciona su tipo. Conforme aciertes avanzarás automáticamente a nuevos acordes y tónicas.`;
    }
    const lvl = LEVELS[levelId];
    return `Nivel ${levelId} · ${lvl.title}. Escucha el acorde y elige el tipo correcto. Puedes tocar el cuadro central o pulsar Repetir para oírlo de nuevo.`;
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
        ensureAudioCtx();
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
        ensureAudioCtx();
        startExercise();
      });
    }
    const nextBtn = dom.reinforceGate.querySelector('[data-rf-action="next-cycle"]');
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (reinforceSession && reinforceSession.advanceStage()) {
          setReinforceGateVisible(false);
          ensureAudioCtx();
          startExercise();
        } else {
          showReinforceSummary();
        }
      });
    }
  }

  function openPlayScreen(levelId, isChallenge = false) {
    activeScreen = "play";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("chords");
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

  function buildLevelInfoHTML(levelId, fromList = false) {
    if (levelId === -2) {
      return `
        <div class="iv-info-block">
          <h3>Lecciones de acordes</h3>
          <p>
            Si no estás familiarizado con los acordes o tienes dudas, revisa estas lecciones para aprender paso a paso
            cómo se construyen las tríadas y los acordes con séptima.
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
            progresiva de ejercicios construida específicamente para ti, enfocada en los acordes que más te cuestan.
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
              Avanza del nivel 1 al 9 en una secuencia continua, realizando ejercicios de dificultad progresiva que se adaptarán según tu desempeño.
            </p>
          </div>
        `;
      }
      const lvl = LEVELS[levelId];
      return `
        <div class="iv-info-block">
          <h3>Nivel ${levelId} · ${lvl.title}</h3>
          <p>${lvl.description}</p>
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
            Avanza del nivel 1 al 9 en una secuencia continua, realizando ejercicios de dificultad progresiva que se adaptarán según tu desempeño. A continuación se detalla el nivel en el que te encuentras ahora.
          </p>
        </div>
      `);
    }

    const chordLines = lvl.options
      .map((k) => {
        const ch = CHORDS[k];
        return `<li><strong>${ch.label}:</strong> ${ch.desc}.</li>`;
      })
      .join("");

    const roots = getValidRoots(null);
    const rangeTxt = roots.length
      ? `${midiToSolfeoWithOct(roots[0])} a ${midiToSolfeoWithOct(roots[roots.length - 1])} en posición fundamental (12 notas cromáticas).`
      : "Do3 a Do5 en posición fundamental (12 notas cromáticas).";

    parts.push(`
      <div class="iv-info-block">
        <h3>Nivel ${effId} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Tipos de acordes (${lvl.options.length})</p>
        <ul class="iv-info-list">${chordLines}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango de fundamentales</p>
        <p>${rangeTxt}</p>
      </div>
    `);

    return parts.join("");
  }

  function openModuleInfoModal() {
    if (!dom || !dom.infoModal) return;
    dom.infoTitle.textContent = "Reconocer Acordes";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Entrenamiento de acordes</h3>
        <p>Reconoce de oído tríadas mayores, menores, suspendidas, aumentadas y disminuidas, además de acordes con séptima en posición fundamental.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Modos de práctica</p>
        <p>Revisa <strong>Lecciones de acordes</strong> si quieres aprender cómo se construyen. Usa <strong>Práctica progresiva</strong> para avanzar del nivel 1 al 9 de forma continua, <strong>Refuerzo personalizado</strong> para trabajar los acordes que más te cuestan, o elige cualquier nivel específico de la lista.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Configuración</p>
        <p>Ajusta el timbre, el modo de reproducción (simultáneo, arpegio o ambos), el volumen, el avance automático, el límite de tiempo y las instrucciones desde el botón de configuración superior.</p>
      </div>
    `;
    dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-1";
  }

  function openLevelInfoModal(levelId, fromList = false) {
    if (!dom) return;
    const title =
      levelId === -2
        ? "Lecciones de acordes"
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
            : "Acordes · Refuerzo";
      } else if (activeLevelId === 0) {
        const lbl = progressiveLabel(progState.subLevelId, progState.tonicSubLevelId);
        dom.headerTitle.textContent = `Acordes PR. ${lbl}`;
      } else {
        dom.headerTitle.textContent = `Acordes N${activeLevelId}`;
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
      const ch = CHORDS[key];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "iv-opt-btn";
      if (opts.length <= 3) {
        btn.classList.add("iv-opt-btn--wide");
      }
      btn.dataset.chord = key;
      btn.disabled = !currentQuestion || questionAnswered;
      btn.textContent = ch.label;
      btn.addEventListener("click", () => handleAnswer(key, btn, false));
      dom.optionsGrid.appendChild(btn);
    });
  }

  function resetChordBox() {
    if (!dom) return;
    dom.chordBoxMain.textContent = "?";
    dom.chordBoxNotes.textContent = "";
    dom.chordBox.classList.remove("is-revealed", "is-playing");
  }

  function startExercise() {
    if (pendingChallengeResult) {
      showPendingChallengeResult();
      return;
    }
    clearTimers();
    stopAllAudio();
    currentQuestion = generateNextQuestion();
    questionAnswered = false;
    repeatCount = 0;
    questionStartMs = performance.now();

    const isChallenge = Boolean(challengeState && challengeState.active);
    resetChordBox();
    dom.chordBox.disabled = isChallenge;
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
    if (isChallenge) {
      playCurrentChord(false, () => {
        if (!(challengeState && challengeState.active) || questionAnswered) return;
        challengeState.isReplaying = false;
        challengeState.audioReady = true;
        syncChallengeRepeatBtn();
        startChallengeCountdown();
      });
    } else {
      playCurrentChord(false);
      startLimitTimer();
    }
  }

  function handleAnswer(selectedKey, clickedBtn, isTimeout) {
    if (!currentQuestion || questionAnswered) return;
    questionAnswered = true;
    clearTimers();

    if (challengeState && challengeState.active) {
      stopAllAudio();
      if (clickedBtn) {
        clickedBtn.classList.add("is-selected-neutral");
      }
      dom.optionsGrid.querySelectorAll(".iv-opt-btn").forEach((b) => {
        b.disabled = true;
      });
      const isCorrect = !isTimeout && selectedKey === currentQuestion.chordKey;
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

    const elapsedSec = Math.max(0.05, (performance.now() - questionStartMs) / 1000);
    const isCorrect = !isTimeout && selectedKey === currentQuestion.chordKey;
    const optionCount =
      activeLevelId === -1 && currentQuestion.reinforceOptions
        ? currentQuestion.reinforceOptions.length
        : LEVELS[currentQuestion.effectiveLevelId].options.length;
    const priorSessionFails =
      !isCorrect && currentQuestion.fromRetryIdx >= 0 ? currentQuestion.priorSessionFails || 1 : 0;
    const difficulty = computeObservedDifficulty({
      correct: isCorrect,
      optionCount,
      fullRepeats: repeatCount,
      singleNoteRepeats: 0,
      elapsedSec,
      isTimeout: Boolean(isTimeout),
      extraWrongClicks: 0,
      priorSessionFails,
    });

    if (clickedBtn) {
      clickedBtn.classList.add(isCorrect ? "is-correct" : "is-wrong");
    }

    if (isCorrect) {
      const rootName = midiToSolfeoNoOct(currentQuestion.rootMidi);
      const ch = CHORDS[currentQuestion.chordKey];
      dom.chordBoxMain.textContent = `${rootName} ${ch.label}`;
      dom.chordBoxNotes.textContent = currentQuestion.midis.map(midiToSolfeoNoOct).join(" · ");
      dom.chordBox.classList.add("is-revealed");
    }

    // Deshabilitar opciones
    dom.optionsGrid.querySelectorAll(".iv-opt-btn").forEach((b) => {
      b.disabled = true;
    });

    const today = getBusinessDayKey();
    const todayCount = dayLogs.filter((r) => r.dayKey === today).length + 1;
    const newEntry = {
      dayKey: today,
      index: todayCount,
      rootMidi: currentQuestion.rootMidi,
      chord: currentQuestion.chordKey,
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
    if (repeatCount > 0) {
      newEntry.repeats = repeatCount;
      newEntry.fullRepeats = repeatCount;
    }
    if (priorSessionFails > 0) newEntry.priorSessionFails = priorSessionFails;
    dayLogs.push(newEntry);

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
      const dir = recordProgressiveChordAnswer(currentQuestion, isCorrect);
      flashTitle(dir);
    } else if (activeLevelId === -1 && reinforceSession) {
      const rfRes = reinforceSession.recordAnswer(currentQuestion.chordKey, isCorrect);
      if (rfRes.cycleComplete) {
        pendingCycleCompleteStats = rfRes.stats;
        dom.mainBtn.textContent = "Ver resumen del ciclo";
      }
      saveAllState();
    } else {
      recordDirectChordAnswer(currentQuestion, isCorrect);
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
    currentQuestion = null;
    questionAnswered = false;
    pendingCycleCompleteStats = null;
    directCycleCount = 0;
    directExtendedCount = 0;
    directFixedRoot = null;
    directBadExercises = [];
    progSubFails = 0;
    lastQuestionSig = null;

    if (levelId === 0) {
      syncProgressiveDay();
    }

    resetChordBox();
    dom.chordBox.disabled = true;
    dom.repeatBtn.disabled = true;
    dom.mainBtn.textContent = "Iniciar";
    dom.mainBtn.classList.remove("is-next");
    dom.mainBtn.disabled = false;
    dom.timerWrap.classList.remove("is-visible");

    renderHeaderStatus();
    renderAnswerOptions();
  }

  function syncSettingsControls() {
    if (!dom) return;
    dom.setTimbre.value = settings.timbre;
    dom.setPlayMode.value = settings.playMode;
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
        const lvlTxt = r.levelId === 0 ? r.progressiveLabel || "Prog" : `N${r.levelId}`;
        const rootTxt = typeof r.rootMidi === "number" ? midiToSolfeoWithOct(r.rootMidi) : (r.notes || "").split("-")[0] || "-";
        const chordTxt = CHORDS[r.chord] ? CHORDS[r.chord].short : r.chord;
        const ansTxt =
          r.answer === "Tiempo agotado"
            ? "⏱"
            : CHORDS[r.answer]
              ? CHORDS[r.answer].short
              : r.answer;
        const resCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        const resTxt = r.correct ? "✓" : "✕";
        return `<tr>
          <td>${idx}</td>
          <td>${lvlTxt}</td>
          <td>${rootTxt}</td>
          <td>${chordTxt}</td>
          <td>${ansTxt}</td>
          <td class="${resCls}">${resTxt}</td>
        </tr>`;
      },
    });
  }

  /* ==================== INICIALIZACIÓN ==================== */
  function init() {
    const root = document.getElementById("chords-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("ch-header-title"),
      levelsScreen: document.getElementById("ch-levels-screen"),
      levelsList: document.getElementById("ch-levels-list"),
      playScreen: document.getElementById("ch-play-screen"),
      introGate: document.getElementById("ch-intro-gate"),
      introText: document.getElementById("ch-intro-text"),
      introHide: document.getElementById("ch-intro-hide"),
      introStart: document.getElementById("ch-intro-start"),
      reinforceGate: document.getElementById("ch-reinforce-gate"),
      exerciseStage: document.getElementById("ch-exercise-stage"),
      chordBox: document.getElementById("ch-chord-box"),
      chordBoxMain: document.getElementById("ch-chord-box-main"),
      chordBoxNotes: document.getElementById("ch-chord-box-notes"),
      timerWrap: document.getElementById("ch-timer-wrap"),
      timerFill: document.getElementById("ch-timer-fill"),
      optionsGrid: document.getElementById("ch-options-grid"),
      mainBtn: document.getElementById("ch-main-btn"),
      repeatBtn: document.getElementById("ch-repeat-btn"),
      infoBtn: document.getElementById("ch-info-btn"),
      infoModal: document.getElementById("ch-info-modal"),
      infoTitle: document.getElementById("ch-info-title"),
      infoBody: document.getElementById("ch-info-body"),
      infoClose: document.getElementById("ch-info-close"),
      settingsBtn: document.getElementById("ch-settings-btn"),
      settingsModal: document.getElementById("ch-settings-modal"),
      settingsClose: document.getElementById("ch-settings-close"),
      settingsDone: document.getElementById("ch-settings-done"),
      inlineLogsCount: document.getElementById("ch-inline-logs-count"),
      inlineLogsBody: document.getElementById("ch-inline-logs-body"),
      setTimbre: document.getElementById("ch-set-timbre"),
      setPlayMode: document.getElementById("ch-set-playmode"),
      setVolume: document.getElementById("ch-set-volume"),
      setVolumeVal: document.getElementById("ch-set-volume-val"),
      setDelayOk: document.getElementById("ch-set-delay-ok"),
      setDelayBad: document.getElementById("ch-set-delay-bad"),
      setTimeLimit: document.getElementById("ch-set-time-limit"),
      setShowInstructions: document.getElementById("ch-set-show-instructions"),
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
        clearTimers();
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startExercise();
        }, 2000);
      });
    }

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
      if (!currentQuestion) return;
      if (challengeState && challengeState.active) {
        if (questionAnswered || challengeState.isReplaying || !challengeState.audioReady || challengeState.repeatsLeft <= 0) {
          return;
        }
        challengeState.repeatsLeft -= 1;
        challengeState.isReplaying = true;
        if (challengeTimer) challengeTimer.pause();
        syncChallengeRepeatBtn();
        playCurrentChord(true, () => {
          if (!(challengeState && challengeState.active)) return;
          challengeState.isReplaying = false;
          syncChallengeRepeatBtn();
          if (!questionAnswered && challengeTimer) challengeTimer.resume();
        });
        return;
      }
      playCurrentChord(true);
    });
    dom.chordBox.addEventListener("click", () => {
      if (challengeState && challengeState.active) return;
      playCurrentChord(true);
    });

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

    dom.setTimbre.addEventListener("change", () => {
      settings.timbre = dom.setTimbre.value;
      saveAllState();
    });
    dom.setPlayMode.addEventListener("change", () => {
      settings.playMode = dom.setPlayMode.value;
      saveAllState();
    });
    dom.setVolume.addEventListener("input", () => {
      settings.volume = Number(dom.setVolume.value);
      dom.setVolumeVal.textContent = `${settings.volume}%`;
      saveAllState();
    });
    dom.setDelayOk.addEventListener("change", () => {
      settings.delayCorrect = dom.setDelayOk.value === "none" ? null : Number(dom.setDelayOk.value);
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
      statsSelect.addEventListener("change", renderChordStats);
    }
    renderChordStats();
  }

  /* ==================== ESTADÍSTICA DE ACORDES (PROGRESO) ==================== */
  const CHORD_CATALOG_LIST = Object.values(CHORDS);
  const DIFFICULTY_LABELS = {
    1: "Muy fácil",
    2: "Fácil",
    3: "Regular",
    4: "Difícil",
    5: "Muy difícil",
  };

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

  function formatDifficultyCell(diffByDay) {
    if (window.TrinoDifficulty) {
      return window.TrinoDifficulty.formatDifficultyCell(diffByDay, {
        activeDays: 10,
        minExercises: 10,
      });
    }
    return `<span class="stats-val-zero">-</span>`;
  }

  function renderChordStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const report = selectEl.value;
    if (report !== "chords_abs" && report !== "chords_notes") return;

    let total = 0;
    let minDay = null;
    let maxDay = null;
    const validLogs = [];

    for (const r of dayLogs) {
      if (!r || typeof r !== "object" || !r.chord || !CHORDS[r.chord]) continue;
      validLogs.push(r);
      total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!minDay || r.dayKey < minDay) minDay = r.dayKey;
        if (!maxDay || r.dayKey > maxDay) maxDay = r.dayKey;
      }
    }

    if (report === "chords_notes") {
      const chordOrder = new Map(CHORD_CATALOG_LIST.map((ch, idx) => [ch.key, idx]));
      const map = new Map();
      for (const r of validLogs) {
        const rootMidi = typeof r.rootMidi === "number" && Number.isFinite(r.rootMidi) ? r.rootMidi : null;
        const noteLabel =
          rootMidi !== null ? midiToSolfeoWithOct(rootMidi) : (typeof r.notes === "string" ? r.notes.split("-")[0] : "");
        if (!noteLabel) continue;
        const key = `${rootMidi !== null ? rootMidi : noteLabel}|${r.chord}`;
        let row = map.get(key);
        if (!row) {
          const diffByDay = new Map();
          if (window.TrinoDifficulty) {
            window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`notes:${key}`]);
          }
          row = {
            rootMidi: rootMidi !== null ? rootMidi : 999,
            noteLabel,
            chordKey: r.chord,
            label: CHORDS[r.chord].label,
            good: 0,
            bad: 0,
            diffByDay,
          };
          map.set(key, row);
        }
        if (r.correct) row.good += 1;
        else row.bad += 1;
        if (window.TrinoDifficulty) {
          const diff = window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale);
          const dk = window.TrinoDifficulty.extractDayKey(r);
          if (diff !== null && dk) {
            window.TrinoDifficulty.addToDayBuckets(row.diffByDay, dk, diff);
          }
        }
      }

      const rows = Array.from(map.values()).sort((a, b) => {
        const cDiff = (chordOrder.get(a.chordKey) ?? 99) - (chordOrder.get(b.chordKey) ?? 99);
        if (cDiff !== 0) return cDiff;
        if (a.rootMidi !== b.rootMidi) return a.rootMidi - b.rootMidi;
        return a.noteLabel.localeCompare(b.noteLabel);
      });

      if (rows.length === 0) {
        containerEl.innerHTML = `<div class="stats-empty-msg">Sin registros aún.</div>`;
      } else {
        const bodyHtml = rows
          .map((row) => {
            const cls = getStatsRowClass(row.good, row.bad);
            return `<tr${cls ? ` class="${cls}"` : ""}>
              <td><strong>${row.noteLabel}</strong></td>
              <td>${row.label}</td>
              <td>${formatGoodCell(row.good)}</td>
              <td>${formatBadCell(row.bad)}</td>
              <td>${formatDifficultyCell(row.diffByDay)}</td>
            </tr>`;
          })
          .join("");

        containerEl.innerHTML = `<table class="stats-table">
          <thead>
            <tr>
              <th>Nota</th>
              <th>Acorde</th>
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
      for (const ch of CHORD_CATALOG_LIST) {
        const diffByDay = new Map();
        if (window.TrinoDifficulty) {
          window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`abs:${ch.key}`]);
        }
        map.set(ch.key, {
          key: ch.key,
          label: ch.label,
          good: 0,
          bad: 0,
          diffByDay,
        });
      }

      for (const r of validLogs) {
        const row = map.get(r.chord);
        if (r.correct) row.good += 1;
        else row.bad += 1;
        if (window.TrinoDifficulty) {
          const diff = window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale);
          const dk = window.TrinoDifficulty.extractDayKey(r);
          if (diff !== null && dk) {
            window.TrinoDifficulty.addToDayBuckets(row.diffByDay, dk, diff);
          }
        }
      }

      const bodyHtml = CHORD_CATALOG_LIST.map((ch) => {
        const row = map.get(ch.key);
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
            <th>Acorde</th>
            <th>Buenas</th>
            <th>Fallidas</th>
            <th>Dificultad<br>observada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
    }

    if (total === 0) {
      footerEl.textContent = "Sin ejercicios de acordes registrados aún.";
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

  window.TrinoChords = {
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
    renderStats: renderChordStats,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
