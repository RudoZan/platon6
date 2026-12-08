/* ==========================================================================
   TRINO AV - MOTOR DE ESTRELLAS Y DESAFIOS POR NIVEL (MODULOS DE OIDO)
   ========================================================================== */
(function () {
  "use strict";

  const UNLOCK_MIN_EXERCISES = 250;
  const UNLOCK_RECENT_WINDOW = 50;
  const UNLOCK_MIN_ACC = 0.5;
  const CHALLENGE_TOTAL = 20;
  const CHALLENGE_TIME_LIMIT_MS = 5000;
  const CHALLENGE_MAX_REPEATS = 3;

  let modalBackdrop = null;
  let modalBox = null;
  let activeChallengeCancelFn = null;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function computeChallengeStars(hits) {
    const n = Math.max(0, Math.floor(Number(hits) || 0));
    if (n >= 20) return 3;
    if (n >= 15) return 2;
    if (n >= 6) return 1;
    return 0;
  }

  function isLevelUnlocked(matchingRecords) {
    if (!Array.isArray(matchingRecords) || matchingRecords.length < UNLOCK_MIN_EXERCISES) {
      return false;
    }
    const recent = matchingRecords.slice(-UNLOCK_RECENT_WINDOW);
    if (!recent.length) return false;
    let hits = 0;
    for (let i = 0; i < recent.length; i++) {
      if (recent[i] && recent[i].correct) hits += 1;
    }
    return hits / recent.length >= UNLOCK_MIN_ACC;
  }

  function getModuleMinStars(levelIds, challengeStarsMap) {
    if (!Array.isArray(levelIds) || !levelIds.length) return 0;
    const map = challengeStarsMap && typeof challengeStarsMap === "object" ? challengeStarsMap : {};
    let minVal = 3;
    for (let i = 0; i < levelIds.length; i++) {
      const s = Math.max(0, Math.min(3, Math.floor(Number(map[levelIds[i]] || 0))));
      if (s < minVal) minVal = s;
    }
    return minVal;
  }

  function formatModuleStarsSuffix(minStars) {
    const n = Math.max(0, Math.min(3, Math.floor(Number(minStars) || 0)));
    return n > 0 ? ` · ${"★".repeat(n)}` : "";
  }

  function shuffleArray(list) {
    const arr = Array.isArray(list) ? list.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildDistinctDeck(pool, count, keyFn) {
    if (!Array.isArray(pool) || !pool.length) return [];
    const target = Math.max(1, Math.floor(Number(count) || CHALLENGE_TOTAL));
    const getKey = typeof keyFn === "function" ? keyFn : (x) => JSON.stringify(x);
    const out = [];
    while (out.length < target) {
      const batch = shuffleArray(pool);
      if (out.length > 0 && batch.length > 1) {
        const lastKey = getKey(out[out.length - 1]);
        if (getKey(batch[0]) === lastKey) {
          const swapIdx = batch.findIndex((item) => getKey(item) !== lastKey);
          if (swapIdx > 0) {
            const tmp = batch[0];
            batch[0] = batch[swapIdx];
            batch[swapIdx] = tmp;
          }
        }
      }
      for (let i = 0; i < batch.length && out.length < target; i++) {
        out.push(batch[i]);
      }
    }
    return out;
  }

  function createCountdown({ durationMs, onTick, onExpire }) {
    const totalMs = Math.max(200, Number(durationMs) || CHALLENGE_TIME_LIMIT_MS);
    let remainingMs = totalMs;
    let running = false;
    let paused = false;
    let lastTs = 0;
    let rafId = null;

    const nowMs = () =>
      typeof performance !== "undefined" && typeof performance.now === "function"
        ? performance.now()
        : Date.now();

    const cancelFrame = () => {
      if (rafId !== null) {
        if (typeof window !== "undefined" && typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(rafId);
        } else if (typeof window !== "undefined" && typeof window.clearTimeout === "function") {
          window.clearTimeout(rafId);
        }
        rafId = null;
      }
    };

    const scheduleFrame = (fn) => {
      if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
        rafId = window.requestAnimationFrame(fn);
      } else if (typeof window !== "undefined" && typeof window.setTimeout === "function") {
        rafId = window.setTimeout(fn, 33);
      }
    };

    const step = () => {
      rafId = null;
      if (!running || paused) return;
      const now = nowMs();
      const dt = Math.max(0, now - lastTs);
      lastTs = now;
      remainingMs = Math.max(0, remainingMs - dt);
      const ratio = Math.min(1, Math.max(0, (totalMs - remainingMs) / totalMs));
      if (typeof onTick === "function") onTick(ratio, remainingMs);
      if (remainingMs <= 0) {
        running = false;
        paused = false;
        if (typeof onExpire === "function") onExpire();
        return;
      }
      scheduleFrame(step);
    };

    return {
      start() {
        cancelFrame();
        remainingMs = totalMs;
        running = true;
        paused = false;
        lastTs = nowMs();
        if (typeof onTick === "function") onTick(0, remainingMs);
        scheduleFrame(step);
      },
      pause() {
        if (!running || paused) return;
        const now = nowMs();
        remainingMs = Math.max(0, remainingMs - Math.max(0, now - lastTs));
        paused = true;
        cancelFrame();
      },
      resume() {
        if (!running || !paused) return;
        if (remainingMs <= 0) {
          running = false;
          paused = false;
          if (typeof onExpire === "function") onExpire();
          return;
        }
        paused = false;
        lastTs = nowMs();
        scheduleFrame(step);
      },
      stop() {
        running = false;
        paused = false;
        cancelFrame();
      },
      isRunning() {
        return running && !paused;
      },
      getRemainingMs() {
        return remainingMs;
      },
    };
  }

  function setActiveChallenge(cancelFn) {
    activeChallengeCancelFn = typeof cancelFn === "function" ? cancelFn : null;
  }

  function hasActiveChallenge() {
    return typeof activeChallengeCancelFn === "function";
  }

  function renderStarsHtml(solidStars, big = false) {
    const s = Math.max(0, Math.min(3, Math.floor(Number(solidStars) || 0)));
    const cls = big ? "lvl-star-lg" : "lvl-star";
    let html = "";
    for (let i = 0; i < 3; i++) {
      if (i < s) {
        html += `<span class="${cls} is-solid" aria-hidden="true">★</span>`;
      } else {
        html += `<span class="${cls} is-outline" aria-hidden="true">☆</span>`;
      }
    }
    return html;
  }

  function renderLevelStarsButton({ levelId, unlocked, solidStars, dataAttr }) {
    const s = Math.max(0, Math.min(3, Math.floor(Number(solidStars) || 0)));
    if (!unlocked && s <= 0) return "";
    const attr = dataAttr || "data-challenge-level";
    return `<button type="button" class="lvl-stars-btn" ${attr}="${levelId}" aria-label="Desafío Nivel ${levelId}">${renderStarsHtml(s, false)}</button>`;
  }

  function ensureModal() {
    if (typeof document === "undefined") return null;
    if (modalBackdrop && modalBox) return { backdrop: modalBackdrop, box: modalBox };
    modalBackdrop = document.createElement("div");
    modalBackdrop.id = "trino-challenge-modal";
    modalBackdrop.className = "piano-modal-backdrop";
    modalBackdrop.setAttribute("aria-hidden", "true");

    modalBox = document.createElement("div");
    modalBox.className = "piano-modal challenge-modal";
    modalBox.setAttribute("role", "dialog");
    modalBox.setAttribute("aria-modal", "true");
    modalBackdrop.appendChild(modalBox);

    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });

    document.body.appendChild(modalBackdrop);
    return { backdrop: modalBackdrop, box: modalBox };
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  function openChallengePrompt({ levelLabel, levelTitle, solidStars, extraRules, onStart }) {
    const ui = ensureModal();
    if (!ui) return;
    const s = Math.max(0, Math.min(3, Math.floor(Number(solidStars) || 0)));
    const lead =
      s > 0
        ? "Puedes volver a realizar el desafío de este nivel."
        : "Has habilitado la opción de realizar un desafío en este nivel.";
    const extraHtml = Array.isArray(extraRules)
      ? extraRules.map((r) => `<li>${escapeHtml(r)}</li>`).join("")
      : "";

    ui.box.innerHTML = `
      <div class="piano-modal-head">
        <h2 class="piano-modal-title">Desafío · ${escapeHtml(levelLabel)}</h2>
        <button type="button" class="piano-modal-close" data-ch-close aria-label="Cerrar">×</button>
      </div>
      <div class="challenge-modal-body">
        <div class="challenge-modal-stars">${renderStarsHtml(s, true)}</div>
        <div class="challenge-modal-sub">${escapeHtml(levelTitle)}</div>
        <p class="challenge-modal-copy">${lead}</p>
        <ul class="challenge-rules-list">
          <li>20 preguntas distintas con avance manual.</li>
          <li>Límite de 5 segundos para responder cada pregunta.</li>
          <li>Rango amplio de sonidos, sin considerar tu configuración actual.</li>
          ${extraHtml}
          <li>Solo 3 repeticiones disponibles para toda la prueba.</li>
          <li>Solo se puede marcar una respuesta y el resultado se muestra al final.</li>
        </ul>
        <div class="challenge-modal-actions">
          <button type="button" class="challenge-btn" data-ch-close>Cancelar</button>
          <button type="button" class="challenge-btn challenge-btn--primary" data-ch-start>Comenzar desafío</button>
        </div>
      </div>
    `;

    ui.box.querySelectorAll("[data-ch-close]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });
    const startBtn = ui.box.querySelector("[data-ch-start]");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        closeModal();
        if (typeof onStart === "function") onStart();
      });
    }

    ui.backdrop.classList.add("is-open");
    ui.backdrop.setAttribute("aria-hidden", "false");
  }

  function openChallengeResult({ levelLabel, levelTitle, hits, total, earnedStars, onRetry, onBack }) {
    const ui = ensureModal();
    if (!ui) return;
    const t = Math.max(1, Math.floor(Number(total) || CHALLENGE_TOTAL));
    const h = Math.max(0, Math.min(t, Math.floor(Number(hits) || 0)));
    const misses = Math.max(0, t - h);
    const s = Math.max(0, Math.min(3, Math.floor(Number(earnedStars) || 0)));

    ui.box.innerHTML = `
      <div class="piano-modal-head">
        <h2 class="piano-modal-title">Desafío completado</h2>
        <button type="button" class="piano-modal-close" data-ch-back aria-label="Cerrar">×</button>
      </div>
      <div class="challenge-modal-body">
        <div class="challenge-modal-sub">${escapeHtml(levelLabel)} · ${escapeHtml(levelTitle)}</div>
        <div class="challenge-modal-stars">${renderStarsHtml(s, true)}</div>
        <div class="challenge-result-stats">
          <div class="challenge-result-stat is-good">
            <span class="challenge-result-stat-label">Buenas</span>
            <strong class="challenge-result-stat-val">${h}</strong>
          </div>
          <div class="challenge-result-stat is-bad">
            <span class="challenge-result-stat-label">Fallos</span>
            <strong class="challenge-result-stat-val">${misses}</strong>
          </div>
        </div>
        <div class="challenge-modal-actions">
          <button type="button" class="challenge-btn" data-ch-back>Volver a niveles</button>
          <button type="button" class="challenge-btn challenge-btn--primary" data-ch-retry>Repetir desafío</button>
        </div>
      </div>
    `;

    ui.box.querySelectorAll("[data-ch-back]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal();
        if (typeof onBack === "function") onBack();
      });
    });
    const retryBtn = ui.box.querySelector("[data-ch-retry]");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        closeModal();
        if (typeof onRetry === "function") onRetry();
      });
    }

    ui.backdrop.classList.add("is-open");
    ui.backdrop.setAttribute("aria-hidden", "false");
  }

  function openExitConfirm({ onConfirm }) {
    const ui = ensureModal();
    if (!ui) {
      if (typeof onConfirm === "function") onConfirm();
      return;
    }

    ui.box.innerHTML = `
      <div class="piano-modal-head">
        <h2 class="piano-modal-title">¿Salir del desafío?</h2>
        <button type="button" class="piano-modal-close" data-ch-close aria-label="Cerrar">×</button>
      </div>
      <div class="challenge-modal-body">
        <p class="challenge-modal-copy">Si sales ahora se perderá el avance de esta prueba.</p>
        <div class="challenge-modal-actions">
          <button type="button" class="challenge-btn" data-ch-close>Seguir</button>
          <button type="button" class="challenge-btn challenge-btn--primary" data-ch-confirm>Salir</button>
        </div>
      </div>
    `;

    ui.box.querySelectorAll("[data-ch-close]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });
    const confirmBtn = ui.box.querySelector("[data-ch-confirm]");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        closeModal();
        if (typeof onConfirm === "function") onConfirm();
      });
    }

    ui.backdrop.classList.add("is-open");
    ui.backdrop.setAttribute("aria-hidden", "false");
  }

  function requestExitIfChallenge(proceedFn) {
    if (!hasActiveChallenge()) {
      if (typeof proceedFn === "function") proceedFn();
      return;
    }
    openExitConfirm({
      onConfirm: () => {
        const cancelFn = activeChallengeCancelFn;
        activeChallengeCancelFn = null;
        if (typeof cancelFn === "function") cancelFn();
        if (typeof proceedFn === "function") proceedFn();
      },
    });
  }

  window.TrinoStars = {
    UNLOCK_MIN_EXERCISES,
    UNLOCK_RECENT_WINDOW,
    UNLOCK_MIN_ACC,
    CHALLENGE_TOTAL,
    CHALLENGE_TIME_LIMIT_MS,
    CHALLENGE_MAX_REPEATS,
    computeChallengeStars,
    isLevelUnlocked,
    getModuleMinStars,
    formatModuleStarsSuffix,
    shuffleArray,
    buildDistinctDeck,
    createCountdown,
    setActiveChallenge,
    hasActiveChallenge,
    requestExitIfChallenge,
    renderStarsHtml,
    renderLevelStarsButton,
    openChallengePrompt,
    openChallengeResult,
    openExitConfirm,
    closeModal,
  };
})();
