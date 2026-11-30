const CORREDORA_ANNUAL_APPRECIATION_RATE = 0.04; // ~4,0% anual promedio (plusvalía inmobiliaria razonable)

const PROPERTY_CONDITION_LEVELS = {
  normal: { id: 'normal', label: 'Normal', modifierPct: 0, badgeText: 'Normal (0%)', color: '#475569', bg: '#f1f5f9' },
  leves_deterioros: { id: 'leves_deterioros', label: 'Leves deterioros', modifierPct: -0.05, badgeText: 'Leves deterioros (-5%)', color: '#b45309', bg: '#fef3c7' },
  grandes_deterioros: { id: 'grandes_deterioros', label: 'Grandes deterioros', modifierPct: -0.15, badgeText: 'Grandes deterioros (-15%)', color: '#b91c1c', bg: '#fee2e2' },
  leves_mejoras: { id: 'leves_mejoras', label: 'Leves mejoras', modifierPct: 0.05, badgeText: 'Leves mejoras (+5%)', color: '#0369a1', bg: '#e0f2fe' },
  grandes_mejoras: { id: 'grandes_mejoras', label: 'Grandes mejoras', modifierPct: 0.10, badgeText: 'Grandes mejoras (+10%)', color: '#047857', bg: '#dcfce7' }
};

function getPropertyConditionMeta(conditionId) {
  return PROPERTY_CONDITION_LEVELS[conditionId] || PROPERTY_CONDITION_LEVELS.normal;
}

function syncPropertyValuation(property) {
  if (!property || typeof property !== 'object') return 0;
  const catalogRef = (typeof corredoraHousingCatalog !== 'undefined' && Array.isArray(corredoraHousingCatalog))
    ? corredoraHousingCatalog.find(item => item.id === property.catalogId)
    : null;
  if (!Number(property.purchaseValue)) {
    property.purchaseValue = Number(property.value) || Number(catalogRef?.value) || 0;
  }
  if (!Number(property.baseMarketValue)) {
    property.baseMarketValue = Number(property.purchaseValue) || Number(property.value) || 0;
  }
  if (!PROPERTY_CONDITION_LEVELS[property.conditionState]) {
    property.conditionState = 'normal';
  }
  const meta = getPropertyConditionMeta(property.conditionState);
  property.value = Math.max(0, Math.round(Number(property.baseMarketValue) * (1 + meta.modifierPct)));
  return property.value;
}

function setPropertyConditionState(propertyId, conditionId) {
  if (!PROPERTY_CONDITION_LEVELS[conditionId]) return false;
  const property = (state.assets.properties || []).find(item => item && item.id === propertyId);
  if (!property) return false;
  syncPropertyValuation(property);
  property.conditionState = conditionId;
  syncPropertyValuation(property);
  if (typeof updateHUD === 'function') updateHUD();
  return true;
}

function processMonthlyCorredoraAppreciation() {
  if (!Array.isArray(state.assets.properties) || !state.assets.properties.length) return;
  const baseMonthlyRate = Math.pow(1 + CORREDORA_ANNUAL_APPRECIATION_RATE, 1 / 12) - 1;
  state.assets.properties.forEach(property => {
    if (!property || typeof property !== 'object') return;
    syncPropertyValuation(property);
    const noise = (Math.random() * 0.003) - 0.0015; // ±0,15% mensual moderado
    const monthlyRate = Math.max(-0.005, baseMonthlyRate + noise);
    property.baseMarketValue = Math.max(1000000, Math.round(Number(property.baseMarketValue) * (1 + monthlyRate)));
    syncPropertyValuation(property);
  });
}

