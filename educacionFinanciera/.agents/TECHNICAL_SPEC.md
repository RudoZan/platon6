# Technical Specification — `educacionFinanciera`
> **Target App Language:** Spanish (Chilean context). Keep all UI labels and data strings in Spanish.

## 1. Tech Stack & Modular Code Map (`platon6/sitio-web/educacionFinanciera/`)
- **Frontend:** Pure Vanilla HTML5, CSS3, ES6+ JS (zero bundlers; works via local `file://` and GitHub Pages).
- **Backend/BaaS:** Supabase JS SDK v2 (`../js/supabaseClient.js` via `getPlaton6Supabase()`).
- **Modular File Architecture:**
  - `index.html` (`407 lines`): HTML shell (sticky `.topbar`, welcome/settings/about/onboarding/hub views, modals, 6-tab HUD Dock and module script order).
  - `css/styles.css` (`2,990 lines`): Design tokens, 3D perspective background, topbar/menu, welcome/settings/about, 2-col preferences, dilemmas, filter bar and Asesor Financiero styles.
  - `data/catalogs.js` (`1,397 lines`): Static catalogs including housing options/rents, `financialDilemmasConfig` (12 dilemmas), and `asesorTopicsCatalog` (6 educational topics).
  - `js/state.js` (`1,751 lines`): Domain state (`persona`, `config`, `simulation`, `finances`, `assets`, `work`, `wellbeing`, `interface`) persisted in `sessionStorage` (`educacionFinanciera.session.v2`), unified wellbeing (`Preferencias 35 + Intereses 45 + Liquidez 20`), primary residence, obligatory `cashDebt`, FIFO modal notification queue, estimated/real monthly expenses, financial movements, credit helpers and daily/monthly event scheduler (`1000/2000/3000/5000` ms/day; default `5000` running).
  - `js/ui-carousel-onboarding.js` (`568 lines`): Topbar menu (`Configuración`, `Acerca de`), welcome screen, 3-step Onboarding (`#view-step-4`, `#view-anchors`, `#view-character-summary`), and `"Asesor Financiero"` (`renderAsesorStage`).
  - `js/ui-trabajo.js` (`1,341 lines`): `"Trabajo"` hub, employment/performance, course lifecycle, salary routing and payment history.
  - `js/ui-banco-seguros.js` (`4,391 lines`): Bank & insurance detail views returning to `"Cuentas e inversiones"`, including Credit Card optional Fraude/Desgravamen offer and 240-month default mortgage term.
  - `js/ui-personal.js` (`1,566 lines`): `"Mi perfil"`; unified wellbeing, `"Dilemas financieros"` (12-dilemma modal flow), budget, `cashDebt`, assets/liabilities and financial movement history.
  - `js/ui-inversiones.js` (`3,594 lines`): Unified `"Cuentas e inversiones"` hub (24 options, 10 category filters), wallet, purchase/redemption flows, investment returns, and startup equity (`totalCapital`, `ownershipPct`, 100% cap) + 10-scenario dividends/bankruptcy engine.
  - `js/ui-corredora.js` (`1,081 lines`): Property sale/rental listings, primary residence moving/displacement modals, matching, settlement and contracts routed under `"Cuentas e inversiones"`.

## 2. State Model (`state`) & Character Variables
### 2.1. Unified `"Bienestar"` Breakdown (100 Points)
- **`"Preferencias"` (`0–35 pts`):** Trabajo (`0 / 10 / 15`), Vivienda evaluada sobre `primaryResidence` (`0 / 10 / 15`), Transporte (`5` si Locomoción colectiva está en preferencias; si no, `0 / 3 / 5` según vehículo).
- **`"Intereses"` (`0–45 pts`):** 15 categorías (escala 1–3, parten en `1` estrella = 15 asignadas). Reglas activas para `vivienda`, `movilidad`, `mascotas`, `educacion` y `naturaleza` (10 categorías restantes pendientes de regla).
- **`"Liquidez"` (`0–20 pts`):** `min(cash + cuentas bancarias no crédito, 2_000_000) / 100_000`.
- **Visuals:** 20 SVG hearts (1 heart = 5 pts, filled vertically 2 per column) + 11 emojis: `['🤩', '😁', '😊', '😐', '🤨', '😟', '🥺', '😰', '😩', '😱', '😵']`.
- **Performance mapping:** `getWorkPerformance()` computes `Math.round(total * 0.36)`; salary negotiation checks `total < 50`.

