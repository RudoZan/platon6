// ==========================================================================
// COMERCIO Y SERVICIOS: AUTOMOTORA, MECÁNICO Y REPARACIONES DEL HOGAR
// ==========================================================================

const VEHICLE_DAMAGE_LEVELS = {
  none: { id: 'none', label: 'Sin daño', badgeText: 'Sin daño', modifierPct: 0, color: '#047857', bg: '#dcfce7' },
  minor: { id: 'minor', label: 'Daño menor', badgeText: 'Daño menor (-10%)', modifierPct: -0.10, color: '#b45309', bg: '#fef3c7' },
  grave: { id: 'grave', label: 'Daño grave', badgeText: 'Daño grave (-30%)', modifierPct: -0.30, color: '#b91c1c', bg: '#fee2e2' }
};

function getVehicleDamageMeta(damageState) {
  return VEHICLE_DAMAGE_LEVELS[damageState] || VEHICLE_DAMAGE_LEVELS.none;
}

function getVehicleAgeMonths(vehicle) {
  if (!vehicle || !vehicle.purchaseDate || typeof getSimulationMonthIndex !== 'function') return 0;
  const startIdx = getSimulationMonthIndex(vehicle.purchaseDate.year, vehicle.purchaseDate.month);
  const nowIdx = getSimulationMonthIndex();
  return Math.max(0, nowIdx - startIdx);
}

function syncVehicleValuation(vehicle) {
  if (!vehicle || typeof vehicle !== 'object') return 0;
  const catalogRef = (typeof comercioVehiclesCatalog !== 'undefined' && Array.isArray(comercioVehiclesCatalog))
    ? comercioVehiclesCatalog.find(item => item.id === vehicle.catalogId)
    : null;
  if (!Number(vehicle.purchaseValue)) {
    vehicle.purchaseValue = Number(vehicle.value) || Number(catalogRef?.price) || 5000000;
  }
  if (typeof vehicle.isNewAtPurchase !== 'boolean') {
    vehicle.isNewAtPurchase = catalogRef ? Boolean(catalogRef.isNewAtPurchase) : true;
  }
  if (!VEHICLE_DAMAGE_LEVELS[vehicle.damageState]) {
    vehicle.damageState = 'none';
  }

  const ageMonths = getVehicleAgeMonths(vehicle);
  vehicle.usageStatus = (vehicle.isNewAtPurchase && ageMonths < 18) ? 'nuevo' : 'usado';
  vehicle.usageLabel = vehicle.usageStatus === 'nuevo' ? 'Nuevo / Casi nuevo' : 'Usado';

  const monthlyDepRate = vehicle.isNewAtPurchase ? 0.0065 : 0.0040;
  const depreciatedBase = Math.max(
    Math.round(vehicle.purchaseValue * 0.30),
    Math.round(vehicle.purchaseValue * Math.pow(1 - monthlyDepRate, ageMonths))
  );
  vehicle.baseMarketValue = depreciatedBase;

  const damageMeta = getVehicleDamageMeta(vehicle.damageState);
  vehicle.value = Math.max(200000, Math.round(depreciatedBase * (1 + damageMeta.modifierPct)));
  return vehicle.value;
}

function setVehicleDamageState(vehicleId, damageState, repairCost = null) {
  if (!VEHICLE_DAMAGE_LEVELS[damageState]) return false;
  const vehicle = (state.assets.vehicles || []).find(v => v && v.id === vehicleId);
  if (!vehicle) return false;
  vehicle.damageState = damageState;
  if (damageState === 'none') {
    vehicle.pendingRepairCost = 0;
  } else if (Number(repairCost) > 0) {
    vehicle.pendingRepairCost = Math.round(Number(repairCost));
  } else if (!Number(vehicle.pendingRepairCost)) {
    vehicle.pendingRepairCost = damageState === 'grave' ? 1500000 : 300000;
  }
  syncVehicleValuation(vehicle);
  if (typeof updateHUD === 'function') updateHUD();
  return true;
}

function findApplicableVehicleInsurance(vehicle, vehIdx) {
  const insurances = Array.isArray(state.finances.insurances) ? state.finances.insurances : [];
  const policy = insurances.find(ins =>
    ins && ins.type === 'automotriz'
    && (ins.assetId === vehicle.id || ins.assetId === `veh_${vehIdx}` || ins.associatedTo === vehicle.name)
  );
  if (!policy) return null;
  return { policy, label: 'Seguro Automotriz', coveragePct: 0.80 };
}

function processMonthlyComercioVehicles() {
  if (!Array.isArray(state.assets.vehicles)) return;
  state.assets.vehicles.forEach(vehicle => syncVehicleValuation(vehicle));
}

function getComercioPaymentSources() {
  const cash = Math.max(0, Math.round(Number(state.finances.cash) || 0));
  const accounts = (Array.isArray(state.finances.bankAccounts) ? state.finances.bankAccounts : [])
    .filter(a => a && a.type !== 'credit');
  return [
    { id: 'cash', label: `💵 Efectivo ($${cash.toLocaleString('es-CL')})`, balance: cash },
    ...accounts.map(a => ({
      id: a.id,
      label: `${a.icon || '🏦'} ${a.name} ($${Math.round(Number(a.balance) || 0).toLocaleString('es-CL')})`,
      balance: Math.round(Number(a.balance) || 0)
    }))
  ];
}

function debitComercioFundingSource(sourceId, amount, detail) {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (sourceId === 'cash') {
    const available = Math.max(0, Math.round(Number(state.finances.cash) || 0));
    if (available < cost) return { ok: false, error: `Saldo insuficiente en Efectivo ($${available.toLocaleString('es-CL')} disponibles).` };
    withFinancialMovementDetail(detail, () => { state.finances.cash = available - cost; });
    return { ok: true };
  }
  const acc = (state.finances.bankAccounts || []).find(a => a && a.id === sourceId && a.type !== 'credit');
  const spendable = acc && typeof getBankAccountSpendableBalance === 'function'
    ? getBankAccountSpendableBalance(acc.id)
    : (Number(acc?.balance) || 0);
  if (!acc || spendable < cost) {
    return { ok: false, error: 'Saldo insuficiente en la cuenta bancaria seleccionada.' };
  }
  withFinancialMovementDetail(detail, () => {
    if (typeof debitBankAccountWithCreditLine === 'function') {
      debitBankAccountWithCreditLine(acc.id, cost);
    } else {
      acc.balance = Math.max(0, (Number(acc.balance) || 0) - cost);
    }
  });
  return { ok: true };
}

function renderComercioStage(subView = 'main') {
  state.interface.comercioSubView = subView;
  if (subView === 'main') {
    renderHubCentralStage('comercio');
    return;
  }
  if (subView === 'automotora') {
    renderAutomotoraView();
    return;
  }
  if (subView === 'mecanico') {
    renderMecanicoView();
    return;
  }
  if (subView === 'reparaciones') {
    renderReparacionesHogarView();
    return;
  }
  if (subView === 'muebles_electronica') {
    renderMueblesElectronicaView();
    return;
  }
  if (subView === 'hospital') {
    renderHospitalView();
    return;
  }
  if (subView === 'farmacia') {
    renderFarmaciaView();
    return;
  }
  if (subView === 'veterinario') {
    renderVeterinarioView();
  }
}

// ==========================================================================
// 1. AUTOMOTORA
// ==========================================================================
function setAutomotoraFilter(category) {
  state.interface.automotoraFilter = category || 'all';
  renderAutomotoraView();
}

function renderAutomotoraView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Automotora';
  if (subtitleElem) subtitleElem.innerText = 'Compra en efectivo, cuenta bancaria o crédito de consumo';

  const activeFilter = state.interface.automotoraFilter || 'all';
  const filters = [
    { id: 'all', label: 'Mostrar todo' },
    { id: 'city_moto', label: 'City Car o Moto' },
    { id: 'suv_camioneta', label: 'SUV o Camioneta' },
    { id: 'deportivo_lujo', label: 'Deportivo o de lujo' }
  ];

  const ownedVehicles = Array.isArray(state.assets.vehicles) ? state.assets.vehicles : [];
  ownedVehicles.forEach(v => syncVehicleValuation(v));

  const catalog = Array.isArray(comercioVehiclesCatalog) ? comercioVehiclesCatalog : [];
  const visibleCatalog = activeFilter === 'all'
    ? catalog
    : catalog.filter(item => item.category === activeFilter);

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🚗 Automotora</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${ownedVehicles.length ? `
        <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin-bottom:9px;">
          <div style="font-size:.68rem;font-weight:800;color:#0f172a;margin-bottom:6px;">🔑 Tus vehículos actuales (${ownedVehicles.length})</div>
          <div style="display:grid;gap:6px;">
            ${ownedVehicles.map(v => {
              const dmg = getVehicleDamageMeta(v.damageState);
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:6px;padding:6px 8px;">
                  <div style="min-width:0;">
                    <div style="font-size:.64rem;font-weight:800;color:#0f172a;">${v.icon || '🚗'} ${v.name}</div>
                    <div style="font-size:.55rem;color:#475569;">Valor actual: <strong>$${Number(v.value || 0).toLocaleString('es-CL')}</strong> · ${v.usageLabel}</div>
                    ${v.damageState && v.damageState !== 'none'
                      ? `<span style="display:inline-block;margin-top:2px;padding:1px 5px;border-radius:4px;font-size:.52rem;font-weight:700;color:${dmg.color};background:${dmg.bg};">${dmg.badgeText}</span>`
                      : ''}
                  </div>
                  <button type="button" onclick="openAutomotoraSellModal('${v.id}')" style="flex-shrink:0;padding:5px 8px;border:1px solid #047857;border-radius:5px;background:#fff;color:#047857;font-size:.56rem;font-weight:800;cursor:pointer;">Vender</button>
                </div>`;
            }).join('')}
          </div>
        </div>` : ''}

      <div class="inv-filter-bar" role="group" aria-label="Filtrar vehículos">
        ${filters.map(f => `
          <button type="button" class="inv-filter-btn ${activeFilter === f.id ? 'active' : ''}" onclick="setAutomotoraFilter('${f.id}')">${f.label}</button>
        `).join('')}
      </div>

      <div class="hub-grid-2col">
        ${visibleCatalog.map(item => `
          <article style="min-width:0;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:flex-start;gap:6px;">
              <span style="font-size:1.25rem;line-height:1.15;">${item.icon}</span>
              <div style="min-width:0;">
                <div style="font-size:.66rem;font-weight:800;color:#0f172a;line-height:1.2;">${item.name}</div>
                <div style="font-size:.52rem;color:#64748b;">${item.categoryLabel} · ${item.isNewAtPurchase ? 'Nuevo' : 'Usado'}</div>
              </div>
            </div>
            <div style="font-size:.74rem;font-weight:800;color:#0369a1;">$${item.price.toLocaleString('es-CL')}</div>
            <div style="font-size:.55rem;color:#475569;line-height:1.3;">${item.desc}</div>
            <button type="button" onclick="openAutomotoraBuyModal('${item.id}')" style="margin-top:auto;width:100%;padding:6px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.60rem;font-weight:800;cursor:pointer;">Comprar</button>
          </article>
        `).join('')}
      </div>
    </div>`;
}

function getVehicleConsumerCreditEligibility(price) {
  const settings = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo : { monthlyRate: 0.012, terms: [12, 24, 36, 48, 60], minimumTenureMonths: 6 };
  const job = state.work?.currentJob;
  const tenure = typeof getCurrentJobTenureMonths === 'function' ? getCurrentJobTenureMonths(job) : 0;
  if (!job) {
    return { eligible: false, reason: 'Requiere un empleo activo para financiar con crédito de consumo.' };
  }
  if (tenure < (settings.minimumTenureMonths || 6)) {
    return { eligible: false, reason: `Requiere al menos ${settings.minimumTenureMonths || 6} meses de antigüedad.` };
  }
  const existingConsumo = typeof findActiveLoan === 'function' ? findActiveLoan('consumo') : null;
  if (existingConsumo) {
    return { eligible: false, reason: 'Ya tienes un Crédito de Consumo vigente.' };
  }
  return { eligible: true, settings };
}

