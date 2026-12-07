(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];

  const GRADES = {
    1: { id: 1, key: "D1", name: "Muy fácil", minCents: 32, maxCents: 40, label: "Muy fácil · ±32–40c" },
    2: { id: 2, key: "D2", name: "Fácil", minCents: 22, maxCents: 30, label: "Fácil · ±22–30c" },
    3: { id: 3, key: "D3", name: "Regular", minCents: 14, maxCents: 20, label: "Regular · ±14–20c" },
    4: { id: 4, key: "D4", name: "Difícil", minCents: 8, maxCents: 12, label: "Difícil · ±8–12c" },
    5: { id: 5, key: "D5", name: "Muy difícil", minCents: 4, maxCents: 7, label: "Muy difícil · ±4–7c" },
  };
  const MAX_GRADE = 5;
  const CHALLENGE_FIXED_GRADE = 4;

  const LEVELS = {
    1: {
      id: 1,
      title: "Misma nota",
      short: "Misma nota",
      description: "Escucha 5 repeticiones de la misma altura para detectar microdesviaciones de afinación.",
      sublevels: [
        {
          id: 1,
          code: "S1",
          mode: "identify",
          refFirst: false,
          title: "Identificar nota desafinada",
          desc: "5 repeticiones de la misma nota; una de ellas está desafinada.",
          kind: "same_note",
        },
        {
          id: 2,
          code: "S2",
          mode: "classify",
          refFirst: true,
          title: "Clasificar ↓ / = / ↑",
          desc: "5 repeticiones (1ª de referencia); indica en cada nota si está baja, afinada o alta.",
          kind: "same_note_multi",
        },
      ],
    },
    2: {
      id: 2,
      title: "Arpegios y acordes",
      short: "Arpegios",
      description: "Detecta desviaciones de afinación dentro de acordes desplegados con octava o séptima.",
      sublevels: [
        {
          id: 1,
          code: "S1",
          mode: "identify",
          refFirst: true,
          title: "Tríadas mayor y menor + 8ª",
          desc: "Arpegio de 4 notas (1·3·5·8); la 1ª es referencia y una está desafinada.",
          kind: "triad_mm_oct",
        },
        {
          id: 2,
          code: "S2",
          mode: "identify",
          refFirst: true,
          title: "Tríadas aum. y dism. + 8ª",
          desc: "Arpegio de 4 notas (aumentado o disminuido con octava); identifica la desafinada.",
          kind: "triad_ad_oct",
        },
        {
          id: 3,
          code: "S3",
          mode: "identify",
          refFirst: true,
          title: "Acordes con séptima",
          desc: "Cuatríadas (7, Maj7, m7, °7, ø7) desplegadas; identifica la nota desafinada.",
          kind: "seventh_arp",
        },
        {
          id: 4,
          code: "S4",
          mode: "classify",
          refFirst: true,
          title: "Arpegios ↓ / = / ↑",
          desc: "Arpegios de tríadas o séptimas (1ª de referencia); clasifica cada nota.",
          kind: "arpeggio_multi",
        },
      ],
    },
    3: {
      id: 3,
      title: "Escalas",
      short: "Escalas",
      description: "Identifica notas desafinadas dentro de pentacordes, escalas completas y modos.",
      sublevels: [
        {
          id: 1,
          code: "S1",
          mode: "identify",
          refFirst: true,
          title: "Pentacorde mayor y menor",
          desc: "5 notas consecutivas de escala mayor o menor; una está desafinada.",
          kind: "pentachord",
        },
        {
          id: 2,
          code: "S2",
          mode: "identify",
          refFirst: true,
          title: "Escala mayor y menor (8 notas)",
          desc: "Escala completa de 8 notas (1ª de referencia); identifica cuál está desafinada.",
          kind: "scale_mm",
        },
        {
          id: 3,
          code: "S3",
          mode: "identify",
          refFirst: true,
          title: "Pentatónicas, blues y modos",
          desc: "Escalas pentatónicas, blues y modos griegos (6 a 8 notas); identifica la desafinada.",
          kind: "scale_modes",
        },
        {
          id: 4,
          code: "S4",
          mode: "classify",
          refFirst: true,
          title: "Escalas completas ↓ / = / ↑",
          desc: "8 notas de escala (1ª de referencia); clasifica cada nota como baja, afinada o alta.",
          kind: "scale_multi",
        },
      ],
    },
    4: {
      id: 4,
      title: "Frases melódicas",
      short: "Melodías",
      description: "Reconoce desviaciones de afinación en secuencias melódicas con saltos de intervalos.",
      sublevels: [
        {
          id: 1,
          code: "S1",
          mode: "identify",
          refFirst: true,
          title: "Frase con saltos (identificar)",
          desc: "6 notas con saltos melódicos (1ª de referencia); identifica la nota desafinada.",
          kind: "melody_id",
        },
        {
          id: 2,
          code: "S2",
          mode: "classify",
          refFirst: true,
          title: "Frase con saltos ↓ / = / ↑",
          desc: "6 a 8 notas con saltos melódicos (1ª de referencia); clasifica cada nota.",
          kind: "melody_multi",
        },
      ],
    },
  };

  const MAX_LEVEL = 4;

  const STORAGE_KEYS = {
    settings: "trino_tuning_settings_v1",
    progress: "trino_tuning_progress_v1",
    logs: "trino_tuning_day_logs_v1",
    diffArchive: "trino_tuning_diff_archive_v1",
  };

  const MAX_LOG_RECORDS = 1000;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    grade: 1,
    bpm: 108,
    timbre: "piano",
    volume: 75,
    delayCorrect: 2,
    delayWrong: null,
    timeLimit: null,
    showInstructions: true,
  };

  /* ==================== HELPERS DE NOTAS, CENTS Y FECHAS ==================== */
  function midiToFreqWithCents(midi, cents = 0) {
    return 440 * Math.pow(2, (midi + cents / 100 - 69) / 12);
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

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function randChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function stepLabel(gradeId, levelId, subIdx) {
    const sub = LEVELS[levelId].sublevels[subIdx];
    return `G${gradeId}-N${levelId}-${sub.code}`;
  }

  function getUserVocalRange() {
    try {
      const raw = window.localStorage.getItem("trinoav_vocal_range_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.lowMidi === "number" && typeof parsed.highMidi === "number") {
          return {
            low: Math.max(48, Math.min(60, parsed.lowMidi)),
            high: Math.min(72, Math.max(60, parsed.highMidi - 12)),
          };
        }
      }
    } catch (_) {}
    return { low: 48, high: 60 };
  }

  function pickRootMidi(maxOffset = 12) {
    const vr = getUserVocalRange();
    const minRoot = Math.max(48, vr.low);
    const maxRoot = Math.min(72 - Math.max(0, maxOffset - 12), Math.max(minRoot, vr.high));
    const candidates = [];
    for (let m = minRoot; m <= maxRoot; m++) {
      if (NATURAL_PCS.includes(m % 12)) candidates.push(m);
    }
    return candidates.length ? randChoice(candidates) : 60;
  }

  function randomCentOffset(gradeId, forcedSign = null) {
    const g = GRADES[gradeId] || GRADES[1];
    const mag = randInt(g.minCents, g.maxCents);
    const sign = forcedSign !== null ? forcedSign : Math.random() < 0.5 ? -1 : 1;
    return sign * mag;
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
  settings.bpm = Math.max(40, Math.min(160, Number(settings.bpm) || 108));
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";
  if (!GRADES[settings.grade]) settings.grade = 1;

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, challengeStars: {}, bestStep: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.challengeStars) progress.challengeStars = {};
  if (!progress.bestStep) progress.bestStep = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  let diffArchive = loadJSON(STORAGE_KEYS.diffArchive, {});
  if (!diffArchive || typeof diffArchive !== "object" || Array.isArray(diffArchive)) {
    diffArchive = {};
  }

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      if (window.TrinoDifficulty) {
        window.TrinoDifficulty.archiveOverflowRecords(
          diffArchive,
          overflow,
          (r) => {
            if (!r || typeof r !== "object") return [];
            const keys = [];
            if (Number(r.gradeId)) keys.push(`grade:${Number(r.gradeId)}`);
            if (Number(r.levelId)) keys.push(`level:${Number(r.levelId)}`);
            if (r.kind && r.patternKey && Number(r.gradeId)) {
              keys.push(`pat:${Number(r.gradeId)}|${r.kind}|${r.patternKey}`);
            }
            if (Number(r.gradeId) && Number(r.levelId) && (r.detuneSign === "flat" || r.detuneSign === "sharp")) {
              keys.push(`sign:${Number(r.gradeId)}|${Number(r.levelId)}|${r.detuneSign}`);
            }
            return keys;
          },
          (r) => window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale)
        );
      }
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("tuning", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
    saveJSON(STORAGE_KEYS.diffArchive, diffArchive);
  }

  /* ==================== GENERACIÓN DE SECUENCIAS ==================== */
  // En G4 (±4–7c), solo intervalos justos (1J, 4J, 5J, 8J) para evitar conflicto 12-TET vs entonación justa
  const JUST_PATTERNS = {
    triad_mm_oct: [
      [0, 7, 12, 7],
      [0, 5, 12, 5],
      [0, 7, 12, 0],
    ],
    triad_ad_oct: [
      [0, 5, 7, 12],
      [0, 7, 5, 12],
      [0, 12, 7, 5],
    ],
    seventh_arp: [
      [0, 5, 7, 12, 7],
      [0, 7, 12, 7, 0],
      [0, 5, 12, 7, 12],
    ],
    pentachord: [
      [0, 5, 7, 12, 7],
      [0, 7, 5, 7, 12],
    ],
    scale_mm: [
      [0, 5, 7, 12, 7, 5, 7, 0],
      [0, 7, 12, 7, 5, 7, 12, 0],
    ],
    scale_modes: [
      [0, 5, 7, 12, 5, 7],
      [0, 7, 5, 12, 7, 5, 12],
    ],
    melody_6: [
      [0, 7, 5, 12, 7, 0],
      [0, 5, 12, 7, 5, 12],
      [0, 12, 7, 5, 7, 0],
    ],
    melody_8: [
      [0, 7, 5, 12, 7, 12, 5, 0],
      [0, 5, 7, 12, 5, 7, 12, 7],
    ],
  };

  function getTodayCountForLevel(levelId) {
    const today = getBusinessDayKey();
    let c = 0;
    for (const r of dayLogs) {
      if (r && r.dayKey === today && Number(r.levelId) === levelId) c += 1;
    }
    return c;
  }

  function getWeightedOption(items, getArchiveKey, matchesLog, levelId) {
    if (!items || !items.length) return null;
    const diffApi = window.TrinoDifficulty;
    if (items.length === 1 || !diffApi || !diffApi.shouldApplyWeight(getTodayCountForLevel(levelId))) {
      return items[Math.floor(Math.random() * items.length)];
    }

    const neutral = diffApi.getNeutralWeight();
    const weights = items.map((item) => {
      const buckets = new Map();
      diffApi.mergeArchiveIntoDayBuckets(buckets, diffArchive[getArchiveKey(item)]);
      for (const r of dayLogs) {
        if (!matchesLog(r, item)) continue;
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
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function pickWeightedPattern(kind, gradeId, levelId, patterns) {
    const wrapped = patterns.map((offsets) => ({
      key: offsets.join(","),
      offsets,
    }));
    const chosen = getWeightedOption(
      wrapped,
      (it) => `pat:${gradeId}|${kind}|${it.key}`,
      (r, it) => Number(r.gradeId) === gradeId && r.kind === kind && r.patternKey === it.key,
      levelId
    );
    return chosen || wrapped[0];
  }

  function pickWeightedDetuneSign(gradeId, levelId) {
    const signs = [
      { key: "flat", val: -1 },
      { key: "sharp", val: 1 },
    ];
    const chosen = getWeightedOption(
      signs,
      (it) => `sign:${gradeId}|${levelId}|${it.key}`,
      (r, it) =>
        Number(r.gradeId) === gradeId &&
        Number(r.levelId) === levelId &&
        r.detuneSign === it.key,
      levelId
    );
    return chosen ? chosen.val : Math.random() < 0.5 ? -1 : 1;
  }

  function buildPitchSequence(kind, gradeId, levelId) {
    const isG4 = gradeId === MAX_GRADE;
    const root = pickRootMidi(12);
    let offsets = [0, 0, 0, 0, 0];
    let patternKey = "0,0,0,0,0";

    const chooseOffsets = (list) => {
      const picked = pickWeightedPattern(kind, gradeId, levelId, list);
      offsets = picked.offsets;
      patternKey = picked.key;
    };

    if (kind === "same_note" || kind === "same_note_multi") {
      offsets = [0, 0, 0, 0, 0];
      patternKey = "same";
    } else if (kind === "triad_mm_oct") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.triad_mm_oct
          : [
              [0, 4, 7, 12],
              [0, 3, 7, 12],
            ]
      );
    } else if (kind === "triad_ad_oct") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.triad_ad_oct
          : [
              [0, 4, 8, 12],
              [0, 3, 6, 12],
            ]
      );
    } else if (kind === "seventh_arp") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.seventh_arp
          : [
              [0, 4, 7, 10],
              [0, 4, 7, 11],
              [0, 3, 7, 10],
              [0, 3, 6, 9],
              [0, 3, 6, 10],
              [0, 4, 7, 10, 12],
              [0, 3, 7, 10, 12],
            ]
      );
    } else if (kind === "arpeggio_multi") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.seventh_arp.concat(JUST_PATTERNS.triad_mm_oct)
          : [
              [0, 4, 7, 12],
              [0, 3, 7, 12],
              [0, 4, 8, 12],
              [0, 3, 6, 12],
              [0, 4, 7, 10, 12],
              [0, 4, 7, 11, 12],
              [0, 3, 7, 10, 12],
            ]
      );
    } else if (kind === "pentachord") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.pentachord
          : [
              [0, 2, 4, 5, 7],
              [0, 2, 3, 5, 7],
            ]
      );
    } else if (kind === "scale_mm") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.scale_mm
          : [
              [0, 2, 4, 5, 7, 9, 11, 12],
              [0, 2, 3, 5, 7, 8, 10, 12],
            ]
      );
    } else if (kind === "scale_modes") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.scale_modes
          : [
              [0, 2, 4, 7, 9, 12], // Pentatónica M
              [0, 3, 5, 7, 10, 12], // Pentatónica m
              [0, 3, 5, 6, 7, 10, 12], // Blues
              [0, 2, 3, 5, 7, 9, 10, 12], // Dórica
              [0, 1, 3, 5, 7, 8, 10, 12], // Frigia
              [0, 2, 4, 6, 7, 9, 11, 12], // Lidia
              [0, 2, 4, 5, 7, 9, 10, 12], // Mixolidia
            ]
      );
    } else if (kind === "scale_multi") {
      chooseOffsets(
        isG4
          ? JUST_PATTERNS.scale_mm
          : [
              [0, 2, 4, 5, 7, 9, 11, 12],
              [0, 2, 3, 5, 7, 8, 10, 12],
              [0, 2, 3, 5, 7, 9, 10, 12],
              [0, 2, 4, 5, 7, 9, 10, 12],
            ]
      );
    } else if (kind === "melody_id") {
      if (isG4) {
        chooseOffsets(JUST_PATTERNS.melody_6);
      } else {
        const picked = pickWeightedPattern(kind, gradeId, levelId, [
          [0, 2, 4, 5, 7, 9, 11, 12],
          [0, 2, 3, 5, 7, 8, 10, 12],
        ]);
        const pool = picked.offsets;
        patternKey = picked.key;
        offsets = [0];
        for (let i = 1; i < 6; i++) {
          let next = randChoice(pool);
          if (next === offsets[i - 1]) next = randChoice(pool);
          offsets.push(next);
        }
      }
    } else if (kind === "melody_multi") {
      if (isG4) {
        chooseOffsets(JUST_PATTERNS.melody_6.concat(JUST_PATTERNS.melody_8));
      } else {
        const picked = pickWeightedPattern(kind, gradeId, levelId, [
          [0, 2, 4, 5, 7, 9, 11, 12],
          [0, 2, 3, 5, 7, 8, 10, 12],
        ]);
        const pool = picked.offsets;
        patternKey = picked.key;
        const len = randChoice([6, 7, 8]);
        offsets = [0];
        for (let i = 1; i < len; i++) {
          let next = randChoice(pool);
          if (next === offsets[i - 1]) next = randChoice(pool);
          offsets.push(next);
        }
      }
    }

    return {
      midis: offsets.map((off) => root + off),
      patternKey,
    };
  }

  /* ==================== ESTADO DE SESIÓN SIEMPRE PROGRESIVA ==================== */
  let activeScreen = "levels";
  let challengeState = null;
  let pendingChallengeResult = null;
  let challengeTimer = null;
  let curGrade = settings.grade;
  let curLevelId = 1;
  let curSubIdx = 0;
  let streak = 0;
  let sameExerciseFails = 0;
  let pendingRetryQuestion = null;

  let currentQuestion = null;
  let userClassifications = [];
  let lastAnswerState = null;
  let questionAnswered = false;
  let playbackFinished = false;
  let questionStartMs = 0;
  let repeatCount = 0;

  let autoAdvanceTimer = null;
  let introStartTimer = null;
  let playbackTimers = [];
  let limitRafId = null;
  let limitStartMs = 0;

  function generateNewQuestion() {
    const lvl = LEVELS[curLevelId];
    const sub = lvl.sublevels[curSubIdx];
    const built = buildPitchSequence(sub.kind, curGrade, curLevelId);
    const midis = built.midis;
    const patternKey = built.patternKey;
    const cents = midis.map(() => 0);

    if (sub.mode === "identify") {
      const minIdx = sub.refFirst ? 1 : 0;
      const targetIdx = randInt(minIdx, midis.length - 1);
      const forcedSign = pickWeightedDetuneSign(curGrade, curLevelId);
      cents[targetIdx] = randomCentOffset(curGrade, forcedSign);
      return {
        gradeId: curGrade,
        levelId: curLevelId,
        subIdx: curSubIdx,
        kind: sub.kind,
        patternKey,
        detuneSign: cents[targetIdx] < 0 ? "flat" : "sharp",
        stepCode: stepLabel(curGrade, curLevelId, curSubIdx),
        mode: "identify",
        refFirst: sub.refFirst,
        midis,
        cents,
        targetIdx,
      };
    }

    // Modo classify (↓ / = / ↑): nota 0 siempre es Ref (0c)
    const available = [];
    for (let i = 1; i < midis.length; i++) available.push(i);
    // Shuffle
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }

    let minBad = 1;
    let maxBad = Math.min(2, available.length);
    if (curLevelId === 3) maxBad = Math.min(3, available.length);
    if (curLevelId === 4) {
      minBad = 0;
      maxBad = Math.min(3, available.length);
    }
    const badCount = randInt(minBad, maxBad);
    let flatCount = 0;
    let sharpCount = 0;
    for (let k = 0; k < badCount; k++) {
      const forcedSign = pickWeightedDetuneSign(curGrade, curLevelId);
      const offset = randomCentOffset(curGrade, forcedSign);
      cents[available[k]] = offset;
      if (offset < 0) flatCount += 1;
      else sharpCount += 1;
    }

    const detuneSign =
      flatCount > 0 && sharpCount === 0
        ? "flat"
        : sharpCount > 0 && flatCount === 0
          ? "sharp"
          : badCount === 0
            ? "none"
            : "mixed";

    return {
      gradeId: curGrade,
      levelId: curLevelId,
      subIdx: curSubIdx,
      kind: sub.kind,
      patternKey,
      detuneSign,
      stepCode: stepLabel(curGrade, curLevelId, curSubIdx),
      mode: "classify",
      refFirst: true,
      midis,
      cents,
      targetIdx: -1,
    };
  }

  function advanceProgression() {
    const lvl = LEVELS[curLevelId];
    if (curSubIdx + 1 < lvl.sublevels.length) {
      curSubIdx += 1;
      return "sub";
    }
    if (curLevelId < MAX_LEVEL) {
      curLevelId += 1;
      curSubIdx = 0;
      return "level";
    }
    // Último subnivel del último nivel
    if (curGrade < MAX_GRADE) {
      curGrade += 1;
      settings.grade = curGrade;
      curLevelId = 1;
      curSubIdx = 0;
      saveAllState();
      return "grade";
    }
    // En el tope (G4, Nivel 4, último subnivel): se reinicia en el mismo tope con la misma dificultad
    return "top";
  }

  function getMatchingLogsForLevel(levelId) {
    return dayLogs.filter((r) => r && Number(r.levelId) === levelId);
  }

  function isLevelChallengeUnlocked(levelId) {
    return window.TrinoStars ? window.TrinoStars.isLevelUnlocked(getMatchingLogsForLevel(levelId)) : false;
  }

  function getLevelChallengeStars(levelId) {
    return Math.max(0, Math.min(3, Math.floor(Number((progress.challengeStars && progress.challengeStars[levelId]) || 0))));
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
    curGrade = settings.grade;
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
      onExpire: () => evaluateAnswer(null, true),
    });
    challengeTimer.start();
  }

  function startLevelChallenge(levelId) {
    const total = window.TrinoStars ? window.TrinoStars.CHALLENGE_TOTAL : 20;
    const maxRepeats = window.TrinoStars ? window.TrinoStars.CHALLENGE_MAX_REPEATS : 3;
    if (window.TrinoDifficulty && window.TrinoDifficulty.setForcedWideRange) {
      window.TrinoDifficulty.setForcedWideRange(true);
    }
    challengeState = {
      active: true,
      levelId,
      total,
      current: 0,
      hits: 0,
      repeatsLeft: maxRepeats,
      isReplaying: false,
      audioReady: false,
      usedKeys: new Set(),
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

  /* ==================== MOTOR DE AUDIO (4 TIMBRES DE TECLADO CON CENTS EXACTOS) ==================== */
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
    playbackTimers.forEach((t) => window.clearTimeout(t));
    playbackTimers = [];
    for (const node of activeAudioNodes) {
      try {
        if (node.stop) node.stop();
      } catch (_) {}
      try {
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    }
    activeAudioNodes = [];
    if (dom && dom.seqStrip) {
      dom.seqStrip.querySelectorAll(".is-playing").forEach((el) => el.classList.remove("is-playing"));
    }
    if (dom && dom.answerArea) {
      dom.answerArea.querySelectorAll(".is-playing").forEach((el) => el.classList.remove("is-playing"));
    }
  }

  function scheduleTone(ctx, midi, cents, startTime, durationSec) {
    const freq = midiToFreqWithCents(midi, cents);
    const vol = Math.max(0.05, settings.volume / 100) * 0.4;
    const timbre = settings.timbre;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    const attack = 0.025;
    const release = 0.06;
    const sustainEnd = startTime + Math.max(attack + 0.02, durationSec - release);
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
      masterGain.gain.setValueAtTime(vol * 0.82, sustainEnd);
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
      // Piano Synth (sin detune en parciales para máxima claridad de afinación)
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5800, freq * 9), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.6), stopAt);
      filter.connect(masterGain);

      const partials = [
        ["triangle", 1, 0.78],
        ["sine", 2, 0.22],
        ["sine", 3, 0.08],
      ];
      partials.forEach(([type, mult, amp]) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        osc.connect(g).connect(filter);
        osc.start(startTime);
        osc.stop(stopAt + 0.02);
        activeAudioNodes.push(osc);
      });

      masterGain.gain.linearRampToValueAtTime(vol * 1.1, startTime + 0.01);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.65), sustainEnd);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playCurrentSequence(isRepeat = false, onFinished = null) {
    if (!currentQuestion) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();
    if (isRepeat && !questionAnswered) repeatCount += 1;

    const { midis, cents } = currentQuestion;
    const step = 60 / settings.bpm;
    const noteDur = step * 0.85;
    const startAt = ctx.currentTime + 0.02;

    midis.forEach((midi, idx) => {
      scheduleTone(ctx, midi, cents[idx], startAt + idx * step, noteDur);

      const onMs = Math.round(idx * step * 1000);
      const offMs = Math.round((idx * step + noteDur) * 1000);

      playbackTimers.push(
        window.setTimeout(() => {
          if (!dom) return;
          const chip = dom.seqStrip.querySelector(`[data-seq-idx="${idx}"]`);
          if (chip) chip.classList.add("is-playing");
          const row = dom.answerArea.querySelector(`[data-ans-idx="${idx}"]`);
          if (row) row.classList.add("is-playing");
        }, onMs)
      );

      playbackTimers.push(
        window.setTimeout(() => {
          if (!dom) return;
          const chip = dom.seqStrip.querySelector(`[data-seq-idx="${idx}"]`);
          if (chip) chip.classList.remove("is-playing");
          const row = dom.answerArea.querySelector(`[data-ans-idx="${idx}"]`);
          if (row) row.classList.remove("is-playing");
        }, offMs)
      );
    });

    const totalMs = Math.round(((midis.length - 1) * step + noteDur) * 1000);
    playbackTimers.push(
      window.setTimeout(() => {
        if (typeof onFinished === "function") {
          onFinished();
          return;
        }
        if (!isRepeat && !questionAnswered && !playbackFinished) {
          playbackFinished = true;
          questionStartMs = performance.now();
          startLimitTimer();
        }
      }, totalMs)
    );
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
        evaluateAnswer(null, true);
        return;
      }
      limitRafId = requestAnimationFrame(tick);
    }

    limitRafId = requestAnimationFrame(tick);
  }

  function flashTitle(direction) {
    if (!dom || !direction) return;
    const cls = direction === "up" ? "is-level-up" : "is-level-down";
    dom.statusTitle.classList.remove("is-level-up", "is-level-down");
    void dom.statusTitle.offsetWidth;
    dom.statusTitle.classList.add(cls);
    window.setTimeout(() => dom.statusTitle.classList.remove(cls), 900);
  }

  function updateModuleLauncherSummary() {
    const el = document.getElementById("mod-tuning-summary");
    if (!el) return;
    const g = GRADES[settings.grade] || GRADES[1];
    const levelIds = Object.keys(LEVELS).map(Number);
    const minStars = window.TrinoStars
      ? window.TrinoStars.getModuleMinStars(levelIds, progress.challengeStars)
      : 0;
    const starSuffix = window.TrinoStars ? window.TrinoStars.formatModuleStarsSuffix(minStars) : "";
    el.textContent = `Precisión auditiva en notas y frases (${levelIds.length} niveles)${starSuffix}`;
  }

  function renderDifficultyBarsHTML(gradeId, showLabel = true) {
    const g = GRADES[gradeId] || GRADES[1];
    const gradeCls = `is-g${gradeId}`;
    const barsHtml = [1, 2, 3, 4, 5]
      .map((n) => `<span class="tn-diff-bar${n <= gradeId ? " is-on" : ""}"></span>`)
      .join("");
    const labelHtml = showLabel ? "<span>Dificultad</span>" : "";
    return `${labelHtml}<span class="tn-diff-bars ${gradeCls}" role="img" aria-label="Dificultad ${gradeId} de ${MAX_GRADE}: ${g.name}">${barsHtml}</span>`;
  }

  function renderLevelsList() {
    if (!dom) return;
    if (dom.levelsDiff) {
      const g = GRADES[settings.grade] || GRADES[3];
      dom.levelsDiff.innerHTML = `${renderDifficultyBarsHTML(settings.grade, false)}<strong>${g.name}</strong>`;
    }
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
      const solidStars = getLevelChallengeStars(id);
      const unlocked = isLevelChallengeUnlocked(id);
      const starsBtnHtml = window.TrinoStars
        ? window.TrinoStars.renderLevelStarsButton({
            levelId: id,
            unlocked,
            solidStars,
            dataAttr: "data-tn-challenge-level",
          })
        : "";
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${id}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-tn-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.sublevels.length} subniveles</span>
          <strong>${lvl.title}</strong>
          <span class="iv-level-card-sub">${lvl.sublevels.map((s) => s.title).join(" · ")}</span>
        </button>
        ${starsBtnHtml}
        <button type="button" class="iv-level-card-info" data-tn-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-tn-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.tnOpenLevel)));
    });
    dom.levelsList.querySelectorAll("[data-tn-challenge-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.tnChallengeLevel);
        const lvl = LEVELS[id];
        if (!lvl || !window.TrinoStars) return;
        window.TrinoStars.openChallengePrompt({
          levelLabel: `Nivel ${id}`,
          levelTitle: lvl.title,
          solidStars: getLevelChallengeStars(id),
          extraRules: ["Dificultad fija: Difícil (±8 a 12 cents)."],
          onStart: () => startLevelChallenge(id),
        });
      });
    });
    dom.levelsList.querySelectorAll("[data-tn-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.tnInfoLevel));
      });
    });
  }

  function showLevelsScreen() {
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    clearTimers();
    stopAllAudio();
    clearChallengeMode();
    currentQuestion = null;
    pendingRetryQuestion = null;
    sameExerciseFails = 0;
    if (!dom) return;
    dom.mainBtn.disabled = false;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = "Detectar Afinación";
    const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
    if (introEl) introEl.hidden = !settings.showInstructions;
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function applyPlayTheme() {
    if (!dom) return;
    dom.playScreen.className = `iv-screen is-active iv-theme-${curLevelId}`;
    if (challengeState && challengeState.active) {
      const qNum = Math.min(challengeState.total, challengeState.current + (questionAnswered ? 0 : 1));
      dom.headerTitle.textContent = `Desafío N${challengeState.levelId} · ${Math.max(1, qNum)}/${challengeState.total}`;
    } else {
      dom.headerTitle.textContent = `Afinación N${curLevelId}`;
    }
  }

  function getLevelIntroText(levelId) {
    const lvl = LEVELS[levelId];
    return `Nivel ${lvl.id} · ${lvl.title}. ${lvl.description} En ejercicios de identificación toca la nota desafinada; al clasificar, arrastra cada nota hacia arriba (↑) o abajo (↓).`;
  }

  function setIntroGateVisible(visible) {
    if (!dom || !dom.introGate || !dom.exerciseStage) return;
    dom.introGate.hidden = !visible;
    dom.exerciseStage.hidden = visible;
    if (visible && dom.introHide) dom.introHide.checked = false;
  }

  function openPlayScreen(levelId, isChallenge = false) {
    activeScreen = "play";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("tuning");
    if (!isChallenge) {
      clearChallengeMode();
    }
    curGrade = isChallenge ? CHALLENGE_FIXED_GRADE : settings.grade;
    curLevelId = levelId;
    curSubIdx = 0;
    streak = 0;
    sameExerciseFails = 0;
    pendingRetryQuestion = null;
    currentQuestion = null;
    questionAnswered = false;
    playbackFinished = false;

    if (!dom) return;
    dom.levelsScreen.classList.remove("is-active");
    applyPlayTheme();
    dom.infoBtn.style.display = "flex";
    dom.root.scrollTop = 0;

    dom.repeatBtn.disabled = true;
    dom.mainBtn.textContent = "Iniciar";
    dom.mainBtn.classList.remove("is-next");
    dom.mainBtn.disabled = false;
    dom.timerWrap.classList.remove("is-visible");
    dom.seqStrip.innerHTML = "";
    dom.answerArea.innerHTML = "";

    renderHeaderStatus();
    renderIdlePreview();
    if (!isChallenge && settings.showInstructions) {
      if (dom.introText) dom.introText.textContent = getLevelIntroText(levelId);
      setIntroGateVisible(true);
    } else {
      setIntroGateVisible(false);
    }
  }

  function renderIdlePreview() {
    if (!dom) return;
    const sub = LEVELS[curLevelId].sublevels[curSubIdx];
    const count =
      curLevelId === 1
        ? 5
        : curLevelId === 2
          ? 4
          : curLevelId === 3
            ? sub.id === 1
              ? 5
              : 8
            : 6;
    dom.seqStrip.classList.toggle("is-classify", sub.mode === "classify");
    const splitTwoRows = count >= 7;
    dom.seqStrip.classList.toggle("is-two-rows-4", splitTwoRows);
    const makeChip = (i) => {
      const isRef = sub.refFirst && i === 0;
      return `
        <div class="tn-seq-slot">
          <div class="tn-seq-chip${isRef ? " is-ref" : ""}">
            <span class="tn-seq-num">${i + 1}</span>
            <span class="tn-seq-sub">${isRef ? "Ref" : ""}</span>
          </div>
        </div>
      `;
    };
    if (splitTwoRows) {
      const top = [];
      const bot = [];
      for (let i = 0; i < count; i++) {
        (i < 4 ? top : bot).push(makeChip(i));
      }
      dom.seqStrip.innerHTML = `<div class="tn-seq-row">${top.join("")}</div><div class="tn-seq-row">${bot.join("")}</div>`;
    } else {
      const chips = [];
      for (let i = 0; i < count; i++) chips.push(makeChip(i));
      dom.seqStrip.innerHTML = chips.join("");
    }
  }

  function buildLevelInfoHTML(levelId) {
    const lvl = LEVELS[levelId];
    const g = GRADES[curGrade] || GRADES[settings.grade] || GRADES[1];
    const subLines = lvl.sublevels
      .map((s) => `<li><strong>${s.code} · ${s.title}:</strong> ${s.desc}</li>`)
      .join("");

    return `
      <div class="iv-info-block">
        <h3>Nivel ${lvl.id} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Subniveles (${lvl.sublevels.length})</p>
        <ul class="iv-info-list">${subLines}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Dificultad actual</p>
        <p>${g.name} (±${g.minCents}–${g.maxCents} cents). Al completar todos los niveles, la dificultad aumenta automáticamente al nivel siguiente.</p>
      </div>
    `;
  }

  function openModuleInfoModal() {
    if (!dom) return;
    const g = GRADES[settings.grade] || GRADES[1];
    const gradesList = Object.values(GRADES)
      .map((gr) => `<li><strong>${gr.name}:</strong> ±${gr.minCents}–${gr.maxCents} cents${gr.id === MAX_GRADE ? " (intervalos justos)" : ""}</li>`)
      .join("");
    dom.infoTitle.textContent = "Detectar Afinación";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Cómo funciona</h3>
        <p>Entrena tu precisión auditiva detectando notas desafinadas en 4 niveles progresivos (misma nota, arpegios, escalas y frases melódicas). Al completar los niveles de una dificultad, sube automáticamente a la siguiente.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Interacción</p>
        <p>En ejercicios de identificación toca directamente la nota desafinada. En ejercicios de clasificación arrastra cada nota medio cuadro hacia arriba (alta) o abajo (baja) y pulsa Comprobar.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Dificultad actual: ${g.name} (editable en Configuración)</p>
        <ul class="iv-info-list">${gradesList}</ul>
      </div>
    `;
    dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-1";
  }

  function openLevelInfoModal(levelId) {
    if (!dom) return;
    dom.infoTitle.textContent = `Nivel ${levelId}`;
    dom.infoBody.innerHTML = buildLevelInfoHTML(levelId);
    dom.infoModal.className = `piano-modal-backdrop is-open iv-theme-${levelId}`;
  }

  function getExerciseInstruction(sub) {
    if (sub.mode === "classify") {
      return "La 1ª nota es referencia. Arrastra hacia arriba (↑) o abajo (↓) las notas desafinadas.";
    }
    if (sub.refFirst) {
      return "La 1ª nota es referencia. Toca la nota desafinada.";
    }
    return "Toca la nota desafinada.";
  }

  function renderHeaderStatus() {
    if (!dom) return;
    const lvl = LEVELS[curLevelId];
    const sub = lvl.sublevels[curSubIdx];

    dom.statusTitle.textContent = getExerciseInstruction(sub);
    dom.statusMeta.innerHTML = renderDifficultyBarsHTML(curGrade, false);
    if (dom.levelsDiff) {
      dom.levelsDiff.innerHTML = renderDifficultyBarsHTML(settings.grade);
    }
    updateModuleLauncherSummary();
  }

  function applyChipDragDirection(chip, dir) {
    chip.classList.toggle("is-dir-up", dir === 1);
    chip.classList.toggle("is-dir-down", dir === -1);
    chip.style.transform = "";
    const subEl = chip.querySelector(".tn-seq-sub");
    if (subEl) {
      subEl.textContent = dir === 1 ? "↑" : dir === -1 ? "↓" : "";
    }
  }

  function attachChipVerticalDrag(chip, idx) {
    let pointerId = null;
    let startY = 0;
    let baseOffsetPx = 0;
    let halfShiftPx = 26;
    let currentOffsetPx = 0;
    let moved = false;

    chip.addEventListener("pointerdown", (e) => {
      if (questionAnswered) return;
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      pointerId = e.pointerId;
      if (chip.setPointerCapture) {
        try {
          chip.setPointerCapture(pointerId);
        } catch (_) {}
      }
      halfShiftPx = Math.max(18, (chip.offsetHeight || 52) * 0.5);
      const curDir = userClassifications[idx] || 0;
      // dir +1 (alta) = desplazamiento hacia arriba (-halfShiftPx); dir -1 (baja) = hacia abajo (+halfShiftPx)
      baseOffsetPx = curDir === 1 ? -halfShiftPx : curDir === -1 ? halfShiftPx : 0;
      currentOffsetPx = baseOffsetPx;
      startY = e.clientY;
      moved = false;
      chip.classList.add("is-dragging");
      chip.style.transform = `translateY(${baseOffsetPx.toFixed(1)}px)`;
    });

    chip.addEventListener("pointermove", (e) => {
      if (pointerId === null || e.pointerId !== pointerId || questionAnswered) return;
      const dy = e.clientY - startY;
      if (Math.abs(dy) >= 5) moved = true;
      currentOffsetPx = Math.max(-halfShiftPx, Math.min(halfShiftPx, baseOffsetPx + dy));
      chip.style.transform = `translateY(${currentOffsetPx.toFixed(1)}px)`;

      const threshold = halfShiftPx * 0.42;
      const previewDir = currentOffsetPx <= -threshold ? 1 : currentOffsetPx >= threshold ? -1 : 0;
      chip.classList.toggle("is-dir-up", previewDir === 1);
      chip.classList.toggle("is-dir-down", previewDir === -1);
      const subEl = chip.querySelector(".tn-seq-sub");
      if (subEl) {
        subEl.textContent = previewDir === 1 ? "↑" : previewDir === -1 ? "↓" : "";
      }
    });

    const finishDrag = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      if (chip.releasePointerCapture) {
        try {
          chip.releasePointerCapture(pointerId);
        } catch (_) {}
      }
      pointerId = null;
      chip.classList.remove("is-dragging");

      if (!moved) {
        applyChipDragDirection(chip, userClassifications[idx] || 0);
        return;
      }

      const threshold = halfShiftPx * 0.42;
      const finalDir = currentOffsetPx <= -threshold ? 1 : currentOffsetPx >= threshold ? -1 : 0;
      userClassifications[idx] = finalDir;
      applyChipDragDirection(chip, finalDir);
    };

    chip.addEventListener("pointerup", finishDrag);
    chip.addEventListener("pointercancel", finishDrag);
  }

  function renderSequenceStrip(reveal = false) {
    if (!dom || !currentQuestion) return;
    const { mode, midis, cents, refFirst } = currentQuestion;
    const splitTwoRows = midis.length >= 7;
    dom.seqStrip.classList.toggle("is-classify", mode === "classify");
    dom.seqStrip.classList.toggle("is-two-rows-4", splitTwoRows);
    dom.seqStrip.innerHTML = "";

    let rowTop = null;
    let rowBot = null;
    if (splitTwoRows) {
      rowTop = document.createElement("div");
      rowTop.className = "tn-seq-row";
      rowBot = document.createElement("div");
      rowBot.className = "tn-seq-row";
      dom.seqStrip.appendChild(rowTop);
      dom.seqStrip.appendChild(rowBot);
    }

    midis.forEach((m, i) => {
      const slot = document.createElement("div");
      slot.className = "tn-seq-slot";

      const isRef = refFirst && i === 0;
      const canInteract = !questionAnswered && !isRef;
      const isIdentify = mode === "identify";
      const isClassify = mode === "classify";

      const chip = document.createElement(isIdentify && !isRef ? "button" : "div");
      if (chip.tagName === "BUTTON") {
        chip.type = "button";
        chip.disabled = questionAnswered;
      }
      chip.className = "tn-seq-chip";
      chip.dataset.seqIdx = String(i);

      if (isRef) {
        chip.classList.add("is-ref");
      } else if (canInteract && isIdentify) {
        chip.classList.add("is-tappable");
      } else if (canInteract && isClassify) {
        chip.classList.add("is-draggable");
      }

      // Mantener dirección arrastrada en modo classify
      const dir = isClassify && !isRef ? userClassifications[i] || 0 : 0;
      if (dir === 1) chip.classList.add("is-dir-up");
      if (dir === -1) chip.classList.add("is-dir-down");

      // Estado visual tras responder
      let markSymbol = "";
      if (lastAnswerState && lastAnswerState.neutral) {
        if (lastAnswerState.mode === "identify" && lastAnswerState.chosenIdx === i) {
          chip.classList.add("is-selected-neutral");
        }
      } else if (lastAnswerState && lastAnswerState.mode === "identify" && lastAnswerState.chosenIdx === i) {
        chip.classList.add(lastAnswerState.isCorrect ? "is-chosen-ok" : "is-chosen-bad");
        markSymbol = lastAnswerState.isCorrect ? "✓" : "✕";
      } else if (lastAnswerState && lastAnswerState.mode === "classify" && lastAnswerState.perNoteOk) {
        if (isRef) {
          chip.classList.add("is-chosen-ok");
        } else {
          chip.classList.add(lastAnswerState.perNoteOk[i] ? "is-chosen-ok" : "is-chosen-bad");
        }
      }

      let subTxt = isRef ? "Ref" : dir === 1 ? "↑" : dir === -1 ? "↓" : "";
      if (reveal) {
        const c = cents[i];
        const noteName = midiToSolfeoNoOct(m);
        if (c === 0) {
          subTxt = noteName;
          chip.classList.add("is-tuned");
        } else {
          subTxt = `${noteName} ${c > 0 ? "+" : ""}${c}c`;
          chip.classList.add("is-detuned");
        }
      } else if (markSymbol) {
        subTxt = markSymbol;
      }

      const numSpan = document.createElement("span");
      numSpan.className = "tn-seq-num";
      numSpan.textContent = markSymbol && reveal ? `${i + 1} ${markSymbol}` : String(i + 1);

      const subSpan = document.createElement("span");
      subSpan.className = markSymbol && !reveal ? "tn-seq-sub tn-seq-mark" : "tn-seq-sub";
      subSpan.textContent = subTxt;

      chip.appendChild(numSpan);
      chip.appendChild(subSpan);

      if (canInteract && isIdentify) {
        chip.setAttribute("aria-label", `Marcar nota ${i + 1} como desafinada`);
        chip.addEventListener("click", () => evaluateAnswer({ chosenIdx: i }, false));
      } else if (canInteract && isClassify) {
        chip.setAttribute("aria-label", `Arrastra nota ${i + 1} hacia arriba o abajo`);
        attachChipVerticalDrag(chip, i);
      }

      slot.appendChild(chip);
      if (splitTwoRows) {
        (i < 4 ? rowTop : rowBot).appendChild(slot);
      } else {
        dom.seqStrip.appendChild(slot);
      }
    });

    if (lastAnswerState && !lastAnswerState.neutral) {
      const badge = document.createElement("div");
      const ok = Boolean(lastAnswerState.isCorrect);
      badge.className = `tn-result-badge ${ok ? "is-ok" : "is-bad"}`;
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", ok ? "Respuesta correcta" : "Respuesta incorrecta");
      badge.innerHTML = ok
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="4,13 9.5,18.5 20,6.5"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
      dom.seqStrip.appendChild(badge);
    }
  }

  function renderAnswerArea() {
    if (!dom || !currentQuestion) return;
    const { mode } = currentQuestion;
    dom.answerArea.innerHTML = "";

    if (mode === "identify") {
      return;
    }

    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "iv-main-btn tn-check-btn";
    checkBtn.id = "tn-check-btn";
    checkBtn.textContent = "Comprobar";
    checkBtn.addEventListener("click", () => evaluateAnswer({ classifications: userClassifications.slice() }, false));

    dom.answerArea.appendChild(checkBtn);
  }

  function startExercise() {
    if (pendingChallengeResult) {
      showPendingChallengeResult();
      return;
    }
    clearTimers();
    stopAllAudio();

    if (challengeState && challengeState.active) {
      curGrade = CHALLENGE_FIXED_GRADE;
      curLevelId = challengeState.levelId;
      const lvl = LEVELS[curLevelId];
      pendingRetryQuestion = null;
      let candidate = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        curSubIdx = Math.floor(Math.random() * lvl.sublevels.length);
        candidate = generateNewQuestion();
        const sig = `${curSubIdx}|${candidate.kind}|${candidate.patternKey}|${candidate.detuneSign}|${candidate.targetIdx}|${candidate.midis[0]}`;
        if (!challengeState.usedKeys.has(sig)) {
          challengeState.usedKeys.add(sig);
          break;
        }
      }
      currentQuestion = candidate || generateNewQuestion();
      sameExerciseFails = 0;
    } else if (pendingRetryQuestion) {
      currentQuestion = pendingRetryQuestion;
    } else {
      currentQuestion = generateNewQuestion();
      sameExerciseFails = 0;
    }

    questionAnswered = false;
    playbackFinished = false;
    repeatCount = 0;
    questionStartMs = 0;
    lastAnswerState = null;
    userClassifications = currentQuestion.midis.map(() => 0);

    const isChallenge = Boolean(challengeState && challengeState.active);
    applyPlayTheme();
    renderHeaderStatus();
    renderSequenceStrip(false);
    renderAnswerArea();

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
      playCurrentSequence(false, () => {
        if (!(challengeState && challengeState.active) || questionAnswered) return;
        playbackFinished = true;
        challengeState.isReplaying = false;
        challengeState.audioReady = true;
        syncChallengeRepeatBtn();
        startChallengeCountdown();
      });
    } else {
      dom.repeatBtn.hidden = false;
      dom.repeatBtn.textContent = "Repetir";
      dom.repeatBtn.disabled = false;
      playCurrentSequence(false);
    }
  }

  function evaluateAnswer(payload, isTimeout) {
    if (!currentQuestion || questionAnswered) return;
    questionAnswered = true;
    clearTimers();

    const elapsedSec =
      playbackFinished && questionStartMs > 0
        ? Math.max(0.05, (performance.now() - questionStartMs) / 1000)
        : 0.05;

    let isCorrect = false;
    let respSummary = isTimeout ? "⏱" : "";
    let missedDetuned = 0;
    let falsePositives = 0;
    let wrongDirection = 0;

    if (currentQuestion.mode === "identify") {
      let chosenIdx = null;
      if (!isTimeout && payload && payload.chosenIdx !== undefined) {
        chosenIdx = payload.chosenIdx;
        isCorrect = chosenIdx === currentQuestion.targetIdx;
        respSummary = `#${chosenIdx + 1}`;
      }
      lastAnswerState = { mode: "identify", chosenIdx, isCorrect };
    } else {
      const expected = currentQuestion.cents.map((c) => (c < 0 ? -1 : c > 0 ? 1 : 0));
      const perNoteOk = expected.map(() => false);
      if (!isTimeout && payload && Array.isArray(payload.classifications)) {
        isCorrect = true;
        let wrongCount = 0;
        for (let i = 1; i < expected.length; i++) {
          const userVal = payload.classifications[i];
          const expVal = expected[i];
          const ok = userVal === expVal;
          perNoteOk[i] = ok;
          if (!ok) {
            isCorrect = false;
            wrongCount += 1;
            if (expVal !== 0 && userVal === 0) missedDetuned += 1;
            else if (expVal === 0 && userVal !== 0) falsePositives += 1;
            else if (expVal !== 0 && userVal !== 0) wrongDirection += 1;
          }
        }
        respSummary = isCorrect ? "Exacto" : `${wrongCount} err`;
      }
      lastAnswerState = { mode: "classify", perNoteOk, isCorrect };
      dom.answerArea.querySelectorAll("button").forEach((b) => {
        b.disabled = true;
      });
    }

    if (challengeState && challengeState.active) {
      stopAllAudio();
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      lastAnswerState = { ...lastAnswerState, neutral: true };
      renderSequenceStrip(false);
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
      } else {
        dom.mainBtn.textContent = "Siguiente";
      }
      applyPlayTheme();
      renderHeaderStatus();
      return;
    }

    const evaluableCount = currentQuestion.refFirst
      ? currentQuestion.midis.length - 1
      : currentQuestion.midis.length;
    const detunedCount = currentQuestion.cents.filter((c) => c !== 0).length;
    const effectiveK =
      currentQuestion.mode === "classify" ? evaluableCount + detunedCount : evaluableCount;
    const priorSessionFails = !isCorrect ? sameExerciseFails : 0;
    const difficulty = window.TrinoDifficulty
      ? window.TrinoDifficulty.computeTuningDifficulty({
          correct: isCorrect,
          mode: currentQuestion.mode,
          evaluableCount,
          detunedCount,
          missedDetuned,
          falsePositives,
          wrongDirection,
          fullRepeats: repeatCount,
          elapsedSec,
          isTimeout: Boolean(isTimeout),
          priorSessionFails,
        })
      : isCorrect
        ? 0
        : 75;

    const expectedSummary =
      currentQuestion.mode === "identify"
        ? `#${currentQuestion.targetIdx + 1} (${currentQuestion.cents[currentQuestion.targetIdx] > 0 ? "+" : ""}${currentQuestion.cents[currentQuestion.targetIdx]}c)`
        : `${detunedCount} des.`;

    const today = getBusinessDayKey();
    const newEntry = {
      dayKey: today,
      stepCode: currentQuestion.stepCode,
      gradeId: currentQuestion.gradeId,
      levelId: currentQuestion.levelId,
      kind: currentQuestion.kind,
      patternKey: currentQuestion.patternKey,
      centsRange: `±${GRADES[currentQuestion.gradeId].minCents}-${GRADES[currentQuestion.gradeId].maxCents}c`,
      expected: expectedSummary,
      answer: respSummary,
      correct: isCorrect,
      seconds: Number(elapsedSec.toFixed(2)),
      difficulty,
      diffScale: 100,
    };
    if (currentQuestion.detuneSign) newEntry.detuneSign = currentQuestion.detuneSign;
    if (repeatCount > 0) newEntry.repeats = repeatCount;
    if (priorSessionFails > 0) newEntry.priorSessionFails = priorSessionFails;
    dayLogs.push(newEntry);

    const reinforceCfg = window.TrinoDifficulty
      ? window.TrinoDifficulty.getReinforceConfig()
      : { retryRepeats: 1, extendCycle: false };
    const streakGoal = reinforceCfg.extendCycle ? 3 : 2;
    const maxFailsBeforeReveal = reinforceCfg.retryRepeats + 1;

    if (challengeState && challengeState.active) {
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      renderSequenceStrip(true);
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
      } else {
        dom.mainBtn.textContent = "Siguiente";
      }
      saveAllState();
      applyPlayTheme();
    } else if (isCorrect) {
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      renderSequenceStrip(true);
      streak += 1;
      if (streak >= streakGoal) {
        streak = 0;
        const adv = advanceProgression();
        if (adv === "sub" || adv === "level" || adv === "grade") {
          flashTitle("up");
        }
      }
      saveAllState();
    } else {
      streak = 0;
      sameExerciseFails += 1;
      if (sameExerciseFails < maxFailsBeforeReveal) {
        // Repetir el mismo ejercicio sin revelar todavía (manteniendo marca visual de respuesta)
        pendingRetryQuestion = currentQuestion;
        renderSequenceStrip(false);
        dom.mainBtn.textContent = "Reintentar";
      } else {
        // Revelar y continuar a uno nuevo
        pendingRetryQuestion = null;
        sameExerciseFails = 0;
        renderSequenceStrip(true);
        dom.mainBtn.textContent = "Siguiente";
      }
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
        } else {
          startExercise();
        }
      }, delaySec * 1000);
    }
  }

  function syncSettingsControls() {
    if (!dom) return;
    dom.setGrade.value = String(settings.grade);
    if (dom.setBpm) dom.setBpm.value = String(settings.bpm);
    if (dom.setBpmVal) dom.setBpmVal.textContent = `${settings.bpm} BPM`;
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
        const resCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        const resTxt = r.correct ? "✓" : "✕";
        return `<tr>
          <td>${idx}</td>
          <td>${r.stepCode}</td>
          <td>${r.centsRange}</td>
          <td>${r.expected}</td>
          <td>${r.answer}</td>
          <td class="${resCls}">${resTxt}</td>
        </tr>`;
      },
    });
  }

  /* ==================== INICIALIZACIÓN ==================== */
  function init() {
    const root = document.getElementById("tuning-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("tn-header-title"),
      levelsScreen: document.getElementById("tn-levels-screen"),
      levelsList: document.getElementById("tn-levels-list"),
      levelsDiff: document.getElementById("tn-levels-diff"),
      playScreen: document.getElementById("tn-play-screen"),
      introGate: document.getElementById("tn-intro-gate"),
      introText: document.getElementById("tn-intro-text"),
      introHide: document.getElementById("tn-intro-hide"),
      introStart: document.getElementById("tn-intro-start"),
      exerciseStage: document.getElementById("tn-exercise-stage"),
      statusTitle: document.getElementById("tn-status-title"),
      statusMeta: document.getElementById("tn-status-meta"),
      seqStrip: document.getElementById("tn-seq-strip"),
      timerWrap: document.getElementById("tn-timer-wrap"),
      timerFill: document.getElementById("tn-timer-fill"),
      answerArea: document.getElementById("tn-answer-area"),
      mainBtn: document.getElementById("tn-main-btn"),
      repeatBtn: document.getElementById("tn-repeat-btn"),
      infoBtn: document.getElementById("tn-info-btn"),
      infoModal: document.getElementById("tn-info-modal"),
      infoTitle: document.getElementById("tn-info-title"),
      infoBody: document.getElementById("tn-info-body"),
      infoClose: document.getElementById("tn-info-close"),
      settingsBtn: document.getElementById("tn-settings-btn"),
      settingsModal: document.getElementById("tn-settings-modal"),
      settingsClose: document.getElementById("tn-settings-close"),
      settingsDone: document.getElementById("tn-settings-done"),
      inlineLogsCount: document.getElementById("tn-inline-logs-count"),
      inlineLogsBody: document.getElementById("tn-inline-logs-body"),
      setGrade: document.getElementById("tn-set-grade"),
      setBpm: document.getElementById("tn-set-bpm"),
      setBpmVal: document.getElementById("tn-set-bpm-val"),
      setTimbre: document.getElementById("tn-set-timbre"),
      setVolume: document.getElementById("tn-set-volume"),
      setVolumeVal: document.getElementById("tn-set-volume-val"),
      setDelayOk: document.getElementById("tn-set-delay-ok"),
      setDelayBad: document.getElementById("tn-set-delay-bad"),
      setTimeLimit: document.getElementById("tn-set-time-limit"),
      setShowInstructions: document.getElementById("tn-set-show-instructions"),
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
        playCurrentSequence(true, () => {
          if (!(challengeState && challengeState.active)) return;
          challengeState.isReplaying = false;
          syncChallengeRepeatBtn();
          if (!questionAnswered && challengeTimer) challengeTimer.resume();
        });
        return;
      }
      playCurrentSequence(true);
    });

    dom.infoBtn.addEventListener("click", () => {
      if (activeScreen === "levels") {
        openModuleInfoModal();
      } else {
        openLevelInfoModal(curLevelId);
      }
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

    dom.setGrade.addEventListener("change", () => {
      settings.grade = Number(dom.setGrade.value);
      curGrade = challengeState && challengeState.active ? CHALLENGE_FIXED_GRADE : settings.grade;
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      saveAllState();
      if (dom.levelsDiff) dom.levelsDiff.innerHTML = renderDifficultyBarsHTML(settings.grade);
      renderHeaderStatus();
      updateModuleLauncherSummary();
    });
    if (dom.setBpm) {
      dom.setBpm.addEventListener("input", () => {
        settings.bpm = Math.max(40, Math.min(160, Number(dom.setBpm.value) || 108));
        if (dom.setBpmVal) dom.setBpmVal.textContent = `${settings.bpm} BPM`;
        saveAllState();
      });
    }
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
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });
    }

    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", renderTuningStats);
    }
    renderTuningStats();
  }

  /* ==================== ESTADÍSTICA DE AFINACIÓN (PROGRESO) ==================== */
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

  function formatDifficultyCell(diffByDay) {
    if (window.TrinoDifficulty) {
      return window.TrinoDifficulty.formatDifficultyCell(diffByDay, {
        activeDays: 10,
        minExercises: 10,
      });
    }
    return `<span class="stats-val-zero">-</span>`;
  }

  function renderTuningStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const report = selectEl.value;
    if (report !== "tuning_levels" && report !== "tuning_grades") return;

    let total = 0;
    let minDay = null;
    let maxDay = null;

    for (const r of dayLogs) {
      if (!r || typeof r !== "object") continue;
      total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!minDay || r.dayKey < minDay) minDay = r.dayKey;
        if (!maxDay || r.dayKey > maxDay) maxDay = r.dayKey;
      }
    }

    if (report === "tuning_grades") {
      const rowsHtml = [];
      for (let gid = 1; gid <= MAX_GRADE; gid++) {
        const g = GRADES[gid];
        let good = 0;
        let bad = 0;
        const diffByDay = new Map();
        if (window.TrinoDifficulty) {
          window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`grade:${gid}`]);
        }
        for (const r of dayLogs) {
          if (!r || Number(r.gradeId) !== gid) continue;
          if (r.correct) good += 1;
          else bad += 1;
          if (window.TrinoDifficulty) {
            const diff = window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale);
            const dk = window.TrinoDifficulty.extractDayKey(r);
            if (diff !== null && dk) {
              window.TrinoDifficulty.addToDayBuckets(diffByDay, dk, diff);
            }
          }
        }
        const cls = getStatsRowClass(good, bad);
        rowsHtml.push(`<tr${cls ? ` class="${cls}"` : ""}>
          <td><strong>${g.name}</strong><br><span style="opacity:0.68;font-size:0.65rem;">±${g.minCents}–${g.maxCents}c</span></td>
          <td>${formatGoodCell(good)}</td>
          <td>${formatBadCell(bad)}</td>
          <td>${formatAccCell(good, bad)}</td>
          <td>${formatDifficultyCell(diffByDay)}</td>
        </tr>`);
      }

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr>
            <th>Dificultad</th>
            <th>Buenas</th>
            <th>Fallidas</th>
            <th>Acierto</th>
            <th>Dificultad<br>observada</th>
          </tr>
        </thead>
        <tbody>${rowsHtml.join("")}</tbody>
      </table>`;
    } else {
      const rowsHtml = [];
      for (let lid = 1; lid <= MAX_LEVEL; lid++) {
        const lvl = LEVELS[lid];
        let good = 0;
        let bad = 0;
        let bestOkGrade = 0;
        const diffByDay = new Map();
        if (window.TrinoDifficulty) {
          window.TrinoDifficulty.mergeArchiveIntoDayBuckets(diffByDay, diffArchive[`level:${lid}`]);
        }
        for (const r of dayLogs) {
          if (!r || Number(r.levelId) !== lid) continue;
          if (r.correct) {
            good += 1;
            const gId = Number(r.gradeId) || 0;
            if (gId > bestOkGrade) bestOkGrade = gId;
          } else {
            bad += 1;
          }
          if (window.TrinoDifficulty) {
            const diff = window.TrinoDifficulty.normalizeDifficulty(r.difficulty, r.diffScale);
            const dk = window.TrinoDifficulty.extractDayKey(r);
            if (diff !== null && dk) {
              window.TrinoDifficulty.addToDayBuckets(diffByDay, dk, diff);
            }
          }
        }
        const cls = getStatsRowClass(good, bad);
        const bestLabel = bestOkGrade && GRADES[bestOkGrade] ? GRADES[bestOkGrade].name : `<span class="stats-val-zero">-</span>`;
        rowsHtml.push(`<tr${cls ? ` class="${cls}"` : ""}>
          <td><strong>${lvl.title}</strong></td>
          <td>${formatGoodCell(good)}</td>
          <td>${formatBadCell(bad)}</td>
          <td>${formatAccCell(good, bad)}</td>
          <td>${bestLabel}</td>
          <td>${formatDifficultyCell(diffByDay)}</td>
        </tr>`);
      }

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr>
            <th>Nivel</th>
            <th>Buenas</th>
            <th>Fallidas</th>
            <th>Acierto</th>
            <th>Mejor<br>dificultad</th>
            <th>Dificultad<br>observada</th>
          </tr>
        </thead>
        <tbody>${rowsHtml.join("")}</tbody>
      </table>`;
    }

    if (total === 0) {
      footerEl.textContent = "Sin ejercicios de afinación registrados aún.";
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

  window.TrinoTuning = {
    init,
    onEnter() {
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
    renderStats: renderTuningStats,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