### 2.2. Onboarding: Interests & Initial Decisions
- **15 Personal Interests (Scale 1–3, all start at 1):** `vivienda`, `movilidad`, `mascotas`, `tecnologia`, `viajes`, `gastronomia`, `conciertos`, `educacion`, `hobbies`, `deporte`, `naturaleza`, `moda`, `gaming`, `familia`, `salud_belleza`.
- **Preferences (`selectedHomes`, `selectedJobs`, `selectedTransports` — start empty `[]`, 2-col grid):**
  - *`"Vivienda"`*: `"Casa o Depto en condominio"` · `"Departamento centro"` · `"Casa Barrio tradicional"` · `"Parcela de agrado"`.
  - *`"Trabajo"`*: `"Freelance sueldo medio"` · `"Trabajo dependiente sueldo medio"` · `"Trabajo sueldo mínimo"` · `"Trabajo administrativo sueldo alto"`.
  - *`"Transporte"`*: `"SUV"` · `"City Car o Moto"` (dual icon `🚗`/`🛵`) · `"Locomoción colectiva"` · `"Auto deportivo o de lujo"`.

### 2.3. Official Investor Profile Test (UAH / Experian — 5 Questions, 1–3 pts each)
1. **Main goal:** A) `"Proteger mi capital"` (1) · B) `"Rentabilidad moderada con algo de riesgo"` (2) · C) `"Maximizar ganancias asumiendo riesgos"` (3).
2. **Reaction to 15% monthly drop:** A) `"Vendo inmediatamente"` (1) · B) `"Espero a que se recupere"` (2) · C) `"Aprovecho para invertir más"` (3).
3. **Time horizon:** A) `"Menos de 1 año"` (1) · B) `"Entre 1 y 5 años"` (2) · C) `"Más de 5 años"` (3).
4. **If losing all invested capital:** A) `"No invierto nunca más"` (1) · B) `"Lo pensaría muy bien antes de volver"` (2) · C) `"Sigo invirtiendo pero con más cuidado"` (3).
5. **Income % willing to invest:** A) `"Menos del 10%"` (1) · B) `"Entre 10% y 25%"` (2) · C) `"Más del 25%"` (3).
- **Tiers:** **5–8 pts:** `"Conservador"` (DAP, Ahorro) · **9–11 pts:** `"Moderado"` (FFMM balanceados, Cuenta 2 AFP) · **12–15 pts:** `"Arriesgado"` (Acciones, ETFs, Cripto).

### 2.4. Job Catalog (6 Positions in `"Búsqueda de Trabajo"`)
| ID | Position (`Cargo`) | Gross Salary | Net Salary | Entry Requirements | Max Promotions |
|---|---|---:|---:|---|---|
| 1 | `"Responsabilidad Directiva"` | \$3.125.000 | \$2.500.000 | Prior exp + $\ge 1$ certified course | 1 (Lvl 1 → 2) |
| 2 | `"Profesional Especializado"` | \$2.625.000 | \$2.100.000 | Prior exp + $\ge 1$ certified course | 2 (Lvl 1 → 3) |
| 3 | `"Gestión Operativa / Administrativa"` | \$1.185.000 | \$950.000 | $\ge 1$ certified course (no exp req) | 2 (Lvl 1 → 3) |
| 4 | `"Gestión Comercial & Servicios"` | \$812.000 base | \$650.000 base + comm. | None | 1 (Lvl 1 → 2) |
| 5 | `"Independiente / Freelance"` | Variable | ~\$950.000 est. | None | Self-employed (direct course boost) |
| 6 | `"Apoyo Operativo"` | \$556.000 | \$450.000 | None | 1 (Lvl 1 → 2) |