function openAutomotoraBuyModal(vehicleId) {
  const item = (comercioVehiclesCatalog || []).find(v => v.id === vehicleId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!item || !modalRoot) return;

  const sources = getComercioPaymentSources();
  const creditCheck = getVehicleConsumerCreditEligibility(item.price);
  const terms = creditCheck.settings?.terms || [12, 24, 36, 48, 60];

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:435px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.92rem;">Comprar vehículo</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${item.name} · $${item.price.toLocaleString('es-CL')}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <label for="auto-buy-method" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago</label>
          <select id="auto-buy-method" onchange="updateAutomotoraBuyPreview('${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.68rem;font-weight:700;margin-bottom:9px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            <option value="credito_consumo">💳 Crédito de Consumo (tasa 1,20% mensual)</option>
          </select>

          <div id="auto-buy-credit-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:8px 10px;margin-bottom:9px;font-size:.63rem;">
            ${creditCheck.eligible ? `
              <label for="auto-buy-term" style="display:block;font-weight:700;color:#334155;margin-bottom:4px;">Plazo del crédito</label>
              <select id="auto-buy-term" onchange="updateAutomotoraBuyPreview('${item.id}')" style="width:100%;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:6px;">
                ${terms.map(t => `<option value="${t}" ${t === 36 ? 'selected' : ''}>${t} meses</option>`).join('')}
              </select>
              <div id="auto-buy-credit-summary" style="color:#334155;line-height:1.4;"></div>
            ` : `<div style="color:#b91c1c;font-weight:700;">⚠️ ${creditCheck.reason}</div>`}
          </div>

          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:7px;padding:7px 9px;margin-bottom:9px;font-size:.61rem;color:#0c4a6e;line-height:1.38;">
            <strong>Estado inicial:</strong> ${item.isNewAtPurchase ? 'Nuevo / Casi nuevo (durante los primeros 18 meses, luego pasa a Usado)' : 'Usado'}.
          </div>

          <div id="auto-buy-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>

          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeAutomotoraBuy('${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar compra</button>
          </div>
        </div>
      </div>
    </div>`;
  updateAutomotoraBuyPreview(item.id);
}

function updateAutomotoraBuyPreview(vehicleId) {
  const item = (comercioVehiclesCatalog || []).find(v => v.id === vehicleId);
  if (!item) return;
  const method = document.getElementById('auto-buy-method')?.value || 'cash';
  const creditBox = document.getElementById('auto-buy-credit-box');
  if (creditBox) creditBox.style.display = method === 'credito_consumo' ? 'block' : 'none';
  if (method !== 'credito_consumo') return;
  const summaryEl = document.getElementById('auto-buy-credit-summary');
  if (!summaryEl) return;
  const term = Number(document.getElementById('auto-buy-term')?.value) || 36;
  const rate = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo.monthlyRate : 0.012;
  const installment = typeof calculateLoanInstallment === 'function'
    ? calculateLoanInstallment(item.price, rate, term)
    : Math.ceil(item.price * rate / (1 - Math.pow(1 + rate, -term)));
  const totalCost = installment * term;
  summaryEl.innerHTML = `Cuota mensual estimada: <strong>$${installment.toLocaleString('es-CL')}/mes</strong><br/>Costo total del crédito: <strong>$${totalCost.toLocaleString('es-CL')}</strong> (${term} cuotas)`;
}

function executeAutomotoraBuy(vehicleId) {
  const item = (comercioVehiclesCatalog || []).find(v => v.id === vehicleId);
  if (!item) return;
  const method = document.getElementById('auto-buy-method')?.value || 'cash';
  const errorEl = document.getElementById('auto-buy-error');
  const showError = msg => {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = `⚠️ ${msg}`;
    }
  };

  if (method === 'credito_consumo') {
    const creditCheck = getVehicleConsumerCreditEligibility(item.price);
    if (!creditCheck.eligible) {
      showError(creditCheck.reason);
      return;
    }
    const term = Number(document.getElementById('auto-buy-term')?.value) || 36;
    const rate = creditCheck.settings.monthlyRate || 0.012;
    const installment = typeof calculateLoanInstallment === 'function'
      ? calculateLoanInstallment(item.price, rate, term)
      : Math.ceil(item.price * rate / (1 - Math.pow(1 + rate, -term)));

    if (!Array.isArray(state.finances.debts)) state.finances.debts = [];
    const debtId = `loan_consumo_veh_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.finances.debts.push({
      id: debtId,
      loanType: 'consumo',
      name: `Crédito de Consumo (${item.name})`,
      icon: '💵',
      amount: item.price,
      totalDebt: item.price,
      remainingBalance: item.price,
      monthlyPayment: installment,
      monthlyInterestRate: rate,
      termMonths: term,
      remainingTermMonths: term,
      missedPayments: 0,
      contractedAt: new Date().toISOString()
    });
    if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
    recordFinancialMovement({
      detail: `Compra de vehículo con Crédito de Consumo: ${item.name}`,
      amount: item.price,
      direction: 'expense',
      accountId: debtId,
      accountName: 'Crédito de Consumo'
    });
  } else {
    const debitRes = debitComercioFundingSource(method, item.price, `Compra de vehículo: ${item.name}`);
    if (!debitRes.ok) {
      showError(debitRes.error);
      return;
    }
  }

  if (!Array.isArray(state.assets.vehicles)) state.assets.vehicles = [];
  const purchaseDate = {
    year: Number(state.simulation.year) || 1,
    month: Number(state.simulation.month) || 0,
    day: Number(state.simulation.day) || 1
  };
  const newVehicle = {
    id: `veh_${item.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    catalogId: item.id,
    name: item.name,
    sub: item.categoryLabel,
    category: item.category,
    preferenceIndex: item.preferenceIndex,
    icon: item.icon,
    price: item.insuranceMonthly,
    purchaseValue: item.price,
    baseMarketValue: item.price,
    value: item.price,
    isNewAtPurchase: Boolean(item.isNewAtPurchase),
    usageStatus: item.isNewAtPurchase ? 'nuevo' : 'usado',
    usageLabel: item.isNewAtPurchase ? 'Nuevo / Casi nuevo' : 'Usado',
    damageState: 'none',
    pendingRepairCost: 0,
    purchaseDate
  };
  syncVehicleValuation(newVehicle);
  state.assets.vehicles.push(newVehicle);

  closeBancoModal();
  renderAutomotoraView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    '🚗 Vehículo adquirido',
    `Compraste <strong>${item.name}</strong> por $${item.price.toLocaleString('es-CL')}${method === 'credito_consumo' ? ' financiado con Crédito de Consumo' : ''}. Estado inicial: <strong>${newVehicle.usageLabel}</strong>.`
  );
}

function openAutomotoraSellModal(vehicleId) {
  const vehicle = (state.assets.vehicles || []).find(v => v && v.id === vehicleId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!vehicle || !modalRoot) return;
  syncVehicleValuation(vehicle);
  const sources = getComercioPaymentSources();
  const dmg = getVehicleDamageMeta(vehicle.damageState);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#047857;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#047857 0%,#065f46 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">💸</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Vender vehículo</div>
            <div class="job-modal-subtitle" style="color:#d1fae5;font-size:.66rem;">${vehicle.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:8px 10px;margin-bottom:9px;font-size:.64rem;line-height:1.45;">
            Estado de uso: <strong>${vehicle.usageLabel}</strong><br/>
            Condición mecánica: <strong style="color:${dmg.color};">${dmg.badgeText}</strong><br/>
            Precio de compra de la automotora: <strong style="color:#047857;">$${Number(vehicle.value).toLocaleString('es-CL')}</strong>
          </div>
          <label for="auto-sell-dest" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Abonar dinero en:</label>
          <select id="auto-sell-dest" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:10px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
          </select>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeAutomotoraSell('${vehicle.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#047857;color:#fff;font-weight:800;cursor:pointer;">Confirmar venta</button>
          </div>
        </div>
      </div>
    </div>`;
}

function executeAutomotoraSell(vehicleId) {
  const idx = (state.assets.vehicles || []).findIndex(v => v && v.id === vehicleId);
  if (idx < 0) return;
  const vehicle = state.assets.vehicles[idx];
  syncVehicleValuation(vehicle);
  const amount = Math.max(0, Math.round(Number(vehicle.value) || 0));
  const destId = document.getElementById('auto-sell-dest')?.value || 'cash';

  const doCredit = () => {
    if (destId === 'cash') {
      state.finances.cash = (Number(state.finances.cash) || 0) + amount;
    } else {
      const acc = (state.finances.bankAccounts || []).find(a => a && a.id === destId);
      if (acc && typeof creditBankAccount === 'function') creditBankAccount(acc.id, amount);
      else if (acc) acc.balance = (Number(acc.balance) || 0) + amount;
      else state.finances.cash = (Number(state.finances.cash) || 0) + amount;
    }
  };
  withFinancialMovementDetail(`Venta de vehículo: ${vehicle.name}`, doCredit);

  state.assets.vehicles.splice(idx, 1);
  state.finances.insurances = (state.finances.insurances || []).filter(ins => !(ins.type === 'automotriz' && ins.assetId === vehicle.id));
  closeBancoModal();
  renderAutomotoraView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature('💸 Vehículo vendido', `Vendiste <strong>${vehicle.name}</strong> por $${amount.toLocaleString('es-CL')}.`);
}

// ==========================================================================
// 2. MECÁNICO (REPARACIÓN DE VEHÍCULOS CON DAÑO)
// ==========================================================================
function renderMecanicoView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Mecánico';
  if (subtitleElem) subtitleElem.innerText = 'Reparación de daños menores y graves en tus vehículos';

  const vehicles = Array.isArray(state.assets.vehicles) ? state.assets.vehicles : [];
  vehicles.forEach(v => syncVehicleValuation(v));
  const damagedVehicles = vehicles
    .map((v, idx) => ({ vehicle: v, idx }))
    .filter(({ vehicle }) => vehicle.damageState === 'minor' || vehicle.damageState === 'grave');

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🔧 Taller Mecánico</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${!vehicles.length ? `
        <div style="padding:14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#64748b;font-size:.66rem;">
          No tienes vehículos registrados. Puedes adquirir uno en la <strong>Automotora</strong>.
        </div>
      ` : !damagedVehicles.length ? `
        <div style="padding:14px;border:1px solid #bbf7d0;border-radius:8px;background:#f0fdf4;color:#166534;font-size:.66rem;font-weight:700;">
          ✅ Todos tus vehículos se encuentran en buen estado y sin daños pendientes por reparar.
        </div>
      ` : `
        <div style="display:grid;gap:8px;">
          ${damagedVehicles.map(({ vehicle, idx }) => {
            const dmg = getVehicleDamageMeta(vehicle.damageState);
            const totalCost = Math.max(100000, Math.round(Number(vehicle.pendingRepairCost) || (vehicle.damageState === 'grave' ? 1500000 : 300000)));
            const ins = findApplicableVehicleInsurance(vehicle, idx);
            const covered = ins ? Math.round(totalCost * ins.coveragePct) : 0;
            const netCost = Math.max(0, totalCost - covered);
            return `
              <article style="background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:10px 11px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                  <div>
                    <div style="font-size:.70rem;font-weight:800;color:#0f172a;">${vehicle.icon || '🚗'} ${vehicle.name}</div>
                    <div style="font-size:.56rem;color:#64748b;">${vehicle.usageLabel} · Valor actual: $${Number(vehicle.value).toLocaleString('es-CL')}</div>
                  </div>
                  <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:${dmg.color};background:${dmg.bg};">${dmg.badgeText}</span>
                </div>
                <div style="font-size:.62rem;color:#334155;margin-bottom:8px;line-height:1.4;">
                  Presupuesto taller: <strong>$${totalCost.toLocaleString('es-CL')}</strong>
                  ${ins
                    ? `<br/><span style="color:#047857;font-weight:700;">🛡️ ${ins.label} cubre 80% (-$${covered.toLocaleString('es-CL')}) · Pagas: $${netCost.toLocaleString('es-CL')}</span>`
                    : '<br/><span style="color:#64748b;">Sin Seguro Automotriz activo para este vehículo.</span>'}
                </div>
                <button type="button" onclick="openMecanicoRepairModal('${vehicle.id}', ${idx})" style="width:100%;padding:7px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.64rem;font-weight:800;cursor:pointer;">Reparar vehículo ($${netCost.toLocaleString('es-CL')})</button>
              </article>`;
          }).join('')}
        </div>`}
    </div>`;
}

function openMecanicoRepairModal(vehicleId, vehIdx) {
  const vehicle = (state.assets.vehicles || []).find(v => v && v.id === vehicleId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!vehicle || !modalRoot) return;
  const totalCost = Math.max(100000, Math.round(Number(vehicle.pendingRepairCost) || (vehicle.damageState === 'grave' ? 1500000 : 300000)));
  const ins = findApplicableVehicleInsurance(vehicle, vehIdx);
  const netCost = Math.max(0, totalCost - (ins ? Math.round(totalCost * ins.coveragePct) : 0));
  const sources = getComercioPaymentSources();

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">🔧</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Reparar en Taller Mecánico</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${vehicle.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.4;">
            Total a pagar: <strong>$${netCost.toLocaleString('es-CL')}</strong>${ins ? ` (Seguro Automotriz cubre el 80% de $${totalCost.toLocaleString('es-CL')})` : ''}.<br/>
            Al reparar, el vehículo recupera su valor sin castigo por daño.
          </div>
          <label for="mecanico-source" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Pagar desde:</label>
          <select id="mecanico-source" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
          </select>
          <div id="mecanico-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeMecanicoRepair('${vehicle.id}', ${vehIdx}, ${netCost})" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar reparación</button>
          </div>
        </div>
      </div>
    </div>`;
}

function executeMecanicoRepair(vehicleId, vehIdx, netCost) {
  const vehicle = (state.assets.vehicles || []).find(v => v && v.id === vehicleId);
  if (!vehicle) return;
  const sourceId = document.getElementById('mecanico-source')?.value || 'cash';
  const res = debitComercioFundingSource(sourceId, netCost, `Reparación mecánica: ${vehicle.name}`);
  if (!res.ok) {
    const err = document.getElementById('mecanico-error');
    if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
    return;
  }
  setVehicleDamageState(vehicle.id, 'none', 0);
  closeBancoModal();
  renderMecanicoView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature('✅ Vehículo reparado', `<strong>${vehicle.name}</strong> fue reparado por $${netCost.toLocaleString('es-CL')} y volvió a estado <strong>Sin daño</strong>.`);
}

// ==========================================================================
// 3. REPARACIONES DEL HOGAR (REPARAR DETERIOROS + MEJORAS)
// ==========================================================================
function getPropertyImprovementCost(property, targetState) {
  if (typeof syncPropertyValuation === 'function') syncPropertyValuation(property);
  const baseVal = Math.max(30000000, Number(property.baseMarketValue) || Number(property.value) || 60000000);
  if (targetState === 'leves_mejoras') {
    // Cambiar ventanas: ~3,5% del valor base (plusvalía +5% -> siempre aporta valor neto realista)
    return Math.max(1500000, Math.round((baseVal * 0.035) / 100000) * 100000);
  }
  // Remodelar cocina y baño: ~7% del valor base (plusvalía +10% -> siempre aporta valor neto realista)
  return Math.max(4000000, Math.round((baseVal * 0.07) / 100000) * 100000);
}

function renderReparacionesHogarView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Reparaciones del hogar';
  if (subtitleElem) subtitleElem.innerText = 'Repara deterioros o realiza mejoras que elevan la plusvalía';

  const properties = Array.isArray(state.assets.properties) ? state.assets.properties : [];

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🛠️ Reparaciones del hogar</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${!properties.length ? `
        <div style="padding:14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#64748b;font-size:.66rem;">
          No tienes propiedades propias registradas. Compra una propiedad en <strong>Cuentas e inversiones → Inmuebles</strong> para acceder a reparaciones y mejoras.
        </div>
      ` : `
        <div style="display:grid;gap:8px;">
          ${properties.map((prop, idx) => {
            if (typeof syncPropertyValuation === 'function') syncPropertyValuation(prop);
            const cond = typeof getPropertyConditionMeta === 'function' ? getPropertyConditionMeta(prop.conditionState) : { badgeText: 'Normal', color: '#475569', bg: '#f1f5f9' };
            const isDamaged = prop.conditionState === 'leves_deterioros' || prop.conditionState === 'grandes_deterioros';
            const isGrave = prop.conditionState === 'grandes_deterioros';
            const repairTotal = isGrave ? 2000000 : 500000;
            const ins = isDamaged && typeof findApplicablePropertyInsurance === 'function'
              ? findApplicablePropertyInsurance(prop, idx, isGrave)
              : null;
            const repairNet = Math.max(0, repairTotal - (ins ? Math.round(repairTotal * ins.coveragePct) : 0));
            const windowsCost = getPropertyImprovementCost(prop, 'leves_mejoras');
            const remodelCost = getPropertyImprovementCost(prop, 'grandes_mejoras');
            const canMinorUpgrade = !isDamaged && prop.conditionState === 'normal';
            const canMajorUpgrade = !isDamaged && prop.conditionState !== 'grandes_mejoras';

            return `
              <article style="background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:10px 11px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                  <div>
                    <div style="font-size:.70rem;font-weight:800;color:#0f172a;">${prop.icon || '🏠'} ${prop.name}</div>
                    <div style="font-size:.57rem;color:#475569;">Valor actual: <strong>$${Number(prop.value || 0).toLocaleString('es-CL')}</strong></div>
                  </div>
                  <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:${cond.color};background:${cond.bg};">${cond.badgeText}</span>
                </div>

                <div style="display:flex;flex-direction:column;gap:5px;">
                  ${isDamaged ? `
                    <button type="button" onclick="openHomeWorkModal('${prop.id}', ${idx}, 'repair')" style="width:100%;padding:7px;border:0;border-radius:6px;background:#b45309;color:#fff;font-size:.63rem;font-weight:800;cursor:pointer;">
                      🔧 Reparar ${isGrave ? 'grandes deterioros' : 'leves deterioros'} ($${repairNet.toLocaleString('es-CL')}${ins ? ` con ${ins.label}` : ''}) → Estado Normal
                    </button>
                  ` : ''}

                  ${canMinorUpgrade ? `
                    <button type="button" onclick="openHomeWorkModal('${prop.id}', ${idx}, 'leves_mejoras')" style="width:100%;padding:7px;border:1px solid #0284c7;border-radius:6px;background:#f0f9ff;color:#0369a1;font-size:.63rem;font-weight:800;cursor:pointer;">
                      🪟 Cambiar ventanas ($${windowsCost.toLocaleString('es-CL')}) → Leves mejoras (+5% plusvalía)
                    </button>
                  ` : ''}

                  ${canMajorUpgrade ? `
                    <button type="button" onclick="openHomeWorkModal('${prop.id}', ${idx}, 'grandes_mejoras')" style="width:100%;padding:7px;border:1px solid #047857;border-radius:6px;background:#ecfdf5;color:#047857;font-size:.63rem;font-weight:800;cursor:pointer;">
                      🏡 Remodelar cocina y baño ($${remodelCost.toLocaleString('es-CL')}) → Grandes mejoras (+10% plusvalía)
                    </button>
                  ` : ''}

                  ${prop.conditionState === 'grandes_mejoras' ? `
                    <div style="font-size:.58rem;color:#047857;font-weight:700;padding:4px 0;">✨ Esta propiedad ya cuenta con el nivel máximo de mejoras (+10% de plusvalía).</div>
                  ` : ''}
                </div>
              </article>`;
          }).join('')}
        </div>`}
    </div>`;
}

function openHomeWorkModal(propertyId, propIdx, workType) {
  const prop = (state.assets.properties || []).find(p => p && p.id === propertyId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!prop || !modalRoot) return;
  if (typeof syncPropertyValuation === 'function') syncPropertyValuation(prop);

  let title = '';
  let targetState = 'normal';
  let netCost = 0;
  let noteHtml = '';

  if (workType === 'repair') {
    const isGrave = prop.conditionState === 'grandes_deterioros';
    const totalCost = isGrave ? 2000000 : 500000;
    const ins = typeof findApplicablePropertyInsurance === 'function'
      ? findApplicablePropertyInsurance(prop, propIdx, isGrave)
      : null;
    netCost = Math.max(0, totalCost - (ins ? Math.round(totalCost * ins.coveragePct) : 0));
    title = isGrave ? 'Reparar grandes deterioros' : 'Reparar leves deterioros';
    targetState = 'normal';
    noteHtml = `Costo total: <strong>$${totalCost.toLocaleString('es-CL')}</strong>${ins ? ` · <strong>${ins.label}</strong> cubre 80%, pagas <strong>$${netCost.toLocaleString('es-CL')}</strong>` : ''}. La propiedad volverá a estado <strong>Normal (0%)</strong>.`;
  } else if (workType === 'leves_mejoras') {
    netCost = getPropertyImprovementCost(prop, 'leves_mejoras');
    title = 'Cambiar ventanas (Mejora leve)';
    targetState = 'leves_mejoras';
    const newVal = Math.round((Number(prop.baseMarketValue) || Number(prop.value)) * 1.05);
    noteHtml = `Inversión: <strong>$${netCost.toLocaleString('es-CL')}</strong>. Sube el estado a <strong>Leves mejoras (+5%)</strong> y eleva la tasación estimada a <strong>$${newVal.toLocaleString('es-CL')}</strong>.`;
  } else {
    netCost = getPropertyImprovementCost(prop, 'grandes_mejoras');
    title = 'Remodelar cocina y baño (Mejora grande)';
    targetState = 'grandes_mejoras';
    const newVal = Math.round((Number(prop.baseMarketValue) || Number(prop.value)) * 1.10);
    noteHtml = `Inversión: <strong>$${netCost.toLocaleString('es-CL')}</strong>. Sube el estado a <strong>Grandes mejoras (+10%)</strong> y eleva la tasación estimada a <strong>$${newVal.toLocaleString('es-CL')}</strong>.`;
  }

  const sources = getComercioPaymentSources();
  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:420px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">🛠️</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.90rem;">${title}</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${prop.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.45;">${noteHtml}</div>
          <label for="home-work-source" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Pagar desde:</label>
          <select id="home-work-source" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
          </select>
          <div id="home-work-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeHomeWork('${prop.id}', '${targetState}', ${netCost}, '${title.replace(/'/g, '')}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar ($${netCost.toLocaleString('es-CL')})</button>
          </div>
        </div>
      </div>
    </div>`;
}

function executeHomeWork(propertyId, targetState, netCost, title) {
  const prop = (state.assets.properties || []).find(p => p && p.id === propertyId);
  if (!prop) return;
  const sourceId = document.getElementById('home-work-source')?.value || 'cash';
  const res = debitComercioFundingSource(sourceId, netCost, `${title} — ${prop.name}`);
  if (!res.ok) {
    const err = document.getElementById('home-work-error');
    if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
    return;
  }
  if (typeof setPropertyConditionState === 'function') {
    setPropertyConditionState(prop.id, targetState);
  } else {
    prop.conditionState = targetState;
  }
  closeBancoModal();
  renderReparacionesHogarView();
  if (typeof updateHUD === 'function') updateHUD();
  const cond = typeof getPropertyConditionMeta === 'function' ? getPropertyConditionMeta(targetState) : { badgeText: targetState };
  alertUpcomingBankFeature('🛠️ Obra completada', `<strong>${title}</strong> realizada en <strong>${prop.name}</strong>. Nuevo estado: <strong>${cond.badgeText}</strong> (valor actualizado: $${Number(prop.value || 0).toLocaleString('es-CL')}).`);
}

