# Active Use Cases — `educacionFinanciera` (`platon6/sitio-web/educacionFinanciera/index.html`)

## UC-01: Top Bar, Welcome Screen, Configuración & Acerca de
- **Welcome (`#view-welcome`):** Initial landing screen displaying title `"Simulador de decisiones financieras"` and Amartya Sen (2000) quote; clicking `"Finanzas y Bienestar"` in `.topbar` returns here.
- **Top Menu (`#menu-toggle`):** Opens `"Configuración"` (speed selector `1s/2s/3s/5s`, `Activar`/`Detener simulador`, `Reiniciar simulador`) and `"Acerca de"` (app summary, credits `Astutosoft 2026`, `Cerrar` button).

## UC-02: Character Onboarding (3 Tabs)
1. **`Intereses`:** Allocate up to 25 stars across personal interest categories (1–3 scale), accessible from `"Mi perfil"`.
2. **`Preferencias`:** Pick 2 of 4 options each in `"Vivienda"`, `"Trabajo"`, and `"Transporte"`.
3. **`Resumen`:** 2nd-person profile summary + starting financial diagnosis.

## UC-03: `"Mi perfil"` Hub (First Tab on Left)
1. **Wellbeing & Cash Card:** Displays unified `"Bienestar"` (`Preferencias 35 + Intereses 45 + Liquidez 20`, 20 SVG hearts + 11-level dynamic emoji) and `"Dinero Disponible"` (including red `Deuda: $X` when `cashDebt > 0`).
2. **`"Perfil de Inversionista"`:** 5-question flow with manual navigation (`◀ Anterior` / `Siguiente ▶`), answer persistence, and official diagnosis (`"Conservador"`, `"Moderado"`, `"Arriesgado"`, 5–15 pts).
3. **`"Dilemas financieros"`:** Right below `"Perfil de Inversionista"`, opens a 2-column grid of 12 everyday financial dilemmas. Clicking a dilemma opens a `<dialog>` modal with selectable options; chosen answers stay marked and display `Respuesta: ...` on the card grid.
4. **`"Presupuesto Mensual"` (3-Column Table):** Headers for `"Dinero disponible"` and `"Ingreso estimado"`. Columns: `Ítem / Presupuesto / Gasto Real` (10 base items including `Inversiones y Fondo de Reserva`, `Tarjeta bip! + Uber`, `Extras` (`Gastos variables`), automatic estimated/real living expenses, primary vs. investment mortgage routing, and non-mortgage debts) + **`+ Agregar ítem`** button.
5. **`"Patrimonio & Liquidez"` & `"Movimientos de cuentas y efectivo"`:** Real breakdown of cash, `cashDebt`, bank accounts, debts, emergency coverage, and year-filtered financial ledger.
6. **Secret Subview `"Variables del Personaje"` (`secret_summary`):** Clicking top-left icon (`#hub-stage-icon-box`) opens full state audit.

## UC-04: `"Trabajo"` Hub (Job Search, Training & Salary Negotiation)
1. **`"Búsqueda de Trabajo"`:** 2-col catalog of 6 jobs (gross/net salary, cumulative completed-month experience and certified-course requirements). Supports immediate hire (`"Postular"`) or resignation (`"Renunciar"`).
2. **`"Capacitaciones y Certificaciones"`:** 8 courses across 4 areas (`"Nivel Intermedio"` required before `"Nivel Avanzado"`). Related courses grant +10% (Intermedio) or +15% + promotion eligibility (Avanzado).
3. **`"Negociación Salarial y Ascensos"` (Chat Simulator):**
   - If `"Independiente / Freelance"`, informs user has no boss.
   - If employed, opens gender-neutral boss chat (3 random reply variants) to greet, request raise, or request promotion, validating mental/emotional health ($\ge 20$) and completed courses. Blocks repeat requests in same session; resets on exit (`initNegChat()`).
4. **Employment status:** The main view shows role description, estimated monthly income, start date, tenure, performance level and score. Performance affects freelance income, commercial commissions, raises/promotions, and dependent-employment review outcomes.

