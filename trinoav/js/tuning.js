(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11];

  const GRADES = {
    1: { id: 1, key: "G1", name: "Oído normal", minCents: 22, maxCents: 28, label: "G1 · ±22–28c" },
    2: { id: 2, key: "G2", name: "Oído entrenado", minCents: 14, maxCents: 18, label: "G2 · ±14–18c" },
    3: { id: 3, key: "G3", name: "Oído fino", minCents: 8, maxCents: 12, label: "G3 · ±8–12c" },
    4: { id: 4, key: "G4", name: "Oído excelente", minCents: 4, maxCents: 7, label: "G4 · ±4–7c (justos)" },
  };
  const MAX_GRADE = 4;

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
  };

  const MAX_LOG_RECORDS = 2000;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    grade: 1,
    timbre: "piano",
    volume: 75,
    delayCorrect: 2,
    delayWrong: null,
    timeLimit: null,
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
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";
  if (!GRADES[settings.grade]) settings.grade = 1;

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, bestStep: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.bestStep) progress.bestStep = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  function saveAllState() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.settings, settings);
    saveJSON(STORAGE_KEYS.progress, progress);
    saveJSON(STORAGE_KEYS.logs, dayLogs);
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

  function buildPitchSequence(kind, gradeId) {
    const isG4 = gradeId === 4;
    const root = pickRootMidi(12);
    let offsets = [0, 0, 0, 0, 0];

    if (kind === "same_note" || kind === "same_note_multi") {
      offsets = [0, 0, 0, 0, 0];
    } else if (kind === "triad_mm_oct") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.triad_mm_oct)
        : randChoice([
            [0, 4, 7, 12],
            [0, 3, 7, 12],
          ]);
    } else if (kind === "triad_ad_oct") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.triad_ad_oct)
        : randChoice([
            [0, 4, 8, 12],
            [0, 3, 6, 12],
          ]);
    } else if (kind === "seventh_arp") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.seventh_arp)
        : randChoice([
            [0, 4, 7, 10],
            [0, 4, 7, 11],
            [0, 3, 7, 10],
            [0, 3, 6, 9],
            [0, 3, 6, 10],
            [0, 4, 7, 10, 12],
            [0, 3, 7, 10, 12],
          ]);
    } else if (kind === "arpeggio_multi") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.seventh_arp.concat(JUST_PATTERNS.triad_mm_oct))
        : randChoice([
            [0, 4, 7, 12],
            [0, 3, 7, 12],
            [0, 4, 8, 12],
            [0, 3, 6, 12],
            [0, 4, 7, 10, 12],
            [0, 4, 7, 11, 12],
            [0, 3, 7, 10, 12],
          ]);
    } else if (kind === "pentachord") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.pentachord)
        : randChoice([
            [0, 2, 4, 5, 7],
            [0, 2, 3, 5, 7],
          ]);
    } else if (kind === "scale_mm") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.scale_mm)
        : randChoice([
            [0, 2, 4, 5, 7, 9, 11, 12],
            [0, 2, 3, 5, 7, 8, 10, 12],
          ]);
    } else if (kind === "scale_modes") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.scale_modes)
        : randChoice([
            [0, 2, 4, 7, 9, 12], // Pentatónica M
            [0, 3, 5, 7, 10, 12], // Pentatónica m
            [0, 3, 5, 6, 7, 10, 12], // Blues
            [0, 2, 3, 5, 7, 9, 10, 12], // Dórica
            [0, 1, 3, 5, 7, 8, 10, 12], // Frigia
            [0, 2, 4, 6, 7, 9, 11, 12], // Lidia
            [0, 2, 4, 5, 7, 9, 10, 12], // Mixolidia
          ]);
    } else if (kind === "scale_multi") {
      offsets = isG4
        ? randChoice(JUST_PATTERNS.scale_mm)
        : randChoice([
            [0, 2, 4, 5, 7, 9, 11, 12],
            [0, 2, 3, 5, 7, 8, 10, 12],
            [0, 2, 3, 5, 7, 9, 10, 12],
            [0, 2, 4, 5, 7, 9, 10, 12],
          ]);
    } else if (kind === "melody_id") {
      if (isG4) {
        offsets = randChoice(JUST_PATTERNS.melody_6);
      } else {
        const pool = randChoice([
          [0, 2, 4, 5, 7, 9, 11, 12],
          [0, 2, 3, 5, 7, 8, 10, 12],
        ]);
        offsets = [0];
        for (let i = 1; i < 6; i++) {
          let next = randChoice(pool);
          if (next === offsets[i - 1]) next = randChoice(pool);
          offsets.push(next);
        }
      }
    } else if (kind === "melody_multi") {
      if (isG4) {
        offsets = randChoice(JUST_PATTERNS.melody_6.concat(JUST_PATTERNS.melody_8));
      } else {
        const pool = randChoice([
          [0, 2, 4, 5, 7, 9, 11, 12],
          [0, 2, 3, 5, 7, 8, 10, 12],
        ]);
        const len = randChoice([6, 7, 8]);
        offsets = [0];
        for (let i = 1; i < len; i++) {
          let next = randChoice(pool);
          if (next === offsets[i - 1]) next = randChoice(pool);
          offsets.push(next);
        }
      }
    }

    return offsets.map((off) => root + off);
  }

  /* ==================== ESTADO DE SESIÓN SIEMPRE PROGRESIVA ==================== */
  let activeScreen = "levels";
  let curGrade = settings.grade;
  let curLevelId = 1;
  let curSubIdx = 0;
  let streak = 0;
  let sameExerciseFails = 0;
  let pendingRetryQuestion = null;

  let currentQuestion = null;
  let userClassifications = [];
  let questionAnswered = false;
  let playbackFinished = false;
  let questionStartMs = 0;
  let repeatCount = 0;

  let autoAdvanceTimer = null;
  let playbackTimers = [];
  let limitRafId = null;
  let limitStartMs = 0;

  function generateNewQuestion() {
    const lvl = LEVELS[curLevelId];
    const sub = lvl.sublevels[curSubIdx];
    const midis = buildPitchSequence(sub.kind, curGrade);
    const cents = midis.map(() => 0);

    if (sub.mode === "identify") {
      const minIdx = sub.refFirst ? 1 : 0;
      const targetIdx = randInt(minIdx, midis.length - 1);
      cents[targetIdx] = randomCentOffset(curGrade);
      return {
        gradeId: curGrade,
        levelId: curLevelId,
        subIdx: curSubIdx,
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
    for (let k = 0; k < badCount; k++) {
      cents[available[k]] = randomCentOffset(curGrade);
    }

    return {
      gradeId: curGrade,
      levelId: curLevelId,
      subIdx: curSubIdx,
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
  }

  /* ==================== MOTOR DE AUDIO (4 TIMBRES DE TECLADO CON CENTS EXACTOS) ==================== */
  let audioCtx = null;
  let activeAudioNodes = [];

  function ensureAudioCtx() {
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

  function playCurrentSequence(isRepeat = false) {
    if (!currentQuestion) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();
    if (isRepeat) repeatCount += 1;

    const { midis, cents } = currentQuestion;
    const step = 0.56;
    const noteDur = 0.48;
    const lastDur = 0.62;
    const startAt = ctx.currentTime + 0.02;

    midis.forEach((midi, idx) => {
      const dur = idx === midis.length - 1 ? lastDur : noteDur;
      scheduleTone(ctx, midi, cents[idx], startAt + idx * step, dur);

      const onMs = Math.round(idx * step * 1000);
      const offMs = Math.round((idx * step + dur) * 1000);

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

    const totalMs = Math.round(((midis.length - 1) * step + lastDur) * 1000);
    playbackTimers.push(
      window.setTimeout(() => {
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
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (limitRafId) {
      cancelAnimationFrame(limitRafId);
      limitRafId = null;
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
    const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
    el.textContent = `${g.label} · ★ ${totalStars}`;
  }

  function renderLevelsList() {
    if (!dom) return;
    if (dom.gradeQuick) dom.gradeQuick.value = String(settings.grade);
    dom.levelsList.innerHTML = "";

    for (let id = 1; id <= MAX_LEVEL; id++) {
      const lvl = LEVELS[id];
      const stars = progress.stars[id] || 0;
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${id}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-tn-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.sublevels.length} subniveles${stars ? ` · ${"★".repeat(stars)}` : ""}</span>
          <strong>${lvl.title}</strong>
          <span class="iv-level-card-sub">${lvl.sublevels.map((s) => s.title).join(" · ")}</span>
        </button>
        <button type="button" class="iv-level-card-info" data-tn-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-tn-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.tnOpenLevel)));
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
    clearTimers();
    stopAllAudio();
    currentQuestion = null;
    pendingRetryQuestion = null;
    sameExerciseFails = 0;
    if (!dom) return;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "none";
    dom.headerTitle.textContent = "Afinación";
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function applyPlayTheme() {
    if (!dom) return;
    dom.playScreen.className = `iv-screen is-active iv-theme-${curLevelId}`;
    dom.headerTitle.textContent = `Nivel ${curLevelId}`;
  }

  function openPlayScreen(levelId) {
    activeScreen = "play";
    curGrade = settings.grade;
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
    dom.timerWrap.classList.remove("is-visible");
    dom.seqStrip.innerHTML = "";
    dom.answerArea.innerHTML = "";

    renderHeaderStatus();
    renderIdlePreview();
  }

  function renderIdlePreview() {
    if (!dom) return;
    const sub = LEVELS[curLevelId].sublevels[curSubIdx];
    const count = curLevelId === 1 ? 5 : curLevelId === 2 ? 4 : curLevelId === 3 ? 5 : 6;
    const chips = [];
    for (let i = 0; i < count; i++) {
      chips.push(`
        <div class="tn-seq-chip">
          <span class="tn-seq-num">${i + 1}</span>
          <span class="tn-seq-sub">${sub.refFirst && i === 0 ? "Ref" : "?"}</span>
        </div>
      `);
    }
    dom.seqStrip.innerHTML = chips.join("");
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
        <p class="iv-info-sub">Precisión actual</p>
        <p>${g.name} (${g.label}). Al completar todos los niveles, la precisión aumenta automáticamente al grado siguiente.</p>
      </div>
    `;
  }

  function openLevelInfoModal(levelId) {
    if (!dom) return;
    dom.infoTitle.textContent = `Nivel ${levelId}`;
    dom.infoBody.innerHTML = buildLevelInfoHTML(levelId);
    dom.infoModal.className = `piano-modal-backdrop is-open iv-theme-${levelId}`;
  }

  function renderHeaderStatus() {
    if (!dom) return;
    const lvl = LEVELS[curLevelId];
    const sub = lvl.sublevels[curSubIdx];
    const g = GRADES[curGrade];
    const today = getBusinessDayKey();
    const todayCount = dayLogs.filter((r) => r.dayKey === today).length;

    dom.statusTitle.textContent = `${g.key} (±${g.minCents}–${g.maxCents}c) · N${curLevelId}-${sub.code}`;
    dom.statusMeta.textContent = `${sub.title} · Racha ${streak}/2 · Hoy ${todayCount}`;
    updateModuleLauncherSummary();
  }

  function renderSequenceStrip(reveal = false) {
    if (!dom || !currentQuestion) return;
    const { midis, cents, refFirst } = currentQuestion;
    dom.seqStrip.innerHTML = midis
      .map((m, i) => {
        const c = cents[i];
        let subTxt = refFirst && i === 0 ? "Ref" : "?";
        let extraCls = refFirst && i === 0 ? " is-ref" : "";
        if (reveal) {
          const noteName = midiToSolfeoNoOct(m);
          if (c === 0) {
            subTxt = noteName;
            extraCls += " is-tuned";
          } else {
            subTxt = `${noteName} ${c > 0 ? "+" : ""}${c}c`;
            extraCls += " is-detuned";
          }
        }
        return `<div class="tn-seq-chip${extraCls}" data-seq-idx="${i}">
          <span class="tn-seq-num">${i + 1}</span>
          <span class="tn-seq-sub">${subTxt}</span>
        </div>`;
      })
      .join("");
  }

  function renderAnswerArea() {
    if (!dom || !currentQuestion) return;
    const { mode, midis, refFirst } = currentQuestion;
    dom.answerArea.innerHTML = "";

    if (mode === "identify") {
      const grid = document.createElement("div");
      grid.className = "iv-options-grid tn-id-grid";
      const startIdx = refFirst ? 1 : 0;
      for (let i = startIdx; i < midis.length; i++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "iv-option-btn";
        btn.dataset.ansIdx = String(i);
        btn.textContent = `Nota ${i + 1}`;
        btn.addEventListener("click", () => evaluateAnswer({ chosenIdx: i, btn }, false));
        grid.appendChild(btn);
      }
      dom.answerArea.appendChild(grid);
      return;
    }

    // Modo classify: ↓ / = / ↑ por cada nota (desde índice 1; índice 0 es Ref)
    userClassifications = midis.map(() => 0);
    const list = document.createElement("div");
    list.className = "tn-classify-grid";

    for (let i = 1; i < midis.length; i++) {
      const card = document.createElement("div");
      card.className = "tn-classify-card";
      card.dataset.ansIdx = String(i);
      card.innerHTML = `
        <span class="tn-classify-label">Nota ${i + 1}</span>
        <div class="tn-classify-btns">
          <button type="button" class="tn-dir-btn" data-dir="-1" aria-label="Nota ${i + 1} baja">↓</button>
          <button type="button" class="tn-dir-btn is-selected" data-dir="0" aria-label="Nota ${i + 1} afinada">=</button>
          <button type="button" class="tn-dir-btn" data-dir="1" aria-label="Nota ${i + 1} alta">↑</button>
        </div>
      `;
      card.querySelectorAll(".tn-dir-btn").forEach((b) => {
        b.addEventListener("click", () => {
          if (questionAnswered) return;
          const dir = Number(b.dataset.dir);
          userClassifications[i] = dir;
          card.querySelectorAll(".tn-dir-btn").forEach((sib) => sib.classList.toggle("is-selected", sib === b));
        });
      });
      list.appendChild(card);
    }

    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "iv-main-btn tn-check-btn";
    checkBtn.id = "tn-check-btn";
    checkBtn.textContent = "Comprobar";
    checkBtn.addEventListener("click", () => evaluateAnswer({ classifications: userClassifications.slice() }, false));

    dom.answerArea.appendChild(list);
    dom.answerArea.appendChild(checkBtn);
  }

  function startExercise() {
    clearTimers();
    stopAllAudio();

    if (pendingRetryQuestion) {
      currentQuestion = pendingRetryQuestion;
    } else {
      currentQuestion = generateNewQuestion();
      sameExerciseFails = 0;
    }

    questionAnswered = false;
    playbackFinished = false;
    repeatCount = 0;
    questionStartMs = 0;

    applyPlayTheme();
    renderHeaderStatus();
    renderSequenceStrip(false);
    renderAnswerArea();

    dom.repeatBtn.disabled = false;
    dom.mainBtn.textContent = "Siguiente";
    dom.mainBtn.classList.add("is-next");
    dom.timerWrap.classList.toggle("is-visible", Boolean(settings.timeLimit));
    dom.timerFill.style.width = "0%";
    dom.timerFill.style.backgroundColor = "#38b856";

    playCurrentSequence(false);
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

    if (currentQuestion.mode === "identify") {
      if (!isTimeout && payload) {
        isCorrect = payload.chosenIdx === currentQuestion.targetIdx;
        respSummary = `#${payload.chosenIdx + 1}`;
        if (payload.btn) {
          payload.btn.classList.add(isCorrect ? "is-correct" : "is-wrong");
        }
      }
      dom.answerArea.querySelectorAll(".iv-option-btn").forEach((b) => {
        b.disabled = true;
      });
    } else {
      const expected = currentQuestion.cents.map((c) => (c < 0 ? -1 : c > 0 ? 1 : 0));
      if (!isTimeout && payload && Array.isArray(payload.classifications)) {
        isCorrect = true;
        let wrongCount = 0;
        for (let i = 1; i < expected.length; i++) {
          const ok = payload.classifications[i] === expected[i];
          if (!ok) {
            isCorrect = false;
            wrongCount += 1;
          }
          const card = dom.answerArea.querySelector(`.tn-classify-card[data-ans-idx="${i}"]`);
          if (card) {
            card.classList.add(ok ? "is-card-ok" : "is-card-bad");
          }
        }
        respSummary = isCorrect ? "Exacto" : `${wrongCount} err`;
      }
      dom.answerArea.querySelectorAll("button").forEach((b) => {
        b.disabled = true;
      });
    }

    const expectedSummary =
      currentQuestion.mode === "identify"
        ? `#${currentQuestion.targetIdx + 1} (${currentQuestion.cents[currentQuestion.targetIdx] > 0 ? "+" : ""}${currentQuestion.cents[currentQuestion.targetIdx]}c)`
        : `${currentQuestion.cents.filter((c) => c !== 0).length} des.`;

    const today = getBusinessDayKey();
    dayLogs.push({
      dayKey: today,
      stepCode: currentQuestion.stepCode,
      gradeId: currentQuestion.gradeId,
      levelId: currentQuestion.levelId,
      subIdx: currentQuestion.subIdx,
      mode: currentQuestion.mode,
      centsRange: `±${GRADES[currentQuestion.gradeId].minCents}–${GRADES[currentQuestion.gradeId].maxCents}c`,
      expected: expectedSummary,
      answer: respSummary,
      correct: isCorrect,
      seconds: Number(elapsedSec.toFixed(2)),
      repeats: repeatCount,
    });

    if (isCorrect) {
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      renderSequenceStrip(true);
      streak += 1;
      if (streak >= 2) {
        streak = 0;
        const adv = advanceProgression();
        if (adv === "sub" || adv === "level" || adv === "grade") {
          flashTitle("up");
        }
      }
    } else {
      streak = 0;
      sameExerciseFails += 1;
      if (sameExerciseFails < 3) {
        // Repetir el mismo ejercicio sin revelar todavía
        pendingRetryQuestion = currentQuestion;
        dom.mainBtn.textContent = "Reintentar";
      } else {
        // 3.er fallo seguido en el mismo ejercicio: revelar y continuar a uno nuevo
        pendingRetryQuestion = null;
        sameExerciseFails = 0;
        renderSequenceStrip(true);
        dom.mainBtn.textContent = "Siguiente";
      }
    }

    saveAllState();
    updateStarsForLevel(currentQuestion.levelId);
    renderHeaderStatus();
    renderLogsTable();

    const delaySec = isCorrect ? settings.delayCorrect : settings.delayWrong;
    if (delaySec !== null && delaySec !== undefined) {
      autoAdvanceTimer = window.setTimeout(() => {
        autoAdvanceTimer = null;
        startExercise();
      }, delaySec * 1000);
    }
  }

  function syncSettingsControls() {
    if (!dom) return;
    dom.setGrade.value = String(settings.grade);
    dom.setTimbre.value = settings.timbre;
    dom.setVolume.value = String(settings.volume);
    dom.setVolumeVal.textContent = `${settings.volume}%`;
    dom.setDelayOk.value = settings.delayCorrect === null ? "none" : String(settings.delayCorrect);
    dom.setDelayBad.value = settings.delayWrong === null ? "none" : String(settings.delayWrong);
    dom.setTimeLimit.value = settings.timeLimit === null ? "none" : String(settings.timeLimit);
  }

  function renderLogsTable() {
    if (!dom || !dom.inlineLogsBody) return;
    const today = getBusinessDayKey();
    const todayLogs = dayLogs.filter((r) => r.dayKey === today);

    if (dom.inlineLogsCount) {
      dom.inlineLogsCount.textContent = `${todayLogs.length} hoy`;
    }

    if (todayLogs.length === 0) {
      dom.inlineLogsBody.innerHTML = '<tr><td colspan="6" class="iv-log-empty">Sin ejercicios registrados hoy.</td></tr>';
      return;
    }

    dom.inlineLogsBody.innerHTML = todayLogs
      .slice()
      .reverse()
      .map((r, i) => {
        const idx = todayLogs.length - i;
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
      })
      .join("");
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
      gradeQuick: document.getElementById("tn-grade-quick"),
      playScreen: document.getElementById("tn-play-screen"),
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
      setTimbre: document.getElementById("tn-set-timbre"),
      setVolume: document.getElementById("tn-set-volume"),
      setVolumeVal: document.getElementById("tn-set-volume-val"),
      setDelayOk: document.getElementById("tn-set-delay-ok"),
      setDelayBad: document.getElementById("tn-set-delay-bad"),
      setTimeLimit: document.getElementById("tn-set-time-limit"),
    };

    dom.mainBtn.addEventListener("click", () => startExercise());
    dom.repeatBtn.addEventListener("click", () => playCurrentSequence(true));

    if (dom.gradeQuick) {
      dom.gradeQuick.addEventListener("change", () => {
        settings.grade = Number(dom.gradeQuick.value);
        curGrade = settings.grade;
        saveAllState();
        updateModuleLauncherSummary();
      });
    }

    dom.infoBtn.addEventListener("click", () => openLevelInfoModal(curLevelId));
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
      curGrade = settings.grade;
      pendingRetryQuestion = null;
      sameExerciseFails = 0;
      saveAllState();
      if (dom.gradeQuick) dom.gradeQuick.value = String(settings.grade);
      renderHeaderStatus();
      updateModuleLauncherSummary();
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

    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();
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
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