// ==========================================================================
// 4. MUEBLES Y ELECTRÓNICOS (EFECTIVO, CUENTA, TARJETA DE CRÉDITO O CONSUMO)
// ==========================================================================
function setMueblesFilter(category) {
  state.interface.mueblesFilter = category || 'all';
  renderMueblesElectronicaView();
}

function getCreditCardAvailableLimit() {
  const card = state.finances?.creditCard;
  if (!card) return 0;
  return Math.max(0, Math.floor((Number(card.limit) || 950000) - (Number(card.used) || 0) - (Number(card.accruedInterest) || 0) - (Number(card.currentDayInterest) || 0)));
}

function renderMueblesElectronicaView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Muebles y Electrónicos';
  if (subtitleElem) subtitleElem.innerText = 'Compra en efectivo, cuenta, tarjeta de crédito o crédito de consumo';

  const activeFilter = state.interface.mueblesFilter || 'all';
  const filters = [
    { id: 'all', label: 'Mostrar todo' },
    { id: 'muebles', label: 'Muebles' },
    { id: 'electronica', label: 'Electrónicos' }
  ];

  const catalog = Array.isArray(comercioMueblesElectronicaCatalog) ? comercioMueblesElectronicaCatalog : [];
  const visible = activeFilter === 'all' ? catalog : catalog.filter(i => i.category === activeFilter);
  const ownedGoods = Array.isArray(state.assets.homeGoods) ? state.assets.homeGoods : [];

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🛋️ Muebles y Electrónicos</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${ownedGoods.length ? `
        <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin-bottom:9px;">
          <div style="font-size:.66rem;font-weight:800;color:#0f172a;margin-bottom:5px;">📦 Tus compras (${ownedGoods.length})</div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;">
            ${ownedGoods.map(g => `<span style="padding:2px 6px;border-radius:5px;background:#fff;border:1px solid #cbd5e1;font-size:.54rem;font-weight:700;color:#334155;">${g.icon || '📦'} ${g.name}</span>`).join('')}
          </div>
        </div>` : ''}

      <div class="inv-filter-bar" role="group" aria-label="Filtrar muebles y electrónicos">
        ${filters.map(f => `
          <button type="button" class="inv-filter-btn ${activeFilter === f.id ? 'active' : ''}" onclick="setMueblesFilter('${f.id}')">${f.label}</button>
        `).join('')}
      </div>

      <div class="hub-grid-2col">
        ${visible.map(item => `
          <article style="min-width:0;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:flex-start;gap:6px;">
              <span style="font-size:1.2rem;line-height:1.15;">${item.icon}</span>
              <div style="min-width:0;">
                <div style="font-size:.65rem;font-weight:800;color:#0f172a;line-height:1.2;">${item.group}</div>
                <div style="font-size:.52rem;color:#64748b;">${item.categoryLabel} · <strong>${item.tier}</strong></div>
              </div>
            </div>
            <div style="font-size:.73rem;font-weight:800;color:#0369a1;">$${item.price.toLocaleString('es-CL')}</div>
            <div style="font-size:.55rem;color:#475569;line-height:1.3;">${item.desc}</div>
            <button type="button" onclick="openMueblesBuyModal('${item.id}')" style="margin-top:auto;width:100%;padding:6px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.60rem;font-weight:800;cursor:pointer;">Comprar</button>
          </article>
        `).join('')}
      </div>
    </div>`;
}

function openMueblesBuyModal(itemId) {
  const item = (comercioMueblesElectronicaCatalog || []).find(i => i.id === itemId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!item || !modalRoot) return;

  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);
  const cardAvail = getCreditCardAvailableLimit();
  const minConsumo = typeof creditLoanSettings !== 'undefined' ? (creditLoanSettings.consumo.minimumAmount || 100000) : 100000;
  const allowConsumo = item.price >= minConsumo;
  const creditCheck = allowConsumo ? getVehicleConsumerCreditEligibility(item.price) : { eligible: false, reason: `El Crédito de Consumo requiere un monto mínimo de $${minConsumo.toLocaleString('es-CL')}.` };
  const terms = creditCheck.settings?.terms || [12, 18, 24, 36, 48];

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:430px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.90rem;">${item.group} (${item.tier})</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">Precio: $${item.price.toLocaleString('es-CL')}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.63rem;color:#475569;margin-bottom:8px;">${item.desc}</div>
          <label for="mueb-buy-method" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago</label>
          <select id="mueb-buy-method" onchange="updateMueblesBuyPreview('${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.67rem;font-weight:700;margin-bottom:9px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard
              ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo disponible: $${cardAvail.toLocaleString('es-CL')})</option>`
              : '<option value="tarjeta_credito">💳 Tarjeta de Crédito (No contratada)</option>'}
            <option value="credito_consumo">💵 Crédito de Consumo (tasa 1,20% mensual)</option>
          </select>

          <div id="mueb-buy-card-box" style="display:none;background:#eff6ff;border:1px solid #93c5fd;border-radius:7px;padding:7px 9px;margin-bottom:9px;font-size:.62rem;color:#1e3a8a;line-height:1.4;">
            ${hasCard
              ? `Se cargará <strong>$${item.price.toLocaleString('es-CL')}</strong> al cupo de tu Tarjeta de Crédito (disponible: $${cardAvail.toLocaleString('es-CL')}). Recuerda pagarla desde <strong>Cuentas e inversiones → Tarjeta de Crédito</strong>.`
              : '<span style="color:#b91c1c;font-weight:700;">⚠️ No tienes Tarjeta de Crédito contratada. Puedes solicitarla en Cuentas e inversiones → Tarjeta de Crédito.</span>'}
          </div>

          <div id="mueb-buy-credit-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:8px 10px;margin-bottom:9px;font-size:.63rem;">
            ${creditCheck.eligible ? `
              <label for="mueb-buy-term" style="display:block;font-weight:700;color:#334155;margin-bottom:4px;">Plazo del crédito</label>
              <select id="mueb-buy-term" onchange="updateMueblesBuyPreview('${item.id}')" style="width:100%;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:6px;">
                ${terms.map(t => `<option value="${t}" ${t === 12 ? 'selected' : ''}>${t} meses</option>`).join('')}
              </select>
              <div id="mueb-buy-credit-summary" style="color:#334155;line-height:1.4;"></div>
            ` : `<div style="color:#b91c1c;font-weight:700;">⚠️ ${creditCheck.reason}</div>`}
          </div>

          <div id="mueb-buy-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>

          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeMueblesBuy('${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar compra</button>
          </div>
        </div>
      </div>
    </div>`;
  updateMueblesBuyPreview(item.id);
}

function updateMueblesBuyPreview(itemId) {
  const item = (comercioMueblesElectronicaCatalog || []).find(i => i.id === itemId);
  if (!item) return;
  const method = document.getElementById('mueb-buy-method')?.value || 'cash';
  const cardBox = document.getElementById('mueb-buy-card-box');
  const creditBox = document.getElementById('mueb-buy-credit-box');
  if (cardBox) cardBox.style.display = method === 'tarjeta_credito' ? 'block' : 'none';
  if (creditBox) creditBox.style.display = method === 'credito_consumo' ? 'block' : 'none';
  if (method !== 'credito_consumo') return;
  const summaryEl = document.getElementById('mueb-buy-credit-summary');
  if (!summaryEl) return;
  const term = Number(document.getElementById('mueb-buy-term')?.value) || 12;
  const rate = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo.monthlyRate : 0.012;
  const installment = typeof calculateLoanInstallment === 'function'
    ? calculateLoanInstallment(item.price, rate, term)
    : Math.ceil(item.price * rate / (1 - Math.pow(1 + rate, -term)));
  summaryEl.innerHTML = `Cuota mensual estimada: <strong>$${installment.toLocaleString('es-CL')}/mes</strong><br/>Costo total del crédito: <strong>$${(installment * term).toLocaleString('es-CL')}</strong> (${term} cuotas)`;
}

function executeMueblesBuy(itemId) {
  const item = (comercioMueblesElectronicaCatalog || []).find(i => i.id === itemId);
  if (!item) return;
  const method = document.getElementById('mueb-buy-method')?.value || 'cash';
  const errorEl = document.getElementById('mueb-buy-error');
  const showError = msg => {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = `⚠️ ${msg}`;
    }
  };
  const label = `${item.group} (${item.tier})`;

  if (method === 'tarjeta_credito') {
    const card = state.finances?.creditCard;
    if (!card) {
      showError('No tienes Tarjeta de Crédito contratada.');
      return;
    }
    const available = getCreditCardAvailableLimit();
    if (item.price > available) {
      showError(`El monto supera el cupo disponible de tu Tarjeta de Crédito ($${available.toLocaleString('es-CL')}).`);
      return;
    }
    card.used = (Number(card.used) || 0) + item.price;
    if (!Array.isArray(card.purchases)) card.purchases = [];
    card.purchases.push({
      id: `card_purchase_${Date.now()}`,
      detail: label,
      amount: item.price,
      year: Number(state.simulation.year) || 1,
      month: Number(state.simulation.month) || 0,
      day: Number(state.simulation.day) || 1
    });
    recordFinancialMovement({
      detail: `Compra con Tarjeta de Crédito: ${label}`,
      amount: item.price,
      direction: 'expense',
      accountId: card.id,
      accountName: 'Tarjeta de Crédito'
    });
  } else if (method === 'credito_consumo') {
    const minConsumo = typeof creditLoanSettings !== 'undefined' ? (creditLoanSettings.consumo.minimumAmount || 100000) : 100000;
    if (item.price < minConsumo) {
      showError(`El Crédito de Consumo requiere un monto mínimo de $${minConsumo.toLocaleString('es-CL')}.`);
      return;
    }
    const creditCheck = getVehicleConsumerCreditEligibility(item.price);
    if (!creditCheck.eligible) {
      showError(creditCheck.reason);
      return;
    }
    const term = Number(document.getElementById('mueb-buy-term')?.value) || 12;
    const rate = creditCheck.settings.monthlyRate || 0.012;
    const installment = typeof calculateLoanInstallment === 'function'
      ? calculateLoanInstallment(item.price, rate, term)
      : Math.ceil(item.price * rate / (1 - Math.pow(1 + rate, -term)));
    if (!Array.isArray(state.finances.debts)) state.finances.debts = [];
    const debtId = `loan_consumo_good_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.finances.debts.push({
      id: debtId,
      loanType: 'consumo',
      name: `Crédito de Consumo (${label})`,
      icon: '💵',
      amount: item.price,
      totalDebt: item.price,
      remainingBalance: item.price,
      monthlyPayment: installment,
      monthlyInterestRate: rate,
      termMonths: term,
      remainingTermMonths: term,
      missedPayments: 0,
      contractedAt: new Date().toISOString()
    });
    if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
    recordFinancialMovement({
      detail: `Compra con Crédito de Consumo: ${label}`,
      amount: item.price,
      direction: 'expense',
      accountId: debtId,
      accountName: 'Crédito de Consumo'
    });
  } else {
    const debitRes = debitComercioFundingSource(method, item.price, `Compra: ${label}`);
    if (!debitRes.ok) {
      showError(debitRes.error);
      return;
    }
  }

  if (!Array.isArray(state.assets.homeGoods)) state.assets.homeGoods = [];
  state.assets.homeGoods.push({
    id: `good_${item.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    catalogId: item.id,
    name: label,
    group: item.group,
    tier: item.tier,
    category: item.category,
    icon: item.icon,
    price: item.price,
    paymentMethod: method,
    purchaseDate: {
      year: Number(state.simulation.year) || 1,
      month: Number(state.simulation.month) || 0,
      day: Number(state.simulation.day) || 1
    }
  });

  closeBancoModal();
  renderMueblesElectronicaView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    `${item.icon} Compra realizada`,
    `Adquiriste <strong>${label}</strong> por $${item.price.toLocaleString('es-CL')}.`
  );
}

// ==========================================================================
// 5. ACTIVIDADES (CINE Y TEATRO, RESTAURANT, CONCIERTOS, DEPORTE, VIAJES)
// ==========================================================================
function ensureActivityFinancesArrays() {
  if (!Array.isArray(state.finances.activitySubscriptions)) state.finances.activitySubscriptions = [];
  if (!Array.isArray(state.finances.activityHistory)) state.finances.activityHistory = [];
}

function getGymPlanPricing(monthlyPrice, planType) {
  const base = Math.max(0, Math.round(Number(monthlyPrice) || 0));
  if (planType === 'semestral') {
    const regular = base * 6;
    const total = Math.round(regular * 0.95);
    return { planType: 'semestral', label: 'Semestral (6 meses · -5%)', months: 6, total, regular, savings: regular - total };
  }
  if (planType === 'anual') {
    const regular = base * 12;
    const total = Math.round(regular * 0.85);
    return { planType: 'anual', label: 'Anual (12 meses · -15%)', months: 12, total, regular, savings: regular - total };
  }
  return { planType: 'monthly', label: 'Mensual (cobro cada mes)', months: 1, total: base, regular: base, savings: 0 };
}

function setActividadFilter(sectionId, filterValue) {
  if (!state.interface.actividadFilters || typeof state.interface.actividadFilters !== 'object') {
    state.interface.actividadFilters = {};
  }
  state.interface.actividadFilters[sectionId] = filterValue || 'all';
  renderActividadesStage(sectionId);
}

function renderActividadesStage(sectionId = 'main') {
  state.interface.actividadesSubView = sectionId;
  if (sectionId === 'main') {
    renderHubCentralStage('actividades');
    return;
  }
  if (sectionId === 'celebraciones') {
    renderCelebracionesView();
    return;
  }
  if (sectionId === 'viajes') {
    renderViajesView();
    return;
  }
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog[sectionId] : null;
  const container = document.getElementById('hub-stage-sections');
  if (!sec || !container) return;

  ensureActivityFinancesArrays();
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = sec.title;
  if (subtitleElem) subtitleElem.innerText = sec.subtitle;

  const activeFilter = (state.interface.actividadFilters && state.interface.actividadFilters[sectionId]) || 'all';
  const visibleItems = activeFilter === 'all'
    ? sec.items
    : sec.items.filter(item => item.subtype === activeFilter);
  const activeSubs = sectionId === 'deporte'
    ? state.finances.activitySubscriptions.filter(sub => sub && sub.active)
    : [];
  const activeSubIds = new Set(activeSubs.map(s => s.itemId));

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">${sec.icon} ${sec.title}</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderActividadesStage('main')"><span>◀ Volver</span></button>
      </div>

      ${activeSubs.length ? `
        <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;margin-bottom:9px;">
          <div style="font-size:.66rem;font-weight:800;color:#166534;margin-bottom:5px;">🏋️ Tus planes y membresías activas (${activeSubs.length})</div>
          <div style="display:grid;gap:5px;">
            ${activeSubs.map(sub => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;border:1px solid #bbf7d0;border-radius:6px;padding:6px 8px;">
                <div style="min-width:0;">
                  <div style="font-size:.63rem;font-weight:800;color:#0f172a;">${sub.icon || '🏋️'} ${sub.name}</div>
                  <div style="font-size:.54rem;color:#475569;">
                    ${sub.planType === 'monthly'
                      ? `Plan mensual · $${Number(sub.monthlyPrice).toLocaleString('es-CL')}/mes`
                      : `Plan ${sub.planType === 'anual' ? 'anual (-15%)' : 'semestral (-5%)'} · ${sub.remainingMonths} ${sub.remainingMonths === 1 ? 'mes restante' : 'meses restantes'}`}
                  </div>
                </div>
                <button type="button" onclick="cancelActividadSubscription('${sub.id}')" style="flex-shrink:0;padding:5px 8px;border:1px solid #fca5a5;border-radius:5px;background:#fff5f5;color:#b91c1c;font-size:.55rem;font-weight:800;cursor:pointer;">Cancelar</button>
              </div>
            `).join('')}
          </div>
        </div>` : ''}

      ${Array.isArray(sec.filters) ? `
        <div class="inv-filter-bar" role="group" aria-label="Filtrar ${sec.title}">
          ${sec.filters.map(f => `
            <button type="button" class="inv-filter-btn ${activeFilter === f.id ? 'active' : ''}" onclick="setActividadFilter('${sectionId}', '${f.id}')">${f.label}</button>
          `).join('')}
        </div>` : ''}

      <div class="hub-grid-2col">
        ${visibleItems.map(item => {
          const isSubActive = activeSubIds.has(item.id);
          const priceLabel = item.price === 0
            ? 'Gratuito ($0)'
            : (item.mode === 'monthly' || item.mode === 'gym')
              ? `$${item.price.toLocaleString('es-CL')}/mes`
              : `$${item.price.toLocaleString('es-CL')}`;
          const btnLabel = isSubActive
            ? 'Plan activo'
            : item.price === 0
              ? 'Participar gratis'
              : (item.mode === 'monthly' || item.mode === 'gym')
                ? 'Inscribirme'
                : sectionId === 'viajes'
                  ? 'Reservar viaje'
                  : 'Disfrutar';
          return `
            <article style="min-width:0;background:#fff;border:1.5px solid ${isSubActive ? '#86efac' : '#cbd5e1'};border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;">
              <div style="display:flex;align-items:flex-start;gap:6px;">
                <span style="font-size:1.2rem;line-height:1.15;">${item.icon}</span>
                <div style="min-width:0;">
                  <div style="font-size:.65rem;font-weight:800;color:#0f172a;line-height:1.2;">${item.name}</div>
                  <div style="font-size:.52rem;color:#64748b;">${item.subtype}${item.transport ? ` · <strong style="color:#0369a1;">${item.transport === 'Bus' ? '🚌 En bus' : '✈️ En avión'}</strong>` : ''}</div>
                </div>
              </div>
              <div style="font-size:.72rem;font-weight:800;color:${item.price === 0 ? '#047857' : '#0369a1'};">${priceLabel}</div>
              ${item.supportsPrepaidPlans ? `<div style="font-size:.51rem;color:#047857;font-weight:700;">6m (-5%): $${getGymPlanPricing(item.price, 'semestral').total.toLocaleString('es-CL')} · 12m (-15%): $${getGymPlanPricing(item.price, 'anual').total.toLocaleString('es-CL')}</div>` : ''}
              <div style="font-size:.55rem;color:#475569;line-height:1.3;">${item.desc}</div>
              <button type="button" onclick="openActividadBuyModal('${sectionId}', '${item.id}')" style="margin-top:auto;width:100%;padding:6px;border:0;border-radius:6px;background:${isSubActive ? '#cbd5e1' : '#0369a1'};color:#fff;font-size:.60rem;font-weight:800;cursor:${isSubActive ? 'default' : 'pointer'};" ${isSubActive ? 'disabled' : ''}>${btnLabel}</button>
            </article>`;
        }).join('')}
      </div>
    </div>`;
}

function openActividadBuyModal(sectionId, itemId) {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog[sectionId] : null;
  const item = sec?.items?.find(i => i.id === itemId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!sec || !item || !modalRoot) return;

  if (item.price === 0) {
    ensureActivityFinancesArrays();
    state.finances.activityHistory.push({
      id: `act_${Date.now()}`,
      sectionId,
      itemId: item.id,
      name: item.name,
      amount: 0,
      date: { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 }
    });
    alertUpcomingBankFeature(`${item.icon} ${item.name}`, `Participaste en <strong>${item.name}</strong> sin costo ($0).`);
    return;
  }

  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);
  const cardAvail = getCreditCardAvailableLimit();
  const allowConsumo = Boolean(sec.allowConsumerCredit);
  const creditCheck = allowConsumo ? getVehicleConsumerCreditEligibility(item.price) : { eligible: false, reason: '' };
  const terms = creditCheck.settings?.terms || [12, 18, 24, 36];

  const plan6 = item.supportsPrepaidPlans ? getGymPlanPricing(item.price, 'semestral') : null;
  const plan12 = item.supportsPrepaidPlans ? getGymPlanPricing(item.price, 'anual') : null;

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:430px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.90rem;">${item.name}</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${sec.title} · ${item.subtype}${item.transport ? ` · ${item.transport === 'Bus' ? '🚌 En bus' : '✈️ En avión'}` : ''}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.63rem;color:#475569;margin-bottom:8px;">${item.desc}</div>

          ${item.supportsPrepaidPlans ? `
            <label for="act-plan-select" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Modalidad de pago</label>
            <select id="act-plan-select" onchange="updateActividadBuyPreview('${sectionId}', '${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:9px;">
              <option value="monthly">Mensual — $${item.price.toLocaleString('es-CL')}/mes</option>
              <option value="semestral">6 meses (-5% dto.) — $${plan6.total.toLocaleString('es-CL')} (ahorras $${plan6.savings.toLocaleString('es-CL')})</option>
              <option value="anual">1 año (-15% dto.) — $${plan12.total.toLocaleString('es-CL')} (ahorras $${plan12.savings.toLocaleString('es-CL')})</option>
            </select>
          ` : ''}

          <div id="act-total-box" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:7px 10px;margin-bottom:9px;font-size:.66rem;display:flex;justify-content:space-between;align-items:center;">
            <span style="color:#475569;">Monto a pagar ahora:</span>
            <strong id="act-total-amount" style="color:#0369a1;font-size:.78rem;">$${item.price.toLocaleString('es-CL')}</strong>
          </div>

          <label for="act-buy-method" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago</label>
          <select id="act-buy-method" onchange="updateActividadBuyPreview('${sectionId}', '${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.67rem;font-weight:700;margin-bottom:9px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard
              ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo disponible: $${cardAvail.toLocaleString('es-CL')})</option>`
              : '<option value="tarjeta_credito">💳 Tarjeta de Crédito (No contratada)</option>'}
            ${allowConsumo ? '<option value="credito_consumo">💵 Crédito de Consumo (tasa 1,20% mensual)</option>' : ''}
          </select>

          ${allowConsumo ? `
            <div id="act-credit-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:8px 10px;margin-bottom:9px;font-size:.63rem;">
              ${creditCheck.eligible ? `
                <label for="act-credit-term" style="display:block;font-weight:700;color:#334155;margin-bottom:4px;">Plazo del crédito</label>
                <select id="act-credit-term" onchange="updateActividadBuyPreview('${sectionId}', '${item.id}')" style="width:100%;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:6px;">
                  ${terms.map(t => `<option value="${t}" ${t === 12 ? 'selected' : ''}>${t} meses</option>`).join('')}
                </select>
                <div id="act-credit-summary" style="color:#334155;line-height:1.4;"></div>
              ` : `<div style="color:#b91c1c;font-weight:700;">⚠️ ${creditCheck.reason}</div>`}
            </div>` : ''}

          <div id="act-buy-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>

          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeActividadBuy('${sectionId}', '${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar</button>
          </div>
        </div>
      </div>
    </div>`;
  updateActividadBuyPreview(sectionId, itemId);
}

function updateActividadBuyPreview(sectionId, itemId) {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog[sectionId] : null;
  const item = sec?.items?.find(i => i.id === itemId);
  if (!item) return;

  const planType = item.supportsPrepaidPlans ? (document.getElementById('act-plan-select')?.value || 'monthly') : 'once';
  const total = item.supportsPrepaidPlans ? getGymPlanPricing(item.price, planType).total : item.price;
  const totalEl = document.getElementById('act-total-amount');
  if (totalEl) totalEl.textContent = `$${total.toLocaleString('es-CL')}`;

  const method = document.getElementById('act-buy-method')?.value || 'cash';
  const creditBox = document.getElementById('act-credit-box');
  if (creditBox) creditBox.style.display = method === 'credito_consumo' ? 'block' : 'none';
  if (method === 'credito_consumo') {
    const summaryEl = document.getElementById('act-credit-summary');
    if (summaryEl) {
      const term = Number(document.getElementById('act-credit-term')?.value) || 12;
      const rate = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo.monthlyRate : 0.012;
      const installment = typeof calculateLoanInstallment === 'function'
        ? calculateLoanInstallment(total, rate, term)
        : Math.ceil(total * rate / (1 - Math.pow(1 + rate, -term)));
      summaryEl.innerHTML = `Cuota mensual estimada: <strong>$${installment.toLocaleString('es-CL')}/mes</strong><br/>Costo total del crédito: <strong>$${(installment * term).toLocaleString('es-CL')}</strong> (${term} cuotas)`;
    }
  }
}

function executeActividadBuy(sectionId, itemId) {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog[sectionId] : null;
  const item = sec?.items?.find(i => i.id === itemId);
  if (!sec || !item) return;

  const isRecurringOrGym = item.mode === 'monthly' || item.mode === 'gym';
  const planType = item.supportsPrepaidPlans
    ? (document.getElementById('act-plan-select')?.value || 'monthly')
    : (item.mode === 'monthly' ? 'monthly' : 'once');
  const planInfo = item.supportsPrepaidPlans
    ? getGymPlanPricing(item.price, planType)
    : { planType, label: item.mode === 'monthly' ? 'Mensual' : 'Pago único', months: 1, total: item.price, savings: 0 };

  const total = planInfo.total;
  const method = document.getElementById('act-buy-method')?.value || 'cash';
  const errorEl = document.getElementById('act-buy-error');
  const showError = msg => {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = `⚠️ ${msg}`;
    }
  };
  const movementLabel = `${sec.title}: ${item.name}${item.supportsPrepaidPlans ? ` (${planInfo.label})` : ''}`;

  if (method === 'tarjeta_credito') {
    const card = state.finances?.creditCard;
    if (!card) { showError('No tienes Tarjeta de Crédito contratada.'); return; }
    const avail = getCreditCardAvailableLimit();
    if (total > avail) { showError(`El monto supera el cupo disponible de tu Tarjeta de Crédito ($${avail.toLocaleString('es-CL')}).`); return; }
    card.used = (Number(card.used) || 0) + total;
    if (!Array.isArray(card.purchases)) card.purchases = [];
    card.purchases.push({
      id: `card_purchase_${Date.now()}`,
      detail: movementLabel,
      amount: total,
      year: Number(state.simulation.year) || 1,
      month: Number(state.simulation.month) || 0,
      day: Number(state.simulation.day) || 1
    });
    recordFinancialMovement({
      detail: `Compra con Tarjeta de Crédito: ${movementLabel}`,
      amount: total,
      direction: 'expense',
      accountId: card.id,
      accountName: 'Tarjeta de Crédito'
    });
  } else if (method === 'credito_consumo' && sec.allowConsumerCredit) {
    const creditCheck = getVehicleConsumerCreditEligibility(total);
    if (!creditCheck.eligible) { showError(creditCheck.reason); return; }
    const term = Number(document.getElementById('act-credit-term')?.value) || 12;
    const rate = creditCheck.settings.monthlyRate || 0.012;
    const installment = typeof calculateLoanInstallment === 'function'
      ? calculateLoanInstallment(total, rate, term)
      : Math.ceil(total * rate / (1 - Math.pow(1 + rate, -term)));
    if (!Array.isArray(state.finances.debts)) state.finances.debts = [];
    const debtId = `loan_consumo_viaje_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.finances.debts.push({
      id: debtId,
      loanType: 'consumo',
      name: `Crédito de Consumo (${item.name})`,
      icon: '✈️',
      amount: total,
      totalDebt: total,
      remainingBalance: total,
      monthlyPayment: installment,
      monthlyInterestRate: rate,
      termMonths: term,
      remainingTermMonths: term,
      missedPayments: 0,
      contractedAt: new Date().toISOString()
    });
    if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
    recordFinancialMovement({
      detail: `Compra con Crédito de Consumo: ${movementLabel}`,
      amount: total,
      direction: 'expense',
      accountId: debtId,
      accountName: 'Crédito de Consumo'
    });
  } else {
    const debitRes = debitComercioFundingSource(method, total, movementLabel);
    if (!debitRes.ok) { showError(debitRes.error); return; }
  }

  ensureActivityFinancesArrays();
  if (isRecurringOrGym) {
    state.finances.activitySubscriptions.push({
      id: `sub_${item.id}_${Date.now()}`,
      itemId: item.id,
      sectionId,
      name: item.name,
      icon: item.icon,
      planType,
      monthlyPrice: item.price,
      paidAmount: total,
      remainingMonths: planType === 'anual' ? 12 : planType === 'semestral' ? 6 : null,
      paymentSourceId: method === 'tarjeta_credito' ? 'cash' : method,
      active: true,
      startedAt: { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 }
    });
  } else {
    state.finances.activityHistory.push({
      id: `act_${Date.now()}`,
      sectionId,
      itemId: item.id,
      name: item.name,
      amount: total,
      paymentMethod: method,
      date: { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 }
    });
  }

  closeBancoModal();
  renderActividadesStage(sectionId);
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    `${item.icon} ${isRecurringOrGym ? 'Inscripción activada' : 'Actividad registrada'}`,
    isRecurringOrGym
      ? `Activaste <strong>${item.name}</strong> (${planInfo.label}) por $${total.toLocaleString('es-CL')}${planInfo.savings > 0 ? ` (ahorraste $${planInfo.savings.toLocaleString('es-CL')})` : ''}.`
      : `Disfrutaste de <strong>${item.name}</strong> por $${total.toLocaleString('es-CL')}.`
  );
}

