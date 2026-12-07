/* ==========================================================================
   TRINO AV — GUÍAS EDUCATIVAS PAGINADAS (INTERVALOS, ACORDES Y ESCALAS)
   Pantalla estilo editorial (similar a Inicio) con mini-pianos SVG
   interactivos, deslizamiento táctil, puntos de paginación y botón Salir.
   ========================================================================== */
(() => {
  "use strict";

  const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
  const NOTE_LABELS = ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Lab", "La", "Sib", "Si"];

  /* ==================== AUDIO PARA EJEMPLOS DE PIANO ==================== */
  let audioCtx = null;
  let exampleNodes = [];
  let manualNodes = [];
  let highlightTimers = [];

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

  function clearKeyHighlights() {
    for (const id of highlightTimers) {
      try { clearTimeout(id); } catch (_) {}
    }
    highlightTimers = [];
    if (dom && dom.track) {
      dom.track.querySelectorAll(".learn-key.is-playing").forEach((el) => {
        el.classList.remove("is-playing");
      });
    }
  }

  function stopNodeList(list) {
    for (const n of list) {
      try { if (n.stop) n.stop(); } catch (_) {}
      try { if (n.disconnect) n.disconnect(); } catch (_) {}
    }
    list.length = 0;
  }

  function stopExamplePlayback() {
    clearKeyHighlights();
    stopNodeList(exampleNodes);
  }

  function stopPreviewAudio() {
    stopExamplePlayback();
    stopNodeList(manualNodes);
  }

  function scheduleKeyHighlight(svgEl, midi, delayMs, durMs) {
    if (!svgEl) return;
    const keyEl = svgEl.querySelector(`.learn-key[data-midi="${midi}"]`);
    if (!keyEl) return;
    const onId = setTimeout(() => {
      keyEl.classList.add("is-playing");
    }, Math.max(0, Math.round(delayMs)));
    const offId = setTimeout(() => {
      keyEl.classList.remove("is-playing");
    }, Math.max(40, Math.round(delayMs + durMs)));
    highlightTimers.push(onId, offId);
  }

  function playSingleKey(midi, svgEl, keyElOverride) {
    const ctx = ensureAudioCtx();
    // Si había una secuencia de ejemplo sonando, detener solo la secuencia
    if (exampleNodes.length || highlightTimers.length) {
      stopExamplePlayback();
    }
    const keyEl = keyElOverride || (svgEl && svgEl.querySelector(`.learn-key[data-midi="${midi}"]`));
    if (keyEl) {
      keyEl.classList.add("is-playing");
    }
    if (ctx) {
      // Limitar acumulación de nodos antiguos en memoria
      if (manualNodes.length > 90) manualNodes.splice(0, 30);
      schedulePianoNote(ctx, midi, ctx.currentTime + 0.005, 0.85, 0.9, manualNodes);
    }
    return keyEl;
  }

  function schedulePianoNote(ctx, midi, startTime, durSec, gainScale = 1, bucket = exampleNodes) {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const stopAt = startTime + durSec;
    const master = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(5200, freq * 8), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 2.2), stopAt);
    master.connect(ctx.destination);
    filter.connect(master);

    const vol = 0.24 * gainScale;
    master.gain.setValueAtTime(0.0001, startTime);
    master.gain.linearRampToValueAtTime(vol, startTime + 0.01);
    master.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.5), Math.max(startTime + 0.04, stopAt - 0.05));
    master.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    [["triangle", 1, 0.76], ["sine", 2, 0.24], ["sine", 3, 0.08]].forEach(([type, mult, amp]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq * mult, startTime);
      g.gain.setValueAtTime(amp, startTime);
      o.connect(g).connect(filter);
      o.start(startTime);
      o.stop(stopAt + 0.02);
      bucket.push(o, g);
    });
    bucket.push(master, filter);
  }

  function playExample(midis, mode, svgEl) {
    if (!midis || !midis.length) return;
    stopPreviewAudio();
    const ctx = ensureAudioCtx();
    const t0 = ctx ? ctx.currentTime + 0.02 : 0;

    if (mode === "chord") {
      const scale = 1 / Math.sqrt(midis.length);
      midis.forEach((m, i) => {
        const delaySec = i * 0.42;
        if (ctx) schedulePianoNote(ctx, m, t0 + delaySec, 0.75, scale * 0.9);
        scheduleKeyHighlight(svgEl, m, delaySec * 1000, 380);
      });
      const simDelaySec = midis.length * 0.42 + 0.48;
      midis.forEach((m) => {
        if (ctx) schedulePianoNote(ctx, m, t0 + simDelaySec, 1.45, scale);
        scheduleKeyHighlight(svgEl, m, simDelaySec * 1000, 1380);
      });
    } else if (mode === "scale") {
      midis.forEach((m, i) => {
        const isLast = i === midis.length - 1;
        const delaySec = i * 0.48;
        const durSec = isLast ? 0.95 : 0.45;
        if (ctx) schedulePianoNote(ctx, m, t0 + delaySec, durSec, 0.95);
        scheduleKeyHighlight(svgEl, m, delaySec * 1000, isLast ? 900 : 420);
      });
    } else {
      // interval
      midis.forEach((m, i) => {
        const delaySec = i * 0.78;
        if (ctx) schedulePianoNote(ctx, m, t0 + delaySec, 0.78, 0.95);
        scheduleKeyHighlight(svgEl, m, delaySec * 1000, 700);
      });
      if (midis.length === 2 && midis[0] !== midis[1]) {
        const simDelaySec = 1.85;
        midis.forEach((m) => {
          if (ctx) schedulePianoNote(ctx, m, t0 + simDelaySec, 1.3, 0.72);
          scheduleKeyHighlight(svgEl, m, simDelaySec * 1000, 1240);
        });
      }
    }
  }

  /* ==================== MINI PIANO SVG ==================== */
  let svgUidCounter = 0;

  function renderMiniPianoSVG(example) {
    const uid = ++svgUidCounter;
    const startMidi = example.startMidi ?? 60; // Do4
    const endMidi = example.endMidi ?? 72; // Do5
    const rootMidi = example.rootMidi ?? example.midis[0];
    const activeSet = new Set(example.midis || []);

    // Recopilar teclas blancas en el rango
    const whites = [];
    for (let m = startMidi; m <= endMidi; m++) {
      if (WHITE_PCS.has(((m % 12) + 12) % 12)) whites.push(m);
    }

    const whiteW = 28;
    const whiteH = 74;
    const blackW = 17;
    const blackH = 46;
    const totalW = whites.length * whiteW;
    const totalH = whiteH + 2;

    const whiteIdxByMidi = new Map();
    whites.forEach((m, idx) => whiteIdxByMidi.set(m, idx));

    const defs = `<defs>
      <linearGradient id="lp${uid}-w-note" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="#ffffff"/>
        <stop offset="76%" stop-color="#e5eaf1"/>
        <stop offset="100%" stop-color="#bcc6d4"/>
      </linearGradient>
      <linearGradient id="lp${uid}-w-root" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="42%" stop-color="#ffffff"/>
        <stop offset="72%" stop-color="#dce3ed"/>
        <stop offset="100%" stop-color="#9aa7ba"/>
      </linearGradient>
      <linearGradient id="lp${uid}-w-play" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#eef2f7"/>
        <stop offset="40%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
      <linearGradient id="lp${uid}-b-note" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#181b22"/>
        <stop offset="46%" stop-color="#1c2029"/>
        <stop offset="80%" stop-color="#4e5a6d"/>
        <stop offset="100%" stop-color="#8b98ab"/>
      </linearGradient>
      <linearGradient id="lp${uid}-b-root" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#181b22"/>
        <stop offset="40%" stop-color="#222834"/>
        <stop offset="74%" stop-color="#606e84"/>
        <stop offset="100%" stop-color="#b4c0d1"/>
      </linearGradient>
      <linearGradient id="lp${uid}-b-play" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="55%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#f1f5f9"/>
      </linearGradient>
    </defs>`;

    let whiteGroups = "";
    whites.forEach((m, idx) => {
      const x = idx * whiteW;
      const isRoot = m === rootMidi && activeSet.has(m);
      const isAct = activeSet.has(m);
      const fill = isRoot ? `url(#lp${uid}-w-root)` : isAct ? `url(#lp${uid}-w-note)` : "#ffffff";
      const txtColor = isAct ? "#0f172a" : "#94a3b8";
      const lbl = NOTE_LABELS[((m % 12) + 12) % 12];
      let inner = `<rect class="learn-key-bg" x="${x}" y="1" width="${whiteW}" height="${whiteH}" fill="${fill}" stroke="#1f2937" stroke-width="1"/>`;
      inner += `<rect class="learn-key-glow" x="${x + 0.5}" y="1.5" width="${whiteW - 1}" height="${whiteH - 1}" fill="url(#lp${uid}-w-play)"/>`;
      if (isRoot) {
        inner += `<circle class="learn-key-dot" cx="${x + whiteW / 2}" cy="${whiteH - 21}" r="2.2" fill="#334155"/>`;
      }
      if (example.showAllWhiteLabels || isAct || ((m % 12) + 12) % 12 === 0) {
        inner += `<text class="learn-key-lbl" x="${x + whiteW / 2}" y="${whiteH - 8}" text-anchor="middle" fill="${txtColor}" font-family="system-ui, sans-serif" font-size="8.5" font-weight="700">${lbl}</text>`;
      }
      whiteGroups += `<g class="learn-key" data-midi="${m}">${inner}</g>`;
    });

    let blackGroups = "";
    for (let m = startMidi; m <= endMidi; m++) {
      const pc = ((m % 12) + 12) % 12;
      if (WHITE_PCS.has(pc)) continue;
      const leftWhiteIdx = whiteIdxByMidi.get(m - 1);
      if (leftWhiteIdx === undefined) continue;
      const x = (leftWhiteIdx + 1) * whiteW - blackW / 2;
      const isRoot = m === rootMidi && activeSet.has(m);
      const isAct = activeSet.has(m);
      const fill = isRoot ? `url(#lp${uid}-b-root)` : isAct ? `url(#lp${uid}-b-note)` : "#181b22";
      let inner = `<rect class="learn-key-bg" x="${x.toFixed(1)}" y="1" width="${blackW}" height="${blackH}" rx="1.5" fill="${fill}" stroke="#111827" stroke-width="1"/>`;
      inner += `<rect class="learn-key-glow" x="${(x + 0.5).toFixed(1)}" y="1.5" width="${(blackW - 1).toFixed(1)}" height="${blackH - 1}" rx="1" fill="url(#lp${uid}-b-play)"/>`;
      if (isAct) {
        inner += `<circle class="learn-key-dot" cx="${(x + blackW / 2).toFixed(1)}" cy="${blackH - 8}" r="${isRoot ? "2.8" : "2.1"}" fill="#ffffff"/>`;
      }
      blackGroups += `<g class="learn-key is-black" data-midi="${m}">${inner}</g>`;
    }

    return `<svg class="learn-piano-svg" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="Teclado de ejemplo: ${example.label}">${defs}${whiteGroups}${blackGroups}</svg>`;
  }

  /* ==================== HELPERS DE TECLADO Y ESCALAS ==================== */
  function whiteAtOrBelow(midi) {
    return WHITE_PCS.has(((midi % 12) + 12) % 12) ? midi : midi - 1;
  }

  function whiteAtOrAbove(midi) {
    return WHITE_PCS.has(((midi % 12) + 12) % 12) ? midi : midi + 1;
  }

  function buildScaleExample(label, tonicMidi, offsets) {
    const midis = offsets.map((o) => tonicMidi + o);
    return {
      label,
      midis,
      rootMidi: tonicMidi,
      startMidi: whiteAtOrBelow(tonicMidi),
      endMidi: whiteAtOrAbove(tonicMidi + 12),
      playMode: "scale",
    };
  }

  function midiName(midi) {
    return NOTE_LABELS[((midi % 12) + 12) % 12];
  }

  /* ==================== CONTENIDO DE LAS 3 GUÍAS ==================== */
  const GUIDES = {
    intervals: {
      header: "Guía · Intervalos",
      kicker: "Aprender · Intervalos",
      pages: [
        {
          title: "¿Qué es un intervalo?",
          quote: "«Un intervalo es la distancia en altura entre dos notas musicales.»",
          paragraphs: [
            "Cuando las dos notas suenan una después de otra hablamos de intervalo melódico. Cuando suenan al mismo tiempo, de intervalo armónico.",
            "En el piano cada tecla contigua (blanca o negra) representa 1 semitono, y 2 semitonos forman 1 tono. Las teclas sombreadas en su base muestran las notas del ejemplo (con un punto en la nota de partida). Pulsa «Escuchar» o toca una tecla para oírla y verla destacarse.",
          ],
          examples: [
            { label: "1 semitono (Mi → Fa) · 2ª menor", midis: [64, 65], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "1 tono = 2 semitonos (Do → Re) · 2ª mayor", midis: [60, 62], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "1 semitono (Fa# → Sol) · 2ª menor", midis: [66, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "1 tono (Re → Mi) · 2ª mayor", midis: [62, 64], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "1 tono (Mib → Fa) · 2ª mayor", midis: [63, 65], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Unísono y Octava (1J y 8J)",
          paragraphs: [
            "El Unísono (1J) son 0 semitonos: exactamente la misma nota repetida.",
            "La Octava Justa (8J) son 12 semitonos: la misma nota pero al doble de frecuencia, con sensación de plenitud y cierre total.",
          ],
          examples: [
            { label: "Unísono · 1J (Do4 → Do4 · 0 semitonos)", midis: [60, 60], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "Octava Justa · 8J (Do4 → Do5 · 12 semitonos)", midis: [60, 72], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "Unísono · 1J (Fa#4 → Fa#4 · 0 semitonos)", midis: [66, 66], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "Unísono · 1J (Sol4 → Sol4 · 0 semitonos)", midis: [67, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "Octava Justa · 8J (Mib4 → Mib5 · 12 semitonos)", midis: [63, 75], startMidi: 62, endMidi: 76, playMode: "interval" },
          ],
        },
        {
          title: "Segundas (2m y 2M)",
          paragraphs: [
            "La 2ª menor (2m, 1 semitono) suena muy junta y tensa, como el paso entre dos teclas pegadas.",
            "La 2ª mayor (2M, 2 semitonos) equivale a un tono completo y es el paso más habitual en melodías y escalas.",
          ],
          examples: [
            { label: "2ª menor · 2m (Do → Do# · 1 semitono)", midis: [60, 61], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "2ª mayor · 2M (Do → Re · 2 semitonos)", midis: [60, 62], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "2ª menor · 2m (Re → Mib · 1 semitono)", midis: [62, 63], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "2ª menor · 2m (Fa# → Sol · 1 semitono)", midis: [66, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "2ª mayor · 2M (Mib → Fa · 2 semitonos)", midis: [63, 65], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Terceras (3m y 3M)",
          paragraphs: [
            "Las terceras definen el carácter emocional de la música tonal: la 3ª menor (3 semitonos) suena recogida o melancólica, mientras la 3ª mayor (4 semitonos) suena abierta y luminosa.",
          ],
          examples: [
            { label: "3ª menor · 3m (Do → Mib · 3 semitonos)", midis: [60, 63], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "3ª mayor · 3M (Do → Mi · 4 semitonos)", midis: [60, 64], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "3ª menor · 3m (Re → Fa · 3 semitonos)", midis: [62, 65], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "3ª menor · 3m (Fa# → La · 3 semitonos)", midis: [66, 69], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "3ª mayor · 3M (Mib → Sol · 4 semitonos)", midis: [63, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Cuarta Justa y Tritono (4J y 4A)",
          paragraphs: [
            "La 4ª Justa (4J, 5 semitonos) es clara, abierta y resolutiva (clásica en comienzos de marchas o fanfarrias).",
            "El Tritono (4A / 5d, 6 semitonos) divide la octava exactamente por la mitad y genera máxima tensión armónica.",
          ],
          examples: [
            { label: "4ª Justa · 4J (Do → Fa · 5 semitonos)", midis: [60, 65], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "Tritono · 4A (Do → Fa# · 6 semitonos)", midis: [60, 66], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "4ª Justa · 4J (Re → Sol · 5 semitonos)", midis: [62, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "4ª Justa · 4J (Fa# → Si · 5 semitonos)", midis: [66, 71], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "Tritono · 4A (Mib → La · 6 semitonos)", midis: [63, 69], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Quinta Justa (5J)",
          paragraphs: [
            "Con 7 semitonos de distancia, la 5ª Justa es uno de los intervalos más estables y consonantes después de la octava. Es la columna vertebral de los acordes mayores y menores.",
          ],
          examples: [
            { label: "5ª Justa · 5J (Do → Sol · 7 semitonos)", midis: [60, 67], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "5ª Justa · 5J (Re → La · 7 semitonos)", midis: [62, 69], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "5ª Justa · 5J (Mib → Sib · 7 semitonos)", midis: [63, 70], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "5ª Justa · 5J (Fa → Do5 · 7 semitonos)", midis: [65, 72], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Sextas (6m y 6M)",
          paragraphs: [
            "La 6ª menor (6m, 8 semitonos) tiene un tinte dramático y nostálgico.",
            "La 6ª mayor (6M, 9 semitonos) es amplia, expresiva y cálida, muy común en saltos melódicos cantables.",
          ],
          examples: [
            { label: "6ª menor · 6m (Do → Lab · 8 semitonos)", midis: [60, 68], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "6ª mayor · 6M (Do → La · 9 semitonos)", midis: [60, 69], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "6ª menor · 6m (Re → Sib · 8 semitonos)", midis: [62, 70], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "6ª menor · 6m (Do# → La · 8 semitonos)", midis: [61, 69], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "6ª mayor · 6M (Mib → Do5 · 9 semitonos)", midis: [63, 72], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Séptimas e intervalos compuestos",
          paragraphs: [
            "La 7ª menor (10 st) suena blues o dominante. La 7ª mayor (11 st) está a solo un semitono de la octava y genera fuerte atracción hacia ella.",
            "Los intervalos compuestos (9ª, 10ª, 11ª, 13ª) superan la octava: puedes oírlos como una octava más su intervalo simple equivalente (por ej., 9ª = 8ª + 2ª).",
          ],
          examples: [
            { label: "7ª menor · 7m (Do → Sib · 10 semitonos)", midis: [60, 70], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "7ª mayor · 7M (Do → Si · 11 semitonos)", midis: [60, 71], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
          moreExamples: [
            { label: "7ª menor · 7m (Re → Do5 · 10 semitonos)", midis: [62, 72], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "7ª menor · 7m (Do# → Si · 10 semitonos)", midis: [61, 71], startMidi: 60, endMidi: 72, playMode: "interval" },
            { label: "7ª mayor · 7M (Do# → Do5 · 11 semitonos)", midis: [61, 72], startMidi: 60, endMidi: 72, playMode: "interval" },
          ],
        },
        {
          title: "Ponte a prueba",
          isQuiz: true,
        },
      ],
    },

    chords: {
      header: "Guía · Acordes",
      kicker: "Aprender · Acordes",
      pages: [
        {
          title: "¿Qué es un acorde?",
          quote: "«Un acorde combina tres o más notas para crear un color armónico.»",
          paragraphs: [
            "Las tríadas básicas se forman apilando dos terceras sobre una nota base llamada fundamental (grados 1, 3 y 5).",
            "Si añadimos una cuarta nota (la 7ª), obtenemos acordes de séptima o cuatríadas con mayor riqueza y tensión armónica.",
          ],
          examples: [
            { label: "Tríada de Do Mayor (Do · Mi · Sol)", midis: [60, 64, 67], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Tríada de Re Mayor (Re · Fa# · La)", midis: [62, 66, 69], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Tríada de Mib Mayor (Mib · Sol · Sib)", midis: [63, 67, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Tríada de Fa Mayor (Fa · La · Do5)", midis: [65, 69, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Tríada Mayor y Tríada Menor",
          paragraphs: [
            "Mayor (1 · 3M · 5J): 4 semitonos + 3 semitonos. Suena firme, brillante y estable.",
            "Menor (1 · 3m · 5J): 3 semitonos + 4 semitonos. Solo baja la tercera un semitono y cambia todo el carácter hacia lo melancólico.",
          ],
          examples: [
            { label: "Do Mayor (Do · Mi · Sol)", midis: [60, 64, 67], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do Menor (Do · Mib · Sol)", midis: [60, 63, 67], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Re Mayor (Re · Fa# · La)", midis: [62, 66, 69], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Mib Menor (Mib · Fa# · Sib)", midis: [63, 66, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Mi Menor (Mi · Sol · Si)", midis: [64, 67, 71], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Aumentado y Disminuido",
          paragraphs: [
            "Aumentado (1 · 3M · 5A): dos terceras mayores seguidas. Suena abierto, flotante e inestable.",
            "Disminuido (1 · 3m · 5d): dos terceras menores seguidas. Suena cerrado, tenso y pide resolución.",
          ],
          examples: [
            { label: "Do Aumentado (Do · Mi · Sol#)", midis: [60, 64, 68], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do Disminuido (Do · Mib · Fa#)", midis: [60, 63, 66], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Re Aumentado (Re · Fa# · Sib)", midis: [62, 66, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Mib Aumentado (Mib · Sol · Si)", midis: [63, 67, 71], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Fa# Disminuido (Fa# · La · Do5)", midis: [66, 69, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Acordes Suspendidos (sus2 y sus4)",
          paragraphs: [
            "En los acordes suspendidos se quita la 3ª y se reemplaza por la 2ª mayor (sus2) o por la 4ª justa (sus4).",
            "Al no tener 3ª, no suenan ni mayores ni menores: transmiten amplitud y suspensión antes de resolver.",
          ],
          examples: [
            { label: "Do sus2 (Do · Re · Sol)", midis: [60, 62, 67], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do sus4 (Do · Fa · Sol)", midis: [60, 65, 67], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Re sus2 (Re · Mi · La)", midis: [62, 64, 69], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Mib sus4 (Mib · Lab · Sib)", midis: [63, 68, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Fa sus2 (Fa · Sol · Do5)", midis: [65, 67, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Séptimas: Maj7, 7 y m7",
          paragraphs: [
            "Maj7: tríada mayor + 7ª mayor. Dulce, amplio y relajado.",
            "Dominante 7: tríada mayor + 7ª menor. Contiene un tritono interno que empuja a resolver.",
            "Menor 7 (m7): tríada menor + 7ª menor. Suave, cálido y estable.",
          ],
          examples: [
            { label: "Do Maj7 (Do · Mi · Sol · Si)", midis: [60, 64, 67, 71], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do 7 dominante (Do · Mi · Sol · Sib)", midis: [60, 64, 67, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do m7 (Do · Mib · Sol · Sib)", midis: [60, 63, 67, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Do# Maj7 (Do# · Fa · Lab · Do5)", midis: [61, 65, 68, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Re 7 dominante (Re · Fa# · La · Do5)", midis: [62, 66, 69, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Re m7 (Re · Fa · La · Do5)", midis: [62, 65, 69, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Semidisminuido (ø7) y Disminuido (°7)",
          paragraphs: [
            "Semidisminuido (m7b5 / ø7): tríada disminuida + 7ª menor. Muy usado en cadencias menores y jazz.",
            "Disminuido 7 (°7): tres terceras menores apiladas de forma simétrica (cada 3 semitonos). Máxima tensión dramática.",
          ],
          examples: [
            { label: "Do ø7 (Do · Mib · Fa# · Sib)", midis: [60, 63, 66, 70], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Do °7 (Do · Mib · Fa# · La)", midis: [60, 63, 66, 69], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
          moreExamples: [
            { label: "Do# ø7 (Do# · Mi · Sol · Si)", midis: [61, 64, 67, 71], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Re ø7 (Re · Fa · Lab · Do5)", midis: [62, 65, 68, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
            { label: "Mib °7 (Mib · Fa# · La · Do5)", midis: [63, 66, 69, 72], startMidi: 60, endMidi: 72, playMode: "chord" },
          ],
        },
        {
          title: "Cómo entrenarlos mejor",
          paragraphs: [
            "1. Identifica primero si la base suena estable (mayor/menor), abierta (sus) o tensa (disminuida/aumentada).",
            "2. En acordes de séptima, escucha la nota más aguda respecto a la fundamental para distinguir 7ª mayor (más brillante) de 7ª menor.",
            "3. Puedes cambiar entre reproducción simultánea y arpegio en la Configuración del módulo.",
          ],
        },
        {
          title: "Ponte a prueba",
          isQuiz: true,
        },
      ],
    },

    scales: {
      header: "Guía · Escalas",
      kicker: "Aprender · Escalas",
      pages: [
        {
          title: "¿Qué es una escala?",
          quote: "«Una escala es un camino ordenado de notas que define el color de una melodía.»",
          paragraphs: [
            "Cada escala se distingue por su patrón de tonos (T = 2 semitonos) y semitonos (S = 1 semitono) desde la tónica hasta su octava.",
            "La Escala Mayor de Do usa solo teclas blancas con el patrón T · T · S · T · T · T · S.",
          ],
          examples: [
            { label: "Escala de Do Mayor (T-T-S-T-T-T-S)", midis: [60, 62, 64, 65, 67, 69, 71, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Escala de Sol Mayor (con Fa#)", 67, [0, 2, 4, 5, 7, 9, 11, 12]),
            buildScaleExample("Escala de Mib Mayor (Mib · Lab · Sib)", 63, [0, 2, 4, 5, 7, 9, 11, 12]),
          ],
        },
        {
          title: "Escala Mayor y Menor Natural",
          paragraphs: [
            "La Escala Mayor tiene 3ª, 6ª y 7ª mayores: sonoridad alegre y brillante.",
            "La Escala Menor Natural (modo Eólico) baja la 3ª, la 6ª y la 7ª un semitono, logrando un carácter más oscuro y melancólico.",
          ],
          examples: [
            { label: "Do Mayor", midis: [60, 62, 64, 65, 67, 69, 71, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
            { label: "Do Menor Natural (Mib · Lab · Sib)", midis: [60, 62, 63, 65, 67, 68, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Re Mayor (Fa# · Do#)", 62, [0, 2, 4, 5, 7, 9, 11, 12]),
            buildScaleExample("Fa# Menor Natural (Fa# · Sol# · Do#)", 66, [0, 2, 3, 5, 7, 8, 10, 12]),
            buildScaleExample("La Menor Natural (todas blancas)", 69, [0, 2, 3, 5, 7, 8, 10, 12]),
          ],
        },
        {
          title: "Menor Armónica y Melódica",
          paragraphs: [
            "Menor Armónica: eleva solo la 7ª (Si natural), creando un característico salto de 3 semitonos entre Lab y Si (sonido exótico/clásico).",
            "Menor Melódica: eleva tanto la 6ª (La) como la 7ª (Si). Suena menor en la primera mitad y mayor en la segunda.",
          ],
          examples: [
            { label: "Do Menor Armónica (Lab → Si)", midis: [60, 62, 63, 65, 67, 68, 71, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
            { label: "Do Menor Melódica (La · Si)", midis: [60, 62, 63, 65, 67, 69, 71, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Re Menor Armónica (Sib → Do#)", 62, [0, 2, 3, 5, 7, 8, 11, 12]),
            buildScaleExample("Mib Menor Armónica (Si → Re)", 63, [0, 2, 3, 5, 7, 8, 11, 12]),
            buildScaleExample("Sol Menor Melódica (Mi · Fa#)", 67, [0, 2, 3, 5, 7, 9, 11, 12]),
          ],
        },
        {
          title: "Escalas Pentatónicas",
          paragraphs: [
            "Tienen solo 5 notas distintas por octava y evitan los semitonos, por lo que suenan muy abiertas y fluidas.",
            "Pentatónica Mayor: 1 · 2 · 3 · 5 · 6. Pentatónica Menor: 1 · b3 · 4 · 5 · b7.",
          ],
          examples: [
            { label: "Pentatónica Mayor de Do (5 notas)", midis: [60, 62, 64, 67, 69, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
            { label: "Pentatónica Menor de Do (5 notas)", midis: [60, 63, 65, 67, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Pentatónica Mayor de Fa# (solo negras)", 66, [0, 2, 4, 7, 9, 12]),
            buildScaleExample("Pentatónica Menor de La (solo blancas)", 69, [0, 3, 5, 7, 10, 12]),
            buildScaleExample("Pentatónica Menor de Mib (5 notas)", 63, [0, 3, 5, 7, 10, 12]),
          ],
        },
        {
          title: "Escala de Blues",
          paragraphs: [
            "Es una pentatónica menor a la que se añade la «nota blues» (4ª aumentada / 5ª disminuida, Fa# en Do). Ese paso cromático Fa · Fa# · Sol le da su sello inconfundible.",
          ],
          examples: [
            { label: "Escala de Blues de Do (con Fa#)", midis: [60, 63, 65, 66, 67, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Escala de Blues de Mi (con Sib)", 64, [0, 3, 5, 6, 7, 10, 12]),
            buildScaleExample("Escala de Blues de Sib (con Mi)", 70, [0, 3, 5, 6, 7, 10, 12]),
            buildScaleExample("Escala de Blues de Sol (con Do#)", 67, [0, 3, 5, 6, 7, 10, 12]),
          ],
        },
        {
          title: "Modos Griegos I: Dórico, Frigio y Lidio",
          paragraphs: [
            "Dórico: como menor natural pero con 6ª mayor (La), más luminoso y moderno.",
            "Frigio: menor con 2ª menor (Reb), sonoridad flamenca o tensa.",
            "Lidio: como mayor pero con 4ª aumentada (Fa#), soñador y cinematográfico.",
          ],
          examples: [
            { label: "Do Dórico (Mib · La · Sib)", midis: [60, 62, 63, 65, 67, 69, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
            { label: "Do Lidio (con Fa#)", midis: [60, 62, 64, 66, 67, 69, 71, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Re Dórico (todas blancas)", 62, [0, 2, 3, 5, 7, 9, 10, 12]),
            buildScaleExample("Mi Frigio (todas blancas)", 64, [0, 1, 3, 5, 7, 8, 10, 12]),
            buildScaleExample("Mib Lidio (con La natural)", 63, [0, 2, 4, 6, 7, 9, 11, 12]),
          ],
        },
        {
          title: "Modos Griegos II: Mixolidio y Locrio",
          paragraphs: [
            "Mixolidio: como escala mayor pero con 7ª menor (Sib), muy usado en rock, folk y funk.",
            "Locrio: escala menor con 2ª menor (Reb) y 5ª disminuida (Fa#), el modo más oscuro e inestable.",
          ],
          examples: [
            { label: "Do Mixolidio (con Sib)", midis: [60, 62, 64, 65, 67, 69, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
            { label: "Do Locrio (Reb · Mib · Fa# · Lab · Sib)", midis: [60, 61, 63, 65, 66, 68, 70, 72], startMidi: 60, endMidi: 72, playMode: "scale" },
          ],
          moreExamples: [
            buildScaleExample("Sol Mixolidio (todas blancas)", 67, [0, 2, 4, 5, 7, 9, 10, 12]),
            buildScaleExample("Sib Mixolidio (con Lab)", 70, [0, 2, 4, 5, 7, 9, 10, 12]),
            buildScaleExample("Fa# Locrio (con Sol natural)", 66, [0, 1, 3, 5, 6, 8, 10, 12]),
          ],
        },
        {
          title: "Ponte a prueba",
          isQuiz: true,
        },
      ],
    },
  };

  /* ==================== PONTE A PRUEBA (SIN REPETIR CASOS) ==================== */
  const QUIZ_POOLS = {
    intervals: [
      { id: "1J", name: "un Unísono (1J)", short: "1J", offsets: [0, 0] },
      { id: "2m", name: "una 2ª menor (2m)", short: "2m", offsets: [0, 1] },
      { id: "2M", name: "una 2ª mayor (2M)", short: "2M", offsets: [0, 2] },
      { id: "3m", name: "una 3ª menor (3m)", short: "3m", offsets: [0, 3] },
      { id: "3M", name: "una 3ª mayor (3M)", short: "3M", offsets: [0, 4] },
      { id: "4J", name: "una 4ª Justa (4J)", short: "4J", offsets: [0, 5] },
      { id: "4A", name: "un Tritono (4A)", short: "4A", offsets: [0, 6] },
      { id: "5J", name: "una 5ª Justa (5J)", short: "5J", offsets: [0, 7] },
      { id: "6m", name: "una 6ª menor (6m)", short: "6m", offsets: [0, 8] },
      { id: "6M", name: "una 6ª mayor (6M)", short: "6M", offsets: [0, 9] },
      { id: "7m", name: "una 7ª menor (7m)", short: "7m", offsets: [0, 10] },
      { id: "7M", name: "una 7ª mayor (7M)", short: "7M", offsets: [0, 11] },
      { id: "8J", name: "una Octava Justa (8J)", short: "8J", offsets: [0, 12] },
    ],
    chords: [
      { id: "maj", name: "el acorde Mayor", short: "Mayor", offsets: [0, 4, 7] },
      { id: "min", name: "el acorde Menor", short: "Menor", offsets: [0, 3, 7] },
      { id: "aug", name: "el acorde Aumentado", short: "Aumentado", offsets: [0, 4, 8] },
      { id: "dim", name: "el acorde Disminuido", short: "Disminuido", offsets: [0, 3, 6] },
      { id: "sus2", name: "el acorde sus2", short: "sus2", offsets: [0, 2, 7] },
      { id: "sus4", name: "el acorde sus4", short: "sus4", offsets: [0, 5, 7] },
      { id: "maj7", name: "el acorde Maj7", short: "Maj7", offsets: [0, 4, 7, 11] },
      { id: "dom7", name: "el acorde 7 dominante", short: "7 dominante", offsets: [0, 4, 7, 10] },
      { id: "m7", name: "el acorde Menor 7 (m7)", short: "m7", offsets: [0, 3, 7, 10] },
      { id: "m7b5", name: "el acorde Semidisminuido (ø7)", short: "ø7", offsets: [0, 3, 6, 10] },
      { id: "dim7", name: "el acorde Disminuido 7 (°7)", short: "°7", offsets: [0, 3, 6, 9] },
    ],
    scales: [
      { id: "major", name: "la escala Mayor", short: "Mayor", offsets: [0, 2, 4, 5, 7, 9, 11, 12] },
      { id: "nat_min", name: "la escala Menor Natural", short: "Menor Natural", offsets: [0, 2, 3, 5, 7, 8, 10, 12] },
      { id: "harm_min", name: "la escala Menor Armónica", short: "Menor Armónica", offsets: [0, 2, 3, 5, 7, 8, 11, 12] },
      { id: "mel_min", name: "la escala Menor Melódica", short: "Menor Melódica", offsets: [0, 2, 3, 5, 7, 9, 11, 12] },
      { id: "pent_maj", name: "la Pentatónica Mayor", short: "Pentatónica Mayor", offsets: [0, 2, 4, 7, 9, 12] },
      { id: "pent_min", name: "la Pentatónica Menor", short: "Pentatónica Menor", offsets: [0, 3, 5, 7, 10, 12] },
      { id: "blues", name: "la escala de Blues", short: "Blues", offsets: [0, 3, 5, 6, 7, 10, 12] },
      { id: "dorian", name: "el modo Dórico", short: "Dórico", offsets: [0, 2, 3, 5, 7, 9, 10, 12] },
      { id: "phrygian", name: "el modo Frigio", short: "Frigio", offsets: [0, 1, 3, 5, 7, 8, 10, 12] },
      { id: "lydian", name: "el modo Lidio", short: "Lidio", offsets: [0, 2, 4, 6, 7, 9, 11, 12] },
      { id: "mixolydian", name: "el modo Mixolidio", short: "Mixolidio", offsets: [0, 2, 4, 5, 7, 9, 10, 12] },
      { id: "locrian", name: "el modo Locrio", short: "Locrio", offsets: [0, 1, 3, 5, 6, 8, 10, 12] },
    ],
  };

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  const quizDecks = {
    intervals: { bag: [], lastCaseId: null, tonicBag: [], hits: 0, fails: 0 },
    chords: { bag: [], lastCaseId: null, tonicBag: [], hits: 0, fails: 0 },
    scales: { bag: [], lastCaseId: null, tonicBag: [], hits: 0, fails: 0 },
  };

  function drawQuizChallenge(topicKey) {
    const pool = QUIZ_POOLS[topicKey];
    const deck = quizDecks[topicKey];
    if (!pool || !deck) return null;

    if (!deck.bag.length) {
      deck.bag = shuffleArray(pool);
      if (deck.bag.length > 1 && deck.bag[0].id === deck.lastCaseId) {
        const swapIdx = 1 + Math.floor(Math.random() * (deck.bag.length - 1));
        const tmp = deck.bag[0];
        deck.bag[0] = deck.bag[swapIdx];
        deck.bag[swapIdx] = tmp;
      }
    }

    const item = deck.bag.shift();
    deck.lastCaseId = item.id;

    const maxOff = Math.max(...item.offsets);
    let validTonics;
    if (topicKey === "scales" || (topicKey === "intervals" && maxOff >= 12)) {
      validTonics = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70];
    } else {
      validTonics = [];
      for (let m = 60; m <= 72 - maxOff; m++) validTonics.push(m);
      const nonC = validTonics.filter((m) => m !== 60);
      if (nonC.length >= 2) validTonics = nonC;
    }

    if (!deck.tonicBag.length) {
      deck.tonicBag = shuffleArray([62, 63, 64, 65, 66, 67, 61, 68, 69, 70, 60]);
    }
    const tonicIdx = deck.tonicBag.findIndex((m) => validTonics.includes(m));
    let tonicMidi;
    if (tonicIdx >= 0) {
      tonicMidi = deck.tonicBag.splice(tonicIdx, 1)[0];
    } else {
      tonicMidi = validTonics[Math.floor(Math.random() * validTonics.length)];
    }

    const expectedMidis = item.offsets.map((o) => tonicMidi + o);
    const needShift = topicKey === "scales" || maxOff >= 12;
    const startMidi = needShift ? whiteAtOrBelow(tonicMidi) : 60;
    const endMidi = needShift ? whiteAtOrAbove(tonicMidi + 12) : 72;
    const playMode = topicKey === "chords" ? "chord" : topicKey === "scales" ? "scale" : "interval";

    return {
      topicKey,
      item,
      tonicMidi,
      tonicName: midiName(tonicMidi),
      expectedMidis,
      startMidi,
      endMidi,
      playMode,
    };
  }

  /* ==================== CONTROLADOR DEL CARRUSEL ==================== */
  let dom = null;
  let activePages = [];
  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let deltaX = 0;
  let axisLock = null;

  function applyTransform(extraPx = 0, animate = true) {
    if (!dom || !dom.track) return;
    dom.track.classList.toggle("is-animating", animate);
    const w = dom.carousel.clientWidth || 1;
    const x = -currentIndex * w + extraPx;
    dom.track.style.transform = `translate3d(${x}px, 0, 0)`;
  }

  function updateNavUI() {
    if (!dom) return;
    const total = activePages.length;
    dom.prevBtn.disabled = currentIndex <= 0;
    dom.nextBtn.disabled = currentIndex >= total - 1;
    dom.dots.querySelectorAll(".learn-dot").forEach((dot, i) => {
      const active = i === currentIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  }

  function goToPage(idx, animate = true) {
    if (!activePages.length) return;
    currentIndex = Math.max(0, Math.min(activePages.length - 1, idx));
    stopPreviewAudio();
    applyTransform(0, animate);
    updateNavUI();
  }

  let returnTab = "modulos";

  function bindSvgManualKeys(svgEl, onPressMidi) {
    if (!svgEl) return;
    svgEl.querySelectorAll(".learn-key").forEach((keyEl) => {
      let releaseTimer = null;
      let pressedAt = 0;

      const releaseKey = () => {
        const elapsed = Date.now() - pressedAt;
        const remain = Math.max(0, 220 - elapsed);
        if (releaseTimer) clearTimeout(releaseTimer);
        releaseTimer = setTimeout(() => {
          keyEl.classList.remove("is-playing");
          releaseTimer = null;
        }, remain);
      };

      const pressKey = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.stopPropagation();
        if (e.cancelable && e.type !== "touchstart") e.preventDefault();
        if (releaseTimer) { clearTimeout(releaseTimer); releaseTimer = null; }
        pressedAt = Date.now();
        const midi = Number(keyEl.getAttribute("data-midi"));
        if (Number.isFinite(midi)) {
          playSingleKey(midi, svgEl, keyEl);
          if (onPressMidi) onPressMidi(midi, keyEl, svgEl);
        }
      };

      if (window.PointerEvent) {
        keyEl.addEventListener("pointerdown", pressKey);
        keyEl.addEventListener("pointerup", releaseKey);
        keyEl.addEventListener("pointercancel", releaseKey);
        keyEl.addEventListener("pointerleave", releaseKey);
      } else {
        keyEl.addEventListener("touchstart", pressKey, { passive: true });
        keyEl.addEventListener("touchend", releaseKey);
        keyEl.addEventListener("touchcancel", releaseKey);
        keyEl.addEventListener("mousedown", pressKey);
        keyEl.addEventListener("mouseup", releaseKey);
        keyEl.addEventListener("mouseleave", releaseKey);
      }
    });
  }

  function renderExampleCardHtml(ex, cardKey) {
    return `<div class="learn-piano-card" data-learn-card="${cardKey}">
      <div class="learn-piano-head" data-learn-play="${cardKey}">
        <span class="learn-piano-label">${ex.label}</span>
        <button type="button" class="learn-play-btn" data-learn-play="${cardKey}">▶ Escuchar</button>
      </div>
      ${renderMiniPianoSVG(ex)}
    </div>`;
  }

  function mountQuizSlide(slideEl, topicKey) {
    const box = slideEl.querySelector(".learn-quiz-box");
    if (!box) return;
    const deck = quizDecks[topicKey];
    let current = null;
    let tapped = [];
    let locked = false;

    const metaEl = box.querySelector("[data-quiz-meta]");
    const promptEl = box.querySelector("[data-quiz-prompt]");
    const hintEl = box.querySelector("[data-quiz-hint]");
    const pianoWrap = box.querySelector("[data-quiz-piano]");
    const tappedEl = box.querySelector("[data-quiz-tapped]");
    const fbEl = box.querySelector("[data-quiz-fb]");
    const nextBtn = box.querySelector("[data-quiz-next]");

    function setFeedback(text, kind) {
      fbEl.textContent = text;
      fbEl.className = "learn-quiz-feedback" + (kind ? ` is-${kind}` : "");
      fbEl.hidden = !text;
    }

    function updateMeta() {
      metaEl.innerHTML = `<span>Aciertos: ${deck.hits}</span><span>Fallos: ${deck.fails}</span>`;
    }

    function updateTappedDisplay() {
      if (!current) return;
      if (!tapped.length) {
        tappedEl.textContent = "Toca las teclas en el piano…";
      } else {
        const sep = current.topicKey === "chords" ? " · " : " → ";
        tappedEl.textContent = `Tocadas: ${tapped.map(midiName).join(sep)}`;
      }
    }

    function triggerFail(detailText) {
      locked = true;
      deck.fails += 1;
      updateMeta();
      setFeedback(detailText || "✕ Error", "err");
      if (nextBtn) nextBtn.hidden = false;
    }

    function triggerSuccess(detailText) {
      locked = true;
      deck.hits += 1;
      updateMeta();
      setFeedback(detailText || "✓ ¡Correcto!", "ok");
      if (nextBtn) nextBtn.hidden = false;
    }

    function renderQuizKeyboard() {
      if (!current) return;
      pianoWrap.innerHTML = renderMiniPianoSVG({
        label: `Ponte a prueba: ${current.item.short} desde ${current.tonicName}`,
        midis: [],
        rootMidi: null,
        startMidi: current.startMidi,
        endMidi: current.endMidi,
        showAllWhiteLabels: true,
      });
      const svgEl = pianoWrap.querySelector(".learn-piano-svg");
      bindSvgManualKeys(svgEl, (midi, keyEl) => onQuizKeyPress(midi, keyEl));
      return svgEl;
    }

    function onQuizKeyPress(midi, keyEl) {
      if (!current || locked) return;

      if (current.topicKey === "intervals") {
        const expected = current.expectedMidis[tapped.length];
        if (midi !== expected) {
          triggerFail(`✕ Error · Se esperaba ${midiName(expected)}.`);
          return;
        }
        tapped.push(midi);
        keyEl.classList.add("is-selected");
        updateTappedDisplay();
        if (tapped.length === current.expectedMidis.length) {
          triggerSuccess(`✓ ¡Correcto! ${midiName(current.expectedMidis[0])} → ${midiName(current.expectedMidis[1])} (${current.item.short}).`);
        } else {
          setFeedback("", "");
        }
        return;
      }

      if (current.topicKey === "chords") {
        if (!current.expectedMidis.includes(midi)) {
          triggerFail(`✕ Error · ${midiName(midi)} no pertenece a ${current.tonicName} ${current.item.short}.`);
          return;
        }
        if (tapped.includes(midi)) return;
        tapped.push(midi);
        keyEl.classList.add("is-selected");
        updateTappedDisplay();
        if (tapped.length === current.expectedMidis.length) {
          triggerSuccess(`✓ ¡Correcto! ${current.tonicName} ${current.item.short} (${current.expectedMidis.map(midiName).join(" · ")}).`);
        } else {
          setFeedback("", "");
        }
        return;
      }

      // scales: orden ascendente nota por nota
      const nextExpected = current.expectedMidis[tapped.length];
      if (midi !== nextExpected) {
        triggerFail(`✕ Error · Se esperaba ${midiName(nextExpected)}.`);
        return;
      }
      tapped.push(midi);
      keyEl.classList.add("is-selected");
      updateTappedDisplay();
      if (tapped.length === current.expectedMidis.length) {
        triggerSuccess(`✓ ¡Correcto! ${current.item.name} desde ${current.tonicName}.`);
      } else {
        setFeedback(`${tapped.length} / ${current.expectedMidis.length} notas…`, "info");
      }
    }

    function loadNextChallenge() {
      stopPreviewAudio();
      current = drawQuizChallenge(topicKey);
      if (!current) return;
      tapped = [];
      locked = false;
      updateMeta();

      promptEl.innerHTML = `Toca en el teclado <strong>${current.item.name}</strong> tomando <strong>${current.tonicName}</strong> como tónica.`;
      if (topicKey === "intervals") {
        hintEl.textContent = "Toca primero la tónica y luego la nota destino (2 teclas).";
      } else if (topicKey === "chords") {
        hintEl.textContent = `Toca las ${current.expectedMidis.length} notas del acorde en cualquier orden.`;
      } else {
        hintEl.textContent = `Toca las ${current.expectedMidis.length} notas en orden ascendente desde ${current.tonicName} hasta su octava.`;
      }

      renderQuizKeyboard();
      updateTappedDisplay();
      setFeedback("", "");
      if (nextBtn) nextBtn.hidden = true;
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        loadNextChallenge();
      });
    }

    loadNextChallenge();
  }

  function openGuide(topicKey) {
    const guide = GUIDES[topicKey];
    if (!guide || !dom) return;

    stopPreviewAudio();
    returnTab = topicKey;
    activePages = guide.pages;
    currentIndex = 0;
    dom.title.textContent = guide.header;

    const total = activePages.length;
    const totalPad = String(total).padStart(2, "0");

    dom.track.innerHTML = activePages
      .map((page, idx) => {
        const numPad = String(idx + 1).padStart(2, "0");

        if (page.isQuiz) {
          return `<article class="learn-slide" data-learn-quiz="${topicKey}" aria-label="Página ${idx + 1} de ${total}: ${page.title}">
            <div class="slide-meta">
              <span>${guide.kicker}</span>
              <span>${numPad} / ${totalPad}</span>
            </div>
            <h2 class="slide-title">${page.title}</h2>
            <div class="learn-quiz-box">
              <div class="learn-quiz-meta" data-quiz-meta></div>
              <p class="learn-quiz-prompt" data-quiz-prompt></p>
              <p class="learn-quiz-hint" data-quiz-hint></p>
              <div data-quiz-piano></div>
              <div class="learn-quiz-tapped" data-quiz-tapped></div>
              <div class="learn-quiz-feedback" data-quiz-fb hidden></div>
              <button type="button" class="learn-quiz-btn learn-quiz-btn--primary" data-quiz-next hidden style="width: 100%;">Siguiente ›</button>
            </div>
          </article>`;
        }

        const quoteHtml = page.quote ? `<blockquote class="slide-quote">${page.quote}</blockquote>` : "";
        const parasHtml = (page.paragraphs || []).map((p) => `<p class="slide-text">${p}</p>`).join("");
        const exHtml = (page.examples || [])
          .map((ex, exIdx) => renderExampleCardHtml(ex, `${idx}:main:${exIdx}`))
          .join("");
        const moreList = page.moreExamples || [];
        const moreHtml = moreList.length
          ? `<h3 class="learn-more-heading">Otros ejemplos</h3>` +
            moreList.map((ex, exIdx) => renderExampleCardHtml(ex, `${idx}:more:${exIdx}`)).join("")
          : "";

        return `<article class="learn-slide" aria-label="Página ${idx + 1} de ${total}: ${page.title}">
          <div class="slide-meta">
            <span>${guide.kicker}</span>
            <span>${numPad} / ${totalPad}</span>
          </div>
          <h2 class="slide-title">${page.title}</h2>
          ${quoteHtml}
          ${parasHtml}
          ${exHtml}
          ${moreHtml}
        </article>`;
      })
      .join("");

    dom.dots.innerHTML = activePages
      .map(
        (_, i) =>
          `<button type="button" class="learn-dot${i === 0 ? " is-active" : ""}" role="tab" aria-label="Página ${i + 1}" data-learn-dot="${i}"></button>`
      )
      .join("");

    dom.track.querySelectorAll(".learn-piano-card").forEach((card) => {
      const svgEl = card.querySelector(".learn-piano-svg");
      const [pIdxStr, bucket, eIdxStr] = card.dataset.learnCard.split(":");
      const page = activePages[Number(pIdxStr)];
      const list = bucket === "more" ? page && page.moreExamples : page && page.examples;
      const ex = list && list[Number(eIdxStr)];
      if (!ex) return;

      const triggerExample = (e) => {
        e.stopPropagation();
        playExample(ex.midis, ex.playMode, svgEl);
      };

      const head = card.querySelector(".learn-piano-head");
      if (head) head.addEventListener("click", triggerExample);
      const playBtn = card.querySelector(".learn-play-btn");
      if (playBtn) playBtn.addEventListener("click", triggerExample);

      bindSvgManualKeys(svgEl);
    });

    const quizSlide = dom.track.querySelector("[data-learn-quiz]");
    if (quizSlide) mountQuizSlide(quizSlide, topicKey);

    dom.dots.querySelectorAll("[data-learn-dot]").forEach((dot) => {
      dot.addEventListener("click", () => goToPage(Number(dot.dataset.learnDot), true));
    });

    if (window.TrinoNav && window.TrinoNav.setActiveTab) {
      window.TrinoNav.setActiveTab("learn");
      if (window.TrinoNav.setModulePlayMode) {
        window.TrinoNav.setModulePlayMode("learn");
      }
    } else {
      dom.view.classList.add("is-active");
    }
    applyTransform(0, false);
    requestAnimationFrame(() => applyTransform(0, false));
    updateNavUI();
  }

  function onLeave() {
    stopPreviewAudio();
  }

  function closeGuide() {
    stopPreviewAudio();
    if (window.TrinoNav && window.TrinoNav.setActiveTab) {
      window.TrinoNav.setActiveTab(returnTab || "modulos");
    } else if (dom && dom.view) {
      dom.view.classList.remove("is-active");
    }
  }

  function init() {
    const view = document.getElementById("learn-guide-view");
    if (!view) return;

    dom = {
      view,
      title: document.getElementById("learn-topbar-title"),
      carousel: document.getElementById("learn-carousel"),
      track: document.getElementById("learn-track"),
      dots: document.getElementById("learn-dots"),
      prevBtn: document.getElementById("learn-prev-btn"),
      nextBtn: document.getElementById("learn-next-btn"),
    };

    dom.prevBtn.addEventListener("click", () => goToPage(currentIndex - 1, true));
    dom.nextBtn.addEventListener("click", () => goToPage(currentIndex + 1, true));

    // Enlaces y tarjetas de lecciones en Intervalos, Acordes y Escalas (delegado para soportar re-render)
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("[data-open-learn]") : null;
      if (btn) openGuide(btn.getAttribute("data-open-learn"));
    });

    // Deslizamiento táctil y con ratón
    const onStart = (x, y) => {
      isDragging = true;
      axisLock = null;
      startX = x;
      startY = y;
      deltaX = 0;
    };

    const onMove = (x, y, e) => {
      if (!isDragging) return;
      const dx = x - startX;
      const dy = y - startY;
      if (!axisLock && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        axisLock = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }
      if (axisLock === "x") {
        if (e && e.cancelable) e.preventDefault();
        deltaX = dx;
        applyTransform(deltaX, false);
      }
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      if (axisLock === "x") {
        const threshold = Math.min((dom.carousel.clientWidth || 360) * 0.16, 65);
        if (deltaX < -threshold && currentIndex < activePages.length - 1) {
          goToPage(currentIndex + 1, true);
        } else if (deltaX > threshold && currentIndex > 0) {
          goToPage(currentIndex - 1, true);
        } else {
          applyTransform(0, true);
        }
      }
      axisLock = null;
      deltaX = 0;
    };

    dom.carousel.addEventListener("touchstart", (e) => {
      if (e.target && e.target.closest && (e.target.closest(".learn-piano-svg") || e.target.closest(".learn-piano-head") || e.target.closest("button"))) return;
      if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.carousel.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY, e);
    }, { passive: false });
    dom.carousel.addEventListener("touchend", onEnd);
    dom.carousel.addEventListener("touchcancel", onEnd);

    dom.carousel.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest("button") || e.target.closest(".learn-key") || e.target.closest(".learn-piano-head")) return;
      onStart(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", (e) => {
      if (isDragging) onMove(e.clientX, e.clientY, e);
    });
    window.addEventListener("mouseup", onEnd);

    window.addEventListener("resize", () => {
      if (dom.view.classList.contains("is-active")) applyTransform(0, false);
    });

    document.addEventListener("keydown", (e) => {
      if (!dom.view.classList.contains("is-active")) return;
      if (e.key === "Escape") closeGuide();
      else if (e.key === "ArrowRight") goToPage(currentIndex + 1, true);
      else if (e.key === "ArrowLeft") goToPage(currentIndex - 1, true);
    });
  }

  window.TrinoLearn = {
    init,
    open: openGuide,
    close: closeGuide,
    handleBack() {
      closeGuide();
      return true;
    },
    onLeave,
    _test: { GUIDES, QUIZ_POOLS, drawQuizChallenge, renderMiniPianoSVG, playExample, playSingleKey },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
