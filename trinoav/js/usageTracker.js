/* ==========================================================================
   TRINO AV — REGISTRO DE TIEMPO DE USO ACTIVO Y CALENDARIO MENSUAL
   Mide tiempo activo real (pausa en segundo plano e inactividad),
   persiste por día en localStorage y renderiza badges + calendario en Progreso.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "trinoav_usage_v1";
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
    { key: "intervals", storageKey: "trino_day_logs_v1" },
    { key: "chords", storageKey: "trino_chords_day_logs_v1" },
    { key: "scales", storageKey: "trino_scales_day_logs_v1" },
    { key: "tuning", storageKey: "trino_tuning_day_logs_v1" },
    { key: "singing", storageKey: "trino_singing_day_logs_v1" },
    { key: "singscales", storageKey: "trino_singscales_day_logs_v1" },
    { key: "air", storageKey: "trino_air_logs_v1" },
    { key: "airvol", storageKey: "trino_airvol_logs_v1" },
  ];

  const VIEW_META = {
    intervals: { label: "Reconocer Intervalos", color: "#b89b72" },
    chords: { label: "Reconocer Acordes", color: "#a6746b" },
    scales: { label: "Reconocer Escalas", color: "#87997e" },
    tuning: { label: "Detectar Afinación", color: "#7f93a1" },
    singing: { label: "Cantar Notas", color: "#9b859e" },
    singscales: { label: "Cantar Escalas", color: "#b58b6b" },
    air: { label: "Práctica de Sonidos Sostenidos", color: "#7aa39b" },
    airvol: { label: "Práctica de Altura e Intensidad", color: "#7890a8" },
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

  function ensureDayRecord(dayKey) {
    let rec = store.days[dayKey];
    if (!rec || typeof rec !== "object") {
      rec = { totalSec: 0, sessions: 0, views: {} };
      store.days[dayKey] = rec;
    }
    if (!rec.views || typeof rec.views !== "object") {
      rec.views = {};
    }
    if (!Number.isFinite(rec.totalSec)) rec.totalSec = 0;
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

  function getTodayViewSeconds(viewName) {
    const rec = store.days[getTodayKey()];
    if (!rec || !rec.views) return 0;
    return Math.floor(rec.views[viewName] || 0);
  }

  function getTodayTotalSeconds() {
    return getDayPracticeTotal(store.days[getTodayKey()]);
  }

  function getTodayVocalSeconds() {
    return getDayVocalTotal(store.days[getTodayKey()]);
  }

  function updateVocalHealthBanners() {
    const banners = document.querySelectorAll("[data-vocal-health-banner]");
    if (!banners.length) return;
    const todayKey = getTodayKey();
    const shouldShow =
      vocalHealthDismissedDay !== todayKey &&
      getTodayVocalSeconds() >= VOCAL_HEALTH_NOTICE_SEC;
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

    // 2. Badges en el listado de módulos (solo si > 10s)
    const cardBadges = document.querySelectorAll("[data-usage-card]");
    cardBadges.forEach((el) => {
      const viewName = el.getAttribute("data-usage-card");
      const sec = getTodayViewSeconds(viewName);
      if (sec > MODULE_BADGE_THRESHOLD_SEC) {
        el.textContent = `Hoy · ${formatDurationFull(sec)}`;
        el.hidden = false;
      } else {
        el.textContent = "";
        el.hidden = true;
      }
    });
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

  function loadExercisesByDay() {
    const byDay = {};
    for (const src of EXERCISE_LOG_SOURCES) {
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
    return byDay;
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
    if (mode !== "usage_calendar" && mode !== "exercises_calendar") return;
    const isExMode = mode === "exercises_calendar";
    const exByDay = isExMode ? loadExercisesByDay() : null;

    const today = new Date();
    const todayKey = toDayKey(today);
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
        const classes = ["usage-cal-day"];
        if (!cell.inMonth) classes.push("is-outside");
        if (cell.dayKey === todayKey) classes.push("is-today");
        if (cell.dayKey === selectedDayKey) classes.push("is-selected");
        if (level > 0) classes.push(`lvl-${level}`);
        const ariaVal = isExMode
          ? (val > 0 ? `${val} ejercicio${val === 1 ? "" : "s"}` : "sin ejercicios")
          : (val > 0 ? formatDurationFull(val) : "sin actividad");
        const ariaLabel = `${formatDayTitle(cell.dayKey)}: ${ariaVal}`;

        return `<button type="button" class="${classes.join(" ")}" data-cal-day="${cell.dayKey}" aria-label="${ariaLabel}">
          <span class="usage-cal-num">${cell.dayNum}</span>
          <span class="usage-cal-time">${valStr}</span>
        </button>`;
      })
      .join("");

    // Detalle del día seleccionado
    let selTotalStr = "0s";
    let detailBodyHtml = "";

    if (isExMode) {
      const dayRec = exByDay[selectedDayKey];
      const selCount = dayRec ? dayRec.total : 0;
      selTotalStr = `${selCount} ${selCount === 1 ? "ejercicio" : "ejercicios"}`;
      if (selCount <= 0) {
        detailBodyHtml = `<div class="usage-detail-empty">Sin ejercicios registrados este día.</div>`;
      } else {
        const rows = Object.entries(dayRec.modules)
          .filter(([, n]) => n > 0)
          .map(([k, n]) => ({
            label: VIEW_META[k] ? VIEW_META[k].label : k,
            color: VIEW_META[k] ? VIEW_META[k].color : "#888888",
            count: n,
          }))
          .sort((a, b) => b.count - a.count);
        detailBodyHtml = `<div class="usage-detail-list">${rows
          .map(
            (item) => `<div class="usage-detail-row">
              <span class="usage-detail-name">
                <span class="usage-detail-dot" style="background-color: ${item.color};"></span>
                ${item.label}
              </span>
              <span class="usage-detail-val">${item.count}</span>
            </div>`
          )
          .join("")}</div>`;
      }
    } else {
      const selTotal = getDayPracticeTotal(store.days[selectedDayKey]);
      selTotalStr = selTotal > 0 ? formatDurationFull(selTotal) : "0s";
      const breakdown = getDayBreakdown(selectedDayKey);
      if (selTotal <= 0) {
        detailBodyHtml = `<div class="usage-detail-empty">Sin actividad registrada este día.</div>`;
      } else {
        detailBodyHtml = `<div class="usage-detail-list">${breakdown
          .map(
            (item) => `<div class="usage-detail-row">
              <span class="usage-detail-name">
                <span class="usage-detail-dot" style="background-color: ${item.color};"></span>
                ${item.label}
              </span>
              <span class="usage-detail-val">${formatDurationFull(item.sec)}</span>
            </div>`
          )
          .join("")}</div>`;
      }
    }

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
      const todayCount = exByDay[todayKey] ? exByDay[todayKey].total : 0;
      footerEl.innerHTML = `Total de ${MONTH_NAMES[calMonth]}: <strong>${monthTotal} ${monthTotal === 1 ? "ejercicio" : "ejercicios"}</strong> · ${daysLabel}<br>Ejercicios hoy: <strong>${todayCount}</strong>`;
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
      const totalEl = containerEl.querySelector(".usage-detail-total");
      if (totalEl) totalEl.textContent = todaySec > 0 ? formatDurationFull(todaySec) : "0s";
      const boxEl = containerEl.querySelector(".usage-detail-box");
      if (boxEl) {
        const listWrap = boxEl.querySelector(".usage-detail-list, .usage-detail-empty");
        const breakdown = getDayBreakdown(todayKey);
        if (listWrap && todaySec > 0) {
          const html = breakdown
            .map(
              (item) => `<div class="usage-detail-row">
                <span class="usage-detail-name">
                  <span class="usage-detail-dot" style="background-color: ${item.color};"></span>
                  ${item.label}
                </span>
                <span class="usage-detail-val">${formatDurationFull(item.sec)}</span>
              </div>`
            )
            .join("");
          if (listWrap.classList.contains("usage-detail-list")) {
            listWrap.innerHTML = html;
          } else {
            listWrap.outerHTML = `<div class="usage-detail-list">${html}</div>`;
          }
        }
      }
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
        if (statsSelect.value === "usage_calendar" || statsSelect.value === "exercises_calendar") {
          renderCalendarReport();
        }
      });
    }

    document.querySelectorAll("[data-vocal-health-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        vocalHealthDismissedDay = getTodayKey();
        updateVocalHealthBanners();
      });
    });

    lastTickAt = Date.now();
    lastActivityAt = Date.now();
    tickTimer = window.setInterval(onTick, 1000);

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
    updateVocalHealthBanners,
    getTodayViewSeconds,
    getTodayTotalSeconds,
    getTodayVocalSeconds,
    getStore: () => store,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