function cancelActividadSubscription(subId) {
  ensureActivityFinancesArrays();
  const idx = state.finances.activitySubscriptions.findIndex(s => s && s.id === subId);
  if (idx < 0) return;
  const sub = state.finances.activitySubscriptions[idx];
  state.finances.activitySubscriptions.splice(idx, 1);
  renderActividadesStage('deporte');
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature('Membresía cancelada', `Se dio de baja tu inscripción en <strong>${sub.name}</strong>.`);
}

function processMonthlyActivitySubscriptions() {
  ensureActivityFinancesArrays();
  const expiredNames = [];
  for (let i = state.finances.activitySubscriptions.length - 1; i >= 0; i -= 1) {
    const sub = state.finances.activitySubscriptions[i];
    if (!sub || !sub.active) continue;
    if (sub.planType === 'monthly') {
      if (typeof payObligatoryExpense === 'function') {
        payObligatoryExpense({
          amount: Number(sub.monthlyPrice) || 0,
          sourceId: sub.paymentSourceId || 'cash',
          detail: `Mensualidad ${sub.name}`
        });
      }
    } else {
      sub.remainingMonths = Math.max(0, (Number(sub.remainingMonths) || 1) - 1);
      if (sub.remainingMonths <= 0) {
        expiredNames.push(sub.name);
        state.finances.activitySubscriptions.splice(i, 1);
      }
    }
  }
  if (expiredNames.length && typeof alertUpcomingBankFeature === 'function') {
    alertUpcomingBankFeature(
      '🏋️ Plan prepagado finalizado',
      `Finalizó el periodo prepagado de: <strong>${expiredNames.join(', ')}</strong>. Puedes renovarlo cuando desees en <strong>Actividades → Deporte y Gimnasio</strong>.`
    );
  }
}

// ==========================================================================
// 6. CELEBRACIONES (DOMICILIO Y SALAS DE EVENTOS CON FECHA, INVITADOS Y EXTRAS)
// ==========================================================================
function calculateCelebracionTotal(item, guests, selectedAddonIds) {
  const base = Math.max(0, Math.round(Number(item?.price) || 0));
  const count = Math.max(1, Math.round(Number(guests) || 1));
  const perPersonUnit = Math.max(0, Math.round(Number(item?.pricePerPerson) || 0));
  const perPersonCost = perPersonUnit * count;
  const addons = Array.isArray(actividadesCatalog?.celebraciones?.addons) ? actividadesCatalog.celebraciones.addons : [];
  let addonsCost = 0;
  const appliedAddons = [];
  if (item?.allowAddons && Array.isArray(selectedAddonIds)) {
    addons.forEach(addon => {
      if (!selectedAddonIds.includes(addon.id)) return;
      const cost = addon.fixedPrice > 0 ? addon.fixedPrice : (addon.pricePerPerson * count);
      addonsCost += cost;
      appliedAddons.push({ id: addon.id, label: addon.label, cost });
    });
  }
  return { base, perPersonCost, addonsCost, total: base + perPersonCost + addonsCost, appliedAddons };
}