function renderCorredoraStage(mode) {
  const container = document.getElementById('hub-stage-sections');
  if (!container || !['venta', 'arriendo', 'ambos'].includes(mode)) return;
  state.interface.investmentSubView = `corredora_${mode}`;

  const isRental = mode === 'arriendo';
  const isCombined = mode === 'ambos';
  const title = isCombined ? 'Propiedades en venta y arriendo' : isRental ? 'Arriendos ofrecidos' : 'Ventas ofrecidas';
  const iconBox = document.getElementById('hub-stage-icon-box');
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');

  if (iconBox) {
    iconBox.style.cursor = 'default';
    iconBox.onclick = null;
    iconBox.removeAttribute('title');
    iconBox.className = 'hub-stage-header-icon dock-icon-box icon-corredora';
    iconBox.innerHTML = `<span>${isCombined ? '🏘️' : isRental ? '🔑' : '🏷️'}</span>`;
  }
  if (titleElem) titleElem.innerText = title;
  if (subtitleElem) subtitleElem.innerText = 'Compara alternativas para comprar o arrendar';

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">${title}</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderInversionesStage('main')"><span>◀ Volver</span></button>
      </div>
      <div class="hub-grid-2col">
        ${corredoraHousingCatalog.map(property => {
          const priceLabel = isCombined
            ? `<div style="font-size:.68rem;font-weight:800;color:#0369a1;">Venta: ${property.priceUF.toLocaleString('es-CL')} UF ($${property.value.toLocaleString('es-CL')} Aprox.)</div><div style="font-size:.68rem;font-weight:800;color:#047857;">Arriendo: $${property.monthlyRent.toLocaleString('es-CL')} / mes</div>`
            : isRental
              ? `<div style="font-size:.76rem;font-weight:800;color:#047857;">$${property.monthlyRent.toLocaleString('es-CL')} / mes</div>`
              : `<div style="font-size:.76rem;font-weight:800;color:#0369a1;">${property.priceUF.toLocaleString('es-CL')} UF ($${property.value.toLocaleString('es-CL')} Aprox.)</div>`;
          return `
            <article style="min-width:0;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;padding:9px 10px;display:flex;flex-direction:column;gap:5px;">
              <div style="display:flex;align-items:flex-start;gap:7px;">
                <span style="font-size:1.25rem;line-height:1.2;">${property.icon}</span>
                <div style="min-width:0;">
                  <div style="font-size:.68rem;font-weight:800;color:#0f172a;">${property.name}</div>
                  <div style="font-size:.53rem;color:#64748b;">${property.preferenceName}</div>
                </div>
              </div>
              ${priceLabel}
              <div style="display:flex;gap:10px;font-size:.57rem;color:#475569;">
                <span>${property.bedrooms === '1 ambiente' ? '1 ambiente' : `${property.bedrooms} dormitorios`}</span>
                <span>${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}</span>
                ${property.landArea ? `<span>Terreno ${property.landArea}</span>` : ''}
              </div>
              <div style="font-size:.57rem;line-height:1.35;color:#475569;">${property.desc}</div>
              <div style="display:flex;gap:5px;margin-top:auto;">
                <button type="button" onclick="openCorredoraTransactionModal('${property.id}','compra','${mode}')" style="flex:1;padding:6px 4px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.58rem;font-weight:800;cursor:pointer;">Comprar</button>
                <button type="button" onclick="openCorredoraTransactionModal('${property.id}','arriendo','${mode}')" style="flex:1;padding:6px 4px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-size:.58rem;font-weight:800;cursor:pointer;">Arrendar</button>
              </div>
            </article>`;
        }).join('')}
      </div>
      ${isRental || isCombined ? '<div style="margin-top:7px;font-size:.54rem;line-height:1.35;color:#64748b;">Al firmar se paga un mes de garantía y el arriendo proporcional hasta fin de mes. Luego el canon se cobra mensualmente.</div>' : ''}
    </div>`;
}

function getCorredoraMonthLength(year, month) {
  return [31, isSimulationLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month];
}

function getCorredoraMonthIndex(year, month) {
  return ((Number(year) || 1) - 1) * 12 + (Number(month) || 0);
}

function getCorredoraProratedRent(rental, year, month, lastDay) {
  const monthLength = getCorredoraMonthLength(year, month);
  const monthIndex = getCorredoraMonthIndex(year, month);
  const start = rental.startDate || {};
  const end = rental.endDate || {};
  const firstDay = monthIndex === getCorredoraMonthIndex(start.year, start.month)
    ? Math.max(1, Number(start.day) || 1)
    : 1;
  const finalDay = rental.endDate && monthIndex === getCorredoraMonthIndex(end.year, end.month)
    ? Math.min(monthLength, Number(end.day) || monthLength)
    : Math.min(monthLength, Number(lastDay) || monthLength);
  const occupiedDays = Math.max(0, finalDay - firstDay + 1);
  return Math.round((Number(rental.monthlyRent) || 0) * occupiedDays / monthLength);
}

function getCorredoraFundingSources() {
  return [
    { id: 'cash', label: `Efectivo ($${(Number(state.finances.cash) || 0).toLocaleString('es-CL')})` },
    ...(Array.isArray(state.finances.bankAccounts) ? state.finances.bankAccounts : [])
      .filter(account => account.type !== 'credit')
      .map(account => ({
        id: account.id,
        label: `${account.icon || '🏦'} ${account.name} ($${(Number(account.balance) || 0).toLocaleString('es-CL')})`
      }))
  ];
}

function getCorredoraFundingSourceLabel(sourceId) {
  return getCorredoraFundingSources().find(source => source.id === sourceId)?.label.split(' (')[0]
    || 'Efectivo';
}

function renderCorredoraMain() {
  if (typeof renderInversionesStage === 'function') {
    renderInversionesStage('main');
  }
}

function changeCorredoraRentalSource(rentalId, sourceId) {
  const rental = (state.assets.rentedProperties || []).find(item => item.id === rentalId && item.active);
  if (!rental || !getCorredoraFundingSources().some(source => source.id === sourceId)) return;
  rental.paymentSourceId = sourceId;
  renderCorredoraMain();
}

function renderCorredoraSalesManagement() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  state.interface.investmentSubView = 'corredora_ventas';
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  const monthLabels = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  if (titleElem) titleElem.innerText = 'Gestionar Venta';
  if (subtitleElem) subtitleElem.innerText = 'Publica y administra la venta de tus propiedades';

  const properties = Array.isArray(state.assets.properties) ? state.assets.properties : [];
  const listings = Array.isArray(state.assets.propertyListings) ? state.assets.propertyListings : [];
  const activePropertyIds = new Set(listings.filter(listing => listing.status === 'active').map(listing => listing.propertyInstanceId));
  const availableProperties = properties.filter(property => !activePropertyIds.has(property.id));
  const activeListings = listings.filter(listing => listing.status === 'active');
  const soldListings = listings.filter(listing => listing.status === 'sold').slice(-5).reverse();

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#0369a1;">Publicar una propiedad</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderCorredoraMain()"><span>◀ Volver</span></button>
      </div>
      ${availableProperties.length ? `
        <div style="display:grid;gap:6px;margin-bottom:12px;">
          ${availableProperties.map(property => {
            syncPropertyValuation(property);
            const cond = getPropertyConditionMeta(property.conditionState);
            return `
            <article style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 9px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;">
              <div style="min-width:0;"><div style="font-size:.66rem;font-weight:800;color:#0f172a;">${property.icon || '🏠'} ${property.name}</div><div style="font-size:.57rem;color:#64748b;">Valor actual: $${Number(property.value || 0).toLocaleString('es-CL')}${property.mortgageDebtId ? ' · Crédito hipotecario activo' : ''}</div><div style="margin-top:2px;"><span style="display:inline-block;padding:1px 5px;border-radius:4px;font-size:.52rem;font-weight:700;color:${cond.color};background:${cond.bg};">Estado: ${cond.badgeText}</span></div></div>
              <button type="button" onclick="openCorredoraSaleModal('${property.id}')" style="flex-shrink:0;padding:7px 10px;border:0;border-radius:5px;background:#0369a1;color:#fff;font-size:.57rem;font-weight:800;cursor:pointer;">Publicar venta</button>
            </article>`;
          }).join('')}
        </div>` : '<div style="padding:12px;border:1px solid #e2e8f0;border-radius:7px;background:#f8fafc;color:#64748b;font-size:.64rem;margin-bottom:10px;">No tienes propiedades disponibles para publicar. Compra una propiedad para ponerla en venta.</div>'}
      ${activeListings.length ? `
        <section style="border-top:1px solid #e2e8f0;padding-top:10px;">
          <div style="font-size:.75rem;font-weight:800;color:#0f172a;margin-bottom:7px;">Ofertas publicadas</div>
          <div style="display:grid;gap:6px;">
            ${activeListings.map(listing => `
              <article style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 9px;border:1px solid #bfdbfe;border-radius:7px;background:#eff6ff;">
                <div style="min-width:0;"><div style="font-size:.63rem;font-weight:800;color:#0f172a;">${listing.propertyName}</div><div style="font-size:.56rem;color:#475569;">Publicado: $${Number(listing.askingPrice).toLocaleString('es-CL')} · ${Number(listing.elapsedMonths) || 0} ${Number(listing.elapsedMonths) === 1 ? 'mes' : 'meses'} en venta</div></div>
                <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
                  <button type="button" onclick="openCorredoraSaleModal('${listing.propertyInstanceId}','${listing.id}')" style="padding:6px 8px;border:1px solid #0369a1;border-radius:5px;background:#fff;color:#0369a1;font-size:.54rem;font-weight:700;cursor:pointer;">Modificar oferta</button>
                  <button type="button" onclick="cancelCorredoraSaleListing('${listing.id}')" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:5px;background:#fff;color:#475569;font-size:.54rem;font-weight:700;cursor:pointer;">Retirar oferta</button>
                </div>
              </article>`).join('')}
          </div>
        </section>` : ''}
      ${soldListings.length ? `
        <section style="border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px;">
          <div style="font-size:.75rem;font-weight:800;color:#0f172a;margin-bottom:7px;">Ventas concretadas</div>
          <div style="display:grid;gap:5px;">
            ${soldListings.map(listing => `
              <div style="padding:7px 8px;border:1px solid #bbf7d0;border-radius:6px;background:#f0fdf4;font-size:.57rem;color:#166534;">
                <strong>${listing.propertyName}</strong> · Fecha: ${String(listing.soldDate?.day || 1).padStart(2, '0')}-${monthLabels[Number(listing.soldDate?.month) || 0]}-Año${String(listing.soldDate?.year || 1).padStart(2, '0')} · Venta: $${Number(listing.askingPrice).toLocaleString('es-CL')} · Comisión: $${Number(listing.commissionPaid).toLocaleString('es-CL')} · Hipoteca: $${Number(listing.mortgagePayoff).toLocaleString('es-CL')} · Neto: <strong>$${Number(listing.netProceeds).toLocaleString('es-CL')}</strong>
              </div>`).join('')}
          </div>
        </section>` : ''}
      <div style="margin-top:8px;font-size:.54rem;line-height:1.35;color:#64748b;">La comisión de venta simulada es 2% del precio publicado.</div>
    </div>`;
}

function getCorredoraSaleProbability(askingPrice, referenceValue) {
  const ratio = Number(askingPrice) / Math.max(1, Number(referenceValue) || 1);
  if (ratio <= 0.9) return 0.37;
  if (ratio <= 1) return 0.23;
  if (ratio <= 1.05) return 0.13;
  if (ratio <= 1.15) return 0.05;
  return 0.02;
}

function getCorredoraSaleProbabilityLabel(askingPrice, referenceValue) {
  const probability = getCorredoraSaleProbability(askingPrice, referenceValue);
  if (probability >= 0.35) return 'Muy alta';
  if (probability >= 0.2) return 'Alta';
  if (probability >= 0.1) return 'Normal';
  if (probability >= 0.04) return 'Baja';
  return 'Muy baja';
}

