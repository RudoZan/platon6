/* ==========================================================================
   TRINO AV — APLICACIÓN PRINCIPAL (NAVEGACIÓN, PORTADA, TECLADO, CONFIG)
   ========================================================================== */
(() => {
  /** Versión de la aplicación — incrementar el último número con cada cambio. */
  const APP_VERSION = "2.12.3";

  /* ==================== MENÚ SUPERIOR ==================== */
  const menuBtn = document.getElementById("menu-toggle");
  const menuWrap = document.getElementById("topbar-menu");
  const menuOpenTutorBtn = document.getElementById("menu-open-tutor");
  const menuOpenPerfilBtn = document.getElementById("menu-open-perfil");
  const menuOpenConfigBtn = document.getElementById("menu-open-config");
  const menuOpenAboutBtn = document.getElementById("menu-open-about");
  const aboutModal = document.getElementById("about-modal");
  const aboutModalClose = document.getElementById("about-modal-close");
  const aboutModalDone = document.getElementById("about-modal-done");
  const aboutAppVersionEl = document.getElementById("about-app-version");
  if (aboutAppVersionEl) aboutAppVersionEl.textContent = APP_VERSION;

  function setAboutModalOpen(open) {
    if (!aboutModal) return;
    aboutModal.classList.toggle("is-open", open);
  }

  if (aboutModalClose) aboutModalClose.addEventListener("click", () => setAboutModalOpen(false));
  if (aboutModalDone) aboutModalDone.addEventListener("click", () => setAboutModalOpen(false));
  if (aboutModal) {
    aboutModal.addEventListener("click", (e) => {
      if (e.target === aboutModal) setAboutModalOpen(false);
    });
  }

  function closeMenu() {
    menuWrap.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = menuWrap.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  menuWrap.querySelectorAll(".topbar-menu-item").forEach((item) => {
    item.addEventListener("click", () => {
      closeMenu();
      if (item === menuOpenTutorBtn) {
        setActiveTab("tutor");
      } else if (item === menuOpenPerfilBtn) {
        setActiveTab("perfil");
      } else if (item === menuOpenConfigBtn) {
        setActiveTab("config");
      } else if (item === menuOpenAboutBtn) {
        setAboutModalOpen(true);
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!menuWrap.contains(e.target) && e.target !== menuBtn) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu();
      setAboutModalOpen(false);
    }
  });

  /* ==================== NAVEGACIÓN INFERIOR ==================== */
  const navButtons = document.querySelectorAll(".nav-item[data-tab]");
  const navInicioBtn = document.getElementById("nav-inicio-btn");
  const navBackBtn = document.getElementById("nav-back-btn");
  const views = document.querySelectorAll(".view[data-view]");
  const brandHome = document.getElementById("brand-home");

  const MODULE_BACK_MAP = {
    intervals: () => window.TrinoIntervals,
    chords: () => window.TrinoChords,
    scales: () => window.TrinoScales,
    tuning: () => window.TrinoTuning,
    singing: () => window.TrinoSinging,
    singscales: () => window.TrinoSingScales,
    air: () => window.TrinoAir,
    airvol: () => window.TrinoAirVol,
    learn: () => window.TrinoLearn,
  };
  let activePlayModule = null;

  function setModulePlayMode(moduleKey) {
    activePlayModule = moduleKey && MODULE_BACK_MAP[moduleKey] ? moduleKey : null;
    if (navInicioBtn && navBackBtn) {
      navInicioBtn.style.display = activePlayModule ? "none" : "";
      navBackBtn.style.display = activePlayModule ? "" : "none";
    }
    if (window.TrinoUsage) {
      Promise.resolve().then(() => window.TrinoUsage.updateBadges());
    }
  }

  window.TrinoNav = { setModulePlayMode, setActiveTab };

  const NAV_BAR_MODE_KEY = "trinoav_navbar_mode_v1";
  const NAV_BAR_MODE_LABELS = {
    both: "Ícono y texto",
    icons: "Solo ícono",
    text: "Solo texto",
  };
  let navBarMode = "both";
  const navBarModeSelect = document.getElementById("nav-bar-mode-select");
  const navBarModeSummary = document.getElementById("nav-bar-mode-summary");
  const navSaveBadge = document.getElementById("config-save-badge");
  let navSaveBadgeTimer = null;

  function applyNavBarMode(mode, persist = false) {
    navBarMode = NAV_BAR_MODE_LABELS[mode] ? mode : "both";
    document.body.dataset.navMode = navBarMode;
    if (navBarModeSelect) navBarModeSelect.value = navBarMode;
    if (navBarModeSummary) navBarModeSummary.textContent = NAV_BAR_MODE_LABELS[navBarMode];
    if (persist) {
      try {
        window.localStorage.setItem(NAV_BAR_MODE_KEY, navBarMode);
      } catch (_) {}
      if (navSaveBadge) {
        navSaveBadge.textContent = "Guardado ✓";
        if (navSaveBadgeTimer) window.clearTimeout(navSaveBadgeTimer);
        navSaveBadgeTimer = window.setTimeout(() => {
          navSaveBadge.textContent = "Guardado";
        }, 1400);
      }
    }
  }

  try {
    applyNavBarMode(window.localStorage.getItem(NAV_BAR_MODE_KEY) || "both", false);
  } catch (_) {
    applyNavBarMode("both", false);
  }

  const configAccItems = document.querySelectorAll(".view-config .config-acc-item");
  function collapseAllConfigSections() {
    configAccItems.forEach((item) => {
      item.classList.remove("is-open");
      const head = item.querySelector(".config-acc-head");
      const body = item.querySelector(".config-acc-body");
      if (head) head.setAttribute("aria-expanded", "false");
      if (body) body.hidden = true;
    });
  }
  configAccItems.forEach((item) => {
    const head = item.querySelector(".config-acc-head");
    const body = item.querySelector(".config-acc-body");
    if (!head || !body) return;
    head.addEventListener("click", () => {
      const opening = body.hidden;
      item.classList.toggle("is-open", opening);
      head.setAttribute("aria-expanded", opening ? "true" : "false");
      body.hidden = !opening;
    });
  });

  if (navBarModeSelect) {
    navBarModeSelect.addEventListener("change", () => {
      applyNavBarMode(navBarModeSelect.value, true);
    });
  }

  if (navBackBtn) {
    navBackBtn.addEventListener("click", (e) => {
      if (e.detail !== 0 && document.body.classList.contains("is-piano-view") && navBarMode === "both") {
        const rect = navBackBtn.getBoundingClientRect();
        const relY = (e.clientY - rect.top) / rect.height;
        if (relY < 0.3) return;
      }
      const doBack = () => {
        if (activePlayModule && MODULE_BACK_MAP[activePlayModule]) {
          const api = MODULE_BACK_MAP[activePlayModule]();
          if (api && api.handleBack && api.handleBack()) return;
        }
        setModulePlayMode(null);
        setActiveTab("modulos");
      };
      if (window.TrinoStars && window.TrinoStars.hasActiveChallenge()) {
        window.TrinoStars.requestExitIfChallenge(doBack);
      } else {
        doBack();
      }
    });
  }

  const MODULO_VIEW_NAMES = new Set([
    "intervals",
    "chords",
    "scales",
    "tuning",
    "singing",
    "singscales",
    "air",
    "airvol",
    "theory",
  ]);
  let lastOpenedModuleTab = null;

  function setActiveTab(tabName) {
    if (window.TrinoStars && window.TrinoStars.hasActiveChallenge()) {
      window.TrinoStars.requestExitIfChallenge(() => setActiveTab(tabName));
      return;
    }
    closeMenu();
    setModulePlayMode(null);
    const activeViewEl = document.querySelector(".view.is-active");
    const prevTab = activeViewEl ? activeViewEl.dataset.view : null;
    if (MODULO_VIEW_NAMES.has(tabName)) {
      lastOpenedModuleTab = tabName;
    }
    const returnModuleToFocus =
      tabName === "modulos"
        ? MODULO_VIEW_NAMES.has(prevTab)
          ? prevTab
          : prevTab === "learn" && lastOpenedModuleTab
            ? lastOpenedModuleTab
            : null
        : null;
    const wasInicio = document.querySelector('.view[data-view="inicio"]').classList.contains("is-active");
    const wasPiano = document.querySelector('.view[data-view="piano"]').classList.contains("is-active");
    navButtons.forEach((btn) => {
      const active =
        btn.dataset.tab === tabName ||
        ((tabName === "intervals" || tabName === "chords" || tabName === "scales" || tabName === "tuning" || tabName === "singing" || tabName === "singscales" || tabName === "air" || tabName === "airvol" || tabName === "theory" || tabName === "learn") &&
          btn.dataset.tab === "modulos");
      btn.classList.toggle("is-active", active);
      if (active) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    views.forEach((view) => {
      view.classList.toggle("is-active", view.dataset.view === tabName);
    });
    document.body.classList.toggle("is-piano-view", tabName === "piano");

    if (tabName === "config") {
      collapseAllConfigSections();
      const cfgView = document.querySelector('.view[data-view="config"]');
      if (cfgView) cfgView.scrollTop = 0;
    }
    if (tabName !== "config") {
      stopRangeDetection();
    }
    if (tabName !== "intervals" && window.TrinoIntervals) {
      window.TrinoIntervals.onLeave();
    }
    if (tabName === "intervals" && window.TrinoIntervals) {
      window.TrinoIntervals.onEnter();
    }
    if (tabName !== "chords" && window.TrinoChords) {
      window.TrinoChords.onLeave();
    }
    if (tabName === "chords" && window.TrinoChords) {
      window.TrinoChords.onEnter();
    }
    if (tabName !== "scales" && window.TrinoScales) {
      window.TrinoScales.onLeave();
    }
    if (tabName === "scales" && window.TrinoScales) {
      window.TrinoScales.onEnter();
    }
    if (tabName !== "tuning" && window.TrinoTuning) {
      window.TrinoTuning.onLeave();
    }
    if (tabName === "tuning" && window.TrinoTuning) {
      window.TrinoTuning.onEnter();
    }
    if (tabName !== "singing" && window.TrinoSinging) {
      window.TrinoSinging.onLeave();
    }
    if (tabName === "singing" && window.TrinoSinging) {
      window.TrinoSinging.onEnter();
    }
    if (tabName !== "singscales" && window.TrinoSingScales) {
      window.TrinoSingScales.onLeave();
    }
    if (tabName === "singscales" && window.TrinoSingScales) {
      window.TrinoSingScales.onEnter();
    }
    if (tabName !== "air" && window.TrinoAir) {
      window.TrinoAir.onLeave();
    }
    if (tabName === "air" && window.TrinoAir) {
      window.TrinoAir.onEnter();
    }
    if (tabName !== "airvol" && window.TrinoAirVol) {
      window.TrinoAirVol.onLeave();
    }
    if (tabName === "airvol" && window.TrinoAirVol) {
      window.TrinoAirVol.onEnter();
    }
    if (tabName !== "learn" && window.TrinoLearn && window.TrinoLearn.onLeave) {
      window.TrinoLearn.onLeave();
    }
    if (tabName === "estadisticas" && window.TrinoIntervals) {
      window.TrinoIntervals.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoChords) {
      window.TrinoChords.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoScales) {
      window.TrinoScales.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoTuning) {
      window.TrinoTuning.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoSinging) {
      window.TrinoSinging.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoSingScales) {
      window.TrinoSingScales.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoAir) {
      window.TrinoAir.renderStats();
    }
    if (tabName === "estadisticas" && window.TrinoAirVol) {
      window.TrinoAirVol.renderStats();
    }
    if (tabName === "modulos" && window.TrinoTutor) {
      window.TrinoTutor.refreshModulosBanner(true);
    }
    if (
      window.TrinoTutor &&
      window.TrinoTutor.syncModuleLevelBadge &&
      (tabName === "intervals" ||
        tabName === "chords" ||
        tabName === "scales" ||
        tabName === "tuning" ||
        tabName === "singing" ||
        tabName === "singscales" ||
        tabName === "air" ||
        tabName === "airvol")
    ) {
      requestAnimationFrame(() => window.TrinoTutor.syncModuleLevelBadge(tabName));
    }
    if (tabName === "tutor" && window.TrinoTutor) {
      window.TrinoTutor.onEnterTutor();
    }
    if (tabName === "perfil" && window.TrinoTutor) {
      window.TrinoTutor.onEnterPerfil();
    }
    if (tabName !== "modulos" && window.TrinoModulos3D && window.TrinoModulos3D.onLeave) {
      window.TrinoModulos3D.onLeave();
    }
    if (tabName === "modulos" && window.TrinoModulos3D) {
      if (returnModuleToFocus && window.TrinoModulos3D.focusModule) {
        window.TrinoModulos3D.focusModule(returnModuleToFocus);
        requestAnimationFrame(() => window.TrinoModulos3D.focusModule(returnModuleToFocus));
      } else if (window.TrinoModulos3D.restoreScroll) {
        window.TrinoModulos3D.restoreScroll();
        requestAnimationFrame(() => window.TrinoModulos3D.restoreScroll());
      } else {
        requestAnimationFrame(() => window.TrinoModulos3D.update());
      }
    }
    if (window.TrinoUsage) {
      window.TrinoUsage.setView(tabName);
    }
    if (tabName === "inicio") {
      cancelRandomFlow();
      finishMicRecording(true);
      releasePianoMic();
      stopActiveVoice();
      openCoverWithShine(wasInicio);
    } else if (tabName === "piano") {
      layoutPiano(true);
      if (!wasPiano && !pianoSoundConfig.hideInstructions) {
        setPianoInfoOpen(true);
      }
    } else {
      cancelRandomFlow();
      finishMicRecording(true);
      if (tabName !== "config") releasePianoMic();
      stopActiveVoice();
    }
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (e.detail !== 0 && document.body.classList.contains("is-piano-view") && navBarMode === "both") {
        const rect = btn.getBoundingClientRect();
        const relY = (e.clientY - rect.top) / rect.height;
        if (relY < 0.3) return;
      }
      setActiveTab(btn.dataset.tab);
    });
  });

  brandHome.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveTab("inicio");
  });

  const openIntervalsBtn = document.getElementById("open-intervals-btn");
  if (openIntervalsBtn) {
    openIntervalsBtn.addEventListener("click", () => setActiveTab("intervals"));
  }

  const openChordsBtn = document.getElementById("open-chords-btn");
  if (openChordsBtn) {
    openChordsBtn.addEventListener("click", () => setActiveTab("chords"));
  }

  const openScalesBtn = document.getElementById("open-scales-btn");
  if (openScalesBtn) {
    openScalesBtn.addEventListener("click", () => setActiveTab("scales"));
  }

  const openTuningBtn = document.getElementById("open-tuning-btn");
  if (openTuningBtn) {
    openTuningBtn.addEventListener("click", () => setActiveTab("tuning"));
  }

  const openSingingBtn = document.getElementById("open-singing-btn");
  if (openSingingBtn) {
    openSingingBtn.addEventListener("click", () => setActiveTab("singing"));
  }

  const openSingScalesBtn = document.getElementById("open-singscales-btn");
  if (openSingScalesBtn) {
    openSingScalesBtn.addEventListener("click", () => setActiveTab("singscales"));
  }

  const openAirBtn = document.getElementById("open-air-btn");
  if (openAirBtn) {
    openAirBtn.addEventListener("click", () => setActiveTab("air"));
  }

  const openAirVolBtn = document.getElementById("open-airvol-btn");
  if (openAirVolBtn) {
    openAirVolBtn.addEventListener("click", () => setActiveTab("airvol"));
  }

  const openTheoryBtn = document.getElementById("open-theory-btn");
  if (openTheoryBtn) {
    openTheoryBtn.addEventListener("click", () => {
      setActiveTab("theory");
      const tb = document.querySelector("#theory-module-root .theory-body");
      if (tb) tb.scrollTop = 0;
    });
  }

  document.querySelectorAll("[data-open-lesson]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-open-lesson");
      if (topic && window.TrinoLearn && window.TrinoLearn.open) {
        window.TrinoLearn.open(topic, "theory");
      }
    });
  });

  /* === MODULOS 3D STACK JS START === */
  (() => {
    const modulosView = document.getElementById("view-modulos");
    if (!modulosView || !modulosView.classList.contains("is-stack-3d")) return;
    const scroller = modulosView.querySelector(".modulos-body");
    const cards = Array.from(modulosView.querySelectorAll(".modulo-card-frame"));
    if (!scroller || !cards.length) return;

    const MODULOS_SCROLL_KEY = "trinoav_modulos_scroll_v1";
    let rafId = null;
    let maxFocusScroll = 0;
    let canPersist = false;
    let savedScrollTop = 0;
    try {
      const rawScroll = Number(window.localStorage.getItem(MODULOS_SCROLL_KEY));
      if (Number.isFinite(rawScroll) && rawScroll > 0) savedScrollTop = Math.round(rawScroll);
    } catch (_) {}

    function persistScroll(val) {
      const rounded = Math.max(0, Math.round(val));
      if (rounded === savedScrollTop) return;
      savedScrollTop = rounded;
      try {
        window.localStorage.setItem(MODULOS_SCROLL_KEY, String(savedScrollTop));
      } catch (_) {}
    }

    function measureStackMetrics() {
      const firstCard = cards[0];
      const secondCard = cards[1];
      const lastCard = cards[cards.length - 1];
      const cardH = Math.max(96, firstCard.offsetHeight);
      const stride = secondCard
        ? Math.max(80, secondCard.offsetTop - firstCard.offsetTop)
        : Math.max(100, cardH + 14);
      maxFocusScroll = (cards.length - 1) * stride;
      const contentEnd = lastCard.offsetTop + lastCard.offsetHeight;
      const exactPadBottom = Math.max(20, Math.round(maxFocusScroll + scroller.clientHeight - contentEnd));
      if (scroller.style.paddingBottom !== `${exactPadBottom}px`) {
        scroller.style.paddingBottom = `${exactPadBottom}px`;
      }
      return { cardH, stride };
    }

    function updateStack() {
      rafId = null;
      if (!modulosView.classList.contains("is-active")) return;

      const { cardH, stride } = measureStackMetrics();
      if (scroller.scrollTop > maxFocusScroll) {
        scroller.scrollTop = maxFocusScroll;
      }
      if (canPersist) {
        persistScroll(scroller.scrollTop);
      }

      const focusIdx = Math.max(0, Math.min(cards.length - 1, scroller.scrollTop / stride));
      // Al bajar más allá del módulo 1, da espacio superior para que la tarjeta anterior se meta detrás sin cortarse
      const focusTopShift = Math.min(1, focusIdx) * (cardH * 0.72);

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const d = i - focusIdx; // 0 = en foco, >0 = debajo, <0 = arriba (retrocediendo detrás)
        const absD = Math.abs(d);

        let visualOffset;
        if (d >= 0) {
          if (d <= 2) {
            // Los 3 módulos más visibles (d=0, 1, 2) bien separados y completamente legibles
            visualOffset = cardH * (1.22 * d - 0.08 * d * d);
          } else {
            // A partir del 4º módulo (d>2) se esconden progresivamente uno detrás del otro (continuidad C1)
            visualOffset = cardH * (2.12 + 1.50 * (1 - Math.exp(-0.60 * (d - 2))));
          }
        } else {
          // Tarjetas superiores se meten progresivamente detrás de la tarjeta en foco
          visualOffset = -cardH * 1.28 * (1 - Math.exp(-0.78 * absD));
        }

        const ty = focusTopShift + visualOffset - d * stride;
        const scale = Math.max(0.84, 1 - absD * 0.03);
        const rotX = d >= 0 ? Math.min(9, d * 1.8) : Math.max(-9, d * 1.8);
        const brightness = Math.max(0.55, 1 - Math.max(0, absD - 0.5) * 0.08);
        const opacity = Math.max(0.42, 1 - Math.max(0, absD - 3) * 0.2);
        const z = Math.round(100 - absD * 10);

        card.style.zIndex = String(z);
        card.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotateX(${rotX.toFixed(1)}deg)`;
        card.style.filter = `brightness(${brightness.toFixed(2)})`;
        card.style.opacity = opacity.toFixed(2);
        card.classList.toggle("is-focus-card", absD < 0.45);
      }
    }

    function scheduleUpdate() {
      if (!rafId) rafId = requestAnimationFrame(updateStack);
    }

    // Arrastre vertical con mouse (sin disparar click accidental al soltar)
    let mouseDown = false;
    let mouseStartY = 0;
    let mouseStartScroll = 0;
    let mouseDragged = false;
    let suppressClickUntil = 0;

    scroller.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      mouseDown = true;
      mouseDragged = false;
      mouseStartY = e.clientY;
      mouseStartScroll = scroller.scrollTop;
      scroller.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!mouseDown) return;
      const dy = e.clientY - mouseStartY;
      if (!mouseDragged && Math.abs(dy) > 5) {
        mouseDragged = true;
      }
      if (mouseDragged) {
        e.preventDefault();
        const nextScroll = mouseStartScroll - dy * 1.15;
        scroller.scrollTop = Math.max(0, maxFocusScroll > 0 ? Math.min(maxFocusScroll, nextScroll) : nextScroll);
        scheduleUpdate();
      }
    });

    window.addEventListener("mouseup", () => {
      if (!mouseDown) return;
      mouseDown = false;
      scroller.classList.remove("is-dragging");
      if (mouseDragged) {
        suppressClickUntil = Date.now() + 260;
      }
      mouseDragged = false;
    });

    scroller.addEventListener("click", (e) => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    function restoreScroll() {
      if (!modulosView.classList.contains("is-active")) return;
      canPersist = false;
      measureStackMetrics();
      scroller.scrollTop = Math.max(0, Math.min(maxFocusScroll, savedScrollTop));
      updateStack();
      canPersist = true;
    }

    function focusModule(moduleName) {
      if (!moduleName || !modulosView.classList.contains("is-active")) return;
      const idx = cards.findIndex((c) => c.classList.contains(`modulo-card--${moduleName}`));
      if (idx < 0) {
        restoreScroll();
        return;
      }
      canPersist = false;
      const { stride } = measureStackMetrics();
      const target = Math.max(0, Math.min(maxFocusScroll, Math.round(idx * stride)));
      scroller.scrollTop = target;
      persistScroll(target);
      updateStack();
      canPersist = true;
    }

    function onLeave() {
      canPersist = false;
    }

    scroller.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.TrinoModulos3D = { update: updateStack, focusModule, restoreScroll, onLeave };
    if (modulosView.classList.contains("is-active")) {
      restoreScroll();
    }
  })();
  /* === MODULOS 3D STACK JS END === */

  /* ==================== CARRUSEL CIRCULAR (INICIO) ==================== */
  const carousel = document.getElementById("inicio-carousel");
  const track = document.getElementById("carousel-track");
  const dotsContainer = document.getElementById("carousel-dots");
  const realSlides = Array.from(track.children);
  const totalSlides = realSlides.length;
  const coverSlide = realSlides[0];

  function triggerCoverShine() {
    coverSlide.classList.remove("is-shining");
    void coverSlide.offsetWidth;
    coverSlide.classList.add("is-shining");
  }

  coverSlide.addEventListener("animationend", () => {
    coverSlide.classList.remove("is-shining");
  });

  function openCoverWithShine(animateIfDifferentSlide) {
    normalizeLoopBoundary();
    const onCover = getRealIndex(trackIndex) === 0;
    if (!onCover) {
      trackIndex = 1;
      applyTransform(0, animateIfDifferentSlide);
      updateDots();
    }
    triggerCoverShine();
  }

  // Clonar último al inicio y primero al final para bucle circular continuo
  const firstClone = realSlides[0].cloneNode(true);
  const lastClone = realSlides[totalSlides - 1].cloneNode(true);
  firstClone.setAttribute("aria-hidden", "true");
  lastClone.setAttribute("aria-hidden", "true");
  track.appendChild(firstClone);
  track.insertBefore(lastClone, realSlides[0]);

  // trackIndex: 1..totalSlides son reales; 0 es clone del último; totalSlides+1 es clone del primero
  let trackIndex = 1;
  let isDragging = false;
  let axisLock = null;
  let startX = 0;
  let startY = 0;
  let deltaX = 0;

  // Crear indicadores de círculo
  const dots = realSlides.map((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Ir a página ${idx + 1}`);
    dot.addEventListener("click", () => goToRealSlide(idx));
    dotsContainer.appendChild(dot);
    return dot;
  });

  function getRealIndex(idx) {
    return ((idx - 1) % totalSlides + totalSlides) % totalSlides;
  }

  function updateDots() {
    const realIdx = getRealIndex(trackIndex);
    dots.forEach((dot, i) => {
      const active = i === realIdx;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });

    const isDark = realSlides[realIdx].dataset.dark === "true";
    dotsContainer.classList.toggle("is-on-dark", isDark);
  }

  function applyTransform(offsetPx = 0, animate = false) {
    track.classList.toggle("is-animating", animate);
    const basePercent = -trackIndex * 100;
    track.style.transform = `translate3d(calc(${basePercent}% + ${offsetPx}px), 0, 0)`;
  }

  function normalizeLoopBoundary() {
    if (trackIndex === 0) {
      trackIndex = totalSlides;
      applyTransform(0, false);
    } else if (trackIndex === totalSlides + 1) {
      trackIndex = 1;
      applyTransform(0, false);
    }
  }

  function goToTrackIndex(nextIndex) {
    trackIndex = nextIndex;
    applyTransform(0, true);
    updateDots();
  }

  function goToRealSlide(realIdx) {
    normalizeLoopBoundary();
    goToTrackIndex(realIdx + 1);
  }

  track.addEventListener("transitionend", normalizeLoopBoundary);

  function onDragStart(clientX, clientY) {
    normalizeLoopBoundary();
    isDragging = true;
    axisLock = null;
    startX = clientX;
    startY = clientY;
    deltaX = 0;
    track.classList.remove("is-animating");
  }

  function onDragMove(clientX, clientY, preventDefaultFn) {
    if (!isDragging) return;
    const dx = clientX - startX;
    const dy = clientY - startY;

    if (!axisLock) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axisLock = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }

    if (axisLock === "x") {
      if (preventDefaultFn) preventDefaultFn();
      deltaX = dx;
      applyTransform(deltaX, false);
    }
  }

  function onDragEnd() {
    if (!isDragging) return;
    isDragging = false;

    if (axisLock !== "x") {
      axisLock = null;
      return;
    }

    const threshold = Math.min(carousel.clientWidth * 0.18, 70);
    if (deltaX <= -threshold) {
      goToTrackIndex(trackIndex + 1);
    } else if (deltaX >= threshold) {
      goToTrackIndex(trackIndex - 1);
    } else {
      applyTransform(0, true);
    }

    deltaX = 0;
    axisLock = null;
  }

  // Soporte táctil (celular)
  carousel.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      onDragStart(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );

  carousel.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      onDragMove(e.touches[0].clientX, e.touches[0].clientY, () => e.preventDefault());
    },
    { passive: false }
  );

  carousel.addEventListener("touchend", onDragEnd);
  carousel.addEventListener("touchcancel", onDragEnd);

  // Soporte arrastre con mouse (escritorio)
  carousel.addEventListener("mousedown", (e) => {
    if (e.button !== 0 || e.target.closest(".carousel-dots")) return;
    onDragStart(e.clientX, e.clientY);
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    onDragMove(e.clientX, e.clientY);
  });

  window.addEventListener("mouseup", onDragEnd);

  // Posición inicial en Página 1 (portada) con brillo diagonal
  applyTransform(0, false);
  updateDots();
  requestAnimationFrame(() => triggerCoverShine());

  /* ==================== PIANO (C2 A C6) + PARTITURA ==================== */
  const pianoViewport = document.getElementById("piano-viewport");
  const pianoKeysEl = document.getElementById("piano-keys");
  const pianoPrevBtn = document.getElementById("piano-prev");
  const pianoNextBtn = document.getElementById("piano-next");
  const pianoRangeLabel = document.getElementById("piano-range-label");
  const pianoRangeThumb = document.getElementById("piano-range-thumb");
  const pianoActiveNoteEl = document.getElementById("piano-active-note");
  const staffGradeBadgeEl = document.getElementById("staff-grade-badge");
  const staffPlayRecBtn = document.getElementById("staff-play-rec-btn");
  const staffPlayheadLine = document.getElementById("staff-playhead-line");
  const staffTargetLayer = document.getElementById("staff-target-layer");
  const staffPitchLayer = document.getElementById("staff-pitch-layer");
  const pitchFeedbackEl = document.getElementById("pitch-feedback");
  const randomNoteBtn = document.getElementById("random-note-btn");
  const pianoViewEl = document.getElementById("view-piano");
  const pianoInfoBtn = document.getElementById("piano-info-btn");
  const pianoInfoStartBtn = document.getElementById("piano-info-start-btn");
  let currentTargetNote = null;
  const pianoSettingsBtn = document.getElementById("piano-settings-btn");
  const pianoSettingsModal = document.getElementById("piano-settings-modal");
  const pianoModalClose = document.getElementById("piano-modal-close");
  const pianoModalDone = document.getElementById("piano-modal-done");
  const pianoTestSoundBtn = document.getElementById("piano-test-sound");
  const pianoTimbreBtns = document.querySelectorAll(".piano-timbre-btn[data-timbre]");
  const pianoVolSlider = document.getElementById("piano-vol-slider");
  const pianoVolValue = document.getElementById("piano-vol-value");
  const pianoAutoRecCheck = document.getElementById("piano-autorec-check");
  const pianoIntroHideCheck = document.getElementById("piano-intro-hide");
  const pianoSetHideCheck = document.getElementById("piano-set-hide-instructions");
  const PIANO_HIDE_INTRO_KEY = "trinoav_piano_hide_intro_v1";

  let savedHidePianoIntro = false;
  try {
    savedHidePianoIntro = window.localStorage.getItem(PIANO_HIDE_INTRO_KEY) === "1";
  } catch (_) {}

  const pianoSoundConfig = {
    timbre: "piano",
    volume: 0.8,
    autoRecordOnRelease: false,
    hideInstructions: savedHidePianoIntro,
  };

  function syncPianoHideIntroUI() {
    if (pianoIntroHideCheck) pianoIntroHideCheck.checked = pianoSoundConfig.hideInstructions;
    if (pianoSetHideCheck) pianoSetHideCheck.checked = pianoSoundConfig.hideInstructions;
  }

  function setPianoHideInstructions(hide) {
    pianoSoundConfig.hideInstructions = Boolean(hide);
    try {
      window.localStorage.setItem(PIANO_HIDE_INTRO_KEY, pianoSoundConfig.hideInstructions ? "1" : "0");
    } catch (_) {}
    syncPianoHideIntroUI();
  }

  syncPianoHideIntroUI();
  if (pianoIntroHideCheck) {
    pianoIntroHideCheck.addEventListener("change", () => setPianoHideInstructions(pianoIntroHideCheck.checked));
  }
  if (pianoSetHideCheck) {
    pianoSetHideCheck.addEventListener("change", () => setPianoHideInstructions(pianoSetHideCheck.checked));
  }

  function setPianoInfoOpen(open) {
    if (open) {
      cancelRandomFlow();
      finishMicRecording(true);
      stopActiveVoice();
      setPianoModalOpen(false);
    }
    pianoViewEl.classList.toggle("is-info-open", open);
    pianoInfoBtn.setAttribute("aria-expanded", String(open));
  }

  pianoInfoBtn.addEventListener("click", () => {
    setPianoInfoOpen(!pianoViewEl.classList.contains("is-info-open"));
  });
  pianoInfoStartBtn.addEventListener("click", () => setPianoInfoOpen(false));
  const pianoLearnStaffBtn = document.getElementById("piano-learn-staff-btn");
  const pianoLearnKeysBtn = document.getElementById("piano-learn-keys-btn");
  if (pianoLearnStaffBtn) {
    pianoLearnStaffBtn.addEventListener("click", () => {
      setPianoInfoOpen(false);
      if (window.TrinoLearn && window.TrinoLearn.open) {
        window.TrinoLearn.open("staff", "piano");
      }
    });
  }
  if (pianoLearnKeysBtn) {
    pianoLearnKeysBtn.addEventListener("click", () => {
      setPianoInfoOpen(false);
      if (window.TrinoLearn && window.TrinoLearn.open) {
        window.TrinoLearn.open("piano_keys", "piano");
      }
    });
  }

  function setPianoModalOpen(open) {
    if (open) setPianoInfoOpen(false);
    if (!open) clearTestSequence();
    pianoSettingsModal.classList.toggle("is-open", open);
    pianoSettingsBtn.setAttribute("aria-expanded", String(open));
  }

  pianoSettingsBtn.addEventListener("click", () => {
    setPianoModalOpen(!pianoSettingsModal.classList.contains("is-open"));
  });
  pianoModalClose.addEventListener("click", () => setPianoModalOpen(false));
  pianoModalDone.addEventListener("click", () => setPianoModalOpen(false));
  pianoSettingsModal.addEventListener("click", (e) => {
    if (e.target === pianoSettingsModal) setPianoModalOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pianoSettingsModal.classList.contains("is-open")) {
      setPianoModalOpen(false);
    }
  });

  pianoTimbreBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      pianoSoundConfig.timbre = btn.dataset.timbre;
      pianoTimbreBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  pianoVolSlider.addEventListener("input", () => {
    pianoSoundConfig.volume = Number(pianoVolSlider.value) / 100;
    pianoVolValue.textContent = `${pianoVolSlider.value}%`;
  });

  pianoAutoRecCheck.addEventListener("change", () => {
    pianoSoundConfig.autoRecordOnRelease = pianoAutoRecCheck.checked;
  });

  let testTimers = [];
  const TEST_NOTES = [55, 59, 62, 67]; // G3, B3, D4, G4

  function clearTestSequence() {
    testTimers.forEach((id) => window.clearTimeout(id));
    testTimers = [];
    stopActiveVoice();
  }

  pianoTestSoundBtn.addEventListener("click", () => {
    pianoTestSoundBtn.classList.remove("is-flashing");
    void pianoTestSoundBtn.offsetWidth;
    pianoTestSoundBtn.classList.add("is-flashing");
    clearTestSequence();
    const stepMs = 520;

    // Una a una: G3, B3, D4, G4
    TEST_NOTES.forEach((midi, idx) => {
      testTimers.push(
        window.setTimeout(() => {
          const v = createPianoVoice(midi, 1);
          if (v) {
            testTimers.push(window.setTimeout(() => v.stop(), stepMs - 40));
          }
        }, idx * stepMs)
      );
    });

    // Luego las 4 juntas durante 2 segundos
    const chordStart = TEST_NOTES.length * stepMs + 140;
    testTimers.push(
      window.setTimeout(() => {
        const chordVoices = TEST_NOTES.map((midi) => createPianoVoice(midi, 0.45)).filter(Boolean);
        testTimers.push(
          window.setTimeout(() => {
            chordVoices.forEach((v) => v.stop());
          }, 2000)
        );
      }, chordStart)
    );
  });

  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const DIATONIC_INDEX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const MIDI_MIN = 36; // C2
  const MIDI_MAX = 84; // C6
  const VISIBLE_WHITE_KEYS = 8; // 8 teclas blancas + 5 negras = 13 notas (1 octava completa)

  const whiteKeys = [];
  const blackKeys = [];
  let whiteKeyWidth = 0;
  let pianoInitialized = false;
  let audioCtx = null;
  const activeVoices = new Set();

  function ensureAudioContext() {
    if (window.TrinoAudio && window.TrinoAudio.getContext) {
      audioCtx = window.TrinoAudio.getContext();
      return audioCtx;
    }
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  let lastRecordingPcm = null;
  let lastRecordingSampleRate = 44100;
  let lastRecordingAnalysis = null;
  let activePlaybackZone = null;
  let lastRecordingXStart = 92;
  let lastRecordingXEnd = 350;
  let recordingPlaybackSource = null;
  let recordingPlayheadRaf = null;
  let staffNotePreviewVoice = null;
  let staffNotePreviewTimer = null;

  function hideRecordingPlayhead() {
    if (recordingPlayheadRaf) {
      cancelAnimationFrame(recordingPlayheadRaf);
      recordingPlayheadRaf = null;
    }
    if (staffPlayheadLine) {
      staffPlayheadLine.style.display = "none";
    }
  }

  function stopStaffNotePreview() {
    if (staffNotePreviewTimer) {
      window.clearTimeout(staffNotePreviewTimer);
      staffNotePreviewTimer = null;
    }
    if (staffNotePreviewVoice) {
      try { staffNotePreviewVoice.stop(); } catch (_) {}
      staffNotePreviewVoice = null;
    }
  }

  function clearZonePlayingUI() {
    if (!pitchFeedbackEl) return;
    pitchFeedbackEl.querySelectorAll(".pf-zone-btn.is-playing").forEach((b) => {
      b.classList.remove("is-playing");
    });
  }

  function stopRecordingPlayback() {
    hideRecordingPlayhead();
    if (recordingPlaybackSource) {
      try {
        recordingPlaybackSource.onended = null;
        recordingPlaybackSource.stop();
      } catch (_) {}
      recordingPlaybackSource = null;
    }
    activePlaybackZone = null;
    clearZonePlayingUI();
    if (staffPlayRecBtn) {
      staffPlayRecBtn.classList.remove("is-playing");
      staffPlayRecBtn.setAttribute("aria-label", "Reproducir grabación");
    }
  }

  function clearLastRecording() {
    stopRecordingPlayback();
    lastRecordingPcm = null;
    lastRecordingAnalysis = null;
    if (staffPlayRecBtn) {
      staffPlayRecBtn.hidden = true;
    }
  }

  function buildZoneMask(totalSamples, sampleRate, centsArr, zoneKey) {
    const rawMask = new Float32Array(totalSamples);
    const totalFrames = centsArr.length;
    if (!totalFrames) return rawMask;
    let anyMatch = false;
    for (let f = 0; f < totalFrames; f++) {
      const c = centsArr[f];
      if (c === null) continue;
      const absC = Math.abs(c);
      const hit =
        zoneKey === "ok"
          ? absC <= 40
          : zoneKey === "regular"
            ? absC > 40 && absC <= 80
            : absC > 80;
      if (!hit) continue;
      anyMatch = true;
      const s0 = Math.max(0, Math.floor((f / totalFrames) * totalSamples));
      const s1 = Math.min(totalSamples, Math.ceil(((f + 1) / totalFrames) * totalSamples));
      for (let s = s0; s < s1; s++) rawMask[s] = 1;
    }
    if (!anyMatch) return rawMask;

    // Suavizado ~10 ms con media móvil para eliminar clics en bordes de cada tramo
    const halfWin = Math.max(1, Math.round(sampleRate * 0.005));
    const winLen = halfWin * 2 + 1;
    const smooth = new Float32Array(totalSamples);
    let acc = 0;
    for (let i = 0; i < Math.min(halfWin, totalSamples); i++) acc += rawMask[i];
    for (let i = 0; i < totalSamples; i++) {
      const addIdx = i + halfWin;
      if (addIdx < totalSamples) acc += rawMask[addIdx];
      const remIdx = i - halfWin - 1;
      if (remIdx >= 0) acc -= rawMask[remIdx];
      smooth[i] = Math.min(1, acc / winLen);
    }
    return smooth;
  }

  function toggleRecordingPlayback(zoneFilter = null) {
    const requestedZone = typeof zoneFilter === "string" ? zoneFilter : null;
    if (recordingPlaybackSource) {
      const wasSame = activePlaybackZone === requestedZone;
      stopRecordingPlayback();
      if (wasSame) return;
    }
    if (!lastRecordingPcm || !lastRecordingPcm.length || micRecording) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    stopStaffNotePreview();
    stopActiveVoice();

    let peak = 0;
    for (let i = 0; i < lastRecordingPcm.length; i++) {
      const a = Math.abs(lastRecordingPcm[i]);
      if (a > peak) peak = a;
    }
    const normGain = peak > 0.005 ? Math.min(4.0, 0.85 / peak) : 1.0;

    const sr = lastRecordingSampleRate || ctx.sampleRate;
    const mask =
      requestedZone && lastRecordingAnalysis && Array.isArray(lastRecordingAnalysis.rectifiedCents)
        ? buildZoneMask(lastRecordingPcm.length, sr, lastRecordingAnalysis.rectifiedCents, requestedZone)
        : null;

    const buf = ctx.createBuffer(1, lastRecordingPcm.length, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < lastRecordingPcm.length; i++) {
      const m = mask ? mask[i] : 1;
      ch[i] = Math.max(-1, Math.min(1, lastRecordingPcm[i] * normGain * m));
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gainNode = ctx.createGain();
    gainNode.gain.value = Math.max(0.2, pianoSoundConfig.volume);
    src.connect(gainNode);
    gainNode.connect(ctx.destination);
    recordingPlaybackSource = src;
    activePlaybackZone = requestedZone;

    if (!requestedZone && staffPlayRecBtn) {
      staffPlayRecBtn.classList.add("is-playing");
      staffPlayRecBtn.setAttribute("aria-label", "Detener grabación");
    } else if (requestedZone && pitchFeedbackEl) {
      const btn = pitchFeedbackEl.querySelector(`.pf-zone-btn[data-zone="${requestedZone}"]`);
      if (btn) btn.classList.add("is-playing");
    }
    src.onended = () => {
      if (recordingPlaybackSource === src) {
        hideRecordingPlayhead();
        recordingPlaybackSource = null;
        activePlaybackZone = null;
        clearZonePlayingUI();
        if (staffPlayRecBtn) {
          staffPlayRecBtn.classList.remove("is-playing");
          staffPlayRecBtn.setAttribute("aria-label", "Reproducir grabación");
        }
      }
    };
    const playbackStartCtxTime = ctx.currentTime;
    const playbackDuration = buf.duration;
    src.start(0);

    if (staffPlayheadLine && playbackDuration > 0) {
      staffPlayheadLine.setAttribute("x1", String(lastRecordingXStart));
      staffPlayheadLine.setAttribute("x2", String(lastRecordingXStart));
      staffPlayheadLine.style.display = "";
      const tickPlayhead = () => {
        if (recordingPlaybackSource !== src) return;
        const elapsed = Math.max(0, ctx.currentTime - playbackStartCtxTime);
        const ratio = Math.min(1, elapsed / playbackDuration);
        const x = lastRecordingXStart + ratio * (lastRecordingXEnd - lastRecordingXStart);
        const xStr = x.toFixed(1);
        staffPlayheadLine.setAttribute("x1", xStr);
        staffPlayheadLine.setAttribute("x2", xStr);
        if (ratio < 1) {
          recordingPlayheadRaf = requestAnimationFrame(tickPlayhead);
        } else {
          recordingPlayheadRaf = null;
        }
      };
      recordingPlayheadRaf = requestAnimationFrame(tickPlayhead);
    }
  }

  function playStaffTargetNote() {
    if (!currentTargetNote || micRecording) return;
    stopRecordingPlayback();
    stopStaffNotePreview();
    stopActiveVoice();
    staffNotePreviewVoice = startPianoVoice(currentTargetNote.midi);
    staffNotePreviewTimer = window.setTimeout(() => {
      staffNotePreviewTimer = null;
      if (staffNotePreviewVoice) {
        try { staffNotePreviewVoice.stop(); } catch (_) {}
        staffNotePreviewVoice = null;
      }
    }, 850);
  }

  if (staffPlayRecBtn) {
    staffPlayRecBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleRecordingPlayback();
    });
  }

  function stopActiveVoice() {
    stopStaffNotePreview();
    stopRecordingPlayback();
    activeVoices.forEach((v) => v.stop());
    activeVoices.clear();
  }

  function createPianoVoice(midi, gainScale = 1) {
    const ctx = ensureAudioContext();
    if (!ctx) return null;

    const now = ctx.currentTime;
    const isPianoTimbre = pianoSoundConfig.timbre === "piano";
    const maxHold = isPianoTimbre ? 4.0 : 10.0;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const peakGain = 0.36 * pianoSoundConfig.volume * gainScale;

    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    const gain3 = ctx.createGain();

    if (pianoSoundConfig.timbre === "electric") {
      osc1.type = "sine";
      osc2.type = "triangle";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 4, now);
      gain2.gain.setValueAtTime(0.24, now);
      gain2.gain.exponentialRampToValueAtTime(0.04, now + 0.8);
      gain3.gain.setValueAtTime(0.12, now);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      filter.frequency.setValueAtTime(Math.min(freq * 7, 5600), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 420), now + 1.1);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(peakGain, now + 0.005);
      master.gain.exponentialRampToValueAtTime(peakGain * 0.45, now + 0.45);
      master.gain.exponentialRampToValueAtTime(peakGain * 0.16, now + maxHold);
    } else if (pianoSoundConfig.timbre === "organ") {
      osc1.type = "triangle";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.32, now);
      gain3.gain.setValueAtTime(0.16, now);
      filter.frequency.setValueAtTime(Math.min(freq * 5, 4200), now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(peakGain * 0.85, now + 0.02);
      master.gain.setValueAtTime(peakGain * 0.8, now + maxHold);
    } else if (pianoSoundConfig.timbre === "pure") {
      osc1.type = "sine";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.0001, now);
      gain3.gain.setValueAtTime(0.0001, now);
      filter.frequency.setValueAtTime(8000, now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(peakGain * 0.9, now + 0.012);
      master.gain.setValueAtTime(peakGain * 0.85, now + maxHold);
    } else {
      // Piano: desvanecimiento progresivo en 4 segundos mientras se mantiene pulsada
      osc1.type = "triangle";
      osc2.type = "sine";
      osc3.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc3.frequency.setValueAtTime(freq * 3, now);
      gain2.gain.setValueAtTime(0.22, now);
      gain2.gain.exponentialRampToValueAtTime(0.005, now + 2.4);
      gain3.gain.setValueAtTime(0.08, now);
      gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      filter.frequency.setValueAtTime(Math.min(freq * 6, 4800), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 280), now + maxHold);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      master.gain.exponentialRampToValueAtTime(peakGain * 0.45, now + 0.55);
      master.gain.exponentialRampToValueAtTime(0.0001, now + maxHold);
    }

    osc1.connect(filter);
    osc2.connect(gain2);
    gain2.connect(filter);
    osc3.connect(gain3);
    gain3.connect(filter);

    filter.connect(master);
    master.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + maxHold + 0.06);
    osc2.stop(now + maxHold + 0.06);
    osc3.stop(now + maxHold + 0.06);

    let stopped = false;
    const voice = {
      stop() {
        if (stopped) return;
        stopped = true;
        activeVoices.delete(voice);
        const t = ctx.currentTime;
        const current = Math.max(master.gain.value, 0.0001);
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(current, t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        try {
          osc1.stop(t + 0.08);
          osc2.stop(t + 0.08);
          osc3.stop(t + 0.08);
        } catch (_) {
          // Osciladores ya detenidos
        }
      },
    };
    activeVoices.add(voice);
    osc1.onended = () => activeVoices.delete(voice);
    return voice;
  }

  function startPianoVoice(midi) {
    clearTestSequence();
    return createPianoVoice(midi, 1);
  }

  function clearPitchFeedback() {
    pitchFeedbackEl.innerHTML = "";
    pitchFeedbackEl.classList.remove("is-visible");
    staffGradeBadgeEl.textContent = "";
    staffGradeBadgeEl.className = "staff-grade-badge";
    staffGradeBadgeEl.style.backgroundColor = "";
  }

  function renderNoteOnStaff(noteObj) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    staffTargetLayer.innerHTML = "";
    staffPitchLayer.innerHTML = "";
    clearPitchFeedback();
    clearLastRecording();
    currentTargetNote = noteObj;

    const stepPx = 5;
    const noteX = 72;
    const diatonicAbs = noteObj.octave * 7 + DIATONIC_INDEX[noteObj.letter];
    const isTreble = noteObj.midi >= 60; // C4 y superiores en llave de sol; B3 e inferiores en llave de fa

    // Referencias: E4 (abs 30) en y=88 (sol) | G2 (abs 18) en y=168 (fa)
    const noteY = isTreble
      ? 88 - (diatonicAbs - 30) * stepPx
      : 168 - (diatonicAbs - 18) * stepPx;

    function addSvgEl(tag, attrs) {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      staffTargetLayer.appendChild(el);
    }

    // Línea guía punteada hacia la derecha a la altura exacta de la nota objetivo
    addSvgEl("line", {
      x1: noteX + 12,
      y1: noteY,
      x2: 354,
      y2: noteY,
      stroke: "rgba(0, 0, 0, 0.34)",
      "stroke-width": "1",
      "stroke-dasharray": "3 3",
    });

    // Líneas adicionales cuando la nota sale del pentagrama
    if (isTreble) {
      if (noteY <= 38) {
        for (let ly = 38; ly >= noteY; ly -= 10) {
          addSvgEl("line", { x1: noteX - 11, y1: ly, x2: noteX + 11, y2: ly, stroke: "#000000", "stroke-width": "1.2" });
        }
      } else if (noteY >= 98) {
        for (let ly = 98; ly <= noteY; ly += 10) {
          addSvgEl("line", { x1: noteX - 11, y1: ly, x2: noteX + 11, y2: ly, stroke: "#000000", "stroke-width": "1.2" });
        }
      }
    } else {
      if (noteY >= 178) {
        for (let ly = 178; ly <= noteY; ly += 10) {
          addSvgEl("line", { x1: noteX - 11, y1: ly, x2: noteX + 11, y2: ly, stroke: "#000000", "stroke-width": "1.2" });
        }
      } else if (noteY <= 118) {
        for (let ly = 118; ly >= noteY; ly -= 10) {
          addSvgEl("line", { x1: noteX - 11, y1: ly, x2: noteX + 11, y2: ly, stroke: "#000000", "stroke-width": "1.2" });
        }
      }
    }

    // Alteración sostenido (#) para teclas negras
    if (noteObj.isSharp) {
      const sx = noteX - 16;
      addSvgEl("line", { x1: sx - 2.2, y1: noteY - 8, x2: sx - 2.2, y2: noteY + 8, stroke: "#000000", "stroke-width": "1.3" });
      addSvgEl("line", { x1: sx + 2.2, y1: noteY - 9, x2: sx + 2.2, y2: noteY + 7, stroke: "#000000", "stroke-width": "1.3" });
      addSvgEl("line", { x1: sx - 5.2, y1: noteY - 2, x2: sx + 5.2, y2: noteY - 4.2, stroke: "#000000", "stroke-width": "1.9" });
      addSvgEl("line", { x1: sx - 5.2, y1: noteY + 3.8, x2: sx + 5.2, y2: noteY + 1.6, stroke: "#000000", "stroke-width": "1.9" });
    }

    // Cabeza de nota negra (óvalo negro inclinado)
    addSvgEl("ellipse", {
      cx: noteX,
      cy: noteY,
      rx: 6.2,
      ry: 4.5,
      fill: "#000000",
      transform: `rotate(-18 ${noteX} ${noteY})`,
    });

    // Plica de la nota negra (arriba o abajo según línea central de cada llave)
    const midLineY = isTreble ? 68 : 148;
    const stemDown = noteY <= midLineY;
    const stemX = stemDown ? noteX - 5.4 : noteX + 5.4;
    const stemY2 = stemDown ? noteY + 33 : noteY - 33;
    addSvgEl("line", {
      x1: stemX,
      y1: noteY,
      x2: stemX,
      y2: stemY2,
      stroke: "#000000",
      "stroke-width": "1.6",
    });

    // Zona táctil sobre la nota del pentagrama para volver a escucharla
    const hitTop = Math.min(noteY, stemY2) - 10;
    const hitHeight = Math.abs(stemY2 - noteY) + 20;
    const hitEl = document.createElementNS(SVG_NS, "rect");
    hitEl.setAttribute("x", String(noteX - 24));
    hitEl.setAttribute("y", String(hitTop));
    hitEl.setAttribute("width", "42");
    hitEl.setAttribute("height", String(hitHeight));
    hitEl.setAttribute("fill", "transparent");
    hitEl.setAttribute("stroke", "none");
    hitEl.setAttribute("class", "staff-note-hit");
    hitEl.setAttribute("aria-label", `Escuchar nota ${noteObj.label}`);
    hitEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      e.stopPropagation();
      playStaffTargetNote();
    });
    staffTargetLayer.appendChild(hitEl);

    pianoActiveNoteEl.textContent = noteObj.label;
  }

  // Construir teclado completo de C2 (36) a C6 (84)
  let whiteIndexCounter = 0;
  for (let midi = MIDI_MIN; midi <= MIDI_MAX; midi++) {
    const pitch = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    const name = NOTE_NAMES[pitch];
    const isSharp = name.includes("#");
    const noteObj = {
      midi,
      letter: name[0],
      octave,
      isSharp,
      label: `${name}${octave}`,
    };

    const keyEl = document.createElement("div");
    keyEl.setAttribute("role", "button");
    keyEl.setAttribute("aria-label", noteObj.label);
    keyEl.dataset.midi = String(midi);

    const labelEl = document.createElement("span");
    labelEl.className = "key-label";
    labelEl.textContent = noteObj.label;
    keyEl.appendChild(labelEl);

    if (!isSharp) {
      keyEl.className = "piano-key-white";
      noteObj.whiteIndex = whiteIndexCounter;
      noteObj.el = keyEl;
      whiteKeys.push(noteObj);
      pianoKeysEl.appendChild(keyEl);
      whiteIndexCounter++;
    } else {
      keyEl.className = "piano-key-black";
      noteObj.afterWhiteIndex = whiteIndexCounter;
      noteObj.el = keyEl;
      blackKeys.push(noteObj);
      pianoKeysEl.appendChild(keyEl);
    }
  }

  const noteByMidi = new Map([...whiteKeys, ...blackKeys].map((n) => [n.midi, n]));

  function updatePianoRangeUI() {
    if (!whiteKeyWidth) return;
    const maxScroll = Math.max(0, pianoViewport.scrollWidth - pianoViewport.clientWidth);
    const sl = pianoViewport.scrollLeft;

    const firstIdx = Math.max(0, Math.min(whiteKeys.length - VISIBLE_WHITE_KEYS, Math.round(sl / whiteKeyWidth)));
    const lastIdx = Math.min(whiteKeys.length - 1, firstIdx + VISIBLE_WHITE_KEYS - 1);
    pianoRangeLabel.textContent = `${whiteKeys[firstIdx].label} — ${whiteKeys[lastIdx].label}`;

    const thumbWidthPct = (pianoViewport.clientWidth / pianoViewport.scrollWidth) * 100;
    const thumbLeftPct = maxScroll > 0 ? (sl / pianoViewport.scrollWidth) * 100 : 0;
    pianoRangeThumb.style.width = `${thumbWidthPct}%`;
    pianoRangeThumb.style.left = `${thumbLeftPct}%`;

    pianoPrevBtn.disabled = sl <= 2;
    pianoNextBtn.disabled = sl >= maxScroll - 2;
  }

  function layoutPiano(preserveScroll = false) {
    const vw = pianoViewport.clientWidth;
    if (!vw) return;

    const prevRatio =
      preserveScroll && pianoViewport.scrollWidth > vw
        ? pianoViewport.scrollLeft / (pianoViewport.scrollWidth - vw)
        : null;

    whiteKeyWidth = vw / VISIBLE_WHITE_KEYS;
    const blackKeyWidth = whiteKeyWidth * 0.62;
    const totalWidth = whiteKeys.length * whiteKeyWidth;
    pianoKeysEl.style.width = `${totalWidth}px`;

    whiteKeys.forEach((k) => {
      k.el.style.width = `${whiteKeyWidth}px`;
    });

    blackKeys.forEach((k) => {
      k.el.style.width = `${blackKeyWidth}px`;
      k.el.style.left = `${k.afterWhiteIndex * whiteKeyWidth - blackKeyWidth / 2}px`;
    });

    if (!pianoInitialized) {
      // Posición inicial en la octava central C4 — C5 (índice blanco 14)
      pianoViewport.scrollLeft = 14 * whiteKeyWidth;
      pianoInitialized = true;
    } else if (prevRatio !== null) {
      pianoViewport.scrollLeft = prevRatio * Math.max(0, totalWidth - vw);
    }

    updatePianoRangeUI();
  }

  function scrollPianoByOctave(direction) {
    if (!whiteKeyWidth) return;
    const step = 7 * whiteKeyWidth; // 1 octava (ej. C4-C5 -> C3-C4 o C5-C6)
    const target = Math.max(
      0,
      Math.min(pianoViewport.scrollWidth - pianoViewport.clientWidth, pianoViewport.scrollLeft + direction * step)
    );
    pianoViewport.scrollTo({ left: target, behavior: "smooth" });
  }

  pianoPrevBtn.addEventListener("click", () => scrollPianoByOctave(-1));
  pianoNextBtn.addEventListener("click", () => scrollPianoByOctave(1));
  pianoViewport.addEventListener("scroll", updatePianoRangeUI, { passive: true });
  window.addEventListener("resize", () => layoutPiano(true));

  // Tocar tecla + arrastrar teclado horizontalmente (táctil y mouse)
  let pianoPointerId = null;
  let pianoStartX = 0;
  let pianoStartScroll = 0;
  let pianoDragged = false;
  let pianoKeyTriggered = false;
  let pianoPressedEl = null;

  function clearPressedKey() {
    if (pianoPressedEl) {
      pianoPressedEl.classList.remove("is-pressed");
      pianoPressedEl = null;
    }
  }

  function triggerPianoKey(el) {
    const midi = Number(el.dataset.midi);
    const noteObj = noteByMidi.get(midi);
    if (!noteObj) return;
    cancelRandomFlow();
    finishMicRecording(true);
    startPianoVoice(midi);
    renderNoteOnStaff(noteObj);
  }

  async function triggerAutoRecordOnRelease() {
    try {
      await ensureMicInput();
    } catch (_) {
      showRecBarMessage("Permiso de micrófono requerido", 2200);
      return;
    }
    if (pianoViewEl.classList.contains("is-info-open")) return;
    launchRecordingCapture(RANDOM_REC_MS, false);
  }

  pianoViewport.addEventListener("pointerdown", (e) => {
    if (pianoViewEl.classList.contains("is-info-open")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const keyEl = e.target.closest("[data-midi]");
    pianoPointerId = e.pointerId;
    pianoStartX = e.clientX;
    pianoStartScroll = pianoViewport.scrollLeft;
    pianoDragged = false;
    pianoKeyTriggered = false;
    clearPressedKey();
    if (keyEl) {
      pianoPressedEl = keyEl;
      pianoPressedEl.classList.add("is-pressed");
      pianoKeyTriggered = true;
      triggerPianoKey(keyEl);
    }
    if (e.pointerType === "mouse") {
      pianoViewport.setPointerCapture(e.pointerId);
    }
  });

  pianoViewport.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pianoPointerId) return;
    const dx = e.clientX - pianoStartX;
    if (Math.abs(dx) > 7) {
      pianoDragged = true;
      pianoKeyTriggered = false;
      clearPressedKey();
      stopActiveVoice();
    }
    if (e.pointerType === "mouse" && pianoDragged) {
      pianoViewport.scrollLeft = pianoStartScroll - dx;
    }
  });

  function endPianoPointer(e) {
    if (e.pointerId !== pianoPointerId) return;
    const shouldAutoRecord = pianoKeyTriggered && !pianoDragged && pianoSoundConfig.autoRecordOnRelease;
    pianoPointerId = null;
    pianoDragged = false;
    pianoKeyTriggered = false;
    clearPressedKey();
    stopActiveVoice();
    if (shouldAutoRecord) {
      triggerAutoRecordOnRelease();
    }
  }

  pianoViewport.addEventListener("pointerup", endPianoPointer);
  pianoViewport.addEventListener("pointercancel", () => {
    pianoPointerId = null;
    pianoDragged = false;
    pianoKeyTriggered = false;
    clearPressedKey();
    stopActiveVoice();
  });

  /* ==================== GRABACIÓN DE VOZ + PITCH TRACK (MÁX 5S) ==================== */
  const micBar = document.getElementById("mic-bar");
  const micBtn = document.getElementById("mic-btn");
  const recProgressBar = document.getElementById("rec-progress-bar");
  const recProgressFill = document.getElementById("rec-progress-fill");
  const recProgressLabel = document.getElementById("rec-progress-label");
  const MIC_START_DELAY_MS = 150;
  const MIC_MAX_MS = 5000;
  const RANDOM_REC_MS = 3000;
  const MIC_HOP_MS = 20;

  const SEMI_TO_DIATONIC = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6];

  let micStream = null;
  let micSource = null;
  let micProcessor = null;
  let micZeroGain = null;
  let micLiveRms = 0;
  let activeMicChunkSink = null;
  let micHolding = false;
  let micRecording = false;
  let micActiveMaxMs = MIC_MAX_MS;
  let micHasTargetAtStart = false;
  let micStartTime = 0;
  let micDelayTimer = null;
  let micRafId = null;
  let micHideTimer = null;
  let randomFlowTimers = [];
  let randomFlowActive = false;
  let micLevelSmooth = 0;
  let recordedChunks = [];

  function cancelRandomFlow() {
    randomFlowTimers.forEach((id) => window.clearTimeout(id));
    randomFlowTimers = [];
    randomFlowActive = false;
    randomNoteBtn.classList.remove("is-running");
  }

  function showRecBarMessage(text, durationMs = 1800) {
    if (micHideTimer) window.clearTimeout(micHideTimer);
    clearPitchFeedback();
    recProgressBar.classList.remove("is-warning");
    recProgressBar.classList.add("is-visible");
    recProgressFill.style.width = "0%";
    recProgressLabel.textContent = text;
    if (durationMs > 0) {
      micHideTimer = window.setTimeout(() => {
        recProgressBar.classList.remove("is-visible");
        micHideTimer = null;
      }, durationMs);
    }
  }

  function releasePianoMic() {
    activeMicChunkSink = null;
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
      try { micStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      micStream = null;
    }
  }

  async function ensureMicInput() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("NO_MEDIA_DEVICES");
    }
    const ctx = ensureAudioContext();
    if (!ctx) throw new Error("NO_AUDIO_CTX");

    if (!micStream || micStream.getAudioTracks().every((t) => t.readyState === "ended")) {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (micProcessor) {
        try { micProcessor.disconnect(); } catch (_) { }
      }
      if (micSource) {
        try { micSource.disconnect(); } catch (_) { }
      }
      if (micZeroGain) {
        try { micZeroGain.disconnect(); } catch (_) { }
      }
      micSource = ctx.createMediaStreamSource(micStream);
      micZeroGain = null;
      micProcessor = await window.TrinoMicCapture.attach(ctx, micSource, {
        chunkSize: 2048,
        onChunk: (input) => {
          let sum = 0;
          for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
          micLiveRms = Math.sqrt(sum / input.length);
          if (activeMicChunkSink) {
            activeMicChunkSink(new Float32Array(input));
          }
        },
      });
    }
    return ctx;
  }

  const {
    detectPitchYIN,
    despikeMidiFrames,
    concatPcmChunks,
    extractMidiFramesFromPcm,
    calcMedian,
    calcStdDev,
    midiToNoteLabel,
    GRADE_STYLE,
    MIN_EVAL_VOICED_FRAMES,
    analyzeNotePitch,
  } = window.TrinoPitchEngine;

  function renderPitchFeedbackUI(analysis, targetNoteObj) {
    pitchFeedbackEl.innerHTML = "";
    pitchFeedbackEl.classList.add("is-visible");

    if (analysis.insufficientData || analysis.totalVoiced < MIN_EVAL_VOICED_FRAMES) {
      staffGradeBadgeEl.innerHTML = "";
      staffGradeBadgeEl.className = "staff-grade-badge";
      const p = document.createElement("div");
      p.className = "pf-empty-msg";
      p.textContent =
        analysis.totalVoiced === 0
          ? "Silencio detectado. Inténtalo de nuevo."
          : "Silencio o poca información. Sostén la nota un poco más.";
      pitchFeedbackEl.appendChild(p);
      return;
    }

    // Fila 1: Nota a cantar XX
    const rowNote = document.createElement("div");
    rowNote.className = "pf-row";
    rowNote.innerHTML = `<span>Nota a cantar <strong>${targetNoteObj.label}</strong></span>`;
    pitchFeedbackEl.appendChild(rowNote);

    // Fila 2: Voz: Estable / Vibrato / Irregular
    const rowVoice = document.createElement("div");
    rowVoice.className = "pf-row pf-row--voice";
    let voiceText = "Voz: Análisis insuficiente";
    if (analysis.voiceType === "plana") voiceText = "Voz: Estable";
    else if (analysis.voiceType === "vibrato") voiceText = `Voz: Vibrato (${analysis.vibratoHz.toFixed(1)} Hz)`;
    else if (analysis.voiceType === "inestable") voiceText = "Voz: Irregular";
    rowVoice.textContent = voiceText;
    pitchFeedbackEl.appendChild(rowVoice);

    // Línea separada debajo si se detectó glisando
    if (analysis.glissando) {
      const rowGliss = document.createElement("div");
      rowGliss.className = "pf-row pf-row--voice";
      rowGliss.textContent = "Glisando detectado";
      pitchFeedbackEl.appendChild(rowGliss);
    }

    // Fila 2: Centro tonal (el ícono redondo de calificación va al centro abajo del pentagrama)
    const row2 = document.createElement("div");
    row2.className = "pf-row";
    const gStyle = GRADE_STYLE[analysis.grade];
    const centerPart = analysis.sungNote
      ? `Centro tonal ${analysis.sungNote} ${analysis.tonalCenterLabel}`
      : `Centro tonal ${analysis.tonalCenterLabel}`;

    const centerSpan = document.createElement("span");
    centerSpan.textContent = centerPart;
    row2.appendChild(centerSpan);
    pitchFeedbackEl.appendChild(row2);

    staffGradeBadgeEl.innerHTML = gStyle.svg;
    staffGradeBadgeEl.style.backgroundColor = gStyle.color;
    staffGradeBadgeEl.className = `staff-grade-badge is-visible ${gStyle.lightText ? "staff-grade-badge--light-text" : "staff-grade-badge--dark-text"}`;

    // Fila 3: 3 zonas (ticks agrupados según mediana solo de ticks, regular ≈, fallido ✕)
    const row3 = document.createElement("div");
    row3.className = "pf-row pf-row--zones";
    const okStyle = GRADE_STYLE[analysis.zonePcts.okGradeKey || "aceptable"] || GRADE_STYLE.aceptable;
    const okPct =
      typeof analysis.zonePcts.ok === "number"
        ? analysis.zonePcts.ok
        : (analysis.zonePcts.admirable || 0) + (analysis.zonePcts.bueno || 0) + (analysis.zonePcts.aceptable || 0);
    const zonesOrder = [
      { key: "ok", pct: okPct, style: okStyle, aria: "Reproducir solo tramo verde" },
      { key: "regular", pct: analysis.zonePcts.regular, style: GRADE_STYLE.casi, aria: "Reproducir solo tramo naranja" },
      { key: "fallido", pct: analysis.zonePcts.fallido, style: GRADE_STYLE.malo, aria: "Reproducir solo tramo rojo" },
    ];
    zonesOrder.forEach((z) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pf-zone-item pf-zone-btn";
      btn.dataset.zone = z.key;
      btn.style.color = z.style.color;
      btn.disabled = z.pct <= 0;
      btn.setAttribute("aria-label", `${z.aria} (${z.pct}%)`);
      if (z.pct > 0) btn.title = z.aria;
      btn.innerHTML = `<span class="pf-zone-icon">${z.style.svg}</span><span>${z.pct}%</span>`;
      btn.addEventListener("click", () => {
        if (z.pct > 0) toggleRecordingPlayback(z.key);
      });
      row3.appendChild(btn);
    });
    pitchFeedbackEl.appendChild(row3);
  }

  function midiToContinuousStaffY(midiFloat, useTreble) {
    const clamped = Math.max(35, Math.min(85, midiFloat));
    const baseMidi = Math.floor(clamped);
    const frac = clamped - baseMidi;

    function diatonicAt(m) {
      const oct = Math.floor(m / 12) - 1;
      const semi = ((m % 12) + 12) % 12;
      return oct * 7 + SEMI_TO_DIATONIC[semi];
    }

    const d0 = diatonicAt(baseMidi);
    const d1 = diatonicAt(baseMidi + 1);
    const diatonicAbs = d0 + (d1 - d0) * frac;

    const rawY = useTreble
      ? 88 - (diatonicAbs - 30) * 5
      : 168 - (diatonicAbs - 18) * 5;
    return Math.max(22, Math.min(194, rawY));
  }

  function frameColorByDeviation(midi, targetMidi) {
    if (targetMidi === null) return "#7a7a7a";
    const absDiff = Math.abs(midi - targetMidi);
    if (absDiff <= 0.4) return "#2eb84d"; // verde (<= 40 cents)
    if (absDiff <= 0.8) return "#e09f00"; // amarillo (<= 80 cents)
    return "#dc2626"; // rojo (> 80 cents)
  }

  function renderPitchTrackOnStaff(pcm, sampleRate, targetNoteObj) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    staffPitchLayer.innerHTML = "";
    clearPitchFeedback();

    const hadTarget = Boolean(targetNoteObj);
    const targetMidi = hadTarget ? targetNoteObj.midi : null;

    const framesMidi = extractMidiFramesFromPcm(pcm, sampleRate);
    const voiced = framesMidi.filter((m) => m !== null);

    if (hadTarget) {
      const analysis = analyzeNotePitch(framesMidi, targetMidi);
      lastRecordingAnalysis = analysis;
      renderPitchFeedbackUI(analysis, targetNoteObj);
    } else {
      lastRecordingAnalysis = null;
    }

    if (voiced.length < MIN_EVAL_VOICED_FRAMES) {
      if (!hadTarget) {
        pianoActiveNoteEl.textContent = voiced.length === 0 ? "Silencio" : "Poca información";
      }
      if (voiced.length === 0) return;
    }

    const xStart = hadTarget ? 92 : 54;
    const xEnd = 350;
    const medMidiAll = calcMedian(voiced);
    const useTreble = hadTarget ? targetMidi >= 60 : medMidiAll >= 60;

    function addSvgEl(tag, attrs) {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      staffPitchLayer.appendChild(el);
    }

    // Agrupar segmentos continuos cortando solo en silencios reales (igual que Trino)
    const segments = [];
    let currentSeg = [];
    const totalFrames = framesMidi.length;

    framesMidi.forEach((midi, idx) => {
      if (midi === null) {
        if (currentSeg.length) {
          segments.push(currentSeg);
          currentSeg = [];
        }
        return;
      }
      const x = xStart + (totalFrames > 1 ? idx / (totalFrames - 1) : 0) * (xEnd - xStart);
      const y = midiToContinuousStaffY(midi, useTreble);
      const color = frameColorByDeviation(midi, targetMidi);
      currentSeg.push({ x, y, color });
    });
    if (currentSeg.length) segments.push(currentSeg);

    // Puntos aislados: radio 2.2; tramos seguidos: línea 2.5 coloreada por desviación cruda
    segments.forEach((seg) => {
      if (seg.length === 1) {
        addSvgEl("circle", {
          cx: seg[0].x.toFixed(1),
          cy: seg[0].y.toFixed(1),
          r: "2.2",
          fill: seg[0].color,
        });
        return;
      }
      for (let i = 0; i < seg.length - 1; i++) {
        const p0 = seg[i];
        const p1 = seg[i + 1];
        addSvgEl("line", {
          x1: p0.x.toFixed(1),
          y1: p0.y.toFixed(1),
          x2: p1.x.toFixed(1),
          y2: p1.y.toFixed(1),
          stroke: p1.color,
          "stroke-width": "2.5",
          "stroke-linecap": "round",
        });
      }
    });

    // Si no había nota objetivo, mostrar la nota mediana cantada
    if (!hadTarget) {
      pianoActiveNoteEl.textContent = midiToNoteLabel(Math.round(medMidiAll));
    }
  }

  function updateRecBarLabel(elapsedMs) {
    const secs = (Math.min(elapsedMs, micActiveMaxMs) / 1000).toFixed(1);
    if (micHasTargetAtStart && currentTargetNote) {
      recProgressLabel.textContent = `Canta ${currentTargetNote.label} · ${secs}`;
    } else {
      recProgressLabel.textContent = `Debes indicar qué nota cantarás · ${secs}`;
    }
  }

  function finishMicRecording(discard = false) {
    if (micDelayTimer) {
      window.clearTimeout(micDelayTimer);
      micDelayTimer = null;
    }
    if (micRafId) {
      cancelAnimationFrame(micRafId);
      micRafId = null;
    }

    const wasRecording = micRecording;
    const targetAtStart = micHasTargetAtStart ? currentTargetNote : null;
    const chunksSnapshot = recordedChunks;
    micRecording = false;
    if (window.TrinoUsage && window.TrinoUsage.setPianoRecording) {
      window.TrinoUsage.setPianoRecording(false);
    }
    activeMicChunkSink = null;
    recordedChunks = [];
    micLevelSmooth = 0;
    micBtn.style.setProperty("--mic-level", "0");
    micBar.classList.remove("is-recording");
    recProgressBar.classList.remove("is-visible", "is-warning");
    recProgressFill.style.width = "0%";

    if (wasRecording && !discard && chunksSnapshot.length > 0 && audioCtx) {
      const maxSamples = Math.round((micActiveMaxMs / 1000) * audioCtx.sampleRate);
      const pcm = concatPcmChunks(chunksSnapshot, maxSamples);
      if (pcm.length >= 2048) {
        lastRecordingPcm = pcm;
        lastRecordingSampleRate = audioCtx.sampleRate;
        lastRecordingXStart = targetAtStart ? 92 : 54;
        lastRecordingXEnd = 350;
        if (staffPlayRecBtn) staffPlayRecBtn.hidden = false;
        renderPitchTrackOnStaff(pcm, audioCtx.sampleRate, targetAtStart);
      }
    }
  }

  function tickMicRecording(now) {
    if (!micRecording) return;
    const elapsed = now - micStartTime;
    const ratio = Math.min(1, elapsed / micActiveMaxMs);

    recProgressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    updateRecBarLabel(elapsed);

    const noiseFloor = 0.02;
    const norm = Math.max(0, Math.min(1, (micLiveRms - noiseFloor) / 0.22));
    const targetLevel = 0.05 + Math.pow(norm, 0.9) * 0.95;
    micLevelSmooth = micLevelSmooth * 0.55 + targetLevel * 0.45;
    micBtn.style.setProperty("--mic-level", micLevelSmooth.toFixed(3));

    if (ratio >= 1) {
      finishMicRecording(false);
      if (randomFlowActive) cancelRandomFlow();
      return;
    }
    micRafId = requestAnimationFrame(tickMicRecording);
  }

  function launchRecordingCapture(maxMs, requireHold) {
    staffPitchLayer.innerHTML = "";
    clearPitchFeedback();
    clearLastRecording();
    micActiveMaxMs = maxMs;
    micHasTargetAtStart = Boolean(currentTargetNote);
    micLevelSmooth = 0.05;
    micBtn.style.setProperty("--mic-level", "0.05");
    micBar.classList.add("is-recording");
    recProgressBar.classList.toggle("is-warning", !micHasTargetAtStart);
    recProgressBar.classList.add("is-visible");
    recProgressFill.style.width = "0%";
    updateRecBarLabel(0);

    micDelayTimer = window.setTimeout(() => {
      micDelayTimer = null;
      if (requireHold && !micHolding) return;
      recordedChunks = [];
      micRecording = true;
      if (window.TrinoUsage && window.TrinoUsage.setPianoRecording) {
        window.TrinoUsage.setPianoRecording(true);
      }
      micStartTime = performance.now();
      activeMicChunkSink = (chunk) => {
        if (micRecording) recordedChunks.push(chunk);
      };
      micRafId = requestAnimationFrame(tickMicRecording);
    }, MIC_START_DELAY_MS);
  }

  async function beginMicHold(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    cancelRandomFlow();
    stopActiveVoice();
    micHolding = true;
    if (micHideTimer) {
      window.clearTimeout(micHideTimer);
      micHideTimer = null;
    }
    if (micDelayTimer) {
      window.clearTimeout(micDelayTimer);
      micDelayTimer = null;
    }
    if (micBtn.setPointerCapture) {
      try { micBtn.setPointerCapture(e.pointerId); } catch (_) { }
    }

    try {
      await ensureMicInput();
    } catch (_) {
      micHolding = false;
      showRecBarMessage("Permiso de micrófono requerido", 2200);
      return;
    }

    if (!micHolding) {
      showRecBarMessage("Micrófono listo · Mantén presionado", 1600);
      return;
    }

    launchRecordingCapture(MIC_MAX_MS, true);
  }

  function endMicHold() {
    micHolding = false;
    if (!randomFlowActive) {
      finishMicRecording(false);
    }
  }

  micBtn.addEventListener("pointerdown", beginMicHold);
  micBtn.addEventListener("pointerup", endMicHold);
  micBtn.addEventListener("pointercancel", endMicHold);
  micBtn.addEventListener("contextmenu", (e) => e.preventDefault());

  // Botón "Nota al azar": elige nota del rango vocal, la reproduce de inmediato y graba 3 segundos
  randomNoteBtn.addEventListener("click", async () => {
    cancelRandomFlow();
    finishMicRecording(true);
    stopActiveVoice();

    randomFlowActive = true;
    randomNoteBtn.classList.add("is-running");

    try {
      await ensureMicInput();
    } catch (_) {
      cancelRandomFlow();
      showRecBarMessage("Permiso de micrófono requerido", 2200);
      return;
    }

    if (!randomFlowActive) return;

    // Elegir nota al azar dentro del rango vocal configurado del usuario
    const pool = [];
    for (let m = vocalRange.lowMidi; m <= vocalRange.highMidi; m++) {
      const n = noteByMidi.get(m);
      if (n) pool.push(n);
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    if (whiteKeyWidth && chosen.el) {
      const keyLeft = chosen.el.offsetLeft;
      const keyRight = keyLeft + chosen.el.offsetWidth;
      if (keyLeft < pianoViewport.scrollLeft || keyRight > pianoViewport.scrollLeft + pianoViewport.clientWidth) {
        const targetScroll = Math.max(
          0,
          Math.min(
            pianoViewport.scrollWidth - pianoViewport.clientWidth,
            keyLeft - pianoViewport.clientWidth * 0.45
          )
        );
        pianoViewport.scrollTo({ left: targetScroll, behavior: "smooth" });
      }
    }

    renderNoteOnStaff(chosen);
    showRecBarMessage(`Escucha ${chosen.label}`, 0);
    const v = startPianoVoice(chosen.midi);
    chosen.el.classList.add("is-pressed");

    // Soltar nota tras 900ms e iniciar grabación automática de 3 segundos
    randomFlowTimers.push(
      window.setTimeout(() => {
        chosen.el.classList.remove("is-pressed");
        if (v) v.stop();
        if (!randomFlowActive) return;
        launchRecordingCapture(RANDOM_REC_MS, false);
      }, 900)
    );
  });

  /* ==================== CONFIGURACIÓN: RANGO VOCAL ==================== */
  const SOLFEO_NAMES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const VOCAL_RANGE_STORAGE_KEY = "trinoav_vocal_range_v1";
  const VOCAL_PRESETS = {
    bajo: { lowMidi: 40, highMidi: 64 },         // Mi2 – Mi4
    baritono: { lowMidi: 43, highMidi: 67 },     // Sol2 – Sol4
    tenor: { lowMidi: 48, highMidi: 72 },        // Do3 – Do5 (predeterminado)
    contralto: { lowMidi: 53, highMidi: 77 },    // Fa3 – Fa5
    mezzosoprano: { lowMidi: 57, highMidi: 81 }, // La3 – La5
    soprano: { lowMidi: 60, highMidi: 84 },      // Do4 – Do6
  };

  const vocalRangeSummary = document.getElementById("vocal-range-summary");
  const configSaveBadge = document.getElementById("config-save-badge");
  const vocalPresetSelect = document.getElementById("vocal-preset-select");
  const rangeLowSelect = document.getElementById("range-low-select");
  const rangeHighSelect = document.getElementById("range-high-select");
  const rangeDetectLowBtn = document.getElementById("range-detect-low");
  const rangeDetectHighBtn = document.getElementById("range-detect-high");
  const rangeListenLowBtn = document.getElementById("range-listen-low");
  const rangeListenHighBtn = document.getElementById("range-listen-high");

  const rangeDetectUI = {
    low: {
      btn: rangeDetectLowBtn,
      status: document.getElementById("range-detect-low-status"),
      fill: document.getElementById("range-detect-low-fill"),
      text: document.getElementById("range-detect-low-text"),
    },
    high: {
      btn: rangeDetectHighBtn,
      status: document.getElementById("range-detect-high-status"),
      fill: document.getElementById("range-detect-high-fill"),
      text: document.getElementById("range-detect-high-text"),
    },
  };

  function formatSolfeo(midi) {
    const oct = Math.floor(midi / 12) - 1;
    const semi = ((midi % 12) + 12) % 12;
    return `${SOLFEO_NAMES[semi]}${oct}`;
  }

  function formatNoteOption(midi) {
    const oct = Math.floor(midi / 12) - 1;
    const semi = ((midi % 12) + 12) % 12;
    return `${SOLFEO_NAMES[semi]}${oct} (${NOTE_NAMES[semi]}${oct})`;
  }

  // Poblar menús de Do2 (36) hasta Do6 (84) respetando margen mínimo de 1 octava
  for (let m = MIDI_MIN; m <= MIDI_MAX - 12; m++) {
    const opt = document.createElement("option");
    opt.value = String(m);
    opt.textContent = formatNoteOption(m);
    rangeLowSelect.appendChild(opt);
  }
  for (let m = MIDI_MIN + 12; m <= MIDI_MAX; m++) {
    const opt = document.createElement("option");
    opt.value = String(m);
    opt.textContent = formatNoteOption(m);
    rangeHighSelect.appendChild(opt);
  }

  function loadSavedVocalRange() {
    try {
      const raw = window.localStorage.getItem(VOCAL_RANGE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          typeof parsed.lowMidi === "number" &&
          typeof parsed.highMidi === "number" &&
          parsed.lowMidi >= MIDI_MIN &&
          parsed.highMidi <= MIDI_MAX &&
          parsed.highMidi - parsed.lowMidi >= 12
        ) {
          return { lowMidi: parsed.lowMidi, highMidi: parsed.highMidi };
        }
      }
    } catch (_) {
      // Sin acceso a localStorage
    }
    return { ...VOCAL_PRESETS.tenor };
  }

  const vocalRange = loadSavedVocalRange();
  let saveBadgeTimer = null;

  function persistVocalRange(showFlash = true) {
    try {
      window.localStorage.setItem(VOCAL_RANGE_STORAGE_KEY, JSON.stringify(vocalRange));
    } catch (_) {
      // Ignorar error de almacenamiento
    }
    if (window.TrinoDifficulty && window.TrinoDifficulty.syncAudioRangeUI) {
      window.TrinoDifficulty.syncAudioRangeUI();
    }
    if (showFlash) {
      configSaveBadge.textContent = "Guardado ✓";
      if (saveBadgeTimer) window.clearTimeout(saveBadgeTimer);
      saveBadgeTimer = window.setTimeout(() => {
        configSaveBadge.textContent = "Guardado";
      }, 1400);
    }
  }

  function getMatchingPresetKey(lowMidi, highMidi) {
    for (const [key, range] of Object.entries(VOCAL_PRESETS)) {
      if (range.lowMidi === lowMidi && range.highMidi === highMidi) return key;
    }
    return "custom";
  }

  function updateKeyboardRangeHighlight() {
    noteByMidi.forEach((noteObj, midi) => {
      const out = midi < vocalRange.lowMidi || midi > vocalRange.highMidi;
      noteObj.el.classList.toggle("is-out-of-range", out);
    });
  }

  function syncVocalRangeUI(persist = false) {
    rangeLowSelect.value = String(vocalRange.lowMidi);
    rangeHighSelect.value = String(vocalRange.highMidi);
    vocalRangeSummary.textContent = `${formatSolfeo(vocalRange.lowMidi)} — ${formatSolfeo(vocalRange.highMidi)}`;

    const activeKey = getMatchingPresetKey(vocalRange.lowMidi, vocalRange.highMidi);
    vocalPresetSelect.value = activeKey;

    updateKeyboardRangeHighlight();

    if (persist) persistVocalRange(true);
  }

  function setVocalRangeLimits(newLow, newHigh, anchor) {
    let low = Math.max(MIDI_MIN, Math.min(MIDI_MAX - 12, Math.round(newLow)));
    let high = Math.max(MIDI_MIN + 12, Math.min(MIDI_MAX, Math.round(newHigh)));

    // Procurar mantener al menos 1 octava (12 semitonos) entre grave y aguda
    if (high - low < 12) {
      if (anchor === "low") {
        high = Math.min(MIDI_MAX, low + 12);
        low = high - 12;
      } else {
        low = Math.max(MIDI_MIN, high - 12);
        high = low + 12;
      }
    }

    vocalRange.lowMidi = low;
    vocalRange.highMidi = high;
    syncVocalRangeUI(true);
  }

  vocalPresetSelect.addEventListener("change", () => {
    const key = vocalPresetSelect.value;
    if (key === "custom") {
      rangeLowSelect.focus();
      return;
    }
    const preset = VOCAL_PRESETS[key];
    if (preset) {
      setVocalRangeLimits(preset.lowMidi, preset.highMidi, "low");
    }
  });

  rangeLowSelect.addEventListener("change", () => {
    setVocalRangeLimits(Number(rangeLowSelect.value), vocalRange.highMidi, "low");
  });

  rangeHighSelect.addEventListener("change", () => {
    setVocalRangeLimits(vocalRange.lowMidi, Number(rangeHighSelect.value), "high");
  });

  let listenRangeTimer = null;
  function listenRangeNote(midi) {
    stopRangeDetection();
    if (listenRangeTimer) window.clearTimeout(listenRangeTimer);
    startPianoVoice(midi);
    listenRangeTimer = window.setTimeout(() => {
      stopActiveVoice();
      listenRangeTimer = null;
    }, 900);
  }

  rangeListenLowBtn.addEventListener("click", () => listenRangeNote(vocalRange.lowMidi));
  rangeListenHighBtn.addEventListener("click", () => listenRangeNote(vocalRange.highMidi));

  // Detección de nota predominante durante 2,5 segundos
  const RANGE_DETECT_MS = 2500;
  let rangeDetectState = null;

  function stopRangeDetection(keepMessageFor = 0) {
    if (!rangeDetectState) return;
    const { which, rafId, ui, sink } = rangeDetectState;
    if (activeMicChunkSink === sink) activeMicChunkSink = null;
    if (rafId) cancelAnimationFrame(rafId);
    ui.btn.classList.remove("is-detecting");
    ui.btn.querySelector("span").textContent = "Cantar nota";
    rangeDetectState = null;

    if (!keepMessageFor) {
      ui.status.classList.remove("is-visible");
      ui.fill.style.width = "0%";
    } else {
      window.setTimeout(() => {
        if (!rangeDetectState || rangeDetectState.which !== which) {
          ui.status.classList.remove("is-visible");
          ui.fill.style.width = "0%";
        }
      }, keepMessageFor);
    }
  }

  async function startRangeDetection(which) {
    if (rangeDetectState && rangeDetectState.which === which) {
      stopRangeDetection(0);
      return;
    }
    stopRangeDetection(0);
    stopActiveVoice();

    const ui = rangeDetectUI[which];
    ui.status.classList.add("is-visible");
    ui.fill.style.width = "0%";
    ui.text.textContent = "Iniciando micrófono…";

    let ctx;
    try {
      ctx = await ensureMicInput();
    } catch (_) {
      ui.text.textContent = "Permiso de micrófono requerido";
      window.setTimeout(() => ui.status.classList.remove("is-visible"), 2200);
      return;
    }

    const startTime = performance.now();
    const rangeChunks = [];
    ui.btn.classList.add("is-detecting");
    ui.btn.querySelector("span").textContent = "Midiendo…";

    const sink = (chunk) => {
      rangeChunks.push(chunk);
    };
    activeMicChunkSink = sink;

    const state = { which, sink, rafId: null, ui };
    rangeDetectState = state;

    function tick(now) {
      if (rangeDetectState !== state) return;
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / RANGE_DETECT_MS);
      ui.fill.style.width = `${(ratio * 100).toFixed(1)}%`;
      ui.text.textContent = `Sostén la nota · ${(Math.min(elapsed, RANGE_DETECT_MS) / 1000).toFixed(1)}s / 2.5s`;

      if (ratio >= 1) {
        if (activeMicChunkSink === sink) activeMicChunkSink = null;
        const maxSamples = Math.round((RANGE_DETECT_MS / 1000) * ctx.sampleRate);
        const pcm = concatPcmChunks(rangeChunks, maxSamples);
        const framesMidi = pcm.length >= 2048 ? extractMidiFramesFromPcm(pcm, ctx.sampleRate) : [];
        const detectedMidis = [];
        framesMidi.forEach((mFloat) => {
          if (mFloat !== null) {
            const m = Math.round(mFloat);
            if (m >= MIDI_MIN && m <= MIDI_MAX) detectedMidis.push(m);
          }
        });

        if (detectedMidis.length >= 3) {
          // Estimar nota predominante (moda ponderada / mediana)
          const counts = new Map();
          detectedMidis.forEach((m) => counts.set(m, (counts.get(m) || 0) + 1));
          let predominant = detectedMidis[0];
          let bestCount = -1;
          counts.forEach((cnt, m) => {
            if (cnt > bestCount) {
              bestCount = cnt;
              predominant = m;
            }
          });

          if (which === "low") {
            setVocalRangeLimits(predominant, vocalRange.highMidi, "low");
            ui.text.textContent = `Detectada: ${formatSolfeo(vocalRange.lowMidi)}`;
          } else {
            setVocalRangeLimits(vocalRange.lowMidi, predominant, "high");
            ui.text.textContent = `Detectada: ${formatSolfeo(vocalRange.highMidi)}`;
          }
        } else {
          ui.text.textContent = "Sin voz clara detectada";
        }

        ui.fill.style.width = "0%";
        stopRangeDetection(2200);
        return;
      }

      state.rafId = requestAnimationFrame(tick);
    }

    state.rafId = requestAnimationFrame(tick);
  }

  rangeDetectLowBtn.addEventListener("click", () => startRangeDetection("low"));
  rangeDetectHighBtn.addEventListener("click", () => startRangeDetection("high"));

  // Sincronizar UI inicial con rango vocal guardado
  syncVocalRangeUI(false);

  // Conectar rango vocal vivo al motor compartido
  window.TrinoPitchEngine.getVocalRange = () => ({
    lowMidi: vocalRange.lowMidi,
    highMidi: vocalRange.highMidi,
  });

  // Liberar micrófono y detener audio al pasar la app a segundo plano o cerrar la pestaña
  function releaseAudioAndMicOnBackground() {
    cancelRandomFlow();
    finishMicRecording(true);
    stopRangeDetection(0);
    releasePianoMic();
    stopActiveVoice();
    [
      window.TrinoIntervals,
      window.TrinoChords,
      window.TrinoScales,
      window.TrinoTuning,
      window.TrinoSinging,
      window.TrinoSingScales,
      window.TrinoAir,
      window.TrinoAirVol,
      window.TrinoLearn,
    ].forEach((mod) => {
      if (mod && typeof mod.onLeave === "function") {
        try {
          mod.onLeave();
        } catch (_) {}
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseAudioAndMicOnBackground();
  });
  window.addEventListener("pagehide", releaseAudioAndMicOnBackground);

})();