function renderCelebracionesView() {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog.celebraciones : null;
  const container = document.getElementById('hub-stage-sections');
  if (!sec || !container) return;

  ensureActivityFinancesArrays();
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = sec.title;
  if (subtitleElem) subtitleElem.innerText = sec.subtitle;

  const booked = state.finances.activityHistory.filter(h => h && h.sectionId === 'celebraciones').slice(-5).reverse();
  const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🎉 Celebraciones</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderActividadesStage('main')"><span>◀ Volver</span></button>
      </div>

      ${booked.length ? `
        <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;margin-bottom:9px;">
          <div style="font-size:.66rem;font-weight:800;color:#166534;margin-bottom:5px;">📅 Celebraciones contratadas (${booked.length})</div>
          <div style="display:grid;gap:5px;">
            ${booked.map(b => `
              <div style="background:#fff;border:1px solid #bbf7d0;border-radius:6px;padding:6px 8px;font-size:.58rem;color:#334155;">
                <div style="font-weight:800;color:#0f172a;">${b.name}</div>
                <div>Fecha: <strong>${b.eventDate ? `${String(b.eventDate.day).padStart(2, '0')} ${monthNames[b.eventDate.month] || ''} Año ${b.eventDate.year}` : 'Por definir'}</strong> · <strong>${b.guests || 1} personas</strong> · Total: <strong style="color:#047857;">$${Number(b.amount || 0).toLocaleString('es-CL')}</strong></div>
                ${Array.isArray(b.addons) && b.addons.length ? `<div style="color:#0369a1;">Extras: ${b.addons.join(', ')}</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>` : ''}

      <div class="hub-grid-2col">
        ${sec.items.map(item => `
          <article style="min-width:0;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:flex-start;gap:6px;">
              <span style="font-size:1.2rem;line-height:1.15;">${item.icon}</span>
              <div style="min-width:0;">
                <div style="font-size:.65rem;font-weight:800;color:#0f172a;line-height:1.2;">${item.name}</div>
                <div style="font-size:.52rem;color:#64748b;">${item.subtype}</div>
              </div>
            </div>
            <div style="font-size:.73rem;font-weight:800;color:#0369a1;">$${item.price.toLocaleString('es-CL')} base${item.pricePerPerson ? ` + $${item.pricePerPerson.toLocaleString('es-CL')}/pers.` : ''}</div>
            ${item.allowAddons ? '<div style="font-size:.51rem;color:#047857;font-weight:700;">✨ Admite Cóctel, Comida y servicio y Música en vivo</div>' : ''}
            <div style="font-size:.55rem;color:#475569;line-height:1.3;">${item.desc}</div>
            <button type="button" onclick="openCelebracionModal('${item.id}')" style="margin-top:auto;width:100%;padding:6px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.60rem;font-weight:800;cursor:pointer;">Contratar / Reservar</button>
          </article>
        `).join('')}
      </div>
    </div>`;
}

function openCelebracionModal(itemId) {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog.celebraciones : null;
  const item = sec?.items?.find(i => i.id === itemId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!sec || !item || !modalRoot) return;

  const curYear = Number(state.simulation?.year) || 1;
  const curMonth = Number(state.simulation?.month) || 0;
  const curDay = Math.min(28, Number(state.simulation?.day) || 1);
  const defaultMonth = (curMonth + 1) % 12;
  const defaultYear = curMonth === 11 ? curYear + 1 : curYear;
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);
  const cardAvail = getCreditCardAvailableLimit();
  const creditCheck = getVehicleConsumerCreditEligibility(item.price);
  const terms = creditCheck.settings?.terms || [12, 18, 24, 36];

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:445px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.88rem;">${item.name}</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.65rem;">Base: $${item.price.toLocaleString('es-CL')} · Máx. ${item.maxGuests} personas</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px;">
            <div>
              <label for="cel-day" style="display:block;font-size:.60rem;font-weight:700;color:#334155;margin-bottom:2px;">Día</label>
              <input id="cel-day" type="number" min="1" max="31" value="${curDay}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;">
            </div>
            <div>
              <label for="cel-month" style="display:block;font-size:.60rem;font-weight:700;color:#334155;margin-bottom:2px;">Mes</label>
              <select id="cel-month" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.64rem;font-weight:700;">
                ${monthNames.map((m, idx) => `<option value="${idx}" ${idx === defaultMonth ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="cel-year" style="display:block;font-size:.60rem;font-weight:700;color:#334155;margin-bottom:2px;">Año</label>
              <input id="cel-year" type="number" min="${curYear}" max="50" value="${defaultYear}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;">
            </div>
          </div>

          <div style="margin-bottom:8px;">
            <label for="cel-guests" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:3px;">Número de personas (1 a ${item.maxGuests})</label>
            <input id="cel-guests" type="number" min="1" max="${item.maxGuests}" value="${item.defaultGuests}" oninput="updateCelebracionPreview('${item.id}')" style="width:100%;box-sizing:border-box;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.68rem;font-weight:800;">
          </div>

          ${item.allowAddons ? `
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:8px 10px;margin-bottom:9px;">
              <div style="font-size:.63rem;font-weight:800;color:#0f172a;margin-bottom:5px;">Servicios adicionales opcionales:</div>
              <div style="display:flex;flex-direction:column;gap:5px;">
                ${sec.addons.map(addon => `
                  <label style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.62rem;color:#334155;cursor:pointer;">
                    <span style="display:flex;align-items:center;gap:6px;">
                      <input type="checkbox" class="cel-addon-chk" value="${addon.id}" onchange="updateCelebracionPreview('${item.id}')">
                      <strong>${addon.label}</strong>
                    </span>
                    <span style="color:#0369a1;font-weight:700;">${addon.fixedPrice > 0 ? `$${addon.fixedPrice.toLocaleString('es-CL')} fijo` : `$${addon.pricePerPerson.toLocaleString('es-CL')}/pers.`}</span>
                  </label>
                `).join('')}
              </div>
            </div>` : ''}

          <div id="cel-price-summary" style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:7px;padding:7px 10px;margin-bottom:9px;font-size:.64rem;color:#0c4a6e;"></div>

          <label for="cel-buy-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago</label>
          <select id="cel-buy-method" onchange="updateCelebracionPreview('${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard
              ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo disponible: $${cardAvail.toLocaleString('es-CL')})</option>`
              : '<option value="tarjeta_credito">💳 Tarjeta de Crédito (No contratada)</option>'}
            <option value="credito_consumo">💵 Crédito de Consumo (tasa 1,20% mensual)</option>
          </select>

          <div id="cel-credit-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:7px 9px;margin-bottom:8px;font-size:.62rem;">
            ${creditCheck.eligible ? `
              <label for="cel-credit-term" style="display:block;font-weight:700;color:#334155;margin-bottom:3px;">Plazo del crédito</label>
              <select id="cel-credit-term" onchange="updateCelebracionPreview('${item.id}')" style="width:100%;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:5px;">
                ${terms.map(t => `<option value="${t}" ${t === 12 ? 'selected' : ''}>${t} meses</option>`).join('')}
              </select>
              <div id="cel-credit-summary" style="color:#334155;"></div>
            ` : `<div style="color:#b91c1c;font-weight:700;">⚠️ ${creditCheck.reason}</div>`}
          </div>

          <div id="cel-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>

          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeCelebracionBooking('${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar reserva</button>
          </div>
        </div>
      </div>
    </div>`;
  updateCelebracionPreview(item.id);
}

function getSelectedCelebracionAddonIds() {
  if (typeof document.querySelectorAll !== 'function') return [];
  return Array.from(document.querySelectorAll('.cel-addon-chk'))
    .filter(el => el && el.checked)
    .map(el => el.value);
}

function updateCelebracionPreview(itemId) {
  const item = actividadesCatalog?.celebraciones?.items?.find(i => i.id === itemId);
  if (!item) return;
  const guests = Math.max(1, Math.min(item.maxGuests, Math.round(Number(document.getElementById('cel-guests')?.value) || item.defaultGuests)));
  const addonIds = getSelectedCelebracionAddonIds();
  const calc = calculateCelebracionTotal(item, guests, addonIds);

  const summaryEl = document.getElementById('cel-price-summary');
  if (summaryEl) {
    const perPersonLine = calc.perPersonCost > 0
      ? `<br/>Adicional por personas (${guests} × $${Number(item.pricePerPerson).toLocaleString('es-CL')}): <strong>$${calc.perPersonCost.toLocaleString('es-CL')}</strong>`
      : '';
    const extrasLine = calc.appliedAddons.length
      ? `<br/>Extras (${guests} pers.): <strong>$${calc.addonsCost.toLocaleString('es-CL')}</strong>`
      : '';
    summaryEl.innerHTML = `Base: <strong>$${calc.base.toLocaleString('es-CL')}</strong>${perPersonLine}${extrasLine}<br/>Total del evento: <strong style="font-size:.76rem;color:#0369a1;">$${calc.total.toLocaleString('es-CL')}</strong>`;
  }

  const method = document.getElementById('cel-buy-method')?.value || 'cash';
  const creditBox = document.getElementById('cel-credit-box');
  if (creditBox) creditBox.style.display = method === 'credito_consumo' ? 'block' : 'none';
  if (method === 'credito_consumo') {
    const cSum = document.getElementById('cel-credit-summary');
    if (cSum) {
      const term = Number(document.getElementById('cel-credit-term')?.value) || 12;
      const rate = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo.monthlyRate : 0.012;
      const installment = typeof calculateLoanInstallment === 'function'
        ? calculateLoanInstallment(calc.total, rate, term)
        : Math.ceil(calc.total * rate / (1 - Math.pow(1 + rate, -term)));
      cSum.innerHTML = `Cuota mensual: <strong>$${installment.toLocaleString('es-CL')}/mes</strong> (${term} cuotas)`;
    }
  }
}

function executeCelebracionBooking(itemId) {
  const item = actividadesCatalog?.celebraciones?.items?.find(i => i.id === itemId);
  if (!item) return;
  const errorEl = document.getElementById('cel-error');
  const showError = msg => {
    if (errorEl) { errorEl.style.display = 'block'; errorEl.textContent = `⚠️ ${msg}`; }
  };

  const guests = Math.round(Number(document.getElementById('cel-guests')?.value) || 0);
  if (guests < 1 || guests > item.maxGuests) {
    showError(`El número de personas debe estar entre 1 y ${item.maxGuests}.`);
    return;
  }

  const year = Math.round(Number(document.getElementById('cel-year')?.value) || 0);
  const month = Math.round(Number(document.getElementById('cel-month')?.value));
  const day = Math.round(Number(document.getElementById('cel-day')?.value) || 0);
  const curYear = Number(state.simulation?.year) || 1;
  const curMonth = Number(state.simulation?.month) || 0;
  const curDay = Number(state.simulation?.day) || 1;
  const isLeap = typeof isSimulationLeapYear === 'function' ? isSimulationLeapYear(year) : false;
  const maxDay = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month] || 30;
  if (!year || month < 0 || month > 11 || day < 1 || day > maxDay) {
    showError('Ingresa una fecha válida para la celebración.');
    return;
  }
  const eventOrd = year * 10000 + month * 100 + day;
  const curOrd = curYear * 10000 + curMonth * 100 + curDay;
  if (eventOrd < curOrd) {
    showError('La fecha de la celebración no puede ser anterior a la fecha actual.');
    return;
  }

  const addonIds = getSelectedCelebracionAddonIds();
  const calc = calculateCelebracionTotal(item, guests, addonIds);
  const method = document.getElementById('cel-buy-method')?.value || 'cash';
  const movementLabel = `Celebración: ${item.name} (${guests} pers.)`;

  if (method === 'tarjeta_credito') {
    const card = state.finances?.creditCard;
    if (!card) { showError('No tienes Tarjeta de Crédito contratada.'); return; }
    const avail = getCreditCardAvailableLimit();
    if (calc.total > avail) { showError(`El monto supera el cupo disponible de tu Tarjeta de Crédito ($${avail.toLocaleString('es-CL')}).`); return; }
    card.used = (Number(card.used) || 0) + calc.total;
    if (!Array.isArray(card.purchases)) card.purchases = [];
    card.purchases.push({ id: `card_purchase_${Date.now()}`, detail: movementLabel, amount: calc.total, year: curYear, month: curMonth, day: curDay });
    recordFinancialMovement({ detail: `Compra con Tarjeta de Crédito: ${movementLabel}`, amount: calc.total, direction: 'expense', accountId: card.id, accountName: 'Tarjeta de Crédito' });
  } else if (method === 'credito_consumo') {
    const minConsumo = typeof creditLoanSettings !== 'undefined' ? (creditLoanSettings.consumo.minimumAmount || 100000) : 100000;
    if (calc.total < minConsumo) { showError(`El Crédito de Consumo requiere al menos $${minConsumo.toLocaleString('es-CL')}.`); return; }
    const creditCheck = getVehicleConsumerCreditEligibility(calc.total);
    if (!creditCheck.eligible) { showError(creditCheck.reason); return; }
    const term = Number(document.getElementById('cel-credit-term')?.value) || 12;
    const rate = creditCheck.settings.monthlyRate || 0.012;
    const installment = typeof calculateLoanInstallment === 'function'
      ? calculateLoanInstallment(calc.total, rate, term)
      : Math.ceil(calc.total * rate / (1 - Math.pow(1 + rate, -term)));
    if (!Array.isArray(state.finances.debts)) state.finances.debts = [];
    const debtId = `loan_consumo_cel_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.finances.debts.push({
      id: debtId, loanType: 'consumo', name: `Crédito de Consumo (${item.name})`, icon: '🎉',
      amount: calc.total, totalDebt: calc.total, remainingBalance: calc.total,
      monthlyPayment: installment, monthlyInterestRate: rate, termMonths: term, remainingTermMonths: term,
      missedPayments: 0, contractedAt: new Date().toISOString()
    });
    if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
    recordFinancialMovement({ detail: `Compra con Crédito de Consumo: ${movementLabel}`, amount: calc.total, direction: 'expense', accountId: debtId, accountName: 'Crédito de Consumo' });
  } else {
    const debitRes = debitComercioFundingSource(method, calc.total, movementLabel);
    if (!debitRes.ok) { showError(debitRes.error); return; }
  }

  ensureActivityFinancesArrays();
  state.finances.activityHistory.push({
    id: `cel_${Date.now()}`,
    sectionId: 'celebraciones',
    itemId: item.id,
    name: item.name,
    guests,
    eventDate: { year, month, day },
    addons: calc.appliedAddons.map(a => a.label),
    amount: calc.total,
    paymentMethod: method
  });

  closeBancoModal();
  renderCelebracionesView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    '🎉 Celebración reservada',
    `Reservaste <strong>${item.name}</strong> para <strong>${guests} personas</strong> por un total de <strong>$${calc.total.toLocaleString('es-CL')}</strong>${calc.appliedAddons.length ? ` (incluye: ${calc.appliedAddons.map(a => a.label).join(', ')})` : ''}.`
  );
}

// ==========================================================================
// 6B. VIAJES Y TURISMO (FECHA, DÍAS 1-15 / 3-15 Y HABITACIÓN ESTÁNDAR O EXCLUSIVA)
// ==========================================================================
function getViajeDurationBounds(item) {
  const isIntl = item?.subtype === 'Internacional';
  return {
    minDays: isIntl ? 3 : 1,
    maxDays: 15,
    defaultDays: isIntl ? 5 : 3
  };
}

function calculateViajeTotal(item, days, roomType = 'estandar') {
  const bounds = getViajeDurationBounds(item);
  const clampedDays = Math.max(bounds.minDays, Math.min(bounds.maxDays, Math.round(Number(days) || bounds.defaultDays)));
  const ticket = Math.max(0, Math.round(Number(item?.ticketPrice ?? item?.price) || 0));
  const isExclusive = roomType === 'exclusiva';
  const nightlyRate = Math.max(0, Math.round(Number(isExclusive ? item?.lodgingExclusive : item?.lodgingStandard) || 0));
  const lodgingTotal = nightlyRate * clampedDays;
  return {
    days: clampedDays,
    ticket,
    roomType: isExclusive ? 'exclusiva' : 'estandar',
    roomLabel: isExclusive ? 'Habitación exclusiva' : 'Habitación estándar',
    nightlyRate,
    lodgingTotal,
    total: ticket + lodgingTotal
  };
}

function renderViajesView() {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog.viajes : null;
  const container = document.getElementById('hub-stage-sections');
  if (!sec || !container) return;

  ensureActivityFinancesArrays();
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = sec.title;
  if (subtitleElem) subtitleElem.innerText = sec.subtitle;

  const activeFilter = (state.interface.actividadFilters && state.interface.actividadFilters.viajes) || 'all';
  const visibleItems = activeFilter === 'all'
    ? sec.items
    : sec.items.filter(item => item.subtype === activeFilter);
  const booked = state.finances.activityHistory.filter(h => h && h.sectionId === 'viajes').slice(-5).reverse();
  const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">✈️ Viajes y Turismo</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderActividadesStage('main')"><span>◀ Volver</span></button>
      </div>

      ${booked.length ? `
        <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;margin-bottom:9px;">
          <div style="font-size:.66rem;font-weight:800;color:#166534;margin-bottom:5px;">📅 Viajes reservados (${booked.length})</div>
          <div style="display:grid;gap:5px;">
            ${booked.map(b => `
              <div style="background:#fff;border:1px solid #bbf7d0;border-radius:6px;padding:6px 8px;font-size:.58rem;color:#334155;">
                <div style="font-weight:800;color:#0f172a;">${b.name} ${b.transport ? `· ${b.transport === 'Bus' ? '🚌 Bus' : '✈️ Avión'}` : ''}</div>
                <div>Salida: <strong>${b.travelDate ? `${String(b.travelDate.day).padStart(2, '0')} ${monthNames[b.travelDate.month] || ''} Año ${b.travelDate.year}` : 'Por definir'}</strong> · <strong>${b.days || 1} ${(b.days || 1) === 1 ? 'día' : 'días'}</strong> · ${b.roomLabel || 'Habitación estándar'} · Total: <strong style="color:#047857;">$${Number(b.amount || 0).toLocaleString('es-CL')}</strong></div>
              </div>
            `).join('')}
          </div>
        </div>` : ''}

      <div class="inv-filter-bar" role="group" aria-label="Filtrar Viajes y Turismo">
        ${sec.filters.map(f => `
          <button type="button" class="inv-filter-btn ${activeFilter === f.id ? 'active' : ''}" onclick="setActividadFilter('viajes', '${f.id}')">${f.label}</button>
        `).join('')}
      </div>

      <div class="hub-grid-2col">
        ${visibleItems.map(item => {
          const bounds = getViajeDurationBounds(item);
          return `
            <article style="min-width:0;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 9px;display:flex;flex-direction:column;gap:4px;">
              <div style="display:flex;align-items:flex-start;gap:6px;">
                <span style="font-size:1.2rem;line-height:1.15;">${item.icon}</span>
                <div style="min-width:0;">
                  <div style="font-size:.65rem;font-weight:800;color:#0f172a;line-height:1.2;">${item.name}</div>
                  <div style="font-size:.52rem;color:#64748b;">${item.subtype} · <strong style="color:#0369a1;">${item.transport === 'Bus' ? '🚌 En bus' : '✈️ En avión'}</strong> · ${bounds.minDays} a ${bounds.maxDays} días</div>
                </div>
              </div>
              <div style="font-size:.64rem;font-weight:800;color:#0369a1;">Pasaje ida y vuelta: $${Number(item.ticketPrice).toLocaleString('es-CL')}</div>
              <div style="font-size:.54rem;color:#334155;line-height:1.3;">
                🛏️ Estándar: <strong>$${Number(item.lodgingStandard).toLocaleString('es-CL')}/noche</strong><br/>
                🌟 Exclusiva: <strong>$${Number(item.lodgingExclusive).toLocaleString('es-CL')}/noche</strong>
              </div>
              <div style="font-size:.54rem;color:#475569;line-height:1.3;">${item.desc}</div>
              <button type="button" onclick="openViajeModal('${item.id}')" style="margin-top:auto;width:100%;padding:6px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.60rem;font-weight:800;cursor:pointer;">Reservar viaje</button>
            </article>`;
        }).join('')}
      </div>
    </div>`;
}

function openViajeModal(itemId) {
  const sec = typeof actividadesCatalog !== 'undefined' ? actividadesCatalog.viajes : null;
  const item = sec?.items?.find(i => i.id === itemId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!sec || !item || !modalRoot) return;

  const bounds = getViajeDurationBounds(item);
  const initialCalc = calculateViajeTotal(item, bounds.defaultDays, 'estandar');
  const curYear = Number(state.simulation?.year) || 1;
  const curMonth = Number(state.simulation?.month) || 0;
  const curDay = Math.min(28, Number(state.simulation?.day) || 1);
  const defaultMonth = (curMonth + 1) % 12;
  const defaultYear = curMonth === 11 ? curYear + 1 : curYear;
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);
  const cardAvail = getCreditCardAvailableLimit();
  const creditCheck = getVehicleConsumerCreditEligibility(initialCalc.total);
  const terms = creditCheck.settings?.terms || [12, 18, 24, 36];

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:445px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;font-size:.88rem;">${item.name}</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.65rem;">${item.subtype} · ${item.transport === 'Bus' ? '🚌 Bus' : '✈️ Avión'} · Pasaje: $${Number(item.ticketPrice).toLocaleString('es-CL')}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.61rem;font-weight:700;color:#334155;margin-bottom:3px;">Fecha de salida</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px;">
            <div>
              <label for="viaje-day" style="display:block;font-size:.58rem;font-weight:700;color:#64748b;margin-bottom:2px;">Día</label>
              <input id="viaje-day" type="number" min="1" max="31" value="${curDay}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;">
            </div>
            <div>
              <label for="viaje-month" style="display:block;font-size:.58rem;font-weight:700;color:#64748b;margin-bottom:2px;">Mes</label>
              <select id="viaje-month" style="width:100%;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.64rem;font-weight:700;">
                ${monthNames.map((m, idx) => `<option value="${idx}" ${idx === defaultMonth ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="viaje-year" style="display:block;font-size:.58rem;font-weight:700;color:#64748b;margin-bottom:2px;">Año</label>
              <input id="viaje-year" type="number" min="${curYear}" max="50" value="${defaultYear}" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;">
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;margin-bottom:9px;">
            <div>
              <label for="viaje-days" style="display:block;font-size:.62rem;font-weight:700;color:#334155;margin-bottom:3px;">Días (${bounds.minDays} a ${bounds.maxDays})</label>
              <input id="viaje-days" type="number" min="${bounds.minDays}" max="${bounds.maxDays}" value="${bounds.defaultDays}" oninput="updateViajePreview('${item.id}')" style="width:100%;box-sizing:border-box;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.68rem;font-weight:800;">
            </div>
            <div>
              <label for="viaje-room" style="display:block;font-size:.62rem;font-weight:700;color:#334155;margin-bottom:3px;">Tipo de habitación</label>
              <select id="viaje-room" onchange="updateViajePreview('${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.64rem;font-weight:700;">
                <option value="estandar">🛏️ Habitación estándar ($${Number(item.lodgingStandard).toLocaleString('es-CL')}/noche)</option>
                <option value="exclusiva">🌟 Habitación exclusiva ($${Number(item.lodgingExclusive).toLocaleString('es-CL')}/noche)</option>
              </select>
            </div>
          </div>

          <div id="viaje-price-summary" style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:7px;padding:7px 10px;margin-bottom:9px;font-size:.64rem;color:#0c4a6e;"></div>

          <label for="viaje-buy-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago</label>
          <select id="viaje-buy-method" onchange="updateViajePreview('${item.id}')" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard
              ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo disponible: $${cardAvail.toLocaleString('es-CL')})</option>`
              : '<option value="tarjeta_credito">💳 Tarjeta de Crédito (No contratada)</option>'}
            <option value="credito_consumo">💵 Crédito de Consumo (tasa 1,20% mensual)</option>
          </select>

          <div id="viaje-credit-box" style="display:none;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;padding:7px 9px;margin-bottom:8px;font-size:.62rem;">
            <div id="viaje-credit-controls">
              <label for="viaje-credit-term" style="display:block;font-weight:700;color:#334155;margin-bottom:3px;">Plazo del crédito</label>
              <select id="viaje-credit-term" onchange="updateViajePreview('${item.id}')" style="width:100%;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:5px;">
                ${terms.map(t => `<option value="${t}" ${t === 12 ? 'selected' : ''}>${t} meses</option>`).join('')}
              </select>
              <div id="viaje-credit-summary" style="color:#334155;"></div>
            </div>
            <div id="viaje-credit-ineligible" style="display:none;color:#b91c1c;font-weight:700;"></div>
          </div>

          <div id="viaje-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>

          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeViajeBooking('${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar reserva</button>
          </div>
        </div>
      </div>
    </div>`;
  updateViajePreview(item.id);
}

function updateViajePreview(itemId) {
  const item = actividadesCatalog?.viajes?.items?.find(i => i.id === itemId);
  if (!item) return;
  const bounds = getViajeDurationBounds(item);
  const rawDays = Number(document.getElementById('viaje-days')?.value);
  const days = Number.isFinite(rawDays) && rawDays > 0 ? Math.max(bounds.minDays, Math.min(bounds.maxDays, Math.round(rawDays))) : bounds.defaultDays;
  const roomType = document.getElementById('viaje-room')?.value === 'exclusiva' ? 'exclusiva' : 'estandar';
  const calc = calculateViajeTotal(item, days, roomType);

  const summaryEl = document.getElementById('viaje-price-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `Pasaje ida y vuelta (${item.transport}): <strong>$${calc.ticket.toLocaleString('es-CL')}</strong><br/>${calc.roomLabel} (${calc.days} ${calc.days === 1 ? 'noche' : 'noches'} × $${calc.nightlyRate.toLocaleString('es-CL')}): <strong>$${calc.lodgingTotal.toLocaleString('es-CL')}</strong><br/>Total del viaje: <strong style="font-size:.76rem;color:#0369a1;">$${calc.total.toLocaleString('es-CL')}</strong>`;
  }

  const method = document.getElementById('viaje-buy-method')?.value || 'cash';
  const creditBox = document.getElementById('viaje-credit-box');
  if (creditBox) creditBox.style.display = method === 'credito_consumo' ? 'block' : 'none';
  if (method === 'credito_consumo') {
    const check = getVehicleConsumerCreditEligibility(calc.total);
    const controlsEl = document.getElementById('viaje-credit-controls');
    const ineligEl = document.getElementById('viaje-credit-ineligible');
    if (check.eligible) {
      if (controlsEl) controlsEl.style.display = 'block';
      if (ineligEl) ineligEl.style.display = 'none';
      const cSum = document.getElementById('viaje-credit-summary');
      if (cSum) {
        const term = Number(document.getElementById('viaje-credit-term')?.value) || 12;
        const rate = typeof creditLoanSettings !== 'undefined' ? creditLoanSettings.consumo.monthlyRate : 0.012;
        const installment = typeof calculateLoanInstallment === 'function'
          ? calculateLoanInstallment(calc.total, rate, term)
          : Math.ceil(calc.total * rate / (1 - Math.pow(1 + rate, -term)));
        cSum.innerHTML = `Cuota mensual: <strong>$${installment.toLocaleString('es-CL')}/mes</strong> (${term} cuotas)`;
      }
    } else {
      if (controlsEl) controlsEl.style.display = 'none';
      if (ineligEl) { ineligEl.style.display = 'block'; ineligEl.textContent = `⚠️ ${check.reason}`; }
    }
  }
}

function executeViajeBooking(itemId) {
  const item = actividadesCatalog?.viajes?.items?.find(i => i.id === itemId);
  if (!item) return;
  const errorEl = document.getElementById('viaje-error');
  const showError = msg => {
    if (errorEl) { errorEl.style.display = 'block'; errorEl.textContent = `⚠️ ${msg}`; }
  };

  const bounds = getViajeDurationBounds(item);
  const days = Math.round(Number(document.getElementById('viaje-days')?.value) || 0);
  if (days < bounds.minDays || days > bounds.maxDays) {
    showError(`Para destinos ${item.subtype === 'Internacional' ? 'internacionales' : 'nacionales'} la duración debe ser entre ${bounds.minDays} y ${bounds.maxDays} días.`);
    return;
  }

  const year = Math.round(Number(document.getElementById('viaje-year')?.value) || 0);
  const month = Math.round(Number(document.getElementById('viaje-month')?.value));
  const day = Math.round(Number(document.getElementById('viaje-day')?.value) || 0);
  const curYear = Number(state.simulation?.year) || 1;
  const curMonth = Number(state.simulation?.month) || 0;
  const curDay = Number(state.simulation?.day) || 1;
  const isLeap = typeof isSimulationLeapYear === 'function' ? isSimulationLeapYear(year) : false;
  const maxDay = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month] || 30;
  if (!year || month < 0 || month > 11 || day < 1 || day > maxDay) {
    showError('Ingresa una fecha válida para el viaje.');
    return;
  }
  const travelOrd = year * 10000 + month * 100 + day;
  const curOrd = curYear * 10000 + curMonth * 100 + curDay;
  if (travelOrd < curOrd) {
    showError('La fecha de salida no puede ser anterior a la fecha actual.');
    return;
  }

  const roomType = document.getElementById('viaje-room')?.value === 'exclusiva' ? 'exclusiva' : 'estandar';
  const calc = calculateViajeTotal(item, days, roomType);
  const method = document.getElementById('viaje-buy-method')?.value || 'cash';
  const movementLabel = `Viaje: ${item.name} (${calc.days} ${calc.days === 1 ? 'día' : 'días'} · ${calc.roomLabel})`;

  if (method === 'tarjeta_credito') {
    const card = state.finances?.creditCard;
    if (!card) { showError('No tienes Tarjeta de Crédito contratada.'); return; }
    const avail = getCreditCardAvailableLimit();
    if (calc.total > avail) { showError(`El monto supera el cupo disponible de tu Tarjeta de Crédito ($${avail.toLocaleString('es-CL')}).`); return; }
    card.used = (Number(card.used) || 0) + calc.total;
    if (!Array.isArray(card.purchases)) card.purchases = [];
    card.purchases.push({ id: `card_purchase_${Date.now()}`, detail: movementLabel, amount: calc.total, year: curYear, month: curMonth, day: curDay });
    recordFinancialMovement({ detail: `Compra con Tarjeta de Crédito: ${movementLabel}`, amount: calc.total, direction: 'expense', accountId: card.id, accountName: 'Tarjeta de Crédito' });
  } else if (method === 'credito_consumo') {
    const minConsumo = typeof creditLoanSettings !== 'undefined' ? (creditLoanSettings.consumo.minimumAmount || 100000) : 100000;
    if (calc.total < minConsumo) { showError(`El Crédito de Consumo requiere al menos $${minConsumo.toLocaleString('es-CL')}.`); return; }
    const creditCheck = getVehicleConsumerCreditEligibility(calc.total);
    if (!creditCheck.eligible) { showError(creditCheck.reason); return; }
    const term = Number(document.getElementById('viaje-credit-term')?.value) || 12;
    const rate = creditCheck.settings.monthlyRate || 0.012;
    const installment = typeof calculateLoanInstallment === 'function'
      ? calculateLoanInstallment(calc.total, rate, term)
      : Math.ceil(calc.total * rate / (1 - Math.pow(1 + rate, -term)));
    if (!Array.isArray(state.finances.debts)) state.finances.debts = [];
    const debtId = `loan_consumo_viaje_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.finances.debts.push({
      id: debtId, loanType: 'consumo', name: `Crédito de Consumo (${item.name})`, icon: item.icon || '✈️',
      amount: calc.total, totalDebt: calc.total, remainingBalance: calc.total,
      monthlyPayment: installment, monthlyInterestRate: rate, termMonths: term, remainingTermMonths: term,
      missedPayments: 0, contractedAt: new Date().toISOString()
    });
    if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
    recordFinancialMovement({ detail: `Compra con Crédito de Consumo: ${movementLabel}`, amount: calc.total, direction: 'expense', accountId: debtId, accountName: 'Crédito de Consumo' });
  } else {
    const debitRes = debitComercioFundingSource(method, calc.total, movementLabel);
    if (!debitRes.ok) { showError(debitRes.error); return; }
  }

  ensureActivityFinancesArrays();
  state.finances.activityHistory.push({
    id: `viaje_${Date.now()}`,
    sectionId: 'viajes',
    itemId: item.id,
    name: item.name,
    transport: item.transport,
    travelDate: { year, month, day },
    days: calc.days,
    roomType: calc.roomType,
    roomLabel: calc.roomLabel,
    ticketPrice: calc.ticket,
    lodgingTotal: calc.lodgingTotal,
    amount: calc.total,
    paymentMethod: method
  });

  const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  closeBancoModal();
  renderViajesView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    `${item.icon || '✈️'} Viaje reservado`,
    `Reservaste <strong>${item.name}</strong> (${item.transport === 'Bus' ? '🚌 En bus' : '✈️ En avión'}) con salida el <strong>${String(day).padStart(2, '0')} ${monthNames[month] || ''} Año ${year}</strong> por <strong>${calc.days} ${calc.days === 1 ? 'día' : 'días'}</strong> en <strong>${calc.roomLabel}</strong>. Total pagado: <strong>$${calc.total.toLocaleString('es-CL')}</strong>.`
  );
}

