(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];
  const CHROMATIC_PCS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  const SCALES = {
    major: {
      key: "major",
      intervals: [0, 2, 4, 5, 7, 9, 11, 12],
      label: "Mayor",
      short: "May",
      shortModal: "Jón",
    },
    minor_natural: {
      key: "minor_natural",
      intervals: [0, 2, 3, 5, 7, 8, 10, 12],
      label: "Menor (Natural)",
      short: "Men",
      shortModal: "Eól",
    },
    minor_harmonic: {
      key: "minor_harmonic",
      intervals: [0, 2, 3, 5, 7, 8, 11, 12],
      label: "Menor Armónica",
      short: "mArm",
    },
    minor_melodic: {
      key: "minor_melodic",
      intervals: [0, 2, 3, 5, 7, 9, 11, 12],
      label: "Menor Melódica",
      short: "mMel",
    },
    pent_major: {
      key: "pent_major",
      intervals: [0, 2, 4, 7, 9, 12],
      label: "Pentatónica Mayor",
      short: "PentM",
    },
    pent_minor: {
      key: "pent_minor",
      intervals: [0, 3, 5, 7, 10, 12],
      label: "Pentatónica Menor",
      short: "Pentm",
    },
    blues: {
      key: "blues",
      intervals: [0, 3, 5, 6, 7, 10, 12],
      label: "Blues",
      short: "Blues",
    },
    dorian: {
      key: "dorian",
      intervals: [0, 2, 3, 5, 7, 9, 10, 12],
      label: "Dórica",
      short: "Dór",
    },
    phrygian: {
      key: "phrygian",
      intervals: [0, 1, 3, 5, 7, 8, 10, 12],
      label: "Frigia",
      short: "Frig",
    },
    lydian: {
      key: "lydian",
      intervals: [0, 2, 4, 6, 7, 9, 11, 12],
      label: "Lidia",
      short: "Lid",
    },
    mixolydian: {
      key: "mixolydian",
      intervals: [0, 2, 4, 5, 7, 9, 10, 12],
      label: "Mixolidia",
      short: "Mixo",
    },
    locrian: {
      key: "locrian",
      intervals: [0, 1, 3, 5, 6, 8, 10, 12],
      label: "Locria",
      short: "Loc",
    },
  };

  function getScaleLabel(key, effectiveLevelId) {
    if (key === "major") {
      if (effectiveLevelId >= 12) return "Mayor (Jónica)";
      if (effectiveLevelId >= 9) return "Jónica";
      return "Mayor";
    }
    if (key === "minor_natural") {
      if (effectiveLevelId >= 12) return "Menor Natural (Eólica)";
      if (effectiveLevelId >= 9) return "Eólica";
      return "Menor (Natural)";
    }
    return SCALES[key] ? SCALES[key].label : key;
  }

  function getScaleShort(key, effectiveLevelId) {
    const sc = SCALES[key];
    if (!sc) return key;
    if (effectiveLevelId >= 9 && effectiveLevelId <= 11 && sc.shortModal) {
      return sc.shortModal;
    }
    return sc.short;
  }

  function buildTonics(pcs) {
    const diffApi = window.TrinoDifficulty;
    const bounds = diffApi
      ? diffApi.getAudioRangeBounds(36, 83, 12)
      : { mode: "wide", minMidi: 36, maxMidi: 83 };

    if (bounds.mode === "vocal" || bounds.mode === "mobile") {
      const pcSet = new Set(pcs);
      const maxT = Math.max(bounds.minMidi, bounds.maxMidi - 12);
      const out = [];
      for (let m = bounds.minMidi; m <= maxT; m++) {
        if (pcSet.has(((m % 12) + 12) % 12)) out.push(m);
      }
      if (!out.length) {
        for (let m = bounds.minMidi; m <= bounds.maxMidi; m++) {
          if (pcSet.has(((m % 12) + 12) % 12)) {
            out.push(m);
            break;
          }
        }
      }
      return out.length ? out : [bounds.minMidi];
    }

    const out = [];
    if (pcs.includes(0)) out.push(36); // Do2
    pcs.forEach((pc) => out.push(48 + pc)); // Octava 3
    pcs.forEach((pc) => out.push(60 + pc)); // Octava 4
    out.sort((a, b) => a - b);
    return out;
  }

  const LEVELS = {
    1: {
      id: 1,
      title: "Mayor y Menor (Do y Sol)",
      description: "Escalas Mayor y Menor (Natural) con tónicas Do y Sol en distintas octavas.",
      tonicsText: "Do y Sol (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural"],
      tonicPcs: [0, 7],
    },
    2: {
      id: 2,
      title: "Mayor y Menor (Do, Fa y Sol)",
      description: "Escalas Mayor y Menor (Natural) con tónicas Do, Fa y Sol en distintas octavas.",
      tonicsText: "Do, Fa y Sol (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural"],
      tonicPcs: [0, 5, 7],
    },
    3: {
      id: 3,
      title: "Mayor y Menor (Naturales)",
      description: "Escalas Mayor y Menor (Natural) con todas las tónicas naturales (Do, Re, Mi, Fa, Sol, La, Si) en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural"],
      tonicPcs: NATURAL_PCS,
    },
    4: {
      id: 4,
      title: "Mayor, Menor y Pentatónicas (Do y Sol)",
      description: "Mayor, Menor (Natural), Pentatónica Mayor y Pentatónica Menor con tónicas Do y Sol en distintas octavas.",
      tonicsText: "Do y Sol (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural", "pent_major", "pent_minor"],
      tonicPcs: [0, 7],
    },
    5: {
      id: 5,
      title: "Mayor, Menor y Pentatónicas (Naturales)",
      description: "Mayor, Menor (Natural), Pentatónica Mayor y Pentatónica Menor con todas las tónicas naturales en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural", "pent_major", "pent_minor"],
      tonicPcs: NATURAL_PCS,
    },
    6: {
      id: 6,
      title: "Pentatónicas y Blues (Naturales)",
      description: "Mayor, Menor (Natural), Pentatónica Mayor, Pentatónica Menor y Blues con todas las tónicas naturales en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural", "pent_major", "pent_minor", "blues"],
      tonicPcs: NATURAL_PCS,
    },
    7: {
      id: 7,
      title: "Menores Armónica y Melódica (Do y Sol)",
      description: "Mayor, Menor (Natural), Menor Armónica y Menor Melódica con tónicas Do y Sol en distintas octavas.",
      tonicsText: "Do y Sol (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural", "minor_harmonic", "minor_melodic"],
      tonicPcs: [0, 7],
    },
    8: {
      id: 8,
      title: "Menores Armónica y Melódica (Naturales)",
      description: "Mayor, Menor (Natural), Menor Armónica y Menor Melódica con todas las tónicas naturales en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: ["major", "minor_natural", "minor_harmonic", "minor_melodic"],
      tonicPcs: NATURAL_PCS,
    },
    9: {
      id: 9,
      title: "Modos Griegos (Tónica Do)",
      description: "Los 7 modos griegos (Jónica a Locria) con tónica solo Do en distintas octavas.",
      tonicsText: "Solo Do (Do2, Do3 y Do4).",
      options: ["major", "dorian", "phrygian", "lydian", "mixolydian", "minor_natural", "locrian"],
      tonicPcs: [0],
    },
    10: {
      id: 10,
      title: "Modos Griegos (Naturales)",
      description: "Los 7 modos griegos con todas las tónicas naturales en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: ["major", "dorian", "phrygian", "lydian", "mixolydian", "minor_natural", "locrian"],
      tonicPcs: NATURAL_PCS,
    },
    11: {
      id: 11,
      title: "Modos Griegos (12 tónicas)",
      description: "Los 7 modos griegos con las 12 tónicas cromáticas en distintas octavas.",
      tonicsText: "Las 12 notas cromáticas (octavas 3 y 4, más Do2).",
      options: ["major", "dorian", "phrygian", "lydian", "mixolydian", "minor_natural", "locrian"],
      tonicPcs: CHROMATIC_PCS,
    },
    12: {
      id: 12,
      title: "Todos los modos anteriores (Tónica Do)",
      description: "Todas las escalas y modos anteriores unificados con tónica solo Do en distintas octavas.",
      tonicsText: "Solo Do (Do2, Do3 y Do4).",
      options: [
        "major",
        "minor_natural",
        "minor_harmonic",
        "minor_melodic",
        "pent_major",
        "pent_minor",
        "blues",
        "dorian",
        "phrygian",
        "lydian",
        "mixolydian",
        "locrian",
      ],
      tonicPcs: [0],
    },
    13: {
      id: 13,
      title: "Todos los modos anteriores (Naturales)",
      description: "Todas las escalas y modos anteriores unificados con todas las tónicas naturales en distintas octavas.",
      tonicsText: "Las 7 notas naturales (octavas 3 y 4, más Do2).",
      options: [
        "major",
        "minor_natural",
        "minor_harmonic",
        "minor_melodic",
        "pent_major",
        "pent_minor",
        "blues",
        "dorian",
        "phrygian",
        "lydian",
        "mixolydian",
        "locrian",
      ],
      tonicPcs: NATURAL_PCS,
    },
    14: {
      id: 14,
      title: "Todos los modos anteriores (12 tónicas)",
      description: "Todas las escalas y modos anteriores unificados con las 12 tónicas cromáticas en distintas octavas.",
      tonicsText: "Las 12 notas cromáticas (octavas 3 y 4, más Do2).",
      options: [
        "major",
        "minor_natural",
        "minor_harmonic",
        "minor_melodic",
        "pent_major",
        "pent_minor",
        "blues",
        "dorian",
        "phrygian",
        "lydian",
        "mixolydian",
        "locrian",
      ],
      tonicPcs: CHROMATIC_PCS,
    },
  };

  const MAX_LEVEL = 14;

  const STORAGE_KEYS = {
    settings: "trino_scales_settings_v1",
    progress: "trino_scales_progress_v1",
    progressive: "trino_scales_progressive_state_v1",
    logs: "trino_scales_day_logs_v1",
    diffArchive: "trino_scales_diff_archive_v1",
  };

  const MAX_LOG_RECORDS = 1000;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    timbre: "piano",
    volume: 75,
    delayCorrect: 1,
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

  function getScaleAscMidis(tonicMidi, scaleKey) {
    const sc = SCALES[scaleKey];
    if (!sc) return [tonicMidi];
    return sc.intervals.map((semi) => tonicMidi + semi);
  }

  function getScalePlaybackSequence(tonicMidi, scaleKey) {
    const asc = getScaleAscMidis(tonicMidi, scaleKey);
    // Ida y vuelta repitiendo la octava al iniciar la bajada (escala + escala invertida)
    return asc.concat(asc.slice().reverse());
  }

  function getLevelBlock(levelId) {
    if (levelId === -2) return 1;
    if (levelId === -1) return 3;
    if (levelId === 0) return 0;
    if (levelId <= 3) return 1;
    if (levelId <= 8) return 2;
    if (levelId <= 11) return 3;
    return 4;
  }

  function getBusinessDayKey(dateObj = new Date()) {
    const shifted = new Date(dateObj.getTime() - 2 * 3600 * 1000);
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, "0");
    const d = String(shifted.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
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

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, challengeStars: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.challengeStars) progress.challengeStars = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  let diffArchive = loadJSON(STORAGE_KEYS.diffArchive, {});
  if (!diffArchive || typeof diffArchive !== "object" || Array.isArray(diffArchive)) {
    diffArchive = {};
  }

  const progState = loadJSON(STORAGE_KEYS.progressive, {
    subLevelId: 1,
    consecutiveGood: 0,
    failCount: 0,
    lastDayKey: null,
  });
  if (typeof progState.subLevelId !== "number" || progState.subLevelId < 1 || progState.subLevelId > MAX_LEVEL) {
    progState.subLevelId = 1;
  }
  if (typeof progState.consecutiveGood !== "number") progState.consecutiveGood = 0;
  if (typeof progState.failCount !== "number") progState.failCount = 0;

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      if (window.TrinoDifficulty) {
        window.TrinoDifficulty.archiveOverflowRecords(
          diffArchive,
          overflow,
          (r) => {
            if (!r || !r.scale || !SCALES[r.scale]) return [];
            const keys = [`abs:${r.scale}`];
            const tonicMidi = typeof r.tonicMidi === "number" && Number.isFinite(r.tonicMidi) ? r.tonicMidi : null;
            const noteLabel =
              tonicMidi !== null
                ? midiToSolfeoWithOct(tonicMidi)
                : typeof r.tonic === "string"
                  ? r.tonic
                  : "";
            if (noteLabel) {
              keys.push(`notes:${tonicMidi !== null ? tonicMidi : noteLabel}|${r.scale}`);
            }
            const effId = r.effectiveLevelId || r.levelId;
            if (effId > 0) keys.push(`lvl:${effId}|${r.scale}`);
            return keys;
          },
          (r) => window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale)
        );
      }
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("scales", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.progressive, progState);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
    saveJSON(STORAGE_KEYS.diffArchive, diffArchive);
  }

  function syncProgressiveDay() {
    const today = getBusinessDayKey();
    if (progState.lastDayKey === today) return;
    // Al cambiar el día (02:00 AM) siempre empieza en nivel 1
    if (progState.lastDayKey !== null) {
      progState.subLevelId = 1;
      progState.consecutiveGood = 0;
      progState.failCount = 0;
    }
    progState.lastDayKey = today;
    saveAllState();
  }

  /* ==================== GENERACIÓN DE EJERCICIOS ==================== */
  let activeScreen = "levels";
  let activeLevelId = 0;
  let prevSig1 = null;
  let prevSig2 = null;
  let sessionBadExercises = [];
  let currentQuestion = null;
  let reinforceAnalysis = null;
  let reinforceSession = null;
  let pendingCycleCompleteStats = null;
  let challengeState = null;
  let pendingChallengeResult = null;
  let challengeTimer = null;
  let questionAnswered = false;
  let questionStartMs = 0;
  let playbackFinished = false;
  let repeatCount = 0;
  let autoAdvanceTimer = null;
  let introStartTimer = null;
  let playbackEndTimer = null;
  let limitRafId = null;
  let limitStartMs = 0;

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

  function chooseScaleForLevel(options, effectiveLevelId) {
    const diffApi = window.TrinoDifficulty;
    if (!diffApi || !diffApi.shouldApplyWeight(getTodayCountForLevel(effectiveLevelId))) {
      return options[Math.floor(Math.random() * options.length)];
    }

    const perOption = options.map((key) => {
      const buckets = new Map();
      diffApi.mergeArchiveIntoDayBuckets(buckets, diffArchive[`lvl:${effectiveLevelId}|${key}`]);
      for (const r of dayLogs) {
        const effId = r.effectiveLevelId || r.levelId;
        if (effId !== effectiveLevelId || r.scale !== key) continue;
        const d = diffApi.normalizeDifficulty(r.difficulty, r.diffScale);
        const dk = diffApi.extractDayKey(r);
        if (d !== null && dk) diffApi.addToDayBuckets(buckets, dk, d);
      }
      const agg = diffApi.aggregateFromDayBuckets(buckets, { activeDays: 10, minExercises: 5 });
      return { key, agg };
    });

    const allHaveAtLeast5 = perOption.every((entry) => entry.agg.count >= 5);
    if (!allHaveAtLeast5) {
      return options[Math.floor(Math.random() * options.length)];
    }

    const weights = perOption.map((entry) => diffApi.computeSamplingWeight(entry.agg.sum, entry.agg.count));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < options.length; i++) {
      r -= weights[i];
      if (r <= 0) return options[i];
    }
    return options[options.length - 1];
  }

  function generateNextQuestion() {
    if (challengeState && challengeState.active && challengeState.deck && challengeState.deck[challengeState.current]) {
      return challengeState.deck[challengeState.current];
    }
    if (activeLevelId === -1 && reinforceSession) {
      const spec = reinforceSession.nextQuestionSpec();
      if (spec) {
        const tonics = buildTonics([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
        let tonicMidi = tonics[0];
        let sig = "";
        for (let attempt = 0; attempt < 20; attempt++) {
          tonicMidi = tonics[Math.floor(Math.random() * tonics.length)];
          sig = `${tonicMidi}|${spec.targetKey}`;
          if (!(sig === prevSig1 && sig === prevSig2)) break;
        }
        prevSig2 = prevSig1;
        prevSig1 = sig;
        return {
          tonicMidi,
          scaleKey: spec.targetKey,
          ascMidis: getScaleAscMidis(tonicMidi, spec.targetKey),
          seqMidis: getScalePlaybackSequence(tonicMidi, spec.targetKey),
          levelId: -1,
          effectiveLevelId: -1,
          progressiveLabel: "Ref",
          reinforceOptions: spec.options,
          reinforceBadge: spec.stepBadge,
        };
      }
    }

    const isProg = activeLevelId === 0;
    const effectiveId = isProg ? progState.subLevelId : activeLevelId;
    const lvl = LEVELS[effectiveId];
    const cfg = getReinforceCfg();

    if (cfg.retryRepeats > 0 && sessionBadExercises.length > 0) {
      for (const item of sessionBadExercises) {
        item.countdown -= 1;
      }
      const dueIdx = sessionBadExercises.findIndex((item) => item.countdown <= 0 && item.effectiveId === effectiveId);
      if (dueIdx !== -1) {
        const due = sessionBadExercises[dueIdx];
        return {
          tonicMidi: due.tonicMidi,
          scaleKey: due.scaleKey,
          ascMidis: getScaleAscMidis(due.tonicMidi, due.scaleKey),
          seqMidis: getScalePlaybackSequence(due.tonicMidi, due.scaleKey),
          levelId: activeLevelId,
          effectiveLevelId: effectiveId,
          progressiveLabel: isProg ? `N${progState.subLevelId}` : null,
          fromRetryIdx: dueIdx,
          priorSessionFails: due.failCount || 1,
        };
      }
    }

    const tonics = buildTonics(lvl.tonicPcs);

    let scaleKey = lvl.options[0];
    let tonicMidi = tonics[0];
    let sig = "";

    for (let attempt = 0; attempt < 20; attempt++) {
      scaleKey = chooseScaleForLevel(lvl.options, effectiveId);
      tonicMidi = tonics[Math.floor(Math.random() * tonics.length)];
      sig = `${tonicMidi}|${scaleKey}`;
      // No repetir la misma escala y tónica 3 veces seguidas
      if (!(sig === prevSig1 && sig === prevSig2)) break;
    }

    prevSig2 = prevSig1;
    prevSig1 = sig;

    return {
      tonicMidi,
      scaleKey,
      ascMidis: getScaleAscMidis(tonicMidi, scaleKey),
      seqMidis: getScalePlaybackSequence(tonicMidi, scaleKey),
      levelId: activeLevelId,
      effectiveLevelId: effectiveId,
      progressiveLabel: isProg ? `N${progState.subLevelId}` : null,
      fromRetryIdx: -1,
      priorSessionFails: 0,
    };
  }

  function recordScaleRetryOutcome(question, isCorrect) {
    const cfg = getReinforceCfg();
    if (cfg.retryRepeats <= 0) return;

    if (isCorrect) {
      if (question.fromRetryIdx >= 0 && question.fromRetryIdx < sessionBadExercises.length) {
        const item = sessionBadExercises[question.fromRetryIdx];
        const rem = (item.remainingRetries || 1) - 1;
        if (rem > 0) {
          item.remainingRetries = rem;
          item.countdown = 3;
        } else {
          sessionBadExercises.splice(question.fromRetryIdx, 1);
        }
      }
    } else if (question.fromRetryIdx >= 0 && question.fromRetryIdx < sessionBadExercises.length) {
      const item = sessionBadExercises[question.fromRetryIdx];
      item.countdown = 3;
      item.failCount = (item.failCount || 1) + 1;
      item.remainingRetries = cfg.retryRepeats;
    } else if (sessionBadExercises.length < 12) {
      sessionBadExercises.push({
        tonicMidi: question.tonicMidi,
        scaleKey: question.scaleKey,
        effectiveId: question.effectiveLevelId,
        countdown: 3,
        failCount: 1,
        remainingRetries: cfg.retryRepeats,
      });
    }
  }

  function recordProgressiveScaleAnswer(isCorrect) {
    const cfg = getReinforceCfg();
    let direction = null;
    if (isCorrect) {
      progState.consecutiveGood += 1;
      const retriesCleared = !cfg.extendCycle || sessionBadExercises.length === 0;
      if (progState.consecutiveGood >= 10 && retriesCleared) {
        if (progState.subLevelId < MAX_LEVEL) {
          progState.subLevelId += 1;
          direction = "up";
        }
        progState.consecutiveGood = 0;
        progState.failCount = 0;
        sessionBadExercises = [];
      }
    } else {
      progState.consecutiveGood = 0;
      progState.failCount += 1;
      if (progState.failCount >= 10) {
        if (progState.subLevelId > 1) {
          progState.subLevelId -= 1;
          direction = "down";
        }
        progState.failCount = 0;
        sessionBadExercises = [];
      }
    }
    progState.lastDayKey = getBusinessDayKey();
    saveAllState();
    return direction;
  }

  function getMatchingLogsForLevel(levelId) {
    const lvl = LEVELS[levelId];
    if (!lvl) return [];
    const optSet = new Set(lvl.options || []);
    return dayLogs.filter(
      (r) => r && (r.levelId === levelId || r.effectiveLevelId === levelId || (r.scale && optSet.has(r.scale)))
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
    const tonics = buildTonics(lvl.tonicPcs);
    const pool = [];
    lvl.options.forEach((scaleKey) => {
      tonics.forEach((tonicMidi) => {
        pool.push({
          tonicMidi,
          scaleKey,
          ascMidis: getScaleAscMidis(tonicMidi, scaleKey),
          seqMidis: getScalePlaybackSequence(tonicMidi, scaleKey),
          levelId,
          effectiveLevelId: levelId,
          progressiveLabel: null,
          fromRetryIdx: -1,
        });
      });
    });
    return window.TrinoStars
      ? window.TrinoStars.buildDistinctDeck(pool, total, (q) => `${q.tonicMidi}|${q.scaleKey}`)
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
    if (playbackEndTimer) {
      window.clearTimeout(playbackEndTimer);
      playbackEndTimer = null;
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
    if (dom && dom.scaleBox) {
      dom.scaleBox.classList.remove("is-playing");
    }
  }

  function scheduleTone(ctx, midi, startTime, durationSec) {
    const freq = midiToFreq(midi);
    const vol = Math.max(0.05, settings.volume / 100) * 0.4;
    const timbre = settings.timbre;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    // Envolvente: sube en 30 ms, mantiene y baja exponencial en últimos 50 ms
    const attack = 0.03;
    const release = 0.05;
    const sustainEnd = startTime + Math.max(attack + 0.01, durationSec - release);
    const stopAt = startTime + durationSec;

    if (timbre === "electric") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4200, freq * 7), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.4), stopAt);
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
      osc2.connect(g2).connect(filter);

      const osc3 = ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 3, startTime);
      const g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.1, startTime);
      osc3.connect(g3).connect(filter);

      masterGain.gain.linearRampToValueAtTime(vol, startTime + attack);
      masterGain.gain.setValueAtTime(vol * 0.85, sustainEnd);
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

      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + attack);
      masterGain.gain.setValueAtTime(vol * 0.85, sustainEnd);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "pure") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(masterGain);

      masterGain.gain.linearRampToValueAtTime(vol * 0.9, startTime + attack);
      masterGain.gain.setValueAtTime(vol * 0.9, sustainEnd);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      osc.start(startTime);
      osc.stop(stopAt + 0.02);
      activeAudioNodes.push(osc);
    } else {
      // Piano Synth (predeterminado)
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(6200, freq * 10), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.5), stopAt);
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

      masterGain.gain.linearRampToValueAtTime(vol * 1.1, startTime + attack);
      masterGain.gain.setValueAtTime(vol * 0.8, sustainEnd);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playCurrentScale(isRepeat = false, onFinished = null) {
    if (!currentQuestion) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();
    if (playbackEndTimer) {
      window.clearTimeout(playbackEndTimer);
      playbackEndTimer = null;
    }
    if (isRepeat && !questionAnswered) repeatCount += 1;

    const seq = currentQuestion.seqMidis;
    const step = 0.32;
    const noteDur = 0.3;
    const lastDur = 0.5;
    const startAt = ctx.currentTime + 0.015;

    seq.forEach((midi, idx) => {
      const dur = idx === seq.length - 1 ? lastDur : noteDur;
      scheduleTone(ctx, midi, startAt + idx * step, dur);
    });

    const totalSec = (seq.length - 1) * step + lastDur;
    const totalMs = Math.round(totalSec * 1000);

    if (dom && dom.scaleBox) {
      dom.scaleBox.classList.add("is-playing");
    }

    playbackEndTimer = window.setTimeout(() => {
      playbackEndTimer = null;
      if (dom && dom.scaleBox) {
        dom.scaleBox.classList.remove("is-playing");
      }
      if (typeof onFinished === "function") {
        onFinished();
        return;
      }
      if (!isRepeat && !questionAnswered && !playbackFinished) {
        playbackFinished = true;
        questionStartMs = performance.now();
        startLimitTimer();
      }
    }, totalMs);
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
    if (playbackEndTimer) {
      window.clearTimeout(playbackEndTimer);
      playbackEndTimer = null;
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
    const el = document.getElementById("mod-scales-summary");
    if (!el) return;
    const levelIds = Object.keys(LEVELS).map(Number);
    const minStars = window.TrinoStars
      ? window.TrinoStars.getModuleMinStars(levelIds, progress.challengeStars)
      : 0;
    const starSuffix = window.TrinoStars ? window.TrinoStars.formatModuleStarsSuffix(minStars) : "";
    el.textContent = `Escalas mayores, menores y modos (${levelIds.length} niveles)${starSuffix}`;
  }

  function getReinforceAnalysis() {
    if (!window.TrinoReinforcement) return null;
    return window.TrinoReinforcement.analyzeModule({
      moduleName: "Reconocer Escalas",
      catalog: SCALE_CATALOG_LIST,
      dayLogs,
      diffArchive,
      getItemKey: (r) => (r && r.scale && SCALES[r.scale] ? r.scale : null),
      archivePrefix: "abs:",
    });
  }

  function renderLevelsList() {
    if (!dom) return;
    dom.levelsList.innerHTML = "";

    const learnCard = document.createElement("div");
    learnCard.className = "iv-level-card-row iv-block-learn";
    learnCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-open-learn="scales">
        <span class="iv-level-card-kicker">Guía interactiva</span>
        <strong>Lecciones de escalas</strong>
        <span class="iv-level-card-sub">Aprende de escalas en forma interactiva.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-sc-info-level="-2" aria-label="Información Lecciones de escalas">i</button>
    `;
    dom.levelsList.appendChild(learnCard);

    const progCard = document.createElement("div");
    progCard.className = "iv-level-card-row iv-block-0";
    progCard.innerHTML = `
      <button type="button" class="iv-level-card-main" data-sc-open-level="0">
        <span class="iv-level-card-kicker">Modo automático · Actual N${progState.subLevelId}</span>
        <strong>Práctica progresiva</strong>
        <span class="iv-level-card-sub">Avanza del nivel 1 al 14 en una secuencia continua.</span>
      </button>
      <button type="button" class="iv-level-card-info" data-sc-info-level="0" aria-label="Información Práctica progresiva">i</button>
    `;
    dom.levelsList.appendChild(progCard);

    if (window.TrinoReinforcement) {
      const rfCard = document.createElement("div");
      rfCard.className = "iv-level-card-row iv-block-ref";
      rfCard.innerHTML = `
        <button type="button" class="iv-level-card-main" data-sc-open-level="-1">
          <span class="iv-level-card-kicker">Práctica dirigida</span>
          <strong>Refuerzo personalizado</strong>
          <span class="iv-level-card-sub">Refuerza los ejercicios que más te cuesten.</span>
        </button>
        <button type="button" class="iv-level-card-info" data-sc-info-level="-1" aria-label="Información Refuerzo personalizado">i</button>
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
            dataAttr: "data-sc-challenge-level",
          })
        : "";
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${getLevelBlock(id)}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-sc-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.options.length} escalas</span>
          <strong>${lvl.title}</strong>
        </button>
        ${starsBtnHtml}
        <button type="button" class="iv-level-card-info" data-sc-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-sc-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.scOpenLevel)));
    });
    dom.levelsList.querySelectorAll("[data-sc-challenge-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.scChallengeLevel);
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
    dom.levelsList.querySelectorAll("[data-sc-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.scInfoLevel), true);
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
    dom.headerTitle.textContent = "Reconocer Escalas";
    dom.root.scrollTop = 0;
    syncModuleIntroVisibility();
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    if (levelId === 0) {
      const lvl = LEVELS[progState.subLevelId];
      return `Modo progresivo (N${progState.subLevelId} · ${lvl.title}). Escucha la escala completa e identifica cuál es. Al completar la racha avanzas automáticamente al siguiente nivel.`;
    }
    const lvl = LEVELS[levelId];
    return `Nivel ${levelId} · ${lvl.title}. Escucha la escala y selecciona su nombre correcto. Puedes tocar el cuadro central o pulsar Repetir para volver a oírla.`;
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
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("scales");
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
          <h3>Lecciones de escalas</h3>
          <p>
            Si no estás familiarizado con las escalas o tienes dudas, revisa estas lecciones para aprender paso a paso
            cómo se forman las escalas mayores, menores, pentatónicas, blues y los modos griegos.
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
            progresiva de ejercicios construida específicamente para ti, enfocada en las escalas que más te cuestan.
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
      parts.push(`
        <div class="iv-info-block">
          <h3>Práctica progresiva (N${progState.subLevelId})</h3>
          <p>
            Avanza del nivel 1 al 14 en una secuencia continua, realizando ejercicios de dificultad progresiva que se adaptarán según tu desempeño. A continuación se detalla el nivel en el que te encuentras ahora.
          </p>
        </div>
      `);
    }

    const scaleLines = lvl.options
      .map((k) => {
        const name = getScaleLabel(k, effId);
        const notes = getScaleAscMidis(60, k).map(midiToSolfeoNoOct).join(" · ");
        return `<li><strong>${name}:</strong> ${notes} (en Do).</li>`;
      })
      .join("");

    const activeTonics = buildTonics(lvl.tonicPcs);
    const mode = window.TrinoDifficulty ? window.TrinoDifficulty.getAudioRangeMode() : "wide";
    const dynamicTonicsText =
      mode === "wide" || !activeTonics.length
        ? lvl.tonicsText
        : `Tónicas de ${midiToSolfeoWithOct(activeTonics[0])} a ${midiToSolfeoWithOct(activeTonics[activeTonics.length - 1])} (${mode === "mobile" ? "Parlante de celular" : "Mi rango vocal"}).`;

    parts.push(`
      <div class="iv-info-block">
        <h3>Nivel ${effId} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Escalas del nivel (${lvl.options.length})</p>
        <ul class="iv-info-list">${scaleLines}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Tónicas utilizadas</p>
        <p>${dynamicTonicsText}</p>
      </div>
    `);

    return parts.join("");
  }

  function openModuleInfoModal() {
    if (!dom || !dom.infoModal) return;
    dom.infoTitle.textContent = "Reconocer Escalas";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Entrenamiento de escalas y modos</h3>
        <p>Identifica de oído escalas mayores, menores (natural, armónica y melódica), pentatónicas, blues y los siete modos griegos en distintas tónicas.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Modos de práctica</p>
        <p>Consulta <strong>Lecciones de escalas</strong> para aprender cómo suena cada una. Usa <strong>Práctica progresiva</strong> para avanzar del nivel 1 al 14 de forma continua, <strong>Refuerzo personalizado</strong> para repasar las escalas que más te cuestan, o elige cualquier nivel específico de la lista.</p>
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
        ? "Lecciones de escalas"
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
            : "Escalas · Refuerzo";
      } else if (activeLevelId === 0) {
        dom.headerTitle.textContent = `Escalas PR. N${progState.subLevelId}`;
      } else {
        dom.headerTitle.textContent = `Escalas N${activeLevelId}`;
      }
    }
    updateModuleLauncherSummary();
  }

  function renderAnswerOptions() {
    if (!dom) return;
    const effectiveId = activeLevelId === 0 ? progState.subLevelId : activeLevelId;
    const opts =
      activeLevelId === -1
        ? (currentQuestion && currentQuestion.reinforceOptions) || []
        : LEVELS[effectiveId].options;
    dom.optionsGrid.innerHTML = "";
    dom.optionsGrid.classList.toggle("is-compact", opts.length >= 10);

    opts.forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "iv-opt-btn";
      if (opts.length <= 3) {
        btn.classList.add("iv-opt-btn--wide");
      }
      btn.dataset.scale = key;
      btn.disabled = !currentQuestion || questionAnswered;
      btn.textContent = getScaleLabel(key, effectiveId);
      btn.addEventListener("click", () => handleAnswer(key, btn, false));
      dom.optionsGrid.appendChild(btn);
    });
  }

  function resetScaleBox() {
    if (!dom) return;
    dom.scaleBoxMain.textContent = "?";
    dom.scaleBoxNotes.textContent = "";
    dom.scaleBox.classList.remove("is-revealed", "is-playing");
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
    playbackFinished = false;
    repeatCount = 0;
    questionStartMs = 0;

    const isChallenge = Boolean(challengeState && challengeState.active);
    resetScaleBox();
    dom.scaleBox.disabled = isChallenge;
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
      playCurrentScale(false, () => {
        if (!(challengeState && challengeState.active) || questionAnswered) return;
        playbackFinished = true;
        challengeState.isReplaying = false;
        challengeState.audioReady = true;
        syncChallengeRepeatBtn();
        startChallengeCountdown();
      });
    } else {
      playCurrentScale(false);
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
      const isCorrect = !isTimeout && selectedKey === currentQuestion.scaleKey;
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

    const elapsedSec = playbackFinished && questionStartMs > 0
      ? Math.max(0.05, (performance.now() - questionStartMs) / 1000)
      : 0.05;
    const isCorrect = !isTimeout && selectedKey === currentQuestion.scaleKey;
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
      const tonicName = midiToSolfeoNoOct(currentQuestion.tonicMidi);
      const scaleName = getScaleLabel(currentQuestion.scaleKey, currentQuestion.effectiveLevelId);
      dom.scaleBoxMain.textContent = `${tonicName} ${scaleName}`;
      dom.scaleBoxNotes.textContent = currentQuestion.ascMidis.map(midiToSolfeoNoOct).join(" · ");
      dom.scaleBox.classList.add("is-revealed");
    }

    dom.optionsGrid.querySelectorAll(".iv-opt-btn").forEach((b) => {
      b.disabled = true;
    });

    const today = getBusinessDayKey();
    const todayCount = dayLogs.filter((r) => r.dayKey === today).length + 1;
    const newEntry = {
      dayKey: today,
      index: todayCount,
      tonicMidi: currentQuestion.tonicMidi,
      scale: currentQuestion.scaleKey,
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
      recordScaleRetryOutcome(currentQuestion, isCorrect);
      const dir = recordProgressiveScaleAnswer(isCorrect);
      flashTitle(dir);
    } else if (activeLevelId === -1 && reinforceSession) {
      const rfRes = reinforceSession.recordAnswer(currentQuestion.scaleKey, isCorrect);
      if (rfRes.cycleComplete) {
        pendingCycleCompleteStats = rfRes.stats;
        dom.mainBtn.textContent = "Ver resumen del ciclo";
      }
      saveAllState();
    } else {
      recordScaleRetryOutcome(currentQuestion, isCorrect);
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
    playbackFinished = false;
    prevSig1 = null;
    prevSig2 = null;
    sessionBadExercises = [];

    if (levelId === 0) {
      syncProgressiveDay();
    }

    resetScaleBox();
    dom.scaleBox.disabled = true;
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
        const effId = r.effectiveLevelId || r.levelId || 1;
        const tonicTxt = typeof r.tonicMidi === "number" ? midiToSolfeoWithOct(r.tonicMidi) : r.tonic || "-";
        const scaleTxt = getScaleShort(r.scale, effId);
        const ansTxt = r.answer === "Tiempo agotado" ? "⏱" : getScaleShort(r.answer, effId);
        const resCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        const resTxt = r.correct ? "✓" : "✕";
        return `<tr>
          <td>${idx}</td>
          <td>${lvlTxt}</td>
          <td>${tonicTxt}</td>
          <td>${scaleTxt}</td>
          <td>${ansTxt}</td>
          <td class="${resCls}">${resTxt}</td>
        </tr>`;
      },
    });
  }

  /* ==================== INICIALIZACIÓN ==================== */
  function init() {
    const root = document.getElementById("scales-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("sc-header-title"),
      levelsScreen: document.getElementById("sc-levels-screen"),
      levelsList: document.getElementById("sc-levels-list"),
      playScreen: document.getElementById("sc-play-screen"),
      introGate: document.getElementById("sc-intro-gate"),
      introText: document.getElementById("sc-intro-text"),
      introHide: document.getElementById("sc-intro-hide"),
      introStart: document.getElementById("sc-intro-start"),
      reinforceGate: document.getElementById("sc-reinforce-gate"),
      exerciseStage: document.getElementById("sc-exercise-stage"),
      scaleBox: document.getElementById("sc-scale-box"),
      scaleBoxMain: document.getElementById("sc-scale-box-main"),
      scaleBoxNotes: document.getElementById("sc-scale-box-notes"),
      timerWrap: document.getElementById("sc-timer-wrap"),
      timerFill: document.getElementById("sc-timer-fill"),
      optionsGrid: document.getElementById("sc-options-grid"),
      mainBtn: document.getElementById("sc-main-btn"),
      repeatBtn: document.getElementById("sc-repeat-btn"),
      infoBtn: document.getElementById("sc-info-btn"),
      infoModal: document.getElementById("sc-info-modal"),
      infoTitle: document.getElementById("sc-info-title"),
      infoBody: document.getElementById("sc-info-body"),
      infoClose: document.getElementById("sc-info-close"),
      settingsBtn: document.getElementById("sc-settings-btn"),
      settingsModal: document.getElementById("sc-settings-modal"),
      settingsClose: document.getElementById("sc-settings-close"),
      settingsDone: document.getElementById("sc-settings-done"),
      inlineLogsCount: document.getElementById("sc-inline-logs-count"),
      inlineLogsBody: document.getElementById("sc-inline-logs-body"),
      setTimbre: document.getElementById("sc-set-timbre"),
      setVolume: document.getElementById("sc-set-volume"),
      setVolumeVal: document.getElementById("sc-set-volume-val"),
      setDelayOk: document.getElementById("sc-set-delay-ok"),
      setDelayBad: document.getElementById("sc-set-delay-bad"),
      setTimeLimit: document.getElementById("sc-set-time-limit"),
      setShowInstructions: document.getElementById("sc-set-show-instructions"),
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
        playCurrentScale(true, () => {
          if (!(challengeState && challengeState.active)) return;
          challengeState.isReplaying = false;
          syncChallengeRepeatBtn();
          if (!questionAnswered && challengeTimer) challengeTimer.resume();
        });
        return;
      }
      playCurrentScale(true);
    });
    dom.scaleBox.addEventListener("click", () => {
      if (challengeState && challengeState.active) return;
      playCurrentScale(true);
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
      statsSelect.addEventListener("change", renderScaleStats);
    }
    renderScaleStats();
  }

  /* ==================== ESTADÍSTICA DE ESCALAS (PROGRESO) ==================== */
  const SCALE_CATALOG_LIST = Object.values(SCALES);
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

  function renderScaleStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const report = selectEl.value;
    if (report !== "scales_abs" && report !== "scales_notes") return;

    let total = 0;
    let minDay = null;
    let maxDay = null;
    const validLogs = [];

    for (const r of dayLogs) {
      if (!r || typeof r !== "object" || !r.scale || !SCALES[r.scale]) continue;
      validLogs.push(r);
      total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!minDay || r.dayKey < minDay) minDay = r.dayKey;
        if (!maxDay || r.dayKey > maxDay) maxDay = r.dayKey;
      }
    }

    if (report === "scales_notes") {
      const scaleOrder = new Map(SCALE_CATALOG_LIST.map((sc, idx) => [sc.key, idx]));
      const map = new Map();
      for (const r of validLogs) {
        const tonicMidi = typeof r.tonicMidi === "number" && Number.isFinite(r.tonicMidi) ? r.tonicMidi : null;
        const noteLabel =
          tonicMidi !== null ? midiToSolfeoWithOct(tonicMidi) : typeof r.tonic === "string" ? r.tonic : "";
        if (!noteLabel) continue;
        const key = `${tonicMidi !== null ? tonicMidi : noteLabel}|${r.scale}`;
        let row = map.get(key);
        if (!row) {
          const diffByDay = new Map();
          if (window.TrinoDifficulty) {
            window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`notes:${key}`]);
          }
          row = {
            tonicMidi: tonicMidi !== null ? tonicMidi : 999,
            noteLabel,
            scaleKey: r.scale,
            label: SCALES[r.scale].label,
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
        const sDiff = (scaleOrder.get(a.scaleKey) ?? 99) - (scaleOrder.get(b.scaleKey) ?? 99);
        if (sDiff !== 0) return sDiff;
        if (a.tonicMidi !== b.tonicMidi) return a.tonicMidi - b.tonicMidi;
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
              <th>Escala</th>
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
      for (const sc of SCALE_CATALOG_LIST) {
        const diffByDay = new Map();
        if (window.TrinoDifficulty) {
          window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`abs:${sc.key}`]);
        }
        map.set(sc.key, {
          key: sc.key,
          label: sc.label,
          good: 0,
          bad: 0,
          diffByDay,
        });
      }

      for (const r of validLogs) {
        const row = map.get(r.scale);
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

      const bodyHtml = SCALE_CATALOG_LIST.map((sc) => {
        const row = map.get(sc.key);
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
            <th>Escala</th>
            <th>Buenas</th>
            <th>Fallidas</th>
            <th>Dificultad<br>observada</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
    }

    if (total === 0) {
      footerEl.textContent = "Sin ejercicios de escalas registrados aún.";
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

  window.TrinoScales = {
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
    renderStats: renderScaleStats,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
