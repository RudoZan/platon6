# Refuerzo personalizado — Trino AV (`platon6/sitio-web/trinoav/`)

## 1. Alcance
Aplica a los 3 módulos de reconocimiento con opciones en pantalla (`activeLevelId === -1`, tarjeta propia bajo *Práctica progresiva*):
* **Reconocer Intervalos** (`platon6/sitio-web/trinoav/js/intervals.js`)
* **Reconocer Acordes** (`platon6/sitio-web/trinoav/js/chords.js`)
* **Reconocer Escalas** (`platon6/sitio-web/trinoav/js/scales.js`)

Motor compartido: `platon6/sitio-web/trinoav/js/reinforcement.js` (`window.TrinoReinforcement`).

## 2. Pantalla previa motivadora
Al entrar a **Refuerzo personalizado** del módulo muestra:
* Resumen de desempeño según dificultad observada (últimos 10 días activos, mín. `10` ejercicios): qué domina muy bien (*Muy fácil / Fácil*), qué le complica (*Regular / Difícil*) y qué le resulta más difícil (*Muy difícil*).
* Análisis motivador de actividad y constancia reciente.
* **Aviso de equilibrio (`≥ 5` días):** si en los últimos 5 o más días activos del módulo solo practicó Refuerzo personalizado (sin niveles directos ni Práctica progresiva), recomienda combinar con niveles directos o Práctica progresiva para no olvidar lo que ya le resultaba fácil.
* **Requisitos de habilitación:**
  * Haber practicado el módulo en los últimos **5 días** (`< 5` días de inactividad).
  * Tener al menos **100 ejercicios** en los últimos **14 días**.
  * Contar con al menos **6 tipos distintos** con dificultad observada evaluada.
* **Orientación cuando no hay ítems débiles:**
  * Si quedan tipos sin explorar: felicita lo dominado y orienta a avanzar en niveles nuevos.
  * Si domina el 100% del módulo en rango restringido: sugiere ampliar el **Rango auditivo** en Configuración General.
  * Si domina el 100% del módulo en rango amplio: felicita e invita a mantener el nivel.
* Botón **Comenzar mi refuerzo** (o acceso rápido a Práctica progresiva / Configuración según estado).

## 3. Estructura progresiva (sin arranque limpio)
Entra directo con ponderación, organizado en vueltas crecientes de opciones:
1. **Vuelta 1 (`2` opciones):** Ciclo *Regulares* → Ciclo *Difíciles* → Ciclo *Muy difíciles*.
2. **Vuelta 2 (`3` opciones):** mismos 3 ciclos.
3. **Vuelta 3 (`4` opciones):** mismos 3 ciclos.
4. **Ciclo final (`6` opciones):** mezcla de todas las categorías con peso `Regular = 1`, `Difícil = 2`, `Muy difícil = 3`.

*(Cualquier categoría sin ítems se omite automáticamente.)*

## 4. Complemento y cierre de ciclo
* Si una categoría no alcanza para llenar las `M` opciones (`2, 3, 4` o `6`), se complementa en orden:
  * *Regulares:* `Difíciles → Muy difíciles → Fáciles → Muy fáciles`
  * *Difíciles:* `Regulares → Muy difíciles → Fáciles → Muy fáciles`
  * *Muy difíciles:* `Difíciles → Regulares → Fáciles → Muy fáciles`
  * *Ciclo final:* `Fáciles → Muy fáciles`
* **Objetivo por ciclo:** presentar cada ítem objetivo del ciclo al menos **3 veces**.
* **Al terminar el ciclo:** muestra cuántos ítems del grupo acertó al menos una vez y ofrece **Seguir repasando este grupo** o **Pasar al siguiente grupo**.
