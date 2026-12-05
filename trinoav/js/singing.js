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
      group: "Grupo A · 2 notas",
      title: "2 notas · Comunes ascendente",
      description: "Escucha y canta 2 notas separadas por un intervalo común ascendente.",
      noteCount: 2,
      direction: "up",
      intervals: COMMON_INTERVALS,
    },
    2: {
      id: 2,
      block: 1,
      group: "Grupo A · 2 notas",
      title: "2 notas · Comunes descendente",
      description: "Escucha y canta 2 notas separadas por un intervalo común descendente.",
      noteCount: 2,
      direction: "down",
      intervals: COMMON_INTERVALS,
    },
    3: {
      id: 3,
      block: 2,
      group: "Grupo A · 2 notas",
      title: "2 notas · Menos comunes ascendente",
      description: "Escucha y canta 2 notas separadas por un intervalo menos común ascendente.",
      noteCount: 2,
      direction: "up",
      intervals: UNCOMMON_INTERVALS,
    },
    4: {
      id: 4,
      block: 2,
      group: "Grupo A · 2 notas",
      title: "2 notas · Menos comunes descendente",
      description: "Escucha y canta 2 notas separadas por un intervalo menos común descendente.",
      noteCount: 2,
      direction: "down",
      intervals: UNCOMMON_INTERVALS,
    },
    5: {
      id: 5,
      block: 3,
      group: "Grupo B · 3 notas",
      title: "3 notas · Comunes ascendente",
      description: "Dos primeras notas iguales y la tercera más aguda por un intervalo común.",
      noteCount: 3,
      direction: "up",
      intervals: COMMON_INTERVALS,
    },
    6: {
      id: 6,
      block: 3,
      group: "Grupo B · 3 notas",
      title: "3 notas · Comunes descendente",
      description: "Dos primeras notas iguales y la tercera más grave por un intervalo común.",
      noteCount: 3,
      direction: "down",
      intervals: COMMON_INTERVALS,
    },
    7: {
      id: 7,
      block: 4,
      group: "Grupo B · 3 notas",
      title: "3 notas · Menos comunes ascendente",
      description: "Dos primeras notas iguales y la tercera más aguda por un intervalo menos común.",
      noteCount: 3,
      direction: "up",
      intervals: UNCOMMON_INTERVALS,
    },
    8: {
      id: 8,
      block: 4,
      group: "Grupo B · 3 notas",
      title: "3 notas · Menos comunes descendente",
      description: "Dos primeras notas iguales y la tercera más grave por un intervalo menos común.",
      noteCount: 3,
      direction: "down",
      intervals: UNCOMMON_INTERVALS,
    },
  };

  const MAX_LEVEL = 8;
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

  const MAX_LOG_RECORDS = 2000;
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

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {} });
  if (!progress.stars) progress.stars = {};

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

  /* ==================== ESTADO DEL MÓDULO ==================== */
  let activeScreen = "levels";
  let activeLevelId = 1;
  let prevSig1 = null;
  let prevSig2 = null;
  let currentExercise = null;
  let lastResult = null;
  let lastBar2Dur = 0;
  let activeBeat = null; // null cuando no aparece; 0..3 en Compás 1; 4..7 en Compás 2
  let isRunning = false;
  let animRafId = null;
  let finishTimer = null;
  let introStartTimer = null;

  /* ==================== GENERACIÓN DE EJERCICIOS ==================== */
  function generateExercise(levelId) {
    const lvl = LEVELS[levelId];
    const { lowMidi, highMidi } = getVocalRange();
    const span = highMidi - lowMidi;

    const validIntervals = lvl.intervals.filter((k) => INTERVAL_META[k].semi <= span);
    const pool = validIntervals.length ? validIntervals : ["2M"];

    let chosen = null;
    for (let attempt = 0; attempt < 24; attempt++) {
      const key = pool[Math.floor(Math.random() * pool.length)];
      const semi = INTERVAL_META[key].semi;
      let firstMidi;
      let secondMidi;

      if (lvl.direction === "up") {
        const maxStart = Math.max(lowMidi, highMidi - semi);
        firstMidi = lowMidi + Math.floor(Math.random() * (maxStart - lowMidi + 1));
        secondMidi = firstMidi + semi;
      } else {
        const minStart = Math.min(highMidi, lowMidi + semi);
        firstMidi = minStart + Math.floor(Math.random() * (highMidi - minStart + 1));
        secondMidi = firstMidi - semi;
      }

      const notes = lvl.noteCount === 3 ? [firstMidi, firstMidi, secondMidi] : [firstMidi, secondMidi];
      const sig = `${key}|${notes.join(",")}`;
      chosen = { levelId, intervalKey: key, notes, sig };
      // Nunca repetir el mismo ejercicio exacto más de 2 veces seguidas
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
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  async function ensureMicrophoneReady() {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (micStream && micStream.active && micProcessor) return true;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      captureSampleRate = ctx.sampleRate;
      micSource = ctx.createMediaStreamSource(micStream);
      micProcessor = ctx.createScriptProcessor(2048, 1, 1);
      micZeroGain = ctx.createGain();
      micZeroGain.gain.value = 0;

      micProcessor.onaudioprocess = (e) => {
        if (!captureActive || !audioCtx) return;
        const nowCtx = audioCtx.currentTime;
        const buf = e.inputBuffer.getChannelData(0);
        const blockDur = buf.length / audioCtx.sampleRate;
        const blockStartCtx = nowCtx - blockDur;

        if (nowCtx >= captureWindowStartCtx && blockStartCtx <= captureWindowEndCtx) {
          if (captureFirstBlockCtx === null) captureFirstBlockCtx = blockStartCtx;
          captureChunks.push(new Float32Array(buf));
        }
      };

      micSource.connect(micProcessor);
      micProcessor.connect(micZeroGain);
      micZeroGain.connect(ctx.destination);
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

  function stopAllAudio() {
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
      const pulseIdx = Math.floor(relT / beatDur);
      const noteIdx = Math.max(0, Math.min(exercise.notes.length - 1, pulseIdx));
      const targetMidi = exercise.notes[noteIdx];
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

    // 5) Notas y silencios idénticos en ambos compases
    if (currentExercise && currentExercise.notes && currentExercise.notes.length > 0) {
      const notes = currentExercise.notes;
      const firstIsTreble = notes[0] >= 60;
      const restY = firstIsTreble ? Y_C4 - 6 * STEP_PX : Y_C4 + 6 * STEP_PX;

      [BAR1_X0, BAR2_X0].forEach((barX0) => {
        for (let beat = 0; beat < 4; beat++) {
          const cx = barX0 + (beat + 0.5) * COL_W;
          if (beat < notes.length) {
            drawQuarterNote(ctx, cx, notes[beat]);
          } else {
            drawQuarterRest(ctx, cx, restY);
          }
        }
      });
    }

    // 6) Curva de voz e iconos de evaluación después de cantar
    if (lastResult && currentExercise) {
      drawVoiceCurve(ctx, lastResult, lastBar2Dur, currentExercise);

      // Icono por nota (radio 9 px, bajo el pentagrama inferior, centrado en cada nota del compás 2)
      lastResult.noteResults.forEach((nr) => {
        const cx = BAR2_X0 + (nr.idx + 0.5) * COL_W;
        drawEvaluationIcon(ctx, cx, NOTE_ICON_Y, 9, nr.grade);
      });

      // Icono del ejercicio (radio 11 px, sobre la barra de compás, entre ambos pentagramas)
      drawEvaluationIcon(ctx, BAR_MID_X, Y_C4, 11, lastResult.overallGrade);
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
    if (!dom || !dom.staffCanvas || !currentExercise || isRunning) return;
    const rect = dom.staffCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * REF_W;
    const y = ((e.clientY - rect.top) / rect.height) * REF_H;

    for (const barX0 of [BAR1_X0, BAR2_X0]) {
      for (let idx = 0; idx < currentExercise.notes.length; idx++) {
        const midi = currentExercise.notes[idx];
        const cx = barX0 + (idx + 0.5) * COL_W;
        const cy = midiToStaffPos(midi).y;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= 18 * 18) {
          playPreviewNote(midi);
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
    const frames = [];

    for (let pos = 0; pos + winSize <= pcm.length; pos += frameStep) {
      const slice = pcm.subarray(pos, pos + winSize);
      const freq = engine.detectPitchYIN(slice, sampleRate);
      const midi = freq ? 69 + 12 * Math.log2(freq / 440) : null;
      const tRel = firstBlockOffsetSec + (pos + winSize * 0.5) / sampleRate;
      frames.push({ tRel, midi });
    }

    // 1) Detectar tramos con voz y partirlos ante salto brusco >= 150 cents (1.5 semitonos)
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
        const prevM = frames[i - 1].midi;
        if (Math.abs(m - prevM) >= 1.5) {
          rawSegments.push(curSeg);
          curSeg = { startIdx: i, endIdx: i, midis: [m] };
        } else {
          curSeg.endIdx = i;
          curSeg.midis.push(m);
        }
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

    // 4) Evaluar cada nota contra su objetivo usando el mismo motor de análisis de Teclado
    const noteResults = exercise.notes.map((targetMidi, k) => {
      const winStart = shiftSec + k * beatDur - (k === 0 ? 0.2 : 0.04);
      const winEnd = shiftSec + (k + 1) * beatDur - 0.02;
      const noteFramesMidi = [];
      for (const fr of frames) {
        if (fr.tRel >= winStart && fr.tRel <= winEnd) {
          noteFramesMidi.push(fr.midi);
        }
      }
      const analysis = engine.analyzeNotePitch(noteFramesMidi, targetMidi);
      return {
        idx: k,
        targetMidi,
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
      currentExercise = generateExercise(activeLevelId);
    }

    lastResult = null;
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

    // Compás 1: notas (90% del pulso) — si onlyFirstNote, solo la primera
    currentExercise.notes.forEach((midi, idx) => {
      if (settings.onlyFirstNote && idx > 0) return;
      scheduleNoteTone(ctx, midi, tBar1 + idx * beatDur, beatDur * 0.9);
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

    function tick() {
      if (!isRunning || !audioCtx) return;
      const now = audioCtx.currentTime;
      if (now < tBar1) {
        const prepBeat = now < tPrep1 ? 1 : 2;
        dom.phaseLabel.textContent = `Preparación · ${prepBeat} / 2`;
        activeBeat = null;
      } else if (now < tBar2) {
        const beatIdx = Math.min(3, Math.floor((now - tBar1) / beatDur));
        dom.phaseLabel.textContent = `Escucha · Compás 1 (pulso ${beatIdx + 1}/4)`;
        activeBeat = beatIdx;
      } else if (now < tEnd) {
        const beatIdx = Math.min(3, Math.floor((now - tBar2) / beatDur));
        dom.phaseLabel.textContent = `Canta · Compás 2 (pulso ${beatIdx + 1}/4)`;
        activeBeat = 4 + beatIdx;
      } else {
        activeBeat = null;
        drawStaffCanvas();
        return;
      }
      drawStaffCanvas();
      animRafId = requestAnimationFrame(tick);
    }
    animRafId = requestAnimationFrame(tick);

    const finishDelayMs = Math.max(50, Math.round((tEnd - ctx.currentTime + 0.1) * 1000));
    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      finishAndEvaluate(tBar2, beatDur);
    }, finishDelayMs);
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
    drawStaffCanvas();
    renderEvaluationSummary(result);

    // Guardar en registro diario
    const isPass = GRADE_ORDER.indexOf(result.overallGrade) <= 2; // admirable, bueno, aceptable
    const today = getBusinessDayKey();
    dayLogs.push({
      dayKey: today,
      levelId: activeLevelId,
      notes: currentExercise.notes.map(midiToSolfeoWithOct).join("→"),
      intervalKey: currentExercise.intervalKey,
      bpm: settings.bpm,
      grade: result.overallGrade,
      correct: isPass,
    });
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

    dom.phaseLabel.textContent = `Resultado: ${GRADE_LABEL[result.overallGrade] || result.overallGrade}`;

    const summaryParts = result.noteResults.map((nr) => {
      const a = nr.analysis;
      const pctOk = (a.zonePcts.admirable || 0) + (a.zonePcts.bueno || 0) + (a.zonePcts.aceptable || 0);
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
    const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
    el.textContent = `${settings.bpm} BPM · ★ ${totalStars}`;
  }

  function renderLevelsList() {
    if (!dom) return;
    dom.levelsList.innerHTML = "";
    for (let id = 1; id <= MAX_LEVEL; id++) {
      const lvl = LEVELS[id];
      const stars = progress.stars[id] || 0;
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${lvl.block}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-sg-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.group}${stars ? ` · ${"★".repeat(stars)}` : ""}</span>
          <strong>${lvl.title}</strong>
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

  function showLevelsScreen() {
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    stopAllAudio();
    currentExercise = null;
    if (!dom) return;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = "Cantar Notas";
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    const lvl = LEVELS[levelId];
    return `Nivel ${lvl.id} · ${lvl.title}. ${lvl.description} Escucha los 2 clics de preparación, oye las notas en el Compás 1 y cántalas siguiendo el pulso en el Compás 2.`;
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
    activeLevelId = levelId;
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(levelId);
    lastResult = null;
    lastBar2Dur = 0;
    activeBeat = null;

    if (!dom) return;
    const lvl = LEVELS[levelId];
    dom.levelsScreen.classList.remove("is-active");
    dom.playScreen.className = `iv-screen is-active iv-theme-${lvl.block}`;
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = `Cantar N${levelId}`;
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
      if (dom.introText) dom.introText.textContent = getLevelIntroText(levelId);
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
    const lvl = LEVELS[levelId];
    const vr = getVocalRange();
    const intList = lvl.intervals
      .map((k) => `<li><strong>${INTERVAL_META[k].label} (${k})</strong></li>`)
      .join("");
    dom.infoTitle.textContent = `Nivel ${levelId}`;
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Nivel ${levelId} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Intervalos (${lvl.intervals.length})</p>
        <ul class="iv-info-list">${intList}</ul>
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
        const resTxt = GRADE_LABEL[r.grade] || r.grade;
        return `<tr>
          <td>${idx}</td>
          <td>N${r.levelId}</td>
          <td>${r.notes}</td>
          <td>${r.intervalKey}</td>
          <td>${r.bpm}</td>
          <td class="${resCls}">${resTxt}</td>
        </tr>`;
      })
      .join("");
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
      phaseLabel: document.getElementById("sg-phase-label"),
      staffCanvas: document.getElementById("sg-staff-canvas"),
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

    dom.mainBtn.addEventListener("click", () => {
      const isFresh = dom.mainBtn.textContent === "Siguiente";
      startSingingExercise(!isFresh);
    });
    dom.repeatBtn.addEventListener("click", () => startSingingExercise(true));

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
      });
    }

    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();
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
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