function openCorredoraSaleModal(propertyId, listingId = null) {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  const listing = listingId
    ? (state.assets.propertyListings || []).find(item => item.id === listingId && item.status === 'active')
    : null;
  const modalRoot = document.getElementById('banco-modal-root');
  if (!property || !modalRoot || (listingId && !listing)) return;
  const referenceValue = Math.max(0, Number(property.value) || 0);
  const payoutOptions = getCorredoraFundingSources();
  const defaultPayout = listing?.payoutAccountId || payoutOptions[0]?.id || 'cash';
  const isEditing = Boolean(listing);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:430px;border-color:#0369a1;">
        <div class="job-modal-header" style="background:#0369a1;color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,.18);">🏷️</div>
          <div><div class="job-modal-title" style="color:#fff;">${isEditing ? 'Modificar oferta de venta' : 'Publicar propiedad en venta'}</div><div class="job-modal-subtitle" style="color:#dbeafe;">${property.name}</div></div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.62rem;color:#475569;margin-bottom:8px;">Precio sugerido: <strong>$${referenceValue.toLocaleString('es-CL')}</strong></div>
          <label for="corredora-sale-price" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Precio de publicación ($)</label>
          <input id="corredora-sale-price" type="number" min="1" step="100000" value="${listing ? Number(listing.askingPrice) : referenceValue}" oninput="updateCorredoraSalePreview('${property.id}')" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px;">
          <div id="corredora-sale-preview" style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:.60rem;color:#475569;margin-bottom:9px;"></div>
          <label for="corredora-sale-payout" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Abonar el resultado de la venta en</label>
          <select id="corredora-sale-payout" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;">${payoutOptions.map(option => `<option value="${option.id}" ${option.id === defaultPayout ? 'selected' : ''}>${option.label}</option>`).join('')}</select>
          <div id="corredora-sale-error" style="display:none;margin-top:8px;padding:7px;border:1px solid #fecaca;border-radius:5px;background:#fef2f2;color:#b91c1c;font-size:.6rem;"></div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;">Cancelar</button>
            <button type="button" onclick="publishCorredoraSale('${property.id}','${listing?.id || ''}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;">${isEditing ? 'Guardar cambios' : 'Publicar oferta'}</button>
          </div>
        </div>
      </div>
    </div>`;
  updateCorredoraSalePreview(property.id);
}

function updateCorredoraSalePreview(propertyId) {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  const preview = document.getElementById('corredora-sale-preview');
  if (!property || !preview) return;
  const price = Math.max(0, Number(document.getElementById('corredora-sale-price')?.value) || 0);
  const commission = Math.round(price * 0.02);
  const mortgage = (state.finances.debts || []).find(debt => debt.id === property.mortgageDebtId);
  const estimatedNet = Math.max(0, price - commission - (Number(mortgage?.remainingBalance) || 0));
  const probabilityLabel = getCorredoraSaleProbabilityLabel(price, property.value);
  preview.innerHTML = `Tasación comercial de la propiedad: <strong>$${Number(property.value).toLocaleString('es-CL')}</strong><br/>Probabilidad de venta estimada: <strong>${probabilityLabel}</strong><br/>Comisión de venta (2%): <strong>$${commission.toLocaleString('es-CL')}</strong>${property.mortgageDebtId ? `<br/>Saldo hipotecario pendiente estimado: $${(Number(mortgage?.remainingBalance) || 0).toLocaleString('es-CL')}` : ''}<br/>Monto neto estimado: <strong>$${estimatedNet.toLocaleString('es-CL')}</strong>`;
}

function publishCorredoraSale(propertyId, listingId = '') {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  if (!property) return;
  if (!Array.isArray(state.assets.propertyListings)) state.assets.propertyListings = [];
  const existingListing = listingId
    ? state.assets.propertyListings.find(listing => listing.id === listingId && listing.status === 'active')
    : null;
  if (listingId && !existingListing) return;
  if (!existingListing && state.assets.propertyListings.some(listing => listing.propertyInstanceId === property.id && listing.status === 'active')) return;
  const askingPrice = Math.round(Number(document.getElementById('corredora-sale-price')?.value) || 0);
  const payoutAccountId = document.getElementById('corredora-sale-payout')?.value || 'cash';
  const error = document.getElementById('corredora-sale-error');
  if (askingPrice <= 0) {
    if (error) {
      error.style.display = 'block';
      error.textContent = 'Ingresa un precio de publicación mayor que cero.';
    }
    return;
  }

  if (existingListing) {
    existingListing.askingPrice = askingPrice;
    existingListing.payoutAccountId = payoutAccountId;
    existingListing.propertyName = property.name;
  } else {
    state.assets.propertyListings.push({
      id: `sale_listing_${property.id}_${Date.now()}`,
      propertyInstanceId: property.id,
      propertyCatalogId: property.catalogId || null,
      propertyName: property.name,
      referenceValue: Number(property.value) || askingPrice,
      askingPrice,
      commissionRate: 0.02,
      payoutAccountId,
      elapsedMonths: 0,
      status: 'active',
      listedDate: { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 }
    });
  }
  closeBancoModal();
  renderCorredoraSalesManagement();
}

function cancelCorredoraSaleListing(listingId) {
  const listing = (state.assets.propertyListings || []).find(item => item.id === listingId && item.status === 'active');
  if (!listing) return;
  listing.status = 'withdrawn';
  listing.withdrawnDate = { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 };
  renderCorredoraSalesManagement();
}

function processDailyCorredoraSales() {
  const evaluationDays = [6, 15, 28];
  const currentDay = Number(state.simulation.day) || 1;
  if (!evaluationDays.includes(currentDay)) return;
  if (!Array.isArray(state.assets.propertyListings)) state.assets.propertyListings = [];
  const completedSales = [];
  state.assets.propertyListings.forEach(listing => {
    if (listing.status !== 'active') return;
    const evaluationKey = `${Number(state.simulation.year) || 1}-${Number(state.simulation.month) || 0}-${currentDay}`;
    if (listing.lastEvaluationDate === evaluationKey) return;
    listing.lastEvaluationDate = evaluationKey;
    const property = (state.assets.properties || []).find(item => item.id === listing.propertyInstanceId);
    if (!property) {
      listing.status = 'withdrawn';
      return;
    }
    const listingStart = listing.listedDate || {};
    listing.elapsedMonths = Math.max(0, (((Number(state.simulation.year) || 1) - (Number(listingStart.year) || 1)) * 12)
      + (Number(state.simulation.month) || 0) - (Number(listingStart.month) || 0));
    if (Math.random() >= getCorredoraSaleProbability(listing.askingPrice, listing.referenceValue)) return;

    const price = Math.round(Number(listing.askingPrice) || 0);
    const commission = Math.round(price * (Number(listing.commissionRate) || 0.02));
    const mortgage = (state.finances.debts || []).find(debt => debt.id === property.mortgageDebtId);
    const mortgagePayoff = Math.max(0, Number(mortgage?.remainingBalance) || 0);
    const netProceeds = price - commission - mortgagePayoff;
    if (netProceeds < 0) return;

    withFinancialMovementDetail(`Venta de propiedad: ${property.name}`, () => {
      state.finances.cash = (Number(state.finances.cash) || 0) + price;
    });
    withFinancialMovementDetail(`Comisión por venta de ${property.name}`, () => chargeCorredoraSource('cash', commission, `Comisión por venta de ${property.name}`));
    if (mortgagePayoff > 0) {
      withFinancialMovementDetail(`Pago de saldo hipotecario por venta de ${property.name}`, () => chargeCorredoraSource('cash', mortgagePayoff, `Pago de saldo hipotecario por venta de ${property.name}`));
      state.finances.debts = state.finances.debts.filter(debt => debt.id !== mortgage.id);
      state.finances.insurances = (state.finances.insurances || []).filter(policy => policy.loanId !== mortgage.id);
    }
    if (listing.payoutAccountId !== 'cash' && netProceeds > 0) {
      const payoutAccount = (state.finances.bankAccounts || []).find(account => account.id === listing.payoutAccountId && account.type !== 'credit');
      if (payoutAccount) {
        withFinancialMovementDetail(`Abono neto de venta de ${property.name}`, () => {
          state.finances.cash = Math.max(0, (Number(state.finances.cash) || 0) - netProceeds);
          creditBankAccount(payoutAccount.id, netProceeds);
        });
      } else {
        listing.payoutAccountId = 'cash';
      }
    }
    const wasPrimarySold = state.assets.primaryResidence
      && state.assets.primaryResidence.type === 'owned'
      && state.assets.primaryResidence.id === property.id;
    const soldMarketRent = wasPrimarySold ? getResidenceMarketRent({ type: 'owned', record: property }) : 0;
    state.assets.properties = state.assets.properties.filter(item => item.id !== property.id);
    if (wasPrimarySold) state.assets.primaryResidence = null;
    listing.status = 'sold';
    listing.soldDate = { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 };
    listing.commissionPaid = commission;
    listing.mortgagePayoff = mortgagePayoff;
    listing.netProceeds = netProceeds;
    completedSales.push({ propertyName: property.name, price, commission, mortgagePayoff, netProceeds, wasPrimarySold, soldMarketRent });
  });

  if (typeof updateMonthlyDebtTotal === 'function') updateMonthlyDebtTotal();
  if (completedSales.length && state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'corredora_ventas') renderCorredoraSalesManagement();
  if (typeof updateHUD === 'function') updateHUD();
  const displacedSale = completedSales.find(sale => sale.wasPrimarySold);
  if (displacedSale) {
    openResidenceDisplacementModal({
      lostPropertyName: displacedSale.propertyName,
      reasonLabel: `Se concretó la venta de ${displacedSale.propertyName} (neto recibido: $${displacedSale.netProceeds.toLocaleString('es-CL')}).`,
      fromRent: displacedSale.soldMarketRent
    });
  } else if (completedSales.length && typeof alertUpcomingBankFeature === 'function') {
    const saleMessages = completedSales.map(sale => `${sale.propertyName}: venta $${sale.price.toLocaleString('es-CL')}, comisión $${sale.commission.toLocaleString('es-CL')}${sale.mortgagePayoff ? `, saldo hipotecario $${sale.mortgagePayoff.toLocaleString('es-CL')}` : ''}, neto recibido $${sale.netProceeds.toLocaleString('es-CL')}`).join('<br/>');
    alertUpcomingBankFeature(completedSales.length === 1 ? '¡Propiedad vendida!' : '¡Ventas concretadas!', saleMessages);
  }
}

function getCorredoraMarketRent(property) {
  const catalogProperty = corredoraHousingCatalog.find(item => item.id === property.catalogId);
  if (catalogProperty) return Number(catalogProperty.monthlyRent) || 0;
  return Math.round((Number(property.value) || 0) * 0.0035 / 10000) * 10000;
}

function renderCorredoraRentalManagement() {
  const container = document.getElementById('hub-stage-sections');
  if (!container) return;
  state.interface.investmentSubView = 'corredora_arriendos';
  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  if (titleElem) titleElem.innerText = 'Gestionar Arriendo';
  if (subtitleElem) subtitleElem.innerText = 'Publica tus propiedades y administra los ingresos por arriendo';

  const properties = Array.isArray(state.assets.properties) ? state.assets.properties : [];
  const listings = Array.isArray(state.assets.propertyRentalListings) ? state.assets.propertyRentalListings : [];
  const activePropertyIds = new Set(listings.filter(listing => ['active', 'rented'].includes(listing.status)).map(listing => listing.propertyInstanceId));
  const availableProperties = properties.filter(property => !activePropertyIds.has(property.id));
  const activeOffers = listings.filter(listing => listing.status === 'active');
  const rentedListings = listings.filter(listing => listing.status === 'rented');
  const closedListings = listings.filter(listing => listing.status === 'closed').slice(-5).reverse();

  container.innerHTML = `
    <div class="personal-subview-box">
      <div class="personal-subview-top">
        <span style="font-size:.86rem;font-weight:800;color:#047857;">Publicar una propiedad en arriendo</span>
        <button type="button" class="personal-subview-back-btn" onclick="renderCorredoraMain()"><span>◀ Volver</span></button>
      </div>
      ${availableProperties.length ? `
        <div style="display:grid;gap:6px;margin-bottom:12px;">
          ${availableProperties.map(property => `
            <article style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 9px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;">
              <div style="min-width:0;"><div style="font-size:.66rem;font-weight:800;color:#0f172a;">${property.icon || '🏠'} ${property.name}</div><div style="font-size:.57rem;color:#64748b;">Valor de arriendo referencial del sector: $${getCorredoraMarketRent(property).toLocaleString('es-CL')}/mes</div></div>
              <button type="button" onclick="openCorredoraRentalModal('${property.id}')" style="flex-shrink:0;padding:7px 10px;border:0;border-radius:5px;background:#047857;color:#fff;font-size:.57rem;font-weight:800;cursor:pointer;">Publicar arriendo</button>
            </article>`).join('')}
        </div>` : '<div style="padding:12px;border:1px solid #e2e8f0;border-radius:7px;background:#f8fafc;color:#64748b;font-size:.64rem;margin-bottom:10px;">No tienes propiedades propias disponibles para publicar en arriendo.</div>'}
      ${activeOffers.length ? `
        <section style="border-top:1px solid #e2e8f0;padding-top:10px;">
          <div style="font-size:.75rem;font-weight:800;color:#0f172a;margin-bottom:7px;">Ofertas de arriendo publicadas</div>
          <div style="display:grid;gap:6px;">
            ${activeOffers.map(listing => `
              <article style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 9px;border:1px solid #a7f3d0;border-radius:7px;background:#f0fdf4;">
                <div style="min-width:0;"><div style="font-size:.63rem;font-weight:800;color:#0f172a;">${listing.propertyName}</div><div style="font-size:.56rem;color:#475569;">Canon publicado: $${Number(listing.askingRent).toLocaleString('es-CL')}/mes · ${Number(listing.elapsedMonths) || 0} ${Number(listing.elapsedMonths) === 1 ? 'mes' : 'meses'} publicada</div></div>
                <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
                  <button type="button" onclick="openCorredoraRentalModal('${listing.propertyInstanceId}','${listing.id}')" style="padding:6px 8px;border:1px solid #047857;border-radius:5px;background:#fff;color:#047857;font-size:.54rem;font-weight:700;cursor:pointer;">Modificar oferta</button>
                  <button type="button" onclick="cancelCorredoraRentalListing('${listing.id}')" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:5px;background:#fff;color:#475569;font-size:.54rem;font-weight:700;cursor:pointer;">Retirar oferta</button>
                </div>
              </article>`).join('')}
          </div>
        </section>` : ''}
      ${rentedListings.length ? `
        <section style="border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px;">
          <div style="font-size:.75rem;font-weight:800;color:#0f172a;margin-bottom:7px;">Propiedades arrendadas</div>
          <div style="display:grid;gap:6px;">
            ${rentedListings.map(listing => `
              <article style="padding:8px 9px;border:1px solid #bbf7d0;border-radius:7px;background:#f0fdf4;">
                <div style="display:flex;justify-content:space-between;gap:8px;font-size:.59rem;color:#334155;"><strong>${listing.propertyName}</strong><span>Arriendo mensual: $${Number(listing.askingRent).toLocaleString('es-CL')}</span></div>
                <div style="margin-top:3px;font-size:.55rem;color:#475569;">Comisión mensual (5%): $${Math.round(Number(listing.askingRent) * 0.05).toLocaleString('es-CL')} · Ingreso neto: <strong>$${Math.round(Number(listing.askingRent) * 0.95).toLocaleString('es-CL')}</strong></div>
                <div style="margin-top:3px;font-size:.53rem;color:#64748b;">Abono en: ${getCorredoraFundingSourceLabel(listing.payoutAccountId)}</div>
                <button type="button" onclick="closeCorredoraRentalContract('${listing.id}')" style="margin-top:6px;padding:5px 8px;border:1px solid #b91c1c;border-radius:5px;background:#fff;color:#b91c1c;font-size:.53rem;font-weight:700;cursor:pointer;">Terminar contrato</button>
              </article>`).join('')}
          </div>
        </section>` : ''}
      ${closedListings.length ? `
        <section style="border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px;">
          <div style="font-size:.72rem;font-weight:800;color:#475569;margin-bottom:6px;">Arriendos finalizados</div>
          ${closedListings.map(listing => `<div style="padding:5px 7px;font-size:.55rem;color:#64748b;">${listing.propertyName} · Ingresos netos: $${Number(listing.netIncomeTotal || 0).toLocaleString('es-CL')} · Comisión: $${Number(listing.commissionTotal || 0).toLocaleString('es-CL')}</div>`).join('')}
        </section>` : ''}
      <div style="margin-top:8px;font-size:.54rem;line-height:1.35;color:#64748b;">La administración descuenta una comisión del 5% de cada canon mensual. El precio influye en la posibilidad de encontrar arrendatario.</div>
    </div>`;
}

function openCorredoraRentalModal(propertyId, listingId = null) {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  const listing = listingId
    ? (state.assets.propertyRentalListings || []).find(item => item.id === listingId && item.status === 'active')
    : null;
  const modalRoot = document.getElementById('banco-modal-root');
  if (!property || !modalRoot || (listingId && !listing)) return;
  const marketRent = getCorredoraMarketRent(property);
  const fundingSources = getCorredoraFundingSources();
  const payoutAccountId = listing?.payoutAccountId || fundingSources[0]?.id || 'cash';

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:430px;border-color:#047857;">
        <div class="job-modal-header" style="background:#047857;color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,.18);">🔑</div>
          <div><div class="job-modal-title" style="color:#fff;">${listing ? 'Modificar oferta de arriendo' : 'Publicar propiedad en arriendo'}</div><div class="job-modal-subtitle" style="color:#d1fae5;">${property.name}</div></div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="font-size:.62rem;color:#475569;margin-bottom:8px;">Valor de arriendo referencial del sector: <strong>$${marketRent.toLocaleString('es-CL')}/mes</strong></div>
          <label for="corredora-rent-price" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Canon mensual publicado ($)</label>
          <input id="corredora-rent-price" type="number" min="1" step="10000" value="${listing ? Number(listing.askingRent) : marketRent}" oninput="updateCorredoraRentalPreview('${property.id}')" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px;">
          <div id="corredora-rent-preview" style="padding:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:.60rem;color:#475569;margin-bottom:9px;"></div>
          <label for="corredora-rent-payout" style="display:block;font-size:.63rem;font-weight:700;color:#334155;margin-bottom:4px;">Abonar ingresos netos en</label>
          <select id="corredora-rent-payout" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;">${fundingSources.map(source => `<option value="${source.id}" ${source.id === payoutAccountId ? 'selected' : ''}>${source.label}</option>`).join('')}</select>
          <div id="corredora-rent-error" style="display:none;margin-top:8px;padding:7px;border:1px solid #fecaca;border-radius:5px;background:#fef2f2;color:#b91c1c;font-size:.6rem;"></div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;">Cancelar</button>
            <button type="button" onclick="publishCorredoraRental('${property.id}','${listing?.id || ''}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#047857;color:#fff;font-weight:800;">${listing ? 'Guardar cambios' : 'Publicar oferta'}</button>
          </div>
        </div>
      </div>
    </div>`;
  updateCorredoraRentalPreview(property.id);
}

