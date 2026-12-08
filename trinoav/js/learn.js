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
      dom.track.querySelectorAll(".learn-staff-note.is-lit, .learn-rhythm-item.is-lit, .learn-meter-beat.is-lit").forEach((el) => {
        el.classList.remove("is-lit");
      });
      dom.track.querySelectorAll("[data-rhythm-countin]").forEach((el) => {
        el.textContent = "";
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

  function scheduleMetronomeClick(ctx, time, accent) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(accent ? 1320 : 980, time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.18 : 0.12, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.05);
    exampleNodes.push(osc, gain);
  }

  const DUAL_NOTE_NAMES = [
    "Do",
    "Do♯ / Re♭",
    "Re",
    "Re♯ / Mi♭",
    "Mi",
    "Fa",
    "Fa♯ / Sol♭",
    "Sol",
    "Sol♯ / La♭",
    "La",
    "La♯ / Si♭",
    "Si",
  ];

  function formatMidiDualWithOct(midi) {
    const pc = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1;
    const base = DUAL_NOTE_NAMES[pc];
    if (base.includes("/")) {
      const [a, b] = base.split(" / ");
      return `${a}${oct} / ${b}${oct}`;
    }
    return `${base}${oct}`;
  }

  function playMeterDemo(beatsPerBar, cardEl) {
    stopPreviewAudio();
    const ctx = ensureAudioCtx();
    const beatSec = 0.65;
    const t0 = ctx ? ctx.currentTime + 0.04 : 0;
    const bars = 2;

    for (let bar = 0; bar < bars; bar++) {
      for (let b = 0; b < beatsPerBar; b++) {
        const stepIdx = bar * beatsPerBar + b;
        const onset = stepIdx * beatSec;
        const isAccent = b === 0;
        if (ctx) {
          scheduleMetronomeClick(ctx, t0 + onset, isAccent);
          // Todas las notas están en la misma línea (Sol4): mismo sonido, distinguiendo el pulso 1 solo por acento
          schedulePianoNote(ctx, 67, t0 + onset, beatSec * 0.6, isAccent ? 1.0 : 0.56);
        }
        if (cardEl) {
          const el = cardEl.querySelector(`[data-meter="${beatsPerBar}"][data-beat="${b + 1}"]`);
          if (el) {
            const onT = window.setTimeout(() => el.classList.add("is-lit"), onset * 1000);
            const offT = window.setTimeout(() => el.classList.remove("is-lit"), (onset + beatSec * 0.72) * 1000);
            highlightTimers.push(onT, offT);
          }
        }
      }
    }
  }

  function playRhythmDemo(pattern, cardEl) {
    if (!pattern || !pattern.length) return;
    stopPreviewAudio();
    const ctx = ensureAudioCtx();
    const beatSec = 0.8;
    const t0 = ctx ? ctx.currentTime + 0.04 : 0;
    const countEl = cardEl ? cardEl.querySelector("[data-rhythm-countin]") : null;

    // 2 clicks de entrada con el mismo sonido antes de que suenen las notas; durante las notas no suena el click
    if (ctx) {
      scheduleMetronomeClick(ctx, t0, true);
      scheduleMetronomeClick(ctx, t0 + beatSec, true);
    }
    if (countEl) {
      highlightTimers.push(
        window.setTimeout(() => { countEl.textContent = "Click 1"; }, 40),
        window.setTimeout(() => { countEl.textContent = "Click 2"; }, Math.round(beatSec * 1000) + 40),
        window.setTimeout(() => { countEl.textContent = ""; }, Math.round(2 * beatSec * 1000))
      );
    }

    let beatCursor = 0;
    pattern.forEach((item, idx) => {
      const onsetOffset = 2 * beatSec + beatCursor * beatSec;
      const durSec = item.beats * beatSec;
      if (item.sound && ctx) {
        schedulePianoNote(ctx, 67, t0 + onsetOffset, durSec * 0.86, 0.9);
      }
      if (cardEl) {
        const el = cardEl.querySelector(`[data-rhythm-idx="${idx}"]`);
        if (el) {
          const onT = window.setTimeout(() => el.classList.add("is-lit"), onsetOffset * 1000);
          const offT = window.setTimeout(
            () => el.classList.remove("is-lit"),
            (onsetOffset + durSec * 0.88) * 1000
          );
          highlightTimers.push(onT, offT);
        }
      }
      beatCursor += item.beats;
    });
  }

  function buildRhythmDemoCardHtml(cfg) {
    // ViewBox ancho fijo (380) con espaciado proporcional a la duración real de cada figura
    const pat = cfg.pattern || [];
    const width = 380;
    const height = 84;
    const startX = 34;
    const usableW = width - 68;
    const totalBeats = pat.reduce((acc, it) => acc + (Number(it.beats) || 1), 0) || 1;
    const beatW = usableW / totalBeats;

    const coords = [];
    let cursor = 0;
    for (let i = 0; i < pat.length; i++) {
      const b = Number(pat[i].beats) || 1;
      coords.push(startX + cursor * beatW + Math.min(18, beatW * 0.25));
      cursor += b;
    }

    const beamsSvg = [];
    for (let i = 0; i < pat.length - 1; i++) {
      if (pat[i].kind === "eb" && pat[i + 1].kind === "eb") {
        const x1 = coords[i] + 2.2;
        const x2 = coords[i + 1] + 3.4;
        beamsSvg.push(`<rect x="${x1.toFixed(1)}" y="20" width="${Math.max(4, x2 - x1).toFixed(1)}" height="4" class="rhythm-beam" />`);
        i += 1;
      }
    }

    const itemsSvg = pat
      .map((item, idx) => {
        const cx = coords[idx];
        const nextDist = idx < coords.length - 1 ? coords[idx + 1] - cx : beatW * (item.beats || 1);
        let glyph = "";
        let lbl = "";
        if (item.kind === "h") {
          glyph = `<ellipse cx="${cx - 1.5}" cy="46" rx="4.8" ry="3.4" transform="rotate(-18 ${cx - 1.5} 46)" class="rhythm-hollow" />
            <line x1="${cx + 2.8}" y1="45" x2="${cx + 2.8}" y2="22" class="rhythm-stroke" />`;
          lbl = "Blanca";
        } else if (item.kind === "hr") {
          glyph = `<rect x="${cx - 5.5}" y="41.5" width="11" height="4.5" class="rhythm-fill" />`;
          lbl = "Sil. blanca";
        } else if (item.kind === "qd") {
          glyph = `<ellipse cx="${cx - 2.5}" cy="46" rx="4.8" ry="3.4" transform="rotate(-18 ${cx - 2.5} 46)" class="rhythm-fill" />
            <line x1="${cx + 1.8}" y1="45" x2="${cx + 1.8}" y2="22" class="rhythm-stroke" />
            <circle cx="${cx + 7.5}" cy="42" r="1.9" class="rhythm-fill" />`;
          lbl = "Negra·";
        } else if (item.kind === "q") {
          glyph = `<ellipse cx="${cx - 1.5}" cy="46" rx="4.8" ry="3.4" transform="rotate(-18 ${cx - 1.5} 46)" class="rhythm-fill" />
            <line x1="${cx + 2.8}" y1="45" x2="${cx + 2.8}" y2="22" class="rhythm-stroke" />`;
          lbl = "Negra";
        } else if (item.kind === "qr") {
          glyph = `<path d="M${cx - 2} 28 L${cx + 3} 35 L${cx - 3} 42 L${cx + 3} 49 C${cx - 1} 48 ${cx - 4} 51 ${cx - 1} 55" class="rhythm-rest" />`;
          lbl = "Silencio";
        } else if (item.kind === "eb") {
          glyph = `<ellipse cx="${cx - 1.5}" cy="46" rx="4.8" ry="3.4" transform="rotate(-18 ${cx - 1.5} 46)" class="rhythm-fill" />
            <line x1="${cx + 2.8}" y1="45" x2="${cx + 2.8}" y2="22" class="rhythm-stroke" />`;
          lbl = nextDist < 42 ? "Cor." : "Corchea";
        } else if (item.kind === "e") {
          glyph = `<ellipse cx="${cx - 2}" cy="46" rx="4.8" ry="3.4" transform="rotate(-18 ${cx - 2} 46)" class="rhythm-fill" />
            <line x1="${cx + 2.3}" y1="45" x2="${cx + 2.3}" y2="22" class="rhythm-stroke" />
            <path d="M${cx + 2.3} 22 C${cx + 8} 24 ${cx + 10.5} 28 ${cx + 8.5} 34" class="rhythm-rest" />`;
          lbl = nextDist < 42 ? "Cor." : "Corchea";
        } else {
          glyph = `<circle cx="${cx - 1.5}" cy="35" r="2.2" class="rhythm-fill" />
            <path d="M${cx - 0.5} 36 C${cx + 3} 37.5 ${cx + 5.5} 34.5 ${cx + 6.5} 31 L${cx} 52" class="rhythm-rest" />`;
          lbl = nextDist < 42 ? "Sil." : "Silencio";
        }
        return `<g class="learn-rhythm-item" data-rhythm-idx="${idx}">
          ${glyph}
          <text x="${cx.toFixed(1)}" y="76" text-anchor="middle" class="learn-rhythm-lbl">${lbl}</text>
        </g>`;
      })
      .join("");

    const encoded = encodeURIComponent(JSON.stringify(pat));
    return `<div class="learn-staff-card learn-rhythm-card" data-rhythm-pattern="${encoded}">
      <div class="learn-piano-head">
        <span class="learn-piano-label">${cfg.title}</span>
        <span class="learn-rhythm-head-right">
          <span class="learn-rhythm-countin" data-rhythm-countin aria-live="polite"></span>
          <button type="button" class="learn-play-btn" data-rhythm-play>▶ Escuchar</button>
        </span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${width} ${height}" aria-label="${cfg.title}">
        <line x1="6" y1="26" x2="${width - 6}" y2="26" class="learn-staff-line" />
        <line x1="6" y1="36" x2="${width - 6}" y2="36" class="learn-staff-line" />
        <line x1="6" y1="46" x2="${width - 6}" y2="46" class="learn-staff-line" />
        <line x1="6" y1="56" x2="${width - 6}" y2="56" class="learn-staff-line" />
        <line x1="6" y1="66" x2="${width - 6}" y2="66" class="learn-staff-line" />
        ${beamsSvg.join("")}
        ${itemsSvg}
      </svg>
    </div>`;
  }

  // Glifos grabados exactos de Teclado (Llave de Sol y Llave de Fa) alineados a la izquierda
  const ENGRAVED_TREBLE_CLEF_PATH =
    "M11.8 73.2 Q11.8 69.7 12.9 66.8 Q13.9 63.9 15.7 61.4 Q17.5 58.9 19.9 56.7 Q22.3 54.5 25.1 52.3 Q24.5 49.0 24.4 45.2 Q24.4 38.8 26.4 34.8 Q28.4 30.7 31.7 30.7 Q34.1 30.7 35.5 33.3 Q37.0 35.9 37.0 40.9 Q37.0 47.3 33.7 51.8 Q32.6 53.3 31.2 54.8 Q29.8 56.3 28.0 57.8 Q28.7 61.6 29.4 65.8 Q34.0 65.8 36.8 68.6 Q39.7 71.5 39.7 76.2 Q39.7 80.0 37.9 82.7 Q36.0 85.4 33.0 86.7 Q33.3 89.0 33.5 91.0 Q33.6 93.0 33.6 94.9 Q33.6 99.8 31.4 102.0 Q29.1 104.2 25.4 104.2 Q21.7 104.2 19.6 102.1 Q17.4 99.9 17.4 97.4 Q17.4 95.2 18.6 93.8 Q19.9 92.4 21.9 92.4 Q24.0 92.4 25.1 93.7 Q26.2 94.9 26.2 96.8 Q26.2 97.8 25.9 98.6 Q25.5 99.4 24.8 100.0 Q24.1 100.5 23.2 100.6 Q22.3 100.8 21.3 100.6 Q22.6 102.4 25.5 102.4 Q28.7 102.4 30.3 100.5 Q32.0 98.6 32.0 94.9 Q32.0 93.2 31.8 91.3 Q31.6 89.4 31.3 87.2 Q29.6 87.6 27.7 87.6 Q24.3 87.6 21.4 86.7 Q18.5 85.8 16.4 83.9 Q14.2 82.1 13.0 79.4 Q11.8 76.7 11.8 73.2 Z M30.0 78.6 Q29.4 75.0 28.8 71.5 Q26.5 71.5 25.0 72.8 Q23.6 74.2 23.6 76.6 Q23.6 78.1 24.3 79.3 Q25.1 80.4 26.4 81.1 Q26.2 81.7 26.1 82.0 Q23.9 81.5 22.3 79.6 Q20.7 77.7 20.7 74.5 Q20.7 70.9 23.2 68.3 Q25.2 66.5 27.8 65.9 Q26.9 61.1 26.4 59.1 Q24.4 60.7 22.5 62.4 Q20.7 64.2 19.2 66.1 Q17.7 68.0 16.8 70.1 Q16.0 72.3 16.0 74.8 Q16.0 77.6 16.9 79.6 Q17.8 81.7 19.5 83.0 Q21.1 84.3 23.3 84.9 Q25.5 85.6 28.1 85.6 Q29.7 85.6 31.0 85.2 Q30.5 81.9 30.0 78.6 Z M26.9 51.1 Q30.7 48.3 32.4 45.6 Q34.2 42.9 34.2 40.1 Q34.2 38.7 33.5 37.7 Q32.9 36.7 31.7 36.7 Q29.4 36.7 28.0 40.0 Q26.6 43.1 26.6 47.8 Q26.6 49.3 26.9 51.1 Z M36.4 77.8 Q36.4 76.4 35.9 75.2 Q35.4 74.1 34.5 73.2 Q33.7 72.4 32.6 71.9 Q31.5 71.5 30.4 71.5 Q30.9 73.8 31.4 77.2 Q31.9 80.3 32.5 84.5 Q34.6 83.4 35.5 81.5 Q36.4 79.6 36.4 77.8 Z";

  const ENGRAVED_BASS_CLEF_PATH =
    "M21.7 127.2 Q24.2 127.2 26.3 128.2 Q28.3 129.1 29.8 130.7 Q31.3 132.3 32.0 134.5 Q32.8 136.8 32.8 139.4 Q32.8 141.3 32.5 143.0 Q32.2 144.8 31.5 146.4 Q30.9 148.0 30.0 149.5 Q29.1 151.0 28.1 152.4 Q27.1 153.6 25.8 154.7 Q24.6 155.8 23.2 156.8 Q21.9 157.7 20.5 158.5 Q19.1 159.3 17.8 159.8 Q16.5 160.4 15.5 160.7 Q14.4 161.0 13.7 161.0 Q13.1 161.0 13.1 160.5 Q13.1 160.3 13.3 160.1 Q13.6 160.0 13.9 159.8 Q17.5 158.3 20.3 156.0 Q23.2 153.6 25.1 150.5 Q26.4 148.2 27.2 145.6 Q27.9 143.0 27.9 140.0 Q27.9 137.9 27.4 136.0 Q26.9 134.1 26.0 132.6 Q25.0 131.2 23.6 130.3 Q22.2 129.5 20.4 129.5 Q19.5 129.5 18.6 129.8 Q17.7 130.0 17.0 130.6 Q16.2 131.1 15.7 131.9 Q15.2 132.7 15.2 133.7 Q15.6 133.5 16.2 133.4 Q16.7 133.3 17.5 133.3 Q18.4 133.3 19.1 133.6 Q19.9 133.9 20.5 134.5 Q21.1 135.0 21.4 135.9 Q21.7 136.7 21.7 137.8 Q21.7 140.0 20.4 141.2 Q19.1 142.4 16.9 142.4 Q15.8 142.4 14.9 142.1 Q13.9 141.7 13.2 141.0 Q12.5 140.3 12.1 139.2 Q11.6 138.0 11.6 136.6 Q11.6 134.7 12.4 133.0 Q13.1 131.3 14.5 130.0 Q15.8 128.7 17.7 128.0 Q19.5 127.2 21.7 127.2 Z M35.1 133.0 Q35.1 133.9 35.7 134.5 Q36.3 135.1 37.2 135.1 Q38.1 135.1 38.8 134.5 Q39.4 133.9 39.4 133.0 Q39.4 132.1 38.8 131.5 Q38.1 130.9 37.2 130.9 Q36.3 130.9 35.7 131.5 Q35.1 132.1 35.1 133.0 Z M35.1 143.0 Q35.1 143.9 35.7 144.5 Q36.3 145.1 37.2 145.1 Q38.1 145.1 38.8 144.5 Q39.4 143.9 39.4 143.0 Q39.4 142.1 38.8 141.5 Q38.1 140.9 37.2 140.9 Q36.3 140.9 35.7 141.5 Q35.1 142.1 35.1 143.0 Z";

  function buildClefDrawDemoHtml(type) {
    if (type === "treble") {
      // Mismas coordenadas del Teclado: líneas en 48, 58, 68, 78 (Sol4), 88
      return `<div class="learn-staff-card">
        <div class="learn-piano-head">
          <span class="learn-piano-label">Llave de Sol sobre el pentagrama (2ª línea = Sol4)</span>
        </div>
        <svg class="learn-staff-svg" viewBox="0 24 300 92" aria-label="Llave de Sol alineada a la izquierda sobre el pentagrama destacando la segunda línea">
          <line x1="6" y1="48" x2="294" y2="48" class="learn-staff-line" />
          <line x1="6" y1="58" x2="294" y2="58" class="learn-staff-line" />
          <line x1="6" y1="68" x2="294" y2="68" class="learn-staff-line" />
          <line x1="6" y1="78" x2="294" y2="78" class="learn-clef-ref-line" />
          <line x1="6" y1="88" x2="294" y2="88" class="learn-staff-line" />
          <path fill="#000000" d="${ENGRAVED_TREBLE_CLEF_PATH}" />
          <circle cx="28" cy="78" r="2.6" class="learn-clef-origin-dot" />
          <text x="54" y="75.5" class="learn-clef-callout">Sol4 (2ª línea, centro del espiral)</text>
        </svg>
      </div>`;
    }
    // Mismas coordenadas del Teclado para Clave de Fa: líneas en 128, 138 (Fa3), 148, 158, 168
    return `<div class="learn-staff-card">
      <div class="learn-piano-head">
        <span class="learn-piano-label">Llave de Fa sobre el pentagrama (4ª línea = Fa3)</span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 112 300 76" aria-label="Llave de Fa alineada a la izquierda sobre el pentagrama destacando la cuarta línea">
        <line x1="6" y1="128" x2="294" y2="128" class="learn-staff-line" />
        <line x1="6" y1="138" x2="294" y2="138" class="learn-clef-ref-line" />
        <line x1="6" y1="148" x2="294" y2="148" class="learn-staff-line" />
        <line x1="6" y1="158" x2="294" y2="158" class="learn-staff-line" />
        <line x1="6" y1="168" x2="294" y2="168" class="learn-staff-line" />
        <path fill="#000000" d="${ENGRAVED_BASS_CLEF_PATH}" />
        <text x="54" y="135.5" class="learn-clef-callout">Fa3 (4ª línea, entre los 2 puntos)</text>
      </svg>
    </div>`;
  }

  function playStaffSequence(midis, cardEl) {
    if (!midis || !midis.length) return;
    stopPreviewAudio();
    const ctx = ensureAudioCtx();
    const t0 = ctx ? ctx.currentTime + 0.02 : 0;
    const stepSec = midis.length > 10 ? 0.36 : 0.48;

    midis.forEach((m, i) => {
      const isLast = i === midis.length - 1;
      const delaySec = i * stepSec;
      const durSec = isLast ? 0.85 : stepSec * 0.92;
      if (ctx) schedulePianoNote(ctx, m, t0 + delaySec, durSec, 0.95);
      if (cardEl) {
        const noteEl = cardEl.querySelector(`[data-staff-idx="${i}"]`);
        if (noteEl) {
          const onT = window.setTimeout(() => noteEl.classList.add("is-lit"), delaySec * 1000);
          const offT = window.setTimeout(
            () => noteEl.classList.remove("is-lit"),
            delaySec * 1000 + Math.round(durSec * 900)
          );
          highlightTimers.push(onT, offT);
        }
      }
    });
  }

  function buildInteractiveStaffHtml(cfg) {
    // 5 líneas en y = 38, 48, 58, 68, 78 (5 px por grado diatónico, espacio superior para plicas)
    // Ancho mínimo 320 para que ejemplos con 2 o 3 notas no se vean gigantes
    const notes = cfg.notes || [];
    const padLeft = 42;
    const minW = 320;
    const isShort = notes.length <= 5;
    const spacing = isShort ? 64 : notes.length > 12 ? 19 : 26;
    const width = Math.max(minW, padLeft + notes.length * spacing + 8);
    const height = 124;
    const startX = isShort
      ? Math.max(76, Math.round((width + 46 - (notes.length - 1) * spacing) / 2))
      : padLeft + 6;

    const clefEl =
      cfg.clef === "bass"
        ? `<path fill="#000000" transform="translate(-5.6, -90)" d="${ENGRAVED_BASS_CLEF_PATH}" />`
        : `<path fill="#000000" transform="translate(-5.8, -10)" d="${ENGRAVED_TREBLE_CLEF_PATH}" />`;

    const notesSvg = notes
      .map((n, idx) => {
        const x = startX + idx * spacing;
        const y = 78 - n.step * 5;
        let ledgers = "";
        if (y >= 88) {
          for (let ly = 88; ly <= y; ly += 10) {
            ledgers += `<line x1="${x - 8}" y1="${ly}" x2="${x + 8}" y2="${ly}" class="learn-staff-ledger" />`;
          }
        } else if (y <= 28) {
          for (let ly = 28; ly >= y; ly -= 10) {
            ledgers += `<line x1="${x - 8}" y1="${ly}" x2="${x + 8}" y2="${ly}" class="learn-staff-ledger" />`;
          }
        }
        const stemDown = n.step >= 4;
        const stem = stemDown
          ? `<line x1="${x - 4.4}" y1="${y + 1}" x2="${x - 4.4}" y2="${y + 23}" class="learn-staff-stem" />`
          : `<line x1="${x + 4.4}" y1="${y - 1}" x2="${x + 4.4}" y2="${y - 23}" class="learn-staff-stem" />`;
        const acc = n.acc
          ? `<text x="${x - 9}" y="${y + 3.5}" text-anchor="middle" class="learn-staff-acc">${n.acc}</text>`
          : "";
        const lblY = idx % 2 === 0 ? height - 13 : height - 3;
        return `<g class="learn-staff-note" data-staff-idx="${idx}" data-staff-midi="${n.midi}">
          ${ledgers}
          ${acc}
          <ellipse cx="${x}" cy="${y}" rx="4.8" ry="3.4" transform="rotate(-18 ${x} ${y})" class="learn-staff-head" />
          ${stem}
          <text x="${x}" y="${lblY}" text-anchor="middle" class="learn-staff-lbl">${n.label}</text>
        </g>`;
      })
      .join("");

    const midisStr = notes.map((n) => n.midi).join(",");
    const btnHtml = cfg.playable
      ? `<button type="button" class="learn-play-btn learn-staff-play-btn" data-staff-play>▶ Escuchar</button>`
      : "";

    return `<div class="learn-staff-card" data-staff-midis="${midisStr}">
      <div class="learn-piano-head">
        <span class="learn-piano-label">${cfg.title}</span>
        ${btnHtml}
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${width} ${height}" aria-label="${cfg.title}">
        <line x1="4" y1="38" x2="${width - 4}" y2="38" class="learn-staff-line" />
        <line x1="4" y1="48" x2="${width - 4}" y2="48" class="learn-staff-line" />
        <line x1="4" y1="58" x2="${width - 4}" y2="58" class="learn-staff-line" />
        <line x1="4" y1="68" x2="${width - 4}" y2="68" class="learn-staff-line" />
        <line x1="4" y1="78" x2="${width - 4}" y2="78" class="learn-staff-line" />
        ${clefEl}
        ${notesSvg}
      </svg>
      <p class="learn-staff-hint">(Pincha cada nota para escuchar su sonido)</p>
    </div>`;
  }

  function buildGrandStaffCardHtml(title) {
    const seq = [
      { label: "Do2", staff: "bass", step: -4, midi: 36 },
      { label: "Mi2", staff: "bass", step: -2, midi: 40 },
      { label: "Sol2", staff: "bass", step: 0, midi: 43 },
      { label: "Do3", staff: "bass", step: 3, midi: 48 },
      { label: "Fa3", staff: "bass", step: 6, midi: 53 },
      { label: "La3", staff: "bass", step: 8, midi: 57 },
      { label: "Do4", staff: "bridge", step: 0, midi: 60 },
      { label: "Mi4", staff: "treble", step: 0, midi: 64 },
      { label: "Sol4", staff: "treble", step: 2, midi: 67 },
      { label: "Do5", staff: "treble", step: 5, midi: 72 },
      { label: "Fa5", staff: "treble", step: 8, midi: 77 },
      { label: "La5", staff: "treble", step: 10, midi: 81 },
      { label: "Do6", staff: "treble", step: 12, midi: 84 },
    ];
    // Treble lines: y = 30, 38, 46, 54, 62 (4px por paso: E4=62, F5=30)
    // Bass lines: y = 86, 94, 102, 110, 118 (4px por paso: A3=86, G2=118)
    // Bridge Do4: y = 74
    const width = 326;
    const height = 158;
    const padLeft = 42;
    const spacing = 21;

    const notesSvg = seq
      .map((n, idx) => {
        const x = padLeft + idx * spacing + 6;
        let y = 74;
        let ledgers = "";
        let stemDown = false;
        if (n.staff === "treble") {
          y = 62 - n.step * 4;
          stemDown = n.step >= 4;
          if (y <= 22) {
            for (let ly = 22; ly >= y; ly -= 8) {
              ledgers += `<line x1="${x - 7}" y1="${ly}" x2="${x + 7}" y2="${ly}" class="learn-staff-ledger" />`;
            }
          }
        } else if (n.staff === "bass") {
          y = 118 - n.step * 4;
          stemDown = n.step >= 4;
          if (y >= 126) {
            for (let ly = 126; ly <= y; ly += 8) {
              ledgers += `<line x1="${x - 7}" y1="${ly}" x2="${x + 7}" y2="${ly}" class="learn-staff-ledger" />`;
            }
          }
        } else {
          y = 74;
          stemDown = false;
          ledgers = `<line x1="${x - 8}" y1="74" x2="${x + 8}" y2="74" class="learn-staff-ledger" />`;
        }
        const stem = stemDown
          ? `<line x1="${x - 4.1}" y1="${y + 1}" x2="${x - 4.1}" y2="${y + 19}" class="learn-staff-stem" />`
          : `<line x1="${x + 4.1}" y1="${y - 1}" x2="${x + 4.1}" y2="${y - 19}" class="learn-staff-stem" />`;
        const isBridge = n.staff === "bridge";
        const lblY = idx % 2 === 0 ? 146 : 155;
        return `<g class="learn-staff-note${isBridge ? " is-bridge" : ""}" data-staff-idx="${idx}" data-staff-midi="${n.midi}">
          ${ledgers}
          <ellipse cx="${x}" cy="${y}" rx="4.5" ry="3.2" transform="rotate(-18 ${x} ${y})" class="learn-staff-head" />
          ${stem}
          <text x="${x}" y="${lblY}" text-anchor="middle" class="learn-staff-lbl">${n.label}</text>
        </g>`;
      })
      .join("");

    const midisStr = seq.map((n) => n.midi).join(",");
    return `<div class="learn-staff-card" data-staff-midis="${midisStr}">
      <div class="learn-piano-head">
        <span class="learn-piano-label">${title}</span>
        <button type="button" class="learn-play-btn learn-staff-play-btn" data-staff-play>▶ Escuchar</button>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${width} ${height}" aria-label="${title}">
        <line x1="6" y1="30" x2="6" y2="118" stroke="#000" stroke-width="2" />
        <line x1="6" y1="30" x2="${width - 4}" y2="30" class="learn-staff-line" />
        <line x1="6" y1="38" x2="${width - 4}" y2="38" class="learn-staff-line" />
        <line x1="6" y1="46" x2="${width - 4}" y2="46" class="learn-staff-line" />
        <line x1="6" y1="54" x2="${width - 4}" y2="54" class="learn-staff-line" />
        <line x1="6" y1="62" x2="${width - 4}" y2="62" class="learn-staff-line" />
        <line x1="6" y1="86" x2="${width - 4}" y2="86" class="learn-staff-line" />
        <line x1="6" y1="94" x2="${width - 4}" y2="94" class="learn-staff-line" />
        <line x1="6" y1="102" x2="${width - 4}" y2="102" class="learn-staff-line" />
        <line x1="6" y1="110" x2="${width - 4}" y2="110" class="learn-staff-line" />
        <line x1="6" y1="118" x2="${width - 4}" y2="118" class="learn-staff-line" />
        <path fill="#000000" transform="translate(0.56, -8.4) scale(0.8)" d="${ENGRAVED_TREBLE_CLEF_PATH}" />
        <path fill="#000000" transform="translate(0.72, -16.4) scale(0.8)" d="${ENGRAVED_BASS_CLEF_PATH}" />
        ${notesSvg}
      </svg>
      <p class="learn-staff-hint">(Pincha cada nota para escuchar su sonido)</p>
    </div>`;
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
    const whiteH = example.fullWidth ? 92 : 74;
    const blackW = 17;
    const blackH = example.fullWidth ? 56 : 46;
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
      if (!example.hideLabels && (example.showAllWhiteLabels || isAct || ((m % 12) + 12) % 12 === 0)) {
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

    const fullCls = example.fullWidth ? " learn-piano-svg--full" : "";
    return `<svg class="learn-piano-svg${fullCls}" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="Teclado de ejemplo: ${example.label || "24 teclas"}">${defs}${whiteGroups}${blackGroups}</svg>`;
  }

  function buildStaticKeyboardBaseSvg(opts) {
    const whiteW = 28;
    const whiteH = opts.whiteH || 94;
    const blackW = 17;
    const blackH = opts.blackH || 54;
    const topPad = opts.topPad || 8;
    const whitesCount = 14; // 2 octavas (Do a Si x 2)
    const totalW = whitesCount * whiteW;
    const totalH = topPad + whiteH + 6;
    const highlightWhites = opts.highlightWhites || {};
    const whiteLabels = opts.whiteLabels || {};

    let whitesSvg = "";
    for (let i = 0; i < whitesCount; i++) {
      const x = i * whiteW;
      const fill = highlightWhites[i] || "#ffffff";
      whitesSvg += `<rect x="${x}" y="${topPad}" width="${whiteW}" height="${whiteH}" fill="${fill}" stroke="#1f2937" stroke-width="1"/>`;
      if (whiteLabels[i]) {
        const lbl = whiteLabels[i];
        whitesSvg += `<text x="${x + whiteW / 2}" y="${topPad + whiteH - 8}" text-anchor="middle" fill="${lbl.color || "#0f172a"}" font-family="system-ui, sans-serif" font-size="10.5" font-weight="800">${lbl.text}</text>`;
      }
    }

    // Posiciones de teclas negras por octava (tras índice local 0=Do, 1=Re, 3=Fa, 4=Sol, 5=La)
    const blackAfterLocal = [0, 1, 3, 4, 5];
    let blacksSvg = "";
    for (let oct = 0; oct < 2; oct++) {
      for (const localIdx of blackAfterLocal) {
        const wIdx = oct * 7 + localIdx;
        const x = (wIdx + 1) * whiteW - blackW / 2;
        blacksSvg += `<rect x="${x.toFixed(1)}" y="${topPad}" width="${blackW}" height="${blackH}" rx="1.5" fill="#181b22" stroke="#111827" stroke-width="1"/>`;
      }
    }

    return { totalW, totalH, topPad, whiteW, whiteH, blackW, blackH, whitesSvg, blacksSvg };
  }

  function buildBlackGroupsDiagramHtml() {
    const kb = buildStaticKeyboardBaseSvg({ topPad: 24, whiteH: 92, blackH: 54 });
    const cy = kb.topPad + kb.blackH / 2;
    const groups = [
      { cx: 42, rx: 26.5, ry: 31, label: "2", stroke: "#0f766e", fill: "rgba(15, 118, 110, 0.14)" },
      { cx: 140, rx: 40.5, ry: 31, label: "3", stroke: "#b45309", fill: "rgba(180, 83, 9, 0.14)" },
      { cx: 238, rx: 26.5, ry: 31, label: "2", stroke: "#0f766e", fill: "rgba(15, 118, 110, 0.14)" },
      { cx: 336, rx: 40.5, ry: 31, label: "3", stroke: "#b45309", fill: "rgba(180, 83, 9, 0.14)" },
    ];
    const overlay = groups
      .map(
        (g) => `
        <ellipse cx="${g.cx}" cy="${cy}" rx="${g.rx}" ry="${g.ry}" fill="${g.fill}" stroke="${g.stroke}" stroke-width="2.2"/>
        <text x="${g.cx}" y="14" text-anchor="middle" fill="${g.stroke}" font-family="system-ui, sans-serif" font-size="12" font-weight="800">${g.label}</text>`
      )
      .join("");

    return `<div class="learn-staff-card">
      <div class="learn-piano-head">
        <span class="learn-piano-label">Grupos de 2 y 3 teclas negras en el teclado</span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${kb.totalW} ${kb.totalH}" role="img" aria-label="Imagen del teclado con los grupos de 2 y 3 teclas negras encerrados en óvalos">
        ${kb.whitesSvg}
        ${kb.blacksSvg}
        ${overlay}
      </svg>
    </div>`;
  }

  function buildBlackToWhiteArrowSvg(kb, bx, x2, y2, color) {
    const dir = x2 < bx ? -1 : 1;
    const x1 = bx + dir * 1;
    const y1 = kb.topPad + 44;
    const cx = bx + dir * 3;
    const cy = y2 - 2;
    const tx = x2 - cx;
    const ty = y2 - cy;
    const len = Math.hypot(tx, ty) || 1;
    const ux = tx / len;
    const uy = ty / len;
    const tipX = (x2 + ux * 2.2).toFixed(1);
    const tipY = (y2 + uy * 2.2).toFixed(1);
    const baseX = x2 - ux * 4.2;
    const baseY = y2 - uy * 4.2;
    const w1X = (baseX - uy * 3.4).toFixed(1);
    const w1Y = (baseY + ux * 3.4).toFixed(1);
    const w2X = (baseX + uy * 3.4).toFixed(1);
    const w2Y = (baseY - ux * 3.4).toFixed(1);
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    return `
      <path d="${d}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.2" fill="#ffffff" stroke="${color}" stroke-width="1.4"/>
      <polygon points="${tipX},${tipY} ${w1X},${w1Y} ${w2X},${w2Y}" fill="${color}"/>`;
  }

  function buildDoFaDiagramHtml() {
    const kb = buildStaticKeyboardBaseSvg({
      topPad: 8,
      whiteH: 98,
      blackH: 54,
      highlightWhites: {
        0: "#d1fae5",
        3: "#fef3c7",
        7: "#d1fae5",
        10: "#fef3c7",
      },
      whiteLabels: {
        0: { text: "Do", color: "#0f766e" },
        3: { text: "Fa", color: "#b45309" },
        7: { text: "Do", color: "#0f766e" },
        10: { text: "Fa", color: "#b45309" },
      },
    });

    const arrowsSvg = [
      { wIdx: 0, color: "#0f766e" },
      { wIdx: 3, color: "#b45309" },
      { wIdx: 7, color: "#0f766e" },
      { wIdx: 10, color: "#b45309" },
    ]
      .map(({ wIdx, color }) =>
        buildBlackToWhiteArrowSvg(kb, (wIdx + 1) * kb.whiteW, wIdx * kb.whiteW + 15, kb.topPad + 66, color)
      )
      .join("");

    return `<div class="learn-staff-card">
      <div class="learn-piano-head">
        <span class="learn-piano-label">Referencias: Do y Fa</span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${kb.totalW} ${kb.totalH}" role="img" aria-label="Imagen del teclado marcando Do y Fa con flechas desde Do sostenido hacia Do y desde Fa sostenido hacia Fa">
        ${kb.whitesSvg}
        ${kb.blacksSvg}
        ${arrowsSvg}
      </svg>
    </div>`;
  }

  function buildMiSiDiagramHtml() {
    const kb = buildStaticKeyboardBaseSvg({
      topPad: 8,
      whiteH: 98,
      blackH: 54,
      highlightWhites: {
        2: "#d1fae5",
        6: "#fef3c7",
        9: "#d1fae5",
        13: "#fef3c7",
      },
      whiteLabels: {
        2: { text: "Mi", color: "#0f766e" },
        6: { text: "Si", color: "#b45309" },
        9: { text: "Mi", color: "#0f766e" },
        13: { text: "Si", color: "#b45309" },
      },
    });

    const arrowsSvg = [
      { wIdx: 2, color: "#0f766e" },
      { wIdx: 6, color: "#b45309" },
      { wIdx: 9, color: "#0f766e" },
      { wIdx: 13, color: "#b45309" },
    ]
      .map(({ wIdx, color }) =>
        buildBlackToWhiteArrowSvg(kb, wIdx * kb.whiteW, wIdx * kb.whiteW + 13, kb.topPad + 66, color)
      )
      .join("");

    return `<div class="learn-staff-card">
      <div class="learn-piano-head">
        <span class="learn-piano-label">Referencias: Mi y Si</span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${kb.totalW} ${kb.totalH}" role="img" aria-label="Imagen del teclado marcando Mi y Si con flechas desde Re sostenido hacia Mi y desde La sostenido hacia Si">
        ${kb.whitesSvg}
        ${kb.blacksSvg}
        ${arrowsSvg}
      </svg>
    </div>`;
  }

  function buildReSolLaDiagramHtml() {
    const kb = buildStaticKeyboardBaseSvg({
      topPad: 8,
      whiteH: 98,
      blackH: 54,
      highlightWhites: {
        1: "#d1fae5",
        4: "#fef3c7",
        5: "#fef3c7",
        8: "#d1fae5",
        11: "#fef3c7",
        12: "#fef3c7",
      },
      whiteLabels: {
        1: { text: "Re", color: "#0f766e" },
        4: { text: "Sol", color: "#b45309" },
        5: { text: "La", color: "#b45309" },
        8: { text: "Re", color: "#0f766e" },
        11: { text: "Sol", color: "#b45309" },
        12: { text: "La", color: "#b45309" },
      },
    });

    const arrowSpecs = [];
    for (const oct of [0, 7]) {
      const reIdx = oct + 1;
      const solIdx = oct + 4;
      const laIdx = oct + 5;
      // 2 flechas hacia Re (desde Do# y Re#)
      arrowSpecs.push({ bx: reIdx * kb.whiteW, x2: reIdx * kb.whiteW + 9.5, color: "#0f766e" });
      arrowSpecs.push({ bx: (reIdx + 1) * kb.whiteW, x2: reIdx * kb.whiteW + 18.5, color: "#0f766e" });
      // 2 flechas hacia Sol y La (desde Fa# y La#)
      arrowSpecs.push({ bx: solIdx * kb.whiteW, x2: solIdx * kb.whiteW + 13, color: "#b45309" });
      arrowSpecs.push({ bx: (laIdx + 1) * kb.whiteW, x2: laIdx * kb.whiteW + 15, color: "#b45309" });
    }

    const arrowsSvg = arrowSpecs
      .map(({ bx, x2, color }) => buildBlackToWhiteArrowSvg(kb, bx, x2, kb.topPad + 66, color))
      .join("");

    return `<div class="learn-staff-card">
      <div class="learn-piano-head">
        <span class="learn-piano-label">Referencias: Re, Sol y La</span>
      </div>
      <svg class="learn-staff-svg" viewBox="0 0 ${kb.totalW} ${kb.totalH}" role="img" aria-label="Imagen del teclado marcando Re entre las 2 teclas negras y Sol y La entre las 3 teclas negras">
        ${kb.whitesSvg}
        ${kb.blacksSvg}
        ${arrowsSvg}
      </svg>
    </div>`;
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
    staff: {
      header: "Leer partitura",
      kicker: "Lección básica · Lectura",
      defaultReturnTab: "piano",
      pages: [
        {
          title: "El pentagrama y las líneas adicionales",
          quote: "Esta es una lección muy básica: solo incluye lo mínimo necesario para entender la partitura dentro de esta aplicación.",
          paragraphs: [
            "Una partitura usa un pentagrama de 5 líneas horizontales y 4 espacios. Las notas se ubican alternando línea y espacio: cuanto más arriba está la nota, más agudo suena.",
            "Cuando una nota es tan aguda o tan grave que se sale del pentagrama, se dibujan pequeñas líneas horizontales llamadas líneas adicionales. Por ejemplo, Do4 lleva una línea debajo del pentagrama, mientras La5 y Do6 llevan líneas por encima.",
          ],
          visualHtml: buildInteractiveStaffHtml({
            title: "Líneas, espacios y líneas adicionales (Do4 a Do6)",
            clef: "treble",
            playable: false,
            notes: [
              { label: "Do4", step: -2, midi: 60 },
              { label: "Re4", step: -1, midi: 62 },
              { label: "Mi4", step: 0, midi: 64 },
              { label: "Fa4", step: 1, midi: 65 },
              { label: "Sol4", step: 2, midi: 67 },
              { label: "La4", step: 3, midi: 69 },
              { label: "Si4", step: 4, midi: 71 },
              { label: "Do5", step: 5, midi: 72 },
              { label: "Re5", step: 6, midi: 74 },
              { label: "Mi5", step: 7, midi: 76 },
              { label: "Fa5", step: 8, midi: 77 },
              { label: "Sol5", step: 9, midi: 79 },
              { label: "La5", step: 10, midi: 81 },
              { label: "Si5", step: 11, midi: 83 },
              { label: "Do6", step: 12, midi: 84 },
            ],
          }),
        },
        {
          title: "Clave de Sol y Clave de Fa",
          paragraphs: [
            "Al inicio de cada pentagrama aparece un símbolo llamado Clave o Llave (ambos nombres significan lo mismo). Existen otras claves, como la Clave de Do, pero no las veremos aquí porque en esta aplicación solo usamos estas dos.",
          ],
          visualHtml: `<div class="learn-clef-plain-list">
            <div class="learn-clef-plain-row">
              <svg class="learn-clef-svg-plain" viewBox="10 29 32 77" aria-hidden="true"><path fill="currentColor" d="${ENGRAVED_TREBLE_CLEF_PATH}" /></svg>
              <p class="slide-text"><strong>Clave o Llave de Sol:</strong> se usa para rangos agudos y medios, comparables a las voces femeninas (soprano y mezzosoprano) o al registro alto de la voz humana.</p>
            </div>
            <div class="learn-clef-plain-row">
              <svg class="learn-clef-svg-plain learn-clef-svg-plain--bass" viewBox="10 125 32 38" aria-hidden="true"><path fill="currentColor" d="${ENGRAVED_BASS_CLEF_PATH}" /></svg>
              <p class="slide-text"><strong>Clave o Llave de Fa:</strong> se usa para rangos graves, comparables a las voces masculinas graves (barítono y bajo) o a instrumentos de registro grave.</p>
            </div>
          </div>`,
        },
        {
          title: "Cómo se dibuja la Llave de Sol",
          paragraphs: [
            "Conocer el dibujo de la llave es muy útil porque nos da la primera referencia inmediata para leer cualquier pentagrama sin memorizar todo de memoria.",
            "La Llave de Sol nace justo desde el centro de su espiral sobre la segunda línea desde abajo: esa línea siempre corresponde a la nota Sol (Sol4).",
          ],
          visualHtml: buildClefDrawDemoHtml("treble"),
        },
        {
          title: "Notas en Clave de Sol",
          paragraphs: [
            "Partiendo de Sol4 en la segunda línea, puedes contar hacia arriba y hacia abajo alternando línea y espacio. Las líneas de abajo hacia arriba son Mi, Sol, Si, Re, Fa y los espacios son Fa, La, Do, Mi. El Do central (Do4) queda en la primera línea adicional inferior.",
          ],
          visualHtml: buildInteractiveStaffHtml({
            title: "Clave de Sol (Do4 a Do6)",
            clef: "treble",
            playable: true,
            notes: [
              { label: "Do4", step: -2, midi: 60 },
              { label: "Re4", step: -1, midi: 62 },
              { label: "Mi4", step: 0, midi: 64 },
              { label: "Fa4", step: 1, midi: 65 },
              { label: "Sol4", step: 2, midi: 67 },
              { label: "La4", step: 3, midi: 69 },
              { label: "Si4", step: 4, midi: 71 },
              { label: "Do5", step: 5, midi: 72 },
              { label: "Re5", step: 6, midi: 74 },
              { label: "Mi5", step: 7, midi: 76 },
              { label: "Fa5", step: 8, midi: 77 },
              { label: "Sol5", step: 9, midi: 79 },
              { label: "La5", step: 10, midi: 81 },
              { label: "Si5", step: 11, midi: 83 },
              { label: "Do6", step: 12, midi: 84 },
            ],
          }),
        },
        {
          title: "Cómo se dibuja la Llave de Fa",
          paragraphs: [
            "Al igual que en la de Sol, el dibujo de la Llave de Fa facilita identificar al instante la primera nota del pentagrama: su punto inicial y los dos puntos a la derecha encierran la cuarta línea desde abajo, que siempre corresponde a la nota Fa (Fa3).",
            "Esta clave se utiliza habitualmente para instrumentos graves como bajos eléctricos, contrabajos, violonchelos y voces masculinas graves.",
          ],
          visualHtml: buildClefDrawDemoHtml("bass"),
        },
        {
          title: "Notas en Clave de Fa",
          paragraphs: [
            "Desde Fa3 en la cuarta línea, las líneas de abajo hacia arriba son Sol, Si, Re, Fa, La y los espacios son La, Do, Mi, Sol. El Do central (Do4) se ubica en la primera línea adicional superior.",
          ],
          visualHtml: buildInteractiveStaffHtml({
            title: "Clave de Fa (Do2 a Do4)",
            clef: "bass",
            playable: true,
            notes: [
              { label: "Do2", step: -4, midi: 36 },
              { label: "Re2", step: -3, midi: 38 },
              { label: "Mi2", step: -2, midi: 40 },
              { label: "Fa2", step: -1, midi: 41 },
              { label: "Sol2", step: 0, midi: 43 },
              { label: "La2", step: 1, midi: 45 },
              { label: "Si2", step: 2, midi: 47 },
              { label: "Do3", step: 3, midi: 48 },
              { label: "Re3", step: 4, midi: 50 },
              { label: "Mi3", step: 5, midi: 52 },
              { label: "Fa3", step: 6, midi: 53 },
              { label: "Sol3", step: 7, midi: 55 },
              { label: "La3", step: 8, midi: 57 },
              { label: "Si3", step: 9, midi: 59 },
              { label: "Do4", step: 10, midi: 60 },
            ],
          }),
        },
        {
          title: "Clave de Sol y Clave de Fa juntas",
          paragraphs: [
            "Ambas claves suelen usarse juntas uniendo sus dos pentagramas para representar un rango mucho más amplio. Es el formato habitual para instrumentos con un gran rango de notas, como el piano, y también el que verás en la sección Teclado de esta app.",
            "El punto exacto que une ambos pentagramas es el Do central (Do4), destacado en el centro.",
          ],
          visualHtml: buildGrandStaffCardHtml("Gran pentagrama · Do2 a Do6 (puente en Do4)"),
        },
        {
          title: "Alteraciones: sostenidos y bemoles",
          paragraphs: [
            "Las alteraciones modifican la altura de una nota en medio tono (1 semitono): el sostenido (♯) sube medio tono y el bemol (♭) baja medio tono.",
            "Cuando una nota lleva alteración, ese efecto se mantiene durante todo el compás para esa misma nota. Por eso existe el becuadro (♮), que anula la alteración y devuelve la nota a su estado natural. En partituras completas las alteraciones también pueden colocarse al inicio del pentagrama (lo que se llama armadura), pero no lo abordaremos ya que no se necesita para esta aplicación.",
            "En el primer ejemplo escucharás la misma nota Sol en tres formas: natural, sostenido y bemol. En el segundo ejemplo verás que dos notas escritas distinto (Sol♯ y La♭) suenan exactamente igual.",
          ],
          visualHtml:
            buildInteractiveStaffHtml({
              title: "Una misma nota: natural, sostenido y bemol",
              clef: "treble",
              playable: true,
              notes: [
                { label: "Sol4", step: 2, midi: 67 },
                { label: "Sol♯4", step: 2, acc: "♯", midi: 68 },
                { label: "Sol♭4", step: 2, acc: "♭", midi: 66 },
              ],
            }) +
            buildInteractiveStaffHtml({
              title: "Dos notas alteradas que suenan igual (Sol♯4 y La♭4)",
              clef: "treble",
              playable: true,
              notes: [
                { label: "Sol♯4", step: 2, acc: "♯", midi: 68 },
                { label: "La♭4", step: 3, acc: "♭", midi: 68 },
              ],
            }) +
            `<p class="slide-text">¿Por qué suenan igual? Porque el sostenido sube Sol medio tono y el bemol baja La medio tono, llegando exactamente al mismo sonido intermedio. En el teclado de abajo, toca la tecla negra a la derecha de Sol (Sol♯) y luego toca la tecla negra a la izquierda de La (La♭). ¿Ves que es la misma tecla y la misma nota?</p>
            <div class="learn-staff-card" data-enharmonic-demo>
              <div class="learn-piano-head">
                <span class="learn-piano-label">Comprueba Sol♯ y La♭ en el teclado</span>
              </div>
              <div class="learn-pk-piano-wrap" data-enharmonic-piano></div>
              <p class="learn-octave-result" data-enharmonic-result>Toca la tecla negra entre Sol y La.</p>
            </div>`,
        },
        {
          title: "La negra y el silencio de negra",
          paragraphs: [
            "La negra dura exactamente 1 pulso de sonido. El silencio de negra dura 1 pulso sin sonido. Al presionar Escuchar oirás 2 clicks de entrada para marcar el pulso y luego sonarán las figuras:",
          ],
          visualHtml:
            buildRhythmDemoCardHtml({
              title: "3 negras (1 pulso cada una)",
              pattern: [
                { kind: "q", beats: 1, sound: true },
                { kind: "q", beats: 1, sound: true },
                { kind: "q", beats: 1, sound: true },
              ],
            }) +
            buildRhythmDemoCardHtml({
              title: "Con silencio: 2 negras, 1 silencio y 1 negra",
              pattern: [
                { kind: "q", beats: 1, sound: true },
                { kind: "q", beats: 1, sound: true },
                { kind: "qr", beats: 1, sound: false },
                { kind: "q", beats: 1, sound: true },
              ],
            }),
        },
        {
          title: "La blanca y el silencio de blanca",
          paragraphs: [
            "La blanca tiene la cabeza hueca (sin rellenar) con plica y dura 2 pulsos de sonido, es decir, el doble que una negra.",
            "El silencio de blanca es un rectángulo apoyado sobre la tercera línea del pentagrama y dura 2 pulsos sin sonido.",
          ],
          visualHtml:
            buildRhythmDemoCardHtml({
              title: "2 blancas (2 pulsos cada una)",
              pattern: [
                { kind: "h", beats: 2, sound: true },
                { kind: "h", beats: 2, sound: true },
              ],
            }) +
            buildRhythmDemoCardHtml({
              title: "Combinación: 1 blanca y 1 silencio de blanca",
              pattern: [
                { kind: "h", beats: 2, sound: true },
                { kind: "hr", beats: 2, sound: false },
              ],
            }),
        },
        {
          title: "La corchea, las corcheas unidas y su silencio",
          paragraphs: [
            "La corchea dura medio pulso (caben 2 corcheas en cada pulso). Cuando aparece aislada se dibuja con un corchete, y cuando van dos corcheas seguidas dentro del mismo pulso se unen con una barra horizontal para leer el ritmo de un vistazo.",
            "En la partitura, la distancia horizontal entre corcheas es exactamente la mitad de la distancia de una negra. El silencio de corchea dura medio pulso sin sonido.",
          ],
          visualHtml:
            buildRhythmDemoCardHtml({
              title: "Corcheas unidas por barra y negras",
              pattern: [
                { kind: "eb", beats: 0.5, sound: true },
                { kind: "eb", beats: 0.5, sound: true },
                { kind: "q", beats: 1, sound: true },
                { kind: "eb", beats: 0.5, sound: true },
                { kind: "eb", beats: 0.5, sound: true },
                { kind: "q", beats: 1, sound: true },
              ],
            }) +
            buildRhythmDemoCardHtml({
              title: "Corcheas sueltas con silencios de corchea",
              pattern: [
                { kind: "e", beats: 0.5, sound: true },
                { kind: "e", beats: 0.5, sound: true },
                { kind: "er", beats: 0.5, sound: false },
                { kind: "e", beats: 0.5, sound: true },
                { kind: "er", beats: 0.5, sound: false },
                { kind: "e", beats: 0.5, sound: true },
              ],
            }),
        },
        {
          title: "El puntillo (negra con puntillo)",
          paragraphs: [
            "Un punto colocado a la derecha de cualquier figura le suma la mitad de su propia duración. En esta aplicación verás sobre todo la negra con puntillo: dura 1,5 pulsos (1 pulso de la negra más 0,5 pulsos del puntillo).",
            "Lo más habitual es que después de una negra con puntillo (1,5 pulsos) aparezca una corchea suelta (0,5 pulsos) para completar exactamente 2 pulsos.",
          ],
          visualHtml:
            buildRhythmDemoCardHtml({
              title: "Negra con puntillo (1,5) + corchea (0,5) + blanca (2)",
              pattern: [
                { kind: "qd", beats: 1.5, sound: true },
                { kind: "e", beats: 0.5, sound: true },
                { kind: "h", beats: 2, sound: true },
              ],
            }) +
            buildRhythmDemoCardHtml({
              title: "Dos grupos de negra con puntillo y corchea",
              pattern: [
                { kind: "qd", beats: 1.5, sound: true },
                { kind: "e", beats: 0.5, sound: true },
                { kind: "qd", beats: 1.5, sound: true },
                { kind: "e", beats: 0.5, sound: true },
              ],
            }),
        },
        {
          title: "Otras figuras y reglas dentro del compás",
          quote: "En esta aplicación trabajarás con blancas, negras, negras con puntillo, corcheas (sueltas o unidas por barra) y sus silencios.",
          paragraphs: [
            "En la notación musical completa existen también la redonda (4 pulsos), la semicorchea (1/4 de pulso) y símbolos como ligaduras, matices de volumen y barras de repetición.",
            "Además, cuando una nota lleva sostenido (♯) dentro de un compás, esa alteración se mantiene automáticamente para la misma nota hasta terminar ese compás, salvo que aparezca un becuadro (♮) que la devuelva a natural.",
          ],
        },
        {
          title: "Qué es un compás (4/4, 3/4 y otros)",
          paragraphs: [
            "El compás organiza los pulsos en grupos regulares para facilitar la lectura y sentir el acento de la música. Los compases se separan entre sí mediante líneas verticales llamadas líneas divisorias, y el final de una pieza se marca con una doble barra.",
            "La cifra al inicio indica cuántos pulsos caben en cada compás: en 4/4 se cuentan 4 negras por compás (1, 2, 3, 4), el más común en música popular. En 3/4 se cuentan 3 negras por compás (1, 2, 3), típico del vals. También existen otros compases como 2/4 o 6/8.",
          ],
          visualHtml: `<div class="learn-staff-card" data-meter-demo>
            <div class="learn-piano-head">
              <span class="learn-piano-label">Escucha el acento del compás</span>
              <span class="learn-rhythm-head-right">
                <button type="button" class="learn-play-btn" data-meter-play="4">▶ 4/4</button>
                <button type="button" class="learn-play-btn" data-meter-play="3">▶ 3/4</button>
              </span>
            </div>
            <svg class="learn-staff-svg" viewBox="0 0 380 86" aria-label="Ejemplo de compás de 4/4 y 3/4 separados por barras verticales">
              <line x1="8" y1="24" x2="372" y2="24" stroke="#000" stroke-width="0.9" />
              <line x1="8" y1="33" x2="372" y2="33" stroke="#000" stroke-width="0.9" />
              <line x1="8" y1="42" x2="372" y2="42" stroke="#000" stroke-width="0.9" />
              <line x1="8" y1="51" x2="372" y2="51" stroke="#000" stroke-width="0.9" />
              <line x1="8" y1="60" x2="372" y2="60" stroke="#000" stroke-width="0.9" />
              <text x="18" y="40" font-size="16" font-weight="700" font-family="Times New Roman, serif" fill="#000">4</text>
              <text x="18" y="57" font-size="16" font-weight="700" font-family="Times New Roman, serif" fill="#000">4</text>
              <g class="learn-meter-beat" data-meter="4" data-beat="1"><ellipse cx="62" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 62 51)" class="rhythm-fill" /><line x1="66.2" y1="50" x2="66.2" y2="28" class="rhythm-stroke" /><text x="62" y="76" text-anchor="middle" class="learn-meter-num">1</text></g>
              <g class="learn-meter-beat" data-meter="4" data-beat="2"><ellipse cx="100" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 100 51)" class="rhythm-fill" /><line x1="104.2" y1="50" x2="104.2" y2="28" class="rhythm-stroke" /><text x="100" y="76" text-anchor="middle" class="learn-meter-num">2</text></g>
              <g class="learn-meter-beat" data-meter="4" data-beat="3"><ellipse cx="138" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 138 51)" class="rhythm-fill" /><line x1="142.2" y1="50" x2="142.2" y2="28" class="rhythm-stroke" /><text x="138" y="76" text-anchor="middle" class="learn-meter-num">3</text></g>
              <g class="learn-meter-beat" data-meter="4" data-beat="4"><ellipse cx="176" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 176 51)" class="rhythm-fill" /><line x1="180.2" y1="50" x2="180.2" y2="28" class="rhythm-stroke" /><text x="176" y="76" text-anchor="middle" class="learn-meter-num">4</text></g>
              <line x1="208" y1="24" x2="208" y2="60" stroke="#8a6830" stroke-width="1.8" />
              <text x="208" y="15" text-anchor="middle" font-size="9" font-weight="700" fill="#8a6830">Línea divisoria</text>
              <text x="220" y="40" font-size="16" font-weight="700" font-family="Times New Roman, serif" fill="#000">3</text>
              <text x="220" y="57" font-size="16" font-weight="700" font-family="Times New Roman, serif" fill="#000">4</text>
              <g class="learn-meter-beat" data-meter="3" data-beat="1"><ellipse cx="260" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 260 51)" class="rhythm-fill" /><line x1="264.2" y1="50" x2="264.2" y2="28" class="rhythm-stroke" /><text x="260" y="76" text-anchor="middle" class="learn-meter-num">1</text></g>
              <g class="learn-meter-beat" data-meter="3" data-beat="2"><ellipse cx="298" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 298 51)" class="rhythm-fill" /><line x1="302.2" y1="50" x2="302.2" y2="28" class="rhythm-stroke" /><text x="298" y="76" text-anchor="middle" class="learn-meter-num">2</text></g>
              <g class="learn-meter-beat" data-meter="3" data-beat="3"><ellipse cx="336" cy="51" rx="4.5" ry="3.2" transform="rotate(-18 336 51)" class="rhythm-fill" /><line x1="340.2" y1="50" x2="340.2" y2="28" class="rhythm-stroke" /><text x="336" y="76" text-anchor="middle" class="learn-meter-num">3</text></g>
              <line x1="366" y1="24" x2="366" y2="60" stroke="#000" stroke-width="1.1" />
              <line x1="371" y1="24" x2="371" y2="60" stroke="#000" stroke-width="2.4" />
            </svg>
          </div>`,
        },
        {
          title: "Ponte a prueba",
          isStaffNoteQuiz: true,
        },
      ],
    },
    piano_keys: {
      header: "Notas en el piano",
      kicker: "Lección básica · Teclado",
      defaultReturnTab: "piano",
      pages: [
        {
          title: "Lo básico para ubicarte en el teclado",
          quote: "Esta es una lección básica con lo mínimo necesario para reconocer cualquier nota en el teclado de la aplicación.",
          paragraphs: [
            "A primera vista todas las teclas blancas parecen iguales, pero las teclas negras son el mapa. Siempre vienen agrupadas en bloques alternados de 2 teclas negras y 3 teclas negras.",
            "Con solo mirar esos dos grupos puedes encontrar cualquier nota en menos de un segundo.",
          ],
          visualHtml: buildBlackGroupsDiagramHtml(),
        },
        {
          title: "Ubicar las teclas blancas",
          paragraphs: [
            "A partir de los grupos de 2 teclas negras o de 3 teclas negras puedes ubicar las notas de las teclas blancas en todo el teclado:",
            "La tecla blanca inmediatamente a la izquierda de las 2 teclas negras siempre es Do.",
            "La tecla blanca inmediatamente a la izquierda de las 3 teclas negras siempre es Fa.",
          ],
          visualHtml:
            buildDoFaDiagramHtml() +
            `<p class="slide-text">La tecla blanca inmediatamente a la derecha de las 2 teclas negras siempre es Mi.</p>
            <p class="slide-text">La tecla blanca inmediatamente a la derecha de las 3 teclas negras siempre es Si.</p>` +
            buildMiSiDiagramHtml() +
            `<p class="slide-text">Entre el grupo de 2 teclas negras siempre está Re.</p>
            <p class="slide-text">Dentro del grupo de 3 teclas negras siempre están Sol y La (Sol a la izquierda y La a la derecha).</p>` +
            buildReSolLaDiagramHtml(),
        },
        {
          title: "Conocer todas las notas blancas",
          paragraphs: [
            "Una vez que ubicas Do y Fa, el resto de las teclas blancas sigue siempre el mismo orden hacia la derecha: Do, Re, Mi, Fa, Sol, La, Si.",
            "En el bloque de 2 negras quedan Do, Re y Mi. En el bloque de 3 negras quedan Fa, Sol, La y Si. Escucha o toca todas las notas blancas:",
          ],
          examples: [
            { label: "Todas las notas blancas (Do a Si en 2 octavas)", midis: [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71], startMidi: 48, endMidi: 71, fullWidth: true, showAllWhiteLabels: true, playMode: "scale" },
          ],
        },
        {
          title: "Conocer todas las notas negras",
          paragraphs: [
            "Las teclas negras corresponden a las notas alteradas (medio tono entre dos teclas blancas). Cada tecla negra puede nombrarse de dos maneras según la tecla blanca de referencia:",
            "Como sostenido (♯) de la nota blanca a su izquierda (sube medio tono) o como bemol (♭) de la nota blanca a su derecha (baja medio tono). Por ejemplo: Do♯ y Re♭ son la misma tecla negra, igual que Fa♯ y Sol♭, o Sol♯ y La♭.",
          ],
          visualHtml: `<div class="learn-staff-card" data-blackkeys-demo>
            <div class="learn-piano-head">
              <span class="learn-piano-label">Todas las notas negras (♯ y ♭ en 2 octavas)</span>
              <button type="button" class="learn-play-btn" data-blackkeys-play>▶ Escuchar</button>
            </div>
            <div class="learn-pk-piano-wrap" data-blackkeys-piano></div>
            <p class="learn-octave-result" data-blackkeys-result>Toca cualquier tecla negra para ver sus dos nombres.</p>
          </div>`,
        },
        {
          title: "Cómo se repiten las octavas",
          paragraphs: [
            "Después de Si vuelve a empezar otro Do, más agudo, y todo el patrón de 7 teclas blancas y 5 negras (12 teclas en total) se repite idéntico a lo largo del teclado.",
            "Toca cualquier tecla en el teclado de abajo: al soltarla, sonará automáticamente la misma nota una octava más aguda o más grave y verás el nombre de ambas notas.",
          ],
          visualHtml: `<div class="learn-staff-card learn-octave-demo" data-octave-demo>
            <div class="learn-piano-head">
              <span class="learn-piano-label">Toca una tecla y escucha su octava</span>
            </div>
            <div class="learn-pk-piano-wrap" data-octave-piano></div>
            <p class="learn-octave-result" data-octave-result>Toca cualquier tecla para escuchar su octava.</p>
          </div>`,
        },
        {
          title: "Ponte a prueba",
          isPianoKeysQuiz: true,
        },
      ],
    },
    bpm: {
      header: "Entender los BPM",
      kicker: "Lección básica · Pulso y ritmo",
      defaultReturnTab: "modulos",
      pages: [
        {
          title: "Qué significan los BPM",
          quote: "Esta es una lección básica con lo mínimo necesario para entender el pulso y la velocidad en los ejercicios de la aplicación.",
          paragraphs: [
            "BPM significa pulsos por minuto (Beats Per Minute). Indica qué tan rápido o lento avanza el latido constante de un ejercicio o canción.",
            "Por ejemplo: a 60 BPM hay exactamente 1 pulso cada segundo. A 120 BPM hay 2 pulsos por segundo (el doble de rápido). En esta app puedes ajustar los BPM en los módulos con pulso para practicar más lento al inicio.",
          ],
          visualHtml: `<div class="learn-diagram-box">
            <div class="learn-bpm-compare">
              <div class="learn-bpm-row"><strong>60 BPM</strong><span>1 pulso cada segundo (lento y cómodo para estudiar)</span></div>
              <div class="learn-bpm-row"><strong>90 BPM</strong><span>1,5 pulsos por segundo (pulso moderado)</span></div>
              <div class="learn-bpm-row"><strong>120 BPM</strong><span>2 pulsos por segundo (ágil, el doble que 60 BPM)</span></div>
            </div>
          </div>`,
        },
        {
          title: "Relación entre BPM y figuras musicales",
          paragraphs: [
            "Qué figura equivale a 1 pulso depende del compás. En los compases más comunes como 4/4 o 3/4 (que son los que usamos en esta aplicación), cada pulso de BPM corresponde a 1 negra.",
            "Dentro de 4/4 o 3/4, una corchea dura la mitad de una negra, por lo que caben 2 corcheas en cada pulso. Los silencios siguen la misma regla: 1 silencio de negra dura 1 pulso y 1 silencio de corchea dura medio pulso.",
            "Si bajas los BPM, tanto las negras como las corcheas y sus silencios se vuelven proporcionalmente más largos, dándote más tiempo para afinar.",
          ],
          visualHtml: `<div class="learn-diagram-box">
            <div class="learn-bpm-compare">
              <div class="learn-bpm-row"><strong>En 4/4 o 3/4: 1 pulso = 1 negra</strong><span>Si estás en 60 BPM, cada negra dura 1 segundo</span></div>
              <div class="learn-bpm-row"><strong>En 4/4 o 3/4: 1 pulso = 2 corcheas</strong><span>En 60 BPM, cada corchea dura medio segundo (0,5 s)</span></div>
              <div class="learn-bpm-row"><strong>Silencios</strong><span>Misma duración que su figura, pero en pausa sin sonido</span></div>
            </div>
          </div>
          <div class="learn-note-callout">
            <strong>Aclaración importante (compás de 6/8)</strong>
            <p>Que la negra valga 1 pulso solo aplica en compases con denominador 4 (como 4/4 o 3/4). En compases como 6/8 esto cambia: allí la figura que vale 1 pulso es la corchea (y una negra equivale a 2 pulsos).</p>
          </div>`,
        },
        {
          title: "Ponte a prueba",
          isMcqQuiz: true,
        },
      ],
    },
  };

  /* ==================== PONTE A PRUEBA (OPCIÓN MÚLTIPLE PARA LECCIONES BÁSICAS) ==================== */
  const MCQ_QUIZ_POOLS = {
    staff: [
      {
        prompt: "¿Para qué sirven las líneas adicionales (pequeñas rayas) fuera del pentagrama?",
        options: ["Para separar compases", "Para escribir notas más graves o más agudas que salen de las 5 líneas", "Para indicar silencio", "Para subir el volumen"],
        answer: 1,
        explain: "Las líneas adicionales extienden el pentagrama por abajo (como Do4) o por arriba (como La5 y Do6).",
      },
      {
        prompt: "¿Para qué tipo de notas se usa la Clave de Fa?",
        options: ["Notas muy agudas", "Notas graves", "Solo silencios", "No se usa en la app"],
        answer: 1,
        explain: "La Clave de Fa se usa para notas graves (como Do2 a Do4) y la Clave de Sol para notas medias y altas.",
      },
      {
        prompt: "¿Qué hace un sostenido (♯) delante de una nota?",
        options: ["Baja la nota medio tono", "Sube la nota medio tono", "Duplica su duración", "La convierte en silencio"],
        answer: 1,
        explain: "El sostenido (♯) sube la nota 1 semitono y el bemol (♭) la baja 1 semitono.",
      },
      {
        prompt: "¿Cuánto dura una blanca en un compás de 4/4?",
        options: ["2 pulsos (el doble de una negra)", "Medio pulso", "4 pulsos", "1,5 pulsos"],
        answer: 0,
        explain: "La blanca tiene cabeza hueca y dura 2 pulsos, igual que su silencio apoyado sobre la tercera línea.",
      },
      {
        prompt: "¿Qué hace el puntillo a la derecha de una negra?",
        options: ["La acorta a la mitad", "Le suma medio pulso (dura 1,5 pulsos)", "Sube la nota medio tono", "La convierte en silencio"],
        answer: 1,
        explain: "El puntillo suma la mitad del valor de la figura: una negra (1 pulso) con puntillo dura 1,5 pulsos.",
      },
      {
        prompt: "¿Qué representan dos notas negras unidas por una barra horizontal arriba o abajo?",
        options: ["Dos blancas seguidas", "Dos corcheas agrupadas dentro de un mismo pulso", "Un acorde simultáneo", "Dos silencios"],
        answer: 1,
        explain: "Dos corcheas seguidas dentro del mismo pulso se unen con una barra horizontal para facilitar la lectura del ritmo.",
      },
      {
        prompt: "¿Qué pasa si una nota lleva sostenido (♯) y vuelve a aparecer más adelante en el mismo compás?",
        options: ["Vuelve a ser natural automáticamente", "Sigue siendo sostenida hasta el final del compás salvo que aparezca un becuadro (♮)", "Sube otro semitono más", "Se vuelve silencio"],
        answer: 1,
        explain: "Una alteración rige para esa misma nota durante todo el compás y se cancela con un becuadro (♮) o al cruzar la línea divisoria.",
      },
      {
        prompt: "¿Cuánto dura una redonda en comparación con una negra?",
        options: ["2 pulsos", "4 pulsos", "Medio pulso", "1 pulso"],
        answer: 1,
        explain: "La redonda dura 4 pulsos, la blanca 2 pulsos, la negra 1 pulso y la corchea medio pulso.",
      },
      {
        prompt: "¿Qué indica un compás de 3/4?",
        options: ["4 negras por compás", "3 negras por compás (se cuenta 1, 2, 3)", "3 corcheas por segundo", "3 silencios obligatorios"],
        answer: 1,
        explain: "En un compás de 3/4 caben 3 pulsos de negra entre cada línea divisoria.",
      },
      {
        prompt: "¿Cómo se separan los compases en una partitura?",
        options: ["Con espacios en blanco", "Con líneas verticales (líneas divisorias)", "Con sostenidos", "Con claves de Do"],
        answer: 1,
        explain: "Las líneas divisorias verticales separan un compás del siguiente.",
      },
    ],
    piano_keys: [
      {
        prompt: "¿Dónde se encuentra siempre la nota Do en el teclado?",
        options: ["A la izquierda del grupo de 2 teclas negras", "A la izquierda del grupo de 3 teclas negras", "En medio de las 2 teclas negras", "A la derecha del grupo de 3 teclas negras"],
        answer: 0,
        explain: "La tecla blanca inmediatamente a la izquierda de cada grupo de 2 teclas negras siempre es Do.",
      },
      {
        prompt: "¿Dónde se encuentra siempre la nota Fa en el teclado?",
        options: ["A la derecha de las 2 teclas negras", "A la izquierda del grupo de 3 teclas negras", "En el centro de las 3 teclas negras", "Justo antes de Do"],
        answer: 1,
        explain: "La tecla blanca inmediatamente a la izquierda de cada grupo de 3 teclas negras siempre es Fa.",
      },
      {
        prompt: "¿Cuántas teclas en total (blancas y negras) abarca una octava antes de repetir el patrón?",
        options: ["7 teclas", "10 teclas", "12 teclas", "14 teclas"],
        answer: 2,
        explain: "Cada octava tiene 7 teclas blancas y 5 teclas negras (12 semitonos) antes de repetirse.",
      },
      {
        prompt: "¿Cuál es la diferencia entre Do3, Do4 y Do5?",
        options: ["Son notas completamente distintas", "Son la misma nota Do en distintas octavas (de más grave a más aguda)", "Solo cambia el volumen", "Do5 es más grave que Do3"],
        answer: 1,
        explain: "El número indica la octava: Do3 es más grave, Do4 es el Do central y Do5 es una octava más aguda.",
      },
      {
        prompt: "Si partes en Do y avanzas por las teclas blancas hacia la derecha, ¿qué nota viene después de Mi?",
        options: ["Re", "Sol", "Fa", "La"],
        answer: 2,
        explain: "El orden de las teclas blancas siempre es Do, Re, Mi, Fa, Sol, La, Si.",
      },
    ],
    bpm: [
      {
        prompt: "¿Qué significa 60 BPM?",
        options: ["60 notas por segundo", "1 pulso cada segundo (60 pulsos por minuto)", "2 pulsos por segundo", "60 segundos por nota"],
        answer: 1,
        explain: "60 pulsos por minuto equivale exactamente a 1 pulso cada segundo.",
      },
      {
        prompt: "¿Cuál de estos tempos es más rápido?",
        options: ["60 BPM", "80 BPM", "120 BPM", "Todos duran igual"],
        answer: 2,
        explain: "A mayor número de BPM, hay más pulsos por minuto y la música avanza más rápido.",
      },
      {
        prompt: "Si el pulso equivale a una negra, ¿cuánto dura una corchea?",
        options: ["2 pulsos", "1 pulso completo", "Medio pulso", "4 pulsos"],
        answer: 2,
        explain: "La corchea dura medio pulso, por eso entran 2 corcheas en cada pulso de negra.",
      },
      {
        prompt: "A 60 BPM (1 pulso por segundo), ¿cuánto dura un silencio de negra?",
        options: ["1 segundo sin sonido", "2 segundos de sonido", "Medio segundo sin sonido", "No tiene duración fija"],
        answer: 0,
        explain: "El silencio de negra dura exactamente 1 pulso (1 segundo a 60 BPM) sin sonido.",
      },
      {
        prompt: "Si bajas los BPM de 100 a 70 en un ejercicio, ¿qué ocurre?",
        options: ["Las notas cambian de altura", "Las negras y corcheas duran más tiempo, dando más calma para afinar", "Solo se alargan los silencios", "Desaparecen las corcheas"],
        answer: 1,
        explain: "Al bajar los BPM, cada pulso dura más y todas las figuras y silencios se vuelven proporcionalmente más lentos.",
      },
    ],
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

  function mountMcqQuizSlide(slideEl, topicKey) {
    const pool = MCQ_QUIZ_POOLS[topicKey];
    if (!pool || !pool.length) return;

    const metaEl = slideEl.querySelector("[data-quiz-meta]");
    const promptEl = slideEl.querySelector("[data-quiz-prompt]");
    const optsEl = slideEl.querySelector("[data-quiz-options]");
    const fbEl = slideEl.querySelector("[data-quiz-fb]");
    const nextBtn = slideEl.querySelector("[data-quiz-next]");

    let deck = shuffleArray(pool);
    let qIndex = 0;
    let totalAsked = 0;
    let score = 0;
    let answered = false;

    const renderQuestion = () => {
      if (qIndex >= deck.length) {
        deck = shuffleArray(pool);
        qIndex = 0;
      }

      answered = false;
      totalAsked++;
      const item = deck[qIndex];
      if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;
      if (promptEl) promptEl.textContent = item.prompt;
      if (fbEl) {
        fbEl.hidden = true;
        fbEl.textContent = "";
      }
      if (nextBtn) {
        nextBtn.hidden = true;
        nextBtn.textContent = "Siguiente ›";
      }

      if (optsEl) {
        optsEl.innerHTML = item.options
          .map(
            (opt, i) =>
              `<button type="button" class="learn-mcq-btn" data-mcq-idx="${i}">${opt}</button>`
          )
          .join("");
        optsEl.querySelectorAll(".learn-mcq-btn").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (answered) return;
            answered = true;
            const picked = Number(btn.getAttribute("data-mcq-idx"));
            const isOk = picked === item.answer;
            if (isOk) score++;
            if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;

            optsEl.querySelectorAll(".learn-mcq-btn").forEach((b, bi) => {
              b.disabled = true;
              if (bi === item.answer) b.classList.add("is-correct");
              else if (bi === picked && !isOk) b.classList.add("is-wrong");
            });

            if (fbEl) {
              fbEl.hidden = false;
              fbEl.className = `learn-quiz-feedback ${isOk ? "is-ok" : "is-err"}`;
              fbEl.textContent = (isOk ? "Correcto. " : "No exactamente. ") + item.explain;
            }
            if (nextBtn) nextBtn.hidden = false;
          });
        });
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        qIndex++;
        renderQuestion();
      });
    }

    renderQuestion();
  }

  const STAFF_QUIZ_NATURAL_POOL = [
    { id: "Do4", letter: "Do", label: "Do4 (Do central)", plainLabel: "Do", staff: "bridge", step: 0, midi: 60, explain: "Do4 es la nota puente con una línea adicional entre la Clave de Sol y la Clave de Fa." },
    { id: "Sol4", letter: "Sol", label: "Sol4", plainLabel: "Sol", staff: "treble", step: 2, midi: 67, explain: "Sol4 está en la 2ª línea de la Clave de Sol, justo donde nace su espiral." },
    { id: "Fa3", letter: "Fa", label: "Fa3", plainLabel: "Fa", staff: "bass", step: 6, midi: 53, explain: "Fa3 está en la 4ª línea de la Clave de Fa, justo entre sus dos puntos." },
    { id: "Mi4", letter: "Mi", label: "Mi4", plainLabel: "Mi", staff: "treble", step: 0, midi: 64, explain: "Mi4 está en la 1ª línea (la más baja) de la Clave de Sol." },
    { id: "Do5", letter: "Do", label: "Do5", plainLabel: "Do", staff: "treble", step: 5, midi: 72, explain: "Do5 está en el 3º espacio de la Clave de Sol." },
    { id: "Do3", letter: "Do", label: "Do3", plainLabel: "Do", staff: "bass", step: 3, midi: 48, explain: "Do3 está en el 2º espacio de la Clave de Fa." },
    { id: "La4", letter: "La", label: "La4", plainLabel: "La", staff: "treble", step: 3, midi: 69, explain: "La4 está en el 2º espacio de la Clave de Sol, justo sobre Sol4." },
    { id: "Sol2", letter: "Sol", label: "Sol2", plainLabel: "Sol", staff: "bass", step: 0, midi: 43, explain: "Sol2 está en la 1ª línea (la más baja) de la Clave de Fa." },
  ];

  const STAFF_QUIZ_ACC_POOL = [
    {
      id: "Fa#4",
      letter: "Fa",
      label: "Fa♯4",
      plainLabel: "Fa sostenido (Fa♯)",
      staff: "treble",
      step: 1,
      acc: "♯",
      midi: 66,
      confusers: [
        { id: "Fab4_c", letter: "Fa", staff: "treble", step: 1, acc: "♭", midi: 64 },
        { id: "Sol#4_c", letter: "Sol", staff: "treble", step: 2, acc: "♯", midi: 68 },
      ],
      explain: "Fa♯4 está en el 1º espacio de la Clave de Sol con sostenido (♯) delante.",
    },
    {
      id: "Sib4",
      letter: "Si",
      label: "Si♭4",
      plainLabel: "Si bemol (Si♭)",
      staff: "treble",
      step: 4,
      acc: "♭",
      midi: 70,
      confusers: [
        { id: "Si#4_c", letter: "Si", staff: "treble", step: 4, acc: "♯", midi: 72 },
        { id: "Lab4_c", letter: "La", staff: "treble", step: 3, acc: "♭", midi: 68 },
      ],
      explain: "Si♭4 está en la 3ª línea (línea central) de la Clave de Sol con bemol (♭) delante.",
    },
    {
      id: "Do#4",
      letter: "Do",
      label: "Do♯4",
      plainLabel: "Do sostenido (Do♯)",
      staff: "bridge",
      step: 0,
      acc: "♯",
      midi: 61,
      confusers: [
        { id: "Re#4_c", letter: "Re", staff: "treble", step: -1, acc: "♯", midi: 63 },
        { id: "Do4_nat_c", letter: "Do", staff: "bridge", step: 0, midi: 60 },
      ],
      explain: "Do♯4 es el Do central con una línea adicional y sostenido (♯) delante.",
    },
    {
      id: "Mib4",
      letter: "Mi",
      label: "Mi♭4",
      plainLabel: "Mi bemol (Mi♭)",
      staff: "treble",
      step: 0,
      acc: "♭",
      midi: 63,
      confusers: [
        { id: "Mi4_nat_c", letter: "Mi", staff: "treble", step: 0, midi: 64 },
        { id: "Reb4_c", letter: "Re", staff: "treble", step: -1, acc: "♭", midi: 61 },
      ],
      explain: "Mi♭4 está en la 1ª línea de la Clave de Sol con bemol (♭) delante.",
    },
    {
      id: "Sib3",
      letter: "Si",
      label: "Si♭3",
      plainLabel: "Si bemol (Si♭)",
      staff: "bass",
      step: 9,
      acc: "♭",
      midi: 58,
      confusers: [
        { id: "Lab3_c", letter: "La", staff: "bass", step: 8, acc: "♭", midi: 56 },
        { id: "Fa#3_c", letter: "Fa", staff: "bass", step: 6, acc: "♯", midi: 54 },
      ],
      explain: "Si♭3 se ubica justo sobre la 5ª línea de la Clave de Fa con bemol (♭) delante.",
    },
    {
      id: "Sol#3",
      letter: "Sol",
      label: "Sol♯3",
      plainLabel: "Sol sostenido (Sol♯)",
      staff: "bass",
      step: 7,
      acc: "♯",
      midi: 56,
      confusers: [
        { id: "Solb3_c", letter: "Sol", staff: "bass", step: 7, acc: "♭", midi: 54 },
        { id: "Fa#3_c2", letter: "Fa", staff: "bass", step: 6, acc: "♯", midi: 54 },
      ],
      explain: "Sol♯3 está en el 4º espacio de la Clave de Fa con sostenido (♯) delante.",
    },
  ];

  function renderStaffQuizSvg(triplet) {
    // Gran pentagrama con 3 negras (con plica) en posiciones bien separadas para pinchar fácilmente
    // Treble lines: y = 26, 36, 46, 56, 66 (5px por paso: E4=66, F5=26)
    // Bass lines: y = 96, 106, 116, 126, 136 (5px por paso: A3=96, G2=136)
    // Bridge Do4: y = 81
    const width = 300;
    const height = 160;
    const xs = [106, 178, 250];

    const notesSvg = triplet
      .map((n, idx) => {
        const x = xs[idx];
        let y = 81;
        let ledgers = "";
        let stemDown = false;
        if (n.staff === "treble") {
          y = 66 - n.step * 5;
          stemDown = n.step >= 4;
          if (y <= 16) {
            for (let ly = 16; ly >= y; ly -= 10) {
              ledgers += `<line x1="${x - 10}" y1="${ly}" x2="${x + 10}" y2="${ly}" class="learn-staff-ledger" />`;
            }
          }
        } else if (n.staff === "bass") {
          y = 136 - n.step * 5;
          stemDown = n.step >= 4;
          if (y >= 146) {
            for (let ly = 146; ly <= y; ly += 10) {
              ledgers += `<line x1="${x - 10}" y1="${ly}" x2="${x + 10}" y2="${ly}" class="learn-staff-ledger" />`;
            }
          }
        } else {
          y = 81;
          stemDown = false;
          ledgers = `<line x1="${x - 11}" y1="81" x2="${x + 11}" y2="81" class="learn-staff-ledger" />`;
        }
        const stem = stemDown
          ? `<line x1="${x - 6.4}" y1="${y + 1}" x2="${x - 6.4}" y2="${y + 28}" class="staff-quiz-stem" />`
          : `<line x1="${x + 6.4}" y1="${y - 1}" x2="${x + 6.4}" y2="${y - 28}" class="staff-quiz-stem" />`;
        const acc = n.acc
          ? `<text x="${x - 16}" y="${y + 5}" text-anchor="middle" class="staff-quiz-acc">${n.acc}</text>`
          : "";

        return `<g class="staff-quiz-note" data-sq-idx="${idx}" data-sq-midi="${n.midi}">
          <rect x="${x - 24}" y="${y - 26}" width="48" height="54" fill="transparent" />
          ${ledgers}
          ${acc}
          <ellipse cx="${x}" cy="${y}" rx="7" ry="5" transform="rotate(-18 ${x} ${y})" class="staff-quiz-head" />
          ${stem}
        </g>`;
      })
      .join("");

    return `<svg class="learn-staff-svg staff-quiz-svg" viewBox="0 0 ${width} ${height}" aria-label="Gran pentagrama con 3 notas negras">
      <line x1="6" y1="26" x2="6" y2="136" stroke="#000" stroke-width="2" />
      <line x1="6" y1="26" x2="${width - 4}" y2="26" class="learn-staff-line" />
      <line x1="6" y1="36" x2="${width - 4}" y2="36" class="learn-staff-line" />
      <line x1="6" y1="46" x2="${width - 4}" y2="46" class="learn-staff-line" />
      <line x1="6" y1="56" x2="${width - 4}" y2="56" class="learn-staff-line" />
      <line x1="6" y1="66" x2="${width - 4}" y2="66" class="learn-staff-line" />
      <line x1="6" y1="96" x2="${width - 4}" y2="96" class="learn-staff-line" />
      <line x1="6" y1="106" x2="${width - 4}" y2="106" class="learn-staff-line" />
      <line x1="6" y1="116" x2="${width - 4}" y2="116" class="learn-staff-line" />
      <line x1="6" y1="126" x2="${width - 4}" y2="126" class="learn-staff-line" />
      <line x1="6" y1="136" x2="${width - 4}" y2="136" class="learn-staff-line" />
      <path fill="#000000" transform="translate(0.2, -22)" d="${ENGRAVED_TREBLE_CLEF_PATH}" />
      <path fill="#000000" transform="translate(0.4, -32)" d="${ENGRAVED_BASS_CLEF_PATH}" />
      ${notesSvg}
    </svg>`;
  }

  function mountStaffNoteQuizSlide(slideEl) {
    const metaEl = slideEl.querySelector("[data-quiz-meta]");
    const promptEl = slideEl.querySelector("[data-quiz-prompt]");
    const staffWrap = slideEl.querySelector("[data-quiz-staff]");
    const fbEl = slideEl.querySelector("[data-quiz-fb]");
    const nextBtn = slideEl.querySelector("[data-quiz-next]");

    const buildDeck = () => {
      // Primero 4 notas básicas (alternando pedir con octava y solo el nombre sin ambigüedad)
      // Luego 3 notas con sostenidos y bemoles, siempre con 2 distractores confusores (alterados o misma letra)
      const natTargets = shuffleArray(STAFF_QUIZ_NATURAL_POOL).slice(0, 4);
      const accTargets = shuffleArray(STAFF_QUIZ_ACC_POOL).slice(0, 3);

      const makeNaturalQuestion = (target, askWithOctave) => {
        // Si pide solo el nombre (ej. "Fa"), ningún distractor puede repetir esa misma letra (cero ambigüedad)
        const candidates = STAFF_QUIZ_NATURAL_POOL.filter((x) => {
          if (x.id === target.id || x.midi === target.midi) return false;
          if (!askWithOctave && x.letter === target.letter) return false;
          return true;
        });
        const distractors = shuffleArray(candidates).slice(0, 2);
        const triplet = shuffleArray([target, ...distractors]);
        return {
          target,
          triplet,
          promptLabel: askWithOctave ? target.label : target.plainLabel,
        };
      };

      const makeAccQuestion = (target, askWithOctave) => {
        // Incluye siempre sus 2 distractores diseñados para confundir (misma nota con otra alteración / nota vecina alterada)
        const triplet = shuffleArray([target, ...target.confusers]);
        return {
          target,
          triplet,
          promptLabel: askWithOctave ? target.label : target.plainLabel,
        };
      };

      return [
        ...natTargets.map((t, i) => makeNaturalQuestion(t, i % 2 === 1)),
        ...accTargets.map((t, i) => makeAccQuestion(t, i % 2 === 0)),
      ];
    };

    let deck = buildDeck();
    let qIndex = 0;
    let totalAsked = 0;
    let score = 0;
    let answered = false;

    const renderQuestion = () => {
      if (qIndex >= deck.length) {
        deck = buildDeck();
        qIndex = 0;
      }

      answered = false;
      totalAsked++;
      const q = deck[qIndex];
      if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;
      if (promptEl) promptEl.textContent = `Pincha ${q.promptLabel} en el pentagrama:`;
      if (fbEl) {
        fbEl.hidden = true;
        fbEl.textContent = "";
      }
      if (nextBtn) {
        nextBtn.hidden = true;
        nextBtn.textContent = "Siguiente ›";
      }

      if (staffWrap) {
        staffWrap.innerHTML = renderStaffQuizSvg(q.triplet);
        staffWrap.querySelectorAll(".staff-quiz-note").forEach((noteEl) => {
          noteEl.addEventListener("click", (e) => {
            e.stopPropagation();
            const idx = Number(noteEl.getAttribute("data-sq-idx"));
            const picked = q.triplet[idx];
            if (!picked) return;
            stopPreviewAudio();
            const ctx = ensureAudioCtx();
            if (ctx) schedulePianoNote(ctx, picked.midi, ctx.currentTime + 0.01, 0.7, 0.95);

            if (answered) return;
            answered = true;
            const isOk = picked.id === q.target.id;
            if (isOk) {
              score++;
              noteEl.classList.add("is-quiz-ok");
            } else {
              noteEl.classList.add("is-quiz-err");
              const okIdx = q.triplet.findIndex((x) => x.id === q.target.id);
              const okEl = staffWrap.querySelector(`[data-sq-idx="${okIdx}"]`);
              if (okEl) okEl.classList.add("is-quiz-ok");
            }
            if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;

            if (fbEl) {
              fbEl.hidden = false;
              fbEl.className = `learn-quiz-feedback ${isOk ? "is-ok" : "is-err"}`;
              fbEl.textContent = (isOk ? "Correcto. " : "No exactamente. ") + q.target.explain;
            }
            if (nextBtn) nextBtn.hidden = false;
          });
        });
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        qIndex++;
        renderQuestion();
      });
    }

    renderQuestion();
  }

  const PIANO_KEYS_NATURAL_POOL = [
    { pc: 0, label: "un Do", explain: "Do es la tecla blanca inmediatamente a la izquierda del grupo de 2 teclas negras." },
    { pc: 7, label: "un Sol", explain: "Sol está dentro del grupo de 3 teclas negras, entre la primera y la segunda tecla negra." },
    { pc: 5, label: "un Fa", explain: "Fa es la tecla blanca inmediatamente a la izquierda del grupo de 3 teclas negras." },
    { pc: 2, label: "un Re", explain: "Re es la tecla blanca que está justo en medio del grupo de 2 teclas negras." },
    { pc: 4, label: "un Mi", explain: "Mi es la tecla blanca inmediatamente a la derecha del grupo de 2 teclas negras." },
    { pc: 9, label: "un La", explain: "La está dentro del grupo de 3 teclas negras, entre la segunda y la tercera tecla negra." },
    { pc: 11, label: "un Si", explain: "Si es la tecla blanca inmediatamente a la derecha del grupo de 3 teclas negras." },
  ];

  const PIANO_KEYS_ACC_POOL = [
    { pc: 6, label: "un Fa sostenido (Fa♯)", explain: "Fa♯ es la primera tecla negra del grupo de 3 teclas negras (medio tono sobre Fa)." },
    { pc: 10, label: "un Si bemol (Si♭)", explain: "Si♭ es la tercera tecla negra del grupo de 3 teclas negras (medio tono debajo de Si)." },
    { pc: 3, label: "un Mi bemol (Mi♭)", explain: "Mi♭ es la segunda tecla negra del grupo de 2 teclas negras (medio tono debajo de Mi)." },
    { pc: 1, label: "un Do sostenido (Do♯)", explain: "Do♯ es la primera tecla negra del grupo de 2 teclas negras (medio tono sobre Do)." },
    { pc: 8, label: "un Sol sostenido (Sol♯)", explain: "Sol♯ es la tecla negra central del grupo de 3 teclas negras (medio tono sobre Sol)." },
  ];

  function mountPianoKeysQuizSlide(slideEl) {
    const metaEl = slideEl.querySelector("[data-quiz-meta]");
    const promptEl = slideEl.querySelector("[data-quiz-prompt]");
    const pianoWrap = slideEl.querySelector("[data-quiz-piano]");
    const fbEl = slideEl.querySelector("[data-quiz-fb]");
    const nextBtn = slideEl.querySelector("[data-quiz-next]");

    const buildDeck = () => {
      const naturals = shuffleArray(PIANO_KEYS_NATURAL_POOL).slice(0, 4);
      const accs = shuffleArray(PIANO_KEYS_ACC_POOL).slice(0, 3);
      return [...naturals, ...accs];
    };

    let deck = buildDeck();
    let qIndex = 0;
    let totalAsked = 0;
    let score = 0;
    let answered = false;

    const renderQuestion = () => {
      if (qIndex >= deck.length) {
        deck = buildDeck();
        qIndex = 0;
      }

      answered = false;
      totalAsked++;
      const item = deck[qIndex];
      if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;
      if (promptEl) promptEl.textContent = `Identifica y toca ${item.label} en el teclado:`;
      if (fbEl) {
        fbEl.hidden = true;
        fbEl.textContent = "";
      }
      if (nextBtn) {
        nextBtn.hidden = true;
        nextBtn.textContent = "Siguiente ›";
      }

      if (pianoWrap) {
        pianoWrap.innerHTML = renderMiniPianoSVG({
          midis: [],
          startMidi: 48,
          endMidi: 71,
          fullWidth: true,
          hideLabels: true,
        });
        const svgEl = pianoWrap.querySelector(".learn-piano-svg");
        if (svgEl) {
          let pendingPress = null;

          const evaluateQuizPress = (midi, keyEl) => {
            if (answered) return;
            answered = true;
            const pc = ((midi % 12) + 12) % 12;
            const isOk = pc === item.pc;
            if (isOk) {
              score++;
              keyEl.classList.add("is-quiz-ok");
            } else {
              keyEl.classList.add("is-quiz-err");
              svgEl.querySelectorAll(".learn-key[data-midi]").forEach((k) => {
                const km = Number(k.getAttribute("data-midi"));
                if (((km % 12) + 12) % 12 === item.pc) k.classList.add("is-quiz-ok");
              });
            }
            if (metaEl) metaEl.textContent = `Pregunta ${totalAsked} · Aciertos: ${score}`;
            if (fbEl) {
              fbEl.hidden = false;
              fbEl.className = `learn-quiz-feedback ${isOk ? "is-ok" : "is-err"}`;
              fbEl.textContent = (isOk ? "Correcto. " : "No exactamente. ") + item.explain;
            }
            if (nextBtn) nextBtn.hidden = false;
          };

          svgEl.querySelectorAll(".learn-key[data-midi]").forEach((keyEl) => {
            const onPress = (e) => {
              if (e.button !== undefined && e.button !== 0) return;
              e.stopPropagation();
              if (e.cancelable && e.type !== "touchstart") e.preventDefault();
              const midi = Number(keyEl.getAttribute("data-midi"));
              if (!Number.isFinite(midi)) return;
              playSingleKey(midi, svgEl, keyEl);
              const pt = e.touches && e.touches[0] ? e.touches[0] : e;
              pendingPress = {
                midi,
                keyEl,
                startX: pt.clientX || 0,
                startY: pt.clientY || 0,
              };
            };

            const onRelease = (e) => {
              keyEl.classList.remove("is-playing");
              if (!pendingPress || pendingPress.keyEl !== keyEl) return;
              const pt = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0] : e;
              const dx = Math.abs((pt.clientX || 0) - pendingPress.startX);
              const dy = Math.abs((pt.clientY || 0) - pendingPress.startY);
              const { midi } = pendingPress;
              pendingPress = null;
              if (dx <= 14 && dy <= 18) {
                evaluateQuizPress(midi, keyEl);
              }
            };

            const onCancel = () => {
              keyEl.classList.remove("is-playing");
              if (pendingPress && pendingPress.keyEl === keyEl) {
                pendingPress = null;
              }
            };

            if (window.PointerEvent) {
              keyEl.addEventListener("pointerdown", onPress);
              keyEl.addEventListener("pointerup", onRelease);
              keyEl.addEventListener("pointercancel", onCancel);
              keyEl.addEventListener("pointerleave", onCancel);
            } else {
              keyEl.addEventListener("touchstart", onPress, { passive: true });
              keyEl.addEventListener("touchend", onRelease);
              keyEl.addEventListener("touchcancel", onCancel);
              keyEl.addEventListener("mousedown", onPress);
              keyEl.addEventListener("mouseup", onRelease);
              keyEl.addEventListener("mouseleave", onCancel);
            }
          });
        }
      }
    };

    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        qIndex++;
        renderQuestion();
      });
    }

    renderQuestion();
  }

  function openGuide(topicKey, returnTarget) {
    const guide = GUIDES[topicKey];
    if (!guide || !dom) return;

    stopPreviewAudio();
    returnTab = returnTarget || guide.defaultReturnTab || topicKey;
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

        if (page.isStaffNoteQuiz) {
          return `<article class="learn-slide" data-learn-staff-quiz="${topicKey}" aria-label="Página ${idx + 1} de ${total}: ${page.title}">
            <div class="slide-meta">
              <span>${guide.kicker}</span>
              <span>${numPad} / ${totalPad}</span>
            </div>
            <h2 class="slide-title">${page.title}</h2>
            <div class="learn-quiz-box">
              <div class="learn-quiz-meta" data-quiz-meta></div>
              <p class="learn-quiz-prompt" data-quiz-prompt></p>
              <div class="learn-pk-piano-wrap" data-quiz-staff></div>
              <div class="learn-quiz-feedback" data-quiz-fb hidden></div>
              <button type="button" class="learn-quiz-btn learn-quiz-btn--primary" data-quiz-next hidden style="width: 100%;">Siguiente ›</button>
            </div>
          </article>`;
        }

        if (page.isPianoKeysQuiz) {
          return `<article class="learn-slide" data-learn-pk-quiz="${topicKey}" aria-label="Página ${idx + 1} de ${total}: ${page.title}">
            <div class="slide-meta">
              <span>${guide.kicker}</span>
              <span>${numPad} / ${totalPad}</span>
            </div>
            <h2 class="slide-title">${page.title}</h2>
            <div class="learn-quiz-box">
              <div class="learn-quiz-meta" data-quiz-meta></div>
              <p class="learn-quiz-prompt" data-quiz-prompt></p>
              <div class="learn-pk-piano-wrap" data-quiz-piano></div>
              <div class="learn-mcq-options" data-quiz-options></div>
              <div class="learn-quiz-feedback" data-quiz-fb hidden></div>
              <button type="button" class="learn-quiz-btn learn-quiz-btn--primary" data-quiz-next hidden style="width: 100%;">Siguiente ›</button>
            </div>
          </article>`;
        }

        if (page.isMcqQuiz) {
          return `<article class="learn-slide" data-learn-mcq-quiz="${topicKey}" aria-label="Página ${idx + 1} de ${total}: ${page.title}">
            <div class="slide-meta">
              <span>${guide.kicker}</span>
              <span>${numPad} / ${totalPad}</span>
            </div>
            <h2 class="slide-title">${page.title}</h2>
            <div class="learn-quiz-box">
              <div class="learn-quiz-meta" data-quiz-meta></div>
              <p class="learn-quiz-prompt" data-quiz-prompt></p>
              <div class="learn-mcq-options" data-quiz-options></div>
              <div class="learn-quiz-feedback" data-quiz-fb hidden></div>
              <button type="button" class="learn-quiz-btn learn-quiz-btn--primary" data-quiz-next hidden style="width: 100%;">Siguiente ›</button>
            </div>
          </article>`;
        }

        const quoteHtml = page.quote ? `<blockquote class="slide-quote">${page.quote}</blockquote>` : "";
        const parasHtml = (page.paragraphs || []).map((p) => `<p class="slide-text">${p}</p>`).join("");
        const visualHtml = page.visualHtml || "";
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
          ${visualHtml}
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

    dom.track.querySelectorAll(".learn-staff-card").forEach((card) => {
      const rawMidis = (card.getAttribute("data-staff-midis") || "")
        .split(",")
        .map(Number)
        .filter((n) => Number.isFinite(n) && n > 0);
      const playBtn = card.querySelector("[data-staff-play]");
      if (playBtn && rawMidis.length) {
        playBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          playStaffSequence(rawMidis, card);
        });
      }
      card.querySelectorAll(".learn-staff-note[data-staff-midi]").forEach((noteEl) => {
        noteEl.addEventListener("click", (e) => {
          e.stopPropagation();
          const midi = Number(noteEl.getAttribute("data-staff-midi"));
          if (!Number.isFinite(midi)) return;
          stopPreviewAudio();
          const ctx = ensureAudioCtx();
          if (ctx) schedulePianoNote(ctx, midi, ctx.currentTime + 0.01, 0.7, 0.95);
          noteEl.classList.add("is-lit");
          highlightTimers.push(window.setTimeout(() => noteEl.classList.remove("is-lit"), 620));
        });
      });
    });

    dom.track.querySelectorAll(".learn-rhythm-card").forEach((card) => {
      const btn = card.querySelector("[data-rhythm-play]");
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        try {
          const pat = JSON.parse(decodeURIComponent(card.getAttribute("data-rhythm-pattern") || "[]"));
          playRhythmDemo(pat, card);
        } catch (_) {}
      });
    });

    const quizSlide = dom.track.querySelector("[data-learn-quiz]");
    if (quizSlide) mountQuizSlide(quizSlide, topicKey);

    const mcqSlide = dom.track.querySelector("[data-learn-mcq-quiz]");
    if (mcqSlide) mountMcqQuizSlide(mcqSlide, topicKey);

    const pkSlide = dom.track.querySelector("[data-learn-pk-quiz]");
    if (pkSlide) mountPianoKeysQuizSlide(pkSlide);

    const staffQuizSlide = dom.track.querySelector("[data-learn-staff-quiz]");
    if (staffQuizSlide) mountStaffNoteQuizSlide(staffQuizSlide);

    // Demo interactiva de compás 4/4 y 3/4
    dom.track.querySelectorAll("[data-meter-demo]").forEach((card) => {
      card.querySelectorAll("[data-meter-play]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const beats = Number(btn.getAttribute("data-meter-play")) || 4;
          playMeterDemo(beats, card);
        });
      });
    });

    // Demo interactiva de Sol# y Lab en Alteraciones (sin pre-resaltar la respuesta)
    dom.track.querySelectorAll("[data-enharmonic-demo]").forEach((box) => {
      const wrap = box.querySelector("[data-enharmonic-piano]");
      const resEl = box.querySelector("[data-enharmonic-result]");
      if (!wrap) return;
      wrap.innerHTML = renderMiniPianoSVG({
        midis: [],
        startMidi: 60,
        endMidi: 71,
        fullWidth: true,
        showAllWhiteLabels: true,
      });
      const svgEl = wrap.querySelector(".learn-piano-svg");
      if (!svgEl) return;
      svgEl.querySelectorAll(".learn-key[data-midi]").forEach((keyEl) => {
        keyEl.addEventListener("click", (e) => {
          e.stopPropagation();
          const midi = Number(keyEl.getAttribute("data-midi"));
          if (!Number.isFinite(midi)) return;
          playSingleKey(midi, svgEl, keyEl);
          if (!resEl) return;
          if (midi === 68) {
            resEl.textContent = "Tocaste Sol♯4 / La♭4: es la misma tecla negra y exactamente el mismo sonido.";
          } else {
            resEl.textContent = `Tocaste ${formatMidiDualWithOct(midi)}. Prueba tocar la tecla negra entre Sol y La.`;
          }
        });
      });
    });

    // Demo interactiva de teclas negras en Notas en el piano (Página 4)
    dom.track.querySelectorAll("[data-blackkeys-demo]").forEach((box) => {
      const wrap = box.querySelector("[data-blackkeys-piano]");
      const resEl = box.querySelector("[data-blackkeys-result]");
      const playBtn = box.querySelector("[data-blackkeys-play]");
      if (!wrap) return;
      const blackMidis = [49, 51, 54, 56, 58, 61, 63, 66, 68, 70];
      wrap.innerHTML = renderMiniPianoSVG({
        midis: blackMidis,
        startMidi: 48,
        endMidi: 71,
        fullWidth: true,
        showAllWhiteLabels: true,
      });
      const svgEl = wrap.querySelector(".learn-piano-svg");
      if (!svgEl) return;
      if (playBtn) {
        playBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          playExample(blackMidis, "scale", svgEl);
        });
      }
      bindSvgManualKeys(svgEl, (midi) => {
        if (resEl) {
          const isBlack = !WHITE_PCS.has(((midi % 12) + 12) % 12);
          resEl.textContent = isBlack
            ? `Tecla negra: ${formatMidiDualWithOct(midi)}`
            : `Tecla blanca: ${formatMidiDualWithOct(midi)}`;
        }
      });
    });

    // Demo interactiva de octavas en Notas en el piano (al soltar una tecla sin arrastre suena su octava)
    dom.track.querySelectorAll("[data-octave-demo]").forEach((box) => {
      const wrap = box.querySelector("[data-octave-piano]");
      const resEl = box.querySelector("[data-octave-result]");
      if (!wrap) return;
      wrap.innerHTML = renderMiniPianoSVG({
        midis: [],
        startMidi: 48,
        endMidi: 71,
        fullWidth: true,
        hideLabels: true,
      });
      const svgEl = wrap.querySelector(".learn-piano-svg");
      if (!svgEl) return;

      let activeMidi = null;
      let startX = 0;
      let startY = 0;

      const SHORT_NOTE_NAMES = ["Do", "Do♯", "Re", "Mi♭", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "Si♭", "Si"];
      const shortMidiLabel = (m) => `${SHORT_NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;

      const clearDynLabels = () => {
        svgEl.querySelectorAll(".learn-key-dyn-lbl").forEach((el) => el.remove());
      };

      const showDynLabel = (midi) => {
        const keyEl = svgEl.querySelector(`.learn-key[data-midi="${midi}"]`);
        if (!keyEl) return;
        const bg = keyEl.querySelector(".learn-key-bg");
        if (!bg) return;
        const isBlack = keyEl.classList.contains("is-black");
        const x = Number(bg.getAttribute("x")) + Number(bg.getAttribute("width")) / 2;
        const h = Number(bg.getAttribute("height"));
        const y = isBlack ? h - 8 : h - 10;
        const txt = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txt.setAttribute("class", "learn-key-dyn-lbl");
        txt.setAttribute("x", x.toFixed(1));
        txt.setAttribute("y", y.toFixed(1));
        txt.setAttribute("text-anchor", "middle");
        txt.setAttribute("font-family", "-apple-system, BlinkMacSystemFont, sans-serif");
        txt.setAttribute("font-size", isBlack ? "6.2" : "8");
        txt.setAttribute("font-weight", "700");
        txt.setAttribute("pointer-events", "none");
        txt.textContent = shortMidiLabel(midi);
        keyEl.appendChild(txt);
      };

      const cancelPress = () => {
        activeMidi = null;
      };

      const releaseNote = (e) => {
        if (activeMidi === null) return;
        const dx = Math.abs((e.clientX || 0) - startX);
        const dy = Math.abs((e.clientY || 0) - startY);
        const firstMidi = activeMidi;
        activeMidi = null;
        if (dx > 12 || dy > 16) return;

        const octMidi = firstMidi < 60 ? firstMidi + 12 : firstMidi - 12;
        const dirLabel = octMidi > firstMidi ? "octava superior" : "octava inferior";

        const ctx = ensureAudioCtx();
        if (ctx) {
          schedulePianoNote(ctx, octMidi, ctx.currentTime + 0.08, 0.9, 0.95);
        }
        scheduleKeyHighlight(svgEl, firstMidi, 0, 820);
        scheduleKeyHighlight(svgEl, octMidi, 80, 820);
        highlightTimers.push(window.setTimeout(() => showDynLabel(octMidi), 80));
        if (resEl) {
          resEl.textContent = `Tocaste ${formatMidiDualWithOct(firstMidi)} · Su ${dirLabel} es ${formatMidiDualWithOct(octMidi)}`;
        }
      };

      svgEl.querySelectorAll(".learn-key[data-midi]").forEach((keyEl) => {
        keyEl.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          const midi = Number(keyEl.getAttribute("data-midi"));
          if (!Number.isFinite(midi)) return;
          activeMidi = midi;
          startX = e.clientX || 0;
          startY = e.clientY || 0;
          stopPreviewAudio();
          clearDynLabels();
          showDynLabel(midi);
          const ctx = ensureAudioCtx();
          if (ctx) schedulePianoNote(ctx, midi, ctx.currentTime + 0.01, 0.65, 0.95);
          scheduleKeyHighlight(svgEl, midi, 0, 520);
          if (resEl) resEl.textContent = "Suelta la tecla para escuchar su octava...";
        });
        keyEl.addEventListener("pointerup", (e) => {
          e.stopPropagation();
          releaseNote(e);
        });
        keyEl.addEventListener("pointercancel", cancelPress);
        keyEl.addEventListener("pointerleave", cancelPress);
      });
    });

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
