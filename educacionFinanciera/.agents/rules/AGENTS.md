# Personal Finance Workshop (`educacionFinanciera`)
90-min synchronous interactive personal finance/lifestyle simulator paired with theoretical PPT (UAH/Experian).
- **Target App Language:** Spanish (all UI labels, messages, and in-app data MUST remain in Spanish; AI docs use telegraphic English for structure/logic).
- **Workspace aliases:** `educacionFinanciera (web)` (`platon6/sitio-web/educacionFinanciera/`) and `educacionFinanciera (docs)` (`platon6/docs/educacionFinanciera/`).

## Code Files (`platon6/sitio-web/educacionFinanciera/` — Read only target file)
- `index.html` (`407L`): HTML shell (sticky topbar with menu, central stage with welcome/settings/about/onboarding/hub views, 6-tab HUD Dock).
- `css/styles.css` (`2990L`): Styles, tokens, 3D perspective background, topbar/menu, welcome/settings/about, 2-col preferences, dilemmas, filter bar & Asesor Financiero views.
- `data/catalogs.js` (`1397L`): Static catalogs including housing/rents, `financialDilemmasConfig` (12 dilemmas), and `asesorTopicsCatalog` (6 educational topics).
- `js/state.js` (`1751L`): Domain state + `sessionStorage` persistence (`educacionFinanciera.session.v2`), unified wellbeing (`Preferencias 35 + Intereses 45 + Liquidez 20`), primary residence, `cashDebt`, modal notification queue, financial movements, monthly expenses and clock (`1s/2s/3s/5s`, default `5s` running).
- `js/ui-carousel-onboarding.js` (`568L`): Topbar menu (`Configuración`, `Acerca de`), welcome screen, 3-step Onboarding (`#view-step-4`, `#view-anchors`, `#view-character-summary`) and `"Asesor Financiero"` hub.
- `js/ui-trabajo.js` (`1341L`): `"Trabajo"` hub, employment/performance, courses, salary destination and payment history.
- `js/ui-banco-seguros.js` (`4391L`): Bank & insurance detail flows (accounts, credit card with optional Fraude/Desgravamen offer, credits, FFMM, DAP, insurance) returning to `"Cuentas e inversiones"`.
- `js/ui-inversiones.js` (`3594L`): Unified `"Cuentas e inversiones"` hub (24 options across Banco + Inversiones + Corredora with 10 category filters), wallet, purchase/redemption flows, and startup equity/10-scenario dividends/bankruptcy engine.
- `js/ui-corredora.js` (`1081L`): Property sale/rental listings, primary residence moving/displacement modals, matching, settlement and contracts integrated under `"Cuentas e inversiones"`.
- `js/ui-personal.js` (`1566L`): `"Mi perfil"`; unified wellbeing, `"Dilemas financieros"` (12-dilemma modal flow), budget, `cashDebt`, assets/liabilities and financial movement history.

## Doc Index (Read only required file/line range)
- **Living State (`platon6/sitio-web/educacionFinanciera/.agents/`):**
  - [USE_CASES.md](../USE_CASES.md): Implemented user flows.
  - [TECHNICAL_SPEC.md](../TECHNICAL_SPEC.md): Stack & code map (`L1-16`), State/Onboarding/Test (`L18-37`), Jobs/Courses (`L39-56`), Bank/Insurance/Supabase (`L58-71`).
  - [ARCHITECTURE.md](../ARCHITECTURE.md): Dual Screen, 3-zone layout, HUD Dock sync, Supabase room sync.
  - [ENVIRONMENTS.md](../ENVIRONMENTS.md) & [REGRESSION_TESTS.md](../REGRESSION_TESTS.md).
- **External Docs (`platon6/docs/educacionFinanciera/`):**
  - [PRD_VISION.md](../../../../docs/educacionFinanciera/PRD_VISION.md): Vision & Dual Screen (`L1-21`), Theoretical authors & 14 interests table (`L23-51`).
  - [PRD_SPECS.md](../../../../docs/educacionFinanciera/PRD_SPECS.md): 46-slide script (`L1-30`), 7 places, 6 funds & tiers/dilemmas (`L32-58`), Events `E1-E8`/`O1-O9`/`T1-T9` & 8-yr timeline (`L60-96`), Math formulas (`L98-117`).
  - [DEVELOPMENT_PLAN.md](../../../../docs/educacionFinanciera/DEVELOPMENT_PLAN.md) & [CHANGELOG.md](../../../../docs/educacionFinanciera/CHANGELOG.md).
  - `platon6/docs/educacionFinanciera/changes/README.md`: concise pending-change record format and milestone consolidation procedure.

## Critical Rules
1. **HUD Dock sync:** Dock icon is `.active` ONLY when its showcase (`view-hub-stage`) is open in the middle zone; clear (`state.activeHudTab = null`) on slide change.
2. **Wellbeing naming:** Always use unified `"Bienestar"` (0–100: `"Preferencias"` 35, `"Intereses"` 45, `"Liquidez"` 20); never use *"Paz Mental"*.
3. **Lenguaje neutro:** Usar lenguaje español neutro, inclusivo y sin género en textos visibles, datos de interfaz, mensajes y contenido escrito. Evitar formas masculinas o femeninas genéricas cuando puedan expresarse con formulaciones neutras sin perjudicar la claridad ni la accesibilidad.
4. **Token-conscious changes:** For meaningful behavior changes, add one concise pending record in the external docs `changes/` folder; skip cosmetic edits and micro-fixes. Do not load aggregate docs for routine code tasks. At milestone/documentation closeout, follow `changes/README.md` and consolidate only pending records.