function updateCorredoraRentalPreview(propertyId) {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  const preview = document.getElementById('corredora-rent-preview');
  if (!property || !preview) return;
  const askingRent = Math.max(0, Number(document.getElementById('corredora-rent-price')?.value) || 0);
  preview.innerHTML = `Comisión de administración (5%): <strong>$${Math.round(askingRent * 0.05).toLocaleString('es-CL')}/mes</strong><br/>Ingreso neto estimado: <strong>$${Math.round(askingRent * 0.95).toLocaleString('es-CL')}/mes</strong><br/>Probabilidad de encontrar arrendatario: <strong>${getCorredoraSaleProbabilityLabel(askingRent, getCorredoraMarketRent(property))}</strong>`;
}

function publishCorredoraRental(propertyId, listingId = '') {
  const property = (state.assets.properties || []).find(item => item.id === propertyId);
  if (!property) return;
  if (!Array.isArray(state.assets.propertyRentalListings)) state.assets.propertyRentalListings = [];
  const existingListing = listingId
    ? state.assets.propertyRentalListings.find(listing => listing.id === listingId && listing.status === 'active')
    : null;
  if (listingId && !existingListing) return;
  if (!existingListing && state.assets.propertyRentalListings.some(listing => listing.propertyInstanceId === property.id && ['active', 'rented'].includes(listing.status))) return;
  const askingRent = Math.round(Number(document.getElementById('corredora-rent-price')?.value) || 0);
  const payoutAccountId = document.getElementById('corredora-rent-payout')?.value || 'cash';
  const error = document.getElementById('corredora-rent-error');
  if (askingRent <= 0) {
    if (error) {
      error.style.display = 'block';
      error.textContent = 'Ingresa un canon mensual mayor que cero.';
    }
    return;
  }

  if (existingListing) {
    existingListing.askingRent = askingRent;
    existingListing.payoutAccountId = payoutAccountId;
  } else {
    state.assets.propertyRentalListings.push({
      id: `rental_listing_${property.id}_${Date.now()}`,
      propertyInstanceId: property.id,
      propertyName: property.name,
      marketRent: getCorredoraMarketRent(property),
      askingRent,
      commissionRate: 0.05,
      payoutAccountId,
      elapsedMonths: 0,
      status: 'active',
      listedDate: { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 }
    });
  }
  closeBancoModal();
  renderCorredoraRentalManagement();
}

