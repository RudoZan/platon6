/* ==========================================================================
   TRINO AV — DIFICULTAD OBSERVADA UNIFICADA (ESCALA 0..100)
   Cálculo compartido para módulos de reconocimiento auditivo, compatibilidad
   con registros históricos (1..5), agregación por últimos N días activos
   ponderada por cantidad de ejercicios y cálculo de pesos de sorteo.
   ========================================================================== */
(() => {
  "use strict";

  const SCALE = 100;
  const DEFAULT_ACTIVE_DAYS = 10;
  const DEFAULT_MIN_EXERCISES = 10;

  const REINFORCE_STORAGE_KEY = "trinoav_reinforce_level_v1";
  const DEFAULT_REINFORCE_MODE = "moderate";
  const AUDIO_RANGE_STORAGE_KEY = "trinoav_audio_range_mode_v1";
  const DEFAULT_AUDIO_RANGE_MODE = "wide";
  const AUDIO_RANGE_MODES = {
    wide: {
      key: "wide",
      label: "Amplio",
    },
    mobile: {
      key: "mobile",
      label: "Parlante de celular",
    },
    vocal: {
      key: "vocal",
      label: "Mi rango vocal",
    },
  };

  function getAudioRangeMode() {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(AUDIO_RANGE_STORAGE_KEY) : null;
      if (raw && AUDIO_RANGE_MODES[raw]) return raw;
    } catch (_) {}
    return DEFAULT_AUDIO_RANGE_MODE;
  }

  function setAudioRangeMode(modeKey) {
    const valid = AUDIO_RANGE_MODES[modeKey] ? modeKey : DEFAULT_AUDIO_RANGE_MODE;
    try {
      if (window.localStorage) window.localStorage.setItem(AUDIO_RANGE_STORAGE_KEY, valid);
    } catch (_) {}
    try {
      if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("trino:audio-range-mode-changed", { detail: valid }));
      }
    } catch (_) {}
    return AUDIO_RANGE_MODES[valid];
  }

  function readSavedVocalRange() {
    try {
      if (window.TrinoVocal && typeof window.TrinoVocal.getVocalRange === "function") {
        const vr = window.TrinoVocal.getVocalRange();
        if (vr && Number.isFinite(vr.lowMidi) && Number.isFinite(vr.highMidi)) {
          return { lowMidi: vr.lowMidi, highMidi: vr.highMidi };
        }
      }
      const raw = window.localStorage ? window.localStorage.getItem("trinoav_vocal_range_v1") : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Number.isFinite(parsed.lowMidi) && Number.isFinite(parsed.highMidi)) {
          return { lowMidi: parsed.lowMidi, highMidi: parsed.highMidi };
        }
      }
    } catch (_) {}
    return { lowMidi: 48, highMidi: 72 };
  }

  let forcedWideRange = false;

  function setForcedWideRange(active) {
    forcedWideRange = Boolean(active);
  }

  function isForcedWideRange() {
    return forcedWideRange;
  }

  function getAudioRangeBounds(defaultMin = 36, defaultMax = 72, requiredSpan = 0, modeKey) {
    const span = Math.max(0, Number(requiredSpan) || 0);
    if (forcedWideRange && !modeKey) {
      return { mode: "wide", minMidi: defaultMin, maxMidi: Math.max(defaultMin + span, defaultMax) };
    }
    const mode = modeKey && AUDIO_RANGE_MODES[modeKey] ? modeKey : getAudioRangeMode();
    if (mode === "mobile") {
      const minMidi = 45; // La2
      const maxMidi = Math.max(minMidi + span, 69); // La4
      return { mode, minMidi, maxMidi };
    }
    if (mode === "vocal") {
      const vr = readSavedVocalRange();
      const minMidi = vr.lowMidi;
      const maxMidi = Math.max(minMidi + span, vr.highMidi);
      return { mode, minMidi, maxMidi };
    }
    return { mode: "wide", minMidi: defaultMin, maxMidi: Math.max(defaultMin + span, defaultMax) };
  }

  function filterTonicsByAudioRange(tonics, defaultMin = 36, defaultMax = 72, requiredSpan = 0, modeKey) {
    if (!Array.isArray(tonics) || !tonics.length) return [];
    const bounds = getAudioRangeBounds(defaultMin, defaultMax, requiredSpan, modeKey);
    if (bounds.mode === "wide") return tonics.slice();
    const maxTonic = bounds.maxMidi - Math.max(0, Number(requiredSpan) || 0);
    const strict = tonics.filter((t) => t >= bounds.minMidi && t <= maxTonic);
    if (strict.length) return strict;
    const aboveMin = tonics.filter((t) => t >= bounds.minMidi);
    if (aboveMin.length) return [aboveMin[0]];
    return [tonics[tonics.length - 1]];
  }
  const REINFORCE_MODES = {
    none: {
      key: "none",
      label: "No reforzar",
      description: "Todos los ejercicios salen con la misma probabilidad y sin repetir fallos.",
      cleanStartCount: Infinity,
      maxWeight: 1,
      retryRepeats: 0,
      extendCycle: false,
    },
    light: {
      key: "light",
      label: "Reforzar levemente",
      description:
        "Parte limpio en cada nivel los primeros 5 ejercicios del día y luego pondera entre 1 y 2, sin repetir fallos.",
      cleanStartCount: 5,
      maxWeight: 2,
      retryRepeats: 0,
      extendCycle: false,
    },
    moderate: {
      key: "moderate",
      label: "Reforzar moderadamente",
      description:
        "Parte limpio en cada nivel los primeros 5 ejercicios del día, repite cada fallo 1 vez y pondera entre 1 y 3.",
      cleanStartCount: 5,
      maxWeight: 3,
      retryRepeats: 1,
      extendCycle: false,
    },
    strong: {
      key: "strong",
      label: "Reforzar bastante",
      description: "Aplica ponderación desde el primer ejercicio entre 1 y 4 y repite cada fallo 1 vez.",
      cleanStartCount: 0,
      maxWeight: 4,
      retryRepeats: 1,
      extendCycle: false,
    },
    extreme: {
      key: "extreme",
      label: "Reforzar en extremo",
      description:
        "Aplica ponderación inmediata entre 1 y 5, repite cada fallo 2 veces y extiende el ciclo hasta limpiar los fallos.",
      cleanStartCount: 0,
      maxWeight: 5,
      retryRepeats: 2,
      extendCycle: true,
    },
  };

  function getReinforceMode() {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(REINFORCE_STORAGE_KEY) : null;
      if (raw && REINFORCE_MODES[raw]) return raw;
    } catch (_) {}
    return DEFAULT_REINFORCE_MODE;
  }

  function getReinforceConfig(modeKey) {
    const key = modeKey && REINFORCE_MODES[modeKey] ? modeKey : getReinforceMode();
    return REINFORCE_MODES[key] || REINFORCE_MODES[DEFAULT_REINFORCE_MODE];
  }

  function setReinforceMode(modeKey) {
    const valid = REINFORCE_MODES[modeKey] ? modeKey : DEFAULT_REINFORCE_MODE;
    try {
      if (window.localStorage) window.localStorage.setItem(REINFORCE_STORAGE_KEY, valid);
    } catch (_) {}
    try {
      if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("trino:reinforce-mode-changed", { detail: valid }));
      }
    } catch (_) {}
    return REINFORCE_MODES[valid];
  }

  function shouldApplyWeight(todayLevelCount, modeKey) {
    const cfg = getReinforceConfig(modeKey);
    if (cfg.maxWeight <= 1) return false;
    const count = Math.max(0, Number(todayLevelCount) || 0);
    return count >= cfg.cleanStartCount;
  }

  function getNeutralWeight(modeKey) {
    const cfg = getReinforceConfig(modeKey);
    if (cfg.maxWeight <= 1) return 1;
    return 1 + 0.5 * (cfg.maxWeight - 1);
  }

  function getFailBasePoints(optionCount) {
    const k = Math.max(2, Math.round(Number(optionCount) || 2));
    if (k <= 2) return 85;
    if (k === 3) return 77;
    if (k === 4) return 73;
    if (k === 5) return 70;
    if (k === 6) return 68;
    return 65;
  }

  function computeRecognitionDifficulty(params) {
    const {
      correct = false,
      optionCount = 2,
      fullRepeats = 0,
      singleNoteRepeats = 0,
      elapsedSec = 0,
      isTimeout = false,
      extraWrongClicks = 0,
      priorSessionFails = 0,
    } = params || {};

    const resultPts = correct ? 0 : getFailBasePoints(optionCount);
    const repPts = Math.min(
      60,
      Math.max(0, Number(fullRepeats) || 0) * 12 +
        Math.max(0, Number(singleNoteRepeats) || 0) * 6
    );

    const sec = Math.max(0, Number(elapsedSec) || 0);
    let timePts = 0;
    if (isTimeout || sec >= 7.5) timePts = 25;
    else if (sec >= 4.5) timePts = 16;
    else if (sec >= 2.5) timePts = 8;

    const retryPts = Math.min(
      30,
      (Math.max(0, Number(extraWrongClicks) || 0) +
        Math.max(0, Number(priorSessionFails) || 0)) *
        10
    );

    return Math.min(100, Math.max(0, Math.round(resultPts + repPts + timePts + retryPts)));
  }

  function computeTuningDifficulty(params) {
    const {
      correct = false,
      mode = "identify",
      evaluableCount = 4,
      detunedCount = 1,
      missedDetuned = 0,
      falsePositives = 0,
      wrongDirection = 0,
      fullRepeats = 0,
      elapsedSec = 0,
      isTimeout = false,
      priorSessionFails = 0,
    } = params || {};

    const evalCount = Math.max(2, Math.round(Number(evaluableCount) || 2));
    const detCount = Math.max(0, Math.round(Number(detunedCount) || 0));
    const effectiveK = mode === "classify" ? evalCount + detCount : evalCount;

    let resultPts = 0;
    if (!correct) {
      const baseFail = getFailBasePoints(effectiveK);
      if (mode === "classify" && !isTimeout) {
        const m = Math.max(0, Number(missedDetuned) || 0);
        const fp = Math.max(0, Number(falsePositives) || 0);
        const wd = Math.max(0, Number(wrongDirection) || 0);
        const totalWrong = m + fp + wd;
        if (totalWrong > 0) {
          const severityMult = m > 0 ? 1.0 : fp > 0 ? 0.75 : 0.5;
          const extraWrongPts = Math.min(25, Math.max(0, totalWrong - 1) * 8);
          resultPts = Math.round(baseFail * severityMult) + extraWrongPts;
        } else {
          resultPts = baseFail;
        }
      } else {
        resultPts = baseFail;
      }
    }

    const repPts = Math.min(60, Math.max(0, Number(fullRepeats) || 0) * 12);

    const sec = Math.max(0, Number(elapsedSec) || 0);
    let timePts = 0;
    if (isTimeout || sec >= 7.5) timePts = 25;
    else if (sec >= 4.5) timePts = 16;
    else if (sec >= 2.5) timePts = 8;

    const retryPts = Math.min(30, Math.max(0, Number(priorSessionFails) || 0) * 10);

    return Math.min(100, Math.max(0, Math.round(resultPts + repPts + timePts + retryPts)));
  }

  function normalizeDifficulty(rawDiff, diffScale) {
    if (rawDiff === null || rawDiff === undefined || rawDiff === "") return null;
    const n = Number(rawDiff);
    if (!Number.isFinite(n)) return null;
    if (diffScale === 100) {
      return n >= 0 && n <= 100 ? n : null;
    }
    if (n >= 1 && n <= 5) {
      return (n - 1) * 25;
    }
    if (n >= 0 && n <= 100) {
      return n;
    }
    return null;
  }

  function getLabel(avg) {
    if (avg === null || avg === undefined || !Number.isFinite(avg)) return null;
    if (avg < 20) return "Muy fácil";
    if (avg < 40) return "Fácil";
    if (avg < 60) return "Regular";
    if (avg < 80) return "Difícil";
    return "Muy difícil";
  }

  function extractDayKey(r) {
    if (!r || typeof r !== "object") return null;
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

  function addToDayBuckets(dayBucketsMap, dayKey, diffVal) {
    if (!dayKey || diffVal === null || diffVal === undefined || !Number.isFinite(diffVal)) return;
    let bucket = dayBucketsMap.get(dayKey);
    if (!bucket) {
      bucket = { sum: 0, count: 0 };
      dayBucketsMap.set(dayKey, bucket);
    }
    bucket.sum += diffVal;
    bucket.count += 1;
  }

  function mergeArchiveIntoDayBuckets(dayBucketsMap, archiveForGroup) {
    if (!archiveForGroup || typeof archiveForGroup !== "object") return;
    for (const [dayKey, entry] of Object.entries(archiveForGroup)) {
      if (!entry || !Number.isFinite(entry.sum) || !Number.isFinite(entry.count) || entry.count <= 0) {
        continue;
      }
      let bucket = dayBucketsMap.get(dayKey);
      if (!bucket) {
        bucket = { sum: 0, count: 0 };
        dayBucketsMap.set(dayKey, bucket);
      }
      bucket.sum += entry.sum;
      bucket.count += entry.count;
    }
  }

  function archiveOverflowRecords(archiveRoot, overflowRecords, getGroupKeys, getDiffVal, maxDaysPerKey = 60) {
    if (!archiveRoot || !Array.isArray(overflowRecords) || !overflowRecords.length) return;
    for (const rec of overflowRecords) {
      const dayKey = extractDayKey(rec);
      const diff = getDiffVal(rec);
      if (!dayKey || diff === null) continue;
      const keys = getGroupKeys(rec);
      if (!Array.isArray(keys)) continue;
      for (const gk of keys) {
        if (!gk) continue;
        if (!archiveRoot[gk]) archiveRoot[gk] = {};
        if (!archiveRoot[gk][dayKey]) archiveRoot[gk][dayKey] = { sum: 0, count: 0 };
        archiveRoot[gk][dayKey].sum += diff;
        archiveRoot[gk][dayKey].count += 1;
      }
    }
    for (const gk of Object.keys(archiveRoot)) {
      const days = Object.keys(archiveRoot[gk]).sort();
      if (days.length > maxDaysPerKey) {
        const removeCount = days.length - maxDaysPerKey;
        for (let i = 0; i < removeCount; i++) {
          delete archiveRoot[gk][days[i]];
        }
      }
    }
  }

  function aggregateFromDayBuckets(dayBucketsMap, options = {}) {
    const activeDays = options.activeDays ?? DEFAULT_ACTIVE_DAYS;
    const minExercises = options.minExercises ?? DEFAULT_MIN_EXERCISES;

    const entries =
      dayBucketsMap instanceof Map
        ? Array.from(dayBucketsMap.entries())
        : Object.entries(dayBucketsMap || {});

    entries.sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));

    let totalSum = 0;
    let totalCount = 0;
    let daysUsed = 0;

    for (const [, bucket] of entries) {
      if (!bucket || bucket.count <= 0) continue;
      if (daysUsed >= activeDays && totalCount >= minExercises) break;
      totalSum += bucket.sum;
      totalCount += bucket.count;
      daysUsed += 1;
    }

    if (totalCount < minExercises) {
      return { avg: null, sum: totalSum, count: totalCount, daysUsed, label: null };
    }

    const avg = totalSum / totalCount;
    return {
      avg,
      sum: totalSum,
      count: totalCount,
      daysUsed,
      label: getLabel(avg),
    };
  }

  function formatDifficultyCell(dayBucketsMap, options) {
    const res = aggregateFromDayBuckets(dayBucketsMap, options);
    return res.label || `<span class="stats-val-zero">-</span>`;
  }

  function computeSamplingWeight(sum, count, modeKey) {
    const cfg = getReinforceConfig(modeKey);
    if (cfg.maxWeight <= 1) return 1;
    const c = Math.max(0, Number(count) || 0);
    const s = Math.max(0, Number(sum) || 0);
    const smoothed = (250 + s) / (5 + c);
    return 1 + (smoothed / 100) * (cfg.maxWeight - 1);
  }

  function computeFailRateWeight(fails, total, modeKey) {
    const cfg = getReinforceConfig(modeKey);
    if (cfg.maxWeight <= 1) return 1;
    const t = Math.max(0, Number(total) || 0);
    if (t < 5) return getNeutralWeight(cfg.key);
    const f = Math.max(0, Math.min(t, Number(fails) || 0));
    const failRate = f / t;
    return 1 + failRate * (cfg.maxWeight - 1);
  }

  const SOLFEO_NAMES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

  function formatMidiSolfeo(midi) {
    const m = Math.round(Number(midi) || 48);
    const oct = Math.floor(m / 12) - 1;
    return `${SOLFEO_NAMES[((m % 12) + 12) % 12]}${oct}`;
  }

  let syncAudioRangeUIFn = null;

  function initReinforceConfigUI() {
    if (typeof document === "undefined") return;
    const selectEl = document.getElementById("reinforce-mode-select");
    const summaryEl = document.getElementById("reinforce-mode-summary");
    const rangeSelectEl = document.getElementById("audio-range-mode-select");
    const rangeSummaryEl = document.getElementById("audio-range-mode-summary");
    const badgeEl = document.getElementById("config-save-badge");

    let badgeTimer = null;
    const flashSaved = () => {
      if (!badgeEl) return;
      badgeEl.textContent = "Guardado ✓";
      if (badgeTimer) window.clearTimeout(badgeTimer);
      badgeTimer = window.setTimeout(() => {
        badgeEl.textContent = "Guardado";
      }, 1400);
    };

    if (selectEl) {
      const syncUI = (modeKey) => {
        const cfg = getReinforceConfig(modeKey);
        selectEl.value = cfg.key;
        if (summaryEl) summaryEl.textContent = cfg.label;
      };
      syncUI(getReinforceMode());
      selectEl.addEventListener("change", () => {
        const cfg = setReinforceMode(selectEl.value);
        syncUI(cfg.key);
        flashSaved();
      });
    }

    if (rangeSelectEl) {
      const syncRangeUI = (modeKey) => {
        const key = modeKey && AUDIO_RANGE_MODES[modeKey] ? modeKey : getAudioRangeMode();
        const vr = readSavedVocalRange();
        const vocalLabel = `${formatMidiSolfeo(vr.lowMidi)} a ${formatMidiSolfeo(vr.highMidi)}`;
        const vocalOpt = rangeSelectEl.querySelector('option[value="vocal"]');
        if (vocalOpt) vocalOpt.textContent = `Mi rango vocal · ${vocalLabel}`;
        rangeSelectEl.value = key;
        if (rangeSummaryEl) {
          rangeSummaryEl.textContent =
            key === "wide" ? "Do2 a Do5" : key === "mobile" ? "La2 a La4" : vocalLabel;
        }
      };
      syncAudioRangeUIFn = () => syncRangeUI(getAudioRangeMode());
      syncRangeUI(getAudioRangeMode());
      rangeSelectEl.addEventListener("change", () => {
        const cfg = setAudioRangeMode(rangeSelectEl.value);
        syncRangeUI(cfg.key);
        flashSaved();
      });
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initReinforceConfigUI);
    } else {
      initReinforceConfigUI();
    }
  }

  window.TrinoDifficulty = {
    SCALE,
    DEFAULT_ACTIVE_DAYS,
    DEFAULT_MIN_EXERCISES,
    REINFORCE_MODES,
    DEFAULT_REINFORCE_MODE,
    AUDIO_RANGE_MODES,
    DEFAULT_AUDIO_RANGE_MODE,
    getAudioRangeMode,
    setAudioRangeMode,
    setForcedWideRange,
    isForcedWideRange,
    getAudioRangeBounds,
    filterTonicsByAudioRange,
    syncAudioRangeUI: () => {
      if (syncAudioRangeUIFn) syncAudioRangeUIFn();
    },
    getReinforceMode,
    getReinforceConfig,
    setReinforceMode,
    shouldApplyWeight,
    getNeutralWeight,
    getFailBasePoints,
    computeRecognitionDifficulty,
    computeTuningDifficulty,
    normalizeDifficulty,
    getLabel,
    extractDayKey,
    addToDayBuckets,
    mergeArchiveIntoDayBuckets,
    archiveOverflowRecords,
    aggregateFromDayBuckets,
    formatDifficultyCell,
    computeSamplingWeight,
    computeFailRateWeight,
  };
})();
