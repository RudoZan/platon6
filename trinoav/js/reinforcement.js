/* ==========================================================================
   TRINO AV — MOTOR COMPARTIDO DE NIVEL DE REFUERZO
   Analiza dificultad observada (últimos 10 días activos), constancia reciente,
   aviso de sobreuso (≥5 días solo refuerzo) y ejecuta vueltas progresivas de
   2 → 3 → 4 opciones (Regulares → Difíciles → Muy difíciles) + ciclo final de 6.
   ========================================================================== */
(() => {
  "use strict";

  const TARGET_REPS_PER_CYCLE = 3;
  const MAX_INACTIVE_DAYS = 5;
  const MIN_EXERCISES_LAST_14 = 100;
  const MIN_EVALUATED_TYPES = 6;

  function parseDayKeyUtc(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return null;
    const [y, m, d] = dayKey.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function diffDays(dayKeyA, dayKeyB) {
    const a = parseDayKeyUtc(dayKeyA);
    const b = parseDayKeyUtc(dayKeyB);
    if (a === null || b === null) return 0;
    return Math.round((a - b) / 86400000);
  }

  function getTodayKey() {
    const shifted = new Date(Date.now() - 2 * 3600 * 1000);
    const y = shifted.getFullYear();
    const m = String(shifted.getMonth() + 1).padStart(2, "0");
    const d = String(shifted.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function classifyAvg(avg) {
    if (avg === null || avg === undefined || !Number.isFinite(avg)) return "sin_datos";
    if (avg < 20) return "muy_facil";
    if (avg < 40) return "facil";
    if (avg < 60) return "regular";
    if (avg < 80) return "dificil";
    return "muy_dificil";
  }

  function analyzeModule({
    moduleName = "este módulo",
    catalog = [],
    dayLogs = [],
    diffArchive = {},
    getItemKey,
    archivePrefix = "abs:",
  }) {
    const diffApi = window.TrinoDifficulty;
    const today = getTodayKey();
    const catalogOrder = new Map(catalog.map((it, idx) => [it.key, idx]));
    const catalogMap = new Map(catalog.map((it) => [it.key, it]));

    const bucketsByKey = new Map();
    for (const it of catalog) {
      const m = new Map();
      if (diffApi) {
        diffApi.mergeArchiveIntoDayBuckets(m, diffArchive[`${archivePrefix}${it.key}`]);
      }
      bucketsByKey.set(it.key, m);
    }

    const dayActivity = new Map(); // dayKey -> { total, refCount, otherCount }

    for (const r of dayLogs) {
      if (!r || typeof r !== "object") continue;
      const dk = diffApi ? diffApi.extractDayKey(r) : r.dayKey;
      if (dk) {
        let info = dayActivity.get(dk);
        if (!info) {
          info = { total: 0, refCount: 0, otherCount: 0 };
          dayActivity.set(dk, info);
        }
        info.total += 1;
        if (Number(r.levelId) === -1) info.refCount += 1;
        else info.otherCount += 1;
      }

      const itemKey = getItemKey ? getItemKey(r) : null;
      if (!itemKey || !bucketsByKey.has(itemKey) || !diffApi) continue;
      const d = diffApi.normalizeDifficulty(r.difficulty, r.diffScale);
      if (d !== null && dk) {
        diffApi.addToDayBuckets(bucketsByKey.get(itemKey), dk, d);
      }
    }

    const buckets = {
      muy_facil: [],
      facil: [],
      regular: [],
      dificil: [],
      muy_dificil: [],
      sin_datos: [],
    };

    for (const it of catalog) {
      const agg = diffApi
        ? diffApi.aggregateFromDayBuckets(bucketsByKey.get(it.key), {
            activeDays: 10,
            minExercises: 10,
          })
        : { avg: null, count: 0 };
      const cat = classifyAvg(agg.avg);
      buckets[cat].push({
        key: it.key,
        label: it.label,
        avg: agg.avg,
        count: agg.count,
        category: cat,
      });
    }

    // Constancia en últimos 14 días calendario
    const sortedDays = Array.from(dayActivity.keys()).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
    let daysLast14 = 0;
    let exercisesLast7 = 0;
    let exercisesLast14 = 0;

    for (const dk of sortedDays) {
      const age = diffDays(today, dk);
      if (age < 0) continue;
      const info = dayActivity.get(dk);
      if (age <= 6) exercisesLast7 += info.total;
      if (age <= 13) {
        daysLast14 += 1;
        exercisesLast14 += info.total;
      }
    }

    // Racha actual (días seguidos terminando hoy o ayer)
    let streakDays = 0;
    if (sortedDays.length > 0 && diffDays(today, sortedDays[0]) <= 1) {
      streakDays = 1;
      for (let i = 1; i < sortedDays.length; i++) {
        if (diffDays(sortedDays[i - 1], sortedDays[i]) === 1) {
          streakDays += 1;
        } else {
          break;
        }
      }
    }

    let consistencyTitle = "Buen punto de partida";
    let consistencyText = `Aún tienes poca actividad reciente en ${moduleName}. Unos minutos al día bastan para notar avances rápidos.`;
    if (daysLast14 >= 8 || streakDays >= 4) {
      consistencyTitle = "Excelente constancia";
      consistencyText = `Practicaste ${daysLast14} días en las últimas 2 semanas (${exercisesLast7} ejercicios en los últimos 7 días). Ese ritmo consolida tu oído.`;
    } else if (daysLast14 >= 3) {
      consistencyTitle = "Buen ritmo reciente";
      consistencyText = `Llevas ${daysLast14} días activos en las últimas 2 semanas (${exercisesLast7} ejercicios esta semana). Mantener sesiones cortas y seguidas te hará avanzar más rápido.`;
    } else if (daysLast14 >= 1) {
      consistencyTitle = "Retomando la práctica";
      consistencyText = `Sumaste ${exercisesLast14} ejercicios en las últimas 2 semanas. Volver hoy ya es un gran paso. Intenta practicar días más seguidos.`;
    }

    // Aviso si en los últimos 5+ días activos/calendario solo hizo Nivel de Refuerzo
    let onlyRefActiveDays = 0;
    let oldestOnlyRefDay = null;
    for (const dk of sortedDays) {
      const info = dayActivity.get(dk);
      if (info.refCount > 0 && info.otherCount === 0) {
        onlyRefActiveDays += 1;
        oldestOnlyRefDay = dk;
      } else {
        break;
      }
    }
    const onlyRefSpanDays =
      oldestOnlyRefDay && sortedDays.length > 0 ? diffDays(today, oldestOnlyRefDay) + 1 : 0;
    const onlyRefDaysReported = Math.max(onlyRefActiveDays, onlyRefActiveDays >= 2 ? onlyRefSpanDays : 0);
    const showOnlyRefWarning = onlyRefActiveDays >= 5 || (onlyRefActiveDays >= 3 && onlyRefSpanDays >= 5);

    const weakCount =
      buckets.regular.length + buckets.dificil.length + buckets.muy_dificil.length;
    const totalEvaluated =
      buckets.muy_facil.length + buckets.facil.length + weakCount;
    const unexploredCount = buckets.sin_datos.length;

    const daysSinceLastPractice =
      sortedDays.length > 0 ? Math.max(0, diffDays(today, sortedDays[0])) : null;
    const inactiveTooLong =
      daysSinceLastPractice === null || daysSinceLastPractice >= MAX_INACTIVE_DAYS;
    const lowRecentVolume = exercisesLast14 < MIN_EXERCISES_LAST_14;
    const minTypesRequired = Math.min(MIN_EVALUATED_TYPES, catalog.length);
    const notEnoughTypes = totalEvaluated < minTypesRequired;
    const audioRangeMode =
      diffApi && typeof diffApi.getAudioRangeMode === "function"
        ? diffApi.getAudioRangeMode()
        : "wide";

    let status = "ready";
    if (inactiveTooLong) status = "inactive";
    else if (lowRecentVolume) status = "low_volume";
    else if (notEnoughTypes) status = "not_enough_types";
    else if (weakCount > 0) status = "ready";
    else if (unexploredCount > 0) status = "all_easy_more_levels";
    else if (audioRangeMode !== "wide") status = "mastered_expand_range";
    else status = "mastered_complete";

    const canStart = status === "ready";

    return {
      moduleName,
      catalog,
      catalogOrder,
      catalogMap,
      buckets,
      weakCount,
      hasWeakItems: weakCount > 0,
      totalEvaluated,
      unexploredCount,
      canStart,
      status,
      eligibility: {
        daysSinceLastPractice,
        inactiveTooLong,
        lowRecentVolume,
        notEnoughTypes,
        minTypesRequired,
        audioRangeMode,
      },
      activity: {
        daysLast14,
        exercisesLast7,
        exercisesLast14,
        streakDays,
        consistencyTitle,
        consistencyText,
      },
      onlyReinforcementWarning: {
        show: showOnlyRefWarning,
        days: onlyRefDaysReported,
      },
    };
  }

  function buildPlan(analysis) {
    if (!analysis || !analysis.canStart || !analysis.hasWeakItems) return [];
    const { buckets } = analysis;
    const stages = [];

    const rounds = [
      { round: 1, optionCount: 2 },
      { round: 2, optionCount: 3 },
      { round: 3, optionCount: 4 },
    ];

    for (const r of rounds) {
      if (buckets.regular.length > 0) {
        stages.push({
          round: r.round,
          optionCount: r.optionCount,
          category: "regular",
          title: "Regulares",
          shortTitle: "Reg",
          isFinal: false,
          targetItems: buckets.regular.slice(),
          fallbackOrder: ["dificil", "muy_dificil", "facil", "muy_facil", "sin_datos"],
        });
      }
      if (buckets.dificil.length > 0) {
        stages.push({
          round: r.round,
          optionCount: r.optionCount,
          category: "dificil",
          title: "Difíciles",
          shortTitle: "Dif",
          isFinal: false,
          targetItems: buckets.dificil.slice(),
          fallbackOrder: ["regular", "muy_dificil", "facil", "muy_facil", "sin_datos"],
        });
      }
      if (buckets.muy_dificil.length > 0) {
        stages.push({
          round: r.round,
          optionCount: r.optionCount,
          category: "muy_dificil",
          title: "Muy difíciles",
          shortTitle: "MDif",
          isFinal: false,
          targetItems: buckets.muy_dificil.slice(),
          fallbackOrder: ["dificil", "regular", "facil", "muy_facil", "sin_datos"],
        });
      }
    }

    const finalTargets = [
      ...buckets.regular,
      ...buckets.dificil,
      ...buckets.muy_dificil,
    ];
    stages.push({
      round: 4,
      optionCount: 6,
      category: "final",
      title: "Mezcla final",
      shortTitle: "Final",
      isFinal: true,
      targetItems: finalTargets,
      fallbackOrder: ["facil", "muy_facil", "sin_datos"],
    });

    return stages;
  }

  function getCategoryWeight(cat) {
    if (cat === "muy_dificil") return 3;
    if (cat === "dificil") return 2;
    return 1;
  }

  function createSession(analysis) {
    const stages = buildPlan(analysis);
    if (!stages.length) return null;

    let stageIdx = 0;
    let shownCounts = {};
    let correctOnce = new Set();
    let totalAsked = 0;
    let lastTargetKey = null;

    function resetStageCounters() {
      shownCounts = {};
      correctOnce = new Set();
      totalAsked = 0;
      lastTargetKey = null;
    }

    function getCurrentStage() {
      return stages[stageIdx] || null;
    }

    function nextQuestionSpec() {
      const stage = getCurrentStage();
      if (!stage) return null;

      let remaining = stage.targetItems.filter(
        (it) => (shownCounts[it.key] || 0) < TARGET_REPS_PER_CYCLE
      );
      if (!remaining.length) {
        remaining = stage.targetItems.slice();
      }

      let pool = remaining;
      if (remaining.length > 1 && lastTargetKey) {
        const nonRepeat = remaining.filter((it) => it.key !== lastTargetKey);
        if (nonRepeat.length) pool = nonRepeat;
      }

      // Selección ponderada: en ciclo final Regular=1, Difícil=2, Muy difícil=3
      const weights = pool.map((it) => {
        const needed = Math.max(1, TARGET_REPS_PER_CYCLE - (shownCounts[it.key] || 0));
        const baseW = stage.isFinal ? getCategoryWeight(it.category) : 1;
        return baseW * needed;
      });
      const totalW = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * totalW;
      let chosen = pool[pool.length - 1];
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i];
        if (r <= 0) {
          chosen = pool[i];
          break;
        }
      }
      lastTargetKey = chosen.key;

      // Construir M opciones exactas respetando orden de complemento
      const desiredM = Math.min(stage.optionCount, analysis.catalog.length);
      const selectedKeys = [chosen.key];
      const used = new Set(selectedKeys);

      const addFromList = (list) => {
        if (selectedKeys.length >= desiredM) return;
        for (const it of shuffleArray(list)) {
          if (selectedKeys.length >= desiredM) break;
          if (!used.has(it.key)) {
            used.add(it.key);
            selectedKeys.push(it.key);
          }
        }
      };

      // 1. Otros ítems objetivo del mismo ciclo
      addFromList(stage.targetItems);

      // 2. Complementos según prioridad del ciclo
      for (const fallbackCat of stage.fallbackOrder) {
        addFromList(analysis.buckets[fallbackCat] || []);
      }

      // Ordenar botones según orden natural del catálogo
      selectedKeys.sort(
        (a, b) => (analysis.catalogOrder.get(a) ?? 999) - (analysis.catalogOrder.get(b) ?? 999)
      );

      const badge = stage.isFinal
        ? `Final · ${desiredM} opc.`
        : `V${stage.round} · ${stage.shortTitle} (${desiredM})`;

      return {
        targetKey: chosen.key,
        options: selectedKeys,
        stage,
        stageIdx,
        totalStages: stages.length,
        stepBadge: badge,
      };
    }

    function recordAnswer(targetKey, isCorrect) {
      const stage = getCurrentStage();
      if (!stage) return { cycleComplete: false, stats: null };

      shownCounts[targetKey] = (shownCounts[targetKey] || 0) + 1;
      totalAsked += 1;
      if (isCorrect) correctOnce.add(targetKey);

      const cycleComplete = stage.targetItems.every(
        (it) => (shownCounts[it.key] || 0) >= TARGET_REPS_PER_CYCLE
      );

      const passedTargets = stage.targetItems.filter((it) => correctOnce.has(it.key)).length;
      const totalTargets = stage.targetItems.length;

      return {
        cycleComplete,
        stats: {
          stage,
          stageIdx,
          totalStages: stages.length,
          totalTargets,
          passedTargets,
          totalAsked,
          allPassed: passedTargets === totalTargets,
          hasNextStage: stageIdx + 1 < stages.length,
        },
      };
    }

    function repeatCurrentStage() {
      resetStageCounters();
    }

    function advanceStage() {
      if (stageIdx + 1 >= stages.length) return false;
      stageIdx += 1;
      resetStageCounters();
      return true;
    }

    return {
      stages,
      getCurrentStage,
      nextQuestionSpec,
      recordAnswer,
      repeatCurrentStage,
      advanceStage,
    };
  }

  function renderChips(items, cls) {
    if (!items || !items.length) return "";
    return `<div class="rf-chips">${items
      .map((it) => `<span class="rf-chip ${cls}">${escapeHtml(it.label)}</span>`)
      .join("")}</div>`;
  }

  function renderSummaryHTML(analysis) {
    const {
      buckets,
      activity,
      onlyReinforcementWarning,
      status,
      unexploredCount,
      eligibility,
    } = analysis;
    const mastered = [...buckets.muy_facil, ...buckets.facil];
    const inProgress = [...buckets.regular, ...buckets.dificil];
    const hardest = buckets.muy_dificil;

    const parts = [];

    parts.push(`<h2 class="mod-intro-title">Refuerzo personalizado</h2>`);

    parts.push(`
      <div class="rf-card rf-card--activity">
        <strong class="rf-card-title">${escapeHtml(activity.consistencyTitle)}</strong>
        <p class="rf-card-text">${escapeHtml(activity.consistencyText)}</p>
      </div>
    `);

    if (onlyReinforcementWarning.show) {
      parts.push(`
        <div class="rf-card rf-card--warn">
          <strong class="rf-card-title">Equilibra tu práctica</strong>
          <p class="rf-card-text">
            Solo has hecho Refuerzo personalizado en los últimos ${onlyReinforcementWarning.days} días.
            Te recomiendo practicar también niveles directos o Práctica progresiva para no olvidar los ejercicios que ya te resultaban fáciles.
          </p>
        </div>
      `);
    }

    if (mastered.length > 0) {
      parts.push(`
        <div class="rf-group">
          <span class="rf-group-label rf-group-label--good">Lo que dominas muy bien (${mastered.length})</span>
          ${renderChips(mastered, "rf-chip--good")}
        </div>
      `);
    }

    if (inProgress.length > 0) {
      parts.push(`
        <div class="rf-group">
          <span class="rf-group-label rf-group-label--mid">Te complican un poco (${inProgress.length})</span>
          ${renderChips(inProgress, "rf-chip--mid")}
        </div>
      `);
    }

    if (hardest.length > 0) {
      parts.push(`
        <div class="rf-group">
          <span class="rf-group-label rf-group-label--hard">Tus mayores retos (${hardest.length})</span>
          ${renderChips(hardest, "rf-chip--hard")}
        </div>
      `);
    }

    if (status === "ready") {
      parts.push(`
        <p class="rf-plan-hint">
          Avanza a tu ritmo reforzando de forma gradual los ejercicios que más te cuestan.
        </p>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="start">Comenzar mi refuerzo</button>
        </div>
      `);
    } else if (status === "inactive") {
      const inactiveTxt =
        eligibility.daysSinceLastPractice !== null
          ? `Llevas ${eligibility.daysSinceLastPractice} días sin practicar en ${escapeHtml(analysis.moduleName)}.`
          : `Aún no registras práctica reciente en ${escapeHtml(analysis.moduleName)}.`;
      parts.push(`
        <div class="rf-card rf-card--warn">
          <strong class="rf-card-title">Retoma el ritmo primero</strong>
          <p class="rf-card-text">
            ${inactiveTxt} El refuerzo personalizado se activa para quienes practican con constancia. Retoma en Práctica progresiva para activarlo.
          </p>
        </div>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    } else if (status === "low_volume") {
      parts.push(`
        <div class="rf-card">
          <strong class="rf-card-title">Sigue sumando práctica</strong>
          <p class="rf-card-text">
            En los últimos 14 días llevas ${activity.exercisesLast14} ejercicios en ${escapeHtml(analysis.moduleName)}. Completa al menos ${MIN_EXERCISES_LAST_14} ejercicios en las últimas 2 semanas para activar tu refuerzo personalizado.
          </p>
        </div>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    } else if (status === "not_enough_types") {
      parts.push(`
        <div class="rf-card">
          <p class="rf-card-text">
            Aún estamos conociendo tu oído en ${escapeHtml(analysis.moduleName)}. Practica más ejercicios para tener datos suficientes para diseñar un plan de refuerzo adecuado.
          </p>
        </div>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    } else if (status === "all_easy_more_levels") {
      parts.push(`
        <div class="rf-card rf-card--good">
          <strong class="rf-card-title">¡Dominas todo lo que has practicado!</strong>
          <p class="rf-card-text">
            Todos tus ejercicios evaluados están en Fácil o Muy fácil, pero aún quedan ${unexploredCount} tipos por descubrir en niveles más avanzados. Sigue avanzando en Práctica progresiva o explora nuevos niveles.
          </p>
        </div>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    } else if (status === "mastered_expand_range") {
      parts.push(`
        <div class="rf-card rf-card--good">
          <strong class="rf-card-title">¡Dominas todo el módulo!</strong>
          <p class="rf-card-text">
            Has superado todos los ejercicios de ${escapeHtml(analysis.moduleName)} con facilidad en tu rango actual. Te recomendamos ampliar el Rango auditivo en Configuración para llevar tu oído al siguiente nivel.
          </p>
        </div>
        <div class="rf-actions rf-actions--stack">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-config">Ir a Configuración</button>
          <button type="button" class="iv-repeat-btn rf-btn-secondary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    } else {
      parts.push(`
        <div class="rf-card rf-card--good">
          <strong class="rf-card-title">¡Dominio total del módulo!</strong>
          <p class="rf-card-text">
            ¡Felicitaciones! Dominas todos los ejercicios de ${escapeHtml(analysis.moduleName)} en rango amplio. Te invitamos a practicar de forma periódica para mantener tu oído siempre afilado.
          </p>
        </div>
        <div class="rf-actions">
          <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="go-progressive">Ir a Práctica progresiva</button>
        </div>
      `);
    }

    return parts.join("");
  }

  function renderCycleCompleteHTML(stats) {
    const { stage, totalTargets, passedTargets, allPassed, hasNextStage } = stats;
    const stageDesc = stage.isFinal
      ? "Mezcla final (6 opciones)"
      : `Vuelta ${stage.round} · ${stage.title} (${stage.optionCount} opciones)`;

    const msg = allPassed
      ? `¡Excelente! Has respondido bien ${passedTargets} de ${totalTargets} ejercicios de este grupo al menos una vez.`
      : `Has respondido bien ${passedTargets} de ${totalTargets} ejercicios al menos una vez. Aún quedan ejercicios sin acertar en este grupo, ¡seguir practicando te ayudará a fijarlos!`;

    const nextLabel = hasNextStage ? "Pasar al siguiente grupo" : "Finalizar refuerzo";

    return `
      <h2 class="mod-intro-title">Ciclo completado</h2>
      <p class="rf-cycle-sub">${escapeHtml(stageDesc)}</p>
      <div class="rf-card ${allPassed ? "rf-card--good" : "rf-card--activity"}">
        <p class="rf-card-text">${escapeHtml(msg)}</p>
      </div>
      <div class="rf-actions rf-actions--stack">
        <button type="button" class="iv-main-btn rf-btn-primary" data-rf-action="next-cycle">${escapeHtml(nextLabel)}</button>
        <button type="button" class="iv-repeat-btn rf-btn-secondary" data-rf-action="repeat-cycle">Seguir repasando este grupo</button>
      </div>
    `;
  }

  function getCardSubtitle() {
    return "Refuerza los ejercicios que más te cuesten.";
  }

  window.TrinoReinforcement = {
    TARGET_REPS_PER_CYCLE,
    analyzeModule,
    buildPlan,
    createSession,
    renderSummaryHTML,
    renderCycleCompleteHTML,
    getCardSubtitle,
  };
})();