function processDailyCorredoraRentals() {
  if (!Array.isArray(state.assets.propertyRentalListings)) state.assets.propertyRentalListings = [];
  const evaluationDays = [6, 15, 28];
  const day = Number(state.simulation.day) || 1;
  if (!evaluationDays.includes(day)) return;
  const newTenants = [];
  state.assets.propertyRentalListings.forEach(listing => {
    if (listing.status !== 'active') return;
    const evaluationKey = `${Number(state.simulation.year) || 1}-${Number(state.simulation.month) || 0}-${day}`;
    if (listing.lastEvaluationDate === evaluationKey) return;
    listing.lastEvaluationDate = evaluationKey;
    const property = (state.assets.properties || []).find(item => item.id === listing.propertyInstanceId);
    if (!property) {
      listing.status = 'closed';
      return;
    }
    const listedDate = listing.listedDate || {};
    listing.elapsedMonths = Math.max(0, ((Number(state.simulation.year) - (Number(listedDate.year) || 1)) * 12)
      + Number(state.simulation.month) - (Number(listedDate.month) || 0));
    if (Math.random() >= getCorredoraSaleProbability(listing.askingRent, listing.marketRent)) return;
    listing.status = 'rented';
    listing.tenantStartDate = { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day };
    listing.nextRentMonthIndex = getCorredoraMonthIndex(state.simulation.year, state.simulation.month) + 1;
    listing.monthsPaid = 0;
    listing.netIncomeTotal = 0;
    listing.commissionTotal = 0;
    const wasPrimaryRentedOut = state.assets.primaryResidence
      && state.assets.primaryResidence.type === 'owned'
      && state.assets.primaryResidence.id === property.id;
    const rentedOutMarketRent = wasPrimaryRentedOut ? getResidenceMarketRent({ type: 'owned', record: property }) : 0;
    if (wasPrimaryRentedOut) state.assets.primaryResidence = null;
    newTenants.push({ name: listing.propertyName, wasPrimaryRentedOut, rentedOutMarketRent });
  });
  const displacedRental = newTenants.find(item => item.wasPrimaryRentedOut);
  if (displacedRental) {
    openResidenceDisplacementModal({
      lostPropertyName: displacedRental.name,
      reasonLabel: `${displacedRental.name} encontró arrendatario y dejó de estar disponible para habitar.`,
      fromRent: displacedRental.rentedOutMarketRent
    });
  } else if (newTenants.length && typeof alertUpcomingBankFeature === 'function') {
    alertUpcomingBankFeature(newTenants.length === 1 ? '¡Propiedad arrendada!' : '¡Propiedades arrendadas!', newTenants.map(item => `${item.name} encontró arrendatario.`).join('<br/>'));
  }
  if (newTenants.length && state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'corredora_arriendos') renderCorredoraRentalManagement();
}

function processMonthlyCorredoraRentals() {
  if (!Array.isArray(state.assets.propertyRentalListings)) return;
  const monthIndex = getCorredoraMonthIndex(state.simulation.year, state.simulation.month);
  state.assets.propertyRentalListings.forEach(listing => {
    if (listing.status !== 'rented' || monthIndex < Number(listing.nextRentMonthIndex)) return;
    const grossRent = Math.max(0, Math.round(Number(listing.askingRent) || 0));
    const commission = Math.round(grossRent * 0.05);
    const netRent = grossRent - commission;
    const account = (state.finances.bankAccounts || []).find(item => item.id === listing.payoutAccountId && item.type !== 'credit');
    const depositDetail = `Arriendo mensual recibido: ${listing.propertyName}`;
    const commissionDetail = `Comisión corredora (5%): ${listing.propertyName}`;

    if (listing.payoutAccountId === 'cash' || !account) {
      withFinancialMovementDetail(depositDetail, () => { state.finances.cash = (Number(state.finances.cash) || 0) + grossRent; });
      withFinancialMovementDetail(commissionDetail, () => { state.finances.cash = Math.max(0, (Number(state.finances.cash) || 0) - commission); });
    } else {
      withFinancialMovementDetail(depositDetail, () => creditBankAccount(account.id, grossRent));
      withFinancialMovementDetail(commissionDetail, () => debitBankAccountWithCreditLine(account.id, commission));
    }
    listing.monthsPaid = (Number(listing.monthsPaid) || 0) + 1;
    listing.netIncomeTotal = (Number(listing.netIncomeTotal) || 0) + netRent;
    listing.commissionTotal = (Number(listing.commissionTotal) || 0) + commission;
    if (!Array.isArray(listing.rentPaymentHistory)) listing.rentPaymentHistory = [];
    listing.rentPaymentHistory.push({
      year: Number(state.simulation.year) || 1,
      month: Number(state.simulation.month) || 0,
      day: Number(state.simulation.day) || 1,
      amount: netRent
    });
    listing.nextRentMonthIndex = monthIndex + 1;
  });
  if (state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'corredora_arriendos') renderCorredoraRentalManagement();
  if (typeof updateHUD === 'function') updateHUD();
}