### 2.5. Employment and Training Lifecycle
- **Cumulative experience:** Roles requiring prior experience require 12 completed months across jobs. Completed months accumulate across separate positions and unemployment gaps, remain after resignation/job changes, and appear in job search. Legacy job history has no duration data, so experience before this rule was introduced cannot be reconstructed.
- **Salary history:** Up to 12 recent net salary payments are retained for financial assessment.
- **Performance score (36 points):** Mental health `0–40 × 50%` (max 20), emotional health `0–40 × 30%` (max 12), and physical health `0–20 × 20%` (max 4).
- **Performance levels:** Excepcional `≥34`; Destacable `≥30`; Bueno `≥26`; Satisfactorio `≥22`; Regular `≥18`; Deficiente `≥14`; Paupérrimo `≥10`; below 10 is Perjudicial para la empresa in dependent employment and Perjudicial para uno mismo in freelance work.
- **Dependent employment rules:** Satisfactorio and Regular block promotions. Deficiente, Paupérrimo and below 10 block raises and promotions. Three consecutive monthly scores below 10 start a six-month review period to reach Regular (18); failure to reach it by the deadline ends the contract. Freelance work has no review or dismissal for low performance.
- **Freelance income multipliers:** Excepcional ×3; Destacable ×2.5; Bueno ×2; Satisfactorio ×1.5; Regular ×1; Deficiente ×0.7; Paupérrimo ×0.5; below 10 ×0.3.
- **Commercial commissions** (multiplier of base salary): Excepcional ×1.5; Destacable ×1.1; Bueno ×0.6; Satisfactorio ×0.3; Regular ×0.2; Deficiente ×0.1; Paupérrimo/below 10 ×0. Commission is added to base salary.
- **Tenure cap:** A new job recognizes at most Regular during months 1–3, Satisfactorio in month 4, Bueno in month 5, and Excepcional in month 6; from month 7 it recognizes the actual wellbeing score. The cap resets on each new job.
- **Course lifecycle:** Enrollment begins on day 1 of the following simulated month. Start/end dates are displayed; certification is granted only after the course duration elapses. In-progress enrollment does not satisfy certification requirements.
- **Course lifecycle:** Enrollment begins on day 1 of the following simulated month. Start/end dates are displayed; certification is granted only after the course duration elapses. In-progress enrollment does not satisfy certification requirements.
#### Training Course Matrix (8 Courses in 4 Areas)
- **Areas:** `"Capacitación"` (`a` Intermedio, `b` Avanzado), `"Comercial"` (`c` Intermedio, `d` Avanzado), `"Administración"` (`e` Intermedio, `f` Avanzado), `"Especialización"` (`g` Intermedio, `h` Avanzado).
- **Strict prerequisite:** `"Nivel Avanzado"` requires passing `"Nivel Intermedio"` of the same area first.
- **Salary & promotion impact:** Matching Intermedio (⭐) = **+10%**; Matching Avanzado (🌟) = **+15% + unlocks 1 promotion**. Non-matching = +2% to +5%, no promotion.
- **Job affinities:** Directiva (`c, e, g, f🌟`) · Especializado (`a, g, b🌟, h🌟`) · Operativa (`a, e, b🌟, f🌟`) · Comercial (`a, c, g, d🌟`) · Independiente (`a, c, e, g`) · Apoyo Operativo (`a, e, g, b🌟`).

### 2.6. Bank Products, Bundle Fees, Mutual Funds (`FFMM`) & Term Deposits (`DAP`)
- **8 Bank Sections (100% Built):** `"Cuenta Ahorro"` (`🐖`, UF + 1.0%/yr), `"Cuenta RUT / Vista"` (`💳`, \$0 fee), `"Cuenta Corriente"` (`🏦`), `"Líneas de Crédito"` (`⚡`), `"Tarjeta de Crédito"` (`💳`), `"Fondos Mutuos"` (`📊`), `"Depósitos a Plazo"` (`⏳`), `"Seguros"` (`🛡️`).
- **`"Cuenta Corriente"` Multi-Step Bundle:** Base fee **\$14.000/mo** (**\$7.000/mo** with 1 add-on; **\$0/mo** with both `"Línea de Crédito"` + `"Tarjeta de Crédito"`). `"Línea de Crédito"` (**\$500.000**) requires active `"Cuenta Corriente"` + mandatory `"Seguro de Desgravamen"` (**\$1.900/mo**). `"Tarjeta de Crédito"` (**\$950.000**, single unified card per Ley 20.555) costs **\$6.900/mo** (\$0 if zero balance/activity) and links automatically to `"Cuenta Corriente"`. Closing `"Cuenta Corriente"`, `"Línea de Crédito"`, or `"Tarjeta de Crédito"` enforces 100% debt liquidation from cash/liquid accounts.
- **`"Fondos Mutuos (FFMM)"` (`state.mutualFunds`):** Requires active CMF Investor Profile (`state.riskTestResult`, NCG N° 380 / N° 365; requires explicit suitability override checkbox if investing above profile risk). Catalog of 3 funds: `"FFMM Conservador"` (`~0.40%/mo`, `±0.15%` vol, TAC `0.90%`, `1 día hábil`, min `\$5.000`), `"FFMM Moderado"` (`~0.65%/mo`, `±1.20%` vol, TAC `1.80%`, `3 días hábiles`, min `\$10.000`), and `"FFMM Arriesgado"` (`~0.95%/mo`, `±3.50%` vol, TAC `2.80%`, `5 días hábiles`, min `\$20.000`). Supports multiple contributions, Box-Muller monthly share-price simulation (`simulateMonthFFMM`), and partial (`\ge \$5.000` with minimum stay balance) or full (`100%`) redemptions via a 2-step confirmation modal (`promptConfirmRedeemFFMM` → `executeRedeemFFMM`) with closing share-price variation disclaimers.
- **`"Depósitos a Plazo (DAP)"` (`state.termDeposits`):** Supports multiple simultaneous deposits (`30 días` 0.39%, `90 días` 1.15%, `360 días UF` 5.20% nominal). Strictly locked until maturity (no mid-term switch between *Plazo Fijo* and *Plazo Renovable* per CMF / Banco Central Cap. III.B.1). *Plazo Fijo* auto-pays to destination account at maturity; *Plazo Renovable* opens a 3-business-day grace window modal at maturity to collect or auto-renew with compounded interest on day 4.