// ==========================================================================
// 7. HOSPITAL Y URGENCIA + FARMACIA + RECUPERACIÓN DIARIA DE BIENESTAR
// ==========================================================================
function ensureHealthConditionsArray() {
  if (!state.wellbeing || typeof state.wellbeing !== 'object') return [];
  if (!Array.isArray(state.wellbeing.healthConditions)) state.wellbeing.healthConditions = [];
  return state.wellbeing.healthConditions;
}

function hasUserSaludInsurance() {
  if (typeof hasActiveSaludInsurance === 'function') return hasActiveSaludInsurance();
  const insurances = Array.isArray(state.finances?.insurances) ? state.finances.insurances : [];
  return insurances.some(i => i && (i.type === 'salud' || i.id === 'salud'));
}

function payHealthExpenseWithMethod(method, amount, detail) {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (cost <= 0) return { ok: true };
  if (method === 'tarjeta_credito') {
    const card = state.finances?.creditCard;
    if (!card) return { ok: false, error: 'No tienes Tarjeta de Crédito contratada.' };
    const avail = getCreditCardAvailableLimit();
    if (cost > avail) return { ok: false, error: `Supera el cupo disponible de tu Tarjeta de Crédito ($${avail.toLocaleString('es-CL')}).` };
    card.used = (Number(card.used) || 0) + cost;
    if (!Array.isArray(card.purchases)) card.purchases = [];
    card.purchases.push({
      id: `card_purchase_${Date.now()}`,
      detail,
      amount: cost,
      year: Number(state.simulation?.year) || 1,
      month: Number(state.simulation?.month) || 0,
      day: Number(state.simulation?.day) || 1
    });
    recordFinancialMovement({
      detail: `Compra con Tarjeta de Crédito: ${detail}`,
      amount: cost,
      direction: 'expense',
      accountId: card.id,
      accountName: 'Tarjeta de Crédito'
    });
    return { ok: true };
  }
  return debitComercioFundingSource(method, cost, detail);
}

function attendHealthConditionFromEvent(conditionId) {
  const sourceId = document.getElementById('random-event-source-select')?.value || 'cash';
  const result = attendHealthCondition(conditionId, sourceId, false);
  if (!result.ok) {
    alertUpcomingBankFeature('⚠️ No se pudo procesar el pago', `${result.error} Puedes atenderte más adelante en <strong>Comercio y Servicios → Hospital y Urgencia</strong>.`);
  }
}

function attendHealthCondition(conditionId, sourceId = 'cash', refreshHospital = false) {
  const list = ensureHealthConditionsArray();
  const idx = list.findIndex(c => c && c.id === conditionId && c.status === 'pending_hospital');
  if (idx < 0) return { ok: false, error: 'No se encontró esta molestia pendiente.' };
  const condition = list[idx];
  const hasSalud = hasUserSaludInsurance();
  const netCost = hasSalud ? Math.round(condition.hospitalCost * 0.10) : condition.hospitalCost;

  const payRes = payHealthExpenseWithMethod(
    sourceId,
    netCost,
    `Atención médica (${condition.label})${hasSalud ? ' — 10% con Seguro de Salud' : ''}`
  );
  if (!payRes.ok) return payRes;

  closeBancoModal();

  if (!condition.needsMedicine) {
    list.splice(idx, 1);
    if (refreshHospital) renderHospitalView();
    if (typeof updateHUD === 'function') updateHUD();
    alertUpcomingBankFeature(
      '✅ Atención médica exitosa',
      `Te atendieron por <strong>${condition.label}</strong> (pagaste $${netCost.toLocaleString('es-CL')}${hasSalud ? ` de $${condition.hospitalCost.toLocaleString('es-CL')} gracias a tu Seguro de Salud` : ''}). ¡Te mejoraste de inmediato y recuperaste tu bienestar!`
    );
    return { ok: true, curedImmediately: true };
  }

  condition.status = 'pending_pharmacy';
  const covPct = Math.round((Number(condition.medicineInsuranceCoveragePct) || 0.5) * 100);
  const netMed = hasSalud ? Math.round(condition.medicineCost * (1 - (Number(condition.medicineInsuranceCoveragePct) || 0.5))) : condition.medicineCost;
  if (refreshHospital) renderHospitalView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    '💊 Receta médica emitida',
    `Te atendieron por <strong>${condition.label}</strong> (pagaste $${netCost.toLocaleString('es-CL')}). El equipo médico te entregó una receta: debes ir a <strong>Comercio y Servicios → Farmacia</strong> para comprar el medicamento ($${condition.medicineCost.toLocaleString('es-CL')}${hasSalud ? `; tu Seguro de Salud cubre ${covPct}% → pagas $${netMed.toLocaleString('es-CL')}` : ''}). Una vez comprado, recuperarás <strong>+1 punto de bienestar por día</strong>.`
  );
  return { ok: true, curedImmediately: false };
}