function cancelCorredoraRentalListing(listingId) {
  const listing = (state.assets.propertyRentalListings || []).find(item => item.id === listingId && item.status === 'active');
  if (!listing) return;
  listing.status = 'withdrawn';
  listing.withdrawnDate = { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 };
  renderCorredoraRentalManagement();
}

function closeCorredoraRentalContract(listingId) {
  const listing = (state.assets.propertyRentalListings || []).find(item => item.id === listingId && item.status === 'rented');
  if (!listing || !window.confirm(`¿Terminar el arriendo de ${listing.propertyName}?`)) return;
  listing.status = 'closed';
  listing.closedDate = { year: Number(state.simulation.year) || 1, month: Number(state.simulation.month) || 0, day: Number(state.simulation.day) || 1 };
  renderCorredoraRentalManagement();
}

function openCorredoraTransactionModal(propertyId, transactionType, returnMode = 'venta') {
  const property = corredoraHousingCatalog.find(item => item.id === propertyId);
  const modalRoot = document.getElementById('banco-modal-root');
  if (!property || !modalRoot || !['compra', 'arriendo'].includes(transactionType)) return;

  const isPurchase = transactionType === 'compra';
  const today = {
    year: Number(state.simulation.year) || 1,
    month: Number(state.simulation.month) || 0,
    day: Number(state.simulation.day) || 1
  };
  const monthLength = getCorredoraMonthLength(today.year, today.month);
  const initialProratedRent = isPurchase
    ? 0
    : Math.round(property.monthlyRent * (monthLength - today.day + 1) / monthLength);
  const amount = isPurchase ? property.value : property.monthlyRent + initialProratedRent;
  const fundingSources = getCorredoraFundingSources();
  const accounts = (state.finances.bankAccounts || []).filter(account => account.type !== 'credit');
  const defaultSource = fundingSources.find(source => {
    if (source.id === 'cash') return (Number(state.finances.cash) || 0) >= amount;
    const account = accounts.find(item => item.id === source.id);
    return (Number(account?.balance) || 0) >= amount;
  }) || fundingSources[0];
  const title = isPurchase ? 'Comprar propiedad' : 'Arrendar propiedad';

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" onclick="if(event.target === this) closeBancoModal()">
      <div class="job-modal-card" style="max-width:420px;border-color:${isPurchase ? '#0369a1' : '#047857'};">
        <div class="job-modal-header" style="background:${isPurchase ? '#0369a1' : '#047857'};color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,.18);">${isPurchase ? '🏷️' : '🔑'}</div>
          <div><div class="job-modal-title" style="color:#fff;">${title}</div><div class="job-modal-subtitle" style="color:#e0f2fe;">${property.name}</div></div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <div style="margin-bottom:10px;font-size:.68rem;color:#334155;">${isPurchase ? `Precio: <strong>${property.priceUF.toLocaleString('es-CL')} UF ($${property.value.toLocaleString('es-CL')} aprox.)</strong>` : `Mes de garantía: <strong>$${property.monthlyRent.toLocaleString('es-CL')}</strong><br/>Arriendo proporcional hasta fin de mes: <strong>$${initialProratedRent.toLocaleString('es-CL')}</strong><br/>Total inicial: <strong>$${amount.toLocaleString('es-CL')}</strong>`}</div>
          <label for="corredora-funding-source" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Pagar desde</label>
          <select id="corredora-funding-source" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;">
            ${fundingSources.map(source => `<option value="${source.id}" ${source.id === defaultSource.id ? 'selected' : ''}>${source.label}</option>`).join('')}
          </select>
          <div id="corredora-transaction-error" style="display:none;margin-top:8px;padding:7px 9px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#b91c1c;font-size:.60rem;font-weight:700;"></div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
            <button type="button" onclick="closeBancoModal()" style="flex:1;min-width:90px;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-weight:700;">Cancelar</button>
            <button type="button" onclick="confirmCorredoraTransaction('${property.id}','${transactionType}','${returnMode}')" style="flex:1.3;min-width:130px;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;">${isPurchase ? 'Comprar al contado' : 'Confirmar arriendo'}</button>
            ${isPurchase ? `<button type="button" onclick="openCorredoraMortgage('${property.id}')" style="flex:1 0 100%;padding:8px;border:1px solid #0369a1;border-radius:6px;background:#fff;color:#0369a1;font-weight:800;">Pedir crédito hipotecario</button>` : ''}
          </div>
        </div>
      </div>
    </div>`;
}

function confirmCorredoraTransaction(propertyId, transactionType, returnMode = 'venta') {
  const property = corredoraHousingCatalog.find(item => item.id === propertyId);
  const sourceId = document.getElementById('corredora-funding-source')?.value || 'cash';
  const errorEl = document.getElementById('corredora-transaction-error');
  if (!property || !['compra', 'arriendo'].includes(transactionType)) return;

  const date = {
    year: Number(state.simulation.year) || 1,
    month: Number(state.simulation.month) || 0,
    day: Number(state.simulation.day) || 1
  };
  const initialProratedRent = transactionType === 'arriendo'
    ? Math.round(property.monthlyRent * (getCorredoraMonthLength(date.year, date.month) - date.day + 1) / getCorredoraMonthLength(date.year, date.month))
    : 0;
  const amount = transactionType === 'compra' ? property.value : property.monthlyRent + initialProratedRent;
  const account = sourceId === 'cash'
    ? null
    : (state.finances.bankAccounts || []).find(item => item.id === sourceId && item.type !== 'credit');
  const available = sourceId === 'cash'
    ? Number(state.finances.cash) || 0
    : account ? getBankAccountSpendableBalance(account.id) : 0;
  if (available < amount || (sourceId !== 'cash' && !account)) {
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.textContent = `Saldo insuficiente. Se requieren $${amount.toLocaleString('es-CL')} en la fuente seleccionada.`;
    }
    return;
  }

  const movementDetail = transactionType === 'compra'
    ? `Compra de propiedad: ${property.name}`
    : `Pago de garantía y arriendo inicial: ${property.name}`;
  withFinancialMovementDetail(movementDetail, () => {
    if (sourceId === 'cash') state.finances.cash = available - amount;
    else debitBankAccountWithCreditLine(account.id, amount);
  });

  let newResidenceTarget = null;
  if (transactionType === 'compra') {
    if (!Array.isArray(state.assets.properties)) state.assets.properties = [];
    const newPropertyId = `corredora_${property.id}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    state.assets.properties.push({
      id: newPropertyId,
      catalogId: property.id,
      name: property.name,
      sub: property.preferenceName,
      icon: property.icon,
      value: property.value,
      purchaseValue: property.value,
      baseMarketValue: property.value,
      conditionState: 'normal',
      priceUF: property.priceUF,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      landArea: property.landArea || null,
      purchaseDate: date
    });
    newResidenceTarget = { type: 'owned', id: newPropertyId };
  } else {
    if (!Array.isArray(state.assets.rentedProperties)) state.assets.rentedProperties = [];
    const newRentalId = `arriendo_${property.id}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    state.assets.rentedProperties.push({
      id: newRentalId,
      catalogId: property.id,
      name: property.name,
      monthlyRent: property.monthlyRent,
      securityDeposit: property.monthlyRent,
      paymentSourceId: sourceId,
      startDate: date,
      startMonthIndex: getCorredoraMonthIndex(date.year, date.month),
      lastRentChargedMonthIndex: getCorredoraMonthIndex(date.year, date.month),
      initialRentPrepaid: initialProratedRent,
      unpaidRent: 0,
      active: true
    });
    newResidenceTarget = { type: 'rented', id: newRentalId };
  }

  closeBancoModal();
  renderCorredoraStage(returnMode);
  if (typeof updateHUD === 'function') updateHUD();
  if (newResidenceTarget && !getPrimaryResidenceRecord()) {
    openResidenceMoveModal({
      targetType: newResidenceTarget.type,
      targetId: newResidenceTarget.id,
      mode: 'first_home',
      introText: transactionType === 'compra'
        ? `Compraste ${property.name} y te irás a vivir ahí.`
        : `Arrendaste ${property.name} y te irás a vivir ahí.`
    });
  }
}

function openCorredoraMortgage(propertyId) {
  closeBancoModal();
  selectHudTab('inversiones');
  renderBancoStage('credito_hipotecario', propertyId);
}

function getCorredoraDepositRefundPercent(wellbeingPercent) {
  const wellbeing = Math.max(0, Math.min(100, Number(wellbeingPercent) || 0));
  const points = [[0, 0], [10, 40], [40, 80], [49, 98], [50, 100]];
  if (wellbeing >= 50) return 100;
  for (let index = 1; index < points.length; index += 1) {
    const [upperWellbeing, upperRefund] = points[index];
    const [lowerWellbeing, lowerRefund] = points[index - 1];
    if (wellbeing <= upperWellbeing) {
      return lowerRefund + ((wellbeing - lowerWellbeing) / (upperWellbeing - lowerWellbeing)) * (upperRefund - lowerRefund);
    }
  }
  return 100;
}

function chargeCorredoraSource(sourceId, amount, detail = 'Pago de arriendo') {
  const charge = Math.max(0, Math.round(Number(amount) || 0));
  if (sourceId === 'cash') {
    const available = Number(state.finances.cash) || 0;
    const paid = Math.min(available, charge);
    withFinancialMovementDetail(detail, () => { state.finances.cash = available - paid; });
    return paid;
  }
  const account = (state.finances.bankAccounts || []).find(item => item.id === sourceId && item.type !== 'credit');
  if (!account) return 0;
  const available = Number(account.balance) || 0;
  const paid = Math.min(available, charge);
  withFinancialMovementDetail(detail, () => { account.balance = available - paid; });
  return paid;
}

function creditCorredoraSource(sourceId, amount, detail = 'Abono de arriendo') {
  const credit = Math.max(0, Math.round(Number(amount) || 0));
  if (sourceId === 'cash') {
    withFinancialMovementDetail(detail, () => { state.finances.cash = (Number(state.finances.cash) || 0) + credit; });
    return;
  }
  const account = (state.finances.bankAccounts || []).find(item => item.id === sourceId && item.type !== 'credit');
  if (account) withFinancialMovementDetail(detail, () => { account.balance = (Number(account.balance) || 0) + credit; });
  else withFinancialMovementDetail(detail, () => { state.finances.cash = (Number(state.finances.cash) || 0) + credit; });
}

function processMonthlyCorredoraPayments() {
  if (!Array.isArray(state.assets.rentedProperties)) state.assets.rentedProperties = [];
  const previousMonthIndex = getCorredoraMonthIndex(state.simulation.year, state.simulation.month) - 1;
  if (previousMonthIndex < 0) return;
  const year = Math.floor(previousMonthIndex / 12) + 1;
  const month = previousMonthIndex % 12;

  state.assets.rentedProperties.forEach(rental => {
    if (!rental.active || previousMonthIndex <= Number(rental.lastRentChargedMonthIndex ?? rental.startMonthIndex ?? -1)) return;
    const due = getCorredoraProratedRent(rental, year, month, getCorredoraMonthLength(year, month))
      + (Number(rental.unpaidRent) || 0);
    const paid = chargeCorredoraSource(rental.paymentSourceId, due, `Pago de arriendo: ${rental.name}`);
    rental.unpaidRent = Math.max(0, due - paid);
    rental.lastRentChargedMonthIndex = previousMonthIndex;
  });
  if (state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'main') renderCorredoraMain();
}

function endCorredoraRental(rentalId, returnMode = 'main') {
  const rental = (state.assets.rentedProperties || []).find(item => item.id === rentalId && item.active);
  if (!rental || !window.confirm(`¿Terminar el arriendo de ${rental.name}?`)) return;
  const endDate = {
    year: Number(state.simulation.year) || 1,
    month: Number(state.simulation.month) || 0,
    day: Number(state.simulation.day) || 1
  };
  const endMonthIndex = getCorredoraMonthIndex(endDate.year, endDate.month);
  const endMonthLength = getCorredoraMonthLength(endDate.year, endDate.month);
  let finalRent = 0;
  let prepaidAdjustment = 0;
  if (endMonthIndex === Number(rental.startMonthIndex)) {
    const occupiedRent = getCorredoraProratedRent(rental, endDate.year, endDate.month, endDate.day);
    prepaidAdjustment = Math.max(0, (Number(rental.initialRentPrepaid) || 0) - occupiedRent);
  } else if (endMonthIndex > Number(rental.lastRentChargedMonthIndex ?? rental.startMonthIndex)) {
    finalRent = getCorredoraProratedRent(rental, endDate.year, endDate.month, endDate.day);
  }

  const pendingRent = Number(rental.unpaidRent) || 0;
  const finalRentPaid = chargeCorredoraSource(rental.paymentSourceId, finalRent + pendingRent, `Arriendo proporcional de salida: ${rental.name}`);
  const remainingRentDue = Math.max(0, finalRent + pendingRent - finalRentPaid);
  const wellbeing = Math.max(0, Math.min(100, typeof getWellbeingBreakdown === 'function' ? getWellbeingBreakdown().total : (Number(state.wellbeing.mentalPeace) || 0)));
  const refundPercent = getCorredoraDepositRefundPercent(wellbeing);
  const depositRefund = Math.round((Number(rental.securityDeposit) || 0) * refundPercent / 100);
  creditCorredoraSource(rental.paymentSourceId, depositRefund, `Devolución de mes de garantía: ${rental.name}`);
  creditCorredoraSource(rental.paymentSourceId, prepaidAdjustment, `Devolución de arriendo prepagado: ${rental.name}`);

  const wasPrimaryRental = state.assets.primaryResidence
    && state.assets.primaryResidence.type === 'rented'
    && state.assets.primaryResidence.id === rental.id;
  const endedRentalMarketRent = wasPrimaryRental ? getResidenceMarketRent({ type: 'rented', record: rental }) : 0;

  rental.active = false;
  rental.endDate = endDate;
  rental.depositRefund = depositRefund;
  rental.depositRefundPercent = refundPercent;
  rental.finalRentDue = remainingRentDue;
  rental.unpaidRent = remainingRentDue;
  if (wasPrimaryRental) state.assets.primaryResidence = null;
  if (returnMode === 'main') renderCorredoraMain();
  else renderCorredoraStage(returnMode);
  if (typeof updateHUD === 'function') updateHUD();

  const depositDeduction = Math.max(0, (Number(rental.securityDeposit) || 0) - depositRefund);
  const refundMessage = `Garantía devuelta: $${depositRefund.toLocaleString('es-CL')}.`;
  const damageMessage = depositDeduction > 0
    ? ` Descontado por daños en la propiedad: $${depositDeduction.toLocaleString('es-CL')}.`
    : '';

  if (wasPrimaryRental) {
    openResidenceDisplacementModal({
      lostPropertyName: rental.name,
      reasonLabel: `Terminaste el arriendo de ${rental.name}. ${refundMessage}${damageMessage}`,
      fromRent: endedRentalMarketRent
    });
  } else if (typeof alertUpcomingBankFeature === 'function') {
    alertUpcomingBankFeature('Arriendo terminado', `${refundMessage}${damageMessage}`);
  }
}

function openResidenceMoveModal(options) {
  if (typeof enqueueModalNotification === 'function') {
    enqueueModalNotification(() => renderResidenceMoveModal(options));
    return;
  }
  renderResidenceMoveModal(options);
}

function renderResidenceMoveModal({ targetType, targetId, mode = 'manual', introText = '' }) {
  const modalRoot = document.getElementById('banco-modal-root');
  const eligible = getEligibleResidences();
  const target = eligible.find(item => item.type === targetType && item.id === targetId);
  if (!modalRoot || !target) return;

  const current = getPrimaryResidenceRecord();
  if (current && current.type === target.type && current.id === target.id) return;

  const movingCost = calculateMovingExpense(current, target);
  const fundingSources = getCorredoraFundingSources();
  const isMandatory = mode === 'first_home';
  const originLabel = current ? `${current.icon} ${current.name}` : 'Sin vivienda (calle)';
  const title = isMandatory ? 'Te mudarás a tu nueva vivienda' : 'Cambiar vivienda habitual';
  const summaryText = introText || `Te mudarás desde <strong>${originLabel}</strong> a <strong>${target.name}</strong>.`;

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop" ${isMandatory ? '' : 'onclick="if(event.target === this) closeBancoModal()"'}>
      <div class="job-modal-card" style="max-width:420px;border-color:#0369a1;">
        <div class="job-modal-header" style="background:#0369a1;color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,.18);">📦</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">${title}</div>
            <div class="job-modal-subtitle" style="color:#e0f2fe;">${target.name}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <p style="margin:0 0 8px;font-size:.72rem;color:#334155;line-height:1.45;">${summaryText}</p>
          <div style="margin-bottom:10px;padding:9px 10px;border:1px solid #bae6fd;border-radius:7px;background:#f0f9ff;font-size:.68rem;color:#0c4a6e;line-height:1.45;">
            Hay gastos de mudanza y ciertos arreglos que debes hacer.<br/>
            <strong>Monto a pagar: $${movingCost.toLocaleString('es-CL')}</strong>
          </div>
          <label for="move-funding-source" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">¿Desde dónde deseas pagar?</label>
          <select id="move-funding-source" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-size:.70rem;">
            ${fundingSources.map(source => `<option value="${source.id}">${source.label}</option>`).join('')}
          </select>
          <div style="margin-top:6px;font-size:.58rem;color:#64748b;">Si el saldo no alcanza, el faltante se descontará del efectivo y quedará registrado como deuda.</div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            ${isMandatory ? '' : '<button type="button" onclick="closeBancoModal()" style="flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#475569;font-weight:700;cursor:pointer;">Cancelar</button>'}
            <button type="button" onclick="confirmResidenceMove('${target.type}','${target.id}')" style="flex:1.4;padding:8px;border:0;border-radius:6px;background:#0369a1;color:#fff;font-weight:800;cursor:pointer;">Confirmar mudanza</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmResidenceMove(targetType, targetId) {
  const eligible = getEligibleResidences();
  const target = eligible.find(item => item.type === targetType && item.id === targetId);
  if (!target) {
    closeBancoModal();
    return;
  }
  const current = getPrimaryResidenceRecord();
  const cost = calculateMovingExpense(current, target);
  const sourceId = document.getElementById('move-funding-source')?.value || 'cash';
  if (cost > 0) {
    payObligatoryExpense({
      amount: cost,
      sourceId,
      detail: `Gastos de mudanza y arreglos hacia ${target.name}`
    });
  }
  state.assets.primaryResidence = { type: target.type, id: target.id };
  closeBancoModal();
  if (typeof updateHUD === 'function') updateHUD();
  if (state.interface.activeHudTab === 'estado' && typeof renderPersonalStage === 'function') {
    renderPersonalStage('main');
  } else if (state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'main' && typeof renderInversionesStage === 'function') {
    renderInversionesStage('main');
  }
}

let pendingDisplacementFromRent = 0;
let pendingDisplacementLostName = '';

function updateDisplacementCostPreview() {
  const targetVal = document.getElementById('displacement-target-select')?.value || 'street';
  const costEl = document.getElementById('displacement-cost-amount');
  if (!costEl) return;
  let toRent = 0;
  if (targetVal !== 'street') {
    const [type, ...idParts] = targetVal.split(':');
    const id = idParts.join(':');
    const target = getEligibleResidences().find(item => item.type === type && item.id === id);
    toRent = target ? getResidenceMarketRent(target) : 0;
  }
  const cost = calculateMovingExpense(pendingDisplacementFromRent, toRent);
  costEl.textContent = `$${cost.toLocaleString('es-CL')}`;
}

function openResidenceDisplacementModal(options) {
  if (typeof enqueueModalNotification === 'function') {
    enqueueModalNotification(() => renderResidenceDisplacementModal(options));
    return;
  }
  renderResidenceDisplacementModal(options);
}

function renderResidenceDisplacementModal({ lostPropertyName, reasonLabel, fromRent = 0 }) {
  const modalRoot = document.getElementById('banco-modal-root');
  if (!modalRoot) return;

  pendingDisplacementFromRent = Math.max(0, Number(fromRent) || 0);
  pendingDisplacementLostName = lostPropertyName || 'tu vivienda anterior';

  const options = getEligibleResidences();
  const fundingSources = getCorredoraFundingSources();
  const hasOptions = options.length > 0;
  const defaultTarget = hasOptions ? options[0] : null;
  const initialCost = calculateMovingExpense(pendingDisplacementFromRent, defaultTarget ? getResidenceMarketRent(defaultTarget) : 0);

  modalRoot.innerHTML = `
    <div class="job-modal-backdrop">
      <div class="job-modal-card" style="max-width:420px;border-color:${hasOptions ? '#d97706' : '#dc2626'};">
        <div class="job-modal-header" style="background:${hasOptions ? '#d97706' : '#dc2626'};color:#fff;padding:12px 14px;">
          <div class="job-modal-icon-badge" style="background:rgba(255,255,255,.18);">${hasOptions ? '📦' : '⚠️'}</div>
          <div>
            <div class="job-modal-title" style="color:#fff;">${hasOptions ? 'Dejaste tu vivienda habitual' : 'Quedaste sin vivienda'}</div>
            <div class="job-modal-subtitle" style="color:#fef3c7;">${pendingDisplacementLostName}</div>
          </div>
        </div>
        <div class="job-modal-body" style="padding:13px 15px;">
          <p style="margin:0 0 8px;font-size:.70rem;color:#334155;line-height:1.45;">${reasonLabel}</p>
          ${hasOptions ? `
            <label for="displacement-target-select" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">Elige dónde te mudarás</label>
            <select id="displacement-target-select" onchange="updateDisplacementCostPreview()" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-size:.70rem;margin-bottom:9px;">
              ${options.map(opt => `<option value="${opt.type}:${opt.id}">${opt.icon} ${opt.name} (${opt.type === 'owned' ? 'Propia' : 'Arrendada'})</option>`).join('')}
              <option value="street">🚶 Quedar sin vivienda (en la calle)</option>
            </select>
          ` : `
            <div style="margin-bottom:9px;padding:8px 10px;border:1px solid #fecaca;border-radius:7px;background:#fef2f2;color:#991b1b;font-size:.68rem;font-weight:700;line-height:1.4;">
              No tienes otra vivienda disponible para mudarte, por lo que quedarás sin vivienda (en la calle).
            </div>
          `}
          <div style="margin-bottom:10px;padding:9px 10px;border:1px solid #fde68a;border-radius:7px;background:#fffbeb;font-size:.68rem;color:#78350f;line-height:1.45;">
            Hay gastos de mudanza y ciertos arreglos que debes hacer.<br/>
            <strong>Monto a pagar: <span id="displacement-cost-amount">$${initialCost.toLocaleString('es-CL')}</span></strong>
          </div>
          <label for="displacement-funding-source" style="display:block;font-size:.64rem;font-weight:700;color:#334155;margin-bottom:4px;">¿Desde dónde deseas pagar?</label>
          <select id="displacement-funding-source" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-size:.70rem;">
            ${fundingSources.map(source => `<option value="${source.id}">${source.label}</option>`).join('')}
          </select>
          <div style="margin-top:6px;font-size:.58rem;color:#64748b;">Si el saldo no alcanza, el faltante se descontará del efectivo y quedará registrado como deuda.</div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <button type="button" onclick="confirmResidenceDisplacement()" style="width:100%;padding:8px;border:0;border-radius:6px;background:${hasOptions ? '#d97706' : '#dc2626'};color:#fff;font-weight:800;cursor:pointer;">${hasOptions ? 'Confirmar mudanza' : 'Aceptar y pagar mudanza'}</button>
          </div>
        </div>
      </div>
    </div>`;
}

function confirmResidenceDisplacement() {
  const selectEl = document.getElementById('displacement-target-select');
  const targetVal = selectEl ? selectEl.value : 'street';
  const sourceId = document.getElementById('displacement-funding-source')?.value || 'cash';

  let chosenTarget = null;
  if (targetVal && targetVal !== 'street') {
    const [type, ...idParts] = targetVal.split(':');
    const id = idParts.join(':');
    chosenTarget = getEligibleResidences().find(item => item.type === type && item.id === id) || null;
  }

  const cost = calculateMovingExpense(pendingDisplacementFromRent, chosenTarget ? getResidenceMarketRent(chosenTarget) : 0);
  if (cost > 0) {
    payObligatoryExpense({
      amount: cost,
      sourceId,
      detail: chosenTarget
        ? `Gastos de mudanza y arreglos hacia ${chosenTarget.name}`
        : `Gastos de mudanza al dejar ${pendingDisplacementLostName}`
    });
  }

  state.assets.primaryResidence = chosenTarget ? { type: chosenTarget.type, id: chosenTarget.id } : null;
  closeBancoModal();
  if (typeof updateHUD === 'function') updateHUD();
  if (state.interface.activeHudTab === 'estado' && typeof renderPersonalStage === 'function') {
    renderPersonalStage('main');
  } else if (state.interface.activeHudTab === 'inversiones' && state.interface.investmentSubView === 'main' && typeof renderInversionesStage === 'function') {
    renderInversionesStage('main');
  }
}