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
    casi: "Casi",
    malo: "Desafinado",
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
  };

  // Geometría del Gran Pentagrama (viewBox="0 18 360 180")
  const SVG_NS = "http://www.w3.org/2000/svg";
  const BAR1_X0 = 46;
  const BAR_MID_X = 200;
  const BAR2_X1 = 354;
  const BAR_WIDTH = BAR_MID_X - BAR1_X0; // 154 px por compás (38.5 px por pulso)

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

  function midiToStaffYDiscrete(midi) {
    const semi = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1;
    const diatonicAbs = oct * 7 + NOTE_LETTER_IDX[semi];
    const treble = midi >= 60;
    return {
      treble,
      isSharp: IS_SHARP_SEMI.has(semi),
      y: treble ? 88 - (diatonicAbs - 30) * 5 : 168 - (diatonicAbs - 18) * 5,
    };
  }

  function midiToStaffYContinuous(midiFloat, useTreble) {
    const baseMidi = Math.floor(midiFloat);
    const frac = midiFloat - baseMidi;
    const diatAt = (m) => {
      const oct = Math.floor(m / 12) - 1;
      const semi = ((m % 12) + 12) % 12;
      return oct * 7 + SEMI_TO_DIATONIC[semi];
    };
    const d0 = diatAt(baseMidi);
    const d1 = diatAt(baseMidi + 1);
    const diatonicAbs = d0 + (d1 - d0) * frac;
    return useTreble ? 88 - (diatonicAbs - 30) * 5 : 168 - (diatonicAbs - 18) * 5;
  }

  function calcMedian(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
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
  let isRunning = false;
  let animRafId = null;
  let finishTimer = null;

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

  /* ==================== PENTAGRAMA DE DOS COMPASES ==================== */
  function renderStaffNotes(exercise) {
    if (!dom || !dom.staffNotesLayer) return;
    dom.staffNotesLayer.innerHTML = "";
    dom.staffVoiceLayer.innerHTML = "";
    if (!exercise) return;

    const beatStepX = BAR_WIDTH / 4; // 38.5 px
    exercise.notes.forEach((midi, idx) => {
      const { treble, isSharp, y } = midiToStaffYDiscrete(midi);
      const cx = BAR1_X0 + (idx + 0.5) * beatStepX;

      const g = createSvgEl("g", { class: "sg-note-group", "data-note-idx": idx });

      // Líneas adicionales si corresponde
      if (treble) {
        if (y >= 98) {
          for (let ly = 98; ly <= y + 1; ly += 10) {
            g.appendChild(createSvgEl("line", { x1: cx - 9, y1: ly, x2: cx + 9, y2: ly, stroke: "#000000", "stroke-width": 1.05 }));
          }
        } else if (y <= 38) {
          for (let ly = 38; ly >= y - 1; ly -= 10) {
            g.appendChild(createSvgEl("line", { x1: cx - 9, y1: ly, x2: cx + 9, y2: ly, stroke: "#000000", "stroke-width": 1.05 }));
          }
        }
      } else {
        if (y <= 118) {
          for (let ly = 118; ly >= y - 1; ly -= 10) {
            g.appendChild(createSvgEl("line", { x1: cx - 9, y1: ly, x2: cx + 9, y2: ly, stroke: "#000000", "stroke-width": 1.05 }));
          }
        } else if (y >= 178) {
          for (let ly = 178; ly <= y + 1; ly += 10) {
            g.appendChild(createSvgEl("line", { x1: cx - 9, y1: ly, x2: cx + 9, y2: ly, stroke: "#000000", "stroke-width": 1.05 }));
          }
        }
      }

      // Sostenido
      if (isSharp) {
        const sh = createSvgEl("text", {
          x: cx - 12,
          y: y + 4.5,
          fill: "#000000",
          "font-family": "Times New Roman, Georgia, serif",
          "font-size": "14",
          "font-weight": "700",
        });
        sh.textContent = "♯";
        g.appendChild(sh);
      }

      // Cabeza de negra + plica
      const head = createSvgEl("ellipse", {
        cx,
        cy: y,
        rx: 5.2,
        ry: 3.9,
        fill: "#000000",
        transform: `rotate(-18 ${cx} ${y})`,
      });
      g.appendChild(head);

      const stemUp = treble ? y >= 68 : y >= 148;
      const stemX = stemUp ? cx + 4.6 : cx - 4.6;
      const stemY2 = stemUp ? y - 26 : y + 26;
      g.appendChild(createSvgEl("line", { x1: stemX, y1: y, x2: stemX, y2: stemY2, stroke: "#000000", "stroke-width": 1.25 }));

      // Guías punteadas suaves en el compás 2 para referencia visual
      const guideX0 = BAR_MID_X + idx * beatStepX + 4;
      const guideX1 = BAR_MID_X + (idx + 1) * beatStepX - 4;
      dom.staffNotesLayer.appendChild(
        createSvgEl("line", {
          x1: guideX0,
          y1: y,
          x2: guideX1,
          y2: y,
          stroke: "rgba(0,0,0,0.22)",
          "stroke-width": 1.1,
          "stroke-dasharray": "2.5 2.5",
        })
      );

      // Área táctil invisible para escuchar la nota (0,65 s)
      const hit = createSvgEl("circle", {
        cx,
        cy: y,
        r: 14,
        fill: "transparent",
        style: "cursor: pointer;",
      });
      hit.addEventListener("click", (e) => {
        e.stopPropagation();
        playPreviewNote(midi);
      });
      g.appendChild(hit);

      dom.staffNotesLayer.appendChild(g);
    });
  }

  function setPlayhead(x, visible = true) {
    if (!dom || !dom.playheadLine || !dom.playheadDot) return;
    const disp = visible ? "" : "none";
    dom.playheadLine.style.display = disp;
    dom.playheadDot.style.display = disp;
    if (visible) {
      dom.playheadLine.setAttribute("x1", x.toFixed(1));
      dom.playheadLine.setAttribute("x2", x.toFixed(1));
      dom.playheadDot.setAttribute("cx", x.toFixed(1));
    }
  }

  function centsToStrokeColor(absCents) {
    if (absCents <= 40) return "#38b856";
    if (absCents <= 80) return "#d97706";
    return "#dc2626";
  }

  function renderVoiceCurveOnBar2(frames, totalBar2Dur, exercise, shiftSec) {
    if (!dom || !dom.staffVoiceLayer || !exercise) return;
    dom.staffVoiceLayer.innerHTML = "";

    const beatDur = totalBar2Dur / 4;
    const useTrebleForIdx = (idx) => {
      const m = exercise.notes[Math.min(exercise.notes.length - 1, Math.max(0, idx))];
      return m >= 60;
    };

    let prev = null;
    frames.forEach((fr) => {
      if (fr.midi === null) {
        prev = null;
        return;
      }
      const tNorm = (fr.tRel - shiftSec) / totalBar2Dur;
      if (tNorm < -0.02 || tNorm > 1.02) {
        prev = null;
        return;
      }
      const x = Math.max(BAR_MID_X + 1, Math.min(BAR2_X1 - 1, BAR_MID_X + tNorm * BAR_WIDTH));
      const pulseIdx = Math.floor((fr.tRel - shiftSec) / beatDur);
      const noteIdx = Math.max(0, Math.min(exercise.notes.length - 1, pulseIdx));
      const targetMidi = exercise.notes[noteIdx];
      const useTreble = useTrebleForIdx(noteIdx);
      const y = Math.max(24, Math.min(192, midiToStaffYContinuous(fr.midi, useTreble)));
      const absCents = Math.abs((fr.midi - targetMidi) * 100);
      const color = centsToStrokeColor(absCents);

      if (prev && Math.abs(x - prev.x) < 12 && Math.abs(y - prev.y) < 18) {
        dom.staffVoiceLayer.appendChild(
          createSvgEl("line", {
            x1: prev.x.toFixed(1),
            y1: prev.y.toFixed(1),
            x2: x.toFixed(1),
            y2: y.toFixed(1),
            stroke: color,
            "stroke-width": 2.4,
            "stroke-linecap": "round",
          })
        );
      } else {
        dom.staffVoiceLayer.appendChild(
          createSvgEl("circle", {
            cx: x.toFixed(1),
            cy: y.toFixed(1),
            r: 1.9,
            fill: color,
          })
        );
      }
      prev = { x, y };
    });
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

    renderStaffNotes(currentExercise);
    dom.gradesBar.innerHTML = "";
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

    dom.mainBtn.disabled = true;
    dom.repeatBtn.disabled = true;

    function tick() {
      if (!isRunning || !audioCtx) return;
      const now = audioCtx.currentTime;
      if (now < tBar1) {
        const prepBeat = now < tPrep1 ? 1 : 2;
        dom.phaseLabel.textContent = `Preparación · ${prepBeat} / 2`;
        setPlayhead(BAR1_X0, true);
      } else if (now < tBar2) {
        const beat = Math.min(4, Math.floor((now - tBar1) / beatDur) + 1);
        dom.phaseLabel.textContent = `Escucha · Compás 1 (pulso ${beat}/4)`;
        const x = BAR1_X0 + ((now - tBar1) / (4 * beatDur)) * BAR_WIDTH;
        setPlayhead(x, true);
      } else if (now < tEnd) {
        const beat = Math.min(4, Math.floor((now - tBar2) / beatDur) + 1);
        dom.phaseLabel.textContent = `Canta · Compás 2 (pulso ${beat}/4)`;
        const x = BAR_MID_X + ((now - tBar2) / (4 * beatDur)) * BAR_WIDTH;
        setPlayhead(x, true);
      } else {
        setPlayhead(BAR2_X1, true);
        return;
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

  function finishAndEvaluate(tBar2, beatDur) {
    captureActive = false;
    isRunning = false;
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    setPlayhead(0, false);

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
    if (!result) return;

    renderVoiceCurveOnBar2(result.frames, 4 * beatDur, currentExercise, result.shiftSec);
    renderGradesBar(result);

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

  function renderGradesBar(result) {
    if (!dom || !dom.gradesBar) return;
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    if (!styleMap) return;

    const noteBadges = result.noteResults
      .map((nr) => {
        const st = styleMap[nr.grade] || styleMap.malo;
        const txtCls = st.lightText ? " is-light-text" : "";
        return `<div class="sg-grade-chip">
          <span class="sg-grade-chip-lbl">N${nr.idx + 1} · ${midiToSolfeoNoOct(nr.targetMidi)}</span>
          <span class="sg-grade-badge${txtCls}" style="background-color:${st.color};">${st.svg}</span>
        </div>`;
      })
      .join("");

    const ovSt = styleMap[result.overallGrade] || styleMap.malo;
    const ovTxtCls = ovSt.lightText ? " is-light-text" : "";

    dom.gradesBar.innerHTML = `
      <div class="sg-grades-notes">${noteBadges}</div>
      <div class="sg-grade-overall">
        <span class="sg-grade-chip-lbl">Ejercicio</span>
        <span class="sg-grade-badge sg-grade-badge--main${ovTxtCls}" style="background-color:${ovSt.color};">${ovSt.svg}</span>
      </div>
    `;

    dom.phaseLabel.textContent = `Resultado: ${GRADE_LABEL[result.overallGrade] || result.overallGrade}`;

    const summaryParts = result.noteResults.map((nr) => {
      const a = nr.analysis;
      const pctOk = (a.zonePcts.admirable || 0) + (a.zonePcts.bueno || 0) + (a.zonePcts.aceptable || 0);
      const extras = [];
      if (a.voiceType === "vibrato" && a.vibratoHz) extras.push(`vib ${a.vibratoHz}Hz`);
      if (a.glissando) extras.push("gliss");
      return `N${nr.idx + 1}: ${pctOk}%${extras.length ? ` (${extras.join(", ")})` : ""}`;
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
    stopAllAudio();
    currentExercise = null;
    if (!dom) return;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "none";
    dom.headerTitle.textContent = "Cantar Notas";
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function openPlayScreen(levelId) {
    activeScreen = "play";
    activeLevelId = levelId;
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(levelId);

    if (!dom) return;
    const lvl = LEVELS[levelId];
    dom.levelsScreen.classList.remove("is-active");
    dom.playScreen.className = `iv-screen is-active iv-theme-${lvl.block}`;
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = `Nivel ${levelId}`;
    dom.root.scrollTop = 0;

    dom.mainBtn.disabled = false;
    dom.mainBtn.textContent = "Iniciar";
    dom.repeatBtn.disabled = false;
    dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
    dom.gradesBar.innerHTML = "";
    dom.detailLine.textContent = "";
    setPlayhead(0, false);
    renderStaffNotes(currentExercise);
    renderLogsTable();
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
      phaseLabel: document.getElementById("sg-phase-label"),
      staffNotesLayer: document.getElementById("sg-staff-notes"),
      staffVoiceLayer: document.getElementById("sg-staff-voice"),
      playheadLine: document.getElementById("sg-playhead-line"),
      playheadDot: document.getElementById("sg-playhead-dot"),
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
    };

    dom.mainBtn.addEventListener("click", () => {
      const isFresh = dom.mainBtn.textContent === "Siguiente";
      startSingingExercise(!isFresh);
    });
    dom.repeatBtn.addEventListener("click", () => startSingingExercise(true));

    dom.infoBtn.addEventListener("click", () => openLevelInfoModal(activeLevelId));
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

    dom.setBpm.addEventListener("input", () => {
      settings.bpm = Number(dom.setBpm.value);
      dom.setBpmVal.textContent = `${settings.bpm} BPM`;
      saveAllState();
      updateModuleLauncherSummary();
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