### 2.7. Insurance Pricing (`"Seguros"`)
- **Multi-Vehicle (`ins_automotriz_${assetId}`):** `"City Car"` **\$28.000/mo**, `"SUV"` **\$38.000/mo**, `"Deportivo"` **\$65.000/mo** (generic base: \$32.000/mo).
- **Multi-Property (`ins_vivienda_${assetId}`, quake/fire only, no theft):** `"Depto en el centro"` **\$11.000/mo**, `"Casa en barrio"` **\$13.500/mo**, `"Casa en condominio"` **\$15.500/mo**, `"Parcela"` **\$22.000/mo** (generic base: \$12.000/mo).
- **Single Policies:** `"Fraude"` **\$1.150/mo** (Ley 21.234; requires `"Cuenta RUT / Vista"`, `"Cuenta Corriente"`, or `"Tarjeta de Crédito"` — excludes `"Cuenta de Ahorro"`), `"Desgravamen"` **\$1.900/mo**, `"Cesantía"` **\$4.500/mo**, `"Vida"` **\$9.500/mo** (\$20M / ~525 UF cover), `"Salud Complementario"` **\$14.000/mo**.

### Other Investments — Cryptocurrencies
- UI implementation: `js/ui-inversiones.js` (`renderInversionesStage`, `renderOtherInvestmentCategoryView`, `openContractOtherInvModal`, `openRedeemOtherInvModal`, `executeRedeemOtherInv`).
- Catalog: `otrasInversionesCatalog.cripto` contains BTC, ETH, SOL, and XRP. Each item stores commission, minimum, expected monthly rate, volatility, redemption days, and icon HTML.
- State: positions remain in `state.otherInvestments` with `categoryId`, `itemTypeId`, current balance, contributed capital, exit penalty, and monthly simulation fields.
- Crypto UI: 2-column cards; right-aligned icon; in-card balance; `"Comprar"` above `"Vender"`; seller disabled when the corresponding position has no balance.
- Redemption: editable CLP amount bounded by `currentBalance`, optional full redemption, exit fee calculation, net payout, destination account/cash, and remaining balance. Confirmation updates `state.cash`, bank accounts, and/or removes/reduces the investment position.

### Other Investments — APV & AFP Cuenta 2
- UI implementation: `js/ui-inversiones.js`; category summaries, radio selection, individual contributions, monthly contribution settings, stop/cancel actions, and HUD totals.
- State: `state.apvAccount` stores regime, multifund, balance, contributed capital, and monthly debit settings. `state.cuenta2Account` stores the same fields except APV regime.
- Contracting starts each account at zero balance. APV defaults to regime A and Fondo C; Cuenta 2 defaults to Fondo C.
- APV contributions use a `$10.000` minimum; Cuenta 2 contributions use `$5.000`. Individual contributions may use cash or a bank account.
- Monthly contribution activation/updates require a valid bank account and respect each product's minimum. Monthly settings can be stopped separately.
- `syncInvestedTotal()` and the Other Investments summary include APV and Cuenta 2 balances.