function renderHospitalView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Hospital y Urgencia';
  if (subtitleElem) subtitleElem.innerText = 'Atención médica para molestias leves o graves de salud';

  const list = ensureHealthConditionsArray();
  const pendingHospital = list.filter(c => c && c.status === 'pending_hospital');
  const pendingPharmacy = list.filter(c => c && c.status === 'pending_pharmacy');
  const recovering = list.filter(c => c && c.status === 'recovering');
  const hasSalud = hasUserSaludInsurance();

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">🏥 Hospital y Urgencia</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${!pendingHospital.length ? `
        <div style="padding:14px;border:1px solid #bbf7d0;border-radius:8px;background:#f0fdf4;color:#166534;font-size:.66rem;font-weight:700;margin-bottom:8px;">
          ✅ No tienes molestias de salud pendientes de atención médica.
        </div>
      ` : `
        <div style="display:grid;gap:8px;margin-bottom:9px;">
          ${pendingHospital.map(c => {
            const netCost = hasSalud ? Math.round(c.hospitalCost * 0.10) : c.hospitalCost;
            const isGrave = c.severity === 'grave';
            return `
              <article style="background:#fff;border:1.5px solid ${isGrave ? '#fca5a5' : '#fcd34d'};border-radius:8px;padding:10px 11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
                  <strong style="font-size:.70rem;color:#0f172a;">${isGrave ? '🚑' : '🤒'} ${c.label}</strong>
                  <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:${isGrave ? '#b91c1c' : '#b45309'};background:${isGrave ? '#fee2e2' : '#fef3c7'};">Bienestar -${c.currentPenalty} pts</span>
                </div>
                <div style="font-size:.62rem;color:#334155;line-height:1.4;margin-bottom:8px;">
                  Valor atención: <strong>$${c.hospitalCost.toLocaleString('es-CL')}</strong>
                  ${hasSalud
                    ? `<br/><span style="color:#047857;font-weight:700;">🛡️ Seguro de Salud activo (cubre 90%): pagas $${netCost.toLocaleString('es-CL')}</span>`
                    : '<br/><span style="color:#64748b;">Sin Seguro de Salud Complementario (pagas 100%).</span>'}
                </div>
                <button type="button" onclick="openHospitalAttendModal('${c.id}')" style="width:100%;padding:7px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.64rem;font-weight:800;cursor:pointer;">Atenderme ahora ($${netCost.toLocaleString('es-CL')})</button>
              </article>`;
          }).join('')}
        </div>`}

      ${pendingPharmacy.length ? `
        <div style="padding:9px 11px;border:1px solid #93c5fd;border-radius:8px;background:#eff6ff;color:#1e3a8a;font-size:.62rem;margin-bottom:8px;">
          💊 Tienes <strong>${pendingPharmacy.length}</strong> ${pendingPharmacy.length === 1 ? 'receta pendiente' : 'recetas pendientes'} por comprar en <strong>Farmacia</strong>.
          <button type="button" onclick="renderComercioStage('farmacia')" style="margin-left:6px;padding:3px 7px;border:0;border-radius:5px;background:#0284c7;color:#fff;font-size:.58rem;font-weight:800;cursor:pointer;">Ir a Farmacia</button>
        </div>` : ''}

      ${recovering.length ? `
        <div style="padding:9px 11px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:.62rem;">
          ${recovering.map(r => `<div>🌱 <strong>${r.label}:</strong> en recuperación (+1 bienestar/día · faltan ${r.currentPenalty} ${r.currentPenalty === 1 ? 'día' : 'días'}).</div>`).join('')}
        </div>` : ''}
    </div>`;
}

function openHospitalAttendModal(conditionId) {
  const condition = ensureHealthConditionsArray().find(c => c && c.id === conditionId && c.status === 'pending_hospital');
  const modalRoot = document.getElementById('banco-modal-root');
  if (!condition || !modalRoot) return;
  const hasSalud = hasUserSaludInsurance();
  const netCost = hasSalud ? Math.round(condition.hospitalCost * 0.10) : condition.hospitalCost;
  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">🏥</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Atención en Hospital</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${condition.label}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.4;">
            Total a pagar: <strong>$${netCost.toLocaleString('es-CL')}</strong>${hasSalud ? ` (10% por Seguro de Salud sobre $${condition.hospitalCost.toLocaleString('es-CL')})` : ''}.
          </div>
          <label for="hosp-pay-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago:</label>
          <select id="hosp-pay-method" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo: $${getCreditCardAvailableLimit().toLocaleString('es-CL')})</option>` : ''}
          </select>
          <div id="hosp-pay-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="confirmHospitalAttend('${condition.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar atención</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmHospitalAttend(conditionId) {
  const method = document.getElementById('hosp-pay-method')?.value || 'cash';
  const res = attendHealthCondition(conditionId, method, true);
  if (!res.ok) {
    const err = document.getElementById('hosp-pay-error');
    if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
  }
}

function renderFarmaciaView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Farmacia';
  if (subtitleElem) subtitleElem.innerText = 'Compra de medicamentos recetados para iniciar recuperación';

  const list = ensureHealthConditionsArray();
  const pendingPharmacy = list.filter(c => c && c.status === 'pending_pharmacy');
  const recovering = list.filter(c => c && c.status === 'recovering');
  const hasSalud = hasUserSaludInsurance();

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">💊 Farmacia</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      ${!pendingPharmacy.length ? `
        <div style="padding:14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#64748b;font-size:.66rem;margin-bottom:8px;">
          No tienes recetas médicas pendientes por comprar.
        </div>
      ` : `
        <div style="display:grid;gap:8px;margin-bottom:9px;">
          ${pendingPharmacy.map(c => {
            const covPct = Math.round((Number(c.medicineInsuranceCoveragePct) || 0.5) * 100);
            const netCost = hasSalud ? Math.round(c.medicineCost * (1 - (Number(c.medicineInsuranceCoveragePct) || 0.5))) : c.medicineCost;
            return `
              <article style="background:#fff;border:1.5px solid #93c5fd;border-radius:8px;padding:10px 11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
                  <strong style="font-size:.70rem;color:#0f172a;">💊 Receta · ${c.label}</strong>
                  <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:#b91c1c;background:#fee2e2;">Bienestar -${c.currentPenalty} pts</span>
                </div>
                <div style="font-size:.62rem;color:#334155;line-height:1.4;margin-bottom:8px;">
                  Precio medicamento: <strong>$${c.medicineCost.toLocaleString('es-CL')}</strong>
                  ${hasSalud
                    ? `<br/><span style="color:#047857;font-weight:700;">🛡️ Seguro de Salud cubre ${covPct}% → Pagas: $${netCost.toLocaleString('es-CL')}</span>`
                    : '<br/><span style="color:#64748b;">Sin Seguro de Salud Complementario (pagas 100%).</span>'}
                  <br/><span style="color:#0369a1;">Al comprarlo, recuperas +1 punto de bienestar por día (${c.currentPenalty} días).</span>
                </div>
                <button type="button" onclick="openFarmaciaBuyModal('${c.id}')" style="width:100%;padding:7px;border:0;border-radius:6px;background:#047857;color:#fff;font-size:.64rem;font-weight:800;cursor:pointer;">Comprar medicamento ($${netCost.toLocaleString('es-CL')})</button>
              </article>`;
          }).join('')}
        </div>`}

      ${recovering.length ? `
        <div style="padding:9px 11px;border:1px solid #a7f3d0;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:.62rem;">
          ${recovering.map(r => `<div>🌱 <strong>${r.label}:</strong> tratamiento en curso (+1 bienestar/día · faltan ${r.currentPenalty} ${r.currentPenalty === 1 ? 'día' : 'días'}).</div>`).join('')}
        </div>` : ''}
    </div>`;
}

function openFarmaciaBuyModal(conditionId) {
  const condition = ensureHealthConditionsArray().find(c => c && c.id === conditionId && c.status === 'pending_pharmacy');
  const modalRoot = document.getElementById('banco-modal-root');
  if (!condition || !modalRoot) return;
  const hasSalud = hasUserSaludInsurance();
  const covPct = Math.round((Number(condition.medicineInsuranceCoveragePct) || 0.5) * 100);
  const netCost = hasSalud ? Math.round(condition.medicineCost * (1 - (Number(condition.medicineInsuranceCoveragePct) || 0.5))) : condition.medicineCost;
  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#047857;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#047857 0%,#065f46 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">💊</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Comprar medicamento</div>
            <div class="job-modal-subtitle" style="color:#d1fae5;font-size:.66rem;">Receta por ${condition.label}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.4;">
            Total a pagar: <strong>$${netCost.toLocaleString('es-CL')}</strong>${hasSalud ? ` (Seguro de Salud cubre ${covPct}% de $${condition.medicineCost.toLocaleString('es-CL')})` : ''}.<br/>
            Una vez comprado, recuperarás <strong>+1 punto de bienestar por día</strong>.
          </div>
          ${netCost > 0 ? `
            <label for="farm-pay-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago:</label>
            <select id="farm-pay-method" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
              ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
              ${hasCard ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo: $${getCreditCardAvailableLimit().toLocaleString('es-CL')})</option>` : ''}
            </select>
          ` : ''}
          <div id="farm-pay-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="executeBuyHealthMedicine('${condition.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#047857;color:#fff;font-weight:800;cursor:pointer;">Confirmar compra</button>
          </div>
        </div>
      </div>
    </div>`;
}

function executeBuyHealthMedicine(conditionId) {
  const list = ensureHealthConditionsArray();
  const condition = list.find(c => c && c.id === conditionId && c.status === 'pending_pharmacy');
  if (!condition) return;
  const hasSalud = hasUserSaludInsurance();
  const covPct = Number(condition.medicineInsuranceCoveragePct) || 0.5;
  const netCost = hasSalud ? Math.round(condition.medicineCost * (1 - covPct)) : condition.medicineCost;
  const method = document.getElementById('farm-pay-method')?.value || 'cash';

  if (netCost > 0) {
    const res = payHealthExpenseWithMethod(
      method,
      netCost,
      `Medicamento recetado (${condition.label})${hasSalud ? ` — cobertura ${Math.round(covPct * 100)}%` : ''}`
    );
    if (!res.ok) {
      const err = document.getElementById('farm-pay-error');
      if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
      return;
    }
  }

  condition.status = 'recovering';
  closeBancoModal();
  renderFarmaciaView();
  if (typeof updateHUD === 'function') updateHUD();
  alertUpcomingBankFeature(
    '💊 Medicamento adquirido',
    `Compraste el medicamento para <strong>${condition.label}</strong>${netCost === 0 ? ' ($0, cubierto 100% por tu Seguro de Salud)' : ` por $${netCost.toLocaleString('es-CL')}`}. Recuperarás <strong>+1 punto de bienestar por día</strong> (${condition.currentPenalty} días para recuperación completa).`
  );
}

function processDailyHealthRecovery() {
  const list = ensureHealthConditionsArray();
  let changed = false;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const c = list[i];
    if (!c || c.status !== 'recovering') continue;
    c.currentPenalty = Math.max(0, (Number(c.currentPenalty) || 0) - 1);
    changed = true;
    if (c.currentPenalty <= 0) {
      list.splice(i, 1);
    }
  }
  if (changed && typeof getWellbeingBreakdown === 'function') {
    getWellbeingBreakdown();
  }
}

// ==========================================================================
// 7. VETERINARIO Y ALBERGUE DE ADOPCIONES
// ==========================================================================
function ensurePetsArray() {
  if (!state.assets || typeof state.assets !== 'object') state.assets = {};
  if (!Array.isArray(state.assets.pets)) state.assets.pets = [];
  return state.assets.pets;
}

function setVeterinarioTab(tab) {
  state.interface.veterinarioTab = tab === 'vet' ? 'vet' : 'albergue';
  renderVeterinarioView();
}

