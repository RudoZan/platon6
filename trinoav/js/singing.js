(() => {
  "use strict";

  /* ==================== CATÁLOGO Y CONSTANTES ==================== */
  const SOLFEO = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  const SEMI_TO_DIATONIC = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6];
  const NOTE_LETTER_IDX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const IS_SHARP_SEMI = new Set([1, 3, 6, 8, 10]);

  const INTERVAL_META = {
    "2m": { key: "2m", semi: 1, label: "2ª Menor" },
    "2M": { key: "2M", semi: 2, label: "2ª Mayor" },
    "3m": { key: "3m", semi: 3, label: "3ª Menor" },
    "3M": { key: "3M", semi: 4, label: "3ª Mayor" },
    "4J": { key: "4J", semi: 5, label: "4ª Justa" },
    "4A": { key: "4A", semi: 6, label: "Tritono" },
    "5J": { key: "5J", semi: 7, label: "5ª Justa" },
    "6m": { key: "6m", semi: 8, label: "6ª Menor" },
    "6M": { key: "6M", semi: 9, label: "6ª Mayor" },
    "7m": { key: "7m", semi: 10, label: "7ª Menor" },
    "7M": { key: "7M", semi: 11, label: "7ª Mayor" },
    "8J": { key: "8J", semi: 12, label: "8ª Justa" },
  };

  const COMMON_INTERVALS = ["2M", "3m", "3M", "4J", "5J", "8J"];
  const UNCOMMON_INTERVALS = ["2m", "4A", "6m", "6M", "7m", "7M"];

  const LEVELS = {
    1: {
      id: 1,
      block: 1,
      group: "Nivel 1 · 2 notas",
      title: "2 notas",
      description: "Escucha y canta 2 notas con intervalos comunes y menos comunes, continuas o separadas por un silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes ascendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes descendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Menos comunes ascendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S6", title: "Menos comunes ascendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S7", title: "Menos comunes descendentes · ♩ ♩ - -", pattern: "n2_adj", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes descendentes · ♩ - ♩ -", pattern: "n2_gap", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    2: {
      id: 2,
      block: 2,
      group: "Nivel 2 · 3 notas (1 variante)",
      title: "3 notas · 1 variante",
      description: "Canta 3 notas combinando una tónica y una variante (repitiendo la tónica o la variante) seguidas de un silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · T T V -", pattern: "n3_ttv", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes ascendentes · T V T -", pattern: "n3_tvt", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes ascendentes · T V V -", pattern: "n3_tvv", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · T T V -", pattern: "n3_ttv", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Comunes descendentes · T V T -", pattern: "n3_tvt", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S6", title: "Comunes descendentes · T V V -", pattern: "n3_tvv", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S7", title: "Menos comunes ascendentes · T T V -", pattern: "n3_ttv", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes ascendentes · T V T -", pattern: "n3_tvt", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Menos comunes ascendentes · T V V -", pattern: "n3_tvv", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S10", title: "Menos comunes descendentes · T T V -", pattern: "n3_ttv", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S11", title: "Menos comunes descendentes · T V T -", pattern: "n3_tvt", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S12", title: "Menos comunes descendentes · T V V -", pattern: "n3_tvv", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    3: {
      id: 3,
      block: 3,
      group: "Nivel 3 · 3 notas (2 variantes)",
      title: "3 notas · 2 variantes",
      description: "Canta una tónica seguida de dos variantes distintas (en la misma dirección, intermedia o en dirección contraria) más silencio.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · T V1↑ V2↑ -", pattern: "v2_asc_asc", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes descendentes · T V1↓ V2↓ -", pattern: "v2_desc_desc", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes ascendentes · T V1↑ V2 (entre T y V1) -", pattern: "v2_asc_between", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · T V1↓ V2 (entre T y V1) -", pattern: "v2_desc_between", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Comunes ascendentes · T V1↑ V2↓ (bajo T) -", pattern: "v2_asc_below", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S6", title: "Comunes descendentes · T V1↓ V2↑ (sobre T) -", pattern: "v2_desc_above", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S7", title: "Menos comunes ascendentes · T V1↑ V2↑ -", pattern: "v2_asc_asc", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes descendentes · T V1↓ V2↓ -", pattern: "v2_desc_desc", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Menos comunes ascendentes · T V1↑ V2 (entre T y V1) -", pattern: "v2_asc_between", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S10", title: "Menos comunes descendentes · T V1↓ V2 (entre T y V1) -", pattern: "v2_desc_between", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S11", title: "Menos comunes ascendentes · T V1↑ V2↓ (bajo T) -", pattern: "v2_asc_below", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S12", title: "Menos comunes descendentes · T V1↓ V2↑ (sobre T) -", pattern: "v2_desc_above", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    4: {
      id: 4,
      block: 4,
      group: "Nivel 4 · Corcheas (variantes)",
      title: "Corcheas · Variantes",
      description: "Canta pares de corcheas y negras combinando una tónica con una o dos variantes, avanzando de 3 a 4 tiempos con negra final.",
      sublevels: [
        { code: "S1", title: "Comunes ascendentes · T-T V T - (♫ ♩ ♩ -)", pattern: "e1_ttvt", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S2", title: "Comunes ascendentes · T V-T V - (♩ ♫ ♩ -)", pattern: "e1_tvtv", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S3", title: "Comunes ascendentes · T-V1 V2 V2-V1 T (♫ ♩ ♫ ♩)", pattern: "e2_4b_mix", direction: "up", intervals: COMMON_INTERVALS },
        { code: "S4", title: "Comunes descendentes · T-T V T - (♫ ♩ ♩ -)", pattern: "e1_ttvt", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S5", title: "Comunes descendentes · T V-T V - (♩ ♫ ♩ -)", pattern: "e1_tvtv", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S6", title: "Comunes descendentes · T-V1 V2 V2-V1 T (♫ ♩ ♫ ♩)", pattern: "e2_4b_mix", direction: "down", intervals: COMMON_INTERVALS },
        { code: "S7", title: "Menos comunes ascendentes · T-T V T - (♫ ♩ ♩ -)", pattern: "e1_ttvt", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S8", title: "Menos comunes ascendentes · T V-T T-V T (♩ ♫ ♫ ♩)", pattern: "e1_4b_qeeq", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S9", title: "Menos comunes ascendentes · T-T V1-V2 V2-V1 T (♫ ♫ ♫ ♩)", pattern: "e2_4b_full", direction: "up", intervals: UNCOMMON_INTERVALS },
        { code: "S10", title: "Menos comunes descendentes · T-T V T - (♫ ♩ ♩ -)", pattern: "e1_ttvt", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S11", title: "Menos comunes descendentes · T V-T T-V T (♩ ♫ ♫ ♩)", pattern: "e1_4b_qeeq", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S12", title: "Menos comunes descendentes · T-T V1-V2 V2-V1 T (♫ ♫ ♫ ♩)", pattern: "e2_4b_full", direction: "down", intervals: UNCOMMON_INTERVALS },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: [...COMMON_INTERVALS, ...UNCOMMON_INTERVALS] },
      ],
    },
    5: {
      id: 5,
      block: 4,
      group: "Nivel 5 · Corcheas (pequeñas escalas)",
      title: "Corcheas · Pequeñas escalas",
      description: "Canta fragmentos cortos de escalas mayor, menor, pentatónica y cromática en corcheas y negras, hasta cubrir los 4 tiempos con negra final.",
      sublevels: [
        { code: "S1", title: "Mayor · Ida y vuelta 3 grados (♫ ♫ ♩ -)", pattern: "sc_maj_turn3", scaleOffsets: [0, 2, 4, 2, 0], rhythm: "ee_ee_q_r", intervalKey: "3M", intervalDisplay: "Esc. May 3ª", intervals: ["3M"] },
        { code: "S2", title: "Mayor · Tetracordio ascendente (♫ ♩ ♩ -)", pattern: "sc_maj_tetra_up", scaleOffsets: [0, 2, 4, 5], rhythm: "ee_q_q_r", intervalKey: "4J", intervalDisplay: "Esc. May 4ª", intervals: ["4J"] },
        { code: "S3", title: "Mayor · Tetracordio descendente (♫ ♩ ♩ -)", pattern: "sc_maj_tetra_down", scaleOffsets: [5, 4, 2, 0], rhythm: "ee_q_q_r", intervalKey: "4J", intervalDisplay: "Esc. May 4ª", intervals: ["4J"] },
        { code: "S4", title: "Mayor · Ida y vuelta 4 grados (♫ ♫ ♫ ♩)", pattern: "sc_maj_turn4", scaleOffsets: [0, 2, 4, 5, 4, 2, 0], rhythm: "ee_ee_ee_q", intervalKey: "4J", intervalDisplay: "Esc. May 4ª", intervals: ["4J"] },
        { code: "S5", title: "Mayor · Pentacordio y resolución (♫ ♫ ♫ ♩)", pattern: "sc_maj_penta_res", scaleOffsets: [0, 2, 4, 5, 7, 4, 0], rhythm: "ee_ee_ee_q", intervalKey: "5J", intervalDisplay: "Esc. May 5ª", intervals: ["5J"] },
        { code: "S6", title: "Menor · Ida y vuelta 3 grados (♫ ♫ ♩ -)", pattern: "sc_min_turn3", scaleOffsets: [0, 2, 3, 2, 0], rhythm: "ee_ee_q_r", intervalKey: "3m", intervalDisplay: "Esc. Men 3ª", intervals: ["3m"] },
        { code: "S7", title: "Menor · Tetracordio ascendente (♫ ♩ ♩ -)", pattern: "sc_min_tetra_up", scaleOffsets: [0, 2, 3, 5], rhythm: "ee_q_q_r", intervalKey: "4J", intervalDisplay: "Esc. Men 4ª", intervals: ["4J"] },
        { code: "S8", title: "Menor · Tetracordio descendente (♫ ♩ ♩ -)", pattern: "sc_min_tetra_down", scaleOffsets: [5, 3, 2, 0], rhythm: "ee_q_q_r", intervalKey: "4J", intervalDisplay: "Esc. Men 4ª", intervals: ["4J"] },
        { code: "S9", title: "Menor · Ida y vuelta 4 grados (♫ ♫ ♫ ♩)", pattern: "sc_min_turn4", scaleOffsets: [0, 2, 3, 5, 3, 2, 0], rhythm: "ee_ee_ee_q", intervalKey: "4J", intervalDisplay: "Esc. Men 4ª", intervals: ["4J"] },
        { code: "S10", title: "Menor · Pentacordio y resolución (♫ ♫ ♫ ♩)", pattern: "sc_min_penta_res", scaleOffsets: [0, 2, 3, 5, 7, 3, 0], rhythm: "ee_ee_ee_q", intervalKey: "5J", intervalDisplay: "Esc. Men 5ª", intervals: ["5J"] },
        { code: "S11", title: "Pentatónica mayor · 6 notas asc/desc (♩ ♫ ♫ ♩)", pattern: "sc_pent_maj", scaleOffsets: [0, 2, 4, 7, 9, 7], allowReverse: true, rhythm: "q_ee_ee_q", intervalKey: "6M", intervalDisplay: "Pent. May", intervals: ["6M"] },
        { code: "S12", title: "Cromática · Ida y vuelta 4 semitonos (♫ ♫ ♫ ♩)", pattern: "sc_chrom_turn", scaleOffsets: [0, 1, 2, 3, 2, 1, 0], allowReverse: true, rhythm: "ee_ee_ee_q", intervalKey: "2m", intervalDisplay: "Cromática", intervals: ["2m"] },
        { code: "S13", title: "Mix completo · Todos los subniveles", pattern: "mix", isMix: true, intervals: ["2m", "3m", "3M", "4J", "5J", "6M"] },
      ],
    },
    6: {
      id: 6,
      block: 4,
      isTwoBar: true,
      group: "Nivel 6 · Melodías (2 compases)",
      title: "Melodías · 2 compases",
      description: "Escucha una melodía completa de 2 compases y luego cántala recorriendo nuevamente ambos compases al pulso.",
      sublevels: [
        { code: "S1", title: "Grados conjuntos · 2ªM y 2ªm (2 compases)", pattern: "mel_s1", intervals: ["2M"] },
        { code: "S2", title: "Saltos de 3ª · 3ªm y 3ªM (2 compases)", pattern: "mel_s2", intervals: ["3m", "3M"] },
        { code: "S3", title: "Saltos de 4ª justa (2 compases)", pattern: "mel_s3", intervals: ["4J"] },
        { code: "S4", title: "Saltos de 5ª justa (2 compases)", pattern: "mel_s4", intervals: ["5J"] },
        { code: "S5", title: "Saltos de 6ª · 6ªm y 6ªM (2 compases)", pattern: "mel_s5", intervals: ["6m", "6M"] },
        { code: "S6", title: "Saltos de 8ª justa (2 compases)", pattern: "mel_s6", intervals: ["8J"] },
        { code: "S7", title: "Intervalos menos comunes · 2ªm, 4ªA y 7ª (2 compases)", pattern: "mel_s7", intervals: ["2m", "4A", "7m", "7M"] },
        { code: "S8", title: "Frases rítmicas en corcheas (2 compases)", pattern: "mel_s8", intervals: ["2M", "4J", "5J"] },
        { code: "S9", title: "Mix completo · Todas las melodías", pattern: "mix", isMix: true, intervals: ["2m", "2M", "3m", "3M", "4J", "4A", "5J", "6m", "6M", "7m", "7M", "8J"] },
      ],
    },
  };

  // Catálogo interno anónimo de motivos melódicos de 2 compases (100% dominio público: obras clásicas y tradicionales)
  // Cada evento: [startBeat, durBeats, semiOffset | null]
  const MELODY_CATALOG = {
    mel_s1: [
      { id: "m1_1", intervalKey: "2M", intervalDisplay: "Mel. 2ª", seq: [[0, 1, 2], [1, 1, 2], [2, 1, 3], [3, 1, 5], [4, 1, 5], [5, 1, 3], [6, 1, 2], [7, 1, 0]] },
      { id: "m1_2", intervalKey: "2M", intervalDisplay: "Mel. 2ª", seq: [[0, 1, 0], [1, 1, 2], [2, 1, 4], [3, 1, 0], [4, 1, 4], [5, 1, 5], [6, 2, 7]] },
      { id: "m1_3", intervalKey: "2M", intervalDisplay: "Mel. 2ª", seq: [[0, 1, 4], [1, 1, 2], [2, 1, 0], [3, 1, 2], [4, 1, 4], [5, 1, 4], [6, 2, 4]] },
      { id: "m1_4", intervalKey: "2M", intervalDisplay: "Mel. 2ª", seq: [[0, 1, 0], [1, 1, 0], [2, 1, 2], [3, 1, 4], [4, 1.5, 4], [5.5, 0.5, 2], [6, 2, 2]] },
    ],
    mel_s2: [
      { id: "m2_1", intervalKey: "3M", intervalDisplay: "Mel. 3ªM", seq: [[0, 0.5, 0], [0.5, 0.5, 4], [1, 1, 5], [2, 2, 7], [4, 0.5, 0], [4.5, 0.5, 4], [5, 1, 5], [6, 2, 7]] },
      { id: "m2_2", intervalKey: "3M", intervalDisplay: "Mel. 3ªM", seq: [[0, 1, 0], [1, 1, 4], [2, 1, 4], [3, 1, 4], [4, 0.5, 2], [4.5, 0.5, 0], [5, 2, 7], [7, 1, null]] },
      { id: "m2_3", intervalKey: "3m", intervalDisplay: "Mel. 3ªm", seq: [[0, 0.5, 0], [0.5, 0.5, 0], [1, 2, 3], [3, 0.5, 0], [3.5, 0.5, 0], [4, 2, 3], [6, 0.5, 0], [6.5, 0.5, 3], [7, 1, 8]] },
      { id: "m2_4", intervalKey: "3m", intervalDisplay: "Mel. 3ªm", seq: [[0, 1, 4], [1, 2, 7], [3, 1, 7], [4, 1.5, 4], [5.5, 0.5, 2], [6, 2, 0]] },
    ],
    mel_s3: [
      { id: "m3_1", intervalKey: "4J", intervalDisplay: "Mel. 4ªJ", seq: [[0, 1, 0], [1, 1.5, 5], [2.5, 0.5, 5], [3, 1, 5], [4, 1, 0], [5, 1.5, 7], [6.5, 0.5, 4], [7, 1, 5]] },
      { id: "m3_2", intervalKey: "4J", intervalDisplay: "Mel. 4ªJ", seq: [[0, 0.5, 0], [0.5, 0.5, 0], [1, 1, 2], [2, 1, 0], [3, 1, 5], [4, 2, 4], [6, 2, null]] },
      { id: "m3_3", intervalKey: "4J", intervalDisplay: "Mel. 4ªJ", seq: [[0, 1, 0], [1, 2, 5], [3, 0.5, 9], [3.5, 0.5, 5], [4, 2, 9], [6, 1, 7], [7, 1, 5]] },
      { id: "m3_4", intervalKey: "4J", intervalDisplay: "Mel. 4ªJ", seq: [[0, 1.5, 5], [1.5, 0.5, 0], [2, 1.5, 5], [3.5, 0.5, 0], [4, 0.5, 5], [4.5, 0.5, 0], [5, 0.5, 5], [5.5, 0.5, 9], [6, 2, 12]] },
    ],
    mel_s4: [
      { id: "m4_1", intervalKey: "5J", intervalDisplay: "Mel. 5ªJ", seq: [[0, 2, 0], [2, 1, 0], [3, 1, 7], [4, 1, 7], [5, 1, 2], [6, 1, 3], [7, 1, 2]] },
      { id: "m4_2", intervalKey: "5J", intervalDisplay: "Mel. 5ªJ", seq: [[0, 1, 0], [1, 1, 0], [2, 1, 7], [3, 1, 7], [4, 1, 9], [5, 1, 9], [6, 2, 7]] },
      { id: "m4_3", intervalKey: "5J", intervalDisplay: "Mel. 5ªJ", seq: [[0, 2, 0], [2, 1, 7], [3, 1, 7], [4, 1, 7], [5, 1, 9], [6, 1, 7], [7, 1, 5]] },
      { id: "m4_4", intervalKey: "5J", intervalDisplay: "Mel. 5ªJ", seq: [[0, 1, 7], [1, 0.5, 0], [1.5, 0.5, 2], [2, 0.5, 4], [2.5, 0.5, 5], [3, 1, 7], [4, 1, 0], [5, 1, 0], [6, 2, null]] },
    ],
    mel_s5: [
      { id: "m5_1", intervalKey: "6M", intervalDisplay: "Mel. 6ªM", seq: [[0, 1, 0], [1, 1, 9], [2, 1, 7], [3, 1, 5], [4, 1, 7], [5, 1, 5], [6, 1, 2], [7, 1, 0]] },
      { id: "m5_2", intervalKey: "6M", intervalDisplay: "Mel. 6ªM", seq: [[0, 1, 0], [1, 1, 9], [2, 1, 7], [3, 1, 5], [4, 2, 0], [6, 2, null]] },
      { id: "m5_3", intervalKey: "6m", intervalDisplay: "Mel. 6ªm", seq: [[0, 0.5, 0], [0.5, 0.5, 8], [1, 1, 0], [2, 1, 8], [3, 1, 0], [4, 1, 8], [5, 1, 7], [6, 2, 5]] },
      { id: "m5_4", intervalKey: "6m", intervalDisplay: "Mel. 6ªm", seq: [[0, 0.5, 1], [0.5, 0.5, 0], [1, 1, 0], [2, 0.5, 1], [2.5, 0.5, 0], [3, 1, 0], [4, 0.5, 1], [4.5, 0.5, 0], [5, 1, 0], [6, 2, 8]] },
    ],
    mel_s6: [
      { id: "m6_1", intervalKey: "8J", intervalDisplay: "Mel. 8ªJ", seq: [[0, 2, 0], [2, 2, 7], [4, 2, 12], [6, 2, null]] },
      { id: "m6_2", intervalKey: "8J", intervalDisplay: "Mel. 8ªJ", seq: [[0, 1, 0], [1, 1, 4], [2, 1, 7], [3, 1, 12], [4, 1, 12], [5, 1, 7], [6, 2, 4]] },
      { id: "m6_3", intervalKey: "8J", intervalDisplay: "Mel. 8ªJ", seq: [[0, 2, 0], [2, 2, 12], [4, 1, 9], [5, 1, 7], [6, 2, 4]] },
      { id: "m6_4", intervalKey: "8J", intervalDisplay: "Mel. 8ªJ", seq: [[0, 1, 12], [1, 1, 11], [2, 1, 9], [3, 1, 7], [4, 1, 5], [5, 1, 4], [6, 1, 2], [7, 1, 0]] },
    ],
    mel_s7: [
      { id: "m7_1", intervalKey: "2m", intervalDisplay: "Mel. 2ªm", seq: [[0, 1, 7], [1, 1, 6], [2, 1, 5], [3, 1, 4], [4, 1, 3], [5, 1, 2], [6, 2, 0]] },
      { id: "m7_2", intervalKey: "2m", intervalDisplay: "Mel. 2ªm", seq: [[0, 0.5, 7], [0.5, 0.5, 6], [1, 0.5, 7], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 2], [4, 1, 5], [5, 1, 3], [6, 2, 0]] },
      { id: "m7_3", intervalKey: "4A", intervalDisplay: "Mel. 4ªA", seq: [[0, 1, 0], [1, 1, 6], [2, 1, 0], [3, 1, 6], [4, 1, 5], [5, 1, 3], [6, 2, 1]] },
      { id: "m7_4", intervalKey: "4A", intervalDisplay: "Mel. 4ªA", seq: [[0, 1.5, 0], [1.5, 0.5, 6], [2, 1, 7], [3, 1, 9], [4, 1, 6], [5, 1, 7], [6, 2, 0]] },
      { id: "m7_5", intervalKey: "7m", intervalDisplay: "Mel. 7ªm", seq: [[0, 1, 0], [1, 1, 10], [2, 1, 9], [3, 1, 7], [4, 1, 5], [5, 1, 4], [6, 1, 2], [7, 1, 0]] },
      { id: "m7_6", intervalKey: "7M", intervalDisplay: "Mel. 7ªM", seq: [[0, 1, 0], [1, 1, 11], [2, 2, 12], [4, 1, 7], [5, 1, 4], [6, 2, 0]] },
    ],
    mel_s8: [
      { id: "m8_1", intervalKey: "3m", intervalDisplay: "Mel. Rítm.", seq: [[0, 0.5, 3], [0.5, 0.5, 1], [1, 0.5, 0], [1.5, 0.5, 1], [2, 2, 4], [4, 0.5, 6], [4.5, 0.5, 4], [5, 0.5, 3], [5.5, 0.5, 4], [6, 2, 8]] },
      { id: "m8_2", intervalKey: "4J", intervalDisplay: "Mel. Rítm.", seq: [[0, 0.5, 0], [0.5, 0.5, 0], [1, 1, 0], [2, 0.5, 0], [2.5, 0.5, 0], [3, 1, 0], [4, 0.5, 0], [4.5, 0.5, 0], [5, 1, 5], [6, 1, 7], [7, 1, 9]] },
      { id: "m8_3", intervalKey: "5J", intervalDisplay: "Mel. Rítm.", seq: [[0, 0.5, 0], [0.5, 0.5, 0], [1, 1, 2], [2, 0.5, 0], [2.5, 0.5, 5], [3, 1, 4], [4, 0.5, 0], [4.5, 0.5, 0], [5, 1, 2], [6, 0.5, 0], [6.5, 0.5, 7], [7, 1, 5]] },
      { id: "m8_4", intervalKey: "5J", intervalDisplay: "Mel. Rítm.", seq: [[0, 2, 0], [2, 0.5, 2], [2.5, 0.5, 5], [3, 0.5, 4], [3.5, 0.5, 2], [4, 1, 7], [5, 1, 7], [6, 0.5, 7], [6.5, 0.5, 9], [7, 0.5, 4], [7.5, 0.5, 5]] },
    ],
  };

  const MAX_LEVEL = 6;
  const GRADE_ORDER = ["admirable", "bueno", "aceptable", "casi", "malo"];
  const GRADE_LABEL = {
    admirable: "Admirable",
    bueno: "Bueno",
    aceptable: "Aceptable",
    casi: "Regular",
    malo: "Fallido",
  };

  const STORAGE_KEYS = {
    settings: "trino_singing_settings_v1",
    progress: "trino_singing_progress_v1",
    logs: "trino_singing_day_logs_v1",
    archive: "trino_singing_stats_archive_v1",
  };

  const MAX_LOG_RECORDS = 500;
  const VALID_TIMBRES = new Set(["piano", "electric", "organ", "pure"]);

  const DEFAULT_SETTINGS = {
    bpm: 72,
    onlyFirstNote: false,
    timbre: "piano",
    noteVolume: 75,
    clickVolume: 90,
    showInstructions: true,
  };

  // Geometría del Gran Pentagrama en Canvas (referencia 440 × 235 px)
  const REF_W = 440;
  const REF_H = 235;
  const STEP_PX = 5; // 5 px por grado diatónico; 10 px entre líneas del pentagrama
  const Y_C4 = 112; // Do4 centrado entre clave de Sol y clave de Fa
  const TREBLE_TOP = Y_C4 - 10 * STEP_PX; // 62 (Fa5)
  const TREBLE_BOT = Y_C4 - 2 * STEP_PX; // 102 (Mi4)
  const BASS_TOP = Y_C4 + 2 * STEP_PX; // 122 (La3)
  const BASS_BOT = Y_C4 + 10 * STEP_PX; // 162 (Sol2)
  const MEASURES_X0 = 34;
  const MEASURES_X1 = REF_W; // 440
  const BAR_WIDTH = (MEASURES_X1 - MEASURES_X0) / 2; // 203 px por compás
  const BAR1_X0 = MEASURES_X0; // 34
  const BAR_MID_X = MEASURES_X0 + BAR_WIDTH; // 237
  const BAR2_X0 = BAR_MID_X; // 237
  const BAR2_X1 = MEASURES_X1; // 440
  const BAR_PAD_LEFT = 17;
  const BAR_PAD_RIGHT = 5;
  const BAR_INNER_W = BAR_WIDTH - BAR_PAD_LEFT - BAR_PAD_RIGHT; // 181 px útiles por compás
  const BEAT_W = BAR_INNER_W / 4; // 45.25 px por negra; 22.625 px por corchea
  const NOTE_ICON_Y = 196; // Icono por nota bajo el pentagrama inferior

  function getNoteX(barX0, startBeat) {
    return barX0 + BAR_PAD_LEFT + startBeat * BEAT_W;
  }

  function getEventX(startBeat, isTwoBar, fallbackBarX0) {
    if (isTwoBar) {
      const isBar2 = startBeat >= 4;
      return getNoteX(isBar2 ? BAR2_X0 : BAR1_X0, isBar2 ? startBeat - 4 : startBeat);
    }
    return getNoteX(fallbackBarX0, startBeat);
  }

  // Trazados vectoriales grabados de Clave de Sol y Clave de Fa
  const TREBLE_CLEF_D =
    "M11.8 73.2 Q11.8 69.7 12.9 66.8 Q13.9 63.9 15.7 61.4 Q17.5 58.9 19.9 56.7 Q22.3 54.5 25.1 52.3 Q24.5 49.0 24.4 45.2 Q24.4 38.8 26.4 34.8 Q28.4 30.7 31.7 30.7 Q34.1 30.7 35.5 33.3 Q37.0 35.9 37.0 40.9 Q37.0 47.3 33.7 51.8 Q32.6 53.3 31.2 54.8 Q29.8 56.3 28.0 57.8 Q28.7 61.6 29.4 65.8 Q34.0 65.8 36.8 68.6 Q39.7 71.5 39.7 76.2 Q39.7 80.0 37.9 82.7 Q36.0 85.4 33.0 86.7 Q33.3 89.0 33.5 91.0 Q33.6 93.0 33.6 94.9 Q33.6 99.8 31.4 102.0 Q29.1 104.2 25.4 104.2 Q21.7 104.2 19.6 102.1 Q17.4 99.9 17.4 97.4 Q17.4 95.2 18.6 93.8 Q19.9 92.4 21.9 92.4 Q24.0 92.4 25.1 93.7 Q26.2 94.9 26.2 96.8 Q26.2 97.8 25.9 98.6 Q25.5 99.4 24.8 100.0 Q24.1 100.5 23.2 100.6 Q22.3 100.8 21.3 100.6 Q22.6 102.4 25.5 102.4 Q28.7 102.4 30.3 100.5 Q32.0 98.6 32.0 94.9 Q32.0 93.2 31.8 91.3 Q31.6 89.4 31.3 87.2 Q29.6 87.6 27.7 87.6 Q24.3 87.6 21.4 86.7 Q18.5 85.8 16.4 83.9 Q14.2 82.1 13.0 79.4 Q11.8 76.7 11.8 73.2 Z M30.0 78.6 Q29.4 75.0 28.8 71.5 Q26.5 71.5 25.0 72.8 Q23.6 74.2 23.6 76.6 Q23.6 78.1 24.3 79.3 Q25.1 80.4 26.4 81.1 Q26.2 81.7 26.1 82.0 Q23.9 81.5 22.3 79.6 Q20.7 77.7 20.7 74.5 Q20.7 70.9 23.2 68.3 Q25.2 66.5 27.8 65.9 Q26.9 61.1 26.4 59.1 Q24.4 60.7 22.5 62.4 Q20.7 64.2 19.2 66.1 Q17.7 68.0 16.8 70.1 Q16.0 72.3 16.0 74.8 Q16.0 77.6 16.9 79.6 Q17.8 81.7 19.5 83.0 Q21.1 84.3 23.3 84.9 Q25.5 85.6 28.1 85.6 Q29.7 85.6 31.0 85.2 Q30.5 81.9 30.0 78.6 Z M26.9 51.1 Q30.7 48.3 32.4 45.6 Q34.2 42.9 34.2 40.1 Q34.2 38.7 33.5 37.7 Q32.9 36.7 31.7 36.7 Q29.4 36.7 28.0 40.0 Q26.6 43.1 26.6 47.8 Q26.6 49.3 26.9 51.1 Z M36.4 77.8 Q36.4 76.4 35.9 75.2 Q35.4 74.1 34.5 73.2 Q33.7 72.4 32.6 71.9 Q31.5 71.5 30.4 71.5 Q30.9 73.8 31.4 77.2 Q31.9 80.3 32.5 84.5 Q34.6 83.4 35.5 81.5 Q36.4 79.6 36.4 77.8 Z";
  const BASS_CLEF_D =
    "M21.7 127.2 Q24.2 127.2 26.3 128.2 Q28.3 129.1 29.8 130.7 Q31.3 132.3 32.0 134.5 Q32.8 136.8 32.8 139.4 Q32.8 141.3 32.5 143.0 Q32.2 144.8 31.5 146.4 Q30.9 148.0 30.0 149.5 Q29.1 151.0 28.1 152.4 Q27.1 153.6 25.8 154.7 Q24.6 155.8 23.2 156.8 Q21.9 157.7 20.5 158.5 Q19.1 159.3 17.8 159.8 Q16.5 160.4 15.5 160.7 Q14.4 161.0 13.7 161.0 Q13.1 161.0 13.1 160.5 Q13.1 160.3 13.3 160.1 Q13.6 160.0 13.9 159.8 Q17.5 158.3 20.3 156.0 Q23.2 153.6 25.1 150.5 Q26.4 148.2 27.2 145.6 Q27.9 143.0 27.9 140.0 Q27.9 137.9 27.4 136.0 Q26.9 134.1 26.0 132.6 Q25.0 131.2 23.6 130.3 Q22.2 129.5 20.4 129.5 Q19.5 129.5 18.6 129.8 Q17.7 130.0 17.0 130.6 Q16.2 131.1 15.7 131.9 Q15.2 132.7 15.2 133.7 Q15.6 133.5 16.2 133.4 Q16.7 133.3 17.5 133.3 Q18.4 133.3 19.1 133.6 Q19.9 133.9 20.5 134.5 Q21.1 135.0 21.4 135.9 Q21.7 136.7 21.7 137.8 Q21.7 140.0 20.4 141.2 Q19.1 142.4 16.9 142.4 Q15.8 142.4 14.9 142.1 Q13.9 141.7 13.2 141.0 Q12.5 140.3 12.1 139.2 Q11.6 138.0 11.6 136.6 Q11.6 134.7 12.4 133.0 Q13.1 131.3 14.5 130.0 Q15.8 128.7 17.7 128.0 Q19.5 127.2 21.7 127.2 Z M35.1 133.0 Q35.1 133.9 35.7 134.5 Q36.3 135.1 37.2 135.1 Q38.1 135.1 38.8 134.5 Q39.4 133.9 39.4 133.0 Q39.4 132.1 38.8 131.5 Q38.1 130.9 37.2 130.9 Q36.3 130.9 35.7 131.5 Q35.1 132.1 35.1 133.0 Z M35.1 143.0 Q35.1 143.9 35.7 144.5 Q36.3 145.1 37.2 145.1 Q38.1 145.1 38.8 144.5 Q39.4 143.9 39.4 143.0 Q39.4 142.1 38.8 141.5 Q38.1 140.9 37.2 140.9 Q36.3 140.9 35.7 141.5 Q35.1 142.1 35.1 143.0 Z";
  const trebleClefPath = typeof Path2D !== "undefined" ? new Path2D(TREBLE_CLEF_D) : null;
  const bassClefPath = typeof Path2D !== "undefined" ? new Path2D(BASS_CLEF_D) : null;

  /* ==================== HELPERS ==================== */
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

  function midiToStaffPos(midi) {
    const semi = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1;
    const diatonicAbs = oct * 7 + NOTE_LETTER_IDX[semi];
    const degree = diatonicAbs - 28; // Do4 (oct 4, idx 0) = 0
    return {
      degree,
      isSharp: IS_SHARP_SEMI.has(semi),
      y: Y_C4 - degree * STEP_PX,
    };
  }

  function calcMedian(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  /* ==================== PERSISTENCIA ==================== */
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

  const savedSettings = loadJSON(STORAGE_KEYS.settings, {});
  const settings = { ...DEFAULT_SETTINGS, ...savedSettings };
  settings.bpm = Math.max(40, Math.min(140, Number(settings.bpm) || 72));
  settings.noteVolume = Math.max(0, Math.min(100, Number(settings.noteVolume ?? 75)));
  settings.clickVolume = Math.max(0, Math.min(100, Number(settings.clickVolume ?? 90)));
  settings.onlyFirstNote = Boolean(settings.onlyFirstNote);
  settings.showInstructions = settings.showInstructions !== false;
  if (!VALID_TIMBRES.has(settings.timbre)) settings.timbre = "piano";

  const progress = loadJSON(STORAGE_KEYS.progress, { stars: {}, subIdx: {} });
  if (!progress.stars) progress.stars = {};
  if (!progress.subIdx) progress.subIdx = {};

  let dayLogs = loadJSON(STORAGE_KEYS.logs, []);
  if (!Array.isArray(dayLogs)) dayLogs = [];

  const statsArchive = loadJSON(STORAGE_KEYS.archive, { total: 0, minDay: null, maxDay: null, byInterval: {} });
  if (!statsArchive.byInterval || typeof statsArchive.byInterval !== "object") statsArchive.byInterval = {};
  if (typeof statsArchive.total !== "number") statsArchive.total = 0;

  function archiveOverflowStats(overflow) {
    if (!Array.isArray(overflow) || !overflow.length) return;
    let changed = false;
    for (const r of overflow) {
      if (!r || typeof r !== "object" || !r.intervalKey || !INTERVAL_META[r.intervalKey]) continue;
      statsArchive.total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!statsArchive.minDay || r.dayKey < statsArchive.minDay) statsArchive.minDay = r.dayKey;
        if (!statsArchive.maxDay || r.dayKey > statsArchive.maxDay) statsArchive.maxDay = r.dayKey;
      }
      let bucket = statsArchive.byInterval[r.intervalKey];
      if (!bucket) {
        bucket = { good: 0, bad: 0, bestGradeIdx: 99 };
        statsArchive.byInterval[r.intervalKey] = bucket;
      }
      if (r.correct) bucket.good += 1;
      else bucket.bad += 1;
      const gi = GRADE_ORDER.indexOf(r.grade);
      if (gi >= 0 && gi < bucket.bestGradeIdx) bucket.bestGradeIdx = gi;
      changed = true;
    }
    if (changed) saveJSON(STORAGE_KEYS.archive, statsArchive);
  }

  function saveSettings() {
    saveJSON(STORAGE_KEYS.settings, settings);
  }

  function saveProgress() {
    saveJSON(STORAGE_KEYS.progress, progress);
  }

  function saveLogs() {
    if (dayLogs.length > MAX_LOG_RECORDS) {
      const overflow = dayLogs.slice(0, dayLogs.length - MAX_LOG_RECORDS);
      archiveOverflowStats(overflow);
      if (window.TrinoUsageTracker && window.TrinoUsageTracker.recordExerciseOverflow) {
        window.TrinoUsageTracker.recordExerciseOverflow("singing", overflow);
      }
      dayLogs = dayLogs.slice(dayLogs.length - MAX_LOG_RECORDS);
    }
    saveJSON(STORAGE_KEYS.logs, dayLogs);
  }

  function saveAllState() {
    saveSettings();
    saveProgress();
    saveLogs();
  }

  /* ==================== ESTADO DEL MÓDULO ==================== */
  let activeScreen = "levels";
  let activeLevelId = 1;
  let activeSubIdx = 0;
  let subStreak = 0;
  let subGoodOrRegCount = 0;
  let subAttempts = 0;
  let nextLevelBackdrop = null;
  let nextLevelBox = null;
  let prevSig1 = null;
  let prevSig2 = null;
  let currentExercise = null;
  let lastResult = null;
  let lastRecPcm = null;
  let lastRecSampleRate = 44100;
  let recPlaybackSource = null;
  let recPlayheadRaf = null;
  let lastBar2Dur = 0;
  let lastRecIsTwoBar = false;
  let activeSlot = null; // null o { key, bar: 0|1, startBeat, durBeats, isListen: boolean }
  let isRunning = false;
  let isPreviewing = false;
  let animRafId = null;
  let finishTimer = null;
  let introStartTimer = null;

  /* ==================== GENERACIÓN DE EJERCICIOS ==================== */
  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function getActiveSublevel(levelId = activeLevelId, subIdx = activeSubIdx) {
    const lvl = LEVELS[levelId] || LEVELS[1];
    const safeIdx = Math.max(0, Math.min(lvl.sublevels.length - 1, subIdx));
    return { lvl, sub: lvl.sublevels[safeIdx], subIdx: safeIdx };
  }

  function getTodayCountForLevel(levelId) {
    const today = getBusinessDayKey();
    let c = 0;
    for (const r of dayLogs) {
      if (r && r.dayKey === today && Number(r.levelId) === levelId) c += 1;
    }
    return c;
  }

  function getIntervalFailWeight(intervalKey) {
    const diffApi = window.TrinoDifficulty;
    if (!diffApi) return 1;
    const matching = [];
    for (let i = dayLogs.length - 1; i >= 0 && matching.length < 20; i--) {
      const r = dayLogs[i];
      if (r && r.intervalKey === intervalKey) matching.push(r);
    }
    const fails = matching.filter((r) => !r.correct).length;
    return diffApi.computeFailRateWeight(fails, matching.length);
  }

  function pickWeightedSingingItem(items, levelId, weightFn) {
    if (!items || !items.length) return null;
    const diffApi = window.TrinoDifficulty;
    if (items.length === 1 || !diffApi || !diffApi.shouldApplyWeight(getTodayCountForLevel(levelId))) {
      return items[Math.floor(Math.random() * items.length)];
    }
    const weights = items.map(weightFn);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  const RHYTHM_TEMPLATES = {
    ee_q_q_r: {
      notes: [
        { startBeat: 0, durBeats: 0.5 },
        { startBeat: 0.5, durBeats: 0.5 },
        { startBeat: 1, durBeats: 1 },
        { startBeat: 2, durBeats: 1 },
      ],
      hasEndRest: true,
    },
    q_ee_q_r: {
      notes: [
        { startBeat: 0, durBeats: 1 },
        { startBeat: 1, durBeats: 0.5 },
        { startBeat: 1.5, durBeats: 0.5 },
        { startBeat: 2, durBeats: 1 },
      ],
      hasEndRest: true,
    },
    ee_ee_q_r: {
      notes: [
        { startBeat: 0, durBeats: 0.5 },
        { startBeat: 0.5, durBeats: 0.5 },
        { startBeat: 1, durBeats: 0.5 },
        { startBeat: 1.5, durBeats: 0.5 },
        { startBeat: 2, durBeats: 1 },
      ],
      hasEndRest: true,
    },
    ee_q_ee_q: {
      notes: [
        { startBeat: 0, durBeats: 0.5 },
        { startBeat: 0.5, durBeats: 0.5 },
        { startBeat: 1, durBeats: 1 },
        { startBeat: 2, durBeats: 0.5 },
        { startBeat: 2.5, durBeats: 0.5 },
        { startBeat: 3, durBeats: 1 },
      ],
      hasEndRest: false,
    },
    q_ee_ee_q: {
      notes: [
        { startBeat: 0, durBeats: 1 },
        { startBeat: 1, durBeats: 0.5 },
        { startBeat: 1.5, durBeats: 0.5 },
        { startBeat: 2, durBeats: 0.5 },
        { startBeat: 2.5, durBeats: 0.5 },
        { startBeat: 3, durBeats: 1 },
      ],
      hasEndRest: false,
    },
    ee_ee_ee_q: {
      notes: [
        { startBeat: 0, durBeats: 0.5 },
        { startBeat: 0.5, durBeats: 0.5 },
        { startBeat: 1, durBeats: 0.5 },
        { startBeat: 1.5, durBeats: 0.5 },
        { startBeat: 2, durBeats: 0.5 },
        { startBeat: 2.5, durBeats: 0.5 },
        { startBeat: 3, durBeats: 1 },
      ],
      hasEndRest: false,
    },
  };

  function buildRhythmEvents(rhythmKey, midis) {
    const tpl = RHYTHM_TEMPLATES[rhythmKey] || RHYTHM_TEMPLATES.ee_q_q_r;
    const events = tpl.notes.map((slot, i) => ({
      type: "note",
      startBeat: slot.startBeat,
      durBeats: slot.durBeats,
      midi: midis[i],
    }));
    if (tpl.hasEndRest) {
      events.push({ type: "rest", startBeat: 3, durBeats: 1, midi: null });
    }
    return events;
  }

  function generateExercise(levelId, subIdx = activeSubIdx) {
    const { lvl, sub: outerSub, subIdx: safeSubIdx } = getActiveSublevel(levelId, subIdx);
    const baseSubs = lvl.sublevels.filter((s) => !s.isMix);
    const sub =
      outerSub.isMix && baseSubs.length
        ? levelId === 5
          ? pickWeightedSingingItem(baseSubs, levelId, (s) => getIntervalFailWeight(s.intervalKey))
          : baseSubs[Math.floor(Math.random() * baseSubs.length)]
        : outerSub;
    const { lowMidi, highMidi } = getVocalRange();
    const span = Math.max(2, highMidi - lowMidi);

    const validIntervals = (sub.intervals || COMMON_INTERVALS).filter((k) => INTERVAL_META[k].semi <= span);
    const pool = validIntervals.length ? validIntervals : ["2M"];

    let chosen = null;
    for (let attempt = 0; attempt < 28; attempt++) {
      let slots = [60, 62, null, null];
      let events = null;
      let isTwoBar = Boolean(lvl.isTwoBar);
      let totalBeats = isTwoBar ? 8 : 4;
      let intervalKey = pool[0];
      let intervalDisplay = intervalKey;

      if (sub.pattern.startsWith("mel_")) {
        // Nivel 6: melodías de 2 compases (8 pulsos) transportadas al rango vocal
        const groupItems = MELODY_CATALOG[sub.pattern] || MELODY_CATALOG.mel_s1;
        const fitting = groupItems.filter((item) => {
          const offs = item.seq.filter((e) => e[2] !== null).map((e) => e[2]);
          const maxO = Math.max(...offs);
          const minO = Math.min(...offs);
          return maxO - minO <= span;
        });
        const melPool = fitting.length ? fitting : groupItems;
        const picked = pickWeightedSingingItem(melPool, levelId, (item) => getIntervalFailWeight(item.intervalKey));
        const offs = picked.seq.filter((e) => e[2] !== null).map((e) => e[2]);
        const minO = Math.min(...offs);
        const maxO = Math.max(...offs);
        const minRoot = lowMidi - minO;
        const maxRoot = Math.max(minRoot, highMidi - maxO);
        const root = randInt(minRoot, maxRoot);
        events = picked.seq.map(([startBeat, durBeats, off]) => ({
          type: off !== null ? "note" : "rest",
          startBeat,
          durBeats,
          midi: off !== null ? Math.max(lowMidi, Math.min(highMidi, root + off)) : null,
        }));
        slots = [events[0] ? events[0].midi : root, null, null, null];
        isTwoBar = true;
        totalBeats = 8;
        intervalKey = picked.intervalKey;
        intervalDisplay = picked.intervalDisplay;
      } else if (sub.pattern.startsWith("sc_")) {
        // Nivel 5: pequeñas escalas en corcheas y negras dentro de 1 compás
        const baseOffsets = sub.scaleOffsets || [0, 2, 4, 2, 0];
        const offsets =
          sub.allowReverse && Math.random() < 0.5 ? baseOffsets.slice().reverse() : baseOffsets.slice();
        const maxOff = Math.max(...offsets);
        const maxStart = Math.max(lowMidi, highMidi - maxOff);
        const root = randInt(lowMidi, maxStart);
        const midis = offsets.map((off) => Math.max(lowMidi, Math.min(highMidi, root + off)));
        events = buildRhythmEvents(sub.rhythm || "ee_ee_q_r", midis);
        slots = [midis[0], midis[Math.min(2, midis.length - 1)], midis[midis.length - 1], null];
        intervalKey = sub.intervalKey || "5J";
        intervalDisplay = sub.intervalDisplay || intervalKey;
      } else if (sub.pattern.startsWith("e1_") || sub.pattern.startsWith("e2_")) {
        // Nivel 4: variantes con corcheas y negras en 1 compás (3 o 4 tiempos, siempre negra si hay tiempo 4)
        if (sub.pattern.startsWith("e2_")) {
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi < INTERVAL_META[pool[b]].semi) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[0], pool[pool.length - 1]];
          const s1 = INTERVAL_META[k1].semi;
          const s2 = Math.min(span, Math.max(s1 + 1, INTERVAL_META[k2].semi));
          let tonic, v1, v2;
          if (sub.direction === "up") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - s2));
            v1 = tonic + s1;
            v2 = tonic + s2;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + s2), highMidi);
            v1 = tonic - s1;
            v2 = tonic - s2;
          }
          if (sub.pattern === "e2_4b_mix") {
            events = buildRhythmEvents("ee_q_ee_q", [tonic, v1, v2, v2, v1, tonic]);
            slots = [tonic, v2, v1, tonic];
          } else {
            events = buildRhythmEvents("ee_ee_ee_q", [tonic, tonic, v1, v2, v2, v1, tonic]);
            slots = [tonic, v1, v2, tonic];
          }
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        } else {
          const key = pickWeightedSingingItem(pool, levelId, getIntervalFailWeight);
          const semi = INTERVAL_META[key].semi;
          let tonic, variant;
          if (sub.direction === "up") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - semi));
            variant = tonic + semi;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + semi), highMidi);
            variant = tonic - semi;
          }
          if (sub.pattern === "e1_ttvt") {
            events = buildRhythmEvents("ee_q_q_r", [tonic, tonic, variant, tonic]);
            slots = [tonic, variant, tonic, null];
          } else if (sub.pattern === "e1_4b_qeeq") {
            events = buildRhythmEvents("q_ee_ee_q", [tonic, variant, tonic, tonic, variant, tonic]);
            slots = [tonic, variant, tonic, tonic];
          } else {
            events = buildRhythmEvents("q_ee_q_r", [tonic, variant, tonic, variant]);
            slots = [tonic, variant, variant, null];
          }
          intervalKey = key;
          intervalDisplay = key;
        }
      } else if (sub.pattern.startsWith("v2_")) {
        // Nivel 3: 3 notas con 2 variantes distintas
        if (sub.pattern === "v2_asc_asc" || sub.pattern === "v2_desc_desc") {
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi < INTERVAL_META[pool[b]].semi) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[0], pool[pool.length - 1]];
          const s1 = INTERVAL_META[k1].semi;
          const s2 = Math.min(span, Math.max(s1 + 1, INTERVAL_META[k2].semi));
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_asc") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - s2));
            v1 = tonic + s1;
            v2 = tonic + s2;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + s2), highMidi);
            v1 = tonic - s1;
            v2 = tonic - s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        } else if (sub.pattern === "v2_asc_between" || sub.pattern === "v2_desc_between") {
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi > INTERVAL_META[pool[b]].semi) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[pool.length - 1], pool[0]];
          const s1 = Math.min(span, Math.max(2, INTERVAL_META[k1].semi));
          const s2 = Math.min(s1 - 1, INTERVAL_META[k2].semi);
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_between") {
            tonic = randInt(lowMidi, Math.max(lowMidi, highMidi - s1));
            v1 = tonic + s1;
            v2 = tonic + s2;
          } else {
            tonic = randInt(Math.min(highMidi, lowMidi + s1), highMidi);
            v1 = tonic - s1;
            v2 = tonic - s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        } else {
          // v2_asc_below (V2 < T < V1) o v2_desc_above (V1 < T < V2)
          const pairs = [];
          for (let a = 0; a < pool.length; a++) {
            for (let b = 0; b < pool.length; b++) {
              if (INTERVAL_META[pool[a]].semi + INTERVAL_META[pool[b]].semi <= span) {
                pairs.push([pool[a], pool[b]]);
              }
            }
          }
          const [k1, k2] = pairs.length
            ? pickWeightedSingingItem(pairs, levelId, ([a, b]) => (getIntervalFailWeight(a) + getIntervalFailWeight(b)) / 2)
            : [pool[0], pool[0]];
          let s1 = INTERVAL_META[k1].semi;
          let s2 = INTERVAL_META[k2].semi;
          if (s1 + s2 > span) {
            s1 = Math.max(1, Math.floor(span / 2));
            s2 = Math.max(1, span - s1);
          }
          let tonic, v1, v2;
          if (sub.pattern === "v2_asc_below") {
            tonic = randInt(lowMidi + s2, Math.max(lowMidi + s2, highMidi - s1));
            v1 = tonic + s1;
            v2 = tonic - s2;
          } else {
            tonic = randInt(lowMidi + s1, Math.max(lowMidi + s1, highMidi - s2));
            v1 = tonic - s1;
            v2 = tonic + s2;
          }
          slots = [tonic, v1, v2, null];
          intervalKey = k1;
          intervalDisplay = `${k1}·${k2}`;
        }
      } else {
        // Nivel 1 (2 notas) y Nivel 2 (3 notas con 1 variante)
        const key = pickWeightedSingingItem(pool, levelId, getIntervalFailWeight);
        const semi = INTERVAL_META[key].semi;
        let tonic, variant;
        if (sub.direction === "up") {
          const maxStart = Math.max(lowMidi, highMidi - semi);
          tonic = randInt(lowMidi, maxStart);
          variant = tonic + semi;
        } else {
          const minStart = Math.min(highMidi, lowMidi + semi);
          tonic = randInt(minStart, highMidi);
          variant = tonic - semi;
        }

        if (sub.pattern === "n2_adj") slots = [tonic, variant, null, null];
        else if (sub.pattern === "n2_gap") slots = [tonic, null, variant, null];
        else if (sub.pattern === "n3_ttv") slots = [tonic, tonic, variant, null];
        else if (sub.pattern === "n3_tvt") slots = [tonic, variant, tonic, null];
        else slots = [tonic, variant, variant, null]; // n3_tvv

        intervalKey = key;
        intervalDisplay = key;
      }

      if (!events) {
        events = slots.map((midi, beatIdx) => ({
          type: midi !== null ? "note" : "rest",
          startBeat: beatIdx,
          durBeats: 1,
          midi,
        }));
      }

      const sungNotes = [];
      events.forEach((ev) => {
        if (ev.type === "note" && ev.midi !== null) {
          sungNotes.push({
            idx: sungNotes.length,
            beatIdx: ev.startBeat,
            startBeat: ev.startBeat,
            durBeats: ev.durBeats,
            midi: ev.midi,
          });
        }
      });
      const notes = sungNotes.map((n) => n.midi);
      const sig = `${outerSub.code}|${sub.code}|${intervalDisplay}|${events
        .map((e) => (e.midi === null ? "_" : `${e.midi}@${e.startBeat}`))
        .join(",")}`;
      chosen = {
        levelId,
        subIdx: safeSubIdx,
        subCode: outerSub.code,
        isTwoBar,
        totalBeats,
        intervalKey,
        intervalDisplay,
        slots,
        events,
        sungNotes,
        notes,
        sig,
      };
      if (!(sig === prevSig1 && sig === prevSig2)) break;
    }

    prevSig2 = prevSig1;
    prevSig1 = chosen.sig;
    return chosen;
  }

  /* ==================== MOTOR DE AUDIO Y MICRÓFONO ==================== */
  let audioCtx = null;
  let activeAudioNodes = [];
  let micStream = null;
  let micSource = null;
  let micProcessor = null;
  let micZeroGain = null;

  let captureActive = false;
  let captureWindowStartCtx = 0;
  let captureWindowEndCtx = 0;
  let captureFirstBlockCtx = null;
  let captureChunks = [];
  let captureSampleRate = 44100;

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

  async function ensureMicrophoneReady() {
    const ctx = ensureAudioCtx();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (_) {}
    }
    if (micStream && micStream.active && micProcessor) return true;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      captureSampleRate = ctx.sampleRate;
      micSource = ctx.createMediaStreamSource(micStream);
      micZeroGain = null;
      micProcessor = await window.TrinoMicCapture.attach(ctx, micSource, {
        chunkSize: 2048,
        onChunk: (buf, sr, blockStartCtx, blockEndCtx) => {
          if (!captureActive || !audioCtx) return;
          const sampleSr = sr || audioCtx.sampleRate;
          captureSampleRate = sampleSr;
          const nowCtx = Number.isFinite(blockEndCtx) ? blockEndCtx : audioCtx.currentTime;
          const startCtx = Number.isFinite(blockStartCtx) ? blockStartCtx : nowCtx - buf.length / sampleSr;

          if (nowCtx >= captureWindowStartCtx && startCtx <= captureWindowEndCtx) {
            if (captureFirstBlockCtx === null) captureFirstBlockCtx = startCtx;
            captureChunks.push(new Float32Array(buf));
          }
        },
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  function releaseMicrophone() {
    captureActive = false;
    captureChunks = [];
    if (micProcessor) {
      try {
        micProcessor.disconnect();
      } catch (_) {}
      micProcessor = null;
    }
    if (micSource) {
      try {
        micSource.disconnect();
      } catch (_) {}
      micSource = null;
    }
    if (micZeroGain) {
      try {
        micZeroGain.disconnect();
      } catch (_) {}
      micZeroGain = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  function stopRecordingPlayback() {
    if (recPlayheadRaf) {
      cancelAnimationFrame(recPlayheadRaf);
      recPlayheadRaf = null;
    }
    if (recPlaybackSource) {
      try {
        recPlaybackSource.onended = null;
        recPlaybackSource.stop();
      } catch (_) {}
      recPlaybackSource = null;
    }
    if (dom && dom.playheadLine) {
      dom.playheadLine.hidden = true;
    }
    if (dom && dom.playRecBtn) {
      dom.playRecBtn.classList.remove("is-playing");
      dom.playRecBtn.setAttribute("aria-label", "Reproducir grabación");
    }
  }

  function clearLastRecording() {
    stopRecordingPlayback();
    lastRecPcm = null;
    if (dom && dom.playRecBtn) {
      dom.playRecBtn.hidden = true;
    }
  }

  function toggleRecordingPlayback() {
    if (recPlaybackSource) {
      stopRecordingPlayback();
      return;
    }
    if (!lastRecPcm || !lastRecPcm.length || isRunning || lastBar2Dur <= 0) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    stopAllAudio();

    let peak = 0;
    for (let i = 0; i < lastRecPcm.length; i++) {
      const a = Math.abs(lastRecPcm[i]);
      if (a > peak) peak = a;
    }
    const normGain = peak > 0.005 ? Math.min(4.0, 0.85 / peak) : 1.0;

    const buf = ctx.createBuffer(1, lastRecPcm.length, lastRecSampleRate || ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < lastRecPcm.length; i++) {
      ch[i] = Math.max(-1, Math.min(1, lastRecPcm[i] * normGain));
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gainNode = ctx.createGain();
    gainNode.gain.value = Math.max(0.25, (settings.noteVolume || 75) / 100);
    src.connect(gainNode);
    gainNode.connect(ctx.destination);
    recPlaybackSource = src;

    if (dom && dom.playRecBtn) {
      dom.playRecBtn.classList.add("is-playing");
      dom.playRecBtn.setAttribute("aria-label", "Detener grabación");
    }

    const playbackStartCtx = ctx.currentTime;
    const segDur = buf.duration;

    src.onended = () => {
      if (recPlaybackSource === src) {
        stopRecordingPlayback();
      }
    };
    src.start(0);

    if (dom && dom.playheadLine) {
      const startX = lastRecIsTwoBar ? BAR1_X0 + BAR_PAD_LEFT : BAR2_X0 + BAR_PAD_LEFT;
      dom.playheadLine.style.left = `${(startX / REF_W) * 100}%`;
      dom.playheadLine.hidden = false;
      const tickPlayhead = () => {
        if (recPlaybackSource !== src) return;
        const elapsed = Math.max(0, ctx.currentTime - playbackStartCtx);
        const tNorm = Math.min(1, elapsed / lastBar2Dur);
        let x;
        if (lastRecIsTwoBar) {
          const beatPos = tNorm * 8;
          x =
            beatPos < 4
              ? Math.max(BAR1_X0 + 1, Math.min(BAR_MID_X - 3, BAR1_X0 + BAR_PAD_LEFT + beatPos * BEAT_W))
              : Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 3, BAR2_X0 + BAR_PAD_LEFT + (beatPos - 4) * BEAT_W));
        } else {
          x = Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 3, BAR2_X0 + BAR_PAD_LEFT + tNorm * BAR_INNER_W));
        }
        dom.playheadLine.style.left = `${(x / REF_W) * 100}%`;
        if (elapsed < segDur && tNorm < 1) {
          recPlayheadRaf = requestAnimationFrame(tickPlayhead);
        } else {
          recPlayheadRaf = null;
        }
      };
      recPlayheadRaf = requestAnimationFrame(tickPlayhead);
    }
  }

  function stopAllAudio() {
    stopRecordingPlayback();
    if (introStartTimer) {
      window.clearTimeout(introStartTimer);
      introStartTimer = null;
    }
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    if (finishTimer) {
      window.clearTimeout(finishTimer);
      finishTimer = null;
    }
    captureActive = false;
    isRunning = false;
    isPreviewing = false;
    activeSlot = null;
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.remove("is-recording");
    }
    if (dom && dom.listenBtn) {
      dom.listenBtn.textContent = "Escuchar";
      dom.listenBtn.disabled = false;
    }
    if (dom && dom.mainBtn) dom.mainBtn.disabled = false;
    if (dom && dom.repeatBtn) dom.repeatBtn.disabled = false;
    for (const node of activeAudioNodes) {
      try {
        if (node.stop) node.stop();
      } catch (_) {}
      try {
        if (node.disconnect) node.disconnect();
      } catch (_) {}
    }
    activeAudioNodes = [];
  }

  // Clic de metrónomo: 75 ms, 1250 Hz → 750 Hz
  function scheduleMetronomeClick(ctx, startTime) {
    const vol = (settings.clickVolume / 100) * 0.45;
    if (vol <= 0.001) return;
    const dur = 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1250, startTime);
    osc.frequency.exponentialRampToValueAtTime(750, startTime + dur);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.01);
    activeAudioNodes.push(osc, gain);
  }

  function scheduleNoteTone(ctx, midi, startTime, durationSec) {
    const freq = midiToFreq(midi);
    const vol = Math.max(0.05, settings.noteVolume / 100) * 0.4;
    const timbre = settings.timbre;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.connect(ctx.destination);
    activeAudioNodes.push(masterGain);

    const stopAt = startTime + durationSec;

    if (timbre === "electric") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(4200, freq * 7), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.2), stopAt);
      filter.connect(masterGain);

      [
        ["sine", 1, 0.75],
        ["triangle", 2, 0.28],
        ["sine", 3, 0.1],
      ].forEach(([type, mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol, startTime + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.5), Math.max(startTime + 0.025, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "organ") {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5000, freq * 8), startTime);
      filter.connect(masterGain);
      [
        [1, 0.55],
        [2, 0.3],
        [3, 0.16],
        [4, 0.1],
      ].forEach(([mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.85, Math.max(startTime + 0.03, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    } else if (timbre === "pure") {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, startTime);
      o.connect(masterGain);
      masterGain.gain.linearRampToValueAtTime(vol * 0.9, startTime + 0.015);
      masterGain.gain.setValueAtTime(vol * 0.9, Math.max(startTime + 0.03, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
      o.start(startTime);
      o.stop(stopAt + 0.02);
      activeAudioNodes.push(o);
    } else {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(5800, freq * 9), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 2.5), stopAt);
      filter.connect(masterGain);
      [
        ["triangle", 1, 0.76],
        ["sine", 2, 0.22],
        ["sine", 3, 0.08],
      ].forEach(([type, mult, amp]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(freq * mult, startTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, startTime);
        o.connect(g).connect(filter);
        o.start(startTime);
        o.stop(stopAt + 0.02);
        activeAudioNodes.push(o);
      });
      masterGain.gain.linearRampToValueAtTime(vol * 1.1, startTime + 0.008);
      masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.6), Math.max(startTime + 0.05, stopAt - 0.05));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, stopAt);
    }
  }

  function playPreviewNote(midi) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    scheduleNoteTone(ctx, midi, ctx.currentTime + 0.01, 0.65);
  }

  /* ==================== PENTAGRAMA EN CANVAS (440 × 235) ==================== */
  function deviationToColor(absSemi) {
    if (absSemi <= 0.4) return "#10b981";
    if (absSemi <= 0.8) return "#f59e0b";
    return "#ef4444";
  }

  function drawQuarterRest(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#111827";
    ctx.fillStyle = "#111827";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Trazo superior
    ctx.beginPath();
    ctx.lineWidth = 1.6;
    ctx.moveTo(-2.2, -11.5);
    ctx.lineTo(3.2, -4.5);
    ctx.stroke();

    // Diagonal central gruesa
    ctx.beginPath();
    ctx.lineWidth = 2.8;
    ctx.moveTo(3.0, -4.5);
    ctx.lineTo(-2.6, 1.5);
    ctx.stroke();

    // Diagonal inferior
    ctx.beginPath();
    ctx.lineWidth = 1.8;
    ctx.moveTo(-2.4, 1.5);
    ctx.lineTo(3.2, 7.2);
    ctx.stroke();

    // Gancho inferior en C
    ctx.beginPath();
    ctx.lineWidth = 1.8;
    ctx.moveTo(3.0, 7.0);
    ctx.bezierCurveTo(-2.6, 5.2, -3.4, 10.6, 0.8, 12.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawHalfRest(ctx, cx, restY) {
    ctx.save();
    ctx.fillStyle = "#111827";
    ctx.fillRect(cx - 5.5, restY - 4, 11, 4.2);
    ctx.restore();
  }

  function resolveMeasureAccidental(accState, midi) {
    const semi = ((midi % 12) + 12) % 12;
    const oct = Math.floor(midi / 12) - 1;
    const diatonicAbs = oct * 7 + NOTE_LETTER_IDX[semi];
    const desired = IS_SHARP_SEMI.has(semi) ? 1 : 0;
    const current = accState.has(diatonicAbs) ? accState.get(diatonicAbs) : 0;
    if (desired === current) return "";
    accState.set(diatonicAbs, desired);
    return desired === 1 ? "♯" : "♮";
  }

  function drawNoteHeadAndLedger(ctx, cx, midi, accidentalSymbol, opts = {}) {
    const { degree, y } = midiToStaffPos(midi);
    const hollow = Boolean(opts.hollow);
    const dotted = Boolean(opts.dotted);

    // Líneas adicionales: Do4 (grado 0) y notas fuera de ambos pentagramas
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.1;
    if (degree === 0) {
      ctx.beginPath();
      ctx.moveTo(cx - 8.5, Y_C4);
      ctx.lineTo(cx + 8.5, Y_C4);
      ctx.stroke();
    } else if (degree >= 12) {
      for (let d = 12; d <= degree; d += 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - 8.5, ly);
        ctx.lineTo(cx + 8.5, ly);
        ctx.stroke();
      }
    } else if (degree <= -12) {
      for (let d = -12; d >= degree; d -= 2) {
        const ly = Y_C4 - d * STEP_PX;
        ctx.beginPath();
        ctx.moveTo(cx - 8.5, ly);
        ctx.lineTo(cx + 8.5, ly);
        ctx.stroke();
      }
    }

    // Alteración a la izquierda solo si corresponde en el compás (♯ o ♮)
    if (accidentalSymbol) {
      ctx.save();
      ctx.fillStyle = "#111827";
      ctx.font = '700 12px "Times New Roman", Georgia, serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(accidentalSymbol, cx - 6.5, y + 0.5);
      ctx.restore();
    }

    // Cabeza inclinada (rellena para negra/corchea, hueca para blanca)
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate((-20 * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.2, 3.9, 0, 0, Math.PI * 2);
    if (hollow) {
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111827";
      ctx.fill();
    }
    ctx.restore();

    // Puntillo a la derecha (ligeramente elevado si cae sobre línea)
    if (dotted) {
      const dotY = Math.abs(degree) % 2 === 0 ? y - 2.6 : y;
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(cx + 8.2, dotY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    return y;
  }

  function drawQuarterNote(ctx, cx, midi, accidentalSymbol, opts = {}) {
    const y = drawNoteHeadAndLedger(ctx, cx, midi, accidentalSymbol, opts);
    // Plica hacia arriba si midi >= 60 (Do4 o más aguda), hacia abajo si más grave
    const stemUp = midi >= 60;
    const stemX = stemUp ? cx + 4.6 : cx - 4.6;
    const stemY2 = stemUp ? y - 27 : y + 27;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(stemX, y);
    ctx.lineTo(stemX, stemY2);
    ctx.stroke();
  }

  function drawSingleEighthNote(ctx, cx, midi, accidentalSymbol) {
    const y = drawNoteHeadAndLedger(ctx, cx, midi, accidentalSymbol);
    const stemUp = midi >= 60;
    const stemX = stemUp ? cx + 4.6 : cx - 4.6;
    const stemY2 = stemUp ? y - 27 : y + 27;
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(stemX, y);
    ctx.lineTo(stemX, stemY2);
    ctx.stroke();

    // Corchete simple
    ctx.beginPath();
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    if (stemUp) {
      ctx.moveTo(stemX, stemY2);
      ctx.quadraticCurveTo(stemX + 8.5, stemY2 + 4.5, stemX + 5.2, stemY2 + 13.5);
    } else {
      ctx.moveTo(stemX, stemY2);
      ctx.quadraticCurveTo(stemX + 8.5, stemY2 - 4.5, stemX + 5.2, stemY2 - 13.5);
    }
    ctx.stroke();
  }

  function drawBeamedEighthPair(ctx, cx1, midi1, acc1, cx2, midi2, acc2) {
    const y1 = drawNoteHeadAndLedger(ctx, cx1, midi1, acc1);
    const y2 = drawNoteHeadAndLedger(ctx, cx2, midi2, acc2);

    const stemUp = (midi1 + midi2) / 2 >= 60;
    const stemX1 = stemUp ? cx1 + 4.6 : cx1 - 4.6;
    const stemX2 = stemUp ? cx2 + 4.6 : cx2 - 4.6;

    const idealLen = 26;
    let tip1 = stemUp ? y1 - idealLen : y1 + idealLen;
    let tip2 = stemUp ? y2 - idealLen : y2 + idealLen;

    const maxSlope = 10;
    if (Math.abs(tip2 - tip1) > maxSlope) {
      if (stemUp) {
        if (tip1 < tip2) tip2 = tip1 + maxSlope;
        else tip1 = tip2 + maxSlope;
      } else {
        if (tip1 > tip2) tip2 = tip1 - maxSlope;
        else tip1 = tip2 - maxSlope;
      }
    }

    // Garantizar que ninguna plica quede demasiado corta tras ajustar pendiente
    if (stemUp) {
      const minY1 = y1 - 21;
      const minY2 = y2 - 21;
      if (tip1 > minY1 || tip2 > minY2) {
        const shift = Math.max(tip1 - minY1, tip2 - minY2);
        tip1 -= shift;
        tip2 -= shift;
      }
    } else {
      const maxY1 = y1 + 21;
      const maxY2 = y2 + 21;
      if (tip1 < maxY1 || tip2 < maxY2) {
        const shift = Math.max(maxY1 - tip1, maxY2 - tip2);
        tip1 += shift;
        tip2 += shift;
      }
    }

    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(stemX1, y1);
    ctx.lineTo(stemX1, tip1);
    ctx.moveTo(stemX2, y2);
    ctx.lineTo(stemX2, tip2);
    ctx.stroke();

    const beamThick = 4.2;
    const dyBeam = stemUp ? beamThick : -beamThick;
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.moveTo(stemX1 - 0.6, tip1);
    ctx.lineTo(stemX2 + 0.6, tip2);
    ctx.lineTo(stemX2 + 0.6, tip2 + dyBeam);
    ctx.lineTo(stemX1 - 0.6, tip1 + dyBeam);
    ctx.closePath();
    ctx.fill();
  }

  function drawTicksBadge(ctx, cx, cy, r, bgColor, viewW, polylines, strokeColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const targetW = r * (viewW >= 22 ? 1.62 : viewW >= 18 ? 1.48 : 1.18);
    const scale = targetW / viewW;
    const ox = cx - (viewW * scale) / 2;
    const oy = cy - (12 * scale) / 2;

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(1.35, Math.min(2.1, r * (viewW >= 22 ? 0.175 : 0.2)));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const pts of polylines) {
      ctx.beginPath();
      ctx.moveTo(ox + pts[0][0] * scale, oy + pts[0][1] * scale);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(ox + pts[i][0] * scale, oy + pts[i][1] * scale);
      }
      ctx.stroke();
    }
  }

  function drawEvaluationIcon(ctx, cx, cy, r, grade) {
    const g = grade === "regular" ? "casi" : grade === "fallido" ? "malo" : grade;
    ctx.save();

    if (g === "admirable") {
      // 3 ticks canónicos de GRADE_STYLE (#9ef58e)
      drawTicksBadge(
        ctx,
        cx,
        cy,
        r,
        "#9ef58e",
        22,
        [
          [
            [1.5, 6.5],
            [4.8, 10],
            [11, 2.5],
          ],
          [
            [5.8, 6.5],
            [9.1, 10],
            [15.3, 2.5],
          ],
          [
            [10.1, 6.5],
            [13.4, 10],
            [19.6, 2.5],
          ],
        ],
        "#000000"
      );
    } else if (g === "bueno") {
      // 2 ticks canónicos de GRADE_STYLE (#56db6c)
      drawTicksBadge(
        ctx,
        cx,
        cy,
        r,
        "#56db6c",
        18,
        [
          [
            [1.5, 6.5],
            [5, 10],
            [11.2, 2.5],
          ],
          [
            [6.2, 6.5],
            [9.7, 10],
            [15.9, 2.5],
          ],
        ],
        "#000000"
      );
    } else if (g === "aceptable") {
      // 1 tick canónico de GRADE_STYLE (#38b856)
      drawTicksBadge(
        ctx,
        cx,
        cy,
        r,
        "#38b856",
        14,
        [
          [
            [2, 6.5],
            [5.5, 10],
            [12, 2.5],
          ],
        ],
        "#000000"
      );
    } else if (g === "casi") {
      // #d97706 con onda doble
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(1.5, r * 0.18);
      ctx.lineCap = "round";
      const hw = r * 0.46;
      const amp = r * 0.16;
      [-r * 0.2, r * 0.2].forEach((dy) => {
        ctx.beginPath();
        ctx.moveTo(cx - hw, cy + dy);
        ctx.bezierCurveTo(
          cx - hw * 0.45,
          cy + dy - amp * 2,
          cx + hw * 0.45,
          cy + dy + amp * 2,
          cx + hw,
          cy + dy
        );
        ctx.stroke();
      });
    } else {
      // #dc2626 con cruz blanca
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(1.8, r * 0.22);
      ctx.lineCap = "round";
      const d = r * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx - d, cy - d);
      ctx.lineTo(cx + d, cy + d);
      ctx.moveTo(cx + d, cy - d);
      ctx.lineTo(cx - d, cy + d);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawVoiceCurve(ctx, result, totalRecDur, exercise) {
    if (!result || !result.frames || !result.frames.length || !exercise || totalRecDur <= 0) return;

    const isTwoBar = Boolean(exercise.isTwoBar);
    const totalBeats = exercise.totalBeats || (isTwoBar ? 8 : 4);
    const beatDur = totalRecDur / totalBeats;
    const shiftSec = result.shiftSec || 0;
    const runs = [];
    let currentRun = null;
    let prevBarIdx = null;

    for (const fr of result.frames) {
      if (fr.midi === null) {
        if (currentRun) {
          runs.push(currentRun);
          currentRun = null;
          prevBarIdx = null;
        }
        continue;
      }

      const relT = fr.tRel - shiftSec;
      const tNorm = relT / totalRecDur;
      if (tNorm < 0 || tNorm > 1) {
        if (currentRun) {
          runs.push(currentRun);
          currentRun = null;
          prevBarIdx = null;
        }
        continue;
      }

      const beatPos = relT / beatDur;
      const curBarIdx = isTwoBar ? (beatPos < 4 ? 0 : 1) : 1;
      if (prevBarIdx !== null && curBarIdx !== prevBarIdx && currentRun) {
        runs.push(currentRun);
        currentRun = null;
      }
      prevBarIdx = curBarIdx;

      const x = isTwoBar
        ? beatPos < 4
          ? Math.max(BAR1_X0 + 1, Math.min(BAR_MID_X - 4, BAR1_X0 + BAR_PAD_LEFT + beatPos * BEAT_W))
          : Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 5, BAR2_X0 + BAR_PAD_LEFT + (beatPos - 4) * BEAT_W))
        : Math.max(BAR2_X0 + 1, Math.min(BAR2_X1 - 5, BAR2_X0 + BAR_PAD_LEFT + tNorm * BAR_INNER_W));
      let targetMidi = null;
      if (exercise.sungNotes && exercise.sungNotes.length) {
        for (const sn of exercise.sungNotes) {
          const sStart = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
          const sDur = typeof sn.durBeats === "number" ? sn.durBeats : 1;
          if (beatPos >= sStart && beatPos < sStart + sDur) {
            targetMidi = sn.midi;
            break;
          }
        }
        if (targetMidi === null) {
          // Si cantó sobre un silencio, usar la nota cantada más cercana (preferentemente la anterior)
          let best = exercise.sungNotes[0];
          let bestDist = Infinity;
          for (const sn of exercise.sungNotes) {
            const sStart = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
            const sDur = typeof sn.durBeats === "number" ? sn.durBeats : 1;
            const center = sStart + sDur * 0.5;
            const dist = Math.abs(center - beatPos);
            if (dist < bestDist || (dist === bestDist && sStart <= beatPos)) {
              bestDist = dist;
              best = sn;
            }
          }
          targetMidi = best.midi;
        }
      }
      if (targetMidi === null) targetMidi = exercise.notes[0];
      const targetY = midiToStaffPos(targetMidi).y;
      const diffSemi = fr.midi - targetMidi;
      const clampedDiff = Math.max(-4, Math.min(4, diffSemi));
      const y = targetY - clampedDiff * STEP_PX;
      const color = deviationToColor(Math.abs(diffSemi));

      if (!currentRun) {
        currentRun = [];
      }
      currentRun.push({ x, y, color });
    }
    if (currentRun) runs.push(currentRun);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const run of runs) {
      if (run.length === 1) {
        const pt = run[0];
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineWidth = 2.5;
        for (let i = 1; i < run.length; i++) {
          const a = run[i - 1];
          const b = run[i];
          ctx.strokeStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function drawStaffCanvas() {
    if (!dom || !dom.staffCanvas) return;
    const canvas = dom.staffCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || REF_W;
    const targetPxW = Math.max(REF_W, Math.round(cssW * dpr));
    const targetPxH = Math.round((targetPxW * REF_H) / REF_W);
    if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
      canvas.width = targetPxW;
      canvas.height = targetPxH;
    }

    const scale = targetPxW / REF_W;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    // Fondo blanco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, REF_W, REF_H);

    // 1) Bloque de color de la figura activa (azul en escucha, ámbar en canto)
    if (activeSlot !== null) {
      const isBar1 = activeSlot.bar === 0;
      const isListen = typeof activeSlot.isListen === "boolean" ? activeSlot.isListen : isBar1;
      const cx = getNoteX(isBar1 ? BAR1_X0 : BAR2_X0, activeSlot.startBeat);
      const blockW = activeSlot.durBeats < 1 ? 14 : 22;
      const bx = cx - blockW / 2;
      const yTop = TREBLE_TOP - 6;
      const yBot = BASS_BOT + 6;

      ctx.fillStyle = isListen ? "rgba(2, 132, 199, 0.16)" : "rgba(245, 158, 11, 0.20)";
      ctx.fillRect(bx, yTop, blockW, yBot - yTop);

      ctx.fillStyle = isListen ? "#0284c7" : "#d97706";
      ctx.fillRect(bx, yTop, blockW, 4);
      ctx.fillRect(bx, yBot - 4, blockW, 4);
    }

    // 2) Gran pentagrama: líneas horizontales (#111827, 10 px entre líneas)
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const yt = TREBLE_TOP + i * 10;
      ctx.beginPath();
      ctx.moveTo(1, yt);
      ctx.lineTo(REF_W, yt);
      ctx.stroke();

      const yb = BASS_TOP + i * 10;
      ctx.beginPath();
      ctx.moveTo(1, yb);
      ctx.lineTo(REF_W, yb);
      ctx.stroke();
    }

    // Barra vertical inicial uniendo ambos pentagramas
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1, TREBLE_TOP);
    ctx.lineTo(1, BASS_BOT);
    ctx.stroke();

    // Barra de compás divisoria (mitad exacta entre 34 y 440)
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(BAR_MID_X, TREBLE_TOP);
    ctx.lineTo(BAR_MID_X, BASS_BOT);
    ctx.stroke();

    // Doble barra final: línea fina a 4 px del borde y línea gruesa en el borde
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(REF_W - 4, TREBLE_TOP);
    ctx.lineTo(REF_W - 4, BASS_BOT);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(REF_W - 1.5, TREBLE_TOP);
    ctx.lineTo(REF_W - 1.5, BASS_BOT);
    ctx.stroke();

    // 3) Clave de Sol (arriba) y Clave de Fa (abajo) dentro de x = 0..34
    ctx.fillStyle = "#111827";
    if (trebleClefPath) {
      ctx.save();
      // En el trazado original Sol4 estaba en y=78 y x=11.8..39.7; escalamos a 0.92 y centramos Sol4 en y=92
      ctx.translate(5 - 11.8 * 0.92, (Y_C4 - 4 * STEP_PX) - 78 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(trebleClefPath);
      ctx.restore();
    }
    if (bassClefPath) {
      ctx.save();
      // En el trazado original Fa3 estaba en y=138 y x=11.6..39.4; escalamos a 0.92 y centramos Fa3 en y=132
      ctx.translate(5 - 11.6 * 0.92, (Y_C4 + 4 * STEP_PX) - 138 * 0.92);
      ctx.scale(0.92, 0.92);
      ctx.fill(bassClefPath);
      ctx.restore();
    }

    // 4) Rótulos superiores centrados sobre cada compás
    const isTwoBar = Boolean(currentExercise && currentExercise.isTwoBar);
    ctx.fillStyle = "#334155";
    ctx.font = '600 10px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    if (isTwoBar) {
      const phaseTag =
        activeSlot !== null
          ? activeSlot.isListen
            ? " (Escucha)"
            : " (Canta)"
          : lastResult
            ? " (Grabado)"
            : "";
      ctx.fillText(`Compás 1${phaseTag}`, BAR1_X0 + BAR_WIDTH / 2, 10);
      ctx.fillText(`Compás 2${phaseTag}`, BAR2_X0 + BAR_WIDTH / 2, 10);
    } else {
      ctx.fillText("Compás 1 (Escucha)", BAR1_X0 + BAR_WIDTH / 2, 10);
      ctx.fillText("Compás 2 (Canta)", BAR2_X0 + BAR_WIDTH / 2, 10);
    }

    // 5) Notas y silencios (1 compás repetido en ambos, o melodía continua de 2 compases)
    if (currentExercise && currentExercise.events && currentExercise.events.length) {
      const evs = currentExercise.events;
      const firstNoteMidi = currentExercise.notes && currentExercise.notes.length ? currentExercise.notes[0] : 60;
      const firstIsTreble = firstNoteMidi >= 60;
      const restY = firstIsTreble ? Y_C4 - 6 * STEP_PX : Y_C4 + 6 * STEP_PX;

      const drawBarEvents = (barEvents, barX0, beatOffset) => {
        const accState = new Map();
        for (let i = 0; i < barEvents.length; i++) {
          const ev = barEvents[i];
          const nextEv = barEvents[i + 1];
          const localStart = ev.startBeat - beatOffset;
          const nextLocalStart = nextEv ? nextEv.startBeat - beatOffset : -1;
          if (
            ev.type === "note" &&
            ev.durBeats === 0.5 &&
            nextEv &&
            nextEv.type === "note" &&
            nextEv.durBeats === 0.5 &&
            Math.floor(localStart) === Math.floor(nextLocalStart)
          ) {
            const cx1 = getNoteX(barX0, localStart);
            const cx2 = getNoteX(barX0, nextLocalStart);
            const acc1 = resolveMeasureAccidental(accState, ev.midi);
            const acc2 = resolveMeasureAccidental(accState, nextEv.midi);
            drawBeamedEighthPair(ctx, cx1, ev.midi, acc1, cx2, nextEv.midi, acc2);
            i += 1;
          } else if (ev.type === "note" && ev.midi !== null) {
            const cx = getNoteX(barX0, localStart);
            const acc = resolveMeasureAccidental(accState, ev.midi);
            if (ev.durBeats === 0.5) {
              drawSingleEighthNote(ctx, cx, ev.midi, acc);
            } else {
              drawQuarterNote(ctx, cx, ev.midi, acc, {
                hollow: ev.durBeats >= 2,
                dotted: ev.durBeats === 1.5 || ev.durBeats === 3,
              });
            }
          } else {
            const cx = getNoteX(barX0, localStart);
            if (ev.durBeats >= 2) drawHalfRest(ctx, cx, restY);
            else drawQuarterRest(ctx, cx, restY);
          }
        }
      };

      if (isTwoBar) {
        drawBarEvents(evs.filter((e) => e.startBeat < 4), BAR1_X0, 0);
        drawBarEvents(evs.filter((e) => e.startBeat >= 4), BAR2_X0, 4);
      } else {
        drawBarEvents(evs, BAR1_X0, 0);
        drawBarEvents(evs, BAR2_X0, 0);
      }
    }

    // 6) Curva de voz e iconos de evaluación después de cantar
    if (lastResult && currentExercise) {
      drawVoiceCurve(ctx, lastResult, lastBar2Dur, currentExercise);

      // Icono por nota (radio 9 px para negras/blancas, 7.5 px para corcheas)
      lastResult.noteResults.forEach((nr) => {
        const startB = typeof nr.startBeat === "number" ? nr.startBeat : typeof nr.beatIdx === "number" ? nr.beatIdx : nr.idx;
        const durB = typeof nr.durBeats === "number" ? nr.durBeats : 1;
        const cx = getEventX(startB, isTwoBar, BAR2_X0);
        const iconR = durB < 1 ? 7.5 : 9;
        drawEvaluationIcon(ctx, cx, NOTE_ICON_Y, iconR, nr.grade);
      });

      // Icono del ejercicio (radio 11 px, centrado entre ambos compases y pegado al borde inferior del pentagrama)
      drawEvaluationIcon(ctx, BAR_MID_X, REF_H - 16, 11, lastResult.overallGrade);
    }

    // 7) BPM en esquina inferior izquierda, 4 px sobre el borde inferior
    const bpmY = REF_H - 4;
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = '400 18px Georgia, "Times New Roman", serif';
    const noteSymbol = "♩";
    ctx.fillText(noteSymbol, 6, bpmY);
    const symW = ctx.measureText(noteSymbol).width;

    ctx.font = '600 10px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(`= ${settings.bpm} BPM`, 6 + symW + 3, bpmY - 2);
  }

  function handleCanvasClick(e) {
    if (!dom || !dom.staffCanvas || isRunning || isPreviewing) return;
    const rect = dom.staffCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * REF_W;
    const y = ((e.clientY - rect.top) / rect.height) * REF_H;

    // Clic en la zona de BPM (esquina inferior izquierda) abre ventana rápida de BPM
    if (x <= 120 && y >= REF_H - 28) {
      stopRecordingPlayback();
      if (window.TrinoBpmModal) {
        window.TrinoBpmModal.open({
          title: "Cantar Notas",
          value: settings.bpm,
          min: 40,
          max: 140,
          step: 2,
          onChange: (val) => {
            settings.bpm = val;
            if (dom.setBpm) dom.setBpm.value = String(val);
            if (dom.setBpmVal) dom.setBpmVal.textContent = `${val} BPM`;
            saveSettings();
            updateModuleLauncherSummary();
            if (activeScreen === "play") {
              if (!isRunning && !lastResult) {
                dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
              }
              drawStaffCanvas();
            }
          },
        });
      }
      return;
    }

    if (!currentExercise) return;

    let bestMidi = null;
    let bestDistSq = Infinity;
    const isTwoBar = Boolean(currentExercise.isTwoBar);
    const barOffsets = isTwoBar ? [null] : [BAR1_X0, BAR2_X0];
    for (const barX0 of barOffsets) {
      for (const sn of currentExercise.sungNotes || []) {
        const startB = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
        const durB = typeof sn.durBeats === "number" ? sn.durBeats : 1;
        const cx = getEventX(startB, isTwoBar, barX0);
        const cy = midiToStaffPos(sn.midi).y;
        const dx = x - cx;
        const dy = y - cy;
        const distSq = dx * dx + dy * dy;
        const maxR = durB < 1 ? 16 : 18;
        if (distSq <= maxR * maxR && distSq < bestDistSq) {
          bestDistSq = distSq;
          bestMidi = sn.midi;
        }
      }
    }
    if (bestMidi !== null) {
      stopRecordingPlayback();
      playPreviewNote(bestMidi);
    }
  }

  /* ==================== ANÁLISIS DE AUDIO (FRAMES DE 20 MS + SEGMENTACIÓN) ==================== */
  function analyzeRecordedSinging(pcm, sampleRate, firstBlockOffsetSec, beatDur, exercise) {
    const engine = window.TrinoPitchEngine;
    if (!engine) return null;

    const frameStep = Math.max(1, Math.round(sampleRate * 0.02)); // 20 ms
    const winSize = 2048;
    const rawMidis = [];
    const tRels = [];

    for (let pos = 0; pos + winSize <= pcm.length; pos += frameStep) {
      const slice = pcm.subarray(pos, pos + winSize);
      const freq = engine.detectPitchYIN(slice, sampleRate);
      rawMidis.push(freq ? 69 + 12 * Math.log2(freq / 440) : null);
      tRels.push(firstBlockOffsetSec + (pos + winSize * 0.5) / sampleRate);
    }

    const cleanedMidis = engine.despikeMidiFrames ? engine.despikeMidiFrames(rawMidis) : rawMidis;
    const voicedFramesCount = cleanedMidis.filter((m) => m !== null).length;
    if (voicedFramesCount > 0 && window.TrinoUsage && window.TrinoUsage.recordSingingSeconds) {
      window.TrinoUsage.recordSingingSeconds(voicedFramesCount * 0.02);
    }
    const frames = cleanedMidis.map((midi, idx) => ({ tRel: tRels[idx], midi }));

    // 1) Detectar tramos con voz y partirlos ante cambio sostenido >= 150 cents respecto a los 3 frames previos
    const PITCH_BREAK_FRAMES = 3;
    const rawSegments = [];
    let curSeg = null;
    for (let i = 0; i < frames.length; i++) {
      const m = frames[i].midi;
      if (m === null) {
        if (curSeg) {
          rawSegments.push(curSeg);
          curSeg = null;
        }
        continue;
      }
      if (!curSeg) {
        curSeg = { startIdx: i, endIdx: i, midis: [m] };
      } else {
        const recent = curSeg.midis.slice(-PITCH_BREAK_FRAMES);
        if (recent.length >= 2) {
          const recentMean = recent.reduce((acc, v) => acc + v, 0) / recent.length;
          if (Math.abs(m - recentMean) >= 1.5) {
            rawSegments.push(curSeg);
            curSeg = { startIdx: i, endIdx: i, midis: [m] };
            continue;
          }
        }
        curSeg.endIdx = i;
        curSeg.midis.push(m);
      }
    }
    if (curSeg) rawSegments.push(curSeg);

    // 2) Unir tramos separados por silencio corto (<= 5 frames) cuando afinación es parecida (< 120 cents)
    const mergedSegments = [];
    for (const seg of rawSegments) {
      const prev = mergedSegments[mergedSegments.length - 1];
      if (prev) {
        const gapFrames = seg.startIdx - prev.endIdx - 1;
        const medA = calcMedian(prev.midis);
        const medB = calcMedian(seg.midis);
        if (gapFrames <= 5 && Math.abs(medA - medB) < 1.2) {
          prev.endIdx = seg.endIdx;
          prev.midis = prev.midis.concat(seg.midis);
          continue;
        }
      }
      mergedSegments.push({ ...seg, midis: seg.midis.slice() });
    }

    // 3) Alinear globalmente la grabación con el contorno esperado (absorbe latencia de mic/ataque en 1 o 2 compases)
    const totalBeats = exercise.totalBeats || (exercise.isTwoBar ? 8 : 4);
    const sungList =
      exercise.sungNotes || exercise.notes.map((midi, idx) => ({ idx, beatIdx: idx, startBeat: idx, durBeats: 1, midi }));
    const hasEndBeatNote = sungList.some((sn) => (sn.startBeat || 0) + (sn.durBeats || 1) > totalBeats - 0.99);
    const minShift = hasEndBeatNote ? -0.06 : -0.18;
    const maxShift = 0.55;
    const solidSegs = mergedSegments.filter((s) => s.midis.length >= 3 && frames[s.startIdx].tRel >= minShift);
    let shiftSec = 0;
    if (solidSegs.length > 0) {
      const firstOnset = frames[solidSegs[0].startIdx].tRel;
      const anchor = Math.max(minShift, Math.min(maxShift, firstOnset));
      const voicedFrames = frames.filter((fr) => fr.midi !== null);

      let bestShift = anchor;
      let bestScore = -Infinity;
      const stepSec = 0.01;
      for (let cand = minShift; cand <= maxShift + 0.0001; cand += stepSec) {
        let score = -2.0 * Math.abs(cand - anchor);
        for (const fr of voicedFrames) {
          const beatPos = (fr.tRel - cand) / beatDur;
          if (beatPos < -0.05 || beatPos > totalBeats + 0.05) continue;
          let matched = null;
          for (const sn of sungList) {
            const sStart = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
            const sDur = typeof sn.durBeats === "number" ? sn.durBeats : 1;
            if (beatPos >= sStart && beatPos < sStart + sDur) {
              matched = sn;
              break;
            }
          }
          if (matched) {
            const err = Math.abs(fr.midi - matched.midi);
            if (err <= 0.45) score += 2.2;
            else if (err <= 0.85) score += 1.0;
            else score += 0.2;
          } else {
            score -= 0.4;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestShift = cand;
        }
      }
      shiftSec = Math.round(bestShift * 1000) / 1000;
    }

    // 4) Evaluar cada nota en su tiempo y duración real (negras y corcheas) sin contaminar bordes en cambios de altura
    const noteResults = sungList.map((sn) => {
      const startB = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
      const durB = typeof sn.durBeats === "number" ? sn.durBeats : 1;
      const noteDurSec = durB * beatDur;
      const prevSn = sn.idx > 0 ? sungList[sn.idx - 1] : null;
      const nextSn = sn.idx < sungList.length - 1 ? sungList[sn.idx + 1] : null;
      const pitchChangedBefore =
        prevSn && prevSn.midi !== sn.midi && Math.abs((prevSn.startBeat + prevSn.durBeats) - startB) < 0.01;
      const pitchChangedAfter =
        nextSn && nextSn.midi !== sn.midi && Math.abs((startB + durB) - nextSn.startBeat) < 0.01;
      const maxTrimPerSide = Math.max(0, (noteDurSec - 0.18) / 2);
      const startOffset =
        sn.idx === 0 ? -0.06 : pitchChangedBefore ? Math.min(0.03, noteDurSec * 0.08, maxTrimPerSide) : 0;
      const endTrim = pitchChangedAfter
        ? Math.min(0.03, noteDurSec * 0.08, maxTrimPerSide)
        : Math.min(0.02, noteDurSec * 0.05, maxTrimPerSide);
      const winStart = shiftSec + startB * beatDur + startOffset;
      const winEnd = shiftSec + (startB + durB) * beatDur - endTrim;
      const noteFramesMidi = [];
      for (const fr of frames) {
        if (fr.tRel >= winStart && fr.tRel <= winEnd) {
          noteFramesMidi.push(fr.midi);
        }
      }
      const analysis = engine.analyzeNotePitch(noteFramesMidi, sn.midi);
      return {
        idx: sn.idx,
        beatIdx: startB,
        startBeat: startB,
        durBeats: durB,
        targetMidi: sn.midi,
        analysis,
        grade: analysis.grade,
      };
    });

    // 5) El ejercicio entero toma el peor grado entre sus notas
    let worstIdx = 0;
    noteResults.forEach((nr) => {
      const gi = GRADE_ORDER.indexOf(nr.grade);
      if (gi > worstIdx) worstIdx = gi;
    });
    const overallGrade = GRADE_ORDER[worstIdx] || "malo";

    return {
      frames,
      shiftSec,
      noteResults,
      overallGrade,
    };
  }

  function previewFullMelody() {
    if (!dom || !currentExercise) return;
    if (isPreviewing) {
      stopAllAudio();
      dom.phaseLabel.textContent = lastResult ? "" : `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
      drawStaffCanvas();
      return;
    }
    if (isRunning) return;

    stopAllAudio();
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const isTwoBar = Boolean(currentExercise.isTwoBar);
    const totalBeats = currentExercise.totalBeats || (isTwoBar ? 8 : 4);
    const beatDur = 60 / settings.bpm;
    const tStart = ctx.currentTime + 0.05;
    const tEnd = tStart + totalBeats * beatDur;

    (currentExercise.sungNotes || []).forEach((sn) => {
      const startB = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
      const durB = typeof sn.durBeats === "number" ? sn.durBeats : 1;
      scheduleNoteTone(ctx, sn.midi, tStart + startB * beatDur, durB * beatDur * 0.9);
    });

    isPreviewing = true;
    dom.mainBtn.disabled = true;
    dom.repeatBtn.disabled = true;
    if (dom.listenBtn) {
      dom.listenBtn.textContent = "Detener";
      dom.listenBtn.disabled = false;
    }

    function findEv(localBeat) {
      const evs = currentExercise && currentExercise.events;
      if (evs && evs.length) {
        for (const ev of evs) {
          if (localBeat >= ev.startBeat && localBeat < ev.startBeat + ev.durBeats) {
            return { startBeat: ev.startBeat, durBeats: ev.durBeats };
          }
        }
      }
      const b = Math.max(0, Math.min(totalBeats - 1, Math.floor(localBeat)));
      return { startBeat: b, durBeats: 1 };
    }

    let lastPhaseText = "";
    function tickPreview() {
      if (!isPreviewing || !audioCtx) return;
      const now = audioCtx.currentTime;
      if (now >= tEnd) {
        stopAllAudio();
        dom.phaseLabel.textContent = lastResult ? "" : `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
        drawStaffCanvas();
        return;
      }
      const localBeat = Math.max(0, Math.min(totalBeats - 0.001, (now - tStart) / beatDur));
      const evSlot = findEv(localBeat);
      const barIdx = isTwoBar ? (evSlot.startBeat >= 4 ? 1 : 0) : 0;
      const beatInBar = Math.min(3, Math.floor(localBeat % 4));
      const nextPhaseText = isTwoBar
        ? `Escucha previa · Compás ${barIdx + 1}/2 (pulso ${beatInBar + 1}/4)`
        : `Escucha previa · pulso ${beatInBar + 1}/4`;
      const nextSlot = {
        key: `P:${barIdx}:${evSlot.startBeat}:${evSlot.durBeats}`,
        bar: barIdx,
        startBeat: barIdx === 1 ? evSlot.startBeat - 4 : evSlot.startBeat,
        durBeats: evSlot.durBeats,
        isListen: true,
      };
      if (nextPhaseText !== lastPhaseText) {
        lastPhaseText = nextPhaseText;
        dom.phaseLabel.textContent = nextPhaseText;
      }
      if (!activeSlot || activeSlot.key !== nextSlot.key) {
        activeSlot = nextSlot;
        drawStaffCanvas();
      }
      animRafId = requestAnimationFrame(tickPreview);
    }
    animRafId = requestAnimationFrame(tickPreview);

    const endDelayMs = Math.max(50, Math.round((tEnd - ctx.currentTime + 0.06) * 1000));
    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      if (!isPreviewing) return;
      stopAllAudio();
      dom.phaseLabel.textContent = lastResult ? "" : `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
      drawStaffCanvas();
    }, endDelayMs);
  }

  /* ==================== EJECUCIÓN DEL EJERCICIO ==================== */
  async function startSingingExercise(useExisting = false) {
    stopAllAudio();
    if (!dom) return;

    const micOk = await ensureMicrophoneReady();
    if (!micOk) {
      dom.phaseLabel.textContent = "Permite el acceso al micrófono para cantar.";
      return;
    }

    if (!useExisting || !currentExercise) {
      currentExercise = generateExercise(activeLevelId, activeSubIdx);
    }

    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeSlot = null;
    drawStaffCanvas();
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }
    dom.detailLine.textContent = "";

    const ctx = ensureAudioCtx();
    const isTwoBar = Boolean(currentExercise.isTwoBar);
    const totalBeats = currentExercise.totalBeats || (isTwoBar ? 8 : 4);
    const beatDur = 60 / settings.bpm;
    const tPrep0 = ctx.currentTime + 0.05; // Pulso -2
    const tPrep1 = tPrep0 + beatDur;       // Pulso -1
    const tBar1 = tPrep0 + 2 * beatDur;    // Inicio Escucha
    const tBar2 = tBar1 + totalBeats * beatDur; // Inicio Canto / Grabación
    const tEnd = tBar2 + totalBeats * beatDur;  // Fin

    // Preparación: 2 clics agudos
    scheduleMetronomeClick(ctx, tPrep0);
    scheduleMetronomeClick(ctx, tPrep1);

    // Fase Escucha: notas en su tiempo y duración exacta (90% de la figura) — si onlyFirstNote, solo la primera nota
    (currentExercise.sungNotes || []).forEach((sn) => {
      if (settings.onlyFirstNote && sn.idx > 0) return;
      const startB = typeof sn.startBeat === "number" ? sn.startBeat : sn.beatIdx;
      const durB = typeof sn.durBeats === "number" ? sn.durBeats : 1;
      scheduleNoteTone(ctx, sn.midi, tBar1 + startB * beatDur, durB * beatDur * 0.9);
    });

    // Ventana de grabación: margen previo y posterior suficiente (ampliado si el último tiempo lleva nota)
    const hasEndBeatNote = (currentExercise.sungNotes || []).some(
      (sn) => (sn.startBeat || 0) + (sn.durBeats || 1) > totalBeats - 0.99
    );
    captureChunks = [];
    captureFirstBlockCtx = null;
    captureWindowStartCtx = tBar2 - 0.25;
    captureWindowEndCtx = tEnd + (hasEndBeatNote ? 0.5 : 0.35);
    captureActive = true;
    isRunning = true;
    if (dom.staffCanvas) {
      dom.staffCanvas.classList.add("is-recording");
    }

    dom.mainBtn.disabled = true;
    dom.repeatBtn.disabled = true;
    if (dom.listenBtn) dom.listenBtn.disabled = true;

    function findActiveEventForBeat(localBeat) {
      const evs = currentExercise && currentExercise.events;
      if (evs && evs.length) {
        for (const ev of evs) {
          if (localBeat >= ev.startBeat && localBeat < ev.startBeat + ev.durBeats) {
            return { startBeat: ev.startBeat, durBeats: ev.durBeats };
          }
        }
      }
      const b = Math.max(0, Math.min(totalBeats - 1, Math.floor(localBeat)));
      return { startBeat: b, durBeats: 1 };
    }

    let lastPhaseText = "";
    function tick() {
      if (!isRunning || !audioCtx) return;
      const now = audioCtx.currentTime;
      let nextSlot = null;
      let nextPhaseText = "";
      if (now < tBar1) {
        const prepBeat = now < tPrep1 ? 1 : 2;
        nextPhaseText = `Preparación · ${prepBeat} / 2`;
        nextSlot = null;
      } else if (now < tBar2) {
        const localBeat = Math.max(0, Math.min(totalBeats - 0.001, (now - tBar1) / beatDur));
        const evSlot = findActiveEventForBeat(localBeat);
        if (isTwoBar) {
          const barIdx = evSlot.startBeat >= 4 ? 1 : 0;
          const beatInBar = Math.min(3, Math.floor(localBeat % 4));
          nextPhaseText = `Escucha · Compás ${barIdx + 1}/2 (pulso ${beatInBar + 1}/4)`;
          nextSlot = {
            key: `L:${barIdx}:${evSlot.startBeat}:${evSlot.durBeats}`,
            bar: barIdx,
            startBeat: barIdx === 1 ? evSlot.startBeat - 4 : evSlot.startBeat,
            durBeats: evSlot.durBeats,
            isListen: true,
          };
        } else {
          const beatIdx = Math.min(3, Math.floor(localBeat));
          nextPhaseText = `Escucha · Compás 1 (pulso ${beatIdx + 1}/4)`;
          nextSlot = {
            key: `L:0:${evSlot.startBeat}:${evSlot.durBeats}`,
            bar: 0,
            startBeat: evSlot.startBeat,
            durBeats: evSlot.durBeats,
            isListen: true,
          };
        }
      } else if (now < tEnd) {
        const localBeat = Math.max(0, Math.min(totalBeats - 0.001, (now - tBar2) / beatDur));
        const evSlot = findActiveEventForBeat(localBeat);
        if (isTwoBar) {
          const barIdx = evSlot.startBeat >= 4 ? 1 : 0;
          const beatInBar = Math.min(3, Math.floor(localBeat % 4));
          nextPhaseText = `Canta · Compás ${barIdx + 1}/2 (pulso ${beatInBar + 1}/4)`;
          nextSlot = {
            key: `S:${barIdx}:${evSlot.startBeat}:${evSlot.durBeats}`,
            bar: barIdx,
            startBeat: barIdx === 1 ? evSlot.startBeat - 4 : evSlot.startBeat,
            durBeats: evSlot.durBeats,
            isListen: false,
          };
        } else {
          const beatIdx = Math.min(3, Math.floor(localBeat));
          nextPhaseText = `Canta · Compás 2 (pulso ${beatIdx + 1}/4)`;
          nextSlot = {
            key: `S:1:${evSlot.startBeat}:${evSlot.durBeats}`,
            bar: 1,
            startBeat: evSlot.startBeat,
            durBeats: evSlot.durBeats,
            isListen: false,
          };
        }
      } else {
        if (activeSlot !== null) {
          activeSlot = null;
          drawStaffCanvas();
        }
        return;
      }
      if (nextPhaseText !== lastPhaseText) {
        lastPhaseText = nextPhaseText;
        dom.phaseLabel.textContent = nextPhaseText;
      }
      const prevKey = activeSlot ? activeSlot.key : null;
      const nextKey = nextSlot ? nextSlot.key : null;
      if (nextKey !== prevKey) {
        activeSlot = nextSlot;
        drawStaffCanvas();
      }
      animRafId = requestAnimationFrame(tick);
    }
    animRafId = requestAnimationFrame(tick);

    const finishDelayMs = Math.max(50, Math.round((tEnd - ctx.currentTime + (hasEndBeatNote ? 0.42 : 0.3)) * 1000));
    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      finishAndEvaluate(tBar2, beatDur);
    }, finishDelayMs);
  }

  function closeNextLevelPrompt() {
    if (!nextLevelBackdrop) return;
    nextLevelBackdrop.classList.remove("is-open");
    nextLevelBackdrop.setAttribute("aria-hidden", "true");
  }

  function openNextLevelPrompt(nextLevelId) {
    const nextLvl = LEVELS[nextLevelId];
    if (!nextLvl || typeof document === "undefined") return;
    if (!nextLevelBackdrop) {
      nextLevelBackdrop = document.createElement("div");
      nextLevelBackdrop.id = "sg-next-level-modal";
      nextLevelBackdrop.className = "piano-modal-backdrop";
      nextLevelBackdrop.setAttribute("aria-hidden", "true");
      nextLevelBox = document.createElement("div");
      nextLevelBox.className = "piano-modal challenge-modal";
      nextLevelBox.setAttribute("role", "dialog");
      nextLevelBox.setAttribute("aria-modal", "true");
      nextLevelBackdrop.appendChild(nextLevelBox);
      nextLevelBackdrop.addEventListener("click", (e) => {
        if (e.target === nextLevelBackdrop) closeNextLevelPrompt();
      });
      document.body.appendChild(nextLevelBackdrop);
    }

    nextLevelBox.innerHTML = `
      <div class="piano-modal-head">
        <h2 class="piano-modal-title">Nivel ${activeLevelId} dominado</h2>
        <button type="button" class="piano-modal-close" data-sg-stay aria-label="Cerrar">×</button>
      </div>
      <div class="challenge-modal-body">
        <p class="challenge-modal-copy">Parece que ya dominas este nivel. ¿Quieres pasar al siguiente?</p>
        <div class="challenge-modal-sub">Nivel ${nextLvl.id} · ${nextLvl.title}</div>
        <div class="challenge-modal-actions">
          <button type="button" class="challenge-btn" data-sg-stay>Quedarme</button>
          <button type="button" class="challenge-btn challenge-btn--primary" data-sg-go-next>Pasar al siguiente</button>
        </div>
      </div>
    `;

    nextLevelBox.querySelectorAll("[data-sg-stay]").forEach((btn) => {
      btn.addEventListener("click", closeNextLevelPrompt);
    });
    const goBtn = nextLevelBox.querySelector("[data-sg-go-next]");
    if (goBtn) {
      goBtn.addEventListener("click", () => {
        closeNextLevelPrompt();
        openPlayScreen(nextLevelId);
      });
    }

    nextLevelBackdrop.classList.add("is-open");
    nextLevelBackdrop.setAttribute("aria-hidden", "false");
  }

  function resetSubCounters() {
    subStreak = 0;
    subGoodOrRegCount = 0;
    subAttempts = 0;
  }

  function finishAndEvaluate(tBar2, beatDur) {
    captureActive = false;
    isRunning = false;
    isPreviewing = false;
    activeSlot = null;
    if (dom && dom.staffCanvas) {
      dom.staffCanvas.classList.remove("is-recording");
    }
    if (dom && dom.listenBtn) {
      dom.listenBtn.textContent = "Escuchar";
      dom.listenBtn.disabled = false;
    }
    if (dom && dom.mainBtn) dom.mainBtn.disabled = false;
    if (dom && dom.repeatBtn) dom.repeatBtn.disabled = false;
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }

    if (!dom || !currentExercise) return;
    dom.mainBtn.disabled = false;
    dom.repeatBtn.disabled = false;
    if (dom.listenBtn) dom.listenBtn.disabled = false;
    dom.mainBtn.textContent = "Siguiente";

    // Combinar chunks PCM y liberar inmediatamente el arreglo temporal de captura
    const totalLen = captureChunks.reduce((acc, c) => acc + c.length, 0);
    const pcm = new Float32Array(totalLen);
    let offset = 0;
    for (const c of captureChunks) {
      pcm.set(c, offset);
      offset += c.length;
    }
    captureChunks = [];

    const firstOffsetSec = captureFirstBlockCtx !== null ? captureFirstBlockCtx - tBar2 : -0.2;
    const result = analyzeRecordedSinging(pcm, captureSampleRate, firstOffsetSec, beatDur, currentExercise);
    if (!result) {
      drawStaffCanvas();
      return;
    }

    lastResult = result;
    const totalBeats = currentExercise.totalBeats || (currentExercise.isTwoBar ? 8 : 4);
    lastBar2Dur = totalBeats * beatDur;
    lastRecIsTwoBar = Boolean(currentExercise.isTwoBar);
    const shiftSec = result.shiftSec || 0;
    const segStartSample = Math.max(0, Math.round((shiftSec - firstOffsetSec) * captureSampleRate));
    const segEndSample = Math.min(pcm.length, Math.round((shiftSec + lastBar2Dur - firstOffsetSec) * captureSampleRate));
    if (segEndSample - segStartSample >= 1024) {
      lastRecPcm = pcm.slice(segStartSample, segEndSample);
      lastRecSampleRate = captureSampleRate;
      if (dom && dom.playRecBtn) dom.playRecBtn.hidden = false;
    } else {
      clearLastRecording();
    }
    drawStaffCanvas();
    renderEvaluationSummary(result);

    // Guardar en registro diario y progresión de subniveles
    const isPass = GRADE_ORDER.indexOf(result.overallGrade) <= 2; // admirable, bueno, aceptable
    const isRegular = result.overallGrade === "casi";
    const today = getBusinessDayKey();
    const newEntry = {
      dayKey: today,
      levelId: activeLevelId,
      subCode: currentExercise.subCode || "S1",
      notes: currentExercise.notes.map(midiToSolfeoWithOct).join("→"),
      intervalKey: currentExercise.intervalKey,
      bpm: settings.bpm,
      grade: result.overallGrade,
      correct: isPass,
    };
    if (currentExercise.intervalDisplay && currentExercise.intervalDisplay !== currentExercise.intervalKey) {
      newEntry.intervalDisplay = currentExercise.intervalDisplay;
    }
    dayLogs.push(newEntry);

    subAttempts += 1;
    if (isPass) {
      subStreak += 1;
      subGoodOrRegCount += 1;
    } else {
      subStreak = 0;
      if (isRegular) subGoodOrRegCount += 1;
    }

    const { lvl } = getActiveSublevel(activeLevelId, activeSubIdx);
    const isLastSub = activeSubIdx >= lvl.sublevels.length - 1;

    if (!isLastSub) {
      if (subStreak >= 2 || subGoodOrRegCount >= 4 || subAttempts >= 10) {
        resetSubCounters();
        activeSubIdx += 1;
        progress.subIdx[activeLevelId] = activeSubIdx;
        syncSublevelSelectorUI();
        if (dom.phaseLabel) {
          const nextSub = lvl.sublevels[activeSubIdx];
          dom.phaseLabel.textContent = `¡Avanzas a ${nextSub.code}!`;
        }
      }
    } else if (activeLevelId < MAX_LEVEL && subStreak >= 10) {
      subStreak = 0;
      openNextLevelPrompt(activeLevelId + 1);
    }

    saveProgress();
    saveLogs();
    updateStarsForLevel(activeLevelId);
    renderLogsTable();
  }

  function renderEvaluationSummary(result) {
    if (!dom) return;
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }

    dom.phaseLabel.textContent = "";

    const notesRes = result.noteResults || [];
    if (notesRes.length >= 6) {
      let okCount = 0;
      let pctSum = 0;
      const weakParts = [];
      for (const nr of notesRes) {
        const a = nr.analysis;
        const isPassNote = GRADE_ORDER.indexOf(nr.grade) <= 2;
        if (isPassNote) okCount += 1;
        if (a.insufficientData || a.totalVoiced < 6) {
          weakParts.push(`N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): poca info`);
        } else {
          const pctOk =
            typeof a.zonePcts.ok === "number"
              ? a.zonePcts.ok
              : (a.zonePcts.admirable || 0) + (a.zonePcts.bueno || 0) + (a.zonePcts.aceptable || 0);
          pctSum += pctOk;
          if (!isPassNote) {
            weakParts.push(`N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): ${pctOk}%`);
          }
        }
      }
      const avgPct = notesRes.length ? Math.round(pctSum / notesRes.length) : 0;
      const head = `Aprobadas: ${okCount}/${notesRes.length} · Promedio: ${avgPct}%`;
      if (weakParts.length > 0) {
        const shown = weakParts.slice(0, 4).join(" · ");
        const more = weakParts.length > 4 ? ` (+${weakParts.length - 4})` : "";
        dom.detailLine.textContent = `${head} · Revisar: ${shown}${more}`;
      } else {
        dom.detailLine.textContent = head;
      }
      return;
    }

    const summaryParts = notesRes.map((nr) => {
      const a = nr.analysis;
      if (a.insufficientData || a.totalVoiced < 6) {
        return `N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): silencio / poca info`;
      }
      const pctOk =
        typeof a.zonePcts.ok === "number"
          ? a.zonePcts.ok
          : (a.zonePcts.admirable || 0) + (a.zonePcts.bueno || 0) + (a.zonePcts.aceptable || 0);
      const extras = [];
      if (a.voiceType === "vibrato" && a.vibratoHz) extras.push(`vib ${a.vibratoHz}Hz`);
      if (a.glissando) extras.push("gliss");
      return `N${nr.idx + 1} (${midiToSolfeoNoOct(nr.targetMidi)}): ${pctOk}%${extras.length ? ` (${extras.join(", ")})` : ""}`;
    });
    dom.detailLine.textContent = summaryParts.join(" · ");
  }

  function updateStarsForLevel(levelId) {
    const recs = dayLogs.filter((r) => r.levelId === levelId);
    if (recs.length < 10) return;
    const recent = recs.slice(-20);
    const acc = recent.filter((r) => r.correct).length / recent.length;
    let stars = 0;
    if (acc >= 0.9) stars = 3;
    else if (acc >= 0.8) stars = 2;
    else if (acc >= 0.7) stars = 1;
    progress.stars[levelId] = Math.max(progress.stars[levelId] || 0, stars);
    saveProgress();
    updateModuleLauncherSummary();
  }

  /* ==================== UI DE PANTALLAS Y CONFIGURACIÓN ==================== */
  let dom = null;

  function updateModuleLauncherSummary() {
    const el = document.getElementById("mod-singing-summary");
    if (!el) return;
    el.textContent = `Entonación de secuencias al pulso (${MAX_LEVEL} niveles)`;
  }

  function renderLevelsList() {
    if (!dom) return;
    dom.levelsList.innerHTML = "";

    const sep = document.createElement("hr");
    sep.className = "iv-levels-sep";
    dom.levelsList.appendChild(sep);

    const heading = document.createElement("h3");
    heading.className = "iv-levels-section-title";
    heading.textContent = "Niveles";
    dom.levelsList.appendChild(heading);

    for (let id = 1; id <= MAX_LEVEL; id++) {
      const lvl = LEVELS[id];
      const savedSub = Math.max(0, Math.min(lvl.sublevels.length - 1, Number(progress.subIdx[id]) || 0));
      const curSub = lvl.sublevels[savedSub];
      const row = document.createElement("div");
      row.className = `iv-level-card-row iv-block-${lvl.block}`;
      row.innerHTML = `
        <button type="button" class="iv-level-card-main" data-sg-open-level="${id}">
          <span class="iv-level-card-kicker">Nivel ${id} · ${lvl.sublevels.length} subniveles (${curSub.code})</span>
          <strong>${lvl.title}</strong>
          <span class="iv-level-card-sub">${lvl.description}</span>
        </button>
        <button type="button" class="iv-level-card-info" data-sg-info-level="${id}" aria-label="Información Nivel ${id}">i</button>
      `;
      dom.levelsList.appendChild(row);
    }

    dom.levelsList.querySelectorAll("[data-sg-open-level]").forEach((btn) => {
      btn.addEventListener("click", () => openPlayScreen(Number(btn.dataset.sgOpenLevel)));
    });
    dom.levelsList.querySelectorAll("[data-sg-info-level]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLevelInfoModal(Number(btn.dataset.sgInfoLevel));
      });
    });
  }

  function syncSublevelSelectorUI() {
    if (!dom) return;
    const { lvl, sub, subIdx } = getActiveSublevel(activeLevelId, activeSubIdx);
    activeSubIdx = subIdx;
    if (dom.sublevelSelect) {
      dom.sublevelSelect.innerHTML = lvl.sublevels
        .map((s, idx) => `<option value="${idx}">${s.code} · ${s.title}</option>`)
        .join("");
      dom.sublevelSelect.value = String(subIdx);
    }
    if (activeScreen === "play" && dom.headerTitle) {
      dom.headerTitle.textContent = `Cantar N${activeLevelId} · ${sub.code}`;
    }
  }

  function selectSublevel(newIdx) {
    const { lvl } = getActiveSublevel(activeLevelId, newIdx);
    activeSubIdx = Math.max(0, Math.min(lvl.sublevels.length - 1, Number(newIdx) || 0));
    progress.subIdx[activeLevelId] = activeSubIdx;
    resetSubCounters();
    saveProgress();
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(activeLevelId, activeSubIdx);
    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeSlot = null;
    syncSublevelSelectorUI();
    if (dom) {
      dom.mainBtn.disabled = false;
      dom.mainBtn.textContent = "Iniciar";
      dom.repeatBtn.disabled = false;
      dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
      dom.detailLine.textContent = "";
      drawStaffCanvas();
    }
  }

  function showLevelsScreen() {
    closeNextLevelPrompt();
    activeScreen = "levels";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode(null);
    stopAllAudio();
    clearLastRecording();
    currentExercise = null;
    if (!dom) return;
    dom.levelsScreen.classList.add("is-active");
    dom.playScreen.classList.remove("is-active");
    dom.infoBtn.style.display = "flex";
    dom.headerTitle.textContent = "Cantar Notas";
    const introEl = dom.levelsScreen.querySelector(".iv-module-intro");
    if (introEl) introEl.hidden = !settings.showInstructions;
    dom.root.scrollTop = 0;
    renderLevelsList();
    updateModuleLauncherSummary();
  }

  function getLevelIntroText(levelId) {
    const { lvl, sub } = getActiveSublevel(levelId, activeSubIdx);
    if (lvl.isTwoBar) {
      return `Nivel ${lvl.id} · ${lvl.title} (${sub.code}: ${sub.title}). ${lvl.description} Tras 2 clics de preparación, primero sonarán los 2 compases completos y luego volverá a pasar por ambos compases para grabar tu voz.`;
    }
    return `Nivel ${lvl.id} · ${lvl.title} (${sub.code}: ${sub.title}). ${lvl.description} Escucha los 2 clics de preparación, oye las notas en el Compás 1 y cántalas siguiendo el pulso en el Compás 2.`;
  }

  function setIntroGateVisible(visible) {
    if (!dom || !dom.introGate || !dom.exerciseStage) return;
    dom.introGate.hidden = !visible;
    dom.exerciseStage.hidden = visible;
    if (visible && dom.introHide) dom.introHide.checked = false;
  }

  function openPlayScreen(levelId) {
    activeScreen = "play";
    if (window.TrinoNav) window.TrinoNav.setModulePlayMode("singing");
    activeLevelId = LEVELS[levelId] ? levelId : 1;
    const savedSub = Number(progress.subIdx[activeLevelId]) || 0;
    activeSubIdx = Math.max(0, Math.min(LEVELS[activeLevelId].sublevels.length - 1, savedSub));
    resetSubCounters();
    stopAllAudio();
    prevSig1 = null;
    prevSig2 = null;
    currentExercise = generateExercise(activeLevelId, activeSubIdx);
    lastResult = null;
    clearLastRecording();
    lastBar2Dur = 0;
    activeSlot = null;

    if (!dom) return;
    const lvl = LEVELS[activeLevelId];
    dom.levelsScreen.classList.remove("is-active");
    dom.playScreen.className = `iv-screen is-active iv-theme-${lvl.block}`;
    dom.infoBtn.style.display = "flex";
    syncSublevelSelectorUI();
    dom.root.scrollTop = 0;

    dom.mainBtn.disabled = false;
    dom.mainBtn.textContent = "Iniciar";
    dom.repeatBtn.disabled = false;
    if (dom.listenBtn) {
      const showListen = Boolean(lvl.isTwoBar);
      dom.listenBtn.hidden = !showListen;
      dom.listenBtn.disabled = false;
      dom.listenBtn.textContent = "Escuchar";
      if (dom.actionsRow) dom.actionsRow.classList.toggle("is-three-cols", showListen);
    }
    dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
    if (dom.gradesBar) {
      dom.gradesBar.innerHTML = "";
      dom.gradesBar.style.display = "none";
    }
    dom.detailLine.textContent = "";
    if (settings.showInstructions) {
      if (dom.introText) dom.introText.textContent = getLevelIntroText(activeLevelId);
      setIntroGateVisible(true);
    } else {
      setIntroGateVisible(false);
      drawStaffCanvas();
      requestAnimationFrame(drawStaffCanvas);
    }
    renderLogsTable();
  }

  function openModuleInfoModal() {
    if (!dom || !dom.infoModal) return;
    dom.infoTitle.textContent = "Cantar Notas";
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Entonación guiada en pentagrama</h3>
        <p>Escucha las notas de referencia en el Compás 1 (tras 2 clics de preparación) y cántalas siguiendo el pulso en el Compás 2 con lectura en tiempo real de tu afinación.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango vocal y niveles</p>
        <p>Todas las melodías se generan dentro de tu rango vocal configurado, progresando desde notas individuales hasta saltos e intervalos amplios.</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Configuración</p>
        <p>Ajusta el tempo (BPM), el timbre y el volumen de la referencia desde el engranaje superior.</p>
      </div>
    `;
    dom.infoModal.className = "piano-modal-backdrop is-open iv-theme-2";
  }

  function openLevelInfoModal(levelId) {
    if (!dom) return;
    const lvl = LEVELS[levelId] || LEVELS[1];
    const vr = getVocalRange();
    const subList = lvl.sublevels
      .map((s) => `<li><strong>${s.code}:</strong> ${s.title}</li>`)
      .join("");
    dom.infoTitle.textContent = `Nivel ${lvl.id}`;
    dom.infoBody.innerHTML = `
      <div class="iv-info-block">
        <h3>Nivel ${lvl.id} · ${lvl.title}</h3>
        <p>${lvl.description}</p>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Subniveles (${lvl.sublevels.length})</p>
        <ul class="iv-info-list">${subList}</ul>
      </div>
      <div class="iv-info-block">
        <p class="iv-info-sub">Rango vocal configurado</p>
        <p>${midiToSolfeoWithOct(vr.lowMidi)} a ${midiToSolfeoWithOct(vr.highMidi)} (editable en Configuración general).</p>
      </div>
    `;
    dom.infoModal.className = `piano-modal-backdrop is-open iv-theme-${lvl.block}`;
  }

  function syncSettingsControls() {
    if (!dom) return;
    dom.setBpm.value = String(settings.bpm);
    dom.setBpmVal.textContent = `${settings.bpm} BPM`;
    dom.setOnlyFirst.checked = settings.onlyFirstNote;
    dom.setTimbre.value = settings.timbre;
    dom.setNoteVol.value = String(settings.noteVolume);
    dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
    dom.setClickVol.value = String(settings.clickVolume);
    dom.setClickVolVal.textContent = `${settings.clickVolume}%`;
    if (dom.setShowInstructions) {
      dom.setShowInstructions.checked = Boolean(settings.showInstructions);
    }
  }

  function renderGradeIconHTML(grade) {
    const g = grade === "regular" ? "casi" : grade === "fallido" ? "malo" : grade;
    const styleMap = window.TrinoPitchEngine ? window.TrinoPitchEngine.GRADE_STYLE : null;
    const st = styleMap && styleMap[g] ? styleMap[g] : { svg: "✕", color: "#dc2626" };
    const label = GRADE_LABEL[g] || g || "";
    return `<span class="log-grade-icon" style="color:${st.color};" title="${label}" aria-label="${label}">${st.svg}</span>`;
  }

  function parseSolfeoToken(token) {
    const m = /^([A-Za-z#♯]+)(-?\d+)$/.exec(String(token || "").trim());
    if (!m) return null;
    const rawName = m[1].replace("♯", "#");
    const semi = SOLFEO.indexOf(rawName);
    const oct = Number(m[2]);
    if (semi < 0 || !Number.isFinite(oct)) return null;
    return { name: rawName, oct, midi: (oct + 1) * 12 + semi };
  }

  function formatCompactNotesDisplay(notesStr) {
    if (typeof notesStr !== "string" || !notesStr.trim()) return "";
    const parts = notesStr
      .split("→")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return notesStr;

    const parsed = parts.map(parseSolfeoToken);
    if (parsed.some((p) => !p)) return notesStr;

    if (parsed.length >= 6) {
      let minP = parsed[0];
      let maxP = parsed[0];
      for (const p of parsed) {
        if (p.midi < minP.midi) minP = p;
        if (p.midi > maxP.midi) maxP = p;
      }
      const rangeTxt =
        minP.midi === maxP.midi
          ? `${minP.name}${minP.oct}`
          : `${minP.name}${minP.oct} a ${maxP.name}${maxP.oct}`;
      return `${rangeTxt} (${parsed.length} n.)`;
    }

    let lastOct = null;
    return parsed
      .map((p) => {
        const showOct = lastOct === null || p.oct !== lastOct;
        lastOct = p.oct;
        return showOct ? `${p.name}${p.oct}` : p.name;
      })
      .join(" ");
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
        const resCls = r.correct ? "iv-log-ok" : "iv-log-bad";
        const resIcon = renderGradeIconHTML(r.grade);
        const lvlCode = r.subCode ? `N${r.levelId}-${r.subCode}` : `N${r.levelId}`;
        const intTxt = r.intervalDisplay || r.intervalKey;
        const compactNotes = formatCompactNotesDisplay(r.notes);
        return `<tr>
          <td>${idx}</td>
          <td>${lvlCode}</td>
          <td title="${r.notes}">${compactNotes}</td>
          <td>${intTxt}</td>
          <td>${r.bpm}</td>
          <td class="${resCls}">${resIcon}</td>
        </tr>`;
      },
    });
  }

  function init() {
    const root = document.getElementById("singing-module-root");
    if (!root) return;

    dom = {
      root,
      headerTitle: document.getElementById("sg-header-title"),
      levelsScreen: document.getElementById("sg-levels-screen"),
      levelsList: document.getElementById("sg-levels-list"),
      playScreen: document.getElementById("sg-play-screen"),
      introGate: document.getElementById("sg-intro-gate"),
      introText: document.getElementById("sg-intro-text"),
      introHide: document.getElementById("sg-intro-hide"),
      introStart: document.getElementById("sg-intro-start"),
      exerciseStage: document.getElementById("sg-exercise-stage"),
      sublevelSelect: document.getElementById("sg-sublevel-select"),
      phaseLabel: document.getElementById("sg-phase-label"),
      staffCanvas: document.getElementById("sg-staff-canvas"),
      playRecBtn: document.getElementById("sg-play-rec-btn"),
      playheadLine: document.getElementById("sg-playhead-line"),
      gradesBar: document.getElementById("sg-grades-bar"),
      detailLine: document.getElementById("sg-detail-line"),
      actionsRow: document.getElementById("sg-actions-row"),
      mainBtn: document.getElementById("sg-main-btn"),
      listenBtn: document.getElementById("sg-listen-btn"),
      repeatBtn: document.getElementById("sg-repeat-btn"),
      infoBtn: document.getElementById("sg-info-btn"),
      infoModal: document.getElementById("sg-info-modal"),
      infoTitle: document.getElementById("sg-info-title"),
      infoBody: document.getElementById("sg-info-body"),
      infoClose: document.getElementById("sg-info-close"),
      settingsBtn: document.getElementById("sg-settings-btn"),
      settingsModal: document.getElementById("sg-settings-modal"),
      settingsClose: document.getElementById("sg-settings-close"),
      settingsDone: document.getElementById("sg-settings-done"),
      inlineLogsCount: document.getElementById("sg-inline-logs-count"),
      inlineLogsBody: document.getElementById("sg-inline-logs-body"),
      setBpm: document.getElementById("sg-set-bpm"),
      setBpmVal: document.getElementById("sg-set-bpm-val"),
      setOnlyFirst: document.getElementById("sg-set-only-first"),
      setTimbre: document.getElementById("sg-set-timbre"),
      setNoteVol: document.getElementById("sg-set-note-vol"),
      setNoteVolVal: document.getElementById("sg-set-note-vol-val"),
      setClickVol: document.getElementById("sg-set-click-vol"),
      setClickVolVal: document.getElementById("sg-set-click-vol-val"),
      setShowInstructions: document.getElementById("sg-set-show-instructions"),
    };

    if (dom.introStart) {
      dom.introStart.addEventListener("click", () => {
        if (dom.introHide && dom.introHide.checked) {
          settings.showInstructions = false;
          saveSettings();
          if (dom.setShowInstructions) dom.setShowInstructions.checked = false;
        }
        setIntroGateVisible(false);
        ensureAudioCtx();
        drawStaffCanvas();
        requestAnimationFrame(drawStaffCanvas);
        stopAllAudio();
        introStartTimer = window.setTimeout(() => {
          introStartTimer = null;
          if (activeScreen === "play") startSingingExercise(true);
        }, 2000);
      });
    }

    if (dom.sublevelSelect) {
      dom.sublevelSelect.addEventListener("change", () => {
        selectSublevel(Number(dom.sublevelSelect.value));
      });
    }

    dom.mainBtn.addEventListener("click", () => {
      const isFresh = dom.mainBtn.textContent === "Siguiente";
      startSingingExercise(!isFresh);
    });
    if (dom.listenBtn) {
      dom.listenBtn.addEventListener("click", () => previewFullMelody());
    }
    dom.repeatBtn.addEventListener("click", () => startSingingExercise(true));
    if (dom.playRecBtn) {
      dom.playRecBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleRecordingPlayback();
      });
    }

    dom.infoBtn.addEventListener("click", () => {
      if (activeScreen === "levels") openModuleInfoModal();
      else openLevelInfoModal(activeLevelId);
    });
    dom.infoClose.addEventListener("click", () => dom.infoModal.classList.remove("is-open"));
    dom.infoModal.addEventListener("click", (e) => {
      if (e.target === dom.infoModal) dom.infoModal.classList.remove("is-open");
    });

    dom.settingsBtn.addEventListener("click", () => {
      syncSettingsControls();
      dom.settingsModal.classList.add("is-open");
    });
    const closeSettings = () => dom.settingsModal.classList.remove("is-open");
    dom.settingsClose.addEventListener("click", closeSettings);
    dom.settingsDone.addEventListener("click", closeSettings);
    dom.settingsModal.addEventListener("click", (e) => {
      if (e.target === dom.settingsModal) closeSettings();
    });

    if (dom.staffCanvas) {
      dom.staffCanvas.addEventListener("click", handleCanvasClick);
    }
    window.addEventListener("resize", () => {
      if (activeScreen === "play") drawStaffCanvas();
    });

    dom.setBpm.addEventListener("input", () => {
      settings.bpm = Number(dom.setBpm.value);
      dom.setBpmVal.textContent = `${settings.bpm} BPM`;
      saveSettings();
      updateModuleLauncherSummary();
      if (activeScreen === "play") {
        if (!isRunning && !lastResult) {
          dom.phaseLabel.textContent = `${settings.bpm} BPM · Toca una nota o pulsa Iniciar`;
        }
        drawStaffCanvas();
      }
    });
    dom.setOnlyFirst.addEventListener("change", () => {
      settings.onlyFirstNote = dom.setOnlyFirst.checked;
      saveSettings();
    });
    dom.setTimbre.addEventListener("change", () => {
      settings.timbre = dom.setTimbre.value;
      saveSettings();
    });
    dom.setNoteVol.addEventListener("input", () => {
      settings.noteVolume = Number(dom.setNoteVol.value);
      dom.setNoteVolVal.textContent = `${settings.noteVolume}%`;
      saveSettings();
    });
    dom.setClickVol.addEventListener("input", () => {
      settings.clickVolume = Number(dom.setClickVol.value);
      dom.setClickVolVal.textContent = `${settings.clickVolume}%`;
      saveSettings();
    });
    if (dom.setShowInstructions) {
      dom.setShowInstructions.addEventListener("change", () => {
        settings.showInstructions = dom.setShowInstructions.checked;
        saveSettings();
        const introEl = dom && dom.levelsScreen ? dom.levelsScreen.querySelector(".iv-module-intro") : null;
        if (introEl) introEl.hidden = !settings.showInstructions;
      });
    }

    showLevelsScreen();
    renderLogsTable();
    updateModuleLauncherSummary();

    const statsSelect = document.getElementById("stats-report-select");
    if (statsSelect) {
      statsSelect.addEventListener("change", renderSingingStats);
    }
    renderSingingStats();
  }

  /* ==================== ESTADÍSTICA DE CANTAR NOTAS (PROGRESO) ==================== */
  const SING_INTERVAL_LIST = Object.values(INTERVAL_META).sort((a, b) => a.semi - b.semi);

  function formatDayKeyDMY(dayKey) {
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return "";
    const [y, m, d] = dayKey.split("-");
    return `${d}/${m}/${y}`;
  }

  function getStatsRowClass(good, bad) {
    const total = good + bad;
    if (total < 20) return "";
    if (bad / total > 0.2) return "is-row-bad";
    if (good / total >= 0.9) return "is-row-good";
    return "";
  }

  function formatGoodCell(n) {
    return n > 0 ? `<span class="stats-val-good">${n}</span>` : `<span class="stats-val-zero">-</span>`;
  }

  function formatBadCell(n) {
    return n > 0 ? `<span class="stats-val-bad">${n}</span>` : `<span class="stats-val-zero">-</span>`;
  }

  function formatAccCell(good, bad) {
    const total = good + bad;
    if (total === 0) return `<span class="stats-val-zero">-</span>`;
    return `${Math.round((good / total) * 100)}%`;
  }

  function renderSingingStats() {
    const selectEl = document.getElementById("stats-report-select");
    const containerEl = document.getElementById("stats-table-container");
    const footerEl = document.getElementById("stats-footer");
    if (!selectEl || !containerEl || !footerEl) return;

    const report = selectEl.value;
    if (report !== "singing_abs" && report !== "singing_notes") return;

    let total = report === "singing_abs" ? Number(statsArchive.total) || 0 : 0;
    let minDay = report === "singing_abs" ? statsArchive.minDay || null : null;
    let maxDay = report === "singing_abs" ? statsArchive.maxDay || null : null;
    const validLogs = [];

    for (const r of dayLogs) {
      if (!r || typeof r !== "object" || !r.intervalKey || !INTERVAL_META[r.intervalKey]) continue;
      validLogs.push(r);
      total += 1;
      if (typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey)) {
        if (!minDay || r.dayKey < minDay) minDay = r.dayKey;
        if (!maxDay || r.dayKey > maxDay) maxDay = r.dayKey;
      }
    }

    if (report === "singing_notes") {
      const map = new Map();
      for (const r of validLogs) {
        const rawNotes = typeof r.notes === "string" ? r.notes : "";
        if (!rawNotes) continue;
        const compactLabel = formatCompactNotesDisplay(rawNotes);
        const key = `${compactLabel}|${r.intervalKey}`;
        let row = map.get(key);
        if (!row) {
          row = {
            notesLabel: compactLabel,
            rawSample: rawNotes,
            intervalKey: r.intervalKey,
            label: INTERVAL_META[r.intervalKey].label,
            semi: INTERVAL_META[r.intervalKey].semi,
            good: 0,
            bad: 0,
          };
          map.set(key, row);
        }
        if (r.correct) row.good += 1;
        else row.bad += 1;
      }

      const rows = Array.from(map.values()).sort((a, b) => {
        if (a.semi !== b.semi) return a.semi - b.semi;
        return a.notesLabel.localeCompare(b.notesLabel);
      });

      if (rows.length === 0) {
        containerEl.innerHTML = `<div class="stats-empty-msg">Sin registros aún.</div>`;
      } else {
        const bodyHtml = rows
          .map((row) => {
            const cls = getStatsRowClass(row.good, row.bad);
            return `<tr${cls ? ` class="${cls}"` : ""}>
              <td title="${row.rawSample}"><strong>${row.notesLabel}</strong></td>
              <td>${row.label}</td>
              <td>${formatGoodCell(row.good)}</td>
              <td>${formatBadCell(row.bad)}</td>
              <td>${formatAccCell(row.good, row.bad)}</td>
            </tr>`;
          })
          .join("");

        containerEl.innerHTML = `<table class="stats-table">
          <thead>
            <tr>
              <th>Notas</th>
              <th>Intervalo</th>
              <th>Aprob.</th>
              <th>Fall.</th>
              <th>Acierto</th>
            </tr>
          </thead>
          <tbody>${bodyHtml}</tbody>
        </table>`;
      }
    } else {
      const map = new Map();
      for (const it of SING_INTERVAL_LIST) {
        const arch = statsArchive.byInterval && statsArchive.byInterval[it.key];
        map.set(it.key, {
          key: it.key,
          label: it.label,
          good: arch ? Number(arch.good) || 0 : 0,
          bad: arch ? Number(arch.bad) || 0 : 0,
          bestGradeIdx: arch && typeof arch.bestGradeIdx === "number" ? arch.bestGradeIdx : 99,
        });
      }

      for (const r of validLogs) {
        const row = map.get(r.intervalKey);
        if (r.correct) row.good += 1;
        else row.bad += 1;
        const gi = GRADE_ORDER.indexOf(r.grade);
        if (gi >= 0 && gi < row.bestGradeIdx) row.bestGradeIdx = gi;
      }

      const bodyHtml = SING_INTERVAL_LIST.map((it) => {
        const row = map.get(it.key);
        const cls = getStatsRowClass(row.good, row.bad);
        const bestLabel =
          row.bestGradeIdx < GRADE_ORDER.length
            ? GRADE_LABEL[GRADE_ORDER[row.bestGradeIdx]]
            : `<span class="stats-val-zero">-</span>`;
        return `<tr${cls ? ` class="${cls}"` : ""}>
          <td><strong>${row.label}</strong></td>
          <td>${formatGoodCell(row.good)}</td>
          <td>${formatBadCell(row.bad)}</td>
          <td>${formatAccCell(row.good, row.bad)}</td>
          <td>${bestLabel}</td>
        </tr>`;
      }).join("");

      containerEl.innerHTML = `<table class="stats-table">
        <thead>
          <tr>
            <th>Intervalo</th>
            <th>Aprob.</th>
            <th>Fall.</th>
            <th>Acierto</th>
            <th>Mejor</th>
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>`;
    }

    if (total === 0) {
      footerEl.textContent = "Sin ejercicios de cantar notas registrados aún.";
    } else {
      const noun = total === 1 ? "ejercicio" : "ejercicios";
      const line1 = `Estadística respecto de ${total} ${noun}.`;
      const line2 =
        minDay && maxDay
          ? `<br>Durante el periodo del ${formatDayKeyDMY(minDay)} al ${formatDayKeyDMY(maxDay)}`
          : "";
      footerEl.innerHTML = `${line1}${line2}`;
    }
  }

  window.TrinoSinging = {
    init,
    onEnter() {
      showLevelsScreen();
      renderLogsTable();
    },
    onLeave() {
      stopAllAudio();
      releaseMicrophone();
    },
    handleBack() {
      if (activeScreen === "play") {
        showLevelsScreen();
        return true;
      }
      return false;
    },
    renderStats: renderSingingStats,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