### Other Investments — Stocks, Index Funds & ETFs
- The stock catalog contains ten anonymized examples with reference prices, whole-share reference lots and minimum outlays. The index category contains five ETF examples and one traditional index mutual fund; all use a simulated minimum total outlay of `$505.650 CLP`, including `$5.650` in reference costs.
- `calculateOtherInvTransactionFee()` returns the configured reference fee at the reference transaction amount. Otherwise the stock-like fee is the greater of `$4.000` or 0.35% of the transaction amount, plus `$750` in exchange rights and 19% VAT, rounded to CLP. The Security mutual-fund fee is a simulator approximation, not an actual administrator tariff; TER and taxes are not periodically deducted.
- Purchases debit the total outlay and create a position with net balance after entry fees. Repeated purchases of the same stock, bond, startup or index fund consolidate by category and item; the shared redemption flow calculates exit fees and transfers net proceeds to cash or a bank account.

### Other Investments — Digital Wallet
- The remunerated wallet is a liquid account in `state.bankAccounts`, opened at zero balance and managed through the shared deposit, withdrawal and closure flows. Legacy wallet investment positions migrate once to the account.
- Daily simulated interest uses the effective daily rate `(1 + annualInterestRate) ** (1 / 365) - 1`, rounded to CLP on the current balance, and records accrued interest and simulated days.

### Corredora — Property Sales and Rentals
- `js/ui-corredora.js` manages owner sale listings (`state.propertyListings`) and rental listings (`state.propertyRentalListings`) independently. The same property may appear in both.
- The catalog supplies eight housing options, reference values at UF `$41,000`, and market rents. Completed sales deduct 2% commission and any linked mortgage before net proceeds are credited.
- Rental listings use simulated tenant matching, monthly rent, 5% brokerage commission and net payment history. Rental history contributes to subsequent mortgage income assessment.
- `state.rentedProperties` represents the user's tenant obligations, including monthly charges and guarantee settlement when a contract ends.

### Credit, Salary History and Financial Movements
- `state.financialMovements` stores dated cash/account changes. The persistent-state proxy detects balance mutations; `withFinancialMovementDetail()` attaches a contextual cause, while `recordFinancialMovement()` records credit-product events not represented as cash transfers.
- `job.salaryPaymentHistory` retains recent net salary records. Mortgage assessment averages up to three recent salary months and net rent receipts: first-mortgage capacity is 33% of salary average; subsequent capacity is 50% of salary and net rent averages less existing mortgage payments.
- Revolving credit daily rates are 0.09% for the credit line and 0.08% for the card, consolidated monthly. Corriente deposits are applied to outstanding line principal and unpaid interest first.
- Consumer credit requires six months' employment tenure, supports amortized terms (12 months by default) and full payoff, and offers optional desgravamen and unemployment insurance. Mortgage credit requires desgravamen and fire/earthquake insurance, with optional unemployment insurance; payments are scheduled monthly against a selected eligible source. Eligibility thresholds are not exposed in the UI.

### Simulation Clock and Persistence
- The simulated calendar advances one day every two seconds while the page is visible/focused. Daily processing accrues wallet, credit-line and card interest. Monthly processing consolidates revolving interest and processes investment/FFMM returns, APV/Cuenta 2 contributions, rent, DAP maturity, premiums, maintenance, salary/tenure updates, mortgage payments and other account/debt events. Manual time-advance controls are removed; renewable DAPs retain the collection action during their grace period.
- Persistent state is restored from the newest timestamped localStorage/sessionStorage backup; hiding or leaving the page forces a save, and restart clears both.

## 3. Session Room ID & Supabase Tables
- **Room ID:** `YYYYMM` + 4-digit code (`1000`–`9999`), e.g. `2026101042`.
- **Tables:** `platon6_finanzas_sesiones`, `platon6_finanzas_respuestas`.

## 4. Content and Language Conventions
- **Neutral language without gender:** All visible UI copy, labels, messages, instructions, validation text, and stored user-facing strings MUST use Spanish language that is neutral, inclusive, and without grammatical gender when gender is not functionally relevant. Prefer neutral formulations that preserve clarity and accessibility; avoid generic masculine or feminine forms when a neutral alternative is natural.
