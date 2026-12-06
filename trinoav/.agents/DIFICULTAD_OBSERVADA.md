# Dificultad Observada — Trino AV (`platon6/sitio-web/trinoav/`)

## 1. Alcance y criterio por tipo de módulo

* **Módulos de Entrenamiento Auditivo (llevan dificultad observada `0..100`):**
  * **Reconocer Intervalos** (`platon6/sitio-web/trinoav/js/intervals.js`)
  * **Reconocer Acordes** (`platon6/sitio-web/trinoav/js/chords.js`)
  * **Reconocer Escalas** (`platon6/sitio-web/trinoav/js/scales.js`)
  * **Detectar Afinación** (`platon6/sitio-web/trinoav/js/tuning.js`)
  * **Motor compartido:** `platon6/sitio-web/trinoav/js/difficulty.js` (`window.TrinoDifficulty`).
  * **Objetivo:** medir señales más allá del acierto/fallo (demora, repeticiones, cantidad de opciones `K` y reintentos fallidos) para priorizar en el sorteo los ejercicios que más cuestan hasta que dejen de costar.

* **Módulos de Práctica Vocal (NO llevan dificultad observada):**
  * **Cantar Notas** (`platon6/sitio-web/trinoav/js/singing.js`)
  * **Cantar Escalas** (`platon6/sitio-web/trinoav/js/singScales.js`)
  * **Práctica de Sonidos Sostenidos** (`platon6/sitio-web/trinoav/js/air.js`)
  * **Práctica de Altura e Intensidad** (`platon6/sitio-web/trinoav/js/air.js`)
  * **Criterio:** no existe dificultad observada en estos módulos; cualquier priorización de práctica en módulos vocales con sorteo se basará únicamente en las respuestas fallidas.

---

## 2. Puntaje por ejercicio (escala `0` a `100`, tope `100`)

### A. Reconocer Intervalos, Acordes y Escalas (`computeRecognitionDifficulty`)

1. **Resultado inicial (`K` = cantidad de opciones del nivel):**
   * Acierto: `0`
   * Fallo (o tiempo agotado): `K=2 → +85`, `K=3 → +77`, `K=4 → +73`, `K=5 → +70`, `K=6 → +68`, `K≥7 → +65`
2. **Repeticiones antes de responder** *(máximo `+60`)*:
   * Botón **Repetir** (audio completo): `+12` c/u
   * Nota suelta (`?`, en Intervalos): `+6` c/u
3. **Demora al responder (`elapsedSec` desde el fin del audio inicial):**
   * `< 2.5 s`: `0`
   * `2.5 s` a `< 4.5 s`: `+8`
   * `4.5 s` a `< 7.5 s`: `+16`
   * `≥ 7.5 s` (o tiempo agotado): `+25`
4. **Reintentos fallidos** *(máximo `+30`)*:
   * Clic erróneo extra en la misma pregunta: `+10` c/u
   * Fallo repetido del mismo ejercicio desde cola en la misma sesión: `+10` c/u

### B. Detectar Afinación (`computeTuningDifficulty`)

* **`K` efectivo:**
  * **Modo Identificar:** `K = notas evaluables` *(sin la 1ª si es referencia)*.
  * **Modo Clasificar (`↓ / = / ↑`):** `K = notas evaluables + cantidad de notas desafinadas`.
* **Resultado inicial ante fallo:**
  * En **Identificar** (o timeout): base completa según `K`.
  * En **Clasificar**, multiplicador sobre la base según el error más grave cometido:
    * Detectó la nota desafinada pero invirtió `↑`/`↓`: `× 0.50`
    * Marcó como desafinada una nota afinada (falso positivo): `× 0.75`
    * No detectó una nota desafinada (omisión): `× 1.00`
    * Por cada nota errónea adicional en la misma secuencia: `+8` c/u *(máximo `+25`)*.
* **Repeticiones, demora y reintentos fallidos (`sameExerciseFails`):** mismas reglas que en A.
* **Ponderación de sorteo:** pondera por dificultad observada (últimos 10 días activos, mín. `5` registros por opción) tanto los **patrones musicales** dentro de cada subnivel como la **dirección de desafinación** (`flat` baja vs. `sharp` alta), sin sesgar la posición de la nota desafinada.

---

## 3. Agregación, etiquetas y pesos de sorteo

* **Ventana histórica:** últimos **10 días activos** (días con registros de ese ítem), calculando promedio **ponderado por cantidad de ejercicios** (`suma / cantidad`). Si los últimos 10 días activos no alcanzan el mínimo de ejercicios, se extienden días activos hacia atrás hasta alcanzarlo.
* **Archivo diario:** al superar `MAX_LOGS` (`2000`), los registros recortados se consolidan por día (`{ sum, count }`) en `trino_*_diff_archive_v1` para no perder historial en usuarios de alto volumen.
* **Compatibilidad con registros antiguos (`1..5`):** los registros sin `diffScale: 100` se normalizan al leer con `(valor - 1) * 25`.
* **Etiquetas en Estadísticas** *(mínimo `10` ejercicios; si `< 10`, muestra `-`)*:
  * `0–19`: Muy fácil · `20–39`: Fácil · `40–59`: Regular · `60–79`: Difícil · `80–100`: Muy difícil
* **Peso de sorteo (`computeSamplingWeight`, mínimo `5` ejercicios):**
  * Promedio suavizado: `D = (250 + suma) / (5 + cantidad)`
  * Peso adaptado al ajuste global (`maxWeight` entre `1` y `5`): `1 + (D / 100) * (maxWeight - 1)`.
  * En módulos vocales con sorteo (**Cantar Notas** y **Práctica de Altura e Intensidad**), se pondera solo por tasa de fallo de las últimas 20 ejecuciones (`computeFailRateWeight`: `1 + tasaFallo * (maxWeight - 1)`, sin dificultad observada).

---

## 4. Configuración global: "Reforzar lo que más me cuesta"

Clave en `localStorage`: `trinoav_reinforce_level_v1` (por defecto `moderate`), visible en Configuración General y aplicada a toda la app:

| Modo | Arranque por nivel/día | Repetir fallos | Rango de peso | Extensión de ciclo |
| :--- | :--- | :---: | :---: | :---: |
| `none` (No reforzar) | Limpio siempre | No | `1` | No |
| `light` (Levemente) | `5` ejercicios limpios | No | `1` a `2` | No |
| `moderate` (Moderadamente, defecto) | `5` ejercicios limpios | `1` vez | `1` a `3` | Sí (hasta +3 en bloques de 5) |
| `strong` (Bastante) | Inmediato | `1` vez | `1` a `4` | Sí (hasta +3 en bloques de 5) |
| `extreme` (En extremo) | Inmediato | `2` veces | `1` a `5` | Sí (+ bloquea avance hasta limpiar) |

---

## 5. Configuración global: "Rango auditivo"

Clave en `localStorage`: `trinoav_audio_range_mode_v1` (por defecto `wide`), aplicada a **Reconocer Intervalos**, **Reconocer Acordes** y **Reconocer Escalas**:
* `wide`: Amplio (`Do2` a `Do5`, computador o audífonos).
* `mobile`: Parlante de celular (`La2` a `La4`, evita graves profundos y agudos estridentes).
* `vocal`: Usa el Rango Vocal configurado (expandiendo el techo solo lo mínimo si un intervalo compuesto supera un rango vocal de 1 octava).