function renderVeterinarioView() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Veterinario y albergue de adopciones';
  if (subtitleElem) subtitleElem.innerText = 'Adopta una mascota y atiende consultas veterinarias';

  const pets = ensurePetsArray();
  const sickPets = pets.filter(p => p && p.sick);
  const pregnantPendingPets = pets.filter(p => p && p.pregnancy && !p.pregnancy.checkedAtVet);
  const pregnantCheckedPets = pets.filter(p => p && p.pregnancy && p.pregnancy.checkedAtVet);
  const vetPendingCount = sickPets.length + pregnantPendingPets.length;
  const penaltyPerPet = typeof getSickPetPenaltyPerPet === 'function' ? getSickPetPenaltyPerPet() : 4;
  const stars = typeof getInterestStars === 'function' ? getInterestStars('mascotas') : 1;

  let activeTab = state.interface.veterinarioTab;
  if (!activeTab) activeTab = vetPendingCount > 0 ? 'vet' : 'albergue';

  const catalog = Array.isArray(veterinarioPetsCatalog) ? veterinarioPetsCatalog : [];

  const vetContentHtml = `
    ${!vetPendingCount ? `
      <div style="padding:13px;border:1px solid #bbf7d0;border-radius:8px;background:#f0fdf4;color:#166534;font-size:.66rem;font-weight:700;margin-bottom:9px;">
        ✅ No tienes mascotas pendientes de atención o control veterinario.
      </div>
    ` : `
      <div style="display:grid;gap:8px;margin-bottom:10px;">
        ${sickPets.map(pet => {
          const vetCost = Math.max(0, Math.round(Number(pet.illness?.vetCost) || 60000));
          const illnessTitle = pet.illness?.title || 'Enfermedad veterinaria';
          const petLabel = pet.typeLabel && pet.typeLabel !== pet.name ? `${pet.name} (${pet.typeLabel})` : pet.name;
          return `
            <article style="background:#fff;border:1.5px solid #fca5a5;border-radius:8px;padding:10px 11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
                <strong style="font-size:.71rem;color:#0f172a;">${pet.icon || '🐾'} ${petLabel}</strong>
                <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:#b91c1c;background:#fee2e2;">Bienestar -${penaltyPerPet} pts</span>
              </div>
              <div style="font-size:.62rem;color:#334155;line-height:1.4;margin-bottom:8px;">
                Diagnóstico: <strong>${illnessTitle}</strong><br/>
                Costo consulta y tratamiento: <strong>$${vetCost.toLocaleString('es-CL')}</strong><br/>
                <span style="color:#64748b;">Impacto según tu interés en Mascotas (${stars}★): -${penaltyPerPet} pts mientras siga enferma.</span>
              </div>
              <button type="button" onclick="openVetAttendModal('${pet.id}')" style="width:100%;padding:7px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.64rem;font-weight:800;cursor:pointer;">Atender en veterinario ($${vetCost.toLocaleString('es-CL')})</button>
            </article>`;
        }).join('')}
        ${pregnantPendingPets.map(pet => {
          const checkupCost = Math.max(0, Math.round(Number(pet.pregnancy?.checkupCost) || 20000));
          const petLabel = pet.typeLabel && pet.typeLabel !== pet.name ? `${pet.name} (${pet.typeLabel})` : pet.name;
          return `
            <article style="background:#fff;border:1.5px solid #f9a8d4;border-radius:8px;padding:10px 11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
                <strong style="font-size:.71rem;color:#0f172a;">${pet.icon || '🐾'} ${petLabel}</strong>
                <span style="padding:2px 6px;border-radius:4px;font-size:.54rem;font-weight:800;color:#9d174d;background:#fce7f3;">Bienestar -${penaltyPerPet} pts</span>
              </div>
              <div style="font-size:.62rem;color:#334155;line-height:1.4;margin-bottom:8px;">
                Estado: <strong>Embarazo · Control veterinario pendiente</strong><br/>
                Costo del control veterinario: <strong>$${checkupCost.toLocaleString('es-CL')}</strong><br/>
                <span style="color:#64748b;">Impacto según tu interés en Mascotas (${stars}★): -${penaltyPerPet} pts mientras no realice su control.</span>
              </div>
              <button type="button" onclick="openVetPregnancyModal('${pet.id}')" style="width:100%;padding:7px;border:0;border-radius:6px;background:#be185d;color:#fff;font-size:.64rem;font-weight:800;cursor:pointer;">Realizar control veterinario ($${checkupCost.toLocaleString('es-CL')})</button>
            </article>`;
        }).join('')}
      </div>`}

    ${pregnantCheckedPets.length ? `
      <div style="background:#fdf2f8;border:1px solid #fbcfe8;border-radius:8px;padding:9px 11px;margin-bottom:9px;font-size:.61rem;color:#831843;">
        ${pregnantCheckedPets.map(pet => {
          const count = Number(pet.pregnancy?.offspringCount) || 1;
          const word = pet.species === 'gato' ? (count === 1 ? 'gatito' : 'gatitos') : (count === 1 ? 'cachorro' : 'cachorros');
          const dueLabel = typeof formatSimulationDateShort === 'function' ? formatSimulationDateShort(pet.pregnancy?.dueDate) : '';
          return `<div>🐾 <strong>${pet.name}</strong> (embarazada · control al día): se esperan <strong>${count} ${word}</strong> · fecha estimada: <strong>${dueLabel}</strong>.</div>`;
        }).join('')}
      </div>` : ''}

    ${pets.length ? `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:9px 11px;">
        <div style="font-size:.65rem;font-weight:800;color:#0f172a;margin-bottom:6px;">🐾 Tus mascotas (${pets.length})</div>
        <div style="display:grid;gap:5px;">
          ${pets.map(pet => {
            const petLabel = pet.typeLabel && pet.typeLabel !== pet.name ? `${pet.name} (${pet.typeLabel})` : pet.name;
            const statusHtml = pet.sick
              ? '<span style="font-weight:800;color:#dc2626;">🩺 Enferma</span>'
              : (pet.pregnancy && !pet.pregnancy.checkedAtVet)
                ? '<span style="font-weight:800;color:#be185d;">🐾 Embarazada (sin control)</span>'
                : pet.pregnancy
                  ? '<span style="font-weight:800;color:#0369a1;">🐾 Embarazada (control al día)</span>'
                  : '<span style="font-weight:800;color:#047857;">✅ Sana</span>';
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 7px;border-radius:6px;background:#fff;border:1px solid #e2e8f0;font-size:.61rem;">
                <span><strong>${pet.icon || '🐾'} ${petLabel}</strong></span>
                ${statusHtml}
              </div>`;
          }).join('')}
        </div>
      </div>` : ''}
  `;

  const albergueContentHtml = `
    <div style="padding:8px 10px;border:1px solid #bae6fd;border-radius:8px;background:#f0f9ff;color:#0c4a6e;font-size:.62rem;line-height:1.45;margin-bottom:9px;">
      🐾 <strong>¡Anímate a adoptar!</strong> Las mascotas llenan el hogar de alegría, cariño y compañía, y asumir su cuidado con respeto y dedicación es una responsabilidad compartida hacia todos los animales.
      ${pets.length ? `<div style="margin-top:4px;font-weight:800;">Actualmente tienes ${pets.length} ${pets.length === 1 ? 'mascota' : 'mascotas'} en tu hogar.</div>` : ''}
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:8px;">
      ${catalog.map(item => `
        <article style="background:#fff;border:1.5px solid #e2e8f0;border-radius:8px;padding:9px 10px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
          <div>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">
              <span style="font-size:1.15rem;">${item.icon}</span>
              <div style="font-size:.68rem;font-weight:800;color:#0f172a;">${item.name}</div>
            </div>
            <div style="font-size:.59rem;color:#475569;line-height:1.35;">${item.desc}</div>
          </div>
          <button type="button" onclick="openAdoptPetModal('${item.id}')" style="width:100%;padding:6px;border:0;border-radius:6px;background:#0284c7;color:#fff;font-size:.62rem;font-weight:800;cursor:pointer;">Adoptar</button>
        </article>`).join('')}
    </div>
  `;

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.84rem;font-weight:800;color:#0369a1;">🐾 Veterinario y albergue de adopciones</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderComercioStage('main')"><span>◀ Volver</span></button>
      </div>

      <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
        <button type="button" onclick="setVeterinarioTab('albergue')" style="flex:1;min-width:140px;padding:7px 9px;border-radius:7px;font-size:.64rem;font-weight:800;cursor:pointer;border:1.5px solid ${activeTab === 'albergue' ? '#0284c7' : '#cbd5e1'};background:${activeTab === 'albergue' ? '#0284c7' : '#fff'};color:${activeTab === 'albergue' ? '#fff' : '#334155'};">
          🏡 Albergue de adopciones
        </button>
        <button type="button" onclick="setVeterinarioTab('vet')" style="flex:1;min-width:140px;padding:7px 9px;border-radius:7px;font-size:.64rem;font-weight:800;cursor:pointer;border:1.5px solid ${activeTab === 'vet' ? '#0284c7' : (vetPendingCount ? '#fca5a5' : '#cbd5e1')};background:${activeTab === 'vet' ? '#0284c7' : (vetPendingCount ? '#fef2f2' : '#fff')};color:${activeTab === 'vet' ? '#fff' : (vetPendingCount ? '#b91c1c' : '#334155')};">
          🩺 Atención veterinaria${vetPendingCount ? ` (${vetPendingCount})` : ''}
        </button>
      </div>

      ${activeTab === 'vet' ? vetContentHtml : albergueContentHtml}
    </div>`;
}

function openAdoptPetModal(catalogId) {
  const item = (Array.isArray(veterinarioPetsCatalog) ? veterinarioPetsCatalog : []).find(p => p && p.id === catalogId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!item || !modalRoot) return;

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:400px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.25rem;">${item.icon}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Confirmar adopción</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${item.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.64rem;color:#334155;line-height:1.45;margin-bottom:9px;">
            Estás a punto de darle un hogar a <strong>${item.name}</strong>.
          </div>
          <label for="adopt-pet-custom-name" style="display:block;font-size:.62rem;font-weight:700;color:#334155;margin-bottom:4px;">Nombre opcional para tu mascota:</label>
          <input id="adopt-pet-custom-name" type="text" maxlength="28" placeholder="${item.name}" style="width:100%;box-sizing:border-box;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;margin-bottom:10px;" />
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="confirmAdoptPet('${item.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#047857;color:#fff;font-weight:800;cursor:pointer;">Adoptar</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmAdoptPet(catalogId) {
  const item = (Array.isArray(veterinarioPetsCatalog) ? veterinarioPetsCatalog : []).find(p => p && p.id === catalogId);
  if (!item) return;
  const rawName = (document.getElementById('adopt-pet-custom-name')?.value || '').trim();
  const safeName = rawName.replace(/[<>]/g, '').slice(0, 28);
  const pets = ensurePetsArray();
  const pet = {
    id: `pet_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    catalogId: item.id,
    name: safeName || item.name,
    typeLabel: item.name,
    species: item.species,
    sex: item.sex || null,
    size: item.size || null,
    icon: item.icon,
    monthlyFoodCost: item.monthlyFoodCost,
    canGetSick: Boolean(item.canGetSick),
    sick: false,
    illness: null,
    pregnancy: null,
    adoptedAt: `Año ${state.simulation?.year || 1}, Mes ${(Number(state.simulation?.month) || 0) + 1}, Día ${state.simulation?.day || 1}`
  };
  pets.push(pet);
  closeBancoModal();
  if (typeof updateHUD === 'function') updateHUD();
  renderVeterinarioView();
  alertUpcomingBankFeature(
    `${item.icon} ¡Adopción completada!`,
    `Adoptaste a <strong>${pet.name}</strong>${pet.name !== item.name ? ` (${item.name})` : ''}. ¡Ya forma parte de tu hogar!`
  );
}

function openVetAttendModal(petId) {
  const pet = ensurePetsArray().find(p => p && p.id === petId && p.sick);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!pet || !modalRoot) return;
  const vetCost = Math.max(0, Math.round(Number(pet.illness?.vetCost) || 60000));
  const illnessTitle = pet.illness?.title || 'Enfermedad veterinaria';
  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#0284c7;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#0284c7 0%,#0369a1 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">🐾</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Atención veterinaria</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;font-size:.66rem;">${pet.name} · ${illnessTitle}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.4;">
            Total consulta y tratamiento: <strong>$${vetCost.toLocaleString('es-CL')}</strong>.<br/>
            Al atenderla, recuperará su salud y dejará de descontar puntos de tu Bienestar.
          </div>
          <label for="vet-pay-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago:</label>
          <select id="vet-pay-method" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo: $${getCreditCardAvailableLimit().toLocaleString('es-CL')})</option>` : ''}
          </select>
          <div id="vet-pay-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="confirmVetAttend('${pet.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar atención</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmVetAttend(petId) {
  const method = document.getElementById('vet-pay-method')?.value || 'cash';
  const res = attendSickPet(petId, method, true);
  if (!res.ok) {
    const err = document.getElementById('vet-pay-error');
    if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
  }
}

function attendSickPetFromEvent(petId) {
  const sourceId = document.getElementById('random-event-source-select')?.value || 'cash';
  const result = attendSickPet(petId, sourceId, false);
  if (!result.ok) {
    alertUpcomingBankFeature(
      '⚠️ No se pudo procesar el pago',
      `${result.error} Puedes atender a tu mascota más adelante en <strong>Comercio y Servicios → Veterinario y albergue de adopciones</strong>.`
    );
  }
}

function attendSickPet(petId, sourceId = 'cash', refreshVet = false) {
  const pets = ensurePetsArray();
  const pet = pets.find(p => p && p.id === petId && p.sick);
  if (!pet) return { ok: false, error: 'No se encontró esta mascota pendiente de atención.' };
  const vetCost = Math.max(0, Math.round(Number(pet.illness?.vetCost) || 60000));
  const illnessTitle = pet.illness?.title || 'Enfermedad veterinaria';

  const payRes = payHealthExpenseWithMethod(
    sourceId,
    vetCost,
    `Atención veterinaria: ${pet.name} (${illnessTitle})`
  );
  if (!payRes.ok) return payRes;

  pet.sick = false;
  pet.illness = null;
  closeBancoModal();
  if (typeof updateHUD === 'function') updateHUD();
  if (refreshVet) renderVeterinarioView();
  alertUpcomingBankFeature(
    '✅ Atención veterinaria exitosa',
    `<strong>${pet.name}</strong> recibió tratamiento por <strong>${illnessTitle}</strong> (pagaste $${vetCost.toLocaleString('es-CL')}) y ya se encuentra sana. Recuperaste tu bienestar.`
  );
  return { ok: true };
}

function openVetPregnancyModal(petId) {
  const pet = ensurePetsArray().find(p => p && p.id === petId && p.pregnancy && !p.pregnancy.checkedAtVet);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!pet || !modalRoot) return;
  const checkupCost = Math.max(0, Math.round(Number(pet.pregnancy?.checkupCost) || 20000));
  const sources = getComercioPaymentSources();
  const hasCard = Boolean(state.finances?.creditCard);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:410px;border-color:#ec4899;">
        <div class="job-modal-header" style="background:linear-gradient(135deg,#db2777 0%,#9d174d 100%);color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,0.2);width:36px;height:36px;font-size:1.2rem;">🐾</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">Control veterinario prenatal</div>
            <div class="job-modal-subtitle" style="color:#fce7f3;font-size:.66rem;">${pet.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.65rem;color:#334155;margin-bottom:9px;line-height:1.4;">
            Total del control veterinario: <strong>$${checkupCost.toLocaleString('es-CL')}</strong>.<br/>
            Conocerás cuántas crías vienen en camino, la fecha estimada de nacimiento y recuperarás tu bienestar.
          </div>
          <label for="vet-preg-pay-method" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Medio de pago:</label>
          <select id="vet-preg-pay-method" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:6px;font-size:.66rem;font-weight:700;margin-bottom:8px;">
            ${sources.map(s => `<option value="${s.id}">${s.label}</option>`).join('')}
            ${hasCard ? `<option value="tarjeta_credito">💳 Tarjeta de Crédito (Cupo: $${getCreditCardAvailableLimit().toLocaleString('es-CL')})</option>` : ''}
          </select>
          <div id="vet-preg-pay-error" style="display:none;margin-bottom:8px;padding:7px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.61rem;font-weight:700;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;cursor:pointer;">Cancelar</button>
            <button type="button" onclick="confirmVetPregnancyCheckup('${pet.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#be185d;color:#fff;font-weight:800;cursor:pointer;">Confirmar control</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmVetPregnancyCheckup(petId) {
  const method = document.getElementById('vet-preg-pay-method')?.value || 'cash';
  const res = attendPetPregnancyCheckup(petId, method, true);
  if (!res.ok) {
    const err = document.getElementById('vet-preg-pay-error');
    if (err) { err.style.display = 'block'; err.textContent = `⚠️ ${res.error}`; }
  }
}

function attendPetPregnancyFromEvent(petId) {
  const sourceId = document.getElementById('random-event-source-select')?.value || 'cash';
  const result = attendPetPregnancyCheckup(petId, sourceId, false);
  if (!result.ok) {
    alertUpcomingBankFeature(
      '⚠️ No se pudo procesar el pago',
      `${result.error} Puedes llevar a tu mascota al control más adelante en <strong>Comercio y Servicios → Veterinario y albergue de adopciones</strong>.`
    );
  }
}

function attendPetPregnancyCheckup(petId, sourceId = 'cash', refreshVet = false) {
  const pets = ensurePetsArray();
  const pet = pets.find(p => p && p.id === petId && p.pregnancy && !p.pregnancy.checkedAtVet);
  if (!pet) return { ok: false, error: 'No se encontró un control veterinario pendiente para esta mascota.' };
  const checkupCost = Math.max(0, Math.round(Number(pet.pregnancy.checkupCost) || 20000));

  const payRes = payHealthExpenseWithMethod(
    sourceId,
    checkupCost,
    `Control veterinario prenatal: ${pet.name}`
  );
  if (!payRes.ok) return payRes;

  pet.pregnancy.checkedAtVet = true;
  const count = Math.max(1, Math.min(4, Number(pet.pregnancy.offspringCount) || 1));
  const offspringWord = pet.species === 'gato'
    ? (count === 1 ? 'gatito' : 'gatitos')
    : (count === 1 ? 'cachorro' : 'cachorros');
  const dueLabel = typeof formatSimulationDateShort === 'function'
    ? formatSimulationDateShort(pet.pregnancy.dueDate)
    : 'próximamente';

  closeBancoModal();
  if (typeof updateHUD === 'function') updateHUD();
  if (refreshVet) renderVeterinarioView();
  alertUpcomingBankFeature(
    '🐾 Control veterinario realizado',
    `El veterinario revisó a <strong>${pet.name}</strong> (pagaste $${checkupCost.toLocaleString('es-CL')}) y te comentó:<br/><br/><em>«¡Felicitaciones! Parece que serán <strong>${count} ${offspringWord}</strong> y la fecha estimada de nacimiento es el <strong>${dueLabel}</strong>.»</em>`
  );
  return { ok: true, offspringCount: count, dueDate: pet.pregnancy.dueDate };
}

function findMatchingOffspringCatalogItem(mother, sex) {
  const catalog = Array.isArray(veterinarioPetsCatalog) ? veterinarioPetsCatalog : [];
  const motherSize = mother.size || (
    mother.catalogId?.includes('pequeno') || mother.catalogId?.includes('pequena') ? 'pequeno'
      : mother.catalogId?.includes('mediano') || mother.catalogId?.includes('mediana') ? 'mediano'
        : mother.catalogId?.includes('grande') ? 'grande'
          : null
  );
  const match = catalog.find(item =>
    item && item.species === mother.species && item.sex === sex && (item.size || null) === (motherSize || null)
  );
  if (match) return match;
  return {
    id: mother.catalogId || (mother.species === 'gato' ? (sex === 'F' ? 'pet_gata' : 'pet_gato') : 'pet_perrito_mediano'),
    name: mother.typeLabel || mother.name,
    species: mother.species,
    sex,
    size: motherSize,
    icon: mother.icon || '🐾',
    monthlyFoodCost: Math.max(0, Math.round(Number(mother.monthlyFoodCost) || 28000)),
    canGetSick: true
  };
}

function processDailyPetPregnancies() {
  const pets = ensurePetsArray();
  const curYear = Number(state.simulation?.year) || 1;
  const curMonth = Number(state.simulation?.month) || 0;
  const curDay = Number(state.simulation?.day) || 1;
  const curOrd = curYear * 10000 + curMonth * 100 + curDay;
  const dateStamp = `Año ${curYear}, Mes ${curMonth + 1}, Día ${curDay}`;
  const births = [];

  for (let i = 0; i < pets.length; i += 1) {
    const mother = pets[i];
    if (!mother || !mother.pregnancy || !mother.pregnancy.dueDate) continue;
    const due = mother.pregnancy.dueDate;
    const dueOrd = (Number(due.year) || 1) * 10000 + (Number(due.month) || 0) * 100 + (Number(due.day) || 1);
    if (curOrd < dueOrd) continue;

    const count = Math.max(1, Math.min(4, Number(mother.pregnancy.offspringCount) || 1));
    const bornItems = [];
    for (let k = 1; k <= count; k += 1) {
      const sex = Math.random() < 0.5 ? 'M' : 'F';
      const tpl = findMatchingOffspringCatalogItem(mother, sex);
      const baby = {
        id: `pet_born_${Date.now()}_${k}_${Math.floor(Math.random() * 10000)}`,
        catalogId: tpl.id,
        name: `${tpl.name} (${mother.name} #${k})`,
        typeLabel: tpl.name,
        species: tpl.species,
        sex: tpl.sex,
        size: tpl.size || null,
        icon: tpl.icon,
        monthlyFoodCost: Math.max(0, Math.round(Number(mother.monthlyFoodCost) || Number(tpl.monthlyFoodCost) || 0)),
        canGetSick: true,
        sick: false,
        illness: null,
        pregnancy: null,
        isOffspring: true,
        motherId: mother.id,
        foodCyclesPassed: 0,
        adoptedAt: dateStamp
      };
      pets.push(baby);
      bornItems.push(baby);
    }
    mother.pregnancy = null;
    births.push({ mother, bornItems });
  }

  if (!births.length) return;
  if (typeof updateHUD === 'function') updateHUD();
  births.forEach(({ mother, bornItems }) => {
    const count = bornItems.length;
    const speciesWord = mother.species === 'gato' ? 'gata' : 'perra';
    const offspringWord = mother.species === 'gato'
      ? (count === 1 ? 'gatito' : 'gatitos')
      : (count === 1 ? 'cachorro' : 'cachorros');
    const summaryTypes = bornItems.map(b => b.typeLabel).join(', ');
    if (typeof alertUpcomingBankFeature === 'function') {
      alertUpcomingBankFeature(
        '🎉 ¡Nacieron nuevas mascotas!',
        `Tu ${speciesWord} <strong>${mother.name}</strong> dio a luz a <strong>${count} ${offspringWord}</strong> (${summaryTypes}). ¡Ya forman parte de tu hogar!`
      );
    }
  });
}
