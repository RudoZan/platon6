/* ==========================================================================
   TRINO AV — MOTOR COMPARTIDO (PITCH ENGINE, BPM MODAL, SESSION LOG, MIC)
   ========================================================================== */
(() => {
  "use strict";

  const ASSET_VERSION = "2.14.2";
  const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const MIC_HOP_MS = 20;

  // AudioContext único compartido por todos los módulos (evita agotar límite de contextos en móvil)
  window.TrinoAudio = (() => {
    let sharedCtx = null;

    function getContext() {
      if (!sharedCtx || sharedCtx.state === "closed") {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        sharedCtx = new Ctx();
      }
      if (sharedCtx.state === "suspended") {
        try { sharedCtx.resume(); } catch (_) {}
      }
      return sharedCtx;
    }

    return { getContext, version: ASSET_VERSION };
  })();

  // Detector de frecuencia fundamental (YIN con interpolación parabólica, ventana 2048, 65–1000 Hz, umbral 0.18)
  function detectPitchYIN(buf, sampleRate, minRms = 0.01) {
    const size = buf.length;
    const half = 1024;

    let rms = 0;
    for (let i = 0; i < size; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / size);
    if (rms < minRms) return null;

    const minTau = Math.max(2, Math.floor(sampleRate / 1000));
    const maxTau = Math.min(1023, Math.floor(sampleRate / 65));
    const diff = new Float32Array(maxTau + 1);
    const cmnd = new Float32Array(maxTau + 1);

    for (let tau = 1; tau <= maxTau; tau++) {
      let sum = 0;
      for (let j = 0; j < half; j++) {
        const d = buf[j] - buf[j + tau];
        sum += d * d;
      }
      diff[tau] = sum;
    }

    cmnd[0] = 1;
    let runningSum = 0;
    for (let tau = 1; tau <= maxTau; tau++) {
      runningSum += diff[tau];
      cmnd[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
    }

    let bestTau = -1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmnd[tau] < 0.18) {
        while (tau + 1 <= maxTau && cmnd[tau + 1] < cmnd[tau]) tau++;
        bestTau = tau;
        break;
      }
    }

    if (bestTau === -1) return null;
    let refinedTau = bestTau;
    if (bestTau > 0 && bestTau < maxTau) {
      const s0 = cmnd[bestTau - 1];
      const s1 = cmnd[bestTau];
      const s2 = cmnd[bestTau + 1];
      const denom = 2 * (s0 - 2 * s1 + s2);
      if (Math.abs(denom) > 1e-9) {
        const shift = (s0 - s2) / denom;
        if (Math.abs(shift) <= 1) refinedTau = bestTau + shift;
      }
    }
    const freq = sampleRate / refinedTau;
    return freq >= 65 && freq <= 1000 ? freq : null;
  }

  // Despiker selectivo (sin mediana global): anula únicamente saltos fisiológicamente imposibles de 1–2 frames (>= 150 cents)
  function despikeMidiFrames(framesMidi) {
    const n = framesMidi.length;
    const out = framesMidi.slice();
    const SPIKE_SEMI = 1.5;
    const ANCHOR_SEMI = 1.2;

    // 1) Picos aislados de 1 frame entre dos vecinos coherentes
    for (let i = 1; i < n - 1; i++) {
      const cur = out[i];
      const prev = out[i - 1];
      const next = out[i + 1];
      if (cur === null || prev === null || next === null) continue;
      if (Math.abs(prev - next) < ANCHOR_SEMI && Math.abs(cur - prev) >= SPIKE_SEMI && Math.abs(cur - next) >= SPIKE_SEMI) {
        out[i] = null;
      }
    }

    // 2) Picos aislados de 2 frames seguidos entre dos vecinos coherentes
    for (let i = 1; i < n - 2; i++) {
      const a = out[i];
      const b = out[i + 1];
      const prev = out[i - 1];
      const next = out[i + 2];
      if (a === null || b === null || prev === null || next === null) continue;
      if (
        Math.abs(prev - next) < ANCHOR_SEMI &&
        Math.abs(a - prev) >= SPIKE_SEMI &&
        Math.abs(a - next) >= SPIKE_SEMI &&
        Math.abs(b - prev) >= SPIKE_SEMI &&
        Math.abs(b - next) >= SPIKE_SEMI
      ) {
        out[i] = null;
        out[i + 1] = null;
        i++;
      }
    }

    // 3) Artefactos de 1 frame en borde de inicio/fin de tramo con voz
    for (let i = 0; i < n; i++) {
      if (out[i] === null) continue;
      const prevNull = i === 0 || out[i - 1] === null;
      const nextNull = i === n - 1 || out[i + 1] === null;

      if (prevNull && nextNull) {
        // Blip solitario de 20 ms rodeado de silencio
        let nearSame = false;
        for (let k = Math.max(0, i - 4); k <= Math.min(n - 1, i + 4); k++) {
          if (k !== i && out[k] !== null && Math.abs(out[k] - out[i]) < SPIKE_SEMI) {
            nearSame = true;
            break;
          }
        }
        if (!nearSame) out[i] = null;
      } else if (prevNull && i + 2 < n && out[i + 1] !== null && out[i + 2] !== null) {
        if (Math.abs(out[i + 1] - out[i + 2]) < 1.0 && Math.abs(out[i] - out[i + 1]) >= SPIKE_SEMI) {
          out[i] = null;
        }
      } else if (nextNull && i - 2 >= 0 && out[i - 1] !== null && out[i - 2] !== null) {
        if (Math.abs(out[i - 1] - out[i - 2]) < 1.0 && Math.abs(out[i] - out[i - 1]) >= SPIKE_SEMI) {
          out[i] = null;
        }
      }
    }

    return out;
  }

  function concatPcmChunks(chunks, maxSamples = Infinity) {
    const rawLen = chunks.reduce((acc, c) => acc + c.length, 0);
    const total = Math.min(rawLen, maxSamples);
    const pcm = new Float32Array(total);
    let offset = 0;
    for (const c of chunks) {
      const rem = total - offset;
      if (rem <= 0) break;
      const len = Math.min(c.length, rem);
      pcm.set(c.subarray(0, len), offset);
      offset += len;
    }
    return pcm;
  }

  function extractMidiFramesFromPcm(pcm, sampleRate) {
    const winSize = 2048;
    const hop = Math.max(1, Math.round(sampleRate * (MIC_HOP_MS / 1000)));
    const raw = [];
    for (let pos = 0; pos + winSize <= pcm.length; pos += hop) {
      const slice = pcm.subarray(pos, pos + winSize);
      const freq = detectPitchYIN(slice, sampleRate);
      raw.push(freq ? 69 + 12 * Math.log2(freq / 440) : null);
    }
    return despikeMidiFrames(raw);
  }

  /* ==================== MOTOR DE ANÁLISIS DE AFINACIÓN (PASOS 2–9) ==================== */
  const GRADE_STYLE = {
    admirable: {
      svg: '<svg viewBox="0 0 22 12" aria-hidden="true"><polyline points="1.5,6.5 4.8,10 11,2.5"/><polyline points="5.8,6.5 9.1,10 15.3,2.5"/><polyline points="10.1,6.5 13.4,10 19.6,2.5"/></svg>',
      color: "#9ef58e",
      lightText: false,
    },
    bueno: {
      svg: '<svg viewBox="0 0 18 12" aria-hidden="true"><polyline points="1.5,6.5 5,10 11.2,2.5"/><polyline points="6.2,6.5 9.7,10 15.9,2.5"/></svg>',
      color: "#56db6c",
      lightText: false,
    },
    aceptable: {
      svg: '<svg viewBox="0 0 14 12" aria-hidden="true"><polyline points="2,6.5 5.5,10 12,2.5"/></svg>',
      color: "#38b856",
      lightText: false,
    },
    casi: {
      svg: '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1.5 4.2 Q4.5 1.8 8 4.2 T14.5 4.2 M1.5 8.5 Q4.5 6.1 8 8.5 T14.5 8.5"/></svg>',
      color: "#d97706",
      lightText: false,
    },
    malo: {
      svg: '<svg viewBox="0 0 12 12" aria-hidden="true"><line x1="2.2" y1="2.2" x2="9.8" y2="9.8"/><line x1="9.8" y1="2.2" x2="2.2" y2="9.8"/></svg>',
      color: "#dc2626",
      lightText: true,
    },
  };

  function calcMedian(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function calcStdDev(arr) {
    if (arr.length < 2) return 0;
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + (b - mean) * (b - mean), 0) / arr.length;
    return Math.sqrt(variance);
  }

  function midiToNoteLabel(midiRounded) {
    const pitchName = NOTE_NAMES[((midiRounded % 12) + 12) % 12];
    const octave = Math.floor(midiRounded / 12) - 1;
    return `${pitchName}${octave}`;
  }

  const MIN_EVAL_VOICED_FRAMES = 6;

  function getNoteDurationTier(totalVoiced) {
    if (totalVoiced <= 12) {
      return {
        key: "short",
        trimStart: 1,
        trimEnd: 0,
        failMax: 0.35,
        admMin: 0.75,
        admMedMax: 13,
        goodMin: 0.7,
        goodMedMax: 23,
        accMin: 0.7,
      };
    }
    if (totalVoiced <= 25) {
      return {
        key: "medium",
        trimStart: 2,
        trimEnd: 1,
        failMax: 0.3,
        admMin: 0.8,
        admMedMax: 12,
        goodMin: 0.75,
        goodMedMax: 22,
        accMin: 0.75,
      };
    }
    return {
      key: "long",
      trimStart: 3,
      trimEnd: 2,
      failMax: 0.25,
      admMin: 0.85,
      admMedMax: 10,
      goodMin: 0.8,
      goodMedMax: 20,
      accMin: 0.8,
    };
  }

  function analyzeNotePitch(framesMidi, targetMidi) {
    const voicedMidis = framesMidi.filter((m) => m !== null);
    const totalVoiced = voicedMidis.length;
    const rawCents = framesMidi.map((m) => (m === null ? null : Math.round((m - targetMidi) * 100)));

    if (totalVoiced < MIN_EVAL_VOICED_FRAMES) {
      return {
        totalVoiced,
        evaluatedVoiced: 0,
        insufficientData: true,
        durationTier: "insufficient",
        voiceType: "sin-analisis",
        vibratoHz: null,
        glissando: false,
        tonalCenterLabel: "",
        sungNote: null,
        zonePcts: { admirable: 0, bueno: 0, aceptable: 0, ok: 0, okGradeKey: "aceptable", regular: 0, fallido: 0 },
        grade: "malo",
        rawCents,
        rectifiedCents: rawCents.slice(),
        peaks: [],
        vibratoPeriods: [],
      };
    }

    const medianMidi = calcMedian(voicedMidis);
    const centered = framesMidi.map((m) => (m === null ? null : Math.round((m - medianMidi) * 100)));
    const centeredVoiced = centered.filter((v) => v !== null);

    // Paso 4: Forma de la voz (vibrato, inestabilidad y glissando)
    let voiceType = "sin-analisis";
    let vibratoHz = null;
    let glissando = false;
    let allPeaks = [];
    let vibratoRun = null;
    let vibratoPeriods = [];

    if (totalVoiced >= 18) {
      const sd = calcStdDev(centeredVoiced);

      // Suavizado ventana 3 (solo para glissando)
      const smoothed = centered.map((val, i) => {
        if (val === null) return null;
        const win = [];
        for (let k = Math.max(0, i - 1); k <= Math.min(centered.length - 1, i + 1); k++) {
          if (centered[k] !== null) win.push(centered[k]);
        }
        return calcMedian(win);
      });

      // Segmentos continuos en centered
      const segs = [];
      let sStart = -1;
      for (let i = 0; i <= centered.length; i++) {
        if (i < centered.length && centered[i] !== null) {
          if (sStart === -1) sStart = i;
        } else if (sStart !== -1) {
          segs.push([sStart, i - 1]);
          sStart = -1;
        }
      }

      let bestCand = null;
      segs.forEach(([start, end]) => {
        // Detectar picos locales dentro del segmento
        const segPeaks = [];
        for (let i = start + 1; i < end; i++) {
          const v = centered[i];
          const prev = centered[i - 1];
          const next = centered[i + 1];
          const isMax = v >= prev && v >= next && (v > prev || v > next);
          const isMin = v <= prev && v <= next && (v < prev || v < next);
          if (!isMax && !isMin) continue;

          const wStart = Math.max(start, i - 2);
          const wEnd = Math.min(end, i + 2);
          let wMin = Infinity;
          let wMax = -Infinity;
          for (let k = wStart; k <= wEnd; k++) {
            if (centered[k] < wMin) wMin = centered[k];
            if (centered[k] > wMax) wMax = centered[k];
          }
          const prom = isMax ? v - wMin : wMax - v;
          if (prom >= 20 || Math.abs(v) >= 20) {
            const pk = { idx: i, val: v, type: isMax ? "max" : "min" };
            const last = segPeaks[segPeaks.length - 1];
            if (last && last.type === pk.type) {
              if ((pk.type === "max" && pk.val > last.val) || (pk.type === "min" && pk.val < last.val)) {
                segPeaks[segPeaks.length - 1] = pk;
              }
            } else {
              segPeaks.push(pk);
            }
          }
        }

        allPeaks = allPeaks.concat(segPeaks);

        // Corridas alternadas con separación >= 50 cents
        const runs = [];
        let curRun = [];
        segPeaks.forEach((pk) => {
          if (!curRun.length) {
            curRun = [pk];
          } else {
            const prevPk = curRun[curRun.length - 1];
            if (Math.abs(pk.val - prevPk.val) >= 50) {
              curRun.push(pk);
            } else {
              runs.push(curRun);
              curRun = [pk];
            }
          }
        });
        if (curRun.length) runs.push(curRun);

        // Evaluar candidatas a vibrato (>= 7 picos)
        runs.forEach((run) => {
          if (run.length < 7) return;
          const periods = [];
          for (let j = 0; j + 2 < run.length; j++) {
            periods.push(run[j + 2].idx - run[j].idx);
          }
          const meanP = periods.reduce((a, b) => a + b, 0) / periods.length;
          if (meanP <= 0) return;
          const cv = calcStdDev(periods) / meanP;
          const hz = 1 / (meanP * 0.02);
          if (hz >= 4 && hz <= 8 && cv <= 0.35) {
            if (
              !bestCand ||
              periods.length > bestCand.periods.length ||
              (periods.length === bestCand.periods.length && cv < bestCand.cv)
            ) {
              bestCand = { run, periods, hz, cv };
            }
          }
        });
      });

      if (bestCand) {
        voiceType = "vibrato";
        vibratoHz = bestCand.hz;
        vibratoRun = bestCand.run;
        vibratoPeriods = bestCand.periods;
      } else if (allPeaks.length >= 2 && sd >= 20) {
        voiceType = "inestable";
      } else {
        voiceType = "plana";
      }

      // Glissando (independiente, usando smoothed)
      if (totalVoiced >= 20) {
        let firstV = -1;
        let lastV = -1;
        for (let i = 0; i < smoothed.length; i++) {
          if (smoothed[i] !== null) {
            if (firstV === -1) firstV = i;
            lastV = i;
          }
        }
        if (firstV !== -1 && lastV !== -1) {
          let stableStart = lastV + 1;
          for (let i = lastV; i >= firstV; i--) {
            if (smoothed[i] !== null && Math.abs(smoothed[i]) <= 30) {
              stableStart = i;
            } else {
              break;
            }
          }
          const stableLen = lastV - stableStart + 1;
          if (stableLen >= 9 && stableStart > firstV && Math.abs(smoothed[firstV]) >= 60) {
            let hasSilence = false;
            for (let i = firstV; i <= stableStart; i++) {
              if (smoothed[i] === null) {
                hasSilence = true;
                break;
              }
            }
            if (!hasSilence) {
              const totalSteps = stableStart - firstV;
              let okSteps = 0;
              for (let k = firstV; k < stableStart; k++) {
                if (Math.abs(smoothed[k + 1]) <= Math.abs(smoothed[k]) + 15) {
                  okSteps++;
                }
              }
              const netProgress = Math.abs(smoothed[firstV]) - Math.abs(smoothed[stableStart]);
              if (okSteps / totalSteps >= 0.65 && netProgress >= 30) {
                glissando = true;
              }
            }
          }
        }
      }
    }

    // Paso 5: Rectificación del vibrato (siempre activa cuando voiceType === "vibrato")
    const rectifiedCents = rawCents.slice();
    if (voiceType === "vibrato" && vibratoRun) {
      const accSum = new Float64Array(rawCents.length);
      const accCnt = new Uint16Array(rawCents.length);

      function interpCents(aIdx, bIdx, phase) {
        const pos = aIdx + (bIdx - aIdx) * phase;
        const i0 = Math.floor(pos);
        const i1 = Math.min(bIdx, Math.ceil(pos));
        const frac = pos - i0;
        return rawCents[i0] + (rawCents[i1] - rawCents[i0]) * frac;
      }

      for (let k = 0; k + 2 < vibratoRun.length; k += 2) {
        const p0 = vibratoRun[k].idx;
        const p1 = vibratoRun[k + 1].idx;
        const p2 = vibratoRun[k + 2].idx;

        let valid = true;
        for (let i = p0; i <= p2; i++) {
          if (rawCents[i] === null) {
            valid = false;
            break;
          }
        }
        if (!valid) continue;

        const len1 = p1 - p0;
        const len2 = p2 - p1;
        const steps = Math.max(len1, len2);
        if (steps <= 0) continue;

        const avgCycle = new Float64Array(steps + 1);
        for (let s = 0; s <= steps; s++) {
          const phase = s / steps;
          avgCycle[s] = 0.5 * (interpCents(p0, p1, phase) + interpCents(p1, p2, phase));
        }

        function sampleAvg(phase) {
          const pos = phase * steps;
          const s0 = Math.floor(pos);
          const s1 = Math.min(steps, Math.ceil(pos));
          return avgCycle[s0] + (avgCycle[s1] - avgCycle[s0]) * (pos - s0);
        }

        for (let f = p0; f <= p1; f++) {
          accSum[f] += sampleAvg((f - p0) / len1);
          accCnt[f]++;
        }
        for (let f = p1 + 1; f <= p2; f++) {
          accSum[f] += sampleAvg((f - p1) / len2);
          accCnt[f]++;
        }
      }

      for (let f = 0; f < rectifiedCents.length; f++) {
        if (accCnt[f] > 0) {
          rectifiedCents[f] = Math.round(accSum[f] / accCnt[f]);
        }
      }
    }

    // Paso 6: Clasificación de cada frame sobre la curva final tras recorte de ataque y cola
    const tier = getNoteDurationTier(totalVoiced);
    const allFinalVoiced = rectifiedCents.filter((c) => c !== null);
    const evalStart = Math.min(tier.trimStart, Math.max(0, allFinalVoiced.length - 1));
    const evalEnd = Math.max(evalStart + 1, allFinalVoiced.length - tier.trimEnd);
    const finalVoiced = allFinalVoiced.slice(evalStart, evalEnd);
    const evaluatedVoiced = finalVoiced.length;
    const absFinal = finalVoiced.map((c) => Math.abs(c));
    let cntAdm = 0;
    let cntBue = 0;
    let cntAce = 0;
    let cntReg = 0;
    let cntFal = 0;
    absFinal.forEach((a) => {
      if (a <= 15) cntAdm++;
      else if (a <= 20) cntBue++;
      else if (a <= 40) cntAce++;
      else if (a <= 80) cntReg++;
      else cntFal++;
    });

    const okFrames = absFinal.filter((a) => a <= 40);
    const okMedianCents = okFrames.length ? calcMedian(okFrames) : null;
    const okGradeKey =
      okMedianCents === null
        ? "aceptable"
        : okMedianCents <= 15
          ? "admirable"
          : okMedianCents <= 20
            ? "bueno"
            : "aceptable";

    const zonePcts = {
      admirable: Math.round((cntAdm / evaluatedVoiced) * 100),
      bueno: Math.round((cntBue / evaluatedVoiced) * 100),
      aceptable: Math.round((cntAce / evaluatedVoiced) * 100),
      ok: Math.round(((cntAdm + cntBue + cntAce) / evaluatedVoiced) * 100),
      okGradeKey,
      regular: Math.round((cntReg / evaluatedVoiced) * 100),
      fallido: Math.round((cntFal / evaluatedVoiced) * 100),
    };

    // Paso 7: Calificación de la nota según rango de duración
    const medAbs = calcMedian(absFinal);
    const pctFail = cntFal / evaluatedVoiced;
    const pctAdm = cntAdm / evaluatedVoiced;
    const pctAcc = (cntAdm + cntBue + cntAce) / evaluatedVoiced;

    let grade = "casi";
    if (pctFail >= tier.failMax) grade = "malo";
    else if (pctAdm >= tier.admMin && medAbs <= tier.admMedMax) grade = "admirable";
    else if (pctAcc >= tier.goodMin && medAbs <= tier.goodMedMax) grade = "bueno";
    else if (pctAcc >= tier.accMin) grade = "aceptable";

    // Paso 8: Centro tonal (sobre cents crudos) y excepción "Muy irregular"
    const rawVoicedCents = rawCents.filter((c) => c !== null);
    const medianSigned = Math.round(calcMedian(rawVoicedCents));

    let isVeryIrregular = false;
    if (voiceType !== "vibrato" && voiceType !== "sin-analisis") {
      const pctHigh = centeredVoiced.filter((c) => c > 50).length / centeredVoiced.length;
      const pctLow = centeredVoiced.filter((c) => c < -50).length / centeredVoiced.length;
      if (pctHigh >= 0.3 && pctLow >= 0.3) isVeryIrregular = true;
    }

    let tonalCenterLabel;
    let sungNote;
    if (isVeryIrregular) {
      tonalCenterLabel = "Muy irregular";
      sungNote = null;
    } else {
      const absM = Math.abs(medianSigned);
      const signStr = medianSigned > 0 ? `+${medianSigned}c` : `${medianSigned}c`;
      const dir = medianSigned >= 0 ? "alto" : "bajo";
      let desc = "Centrado";
      if (absM <= 5) desc = "Centrado";
      else if (absM <= 15) desc = "Casi centrado";
      else if (absM <= 30) desc = `Leve ${dir}`;
      else if (absM <= 50) desc = medianSigned >= 0 ? "Alto" : "Bajo";
      else desc = `Muy ${dir}`;
      tonalCenterLabel = `(${signStr}) ${desc}`;
      sungNote = midiToNoteLabel(Math.round(medianMidi));
    }

    return {
      totalVoiced,
      evaluatedVoiced,
      insufficientData: false,
      durationTier: tier.key,
      voiceType,
      vibratoHz,
      glissando,
      tonalCenterLabel,
      sungNote,
      zonePcts,
      grade,
      rawCents,
      rectifiedCents,
      peaks: allPeaks,
      vibratoPeriods,
    };
  }

  window.TrinoPitchEngine = {
    detectPitchYIN,
    despikeMidiFrames,
    concatPcmChunks,
    extractMidiFramesFromPcm,
    calcMedian,
    calcStdDev,
    midiToNoteLabel,
    GRADE_STYLE,
    MIN_EVAL_VOICED_FRAMES,
    getNoteDurationTier,
    analyzeNotePitch,
    getVocalRange: () => ({ lowMidi: 48, highMidi: 72 }),
  };

  // Ventana rápida compartida para cambiar BPM desde el pentagrama
  window.TrinoBpmModal = (() => {
    let backdrop = null;
    let box = null;

    function close() {
      if (!backdrop) return;
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    function ensure() {
      if (backdrop && box) return { backdrop, box };
      backdrop = document.createElement("div");
      backdrop.id = "trino-bpm-modal";
      backdrop.className = "piano-modal-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      box = document.createElement("div");
      box.className = "piano-modal bpm-quick-modal";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      backdrop.appendChild(box);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) close();
      });
      document.body.appendChild(backdrop);
      return { backdrop, box };
    }

    function open({ title = "Velocidad", value = 90, min = 40, max = 200, step = 2, onChange } = {}) {
      const ui = ensure();
      let cur = Math.max(min, Math.min(max, Math.round(Number(value) || min)));

      ui.box.innerHTML = `
        <div class="piano-modal-head">
          <h2 class="piano-modal-title">Velocidad · ${String(title)}</h2>
          <button type="button" class="piano-modal-close" data-bpm-close aria-label="Cerrar">×</button>
        </div>
        <div class="bpm-quick-body">
          <div class="bpm-quick-val" id="trino-bpm-val">${cur} BPM</div>
          <input type="range" class="piano-slider" id="trino-bpm-slider" min="${min}" max="${max}" step="${step}" value="${cur}" aria-label="Velocidad en BPM" />
          <div class="bpm-quick-steps">
            <button type="button" class="goal-step-btn" data-bpm-delta="-10" aria-label="Restar 10 BPM">-10</button>
            <button type="button" class="goal-step-btn" data-bpm-delta="-2" aria-label="Restar 2 BPM">-2</button>
            <button type="button" class="goal-step-btn" data-bpm-delta="2" aria-label="Sumar 2 BPM">+2</button>
            <button type="button" class="goal-step-btn" data-bpm-delta="10" aria-label="Sumar 10 BPM">+10</button>
          </div>
          <button type="button" class="challenge-btn challenge-btn--primary bpm-quick-done" data-bpm-close>Listo</button>
        </div>
      `;

      const valEl = ui.box.querySelector("#trino-bpm-val");
      const sliderEl = ui.box.querySelector("#trino-bpm-slider");
      const stepBtns = ui.box.querySelectorAll("[data-bpm-delta]");

      const applyVal = (next) => {
        const clamped = Math.max(min, Math.min(max, Math.round(Number(next) / step) * step));
        cur = clamped;
        if (valEl) valEl.textContent = `${cur} BPM`;
        if (sliderEl) sliderEl.value = String(cur);
        stepBtns.forEach((b) => {
          const d = Number(b.getAttribute("data-bpm-delta") || 0);
          b.disabled = (d < 0 && cur <= min) || (d > 0 && cur >= max);
        });
        if (typeof onChange === "function") onChange(cur);
      };

      if (sliderEl) {
        sliderEl.addEventListener("input", () => applyVal(sliderEl.value));
      }
      stepBtns.forEach((b) => {
        b.addEventListener("click", () => {
          applyVal(cur + Number(b.getAttribute("data-bpm-delta") || 0));
        });
      });
      ui.box.querySelectorAll("[data-bpm-close]").forEach((b) => {
        b.addEventListener("click", close);
      });

      stepBtns.forEach((b) => {
        const d = Number(b.getAttribute("data-bpm-delta") || 0);
        b.disabled = (d < 0 && cur <= min) || (d > 0 && cur >= max);
      });

      ui.backdrop.classList.add("is-open");
      ui.backdrop.setAttribute("aria-hidden", "false");
    }

    return { open, close };
  })();

  // Motor compartido de Registro de sesión (últimos 5 días con actividad, paginado de a 50)
  window.TrinoSessionLog = (() => {
    const PAGE_SIZE = 50;
    const MAX_DAYS = 5;
    const stateByTbody = new WeakMap();

    function getYesterdayKey(todayKey) {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(todayKey || ""));
      if (!m) return "";
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - 1);
      const y = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, "0");
      const da = String(d.getDate()).padStart(2, "0");
      return `${y}-${mo}-${da}`;
    }

    function formatDayLabel(dayKey, todayKey, yesterdayKey) {
      if (dayKey === todayKey) return "Hoy";
      if (dayKey === yesterdayKey) return "Ayer";
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dayKey || ""));
      if (!m) return String(dayKey || "");
      const todayYear = String(todayKey || "").slice(0, 4);
      return m[1] === todayYear ? `${m[3]}/${m[2]}` : `${m[3]}/${m[2]}/${m[1]}`;
    }

    function classifyGrade(grade, fallbackCorrect) {
      const g = String(grade || "").toLowerCase();
      if (g === "admirable" || g === "bueno" || g === "aceptable") return "good";
      if (g === "casi" || g === "regular") return "regular";
      if (g === "malo" || g === "fallido") return "bad";
      return fallbackCorrect ? "good" : "bad";
    }

    function ensureState(tbody) {
      let st = stateByTbody.get(tbody);
      if (!st) {
        st = { expandedByDay: {}, latestDayKey: "", lastOpts: null };
        stateByTbody.set(tbody, st);
        tbody.addEventListener("click", (ev) => {
          const moreBtn = ev.target.closest("[data-slog-more]");
          if (moreBtn) {
            const dk = moreBtn.getAttribute("data-slog-more");
            const cur =
              typeof st.expandedByDay[dk] === "number"
                ? st.expandedByDay[dk]
                : dk === st.latestDayKey
                  ? PAGE_SIZE
                  : 0;
            st.expandedByDay[dk] = cur + PAGE_SIZE;
            if (st.lastOpts) render(st.lastOpts);
            return;
          }
          const hideBtn = ev.target.closest("[data-slog-hide]");
          if (hideBtn) {
            const dk = hideBtn.getAttribute("data-slog-hide");
            st.expandedByDay[dk] = 0;
            if (st.lastOpts) render(st.lastOpts);
          }
        });
      }
      return st;
    }

    function buildSummaryHTML(counts, hasRegular) {
      const parts = [
        `<span>${counts.total} ${counts.total === 1 ? "hecho" : "hechos"}</span>`,
        `<span class="slog-stat-good">${counts.good} ${counts.good === 1 ? "bueno" : "buenos"}</span>`,
      ];
      if (hasRegular || counts.regular > 0) {
        parts.push(
          `<span class="slog-stat-reg">${counts.regular} ${counts.regular === 1 ? "regular" : "regulares"}</span>`
        );
      }
      parts.push(
        `<span class="slog-stat-bad">${counts.bad} ${counts.bad === 1 ? "fallido" : "fallidos"}</span>`
      );
      return parts.join(" · ");
    }

    function render(opts) {
      if (!opts || !opts.tbody) return;
      const {
        tbody,
        countEl,
        logs = [],
        todayKey = "",
        colspan = 6,
        emptyText = "Sin ejercicios registrados.",
        hasRegular = false,
        classify,
        renderRow,
      } = opts;

      const st = ensureState(tbody);
      st.lastOpts = opts;

      const byDay = new Map();
      for (let i = 0; i < logs.length; i++) {
        const rec = logs[i];
        if (!rec || !rec.dayKey) continue;
        let list = byDay.get(rec.dayKey);
        if (!list) {
          list = [];
          byDay.set(rec.dayKey, list);
        }
        list.push(rec);
      }

      const todayCount = byDay.has(todayKey) ? byDay.get(todayKey).length : 0;
      if (countEl) {
        countEl.textContent = `${todayCount} hoy`;
      }

      const dayKeys = Array.from(byDay.keys())
        .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
        .slice(0, MAX_DAYS);

      if (!dayKeys.length) {
        st.latestDayKey = "";
        tbody.innerHTML = `<tr><td colspan="${colspan}" class="iv-log-empty">${emptyText}</td></tr>`;
        return;
      }

      const latestDayKey = dayKeys[0];
      st.latestDayKey = latestDayKey;
      const yesterdayKey = getYesterdayKey(todayKey);
      const htmlParts = [];

      dayKeys.forEach((dk, dayIdx) => {
        const isLatest = dayIdx === 0;
        const dayRecords = byDay.get(dk) || [];
        const total = dayRecords.length;

        const counts = { total, good: 0, regular: 0, bad: 0 };
        for (let i = 0; i < total; i++) {
          const cls = typeof classify === "function" ? classify(dayRecords[i]) : dayRecords[i].correct ? "good" : "bad";
          if (cls === "good") counts.good++;
          else if (cls === "regular") counts.regular++;
          else counts.bad++;
        }

        const shownCount =
          typeof st.expandedByDay[dk] === "number"
            ? st.expandedByDay[dk]
            : isLatest
              ? PAGE_SIZE
              : 0;

        const dateLabel = formatDayLabel(dk, todayKey, yesterdayKey);
        const summaryHtml = buildSummaryHTML(counts, hasRegular);
        let actionHtml = "";
        if (!isLatest) {
          actionHtml =
            shownCount > 0
              ? `<button type="button" class="slog-day-btn" data-slog-hide="${dk}">Ocultar</button>`
              : `<button type="button" class="slog-day-btn" data-slog-more="${dk}">Mostrar más</button>`;
        }

        htmlParts.push(
          `<tr class="slog-day-row"><td colspan="${colspan}"><div class="slog-day-bar"><div class="slog-day-info"><span class="slog-day-date">${dateLabel}</span><span class="slog-day-stats">${summaryHtml}</span></div>${actionHtml}</div></td></tr>`
        );

        if (shownCount > 0) {
          const rev = dayRecords.slice().reverse();
          const visible = rev.slice(0, shownCount);
          for (let i = 0; i < visible.length; i++) {
            const idxInDay = total - i;
            htmlParts.push(renderRow(visible[i], idxInDay, total));
          }
          if (shownCount < total) {
            const remaining = total - shownCount;
            const nextBatch = Math.min(PAGE_SIZE, remaining);
            htmlParts.push(
              `<tr class="slog-more-row"><td colspan="${colspan}"><button type="button" class="slog-more-btn" data-slog-more="${dk}">Mostrar más (+${nextBatch} · quedan ${remaining})</button></td></tr>`
            );
          }
        }
      });

      tbody.innerHTML = htmlParts.join("");
    }

    return { render, classifyGrade, PAGE_SIZE, MAX_DAYS };
  })();

  // Captura compartida de micrófono con AudioWorklet (sin ScriptProcessorNode deprecado)
  window.TrinoMicCapture = (() => {
    const workletLoadPromises = new WeakMap();
    const INLINE_WORKLET_CODE = `
class TrinoMicCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
super();
const opts = (options && options.processorOptions) || {};
this.chunkSize = Math.max(256, Math.round(Number(opts.chunkSize) || 2048));
this.buffer = new Float32Array(this.chunkSize);
this.offset = 0;
this.stopped = false;
this.port.onmessage = (ev) => { if (ev.data === "stop") this.stopped = true; };
  }
  process(inputs) {
if (this.stopped) return false;
const input = inputs && inputs[0] && inputs[0][0];
if (!input || !input.length) return true;
let readPos = 0;
const len = input.length;
while (readPos < len) {
  const space = this.chunkSize - this.offset;
  const take = Math.min(space, len - readPos);
  this.buffer.set(input.subarray(readPos, readPos + take), this.offset);
  this.offset += take;
  readPos += take;
  if (this.offset >= this.chunkSize) {
    const out = this.buffer;
    const blockEndTime = currentTime + readPos / sampleRate;
    const blockStartTime = blockEndTime - this.chunkSize / sampleRate;
    this.port.postMessage({ samples: out, sampleRate, blockStartTime, blockEndTime }, [out.buffer]);
    this.buffer = new Float32Array(this.chunkSize);
    this.offset = 0;
  }
}
return true;
  }
}
registerProcessor("trino-mic-capture", TrinoMicCaptureProcessor);`;

    function ensureWorkletLoaded(ctx) {
      let p = workletLoadPromises.get(ctx);
      if (!p) {
        p = ctx.audioWorklet.addModule(`js/micWorklet.js?v=${ASSET_VERSION}`).catch(() => {
          const blob = new Blob([INLINE_WORKLET_CODE], { type: "application/javascript" });
          const blobUrl = URL.createObjectURL(blob);
          return ctx.audioWorklet.addModule(blobUrl).finally(() => {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
          });
        });
        workletLoadPromises.set(ctx, p);
      }
      return p;
    }

    async function attach(ctx, micSource, opts = {}) {
      const chunkSize = Math.max(256, Math.round(Number(opts.chunkSize) || 2048));
      const onChunk = typeof opts.onChunk === "function" ? opts.onChunk : () => {};

      if (ctx && ctx.audioWorklet && typeof AudioWorkletNode === "function") {
        try {
          await ensureWorkletLoaded(ctx);
          const node = new AudioWorkletNode(ctx, "trino-mic-capture", {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            channelCount: 1,
            processorOptions: { chunkSize },
          });
          const zeroGain = ctx.createGain();
          zeroGain.gain.value = 0;
          node.port.onmessage = (ev) => {
            const d = ev.data;
            if (d && d.samples) {
              onChunk(d.samples, d.sampleRate || ctx.sampleRate, d.blockStartTime, d.blockEndTime);
            }
          };
          micSource.connect(node);
          node.connect(zeroGain);
          zeroGain.connect(ctx.destination);
          return {
            mode: "worklet",
            disconnect() {
              try { node.port.onmessage = null; } catch (_) {}
              try { node.port.postMessage("stop"); } catch (_) {}
              try { node.disconnect(); } catch (_) {}
              try { zeroGain.disconnect(); } catch (_) {}
            },
          };
        } catch (_) {
          // Continúa al respaldo con AnalyserNode si AudioWorklet no está disponible
        }
      }

      // Respaldo estándar no deprecado con AnalyserNode (contextos sin AudioWorklet)
      const analyser = ctx.createAnalyser();
      analyser.fftSize = chunkSize <= 1024 ? 1024 : 2048;
      const sr = ctx.sampleRate || 44100;
      const intervalMs = Math.max(12, Math.round((analyser.fftSize / sr) * 1000));
      const buf = new Float32Array(analyser.fftSize);
      micSource.connect(analyser);
      const timerId = window.setInterval(() => {
        if (!ctx || ctx.state === "closed") return;
        analyser.getFloatTimeDomainData(buf);
        const blockEndTime = ctx.currentTime;
        const blockStartTime = blockEndTime - buf.length / sr;
        onChunk(new Float32Array(buf), sr, blockStartTime, blockEndTime);
      }, intervalMs);
      return {
        mode: "analyser",
        disconnect() {
          window.clearInterval(timerId);
          try { analyser.disconnect(); } catch (_) {}
        },
      };
    }

    return { attach };
  })();
})();
