/* ==========================================================================
   TRINO AV — PRÁCTICA VOCAL (TrinoAir) Y PRÁCTICA DE ALTURA E INTENSIDAD (TrinoAirVol)
   Escucha continua sin detener el ejercicio: al cortar o salir de objetivo,
   el conteo de segundos se reinicia automáticamente.
   Meta de duración configurable (5 s / 10 s) con ascenso automático de 5 s → 10 s.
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

  const DIFFICULTY_LEVELS = [
    { id: 1, name: "Muy fácil", dbTol: 8.0, centsTol: 48 },
    { id: 2, name: "Fácil", dbTol: 5.0, centsTol: 36 },
    { id: 3, name: "Regular", dbTol: 3.0, centsTol: 24 },
    { id: 4, name: "Difícil", dbTol: 2.0, centsTol: 12 },
    { id: 5, name: "Muy difícil", dbTol: 1.2, centsTol: 6 },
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
  const NOISE_CALIBRATION_SEC = 1.0;
  const SILENCE_RESET_SEC = 0.16; // > 150 ms de silencio reinicia conteo sin detener
  const OUT_OF_TARGET_RESET_SEC = 0.26; // > 260 ms fuera de banda/sonido reinicia conteo
  const POST_GOAL_BREATH_SEC = 2.5; // breve pausa automática de respiración tras completar una meta
  const EXTRA_BONUS_SEC = 10; // tiempo adicional máximo tras lograr la meta en Altura e Intensidad
  const HEALTH_NOTICE_SEC = 1800; // 30 minutos de práctica vocal hoy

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

  function gradeVolumeDeviation(deviationsDb, bandMargin = 3) {
    if (!deviationsDb.length) {
      return { grade: "malo", zones: { z1: 0, z2: 0, z3: 0, z4: 0, over: 100 }, stabilityDb: 0 };
    }
    const z1Lim = bandMargin * (2 / 3);
    const z2Lim = bandMargin;
    const z3Lim = bandMargin + 1;
    const z4Lim = bandMargin + 3;

    let c1 = 0, c2 = 0, c3 = 0, c4 = 0, cOver = 0, absSum = 0;
    for (const absD of deviationsDb) {
      absSum += absD;
      if (absD <= z1Lim) c1++;
      else if (absD <= z2Lim) c2++;
      else if (absD <= z3Lim) c3++;
      else if (absD <= z4Lim) c4++;
      else cOver++;
    }
    const n = deviationsDb.length;
    const p1 = c1 / n, p2 = (c1 + c2) / n, p3 = (c1 + c2 + c3) / n, pOver = cOver / n;
    let grade = "casi";
    if (pOver >= 0.2) grade = "malo";
    else if (p1 >= 0.85) grade = "admirable";
    else if (p2 >= 0.85) grade = "bueno";
    else if (p3 >= 0.85) grade = "aceptable";

    return {
      grade,
      zones: {
        z1: Math.round((c1 / n) * 100),
        z2: Math.round((c2 / n) * 100),
        z3: Math.round((c3 / n) * 100),
        z4: Math.round((c4 / n) * 100),
        over: Math.round((cOver / n) * 100),
      },
      stabilityDb: absSum / n,
    };
  }

  function gradeDurationRatio(achievedDur, targetDur) {
    const r = achievedDur / Math.max(0.1, targetDur);
    if (r >= 0.98) return "admirable";
    if (r >= 0.94) return "bueno";
    if (r >= 0.9) return "aceptable";
    if (r >= 0.8) return "casi";
    return "malo";
  }

  function gradeDurationBySeconds(achievedDur, targetDur) {
    if (achievedDur + 0.05 < targetDur) {
      const r = achievedDur / Math.max(0.1, targetDur);
      return r >= 0.8 ? "casi" : "malo";
    }
    if (achievedDur >= 20) return "admirable"; // 3 ticks
    if (achievedDur > 5) return "bueno"; // 2 ticks (más de 5 s hasta < 20 s)
    return "aceptable"; // 1 tick (hasta 5 s)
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
    const isFreeMode = Boolean(opts && opts.isFreeMode);
    const labelText = (opts && opts.label) || (isFreeMode ? `Intensidad constante (±${fmtNum(tolDb, 1).replace(",0", "")} dB)` : `Intensidad (±${fmtNum(tolDb, 1).replace(",0", "")} dB)`);

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 36, padR = 12, padT = 18, padB = 12;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;
    const dbSpan = 12; // escala fija para que la franja verde cambie visiblemente al cambiar la tolerancia

    const dbToY = (db) => {
      const clamped = Math.max(centerDb - dbSpan, Math.min(centerDb + dbSpan, db));
      return padT + plotH * (1 - (clamped - (centerDb - dbSpan)) / (2 * dbSpan));
    };

    // Banda verde objetivo (siempre visible para reflejar la tolerancia elegida)
    const yBandTop = dbToY(centerDb + tolDb);
    const yBandBot = dbToY(centerDb - tolDb);
    const yCenter = dbToY(centerDb);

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

    // Etiquetas eje Y y título superior
    ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
    ctx.font = "600 9px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(labelText, padL, 4);

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const tolTxt = fmtNum(tolDb, 1).replace(",0", "");
    ctx.fillText(`+${tolTxt}`, padL - 5, yBandTop);
    ctx.fillText("0", padL - 5, yCenter);
    ctx.fillText(`−${tolTxt}`, padL - 5, yBandBot);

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
        const color = diff <= tolDb ? "#10b981" : diff <= tolDb * 1.65 ? "#f59e0b" : "#ef4444";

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
  }

  function drawScrollingPitchCanvas(canvas, scrollBuf, opts) {
    if (!canvas) return;
    const REF_W = 440;
    const REF_H = 120;
    const ctx = setupHiDPICanvas(canvas, REF_W, REF_H);
    if (!ctx) return;

    const tolCents = opts && Number.isFinite(opts.tolCents) ? opts.tolCents : 24;
    const noteLabel = (opts && opts.noteLabel) || "Do4";

    ctx.fillStyle = "#0d1112";
    ctx.fillRect(0, 0, REF_W, REF_H);

    const padL = 36, padR = 12, padT = 18, padB = 12;
    const plotW = REF_W - padL - padR;
    const plotH = REF_H - padT - padB;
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

    ctx.fillStyle = "rgba(255, 255, 255, 0.62)";
    ctx.font = "600 9px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`Altura · ${noteLabel} (±${tolCents} cents)`, padL, 4);

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(`+${tolCents}c`, padL - 5, yBandTop);
    ctx.fillText(noteLabel, padL - 5, yCenter);
    ctx.fillText(`−${tolCents}c`, padL - 5, yBandBot);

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

      for (let i = 0; i < n; i++) {
        const pt = scrollBuf[i];
        if (!pt || !pt.active || !Number.isFinite(pt.cents)) {
          prev = null;
          continue;
        }
        const x = padL + plotW - (n - 1 - i) * stepX;
        if (x < padL - 1) {
          prev = null;
          continue;
        }
        const y = cToY(pt.cents);
        const absC = Math.abs(pt.cents);
        const color = absC <= tolCents ? "#10b981" : absC <= tolCents * 1.8 ? "#f59e0b" : "#ef4444";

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
  }

  function renderDebugTable(tableEl, frames) {
    if (!tableEl) return;
    const sample = frames.slice(0, 500);
    const tCols = sample.map((f) => `<td>${fmtNum(f.t, 2)}s</td>`).join("");
    const dbCols = sample.map((f) => `<td>${fmtNum(f.db, 1)}</td>`).join("");
    const pCols = sample.map((f) => `<td>${f.pitchHz ? `${Math.round(f.pitchHz)}Hz` : "—"}</td>`).join("");
    const sCols = sample.map((f) => `<td>${f.sound}</td>`).join("");
    tableEl.innerHTML = `
      <tbody>
        <tr><th>Tiempo</th>${tCols}</tr>
        <tr><th>Nivel (dB)</th>${dbCols}</tr>
        <tr><th>Afinación</th>${pCols}</tr>
        <tr><th>Sonido</th>${sCols}</tr>
      </tbody>
    `;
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

    const B1_DURATIONS = [5, 10, 15, 20, 30, 45, 60];
    const normalizeDur = (v) => (B1_DURATIONS.includes(Number(v)) ? Number(v) : 5);
    const getNextDur = (d) => {
      const i = B1_DURATIONS.indexOf(d);
      return i >= 0 && i < B1_DURATIONS.length - 1 ? B1_DURATIONS[i + 1] : null;
    };

    const settings = {
      duration: 5,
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
      const refWin = activeFrames.filter((f) => f.t >= 0.5 && f.t <= 2.0).map((f) => f.db);
      const refDb = refWin.length >= 5 ? calcMedian(refWin) : calcMedian(steadyDbs);

      let attackSec = 0;
      for (const f of activeFrames) {
        if (f.db >= refDb - 3) {
          attackSec = f.t;
          break;
        }
      }

      const matchingCount = activeFrames.filter((f) => f.sound === soundObj.id).length;
      const soundMatchPct = activeFrames.length ? matchingCount / activeFrames.length : 0;
      const correctSoundDur = achievedDur * soundMatchPct;

      const absDevs = steadyDbs.map((d) => Math.abs(d - refDb));
      const volEval = gradeVolumeDeviation(absDevs, bandMargin);
      let finalGrade = volEval.grade;

      if (correctSoundDur < targetDur * 0.8 || soundMatchPct < 0.85) {
        finalGrade = "malo";
      } else if (correctSoundDur < targetDur * 0.9 && GRADE_ORDER.indexOf(finalGrade) < GRADE_ORDER.indexOf("casi")) {
        finalGrade = "casi";
      }

      let pitchStabilityCents = null;
      if (soundObj.voiced) {
        const engine = window.TrinoPitchEngine;
        const rawMidis = steady.map((f) => f.midi);
        const cleaned = engine && engine.despikeMidiFrames ? engine.despikeMidiFrames(rawMidis) : rawMidis;
        const voicedMidis = cleaned.filter((m) => m !== null);
        if (voicedMidis.length >= 5) {
          const medM = calcMedian(voicedMidis);
          pitchStabilityCents = calcMedian(voicedMidis.map((m) => Math.abs((m - medM) * 100)));
        }
      }

      return {
        sound: soundObj,
        refDb,
        targetDur,
        achievedDur,
        soundMatchPct,
        attackSec,
        stabilityDb: volEval.stabilityDb,
        driftDbPerSec,
        pitchStabilityCents,
        zones: volEval.zones,
        finalGrade,
        passed: isPassingGrade(finalGrade),
      };
    }

    function resetHold(statusMsg, indState = "idle", indLabel = "Silencio · Emite el sonido") {
      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.outOfTargetSec = 0;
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
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, refDb: null });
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
          resetHold("", "idle", `Silencio · sostén «${currentSound.symbol}»`);
        } else {
          live.indicatorState = "warn";
          live.indicatorText = "Corte breve…";
        }
        return;
      }

      live.silenceRunSec = 0;

      const ring = getOrderedRing();
      const engine = window.TrinoPitchEngine;
      let pitchHz = null;
      let midi = null;
      if (engine && engine.detectPitchYIN) {
        pitchHz = engine.detectPitchYIN(ring, micSampleRate);
        if (pitchHz) midi = 69 + 12 * Math.log2(pitchHz / 440);
      }

      const spec = analyzeSpectrum(ring, micSampleRate);
      const trillMod = currentSound.id === "r" ? computeTrillModulation(live.env5msHistory) : 0;
      const soundCls = classifySoundFrame(true, pitchHz, spec, trillMod);

      live.holdSec += 0.02;
      live.holdFrames.push({
        t: Number(live.holdSec.toFixed(2)),
        db: smoothDb,
        pitchHz,
        midi,
        sound: soundCls,
        active: true,
      });

      // Solo constancia: la referencia se ancla al propio nivel cómodo del usuario (0,3–1,5 s)
      const refWin = live.holdFrames.filter((f) => f.t >= 0.3 && f.t <= 1.5).map((f) => f.db);
      if (refWin.length >= 5) {
        live.refDb = calcMedian(refWin);
      } else {
        live.refDb = calcMedian(live.holdFrames.map((f) => f.db));
      }
      live.lastRefDb = live.refDb;

      pushScrollPoint(live.scrollBuffer, { active: true, db: smoothDb, refDb: live.refDb });

      const dbDiff = Math.abs(smoothDb - live.refDb);
      const outBand = dbDiff > diff.dbTol;
      const wrongSound = soundCls !== currentSound.id;

      if (live.holdSec > 0.35) {
        if (outBand || wrongSound) {
          live.outOfTargetSec += 0.02;
          const severe = dbDiff > diff.dbTol * 1.65 || wrongSound;
          live.indicatorState = severe ? "bad" : "warn";
          live.indicatorText = wrongSound
            ? `Sonido distinto (${soundCls})`
            : `Intensidad inestable (±${fmtNum(dbDiff, 1)} dB)`;
          if (live.outOfTargetSec > OUT_OF_TARGET_RESET_SEC) {
            resetHold("", severe ? "bad" : "warn", live.indicatorText);
            return;
          }
        } else {
          live.outOfTargetSec = 0;
          live.indicatorState = "ok";
          live.indicatorText = `Constante · Bien («${currentSound.symbol}»)`;
        }
      } else {
        live.indicatorState = "warn";
        live.indicatorText = `Estabilizando «${currentSound.symbol}»…`;
      }

      if (live.holdSec >= settings.duration) {
        completeHoldGoal();
      }
    }

    function completeHoldGoal() {
      const captured = live.holdFrames.slice();
      const targetDur = settings.duration;
      const diff = getDiff();
      const result = evaluateHold(currentSound, captured, targetDur, diff.dbTol);
      live.lastRefDb = result.refDb;
      playGoalChime();

      syncDay();
      let advMsg = "";
      const compKey = `${currentSound.id}_${targetDur}`;
      if (result.passed) {
        progress.completed[compKey] = (progress.completed[compKey] || 0) + 1;

        if (isProgressive) {
          progress.streak += 1;
          if (progress.streak >= 2) {
            progress.streak = 0;
            if (progress.progIndex < B1_SOUNDS.length - 1) {
              progress.progIndex += 1;
              currentSound = B1_SOUNDS[progress.progIndex];
              advMsg = ` · ¡Pasas a «${currentSound.symbol}»!`;
            } else {
              const nextDur = getNextDur(settings.duration);
              if (nextDur) {
                const prevDur = settings.duration;
                settings.duration = nextDur;
                progress.progIndex = 0;
                currentSound = B1_SOUNDS[0];
                advMsg = ` · ¡Todo superado en ${prevDur} segundos! Meta subida a ${nextDur} segundos`;
              }
            }
          }
        } else {
          const nextDur = getNextDur(settings.duration);
          const allDone = nextDur && B1_SOUNDS.every((s) => (progress.completed[`${s.id}_${settings.duration}`] || 0) > 0);
          if (allDone) {
            const prevDur = settings.duration;
            settings.duration = nextDur;
            advMsg = ` · ¡Todos los sonidos logrados en ${prevDur} segundos! Meta subida a ${nextDur} segundos`;
          }
        }
      } else if (isProgressive) {
        progress.streak = 0;
      }

      dayLogs.push({
        dayKey: getBusinessDayKey(),
        soundId: result.sound.id,
        label: `${result.sound.symbol} ${targetDur}s`,
        targetDur,
        achievedDur: Number(result.achievedDur.toFixed(2)),
        stabilityDb: Number(result.stabilityDb.toFixed(2)),
        driftDbPerSec: Number(result.driftDbPerSec.toFixed(2)),
        grade: result.finalGrade,
        correct: result.passed,
      });
      saveAll();

      renderFeedback(result, captured);
      renderLogsTable();
      updatePromptUI();
      updateHeaderTitle();
      updateSummary();
      checkHealthNotice();

      live.phase = "breath";
      live.breathRemainingSec = POST_GOAL_BREATH_SEC;
      live.holdSec = 0;
      live.holdFrames = [];
      live.refDb = null;
      live.indicatorState = "ok";
      live.indicatorText = `¡${targetDur} segundos logrados! Respira…`;
      if (dom) {
        dom.phaseStatus.textContent = advMsg ? advMsg.replace(/^ · /, "") : "";
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "ok", live.indicatorText);
      }
    }

    function renderFeedback(result, frames) {
      if (!dom) return;
      dom.feedbackCard.hidden = false;
      dom.fbRow1.innerHTML = `
        <span class="air-fb-title">Sonido «${result.sound.symbol}» · Meta ${result.targetDur} segundos</span>
        <span class="air-fb-grade-pill">${renderGradeIconHTML(result.finalGrade)}</span>
      `;
      const z = result.zones;
      const bm = getDiff().dbTol;
      dom.fbRow2.textContent = `Constancia: ≤${fmtNum(bm * (2 / 3), 1).replace(",0", "")} dB ${z.z1}% · ≤${fmtNum(bm, 1).replace(",0", "")} dB ${z.z2}% · ≤${fmtNum(bm + 1, 1).replace(",0", "")} dB ${z.z3}% · ≤${fmtNum(bm + 3, 1).replace(",0", "")} dB ${z.z4}% · >${fmtNum(bm + 3, 1).replace(",0", "")} dB ${z.over}%`;

      const driftSign = result.driftDbPerSec > 0 ? "+" : "";
      const parts = [
        `Duración ${fmtNum(result.achievedDur, 1)} / ${result.targetDur} s`,
        `Estabilidad ±${fmtNum(result.stabilityDb, 1)} dB`,
        `Deriva ${driftSign}${fmtNum(result.driftDbPerSec, 1)} dB/s`,
        `Sonido ${Math.round(result.soundMatchPct * 100)}%`,
        `Ataque ${fmtNum(result.attackSec, 2)} s`,
      ];
      if (result.pitchStabilityCents !== null) parts.push(`Altura ±${Math.round(result.pitchStabilityCents)}c`);
      dom.fbRow3.textContent = parts.join(" · ");
      renderDebugTable(dom.debugTable, frames);
    }

    function stopListening() {
      if (introStartTimer) { window.clearTimeout(introStartTimer); introStartTimer = null; }
      if (noiseTimer) { window.clearTimeout(noiseTimer); noiseTimer = null; }
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = null; }
      live.listening = false;
      live.phase = "idle";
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
      live.noiseSamplesDb = [];
      live.sampleAccum = [];
      live.sub5msAccum = [];
      live.env5msHistory = [];
      live.rawDbWindow = [];
      live.scrollBuffer = [];
      resetHold("", "warn", "Midiendo ruido de fondo (1 s)…");
      dom.mainBtn.textContent = "Detener";
      dom.curveCanvas.classList.add("is-recording");

      noiseTimer = window.setTimeout(() => {
        noiseTimer = null;
        if (!live.listening) return;
        live.noiseFloorDb = live.noiseSamplesDb.length
          ? Math.max(-85, Math.min(-22, calcMedian(live.noiseSamplesDb)))
          : -55;
        live.silenceThresholdDb = live.noiseFloorDb + 6;
        live.phase = "listening";
        live.indicatorState = "idle";
        live.indicatorText = `Escuchando · sostén «${currentSound.symbol}»`;
      }, Math.round(NOISE_CALIBRATION_SEC * 1000));

      function loop() {
        if (!live.listening) return;
        const diff = getDiff();
        const refToDraw = live.refDb !== null ? live.refDb : live.lastRefDb;
        drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
          refDb: refToDraw,
          tolDb: diff.dbTol,
          isFreeMode: true,
          label: `Constancia de intensidad (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`,
        });
        const dur = settings.duration;
        const held = live.goalReached ? live.holdSec : Math.min(dur, live.holdSec);
        dom.timerReadout.textContent = live.goalReached
          ? `${fmtNum(held, 1)} s (meta ${dur} s)`
          : `${fmtNum(held, 1)} / ${fmtNum(dur, 1)} s`;
        dom.progressFill.style.width = `${Math.min(100, (held / dur) * 100).toFixed(1)}%`;
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, live.indicatorState, live.indicatorText);
        animRafId = requestAnimationFrame(loop);
      }
      animRafId = requestAnimationFrame(loop);
    }

    function updateSummary() {
      const el = document.getElementById("mod-air-summary");
      if (!el) return;
      const cur = B1_SOUNDS[Math.min(progress.progIndex, B1_SOUNDS.length - 1)];
      const done = Object.keys(progress.completed).length;
      el.textContent = `${settings.duration} segundos · «${cur.symbol}»`;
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
      if (dom.targetSymbol) dom.targetSymbol.textContent = currentSound.symbol;
      dom.targetSub.innerHTML =
        `Haz el sonido <strong>«${currentSound.symbol}»</strong> en forma constante. ` +
        `Procura mantener un volumen estable (dentro de la franja verde). ` +
        `La meta es lograr mantener <strong>${settings.duration} segundos</strong>.`;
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
          <span class="iv-level-card-kicker">Progresivo · Meta ${settings.duration} segundos · Racha ${progress.streak}/2</span>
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
        const count = progress.completed[`${s.id}_${settings.duration}`] || 0;
        const row = document.createElement("div");
        row.className = `iv-level-card-row iv-block-${(idx % 4) + 1}`;
        row.innerHTML = `
          <button type="button" class="iv-level-card-main" data-air-sound="${s.id}">
            <span class="iv-level-card-kicker">Nivel ${idx + 1} · Meta ${settings.duration} segundos${count ? ` · ✓ ${count}` : ""}</span>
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
          <p class="iv-info-sub">Meta de duración (editable en Configuración)</p>
          <p>Meta actual: <strong>${settings.duration} segundos</strong> (opciones: 5, 10, 15, 20, 30, 45 o 60 s). Al completar todos los sonidos en una meta, asciende automáticamente a la siguiente.</p>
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
          <h3>${soundObj.title} (${settings.duration} segundos)</h3>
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
      dom.debugWrap.hidden = true;
      dom.progressFill.style.width = "0%";
      dom.phaseStatus.textContent = "";
      setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "Pulsa Iniciar");

      updateHeaderTitle();
      updatePromptUI();

      if (settings.showInstructions) {
        dom.introText.textContent = `${isProgressive ? "Modo progresivo (avanzas con 2 metas aprobadas seguidas). " : ""}${soundObj.title}: ${soundObj.desc} No hay un volumen fijo: sostén una intensidad cómoda y constante durante ${settings.duration} segundos. Cuando el indicador esté en verde avanzará la barra de tiempo.`;
        setIntroGateVisible(true);
      } else {
        setIntroGateVisible(false);
        const diff = getDiff();
        drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: diff.dbTol, isFreeMode: true });
        requestAnimationFrame(() => drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: diff.dbTol, isFreeMode: true }));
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
          const sign = r.driftDbPerSec > 0 ? "+" : "";
          return `<tr>
            <td>${idx}</td>
            <td>${r.label}</td>
            <td>${fmtNum(r.achievedDur, 1)}s</td>
            <td>±${fmtNum(r.stabilityDb, 1)}</td>
            <td>${sign}${fmtNum(r.driftDbPerSec, 1)}</td>
            <td class="${cls}">${renderLogGradeIconHTML(r.grade)}</td>
          </tr>`;
        },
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
        debugToggle: document.getElementById("air-debug-toggle"),
        debugWrap: document.getElementById("air-debug-wrap"),
        debugTable: document.getElementById("air-debug-table"),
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
        drawScrollingVolumeCanvas(dom.curveCanvas, [], { refDb: null, tolDb: getDiff().dbTol, isFreeMode: true });
        if (introStartTimer) window.clearTimeout(introStartTimer);
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startListening();
        }, 2000);
      });

      dom.mainBtn.addEventListener("click", () => startListening());
      dom.debugToggle.addEventListener("click", () => {
        dom.debugWrap.hidden = !dom.debugWrap.hidden;
        dom.debugToggle.textContent = dom.debugWrap.hidden ? "Ver frames (depuración)" : "Ocultar frames (depuración)";
      });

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
            label: `Constancia de intensidad (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`,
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
      _test: { evaluateHold, analyzeSpectrum, classifySoundFrame, B1_SOUNDS, settings, progress },
    };
  }

  /* ==========================================================================
     MÓDULO 2: PRÁCTICA DE ALTURA E INTENSIDAD (TrinoAirVol — Libre, pp, p, mp, mf, f)
     ========================================================================== */
  function gradePitchByTolerance(midis, targetMidi, tolCents) {
    const valid = (midis || []).filter((m) => Number.isFinite(m));
    if (valid.length < 3) return "malo";
    const absC = valid.map((m) => Math.abs((m - targetMidi) * 100));
    const n = absC.length;
    const pAdm = absC.filter((c) => c <= tolCents * 0.55).length / n;
    const pGood = absC.filter((c) => c <= tolCents).length / n;
    const pAcc = absC.filter((c) => c <= tolCents * 1.35).length / n;
    const pOver = absC.filter((c) => c > tolCents * 2.2).length / n;
    if (pOver >= 0.25) return "malo";
    if (pAdm >= 0.8) return "admirable";
    if (pGood >= 0.8) return "bueno";
    if (pAcc >= 0.8) return "aceptable";
    return "casi";
  }

  function createToneVolumeModule() {
    const KEYS = {
      settings: "trino_airvol_settings_v1",
      progress: "trino_airvol_progress_v1",
      calibration: "trino_air_calibration_v1",
      logs: "trino_airvol_logs_v1",
    };

    const B2_DURATIONS = [3, 5, 10, 15, 20];
    const normalizeDur = (v) => (B2_DURATIONS.includes(Number(v)) ? Number(v) : 5);
    const getNextDur = (d) => {
      const i = B2_DURATIONS.indexOf(d);
      return i >= 0 && i < B2_DURATIONS.length - 1 ? B2_DURATIONS[i + 1] : null;
    };

    const settings = {
      duration: 5,
      difficulty: 3,
      timbre: "piano",
      volume: 75,
      showInstructions: true,
      ...loadJSON(KEYS.settings, {}),
    };
    settings.duration = normalizeDur(settings.duration);
    settings.difficulty = Math.max(1, Math.min(5, Math.round(Number(settings.difficulty) || 3)));
    settings.volume = Math.max(10, Math.min(100, Number(settings.volume) || 75));
    settings.showInstructions = settings.showInstructions !== false;
    if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";
    const getDiff = () => getDifficultyConfig(settings.difficulty);

    const progress = loadJSON(KEYS.progress, {
      dayKey: getBusinessDayKey(),
      progIndex: 0,
      streak: 0,
      completed: {},
    });
    if (!progress.completed) progress.completed = {};
    if (!Number.isFinite(progress.progIndex)) progress.progIndex = 0;
    if (!Number.isFinite(progress.streak)) progress.streak = 0;

    let calibration = loadJSON(KEYS.calibration, null);
    let dayLogs = loadJSON(KEYS.logs, []);
    if (!Array.isArray(dayLogs)) dayLogs = [];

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
      saveJSON(KEYS.settings, settings);
      saveJSON(KEYS.progress, progress);
      saveJSON(KEYS.logs, dayLogs);
      if (calibration) saveJSON(KEYS.calibration, calibration);
    }

    function getTargetDb(dynId) {
      if (calibration && calibration.targets && Number.isFinite(calibration.targets[dynId])) {
        return calibration.targets[dynId];
      }
      const fallback = { pp: -42, p: -36, mp: -30, mf: -24, f: -16 };
      return fallback[dynId] ?? -24;
    }

    let dom = null;
    let activeScreen = "levels";
    let currentDyn = B2_DYNAMICS[0];
    let isProgressive = false;
    let currentTargetMidi = 60;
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
      goalReached: false,
      goalFrameCount: 0,
      cleanFramesCount: 0,
      holdFrames: [],
      scrollBuffer: [],
      freeRefDb: null,
      lastFreeRefDb: -30,
      lastCents: null,
      lastStableMidi: null,
      pendingSpikeMidi: null,
      pendingSpikeCount: 0,
      indicatorState: "idle",
      indicatorText: "Pulsa Iniciar",
    };

    function pickNextNote() {
      const pool = getCentralNaturalNotes();
      const filtered = pool.length > 1 ? pool.filter((m) => m !== prevTargetMidi) : pool;
      const diffApi = window.TrinoDifficulty;
      const today = getBusinessDayKey();
      const todayCount = dayLogs.filter(
        (r) => r && r.dayKey === today && (!currentDyn || r.dynId === currentDyn.id)
      ).length;

      let chosen;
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
      prevTargetMidi = chosen;
      return chosen;
    }

    function evaluateHold(dynObj, frames, targetMidi, targetDur, dbTol, centsTol = 24) {
      const activeFrames = frames.filter((f) => f.active);
      const achievedDur = activeFrames.length ? activeFrames[activeFrames.length - 1].t : 0;
      const steadyEnd = achievedDur * 0.9;
      let steady = activeFrames.filter((f) => f.t >= 0.4 && f.t <= steadyEnd);
      if (steady.length < 5) steady = activeFrames;

      const steadyDbs = steady.map((f) => f.db);
      let targetDb;
      if (dynObj.freeVol) {
        const refWin = activeFrames.filter((f) => f.t >= 0.3 && f.t <= 1.5).map((f) => f.db);
        targetDb = refWin.length >= 5 ? calcMedian(refWin) : calcMedian(steadyDbs);
      } else {
        targetDb = getTargetDb(dynObj.id);
      }

      const absDevs = steadyDbs.map((d) => Math.abs(d - targetDb));
      const volEval = gradeVolumeDeviation(absDevs, dbTol);
      const driftDbPerSec = linearSlope(steady.map((f) => f.t), steadyDbs);

      const pitchGrade = gradePitchByTolerance(steady.map((f) => f.midi), targetMidi, centsTol);
      const volumeGrade = volEval.grade;
      const durationGrade = gradeDurationBySeconds(achievedDur, targetDur);
      const finalGrade = worstGrade([pitchGrade, volumeGrade, durationGrade]);

      const inBandPct = absDevs.length
        ? Math.round((absDevs.filter((d) => d <= dbTol).length / absDevs.length) * 100)
        : 0;

      return {
        dyn: dynObj,
        targetMidi,
        targetDb,
        targetDur,
        achievedDur,
        stabilityDb: volEval.stabilityDb,
        driftDbPerSec,
        inBandPct,
        zones: volEval.zones,
        subGrades: { pitch: pitchGrade, volume: volumeGrade, duration: durationGrade },
        finalGrade,
        passed: isPassingGrade(finalGrade),
      };
    }

    function resetHold(statusMsg, indState = "idle", indLabel = "Silencio · Canta la nota") {
      live.holdSec = 0;
      live.silenceRunSec = 0;
      live.outOfTargetSec = 0;
      live.goalReached = false;
      live.goalFrameCount = 0;
      live.cleanFramesCount = 0;
      live.holdFrames = [];
      live.freeRefDb = null;
      live.lastStableMidi = null;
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

    function processFrame(frameBuf) {
      let sumSq = 0;
      for (let i = 0; i < frameBuf.length; i++) sumSq += frameBuf[i] * frameBuf[i];
      const rawDb = 20 * Math.log10(Math.max(Math.sqrt(sumSq / frameBuf.length), 1e-7));

      live.rawDbWindow.push(rawDb);
      if (live.rawDbWindow.length > 5) live.rawDbWindow.shift();
      const smoothDb = calcMedian(live.rawDbWindow);

      if (live.phase === "ref") {
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, refDb: null });
        return;
      }
      if (live.phase === "noise") {
        live.noiseSamplesDb.push(rawDb);
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, refDb: null });
        return;
      }
      if (live.phase === "breath") {
        live.breathRemainingSec -= 0.02;
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, refDb: null });
        if (live.breathRemainingSec <= 0) {
          live.phase = "listening";
          resetHold("", "idle", `Canta ${midiToSolfeoWithOct(currentTargetMidi)} · ${currentDyn.symbol}`);
        }
        return;
      }
      if (live.phase !== "listening") return;

      const diff = getDiff();
      const isFree = Boolean(currentDyn.freeVol);
      const isActive = smoothDb > live.silenceThresholdDb;

      // En silencio ambas gráficas continúan escroleando hacia la izquierda
      if (!isActive) {
        live.lastCents = null;
        pushScrollPoint(live.scrollBuffer, { active: false, db: null, cents: null, refDb: isFree ? live.freeRefDb : getTargetDb(currentDyn.id) });
        if (live.holdSec === 0) {
          live.indicatorState = "idle";
          live.indicatorText = `Silencio · canta ${midiToSolfeoWithOct(currentTargetMidi)} (${currentDyn.symbol})`;
          return;
        }
        live.silenceRunSec += 0.02;
        if (live.silenceRunSec > SILENCE_RESET_SEC) {
          if (live.goalReached) {
            completeHoldGoal();
          } else {
            resetHold("", "idle", `Silencio · canta ${midiToSolfeoWithOct(currentTargetMidi)} (${currentDyn.symbol})`);
          }
        } else {
          live.indicatorState = live.goalReached ? "ok" : "warn";
          live.indicatorText = live.goalReached ? "¡Meta lograda! Cerrando…" : "Corte breve…";
        }
        return;
      }
      live.silenceRunSec = 0;

      const ring = getOrderedRing();
      const engine = window.TrinoPitchEngine;
      let pitchHz = null, midi = null, cents = null;
      let spikeRejected = false;
      if (engine && engine.detectPitchYIN) {
        const rawHz = engine.detectPitchYIN(ring, micSampleRate);
        if (rawHz) {
          const rawMidi = 69 + 12 * Math.log2(rawHz / 440);
          // Despiker selectivo causal (sin mediana global): rechaza saltos imposibles >= 150 cents de 1–2 frames (20–40 ms)
          if (live.lastStableMidi !== null && Math.abs(rawMidi - live.lastStableMidi) >= 1.5) {
            if (live.pendingSpikeMidi !== null && Math.abs(rawMidi - live.pendingSpikeMidi) < 1.2) {
              live.pendingSpikeCount += 1;
            } else {
              live.pendingSpikeMidi = rawMidi;
              live.pendingSpikeCount = 1;
            }
            if (live.pendingSpikeCount >= 3) {
              pitchHz = rawHz;
              midi = rawMidi;
              cents = Math.round((midi - currentTargetMidi) * 100);
              live.lastStableMidi = rawMidi;
              live.pendingSpikeMidi = null;
              live.pendingSpikeCount = 0;
            } else {
              spikeRejected = true;
            }
          } else {
            pitchHz = rawHz;
            midi = rawMidi;
            cents = Math.round((midi - currentTargetMidi) * 100);
            live.lastStableMidi = rawMidi;
            live.pendingSpikeMidi = null;
            live.pendingSpikeCount = 0;
          }
        }
      }
      live.lastCents = cents;

      live.holdSec += 0.02;
      live.holdFrames.push({
        t: Number(live.holdSec.toFixed(2)),
        db: smoothDb,
        pitchHz,
        midi,
        cents,
        sound: pitchHz ? "voz" : "otro",
        active: true,
      });

      let targetDb;
      if (isFree) {
        const refWin = live.holdFrames.filter((f) => f.t >= 0.3 && f.t <= 1.5).map((f) => f.db);
        live.freeRefDb = refWin.length >= 5 ? calcMedian(refWin) : calcMedian(live.holdFrames.map((f) => f.db));
        live.lastFreeRefDb = live.freeRefDb;
        targetDb = live.freeRefDb;
      } else {
        targetDb = getTargetDb(currentDyn.id);
      }

      pushScrollPoint(live.scrollBuffer, { active: true, db: smoothDb, cents, refDb: targetDb });

      const dbDiff = Math.abs(smoothDb - targetDb);
      const outVol = dbDiff > diff.dbTol;
      const outPitch = !spikeRejected && (cents === null || Math.abs(cents) > diff.centsTol);

      if (live.holdSec > 0.35) {
        if (outVol || outPitch) {
          live.outOfTargetSec += 0.02;
          const severeVol = dbDiff > diff.dbTol * 1.65;
          const severePitch = cents === null || Math.abs(cents) > diff.centsTol * 1.8;
          const state = severeVol || severePitch ? "bad" : "warn";
          let label;
          if (outPitch && outVol) label = "Ajusta altura e intensidad";
          else if (outPitch) label = cents === null ? "Sin altura clara" : cents > 0 ? "Altura alta (baja un poco)" : "Altura baja (sube un poco)";
          else label = smoothDb > targetDb ? (isFree ? "Intensidad subió" : "Muy fuerte (baja)") : (isFree ? "Intensidad bajó" : "Muy suave (sube)");
          live.indicatorState = state;
          live.indicatorText = label;

          if (live.outOfTargetSec > OUT_OF_TARGET_RESET_SEC) {
            if (live.goalReached) {
              completeHoldGoal();
            } else {
              resetHold("", state, label);
            }
            return;
          }
        } else {
          live.outOfTargetSec = 0;
          live.cleanFramesCount = live.holdFrames.length;
          live.indicatorState = "ok";
          if (live.goalReached) {
            const extraSec = Math.max(0, live.holdSec - settings.duration);
            live.indicatorText = `¡Meta lograda! Sigue (+${fmtNum(extraSec, 1)} / ${EXTRA_BONUS_SEC} s)`;
          } else {
            live.indicatorText = `Bien · ${midiToSolfeoWithOct(currentTargetMidi)} (${currentDyn.symbol})`;
          }
        }
      } else {
        live.cleanFramesCount = live.holdFrames.length;
        live.indicatorState = "warn";
        live.indicatorText = `Estabilizando ${midiToSolfeoWithOct(currentTargetMidi)}…`;
      }

      if (!live.goalReached && live.holdSec >= settings.duration) {
        live.goalReached = true;
        live.goalFrameCount = live.holdFrames.length;
        live.cleanFramesCount = live.holdFrames.length;
        playGoalChime();
        live.indicatorState = "ok";
        live.indicatorText = `¡Meta lograda! Sigue (+0,0 / ${EXTRA_BONUS_SEC} s)`;
      }

      if (live.goalReached && live.holdSec >= settings.duration + EXTRA_BONUS_SEC) {
        completeHoldGoal();
      }
    }

    function completeHoldGoal() {
      const cleanCount = Math.max(live.goalFrameCount, live.cleanFramesCount);
      const captured = cleanCount > 0 ? live.holdFrames.slice(0, cleanCount) : live.holdFrames.slice();
      const completedNoteLabel = midiToSolfeoWithOct(currentTargetMidi);
      const completedDynSymbol = currentDyn.symbol;
      const targetDur = settings.duration;
      const diff = getDiff();
      const result = evaluateHold(currentDyn, captured, currentTargetMidi, targetDur, diff.dbTol, diff.centsTol);

      // Detener el registro inmediatamente y mostrar el aviso de logro con botón Continuar
      clearTimers();
      stopScheduledAudio();
      live.listening = false;
      live.phase = "idle";
      live.goalReached = false;
      live.goalFrameCount = 0;
      live.cleanFramesCount = 0;
      live.holdSec = 0;
      live.holdFrames = [];
      live.freeRefDb = null;
      live.lastCents = null;
      live.lastStableMidi = null;
      live.pendingSpikeMidi = null;
      live.pendingSpikeCount = 0;
      releaseSharedMic(onAudioBlock);

      syncDay();
      let advMsg = "";
      const compKey = `${currentDyn.id}_${targetDur}`;
      if (result.passed) {
        progress.completed[compKey] = (progress.completed[compKey] || 0) + 1;

        if (isProgressive) {
          progress.streak += 1;
          if (progress.streak >= 2) {
            progress.streak = 0;
            if (progress.progIndex < B2_DYNAMICS.length - 1) {
              progress.progIndex += 1;
              currentDyn = B2_DYNAMICS[progress.progIndex];
              advMsg = ` · ¡Pasas a ${currentDyn.symbol}!`;
            } else {
              const nextDur = getNextDur(settings.duration);
              if (nextDur) {
                const prevDur = settings.duration;
                settings.duration = nextDur;
                progress.progIndex = 0;
                currentDyn = B2_DYNAMICS[0];
                advMsg = ` · ¡Todo superado en ${prevDur} segundos! Meta subida a ${nextDur} segundos`;
              }
            }
          }
        } else {
          const nextDur = getNextDur(settings.duration);
          const allDone = nextDur && B2_DYNAMICS.every((d) => (progress.completed[`${d.id}_${settings.duration}`] || 0) > 0);
          if (allDone) {
            const prevDur = settings.duration;
            settings.duration = nextDur;
            advMsg = ` · ¡Todos los niveles logrados en ${prevDur} segundos! Meta subida a ${nextDur} segundos`;
          }
        }
      } else if (isProgressive) {
        progress.streak = 0;
      }

      dayLogs.push({
        dayKey: getBusinessDayKey(),
        dynId: result.dyn.id,
        label: `${result.dyn.symbol} ${targetDur}s`,
        targetMidi: result.targetMidi,
        note: midiToSolfeoWithOct(result.targetMidi),
        targetDur,
        achievedDur: Number(result.achievedDur.toFixed(2)),
        stabilityDb: Number(result.stabilityDb.toFixed(2)),
        driftDbPerSec: Number(result.driftDbPerSec.toFixed(2)),
        grade: result.finalGrade,
        correct: result.passed,
      });
      saveAll();

      currentTargetMidi = pickNextNote();
      renderFeedback(result, captured);
      renderLogsTable();
      updatePromptUI();
      updateHeaderTitle();
      updateSummary();
      checkHealthNotice();

      live.indicatorState = "ok";
      live.indicatorText = `¡Lo lograste! ${fmtNum(result.achievedDur, 1)} s`;
      if (dom) {
        dom.curveCanvas.classList.remove("is-recording");
        dom.mainBtn.textContent = "Continuar";
        dom.timerReadout.textContent = `${fmtNum(result.achievedDur, 1)} / ${fmtNum(targetDur, 1)} s`;
        dom.progressFill.style.width = "100%";
        dom.phaseStatus.textContent = "";
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "ok", live.indicatorText);

        const nextNoteLabel = midiToSolfeoWithOct(currentTargetMidi);
        const nextVolDesc = currentDyn.freeVol
          ? "con volumen constante"
          : `en intensidad <strong>${currentDyn.symbol}</strong>`;
        const durGrade = result.subGrades.duration;
        const tickTxt = durGrade === "admirable" ? "3 ticks" : durGrade === "bueno" ? "2 ticks" : "1 tick";

        if (dom.goalBanner) {
          dom.goalTicks.innerHTML = `${renderGradeIconHTML(durGrade)} <span>${tickTxt}</span>`;
          dom.goalMeta.textContent = `Sostuviste ${completedNoteLabel} (${completedDynSymbol}) durante ${fmtNum(result.achievedDur, 1)} segundos (meta: ${targetDur} segundos).`;
          dom.goalNext.innerHTML =
            `Ahora haz <strong>${nextNoteLabel}</strong> con la vocal «a» ${nextVolDesc} durante <strong>${settings.duration} segundos</strong>.` +
            (advMsg ? ` <strong>${advMsg.replace(/^ · /, "")}</strong>` : "");
          dom.goalBanner.hidden = false;
        }
      }
    }

    function renderFeedback(result, frames) {
      if (!dom) return;
      dom.feedbackCard.hidden = false;
      dom.fbRow1.innerHTML = `
        <span class="air-fb-title">${midiToSolfeoWithOct(result.targetMidi)} · ${result.dyn.symbol} · Meta ${result.targetDur} segundos</span>
        <span class="air-fb-grade-pill">${renderGradeIconHTML(result.finalGrade)}</span>
      `;
      dom.fbSubgrades.innerHTML = `
        <span class="air-fb-subgrade-item">Altura ${renderGradeIconHTML(result.subGrades.pitch)}</span>
        <span class="air-fb-subgrade-item">Intensidad ${renderGradeIconHTML(result.subGrades.volume)}</span>
        <span class="air-fb-subgrade-item">Duración ${renderGradeIconHTML(result.subGrades.duration)}</span>
      `;
      const z = result.zones;
      const bm = getDiff().dbTol;
      dom.fbRow2.textContent = `Intensidad: ≤${fmtNum(bm * (2 / 3), 1).replace(",0", "")} dB ${z.z1}% · ≤${fmtNum(bm, 1).replace(",0", "")} dB ${z.z2}% · ≤${fmtNum(bm + 1, 1).replace(",0", "")} dB ${z.z3}% · ≤${fmtNum(bm + 3, 1).replace(",0", "")} dB ${z.z4}% · >${fmtNum(bm + 3, 1).replace(",0", "")} dB ${z.over}%`;
      const sign = result.driftDbPerSec > 0 ? "+" : "";
      dom.fbRow3.textContent = `Duración ${fmtNum(result.achievedDur, 1)} / ${result.targetDur} s · Estabilidad ±${fmtNum(result.stabilityDb, 1)} dB · Deriva ${sign}${fmtNum(result.driftDbPerSec, 1)} dB/s · En banda ${result.inBandPct}%`;
      renderDebugTable(dom.debugTable, frames);
    }

    function clearTimers() {
      if (introStartTimer) { window.clearTimeout(introStartTimer); introStartTimer = null; }
      phaseTimers.forEach((id) => window.clearTimeout(id));
      phaseTimers = [];
      if (animRafId) { cancelAnimationFrame(animRafId); animRafId = null; }
    }

    function stopListening() {
      clearTimers();
      stopScheduledAudio();
      live.listening = false;
      live.phase = "idle";
      live.lastCents = null;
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
      live.phase = "ref";
      live.noiseSamplesDb = [];
      live.sampleAccum = [];
      live.rawDbWindow = [];
      live.scrollBuffer = [];
      if (dom.goalBanner) dom.goalBanner.hidden = true;
      resetHold("", "warn", `Escucha la referencia (${midiToSolfeoWithOct(currentTargetMidi)})…`);
      dom.mainBtn.textContent = "Detener";
      dom.curveCanvas.classList.add("is-recording");

      const ctx = ensureAudioCtx();
      scheduleRefNote(ctx, currentTargetMidi, ctx.currentTime + 0.03, 1.5, settings.timbre, settings.volume);

      phaseTimers.push(
        window.setTimeout(() => {
          if (!live.listening) return;
          live.phase = "noise";
          live.noiseSamplesDb = [];
          live.indicatorState = "warn";
          live.indicatorText = "Midiendo ruido de fondo (1 s)…";
        }, 1580)
      );

      phaseTimers.push(
        window.setTimeout(() => {
          if (!live.listening) return;
          live.noiseFloorDb = live.noiseSamplesDb.length
            ? Math.max(-85, Math.min(-22, calcMedian(live.noiseSamplesDb)))
            : -55;
          live.silenceThresholdDb = live.noiseFloorDb + 6;
          live.phase = "listening";
          live.indicatorState = "idle";
          live.indicatorText = `Canta ${midiToSolfeoWithOct(currentTargetMidi)} · ${currentDyn.symbol}`;
        }, 1580 + Math.round(NOISE_CALIBRATION_SEC * 1000))
      );

      function loop() {
        if (!live.listening) return;
        const diff = getDiff();
        const isFree = Boolean(currentDyn.freeVol);
        const refDb = isFree
          ? (live.freeRefDb !== null ? live.freeRefDb : live.lastFreeRefDb)
          : getTargetDb(currentDyn.id);

        drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
          compact: true,
          refDb,
          tolDb: diff.dbTol,
          isFreeMode: isFree,
          label: isFree
            ? `Intensidad libre · constante (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`
            : `Intensidad · ${currentDyn.symbol} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`,
        });
        drawScrollingPitchCanvas(dom.pitchCanvas, live.scrollBuffer, {
          noteLabel: midiToSolfeoWithOct(currentTargetMidi),
          tolCents: diff.centsTol,
        });

        const dur = settings.duration;
        const held = live.goalReached ? live.holdSec : Math.min(dur, live.holdSec);
        dom.timerReadout.textContent = live.goalReached
          ? `${fmtNum(held, 1)} s (meta ${dur} s)`
          : `${fmtNum(held, 1)} / ${fmtNum(dur, 1)} s`;
        dom.progressFill.style.width = `${Math.min(100, (held / dur) * 100).toFixed(1)}%`;
        setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, live.indicatorState, live.indicatorText);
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
            const diff = getDiff();
            const isFree = Boolean(currentDyn.freeVol);
            drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
              compact: true,
              refDb: isFree ? null : getTargetDb(currentDyn.id),
              tolDb: diff.dbTol,
              isFreeMode: isFree,
            });
          }
        }
      }, durMs);
    }

    function updateSummary() {
      const el = document.getElementById("mod-airvol-summary");
      if (!el) return;
      const cur = B2_DYNAMICS[Math.min(progress.progIndex, B2_DYNAMICS.length - 1)];
      const done = Object.keys(progress.completed).length;
      el.textContent = `${settings.duration} segundos · ${cur.symbol}`;
    }

    function updateHeaderTitle() {
      if (!dom || activeScreen !== "play") return;
      dom.headerTitle.textContent = isProgressive
        ? `Intensidad PR. ${currentDyn.symbol}`
        : `Intensidad ${currentDyn.symbol}`;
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
      if (dom.targetSymbol) dom.targetSymbol.textContent = currentDyn.symbol;
      const noteName = midiToSolfeoWithOct(currentTargetMidi);
      const volText = currentDyn.freeVol
        ? "un volumen estable"
        : `la intensidad <strong>${currentDyn.symbol}</strong>`;
      dom.targetSub.innerHTML =
        `Canta <strong>${noteName}</strong> con la vocal «a» en forma constante. ` +
        `Procura mantener ${volText} y la altura afinada (dentro de la franja verde). ` +
        `La meta es lograr mantener <strong>${settings.duration} segundos</strong>.`;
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
      updateCalBanner();
      checkHealthNotice();
      if (dom.durIndicator) dom.durIndicator.textContent = `${settings.duration} segundos`;
      updateDifficultyUI();

      const nextD = B2_DYNAMICS[Math.min(progress.progIndex, B2_DYNAMICS.length - 1)];
      dom.b2List.innerHTML = "";

      const progRow = document.createElement("div");
      progRow.className = "iv-level-card-row iv-block-0";
      progRow.innerHTML = `
        <button type="button" class="iv-level-card-main" data-av-prog="1">
          <span class="iv-level-card-kicker">Progresivo · Meta ${settings.duration} segundos · Racha ${progress.streak}/2</span>
          <strong>Siguiente: ${nextD.title}</strong>
        </button>
        <button type="button" class="iv-level-card-info" data-av-info="${nextD.id}" aria-label="Información Progresivo">i</button>
      `;
      dom.b2List.appendChild(progRow);

      const sep = document.createElement("hr");
      sep.className = "iv-levels-sep";
      dom.b2List.appendChild(sep);

      const heading = document.createElement("h3");
      heading.className = "iv-levels-section-title";
      heading.textContent = "Niveles";
      dom.b2List.appendChild(heading);

      B2_DYNAMICS.forEach((d, idx) => {
        const count = progress.completed[`${d.id}_${settings.duration}`] || 0;
        const row = document.createElement("div");
        row.className = `iv-level-card-row iv-block-${(idx % 4) + 1}`;
        row.innerHTML = `
          <button type="button" class="iv-level-card-main" data-av-dyn="${d.id}">
            <span class="iv-level-card-kicker">Nivel ${idx + 1} · Vocal «a» · Meta ${settings.duration} segundos${count ? ` · ✓ ${count}` : ""}</span>
            <strong>${d.title}</strong>
          </button>
          <button type="button" class="iv-level-card-info" data-av-info="${d.id}" aria-label="Información ${d.title}">i</button>
        `;
        dom.b2List.appendChild(row);
      });

      dom.b2List.querySelectorAll("[data-av-prog]").forEach((btn) => {
        btn.addEventListener("click", () => openPlayScreen(B2_DYNAMICS[progress.progIndex], true));
      });
      dom.b2List.querySelectorAll("[data-av-dyn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const d = B2_DYNAMICS.find((x) => x.id === btn.dataset.avDyn);
          if (d) openPlayScreen(d, false);
        });
      });
      dom.b2List.querySelectorAll("[data-av-info]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const d = B2_DYNAMICS.find((x) => x.id === btn.dataset.avInfo);
          if (d) openDynInfoModal(d);
        });
      });
    }

    function openModuleInfoModal() {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = "Práctica de Altura e Intensidad";
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>Intensidades sostenidas (Libre, pp, p, mp, mf, f)</h3>
          <p>Mantén una nota natural del centro de tu rango vocal (20 %–80 %) con la vocal «a». El primer nivel (<strong>Libre</strong>) evalúa constancia sin calibración; los siguientes piden cada intensidad calibrada.</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Gráficas continuas y tolerancia</p>
          <p>Tanto la intensidad como la altura se dibujan a la derecha y avanzan hacia la izquierda incluso en silencio. Dificultad actual: <strong>${diff.name} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB · ±${diff.centsTol} cents)</strong>.</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Meta de duración (editable en Configuración)</p>
          <p>Meta actual: <strong>${settings.duration} segundos</strong> (opciones: 3, 5, 10, 15 o 20 s). Al completar todos los niveles en una meta, asciende automáticamente a la siguiente.</p>
        </div>
      `;
      dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-4";
    }

    function openDynInfoModal(dynObj) {
      if (!dom) return;
      const diff = getDiff();
      dom.infoTitle.textContent = dynObj.title;
      dom.infoBody.innerHTML = `
        <div class="iv-info-block">
          <h3>${dynObj.title} (${settings.duration} segundos)</h3>
          <p>${dynObj.desc}</p>
        </div>
        <div class="iv-info-block">
          <p class="iv-info-sub">Tolerancia (${diff.name})</p>
          <p>Se evalúan en simultáneo altura (±${diff.centsTol} cents), intensidad (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB) y duración sostenida.</p>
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

    function openPlayScreen(dynObj, prog) {
      activeScreen = "play";
      if (window.TrinoNav) window.TrinoNav.setModulePlayMode("airvol");
      stopListening();
      currentDyn = dynObj;
      isProgressive = Boolean(prog);
      currentTargetMidi = pickNextNote();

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
      dom.debugWrap.hidden = true;
      dom.progressFill.style.width = "0%";
      dom.phaseStatus.textContent = "";
      setLiveIndicatorUI(dom.liveIndicator, dom.liveText, dom.progressFill, "idle", "Pulsa Iniciar");

      updateHeaderTitle();
      updatePromptUI();

      const drawIdleCharts = () => {
        const diff = getDiff();
        const isFree = Boolean(currentDyn.freeVol);
        drawScrollingVolumeCanvas(dom.curveCanvas, [], {
          compact: true,
          refDb: isFree ? null : getTargetDb(currentDyn.id),
          tolDb: diff.dbTol,
          isFreeMode: isFree,
          label: isFree
            ? `Intensidad libre · constante (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`
            : `Intensidad · ${currentDyn.symbol} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`,
        });
        drawScrollingPitchCanvas(dom.pitchCanvas, [], {
          noteLabel: midiToSolfeoWithOct(currentTargetMidi),
          tolCents: diff.centsTol,
        });
      };

      if (settings.showInstructions) {
        dom.introText.textContent = `${isProgressive ? "Modo progresivo (avanzas con 2 metas aprobadas seguidas). " : ""}${dynObj.title}: ${dynObj.desc} Escucharás la nota de referencia y luego ambas gráficas (intensidad y altura) avanzarán en continuo de derecha a izquierda. Mantén el indicador en verde durante ${settings.duration} segundos.`;
        setIntroGateVisible(true);
      } else {
        setIntroGateVisible(false);
        drawIdleCharts();
        requestAnimationFrame(drawIdleCharts);
      }
      renderLogsTable();
    }

    function syncSettingsUI() {
      if (!dom) return;
      dom.setDuration.value = String(settings.duration);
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
            <td>${r.label}</td>
            <td>${r.note || "-"}</td>
            <td>${fmtNum(r.achievedDur, 1)}s</td>
            <td>±${fmtNum(r.stabilityDb, 1)}</td>
            <td class="${cls}">${renderLogGradeIconHTML(r.grade)}</td>
          </tr>`;
        },
      });
    }

    function renderStats() {
      const selectEl = document.getElementById("stats-report-select");
      const containerEl = document.getElementById("stats-table-container");
      const footerEl = document.getElementById("stats-footer");
      if (!selectEl || !containerEl || !footerEl || selectEl.value !== "air_b2") return;

      const rowsHtml = B2_DYNAMICS.map((d) => {
        const recs = dayLogs.filter((r) => r.dynId === d.id || r.exerciseId === d.id);
        const passed = recs.filter((r) => r.correct).length;
        const failed = recs.length - passed;
        const bestDur = recs.length ? Math.max(...recs.map((r) => r.achievedDur || 0)) : null;
        const avgStab = recs.length ? recs.reduce((a, r) => a + (r.stabilityDb || 0), 0) / recs.length : null;
        return `<tr>
          <td><strong>${d.title}</strong></td>
          <td>${passed > 0 ? `<span class="stats-val-good">${passed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${failed > 0 ? `<span class="stats-val-bad">${failed}</span>` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${bestDur !== null ? `${fmtNum(bestDur, 1)} s` : '<span class="stats-val-zero">-</span>'}</td>
          <td>${avgStab !== null ? `±${fmtNum(avgStab, 1)} dB` : '<span class="stats-val-zero">-</span>'}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead><tr><th>Intensidad</th><th>Aprob.</th><th>Fall.</th><th>Mejor dur.</th><th>Estab.</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
      const ok = dayLogs.filter((r) => r.correct).length;
      if (dayLogs.length) {
        footerEl.innerHTML = `Intensidad y Altura: ${dayLogs.length} intento${dayLogs.length === 1 ? "" : "s"} (${ok} aprobados).${getLogPeriodLine(dayLogs)}`;
      } else {
        footerEl.textContent = "Sin intentos registrados en Intensidad y Altura aún.";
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
        durIndicator: document.getElementById("av-dur-indicator"),
        diffBars: document.getElementById("av-diff-bars"),
        diffLabel: document.getElementById("av-diff-label"),
        playDiffBars: document.getElementById("av-play-diff-bars"),
        calBanner: document.getElementById("av-cal-banner"),
        calStatus: document.getElementById("av-cal-status"),
        openCalBtn: document.getElementById("av-open-cal-btn"),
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
        timerReadout: document.getElementById("av-timer-readout"),
        phaseStatus: document.getElementById("av-phase-status"),
        curveCanvas: document.getElementById("av-curve-canvas"),
        pitchCanvas: document.getElementById("av-pitch-canvas"),
        progressFill: document.getElementById("av-progress-fill"),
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
        debugToggle: document.getElementById("av-debug-toggle"),
        debugWrap: document.getElementById("av-debug-wrap"),
        debugTable: document.getElementById("av-debug-table"),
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
        setDuration: document.getElementById("av-set-duration"),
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

      dom.introStart.addEventListener("click", () => {
        if (dom.introHide.checked) {
          settings.showInstructions = false;
          saveAll();
          dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudioCtx();
        const diff = getDiff();
        const isFree = Boolean(currentDyn.freeVol);
        drawScrollingVolumeCanvas(dom.curveCanvas, [], {
          compact: true,
          refDb: isFree ? null : getTargetDb(currentDyn.id),
          tolDb: diff.dbTol,
          isFreeMode: isFree,
        });
        drawScrollingPitchCanvas(dom.pitchCanvas, [], {
          noteLabel: midiToSolfeoWithOct(currentTargetMidi),
          tolCents: diff.centsTol,
        });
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
        if (ctx) scheduleRefNote(ctx, currentTargetMidi, ctx.currentTime + 0.02, 1.5, settings.timbre, settings.volume);
      });

      dom.debugToggle.addEventListener("click", () => {
        dom.debugWrap.hidden = !dom.debugWrap.hidden;
        dom.debugToggle.textContent = dom.debugWrap.hidden ? "Ver frames (depuración)" : "Ocultar frames (depuración)";
      });

      dom.infoBtn.addEventListener("click", () => {
        if (activeScreen === "levels") openModuleInfoModal();
        else openDynInfoModal(currentDyn);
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
          const isFree = Boolean(currentDyn.freeVol);
          const refDb = isFree
            ? (live.freeRefDb !== null ? live.freeRefDb : live.lastFreeRefDb)
            : getTargetDb(currentDyn.id);
          drawScrollingVolumeCanvas(dom.curveCanvas, live.scrollBuffer, {
            compact: true,
            refDb,
            tolDb: diff.dbTol,
            isFreeMode: isFree,
            label: isFree
              ? `Intensidad libre · constante (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`
              : `Intensidad · ${currentDyn.symbol} (±${fmtNum(diff.dbTol, 1).replace(",0", "")} dB)`,
          });
          drawScrollingPitchCanvas(dom.pitchCanvas, live.scrollBuffer, {
            noteLabel: midiToSolfeoWithOct(currentTargetMidi),
            tolCents: diff.centsTol,
          });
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
      _test: { evaluateHold, computeTargetsFromCalibration, gradePitchByTolerance, DIFFICULTY_LEVELS, B2_DYNAMICS, settings, progress },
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