## UC-05: `"Banco"` Hub (All 8 Sections Active: Accounts, Checking Bundle, Cards, FFMM, DAP & Seguros)
1. **Account Operations (`"Cuenta Ahorro"`, `"Cuenta RUT / Vista"`, `"Cuenta Corriente"`):** Open at `$0` (`"Abrir cuenta"`), modal actions: `"Depositar"`, `"Girar / Transferir"` (with `"Todo el saldo"` button), and `"Cerrar cuenta"` (transfers balance to `"Efectivo"`).
2. **`"Cuenta Corriente"` Multi-Step Salesperson Flow:** Base monthly fee `$14.000/mes` (`$7.000/mes` with 1 add-on; `$0/mes` with both credit line and credit card). Offers `"Línea de Crédito"` (`$500.000` + mandatory `"Seguro de Desgravamen"` `$1.900/mes`) and `"Tarjeta de Crédito"` (`$950.000`) via individual detail/cost confirmation modals, followed by an optional `"Seguro de Fraude"` (`$1.150/mes`, Ley 21.234) offer window. Closing `"Cuenta Corriente"`, `"Línea de Crédito"`, or `"Tarjeta de Crédito"` requires paying off 100% of outstanding debt.
3. **`"Tarjeta de Crédito"` (Single Unified Card):** Free standalone or bundled contracting per Ley 20.555 (SERNAC Financiero), `$950.000` limit, `$6.900/mes` fee (`$0` if zero balance/activity); links automatically if `"Cuenta Corriente"` is opened before or after. Contracting offers optional `"Seguro de Fraude"` (`$1.150/mes`) and `"Seguro de Desgravamen"` (`$1.900/mes`) only if not already contracted; manual `"Registrar compra"` button removed.
4. **`"Fondos Mutuos (FFMM)"`:** Validates CMF Investor Profile (`NCG N° 380 / N° 365`) before first investment and requires an explicit suitability declaration when investing in a higher-risk fund. Offers 3 funds (`Conservador`, `Moderado`, `Arriesgado`) with multiple contributions, monthly share-price simulation (`📈 Simular 1 Mes`), and partial (`\ge $5.000` + minimum stay balance) or full (`100%`) redemptions with a mandatory 2-step confirmation screen and closing share-price variation disclaimers.
5. **`"Depósitos a Plazo (DAP)"`:** Supports multiple simultaneous deposits (`30 días`, `90 días`, `360 días UF`). Locked until maturity with no mid-term switching between *Plazo Fijo* and *Plazo Renovable*. Simulating maturity auto-pays *Plazo Fijo* deposits or opens the legal 3-business-day grace period modal for *Plazo Renovable* deposits (collect vs. auto-renew with compounded interest).

## UC-06: `"Seguros"` Module (Single & Multi-Asset Policies)
1. **Multi-Asset (`"Seguro Automotriz"` & `"Seguro de Vivienda"`):** Insures multiple vehicles/properties individually (`ins_automotriz_${assetId}`, `ins_vivienda_${assetId}`), validating real asset ownership and asset-tier pricing.
2. **Single Policies:** `"Seguro de Fraude"` ($1.150/mo; applies to `"Cuenta RUT / Vista"`, `"Cuenta Corriente"`, and `"Tarjeta de Crédito"`, excluding `"Cuenta de Ahorro"`), `"Desgravamen"` ($1.900/mo), `"Cesantía"` ($4.500/mo), `"Vida"` ($9.500/mo for $20M), `"Salud Complementario"` ($14.000/mo).
3. **Modal Confirmation:** Every hire or cancellation (`"Terminar seguro"`) requires modal confirmation showing insured asset, monthly fee, and coverage.

## UC-07: Criptomonedas in Other Investments
1. The user opens `"Otras Inversiones"` → `"Criptomonedas"` and sees Bitcoin (BTC), Ethereum (ETH), Solana (SOL), and XRP (Ripple) in two columns.
2. Each card shows name, icon, description, exchange commission, minimum amount, current valued balance, `"Comprar"`, and enabled/disabled `"Vender"`.
3. `"Comprar"` opens the investment contract modal and creates an investment position using the selected funding source.
4. `"Vender"` opens the redemption modal for that cryptocurrency. The user may enter a partial amount or select `"Vender todo"`; the modal recalculates fees, net proceeds, and remaining balance.
5. Confirmation transfers the net proceeds to cash or the selected bank account, reduces or removes the corresponding position, and refreshes the crypto cards and HUD.

## UC-08: APV & AFP Cuenta 2 in Other Investments
1. APV contracting selects one tax regime and one AFP multifund using single-choice radio options; Fondo C is selected by default. The account starts with a zero balance.
2. APV account actions separately change regime, change multifund, make an individual contribution, manage the monthly contribution, and cancel the account.
3. AFP Cuenta 2 contracting selects one multifund using radio options; Fondo C is selected by default. The account starts with a zero balance and does not request an APV tax regime.
4. Cuenta 2 account actions separately change multifund, make an individual contribution, manage the monthly contribution, and cancel the account.
5. Individual APV contributions require at least `$10.000`; Cuenta 2 contributions require at least `$5.000`. Both accept cash or an eligible bank account and update balances, contributed capital, and invested totals.
6. Monthly contributions require a valid bank account and minimum monthly amount. Users can update an active amount or stop the monthly contribution using a separate action.

