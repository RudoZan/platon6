/* ==========================================================================
   TRINO AV — REGISTRO DE TIEMPO DE USO ACTIVO Y CALENDARIO MENSUAL
   Mide tiempo activo real (pausa en segundo plano e inactividad),
   persiste por día en localStorage y renderiza badges + calendario en Progreso.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "trinoav_usage_v1";
  const GOALS_STORAGE_KEY = "trinoav_goals_v1";
  const EXERCISE_ARCHIVE_KEY = "trinoav_exercise_daily_archive_v1";
  const STAR_DAILY_THRESHOLD = 100; // llegar a 100 o más ejercicios en un día (>= 100)
  const GOAL_PERIODS = {
    none: { key: "none", label: "Sin meta", short: "Sin meta" },
    daily: { key: "daily", label: "Diaria", short: "Hoy" },
    every2days: { key: "every2days", label: "Cada 2 días (hoy y ayer)", short: "2 días" },
    weekly_mon: { key: "weekly_mon", label: "Semanal (desde lunes)", short: "Semana" },
    weekly_sun: { key: "weekly_sun", label: "Semanal (desde domingo)", short: "Semana" },
    monthly: { key: "monthly", label: "Mensual (no recomendada)", short: "Mes" },
  };
  const DEFAULT_GOALS = {
    ear: { period: "every2days", target: 100 },
    vocal: { period: "every2days", target: 50 },
  };
  const IDLE_TIMEOUT_MS = 75 * 1000; // 75s sin interacción ni audio/mic activo
  const MAX_TICK_DELTA_MS = 5000; // evita saltos por suspensión del dispositivo
  const FLUSH_INTERVAL_SEC = 10;
  const SESSION_GAP_MS = 5 * 60 * 1000; // 5 min en segundo plano inicia nueva sesión
  const MODULE_BADGE_THRESHOLD_SEC = 10; // mostrar solo si es > 10 segundos
  const VOCAL_HEALTH_NOTICE_SEC = 30 * 60; // 30 minutos de práctica vocal hoy

  const MONTH_NAMES = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];

  const MONTH_SHORT = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];

  const WEEKDAY_HEADERS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const WEEKDAY_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  const MODULE_PLAY_SCREEN_ID = {
    intervals: "iv-play-screen",
    chords: "ch-play-screen",
    scales: "sc-play-screen",
    tuning: "tn-play-screen",
    singing: "sg-play-screen",
    singscales: "ss-play-screen",
    air: "air-play-screen",
    airvol: "av-play-screen",
  };

  const PRACTICE_VIEW_KEYS = ["intervals", "chords", "scales", "tuning", "singing", "singscales", "air", "airvol", "piano"];
  const VOCAL_VIEW_KEYS = ["singing", "singscales", "air", "airvol", "piano"];

  const EXERCISE_LOG_SOURCES = [
    { key: "intervals", storageKey: "trino_day_logs_v1", group: "ear" },
    { key: "chords", storageKey: "trino_chords_day_logs_v1", group: "ear" },
    { key: "scales", storageKey: "trino_scales_day_logs_v1", group: "ear" },
    { key: "tuning", storageKey: "trino_tuning_day_logs_v1", group: "ear" },
    { key: "singing", storageKey: "trino_singing_day_logs_v1", group: "vocal" },
    { key: "singscales", storageKey: "trino_singscales_day_logs_v1", group: "vocal" },
    { key: "air", storageKey: "trino_air_logs_v1", group: "vocal" },
    { key: "airvol", storageKey: "trino_airvol_logs_v1", group: "vocal" },
  ];

  const VIEW_META = {
    intervals: { label: "Reconocer Intervalos", color: "#7ba38b" },
    chords: { label: "Reconocer Acordes", color: "#6a9ea3" },
    scales: { label: "Reconocer Escalas", color: "#6f8fb3" },
    tuning: { label: "Detectar Afinación", color: "#867fb3" },
    singing: { label: "Cantar Notas", color: "#c4a265" },
    singscales: { label: "Cantar Escalas", color: "#c4865a" },
    air: { label: "Práctica de Sonidos Sostenidos", color: "#b86d62" },
    airvol: { label: "Práctica de Altura e Intensidad", color: "#a8647c" },
    piano: { label: "Teclado", color: "#d4d4d4" },
  };

  /* -------------------- Utilidades de fecha y formato -------------------- */
  function toDayKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDayKey(dayKey) {
    const [y, m, d] = dayKey.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function getTodayKey() {
    return toDayKey(new Date());
  }

  function getBusinessTodayKey(dateObj) {
    const base = dateObj instanceof Date ? dateObj : new Date();
    const shifted = new Date(base.getTime() - 2 * 3600 * 1000);
    return toDayKey(shifted);
  }

  function diffDayKeys(dayKeyA, dayKeyB) {
    if (!dayKeyA || !dayKeyB) return 0;
    const [ya, ma, da] = dayKeyA.split("-").map(Number);
    const [yb, mb, db] = dayKeyB.split("-").map(Number);
    return Math.round((Date.UTC(ya, ma - 1, da) - Date.UTC(yb, mb - 1, db)) / 86400000);
  }

  function shiftDayKey(dayKey, deltaDays) {
    const [y, m, d] = dayKey.split("-").map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return toDayKey(dt);
  }

  function clampGoalTarget(val, fallback) {
    const n = Math.round(Number(val) / 10) * 10;
    if (!Number.isFinite(n) || n < 10) return fallback;
    return Math.min(1000, Math.max(10, n));
  }

  function loadGoals() {
    const fallback = {
      ear: { ...DEFAULT_GOALS.ear },
      vocal: { ...DEFAULT_GOALS.vocal },
    };
    try {
      const raw = window.localStorage.getItem(GOALS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      const earP = parsed.ear && GOAL_PERIODS[parsed.ear.period] ? parsed.ear.period : DEFAULT_GOALS.ear.period;
      const vocP = parsed.vocal && GOAL_PERIODS[parsed.vocal.period] ? parsed.vocal.period : DEFAULT_GOALS.vocal.period;
      return {
        ear: {
          period: earP,
          target: clampGoalTarget(parsed.ear && parsed.ear.target, DEFAULT_GOALS.ear.target),
        },
        vocal: {
          period: vocP,
          target: clampGoalTarget(parsed.vocal && parsed.vocal.target, DEFAULT_GOALS.vocal.target),
        },
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveGoals(g) {
    try {
      window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(g));
    } catch (_) {}
  }

  let goalsConfig = loadGoals();

  function formatDurationFull(totalSec) {
    const sec = Math.max(0, Math.floor(totalSec || 0));
    if (sec < 60) return `${sec}s`;
    const hours = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const remSec = sec % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${String(mins).padStart(2, "0")}m` : `${hours}h`;
    }
    return remSec > 0 ? `${mins}m ${String(remSec).padStart(2, "0")}s` : `${mins}m`;
  }

  function formatDurationCompact(totalSec) {
    const sec = Math.max(0, Math.floor(totalSec || 0));
    if (sec <= 0) return "";
    if (sec < 60) return `${sec}s`;
    const hours = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    if (hours > 0) {
      return mins > 0 ? `${hours}h${String(mins).padStart(2, "0")}` : `${hours}h`;
    }
    return `${mins}m`;
  }

  function formatDayTitle(dayKey) {
    const d = parseDayKey(dayKey);
    const wd = WEEKDAY_SHORT[d.getDay()];
    return `${wd} ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  }

  /* -------------------- Persistencia -------------------- */
  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { version: 1, days: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.days !== "object") {
        return { version: 1, days: {} };
      }
      return { version: 1, days: parsed.days };
    } catch (_) {
      return { version: 1, days: {} };
    }
  }

  function saveStore(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Sin acceso a localStorage
    }
  }

  function loadExerciseArchive() {
    try {
      const raw = window.localStorage.getItem(EXERCISE_ARCHIVE_KEY);
      if (!raw) return { version: 1, days: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.days !== "object") {
        return { version: 1, days: {} };
      }
      return { version: 1, days: parsed.days };
    } catch (_) {
      return { version: 1, days: {} };
    }
  }

  function saveExerciseArchive(data) {
    try {
      window.localStorage.setItem(EXERCISE_ARCHIVE_KEY, JSON.stringify(data));
    } catch (_) {
      // Sin acceso a localStorage
    }
  }

  let exerciseArchive = loadExerciseArchive();

  function recordExerciseOverflow(moduleKey, overflowRecords) {
    if (!moduleKey || !Array.isArray(overflowRecords) || !overflowRecords.length) return;
    let changed = false;
    for (const rec of overflowRecords) {
      if (!rec || typeof rec !== "object") continue;
      let dk = typeof rec.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rec.dayKey) ? rec.dayKey : null;
      if (!dk) {
        const rawDate = rec.timestamp || rec.date || rec.createdAt;
        if (rawDate) {
          const d = new Date(rawDate);
          if (!Number.isNaN(d.getTime())) dk = toDayKey(d);
        }
      }
      if (!dk) continue;
      if (!exerciseArchive.days[dk] || typeof exerciseArchive.days[dk] !== "object") {
        exerciseArchive.days[dk] = {};
      }
      exerciseArchive.days[dk][moduleKey] = (exerciseArchive.days[dk][moduleKey] || 0) + 1;
      changed = true;
    }
    if (changed) saveExerciseArchive(exerciseArchive);
  }

  function ensureDayRecord(dayKey) {
    let rec = store.days[dayKey];
    if (!rec || typeof rec !== "object") {
      rec = { totalSec: 0, sungSec: 0, sessions: 0, views: {} };
      store.days[dayKey] = rec;
    }
    if (!rec.views || typeof rec.views !== "object") {
      rec.views = {};
    }
    if (!Number.isFinite(rec.totalSec)) rec.totalSec = 0;
    if (!Number.isFinite(rec.sungSec)) rec.sungSec = 0;
    if (!Number.isFinite(rec.sessions)) rec.sessions = 0;
    return rec;
  }

  /* -------------------- Estado del tracker -------------------- */
  const store = loadStore();
  let currentView = "inicio";
  let lastTickAt = Date.now();
  let lastActivityAt = Date.now();
  let hiddenAt = null;
  let pendingMs = 0;
  let pianoCarryMs = 0;
  let sungCarrySec = 0;
  let pianoRecording = false;
  let vocalHealthDismissedDay = null;
  let dirtySeconds = 0;
  let tickTimer = null;
  let initialized = false;

  // Estado UI del calendario en Progreso
  const nowInit = new Date();
  let calYear = nowInit.getFullYear();
  let calMonth = nowInit.getMonth(); // 0..11
  let selectedDayKey = toDayKey(nowInit);

  function detectInitialView() {
    const active = document.querySelector(".view.is-active[data-view]");
    return active && active.dataset.view ? active.dataset.view : "inicio";
  }

  function isMediaOrMicActive() {
    return Boolean(
      document.querySelector(
        ".is-recording, .is-playing, .is-listening, .mic-btn.is-active, .sg-mic-active"
      )
    );
  }

  function isPianoRecordingActive() {
    return pianoRecording;
  }

  function isExercisingNow() {
    if (document.querySelector(".piano-modal-backdrop.is-open")) return false;
    if (currentView === "piano") return isPianoRecordingActive();
    const playScreenId = MODULE_PLAY_SCREEN_ID[currentView];
    if (!playScreenId) return false;
    const el = document.getElementById(playScreenId);
    if (!el || !el.classList.contains("is-active")) return false;
    if (el.querySelector && el.querySelector(".mod-intro-gate:not([hidden])")) return false;
    return true;
  }

  function getDayPracticeTotal(rec) {
    if (!rec || !rec.views) return 0;
    let sum = 0;
    for (const key of PRACTICE_VIEW_KEYS) {
      sum += Math.floor(rec.views[key] || 0);
    }
    return sum;
  }

  function getDayVocalTotal(rec) {
    if (!rec || !rec.views) return 0;
    let sum = 0;
    for (const key of VOCAL_VIEW_KEYS) {
      sum += Math.floor(rec.views[key] || 0);
    }
    return sum;
  }

  function recordActivity() {
    lastActivityAt = Date.now();
  }

  function flushStore() {
    if (dirtySeconds > 0) {
      saveStore(store);
      dirtySeconds = 0;
    }
  }

  function accumulateElapsed(forceFlush) {
    const now = Date.now();
    const rawDelta = now - lastTickAt;
    lastTickAt = now;

    if (document.hidden || rawDelta <= 0 || !isExercisingNow()) {
      pendingMs = 0;
      if (forceFlush) flushStore();
      return false;
    }

    const mediaActive = isMediaOrMicActive();
    if (mediaActive) {
      lastActivityAt = now;
    }

    const idleMs = now - lastActivityAt;
    if (idleMs > IDLE_TIMEOUT_MS) {
      pendingMs = 0;
      if (forceFlush) flushStore();
      return false;
    }

    const clampedDelta = Math.min(rawDelta, MAX_TICK_DELTA_MS);
    let wholeSec = 0;
    if (currentView === "piano") {
      pianoCarryMs += clampedDelta;
      wholeSec = Math.floor(pianoCarryMs / 1000);
      if (wholeSec <= 0) {
        if (forceFlush) flushStore();
        return false;
      }
      pianoCarryMs -= wholeSec * 1000;
    } else {
      pendingMs += clampedDelta;
      wholeSec = Math.floor(pendingMs / 1000);
      if (wholeSec <= 0) {
        if (forceFlush) flushStore();
        return false;
      }
      pendingMs -= wholeSec * 1000;
    }
    const todayKey = getTodayKey();
    const rec = ensureDayRecord(todayKey);
    rec.views[currentView] = (rec.views[currentView] || 0) + wholeSec;
    rec.totalSec = getDayPracticeTotal(rec);
    dirtySeconds += wholeSec;

    if (forceFlush || dirtySeconds >= FLUSH_INTERVAL_SEC) {
      flushStore();
    }
    return true;
  }

  function getViewSecondsForOffset(viewName, daysAgo) {
    const d = new Date();
    if (daysAgo) d.setDate(d.getDate() - daysAgo);
    const rec = store.days[toDayKey(d)];
    if (!rec || !rec.views) return 0;
    return Math.floor(rec.views[viewName] || 0);
  }

  function getTodayViewSeconds(viewName) {
    return getViewSecondsForOffset(viewName, 0);
  }

  function getRecentCardUsage(viewName) {
    const candidates = [
      { daysAgo: 0, label: "Hoy" },
      { daysAgo: 1, label: "Ayer" },
      { daysAgo: 2, label: "Antes de ayer" },
    ];
    for (const c of candidates) {
      const sec = getViewSecondsForOffset(viewName, c.daysAgo);
      if (sec > MODULE_BADGE_THRESHOLD_SEC) {
        return { label: c.label, sec };
      }
    }
    return null;
  }

  function getTodayTotalSeconds() {
    return getDayPracticeTotal(store.days[getTodayKey()]);
  }

  function getTodaySingingSeconds() {
    const rec = store.days[getTodayKey()];
    return Math.floor((rec && Number.isFinite(rec.sungSec) ? rec.sungSec : 0) + sungCarrySec);
  }

  function getTodayVocalSeconds() {
    return getTodaySingingSeconds();
  }

  function isVocalHealthNoticeActive() {
    const todayKey = getTodayKey();
    return vocalHealthDismissedDay !== todayKey && getTodaySingingSeconds() >= VOCAL_HEALTH_NOTICE_SEC;
  }

  function recordSingingSeconds(deltaSec) {
    if (!Number.isFinite(deltaSec) || deltaSec <= 0) return;
    sungCarrySec += Math.min(deltaSec, 300);
    const wholeSec = Math.floor(sungCarrySec);
    if (wholeSec <= 0) return;
    sungCarrySec -= wholeSec;

    const todayKey = getTodayKey();
    const rec = ensureDayRecord(todayKey);
    const prevSec = rec.sungSec || 0;
    rec.sungSec = prevSec + wholeSec;
    dirtySeconds += wholeSec;

    const justCrossed = prevSec < VOCAL_HEALTH_NOTICE_SEC && rec.sungSec >= VOCAL_HEALTH_NOTICE_SEC;
    if (justCrossed || dirtySeconds >= FLUSH_INTERVAL_SEC) {
      flushStore();
    }
    if (justCrossed) {
      updateVocalHealthBanners();
      if (window.TrinoTutor && window.TrinoTutor.refreshModulosBanner) {
        window.TrinoTutor.refreshModulosBanner(false);
      }
    }
  }

  function flushSingingCarry() {
    if (sungCarrySec >= 0.5) {
      const todayKey = getTodayKey();
      const rec = ensureDayRecord(todayKey);
      rec.sungSec = (rec.sungSec || 0) + Math.round(sungCarrySec);
      sungCarrySec = 0;
      dirtySeconds += 1;
    }
  }

  function dismissVocalHealthNotice() {
    vocalHealthDismissedDay = getTodayKey();
    updateVocalHealthBanners();
    if (window.TrinoTutor && window.TrinoTutor.refreshModulosBanner) {
      window.TrinoTutor.refreshModulosBanner(false);
    }
  }

  function updateVocalHealthBanners() {
    const banners = document.querySelectorAll("[data-vocal-health-banner]");
    if (!banners.length) return;
    const shouldShow = isVocalHealthNoticeActive();
    banners.forEach((el) => {
      el.hidden = !shouldShow;
    });
  }

  function setPianoRecording(active) {
    const isRec = Boolean(active);
    if (isRec === pianoRecording) return;
    if (isRec) {
      // Descarta cualquier tiempo previo sin grabar y empieza a contar exacto desde el inicio
      lastTickAt = Date.now();
      lastActivityAt = lastTickAt;
      pendingMs = 0;
      pianoRecording = true;
    } else {
      // Contabiliza el tramo exacto hasta el fin de la grabación antes de desactivar
      const added = accumulateElapsed(true);
      pianoRecording = false;
      if (added) {
        updateBadges();
        updateVocalHealthBanners();
      }
    }
  }

  /* -------------------- Actualización de badges -------------------- */
  function updateBadges() {
    // 1. Tiempo de hoy en el encabezado del listado de niveles (solo si > 10s y fuera de ejercicios)
    const headerBadges = document.querySelectorAll("[data-usage-badge]");
    headerBadges.forEach((el) => {
      const viewName = el.getAttribute("data-usage-badge");
      const playScreenId = MODULE_PLAY_SCREEN_ID[viewName];
      const playEl = playScreenId ? document.getElementById(playScreenId) : null;
      const inPlayScreen = Boolean(playEl && playEl.classList.contains("is-active"));
      const sec = getTodayViewSeconds(viewName);
      if (!inPlayScreen && sec > MODULE_BADGE_THRESHOLD_SEC) {
        el.textContent = `Hoy · ${formatDurationFull(sec)}`;
        el.hidden = false;
      } else {
        el.textContent = "";
        el.hidden = true;
      }
    });

    // 2. Badges en el listado de módulos (hoy, ayer o antes de ayer; solo si > 10s)
    const cardBadges = document.querySelectorAll("[data-usage-card]");
    cardBadges.forEach((el) => {
      const viewName = el.getAttribute("data-usage-card");
      const recent = getRecentCardUsage(viewName);
      if (recent) {
        el.textContent = `${recent.label} · ${formatDurationFull(recent.sec)}`;
        el.hidden = false;
      } else {
        el.textContent = "";
        el.hidden = true;
      }
    });

    // 3. Metas y estrella de premio en cabeceras de Módulos y Progreso
    updateGoalsAndStarUI();
  }

  /* -------------------- Calendario mensual en Progreso -------------------- */
  function getIntensityLevel(sec) {
    if (!sec || sec <= 0) return 0;
    if (sec < 5 * 60) return 1;
    if (sec < 15 * 60) return 2;
    if (sec < 30 * 60) return 3;
    return 4;
  }

  function getExerciseIntensityLevel(count) {
    if (!count || count <= 0) return 0;
    if (count < 10) return 1;
    if (count < 25) return 2;
    if (count < 50) return 3;
    return 4;
  }

  function loadExercisesByDay(filterGroup = null) {
    const byDay = {};
    for (const src of EXERCISE_LOG_SOURCES) {
      if (filterGroup && src.group !== filterGroup) continue;
      let arr = null;
      try {
        const raw = window.localStorage.getItem(src.storageKey);
        if (!raw) continue;
        arr = JSON.parse(raw);
      } catch (_) {
        continue;
      }
      if (!Array.isArray(arr)) continue;
      for (const rec of arr) {
        if (!rec || typeof rec !== "object") continue;
        let dk = typeof rec.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rec.dayKey) ? rec.dayKey : null;
        if (!dk) {
          const rawDate = rec.timestamp || rec.date || rec.createdAt;
          if (rawDate) {
            const d = new Date(rawDate);
            if (!Number.isNaN(d.getTime())) dk = toDayKey(d);
          }
        }
        if (!dk) continue;
        if (!byDay[dk]) byDay[dk] = { total: 0, modules: {} };
        byDay[dk].total += 1;
        byDay[dk].modules[src.key] = (byDay[dk].modules[src.key] || 0) + 1;
      }
    }

    // Sumar conteos históricos archivados de días que salieron del límite de dayLogs
    const allowedKeys = new Set(
      EXERCISE_LOG_SOURCES.filter((src) => !filterGroup || src.group === filterGroup).map((src) => src.key)
    );
    const archDays = exerciseArchive && exerciseArchive.days ? exerciseArchive.days : {};
    for (const [dk, modCounts] of Object.entries(archDays)) {
      if (!modCounts || typeof modCounts !== "object") continue;
      for (const [modKey, cnt] of Object.entries(modCounts)) {
        const n = Number(cnt) || 0;
        if (n <= 0 || !allowedKeys.has(modKey)) continue;
        if (!byDay[dk]) byDay[dk] = { total: 0, modules: {} };
        byDay[dk].total += n;
        byDay[dk].modules[modKey] = (byDay[dk].modules[modKey] || 0) + n;
      }
    }

    return byDay;
  }

  function getPeriodStartKey(period, todayKey) {
    const d = parseDayKey(todayKey);
    if (period === "daily") return todayKey;
    if (period === "every2days") return shiftDayKey(todayKey, -1);
    if (period === "weekly_mon") {
      const offset = (d.getDay() + 6) % 7; // Lun = 0 .. Dom = 6
      return shiftDayKey(todayKey, -offset);
    }
    if (period === "weekly_sun") {
      const offset = d.getDay(); // Dom = 0 .. Sáb = 6
      return shiftDayKey(todayKey, -offset);
    }
    if (period === "monthly") {
      return toDayKey(new Date(d.getFullYear(), d.getMonth(), 1));
    }
    return todayKey;
  }

  function countExercisesInPeriod(byDay, period, todayKey) {
    if (!byDay || period === "none") return 0;
    const startKey = getPeriodStartKey(period, todayKey);
    let total = 0;
    for (const [dk, rec] of Object.entries(byDay)) {
      if (dk >= startKey && dk <= todayKey && rec && rec.total > 0) {
        total += rec.total;
      }
    }
    return total;
  }

  const STAR_STEP = 50;

  function computeStarTier(total) {
    const n = Number(total) || 0;
    if (n < STAR_DAILY_THRESHOLD) return 0;
    return Math.floor(n / STAR_STEP) * STAR_STEP;
  }

  function computeStarState(allByDay, todayKey) {
    const windowDays = [];
    let best = null;
    for (let daysAgo = 0; daysAgo <= 2; daysAgo++) {
      const dk = daysAgo === 0 ? todayKey : shiftDayKey(todayKey, -daysAgo);
      const total = allByDay && allByDay[dk] ? Number(allByDay[dk].total) || 0 : 0;
      const tier = computeStarTier(total);
      windowDays.push({ dayKey: dk, daysAgo, total, tier });
      if (tier >= STAR_DAILY_THRESHOLD) {
        if (!best || tier > best.tier) {
          best = { dayKey: dk, daysAgo, total, tier };
        }
      }
    }

    if (!best) {
      return { visible: false, stage: 3, daysAgo: null, lastDayKey: null, count: 0, tier: 0, windowDays };
    }
    return {
      visible: true,
      stage: best.daysAgo, // 0 = brillante, 1 = desvanecida, 2 = muy desvanecida
      daysAgo: best.daysAgo,
      lastDayKey: best.dayKey,
      count: best.total,
      tier: best.tier,
      windowDays,
    };
  }

  function isGoalMetOnDay(dayKey, byDay, goal, todayKey) {
    if (!goal || goal.period === "none" || !byDay) return false;
    if (dayKey > todayKey) return false;
    const p = goal.period;
    const target = goal.target;
    if (p === "daily") {
      return (byDay[dayKey] ? byDay[dayKey].total : 0) >= target;
    }
    if (p === "every2days") {
      const curr = byDay[dayKey] ? byDay[dayKey].total : 0;
      const prevKey = shiftDayKey(dayKey, -1);
      const prev = byDay[prevKey] ? byDay[prevKey].total : 0;
      if (curr + prev < target) return false;
      return curr > 0 || dayKey === todayKey;
    }
    if (p === "weekly_mon" || p === "weekly_sun") {
      const startKey = getPeriodStartKey(p, dayKey);
      const endKey = shiftDayKey(startKey, 6);
      let sum = 0;
      for (const [dk, rec] of Object.entries(byDay)) {
        if (dk >= startKey && dk <= endKey && rec && rec.total > 0) sum += rec.total;
      }
      return sum >= target;
    }
    if (p === "monthly") {
      const startKey = getPeriodStartKey("monthly", dayKey);
      const d = parseDayKey(dayKey);
      const endKey = toDayKey(new Date(d.getFullYear(), d.getMonth() + 1, 0));
      let sum = 0;
      for (const [dk, rec] of Object.entries(byDay)) {
        if (dk >= startKey && dk <= endKey && rec && rec.total > 0) sum += rec.total;
      }
      return sum >= target;
    }
    return false;
  }

  function isCalendarDayGoalMet(dayKey, mode, earByDay, vocalByDay, todayKey) {
    if (mode === "exercises_ear_calendar") {
      return isGoalMetOnDay(dayKey, earByDay, goalsConfig.ear, todayKey);
    }
    if (mode === "exercises_vocal_calendar") {
      return isGoalMetOnDay(dayKey, vocalByDay, goalsConfig.vocal, todayKey);
    }
    // En calendario de tiempo de uso: marcar si se cumplieron las metas activas
    const earActive = goalsConfig.ear.period !== "none";
    const vocalActive = goalsConfig.vocal.period !== "none";
    if (!earActive && !vocalActive) return false;
    const earOk = !earActive || isGoalMetOnDay(dayKey, earByDay, goalsConfig.ear, todayKey);
    const vocalOk = !vocalActive || isGoalMetOnDay(dayKey, vocalByDay, goalsConfig.vocal, todayKey);
    return earOk && vocalOk;
  }

  function renderUnifiedDayDetail(dayKey, earByDay, vocalByDay, allByDay) {
    const daySec = getDayPracticeTotal(store.days[dayKey]);
    const earCount = earByDay[dayKey] ? earByDay[dayKey].total : 0;
    const vocalCount = vocalByDay[dayKey] ? vocalByDay[dayKey].total : 0;
    const totalEx = allByDay[dayKey] ? allByDay[dayKey].total : 0;
    const hasStar = totalEx >= STAR_DAILY_THRESHOLD;

    const kpisHtml = `<div class="usage-detail-kpis">
      <div class="usage-detail-kpi">
        <span class="usage-detail-kpi-label">Tiempo</span>
        <span class="usage-detail-kpi-val" data-detail-kpi="time">${daySec > 0 ? formatDurationFull(daySec) : "0s"}</span>
      </div>
      <div class="usage-detail-kpi">
        <span class="usage-detail-kpi-label">Oído</span>
        <span class="usage-detail-kpi-val">${earCount} ej.</span>
      </div>
      <div class="usage-detail-kpi">
        <span class="usage-detail-kpi-label">Canto</span>
        <span class="usage-detail-kpi-val">${vocalCount} ej.</span>
      </div>
    </div>`;

    const secViews = (store.days[dayKey] && store.days[dayKey].views) || {};
    const exModules = (allByDay[dayKey] && allByDay[dayKey].modules) || {};
    const rows = PRACTICE_VIEW_KEYS.map((viewKey) => {
      const sec = Math.floor(secViews[viewKey] || 0);
      const count = exModules[viewKey] || 0;
      const meta = VIEW_META[viewKey] || { label: viewKey, color: "#888888" };
      return {
        key: viewKey,
        label: meta.label,
        color: meta.color,
        sec,
        count,
      };
    });

    const listHtml = `<div class="usage-detail-list">${rows
      .map((item) => {
        const isEmpty = item.sec <= 0 && item.count <= 0;
        const valText =
          item.key === "piano"
            ? formatDurationFull(item.sec)
            : `${formatDurationFull(item.sec)} · ${item.count} ej.`;
        return `<div class="usage-detail-row${isEmpty ? " is-empty" : ""}">
          <span class="usage-detail-name">
            <span class="usage-detail-dot" style="background-color: ${item.color};"></span>
            ${item.label}
          </span>
          <span class="usage-detail-val">${valText}</span>
        </div>`;
      })
      .join("")}</div>`;

    const headerTotal = hasStar
      ? `★ ${totalEx} ej.`
      : totalEx > 0
        ? `${totalEx} ${totalEx === 1 ? "ejercicio" : "ejercicios"}`
        : daySec > 0
          ? formatDurationFull(daySec)
          : "Sin actividad";

    return { headerTotal, bodyHtml: `${kpisHtml}${listHtml}` };
  }

  function getGoalsStatus(dateObj) {
    const todayKey = getBusinessTodayKey(dateObj);
    const earByDay = loadExercisesByDay("ear");
    const vocalByDay = loadExercisesByDay("vocal");
    const allByDay = loadExercisesByDay(null);

    const earCount = countExercisesInPeriod(earByDay, goalsConfig.ear.period, todayKey);
    const vocalCount = countExercisesInPeriod(vocalByDay, goalsConfig.vocal.period, todayKey);
    const star = computeStarState(allByDay, todayKey);

    return {
      todayKey,
      ear: {
        ...goalsConfig.ear,
        active: goalsConfig.ear.period !== "none",
        count: earCount,
        pct: goalsConfig.ear.target > 0 ? Math.min(100, Math.round((earCount / goalsConfig.ear.target) * 100)) : 0,
        done: goalsConfig.ear.period !== "none" && earCount >= goalsConfig.ear.target,
        periodShort: (GOAL_PERIODS[goalsConfig.ear.period] || GOAL_PERIODS.every2days).short,
      },
      vocal: {
        ...goalsConfig.vocal,
        active: goalsConfig.vocal.period !== "none",
        count: vocalCount,
        pct: goalsConfig.vocal.target > 0 ? Math.min(100, Math.round((vocalCount / goalsConfig.vocal.target) * 100)) : 0,
        done: goalsConfig.vocal.period !== "none" && vocalCount >= goalsConfig.vocal.target,
        periodShort: (GOAL_PERIODS[goalsConfig.vocal.period] || GOAL_PERIODS.every2days).short,
      },
      star,
    };
  }

  function updateGoalsAndStarUI() {
    if (typeof document === "undefined") return;
    const status = getGoalsStatus();

    // 1. Estrella en barra superior (Módulos y Progreso)
    const starEls = document.querySelectorAll("[data-goal-star]");
    starEls.forEach((el) => {
      el.classList.remove("is-stage-0", "is-stage-1", "is-stage-2");
      if (!status.star.visible) {
        el.hidden = true;
        el.innerHTML = "";
        return;
      }
      el.hidden = false;
      el.classList.add(`is-stage-${status.star.stage}`);
      el.innerHTML = `<span class="goal-star-num">${status.star.tier}</span><span class="goal-star-icon" aria-hidden="true">★</span>`;
      const titleTxt =
        status.star.stage === 0
          ? `¡Estrella activa! Superaste ${status.star.tier} ejercicios hoy (${status.star.count}).`
          : status.star.stage === 1
            ? `Estrella de ${status.star.tier} ejercicios (hace 1 día). Empieza a desvanecerse.`
            : `Estrella de ${status.star.tier} ejercicios (hace 2 días). Está por desaparecer.`;
      el.setAttribute("title", titleTxt);
      el.setAttribute("aria-label", titleTxt);
    });

    // 2. Franja de metas en Módulos y Progreso
    const strips = document.querySelectorAll("[data-goals-strip]");
    const items = [];
    if (status.ear.active) items.push({ title: "Oído", data: status.ear });
    if (status.vocal.active) items.push({ title: "Canto", data: status.vocal });

    strips.forEach((strip) => {
      if (!items.length) {
        strip.hidden = true;
        strip.innerHTML = "";
        return;
      }
      strip.hidden = false;
      strip.classList.toggle("is-single", items.length === 1);
      strip.innerHTML = items
          .map(
            ({ title, data }) => `<div class="goal-pill${data.done ? " is-done" : ""}">
            <div class="goal-pill-top">
              <span class="goal-pill-name">${title} · ${data.periodShort}</span>
              <strong class="goal-pill-val">${data.count}/${data.target}${data.done ? " ✓" : ""}</strong>
            </div>
            <div class="goal-pill-bar"><span class="goal-pill-fill" style="width:${data.pct}%"></span></div>
          </div>`
        )
        .join("");
    });
  }

  let syncGoalsFormUI = null;

  function initGoalsConfigUI() {
    if (typeof document === "undefined") return;
    const earPeriodEl = document.getElementById("goal-ear-period");
    const earTargetEl = document.getElementById("goal-ear-target");
    const earTargetRow = document.getElementById("goal-ear-target-row");
    const vocalPeriodEl = document.getElementById("goal-vocal-period");
    const vocalTargetEl = document.getElementById("goal-vocal-target");
    const vocalTargetRow = document.getElementById("goal-vocal-target-row");
    const summaryEl = document.getElementById("goals-config-summary");
    const badgeEl = document.getElementById("config-save-badge");
    if (!earPeriodEl || !earTargetEl || !vocalPeriodEl || !vocalTargetEl) return;

    const stepBtns = document.querySelectorAll("[data-goal-step]");

    let badgeTimer = null;
    const flashSaved = () => {
      if (!badgeEl) return;
      badgeEl.textContent = "Guardado ✓";
      if (badgeTimer) window.clearTimeout(badgeTimer);
      badgeTimer = window.setTimeout(() => {
        badgeEl.textContent = "Guardado";
      }, 1400);
    };

    const syncForm = () => {
      earPeriodEl.value = goalsConfig.ear.period;
      earTargetEl.textContent = String(goalsConfig.ear.target);
      if (earTargetRow) earTargetRow.hidden = goalsConfig.ear.period === "none";

      vocalPeriodEl.value = goalsConfig.vocal.period;
      vocalTargetEl.textContent = String(goalsConfig.vocal.target);
      if (vocalTargetRow) vocalTargetRow.hidden = goalsConfig.vocal.period === "none";

      stepBtns.forEach((btn) => {
        const group = btn.getAttribute("data-goal-step");
        const delta = Number(btn.getAttribute("data-delta") || 0);
        const cur = group === "vocal" ? goalsConfig.vocal.target : goalsConfig.ear.target;
        btn.disabled = (delta < 0 && cur <= 10) || (delta > 0 && cur >= 1000);
      });

      if (summaryEl) {
        const parts = [];
        if (goalsConfig.ear.period !== "none") parts.push(`Oído ${goalsConfig.ear.target}`);
        if (goalsConfig.vocal.period !== "none") parts.push(`Canto ${goalsConfig.vocal.target}`);
        summaryEl.textContent = parts.length ? parts.join(" · ") : "Sin metas";
      }
    };
    syncGoalsFormUI = syncForm;

    const persistAndSync = () => {
      saveGoals(goalsConfig);
      syncForm();
      updateGoalsAndStarUI();
      flashSaved();
    };

    const onPeriodChange = () => {
      goalsConfig = {
        ear: {
          period: GOAL_PERIODS[earPeriodEl.value] ? earPeriodEl.value : DEFAULT_GOALS.ear.period,
          target: goalsConfig.ear.target,
        },
        vocal: {
          period: GOAL_PERIODS[vocalPeriodEl.value] ? vocalPeriodEl.value : DEFAULT_GOALS.vocal.period,
          target: goalsConfig.vocal.target,
        },
      };
      persistAndSync();
    };

    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-goal-step");
        if (group !== "ear" && group !== "vocal") return;
        const delta = Number(btn.getAttribute("data-delta") || 0);
        if (!Number.isFinite(delta) || delta === 0) return;
        const cur = goalsConfig[group].target;
        const nextVal = Math.min(1000, Math.max(10, Math.round((cur + delta) / 10) * 10));
        if (nextVal === cur) return;
        goalsConfig[group].target = nextVal;
        persistAndSync();
      });
    });

    syncForm();
    earPeriodEl.addEventListener("change", onPeriodChange);
    vocalPeriodEl.addEventListener("change", onPeriodChange);
  }

  function buildFullWeeksGrid(year, month) {
    // Lunes = 0 ... Domingo = 6
    const firstOfMonth = new Date(year, month, 1);
    const firstWeekday = (firstOfMonth.getDay() + 6) % 7;
    const startDate = new Date(year, month, 1 - firstWeekday);

    const lastOfMonth = new Date(year, month + 1, 0);
    const lastWeekday = (lastOfMonth.getDay() + 6) % 7;
    const endDate = new Date(year, month + 1, 0 + (6 - lastWeekday));

    const cells = [];
    const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    while (cursor <= endDate) {
      cells.push({
        date: new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()),
        dayKey: toDayKey(cursor),
        dayNum: cursor.getDate(),
        inMonth: cursor.getMonth() === month && cursor.getFullYear() === year,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    return cells;
  }

  function getDayBreakdown(dayKey) {
    const rec = store.days[dayKey];
    if (!rec || !rec.views) return [];

    const rows = [];
    for (const viewKey of PRACTICE_VIEW_KEYS) {
      const sec = Math.floor(rec.views[viewKey] || 0);
      if (sec <= 0) continue;
      const meta = VIEW_META[viewKey];
      rows.push({
        key: viewKey,
        label: meta.label,
        color: meta.color,
        sec,
      });
    }

    rows.sort((a, b) => b.sec - a.sec);
    return rows;
  }

  function renderCalendarReport() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!containerEl || !footerEl) return;

    const mode = selectEl ? selectEl.value : "usage_calendar";
    const isEarCal = mode === "exercises_ear_calendar";
    const isVocalCal = mode === "exercises_vocal_calendar";
    const isExMode = isEarCal || isVocalCal || mode === "exercises_calendar";
    if (mode !== "usage_calendar" && !isExMode) return;
    const earByDay = loadExercisesByDay("ear");
    const vocalByDay = loadExercisesByDay("vocal");
    const allByDay = loadExercisesByDay(null);
    const exByDay = isEarCal ? earByDay : isVocalCal ? vocalByDay : allByDay;

    const today = new Date();
    const todayKey = toDayKey(today);
    const todayBizKey = getBusinessTodayKey(today);
    const isCurrentMonth = calYear === today.getFullYear() && calMonth === today.getMonth();

    const cells = buildFullWeeksGrid(calYear, calMonth);

    // Asegurar que selectedDayKey pertenece al grid visible
    if (!cells.some((c) => c.dayKey === selectedDayKey)) {
      selectedDayKey = isCurrentMonth ? todayKey : toDayKey(new Date(calYear, calMonth, 1));
    }

    // Métricas del mes en curso (solo días pertenecientes al mes)
    let monthTotal = 0;
    let monthActiveDays = 0;
    for (const cell of cells) {
      if (!cell.inMonth) continue;
      const val = isExMode
        ? (exByDay[cell.dayKey] ? exByDay[cell.dayKey].total : 0)
        : getDayPracticeTotal(store.days[cell.dayKey]);
      if (val > 0) {
        monthTotal += val;
        monthActiveDays += 1;
      }
    }

    const weekdayHtml = WEEKDAY_HEADERS.map(
      (wd) => `<div class="usage-cal-weekday" aria-hidden="true">${wd}</div>`
    ).join("");

    const cellsHtml = cells
      .map((cell) => {
        const val = isExMode
          ? (exByDay[cell.dayKey] ? exByDay[cell.dayKey].total : 0)
          : getDayPracticeTotal(store.days[cell.dayKey]);
        const level = isExMode ? getExerciseIntensityLevel(val) : getIntensityLevel(val);
        const valStr = isExMode ? (val > 0 ? String(val) : "") : formatDurationCompact(val);
        const totalAllEx = allByDay[cell.dayKey] ? allByDay[cell.dayKey].total : 0;
        const hasStar = totalAllEx >= STAR_DAILY_THRESHOLD;
        const goalMet = isCalendarDayGoalMet(cell.dayKey, mode, earByDay, vocalByDay, todayBizKey);
        const classes = ["usage-cal-day"];
        if (!cell.inMonth) classes.push("is-outside");
        if (cell.dayKey === todayKey) classes.push("is-today");
        if (cell.dayKey === selectedDayKey) classes.push("is-selected");
        if (level > 0) classes.push(`lvl-${level}`);
        if (goalMet) classes.push("is-goal-met");
        const ariaVal = isExMode
          ? (val > 0 ? `${val} ejercicio${val === 1 ? "" : "s"}` : "sin ejercicios")
          : (val > 0 ? formatDurationFull(val) : "sin actividad");
        const ariaLabel = `${formatDayTitle(cell.dayKey)}: ${ariaVal}${goalMet ? ", meta cumplida" : ""}${hasStar ? ", estrella de 100 ejercicios" : ""}`;

        return `<button type="button" class="${classes.join(" ")}" data-cal-day="${cell.dayKey}" aria-label="${ariaLabel}">
          ${hasStar ? '<span class="usage-cal-star" aria-hidden="true">★</span>' : ""}
          <span class="usage-cal-num">${cell.dayNum}</span>
          <span class="usage-cal-time">${valStr}</span>
        </button>`;
      })
      .join("");

    // Detalle unificado del día seleccionado (igual en los 3 calendarios)
    const unifiedDetail = renderUnifiedDayDetail(selectedDayKey, earByDay, vocalByDay, allByDay);
    const selTotalStr = unifiedDetail.headerTotal;
    const detailBodyHtml = unifiedDetail.bodyHtml;

    const canGoNext =
      calYear < today.getFullYear() ||
      (calYear === today.getFullYear() && calMonth < today.getMonth());

    containerEl.innerHTML = `<div class="usage-cal-wrap">
      <div class="usage-cal-header">
        <button type="button" class="usage-cal-nav" id="usage-cal-prev" aria-label="Mes anterior">‹</button>
        <div class="usage-cal-title">${MONTH_NAMES[calMonth]} ${calYear}</div>
        <button type="button" class="usage-cal-nav" id="usage-cal-next" aria-label="Mes siguiente"${canGoNext ? "" : " disabled"}>›</button>
      </div>
      <div class="usage-cal-weekdays">${weekdayHtml}</div>
      <div class="usage-cal-grid">${cellsHtml}</div>
      <div class="usage-detail-box">
        <div class="usage-detail-head">
          <span class="usage-detail-date">${formatDayTitle(selectedDayKey)}</span>
          <span class="usage-detail-total">${selTotalStr}</span>
        </div>
        ${detailBodyHtml}
      </div>
    </div>`;

    // Listeners de navegación y selección de día
    const prevBtn = document.getElementById("usage-cal-prev");
    const nextBtn = document.getElementById("usage-cal-next");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        calMonth -= 1;
        if (calMonth < 0) {
          calMonth = 11;
          calYear -= 1;
        }
        selectedDayKey = toDayKey(new Date(calYear, calMonth, 1));
        renderCalendarReport();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (!canGoNext) return;
        calMonth += 1;
        if (calMonth > 11) {
          calMonth = 0;
          calYear += 1;
        }
        const now = new Date();
        selectedDayKey =
          calYear === now.getFullYear() && calMonth === now.getMonth()
            ? toDayKey(now)
            : toDayKey(new Date(calYear, calMonth, 1));
        renderCalendarReport();
      });
    }

    containerEl.querySelectorAll("[data-cal-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-cal-day");
        if (!key) return;
        selectedDayKey = key;
        const clickedDate = parseDayKey(key);
        if (clickedDate.getMonth() !== calMonth || clickedDate.getFullYear() !== calYear) {
          const now = new Date();
          const isFutureMonth =
            clickedDate.getFullYear() > now.getFullYear() ||
            (clickedDate.getFullYear() === now.getFullYear() &&
              clickedDate.getMonth() > now.getMonth());
          if (!isFutureMonth) {
            calYear = clickedDate.getFullYear();
            calMonth = clickedDate.getMonth();
          }
        }
        renderCalendarReport();
      });
    });

    // Footer resumen
    const daysLabel = monthActiveDays === 1 ? "1 día activo" : `${monthActiveDays} días activos`;
    if (isExMode) {
      const todayBizKey = getBusinessTodayKey();
      const todayCount = exByDay[todayBizKey] ? exByDay[todayBizKey].total : 0;
      const scopeLabel = isEarCal ? "de oído " : isVocalCal ? "de canto " : "";
      footerEl.innerHTML = `Total de ${MONTH_NAMES[calMonth]} (${isEarCal ? "oído" : isVocalCal ? "canto" : "todos"}): <strong>${monthTotal} ${monthTotal === 1 ? "ejercicio" : "ejercicios"}</strong> · ${daysLabel}<br>Ejercicios ${scopeLabel}hoy: <strong>${todayCount}</strong>`;
    } else {
      const todayTotal = getTodayTotalSeconds();
      const monthStr = monthTotal > 0 ? formatDurationFull(monthTotal) : "0s";
      const todayStr = todayTotal > 0 ? formatDurationFull(todayTotal) : "0s";
      footerEl.innerHTML = `Total de ${MONTH_NAMES[calMonth]}: <strong>${monthStr}</strong> · ${daysLabel}<br>Uso activo hoy: <strong>${todayStr}</strong>`;
    }
  }

  /* -------------------- Ciclo de vida -------------------- */
  function setView(viewName) {
    if (!viewName) return;
    accumulateElapsed(true);
    currentView = viewName;
    if (viewName !== "piano") pianoRecording = false;
    recordActivity();
    updateBadges();
    updateVocalHealthBanners();
    if (viewName === "estadisticas") {
      const selectEl = document.getElementById("stats-report-select");
      if (selectEl) {
        selectEl.value = "usage_calendar";
      }
      const now = new Date();
      calYear = now.getFullYear();
      calMonth = now.getMonth();
      selectedDayKey = toDayKey(now);
      renderCalendarReport();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      flushSingingCarry();
      accumulateElapsed(true);
      hiddenAt = Date.now();
    } else {
      const now = Date.now();
      if (hiddenAt && now - hiddenAt >= SESSION_GAP_MS) {
        const rec = ensureDayRecord(getTodayKey());
        rec.sessions += 1;
        dirtySeconds += 1;
        flushStore();
      }
      hiddenAt = null;
      lastTickAt = now;
      lastActivityAt = now;
      updateBadges();
      updateVocalHealthBanners();
    }
  }

  function handlePageHide() {
    flushSingingCarry();
    accumulateElapsed(true);
  }

  function updateCalendarLive() {
    const selectEl = document.getElementById("stats-report-select");
    if (selectEl && selectEl.value !== "usage_calendar") return;
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!containerEl || !footerEl) return;

    const todayKey = getTodayKey();
    const todaySec = getDayPracticeTotal(store.days[todayKey]);

    const todayCell = containerEl.querySelector(`[data-cal-day="${todayKey}"]`);
    if (todayCell) {
      const timeEl = todayCell.querySelector(".usage-cal-time");
      if (timeEl) timeEl.textContent = formatDurationCompact(todaySec);
      const level = getIntensityLevel(todaySec);
      todayCell.classList.remove("lvl-1", "lvl-2", "lvl-3", "lvl-4");
      if (level > 0) todayCell.classList.add(`lvl-${level}`);
    }

    if (selectedDayKey === todayKey) {
      const timeKpiEl = containerEl.querySelector('[data-detail-kpi="time"]');
      if (timeKpiEl) timeKpiEl.textContent = todaySec > 0 ? formatDurationFull(todaySec) : "0s";
    }

    const cells = buildFullWeeksGrid(calYear, calMonth);
    let monthTotalSec = 0;
    let monthActiveDays = 0;
    for (const cell of cells) {
      if (!cell.inMonth) continue;
      const sec = getDayPracticeTotal(store.days[cell.dayKey]);
      if (sec > 0) {
        monthTotalSec += sec;
        monthActiveDays += 1;
      }
    }
    const daysLabel = monthActiveDays === 1 ? "1 día activo" : `${monthActiveDays} días activos`;
    const monthStr = monthTotalSec > 0 ? formatDurationFull(monthTotalSec) : "0s";
    const todayStr = todaySec > 0 ? formatDurationFull(todaySec) : "0s";
    footerEl.innerHTML = `Total de ${MONTH_NAMES[calMonth]}: <strong>${monthStr}</strong> · ${daysLabel}<br>Uso activo hoy: <strong>${todayStr}</strong>`;
  }

  function onTick() {
    const added = accumulateElapsed(false);
    if (!added) return;
    updateBadges();
    updateVocalHealthBanners();
    if (currentView === "estadisticas") {
      updateCalendarLive();
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    currentView = detectInitialView();
    const rec = ensureDayRecord(getTodayKey());
    rec.sessions += 1;
    saveStore(store);

    const activityEvents = ["pointerdown", "keydown", "touchstart", "wheel", "input", "change"];
    activityEvents.forEach((evt) => {
      window.addEventListener(evt, recordActivity, { passive: true });
    });

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handlePageHide);

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", () => {
        if (
          statsSelect.value === "usage_calendar" ||
          statsSelect.value === "exercises_ear_calendar" ||
          statsSelect.value === "exercises_vocal_calendar" ||
          statsSelect.value === "exercises_calendar"
        ) {
          renderCalendarReport();
        }
      });
    }

    document.querySelectorAll("[data-vocal-health-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dismissVocalHealthNotice();
      });
    });

    lastTickAt = Date.now();
    lastActivityAt = Date.now();
    tickTimer = window.setInterval(onTick, 1000);

    initGoalsConfigUI();
    updateBadges();
    updateVocalHealthBanners();
    renderCalendarReport();
  }

  window.TrinoUsage = {
    init,
    setView,
    setPianoRecording,
    ping: recordActivity,
    flush: () => accumulateElapsed(true),
    renderCalendar: renderCalendarReport,
    updateBadges,
    updateGoalsAndStarUI,
    getGoalsStatus,
    computeStarState,
    getGoalsConfig: () => goalsConfig,
    setGoalsConfig: (next) => {
      goalsConfig = {
        ear: {
          period: next && next.ear && GOAL_PERIODS[next.ear.period] ? next.ear.period : DEFAULT_GOALS.ear.period,
          target: clampGoalTarget(next && next.ear && next.ear.target, DEFAULT_GOALS.ear.target),
        },
        vocal: {
          period: next && next.vocal && GOAL_PERIODS[next.vocal.period] ? next.vocal.period : DEFAULT_GOALS.vocal.period,
          target: clampGoalTarget(next && next.vocal && next.vocal.target, DEFAULT_GOALS.vocal.target),
        },
      };
      saveGoals(goalsConfig);
      if (syncGoalsFormUI) syncGoalsFormUI();
      updateGoalsAndStarUI();
    },
    updateVocalHealthBanners,
    recordSingingSeconds,
    getTodaySingingSeconds,
    isVocalHealthNoticeActive,
    dismissVocalHealthNotice,
    getTodayViewSeconds,
    getTodayTotalSeconds,
    getTodayVocalSeconds,
    recordExerciseOverflow,
    getStore: () => store,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