## UC-09: Stocks and Index Funds in Other Investments
1. Stock and index-fund cards display illustrative risk, minimum outlay and transaction costs. Index funds include five ETF examples and one separately identified traditional mutual fund.
2. The index-fund simulator minimum is `$505.650 CLP` total, including `$5.650` reference costs. The mutual-fund transaction fee is an educational approximation, not a quoted administrator tariff.
3. A purchase debits the selected cash or bank source and records the balance after transaction fees. Additional purchases of the same instrument consolidate into its existing position.
4. An owned position offers partial or full sale; the shared modal displays the simulated commission and net proceeds, then credits the chosen destination.

## UC-10: Digital Wallet in Other Investments
1. Opening the remunerated wallet creates a liquid account with zero balance. Deposit, withdrawal and closure use the shared bank-account flows.
2. Simulating a day credits rounded interest on the current balance and updates the accrued-interest and day counters. A legacy wallet investment position is migrated to the account once.

## UC-11: Property Sales and Rentals in "Corredora"
1. The user lists an owned property for sale or rent from the property management views; the same property may have both listing types active.
2. Sale listings allow a custom price and edits while preserving time listed. Simulated evaluations may complete a sale, deduct the 2% commission and outstanding mortgage, then credit net proceeds.
3. Rental listings compare the requested rent with catalog market rent. A matched tenant starts a contract; monthly receipts deduct 5% commission and store net rent history.
4. As a tenant, the user pays rent monthly. Ending a lease returns the guarantee less any simulated damage deduction.

## UC-12: Credit, Property Financing & Financial History
1. Consumer credit applications enforce employment-tenure eligibility and offer amortized monthly payments; users can repay the remaining balance in full.
2. Mortgage eligibility uses up to three recent net salary payments. The first mortgage limit is 33% of average net salary; subsequent limits use 50% of average salary plus net rent, less existing mortgage payments. The user selects an eligible property and funding account for payments.
3. Credit-line and card interest accrue daily at their configured rates and consolidate monthly. A checking-account deposit first covers outstanding credit-line principal and interest.
4. "Movimientos de cuentas y efectivo" lists cash and account transactions with date, contextual detail, expenses, income and account, newest first, with a year filter.

## UC-13: Automatic Simulated Financial Events
1. The simulated calendar advances while the application is visible and focused, pauses in the background, and resumes when the user returns.
2. Daily and monthly processing handles investment returns, wallet interest, rent, premiums, maintenance, credit interest, mortgage payments and term-deposit maturity.
3. Simulation state is persisted in the browser and restored from the most recent valid local/session storage backup; restarting clears both backups.
## UC-14: `"Comercio y Servicios"` Categories
1. The dock opens the renamed `"Comercio y Servicios"` hub.
2. Its catalog displays the existing options plus `"Tienda de Hobbies"`, `"Ropa e implementos deportivos"`, `"Reparaciones del hogar"`, `"Mecánico"`, `"Veterinario"`, and `"Hospital y Urgencia"`.

## UC-15: Unified `"Cuentas e inversiones"` & `"Asesor Financiero"`
1. **`"Cuentas e inversiones"`:** Consolidates all 10 Bank products, 11 Investment instruments, and 3 Corredora options (24 total) into a single hub with 10 filter buttons (`Mostrar todo`, `Cuentas`, `Créditos`, `Seguros`, `Fondos mutuos y depósitos a plazo`, `Bonos y acciones`, `AFP`, `Monedas y Cripto`, `Inmuebles`, `Startup`) plus the `"Mis arriendos"` block when rentals are active. All detail subviews return here on `◀ Volver`.
2. **`"Asesor Financiero"`:** 6th dock tab (right of `"Trabajo"`) offering 6 educational topic buttons (`Regla de 50/30/20`, `“No poner todos los huevos en la misma canasta”`, `Conceptos clave en inversiones`, `Triángulo de la inversión` with SVG diagram, `Perfil de riesgo` with shortcut to Investor Test, and `CAE · Carga Anual Equivalente`), each opening a structured info screen with `◀ Volver`.
