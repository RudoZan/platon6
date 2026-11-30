// Shared Global State & Cross-Module Helpers — educacionFinanciera

const SIMULATION_SESSION_STORAGE_KEY = 'educacionFinanciera.session.v2';
let isSessionSavingEnabled = true;
let saveSessionScheduled = false;

function clearLegacySavedProgress() {
  const storageKey = 'educacionFinanciera.simulationState.v1';
  for (const storageName of ['localStorage', 'sessionStorage']) {
    try {
      window[storageName].removeItem(storageKey);
    } catch (error) {
      console.warn(`No se pudo borrar el progreso antiguo de ${storageName}.`, error);
    }
  }
}

clearLegacySavedProgress();

function restoreSessionIntoDefaultState(defaultState) {
  let saved = null;
  try {
    saved = JSON.parse(window.sessionStorage.getItem(SIMULATION_SESSION_STORAGE_KEY) || 'null');
  } catch (error) {
    console.warn('No se pudo restaurar la sesión guardada.', error);
    return;
  }
  if (!saved || typeof saved !== 'object') return;

  const domains = ['persona', 'config', 'simulation', 'finances', 'assets', 'work', 'wellbeing', 'interface'];
  for (const domain of domains) {
    if (saved[domain] && typeof saved[domain] === 'object' && !Array.isArray(saved[domain])) {
      Object.assign(defaultState[domain], saved[domain]);
    }
  }

  if (saved.persona && saved.persona.lifestyleChoices && typeof saved.persona.lifestyleChoices === 'object') {
    defaultState.persona.lifestyleChoices = Object.assign(
      { home: '', job: '', transport: '' },
      saved.persona.lifestyleChoices
    );
  }

  // Limpiar campos heredados del modelo anterior de bienestar si vienen en sesión guardada
  delete defaultState.wellbeing.healthPhysical;
  delete defaultState.wellbeing.healthEmotional;
  delete defaultState.wellbeing.healthMental;

  if (Array.isArray(defaultState.finances?.budgetItems)) {
    const reservaItem = defaultState.finances.budgetItems.find(item => item && item.id === 'reserva');
    if (reservaItem) reservaItem.name = 'Inversiones y Fondo de Reserva';
    const bipItem = defaultState.finances.budgetItems.find(item => item && item.id === 'tarjeta_bip');
    if (bipItem) bipItem.name = 'Tarjeta bip! + Uber';
    const hasExtras = defaultState.finances.budgetItems.some(item => item && item.id === 'extras');
    if (!hasExtras) {
      const extrasItem = { id: 'extras', name: 'Extras', desc: 'Gastos variables', icon: '⚡', budget: 0, real: 0 };
      const reservaIdx = defaultState.finances.budgetItems.findIndex(item => item && item.id === 'reserva');
      if (reservaIdx >= 0) defaultState.finances.budgetItems.splice(reservaIdx, 0, extrasItem);
      else defaultState.finances.budgetItems.push(extrasItem);
    }
  }

  // Limpiar banderas transitorias de vista al recargar la página
  defaultState.interface.activeHudTab = null;
  defaultState.interface.activeInvestmentSubView = null;
  defaultState.interface.investmentSubView = null;
  defaultState.interface.showAddBudgetForm = false;
}

function saveSimulationSession() {
  if (!isSessionSavingEnabled || typeof rawState === 'undefined') return;
  try {
    window.sessionStorage.setItem(SIMULATION_SESSION_STORAGE_KEY, JSON.stringify(rawState));
  } catch (error) {
    console.warn('No se pudo guardar la sesión.', error);
  }
}

function scheduleSaveSimulationSession() {
  if (!isSessionSavingEnabled || saveSessionScheduled) return;
  saveSessionScheduled = true;
  Promise.resolve().then(() => {
    saveSessionScheduled = false;
    saveSimulationSession();
  });
}

let activeFinancialMovementDetail = '';
let suppressFinancialMovementRecording = false;

function withFinancialMovementDetail(detail, operation) {
  const previousDetail = activeFinancialMovementDetail;
  activeFinancialMovementDetail = String(detail || '').trim();
  try {
    return operation();
  } finally {
    activeFinancialMovementDetail = previousDetail;
  }
}

function withoutFinancialMovementRecording(operation) {
  const previous = suppressFinancialMovementRecording;
  suppressFinancialMovementRecording = true;
  try {
    return operation();
  } finally {
    suppressFinancialMovementRecording = previous;
  }
}

function recordFinancialMovement({ detail, amount, direction, accountId, accountName, date }) {
  if (suppressFinancialMovementRecording) return;
  const value = Math.max(0, Math.round(Number(amount) || 0));
  if (!value) return;
  if (!Array.isArray(state.finances.financialMovements)) state.finances.financialMovements = [];
  const movementDate = date && typeof date === 'object' ? date : state.simulation;
  state.finances.financialMovements.push({
    id: `movement_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
    timestamp: Date.now(),
    year: Number(movementDate.year) || 1,
    month: Number(movementDate.month) || 0,
    day: Number(movementDate.day) || 1,
    detail: String(detail || 'Movimiento financiero'),
    expense: direction === 'expense' ? value : 0,
    income: direction === 'income' ? value : 0,
    accountId: accountId || 'cash',
    accountName: accountName || 'Efectivo'
  });
}

function createState(defaultState) {
  let rootProxy;
  const proxies = new WeakMap();

  const wrap = value => {
    if (!value || typeof value !== 'object') return value;
    if (proxies.has(value)) return proxies.get(value);
    const proxy = new Proxy(value, {
      get(target, property, receiver) {
        return wrap(Reflect.get(target, property, receiver));
      },
      set(target, property, nextValue, receiver) {
        const previousValue = Reflect.get(target, property, receiver);
        const changed = Reflect.set(target, property, nextValue, receiver);
        if (changed && (property === 'cash' || property === 'balance')
          && Number.isFinite(Number(previousValue)) && Number.isFinite(Number(nextValue))
          && Number(previousValue) !== Number(nextValue)) {
          const isCash = property === 'cash' && target === defaultState.finances;
          const bankAccounts = isCash ? [] : rootProxy.finances.bankAccounts;
          const account = Array.isArray(bankAccounts)
            ? bankAccounts.find(item => item === receiver)
            : null;
          if (isCash || account) {
            const difference = Number(nextValue) - Number(previousValue);
            const accountName = isCash ? 'Efectivo' : (account.name || 'Cuenta bancaria');
            recordFinancialMovement({
              detail: activeFinancialMovementDetail || `${difference > 0 ? 'Ingreso a' : 'Egreso de'} ${accountName}`,
              amount: Math.abs(difference),
              direction: difference > 0 ? 'income' : 'expense',
              accountId: isCash ? 'cash' : (account.id || 'bank_account'),
              accountName
            });
            if (isCash && difference > 0) {
              const debt = Math.max(0, Math.round(Number(target.cashDebt) || 0));
              const cashNow = Math.max(0, Math.round(Number(target.cash) || 0));
              const autoPayment = Math.min(debt, cashNow);
              if (autoPayment > 0) {
                target.cash = cashNow - autoPayment;
                target.cashDebt = debt - autoPayment;
                if (target.cashDebt <= 0) target.cashDebtMonths = 0;
                recordFinancialMovement({
                  detail: 'Amortización automática de deuda en efectivo',
                  amount: autoPayment,
                  direction: 'expense',
                  accountId: 'cash',
                  accountName: 'Efectivo'
                });
              }
            }
          }
        }
        if (changed) scheduleSaveSimulationSession();
        return changed;
      },
      deleteProperty(target, property) {
        const deleted = Reflect.deleteProperty(target, property);
        if (deleted) scheduleSaveSimulationSession();
        return deleted;
      }
    });
    proxies.set(value, proxy);
    proxies.set(proxy, proxy);
    return proxy;
  };

  rootProxy = wrap(defaultState);
  return rootProxy;
}

const rawState = {
  persona: {
    profileCompleted: false,
    totalBolitas: 25,
    assignedBolitas: 15,
    selectedHomes: [],
    selectedJobs: [],
    selectedTransports: [],
    selectedHome: null,
    selectedJob: null,
    selectedTransport: null,
    lifestyleChoices: {
      home: '',
      job: '',
      transport: ''
    },
    categories: [
      { id: 'vivienda', name: '🏠 Hogar & Decoración', dots: 1 },
      { id: 'movilidad', name: '🚗 Comodidad al movilizarse', dots: 1 },
      { id: 'mascotas', name: '🐾 Mascotas & Animales', dots: 1 },
      { id: 'tech', name: '💻 Tecnología & Herramientas', dots: 1 },
      { id: 'viajes', name: '✈️ Viajes & Vacaciones', dots: 1 },
      { id: 'gastronomia', name: '🍽️ Gastronomía & Salidas', dots: 1 },
      { id: 'conciertos', name: '🎸 Conciertos & Festivales', dots: 1 },
      { id: 'educacion', name: '📚 Educación & Aprendizaje', dots: 1 },
      { id: 'seguridad', name: '🛡️ Paz Financiera y Reservas', dots: 1 },
      { id: 'hobbies', name: '🎨 Hobbies & Pasatiempos', dots: 1 },
      { id: 'deporte', name: '🏋️ Deporte & Salud Física', dots: 1 },
      { id: 'naturaleza', name: '🏕️ Naturaleza & Vida al Aire Libre', dots: 1 },
      { id: 'moda', name: '👗 Moda, Imagen & Estilo', dots: 1 },
      { id: 'gaming', name: '🎮 Gaming & Ocio Digital', dots: 1 },
      { id: 'familia', name: '🤝 Familia & Amigos', dots: 1 }
    ],
    dilemmaAnswers: {},
    sessionCode: null
  },
  config: { simulationSpeedMsPerDay: 5000 },
  simulation: {
    currentSlideIdx: 0,
    day: 1,
    month: 0,
    year: 1,
    clockRunning: true,
    maxYears: 50,
    randomEvents: {
      scheduled: null,
      pendingRefunds: [],
      history: []
    }
  },
  finances: {
    cash: 5000000,
    cashDebt: 0,
    cashDebtMonths: 0,
    judicialHistory: [],
    bankAccounts: [],
    financialMovements: [],
    creditCard: null,
    creditLine: null,
    insurances: [],
    termDeposits: [],
    mutualFunds: [],
    otherInvestments: [],
    startupScenarios: {},
    activitySubscriptions: [],
    activityHistory: [],
    foreignCurrencies: {},
    debts: [],
    reserves: 0,
    invested: 0,
    monthlyDebt: 0,
    budgetItems: [
      { id: 'vivienda', name: 'Vivienda', desc: 'Arriendo o dividendo + gastos comunes', icon: '🏠', budget: 0, real: 0 },
      { id: 'servicios', name: 'Servicios', desc: 'Luz, agua, gas, internet y telefonía', icon: '💡', budget: 0, real: 0 },
      { id: 'alimentacion', name: 'Alimentación', desc: 'Supermercado y despensa básica', icon: '🛒', budget: 0, real: 0 },
      { id: 'bencina_tags', name: 'Bencina + Tags', desc: 'Combustible y peajes', icon: '⛽', budget: 0, real: 0 },
      { id: 'tarjeta_bip', name: 'Tarjeta bip! + Uber', desc: 'Locomoción colectiva (metro/micro) y Uber', icon: '🚌', budget: 0, real: 0 },
      { id: 'salidas_ocio', name: 'Salidas y Ocio', desc: 'Restaurantes, delivery, cafés y panoramas', icon: '🍽️', budget: 0, real: 0 },
      { id: 'suscripciones', name: 'Suscripciones y Hobbies', desc: 'Streaming, gimnasio y recreación', icon: '🎮', budget: 0, real: 0 },
      { id: 'vestuario', name: 'Vestuario y Cuidado Personal', desc: 'Ropa, peluquería y artículos personales', icon: '👕', budget: 0, real: 0 },
      { id: 'extras', name: 'Extras', desc: 'Gastos variables', icon: '⚡', budget: 0, real: 0 },
      { id: 'reserva', name: 'Inversiones y Fondo de Reserva', desc: 'Ahorro para emergencias o proyectos', icon: '🛡️', budget: 0, real: 0 }
    ],
    customBudgetItems: [],
    foodExpenseTracker: {
      daysSinceLastCharge: 0,
      currentMonthTotal: 0,
      currentMonthCharges: 0,
      currentMonthSources: {},
      lastClosedMonthTotal: 0
    },
    apvAccount: null,
    cuenta2Account: null
  },
  assets: {
    properties: [],
    propertyListings: [],
    propertyRentalListings: [],
    rentedProperties: [],
    primaryResidence: null,
    vehicles: [],
    homeGoods: [],
    pets: []
  },
  work: {
    currentJob: null,
    courses: [],
    enrolledCourses: [],
    jobHistory: [],
    workExperienceMonths: 0,
    appliedCourseRaises: [],
    promotionsEarned: 0
  },
  wellbeing: {
    preferencesPoints: 0,
    interestsPoints: 0,
    interestsPreferencesPoints: 0,
    liquidityPoints: 0,
    healthPenalty: 0,
    healthConditions: [],
    interestReminders: {},
    totalPoints: 0,
    mentalPeace: 0,
    riskTestResult: null
  },
  interface: {
    activeHudTab: null,
    activeInvestmentSubView: null,
    investmentFilter: 'all',
    showAddBudgetForm: false,
    newBudgetType: 'free',
    newBudgetInvestType: 'alcancia',
    riskTempAnswers: []
  }
};

restoreSessionIntoDefaultState(rawState);
const state = createState(rawState);

window.getSimulationDebugState = () => state;

let simulationClockInterval = null;

function renderSimulationDate() {
  const dateElement = document.getElementById('slide-top-date');
  if (!dateElement) return;
  const monthNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const day = String(state.simulation.day).padStart(2, '0');
  const status = state.simulation.clockRunning ? '' : ' · Detenido';
  const yearSpan = document.createElement('span');
  yearSpan.textContent = `Año ${state.simulation.year}${status}`;
  dateElement.replaceChildren(`${day} de ${monthNames[state.simulation.month]} `, yearSpan);
}

const FOOD_INTEREST_MODIFIERS = {
  gastronomia: [-0.15, -0.05, 0.10, 0.30],
  deporte: [-0.10, 0.00, 0.10, 0.20],
  familia: [-0.10, 0.00, 0.10, 0.20],
  naturaleza: [-0.05, 0.00, 0.05, 0.15],
  viajes: [-0.05, 0.00, 0.05, 0.10],
  gaming: [0.10, 0.05, 0.00, -0.10],
  tech: [0.05, 0.00, -0.05, -0.10],
  educacion: [0.05, 0.00, -0.05, -0.10],
  seguridad: [-0.20, -0.10, 0.05, 0.15],
  moda: [0.05, 0.00, -0.05, -0.10]
};

function getFoodExpenseTracker() {
  if (!state.finances.foodExpenseTracker || typeof state.finances.foodExpenseTracker !== 'object') {
    state.finances.foodExpenseTracker = {
      daysSinceLastCharge: 0,
      currentMonthTotal: 0,
      currentMonthCharges: 0,
      currentMonthSources: {},
      lastClosedMonthTotal: 0
    };
  }
  if (!state.finances.foodExpenseTracker.currentMonthSources || typeof state.finances.foodExpenseTracker.currentMonthSources !== 'object') {
    state.finances.foodExpenseTracker.currentMonthSources = {};
  }
  return state.finances.foodExpenseTracker;
}

function getCurrentMonthlyIncomeForExpenses() {
  const job = state.work && state.work.currentJob;
  if (!job) return 0;
  return Math.max(0, Number(job.lastNetSalary || job.salary) || 0);
}

function calculateEstimatedMonthlyFoodExpense() {
  const rawIncome = getCurrentMonthlyIncomeForExpenses();
  const clampedIncome = Math.min(3000000, Math.max(450000, rawIncome));
  const baseFood = 120000 + ((clampedIncome - 450000) / 2550000) * 130000;

  let multiplier = 1;
  const categories = Array.isArray(state.persona?.categories) ? state.persona.categories : [];
  for (const cat of categories) {
    const table = FOOD_INTEREST_MODIFIERS[cat.id];
    if (!table) continue;
    const stars = Math.max(0, Math.min(3, Math.round(Number(cat.dots) || 0)));
    multiplier *= (1 + table[stars]);
  }
  return Math.max(0, Math.round(baseFood * multiplier));
}

function syncFoodBudgetRealUI() {
  const foodItem = (state.finances.budgetItems || []).find(item => item.id === 'alimentacion');
  if (!foodItem) return;
  const realCell = document.getElementById('budget-real-alimentacion');
  if (realCell) {
    realCell.textContent = `$${(Number(foodItem.real) || 0).toLocaleString('es-CL')}`;
  }
  const totalRealCell = document.getElementById('budget-total-real');
  if (totalRealCell) {
    const baseItems = Array.isArray(state.finances.budgetItems) ? state.finances.budgetItems : [];
    const debtItems = (Array.isArray(state.finances.debts) ? state.finances.debts : [])
      .filter(d => d && d.loanType !== 'hipotecario');
    const customItems = Array.isArray(state.finances.customBudgetItems) ? state.finances.customBudgetItems : [];
    const totalReal = baseItems.reduce((sum, i) => sum + (i.real !== undefined ? Number(i.real) || 0 : Number(i.budget) || 0), 0)
      + debtItems.reduce((sum, d) => sum + (d.real !== undefined ? Number(d.real) || 0 : Number(d.monthlyPayment || d.budget) || 0), 0)
      + customItems.reduce((sum, i) => sum + (i.real !== undefined ? Number(i.real) || 0 : Number(i.budget) || 0), 0);
    totalRealCell.textContent = `$${totalReal.toLocaleString('es-CL')}`;
  }
}

function payObligatoryExpense({ amount, sourceId = 'cash', detail = 'Pago obligado', silent = false }) {
  let remaining = Math.max(0, Math.round(Number(amount) || 0));
  let totalPaid = 0;
  let debtAdded = 0;
  const sourcesUsed = [];
  if (!remaining) return { totalPaid: 0, debtAdded: 0, sourcesUsed };

  const run = () => {
    // 1. Si indicó una cuenta bancaria específica, intentar descontar primero de ahí
    if (sourceId && sourceId !== 'cash') {
      const account = (state.finances.bankAccounts || []).find(acc => acc && acc.id === sourceId && acc.type !== 'credit');
      if (account) {
        const spendable = getBankAccountSpendableBalance(account.id);
        if (spendable > 0) {
          const toPay = Math.min(spendable, remaining);
          if (debitBankAccountWithCreditLine(account.id, toPay)) {
            remaining -= toPay;
            totalPaid += toPay;
            sourcesUsed.push({ accountId: account.id, accountName: account.name || 'Cuenta bancaria', amount: toPay });
          }
        }
      }
    }

    // 2. Descontar del efectivo disponible
    if (remaining > 0) {
      const cashAvailable = Math.max(0, Math.round(Number(state.finances.cash) || 0));
      if (cashAvailable > 0) {
        const fromCash = Math.min(cashAvailable, remaining);
        state.finances.cash = cashAvailable - fromCash;
        remaining -= fromCash;
        totalPaid += fromCash;
        sourcesUsed.push({ accountId: 'cash', accountName: 'Efectivo', amount: fromCash });
      }
    }

    // 3. Si el efectivo se acaba y aún falta pagar, acumular en Deuda junto a Efectivo
    if (remaining > 0) {
      state.finances.cashDebt = Math.max(0, Math.round(Number(state.finances.cashDebt) || 0)) + remaining;
      debtAdded = remaining;
      sourcesUsed.push({ accountId: 'cash_debt', accountName: 'Deuda (Efectivo)', amount: remaining });
      if (!silent) {
        recordFinancialMovement({
          detail: `${detail} (saldo pendiente en Deuda)`,
          amount: remaining,
          direction: 'expense',
          accountId: 'cash_debt',
          accountName: 'Deuda (Efectivo)'
        });
      }
      remaining = 0;
    }
  };

  if (silent) {
    withoutFinancialMovementRecording(run);
  } else {
    withFinancialMovementDetail(detail, run);
  }

  return { totalPaid, debtAdded, sourcesUsed };
}

function payCashDebtFromCash() {
  const debt = Math.max(0, Math.round(Number(state.finances.cashDebt) || 0));
  const cash = Math.max(0, Math.round(Number(state.finances.cash) || 0));
  const payment = Math.min(debt, cash);
  if (payment <= 0) return false;
  withFinancialMovementDetail('Pago de deuda pendiente en efectivo', () => {
    state.finances.cash = cash - payment;
    state.finances.cashDebt = debt - payment;
    if (state.finances.cashDebt <= 0) state.finances.cashDebtMonths = 0;
  });
  if (typeof updateHUD === 'function') updateHUD();
  return true;
}

function debitFoodInstallmentSilently(amount) {
  let remaining = Math.max(0, Math.round(Number(amount) || 0));
  let totalPaid = 0;
  const sourcesUsed = [];
  if (!remaining) return { totalPaid: 0, sourcesUsed };

  withoutFinancialMovementRecording(() => {
    const cashAvailable = Math.max(0, Math.round(Number(state.finances.cash) || 0));
    if (cashAvailable > 0 && remaining > 0) {
      const fromCash = Math.min(cashAvailable, remaining);
      state.finances.cash = cashAvailable - fromCash;
      remaining -= fromCash;
      totalPaid += fromCash;
      sourcesUsed.push({ accountId: 'cash', accountName: 'Efectivo', amount: fromCash });
    }

    const accounts = Array.isArray(state.finances.bankAccounts)
      ? state.finances.bankAccounts.filter(acc => acc && acc.type !== 'credit')
      : [];
    for (const account of accounts) {
      if (remaining <= 0) break;
      const spendable = getBankAccountSpendableBalance(account.id);
      if (spendable <= 0) continue;
      const toPay = Math.min(spendable, remaining);
      if (debitBankAccountWithCreditLine(account.id, toPay)) {
        remaining -= toPay;
        totalPaid += toPay;
        sourcesUsed.push({ accountId: account.id, accountName: account.name || 'Cuenta bancaria', amount: toPay });
      }
    }

    if (remaining > 0) {
      state.finances.cashDebt = Math.max(0, Math.round(Number(state.finances.cashDebt) || 0)) + remaining;
      totalPaid += remaining;
      sourcesUsed.push({ accountId: 'cash_debt', accountName: 'Deuda (Efectivo)', amount: remaining });
      remaining = 0;
    }
  });

  return { totalPaid, sourcesUsed };
}

function isPetFemaleDogOrCat(pet) {
  if (!pet) return false;
  const isDogOrCat = pet.species === 'perro' || pet.species === 'gato';
  if (!isDogOrCat) return false;
  if (pet.sex === 'F') return true;
  return ['pet_perrita_pequena', 'pet_perrita_mediana', 'pet_perra_grande', 'pet_gata'].includes(pet.catalogId);
}

function addSimulationDays(startDate, daysToAdd) {
  let year = Number(startDate?.year) || 1;
  let month = Number(startDate?.month) || 0;
  let day = Number(startDate?.day) || 1;
  let remaining = Math.max(0, Math.round(Number(daysToAdd) || 0));
  while (remaining > 0) {
    const lengths = [31, isSimulationLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    day += 1;
    if (day > lengths[month]) {
      day = 1;
      month += 1;
      if (month >= 12) {
        month = 0;
        year += 1;
      }
    }
    remaining -= 1;
  }
  return { year, month, day };
}

function formatSimulationDateShort(dateObj) {
  if (!dateObj) return 'Por definir';
  const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${String(Number(dateObj.day) || 1).padStart(2, '0')} ${monthNames[Number(dateObj.month) || 0] || 'ene'} Año ${Number(dateObj.year) || 1}`;
}

function getPetEffectiveMonthlyFoodCost(pet) {
  if (!pet) return 0;
  const base = Math.max(0, Math.round(Number(pet.monthlyFoodCost) || 0));
  if (!base || !pet.isOffspring) return base;
  const cycles = Math.max(0, Math.floor(Number(pet.foodCyclesPassed) || 0));
  // Hasta completar la 2.ª fecha de cálculo mensual: $0 (lactancia materna)
  if (cycles < 2) return 0;
  if (cycles === 2) return Math.round(base / 4);
  if (cycles === 3) return Math.round(base / 3);
  if (cycles === 4) return Math.round(base / 2);
  return base;
}

function getMonthlyPetsFoodCost() {
  const pets = Array.isArray(state.assets?.pets) ? state.assets.pets : [];
  return pets.reduce((sum, pet) => sum + getPetEffectiveMonthlyFoodCost(pet), 0);
}

function closeMonthlyFoodExpense(closingDate) {
  const tracker = getFoodExpenseTracker();
  const closingMonthKey = closingDate ? `${closingDate.year}-${closingDate.month}` : null;
  const petFoodCost = getMonthlyPetsFoodCost();
  let petFoodPaid = 0;

  // Cobro mensual de alimento para mascotas: se aplica solo una vez al mes dentro de Alimentación
  if (!closingMonthKey || tracker.lastPetFoodChargeMonth !== closingMonthKey) {
    if (petFoodCost > 0) {
      const { totalPaid, sourcesUsed } = debitFoodInstallmentSilently(petFoodCost);
      if (totalPaid > 0) {
        petFoodPaid = totalPaid;
        tracker.currentMonthTotal = (Number(tracker.currentMonthTotal) || 0) + totalPaid;
        for (const src of sourcesUsed) {
          const prev = tracker.currentMonthSources[src.accountId];
          tracker.currentMonthSources[src.accountId] = {
            accountName: src.accountName,
            amount: (Number(prev?.amount) || 0) + src.amount
          };
        }
      }
    }
    // Avanzar en 1 el ciclo mensual alimenticio de cada cría nacida
    const pets = Array.isArray(state.assets?.pets) ? state.assets.pets : [];
    for (const pet of pets) {
      if (pet && pet.isOffspring) {
        pet.foodCyclesPassed = Math.max(0, Math.floor(Number(pet.foodCyclesPassed) || 0)) + 1;
      }
    }
    if (closingMonthKey) tracker.lastPetFoodChargeMonth = closingMonthKey;
  }

  const totalSpent = Math.max(0, Math.round(Number(tracker.currentMonthTotal) || 0));

  if (totalSpent > 0) {
    const sourceEntries = Object.entries(tracker.currentMonthSources || {}).filter(([, info]) => Number(info?.amount) > 0);
    let accountId = 'cash';
    let accountName = 'Efectivo';
    if (sourceEntries.length === 1) {
      accountId = sourceEntries[0][0];
      accountName = sourceEntries[0][1].accountName || 'Efectivo';
    } else if (sourceEntries.length > 1) {
      accountId = 'multiple';
      accountName = 'Efectivo / Cuentas';
    }
    recordFinancialMovement({
      detail: petFoodPaid > 0
        ? `Gasto mensual de alimentación (incluye mascotas: $${petFoodPaid.toLocaleString('es-CL')})`
        : 'Gasto mensual de alimentación',
      amount: totalSpent,
      direction: 'expense',
      accountId,
      accountName,
      date: closingDate
    });
  }

  tracker.lastClosedMonthTotal = totalSpent;
  tracker.currentMonthTotal = 0;
  tracker.currentMonthCharges = 0;
  tracker.currentMonthSources = {};

  const foodItem = (state.finances.budgetItems || []).find(item => item.id === 'alimentacion');
  if (foodItem) foodItem.real = 0;
  syncFoodBudgetRealUI();
}

function processDailyFoodExpense() {
  const tracker = getFoodExpenseTracker();
  tracker.daysSinceLastCharge = (Number(tracker.daysSinceLastCharge) || 0) + 1;
  if (tracker.daysSinceLastCharge < 3) return;
  tracker.daysSinceLastCharge = 0;

  const monthlyTarget = calculateEstimatedMonthlyFoodExpense();
  const installment = Math.round(monthlyTarget / 10);
  const { totalPaid, sourcesUsed } = debitFoodInstallmentSilently(installment);

  if (totalPaid > 0) {
    tracker.currentMonthTotal = (Number(tracker.currentMonthTotal) || 0) + totalPaid;
    tracker.currentMonthCharges = (Number(tracker.currentMonthCharges) || 0) + 1;
    for (const src of sourcesUsed) {
      const prev = tracker.currentMonthSources[src.accountId];
      tracker.currentMonthSources[src.accountId] = {
        accountName: src.accountName,
        amount: (Number(prev?.amount) || 0) + src.amount
      };
    }
    const foodItem = (state.finances.budgetItems || []).find(item => item.id === 'alimentacion');
    if (foodItem) foodItem.real = tracker.currentMonthTotal;
    syncFoodBudgetRealUI();
  }
}

function calculateEstimatedMonthlyServicesBaseExpense() {
  const primaryHome = getPrimaryResidenceRecord();
  if (!primaryHome) return 0;
  const refRent = getResidenceMarketRent(primaryHome);
  const clampedIncome = Math.min(3000000, Math.max(0, getCurrentMonthlyIncomeForExpenses()));
  return 18000 + Math.round((refRent * 0.07) + (clampedIncome * 0.01));
}

function syncServicesBudgetRealUI() {
  const servicesItem = (state.finances.budgetItems || []).find(item => item && item.id === 'servicios');
  if (!servicesItem) return;
  const realCell = document.getElementById('budget-real-servicios');
  if (realCell) {
    realCell.textContent = `$${(Number(servicesItem.real) || 0).toLocaleString('es-CL')}`;
  }
  syncFoodBudgetRealUI();
}

function chargeMonthlyServicesExpense(closingDate) {
  const servicesItem = (state.finances.budgetItems || []).find(item => item && item.id === 'servicios');
  const base = calculateEstimatedMonthlyServicesBaseExpense();
  if (base <= 0) {
    if (servicesItem) servicesItem.real = 0;
    syncServicesBudgetRealUI();
    return 0;
  }

  const randomExtra = Math.floor(Math.random() * 10001);
  const total = base + randomExtra;
  const { sourcesUsed } = payObligatoryExpense({
    amount: total,
    sourceId: 'cash',
    detail: 'Pago mensual de servicios',
    silent: true
  });

  let accountId = 'cash';
  let accountName = 'Efectivo';
  if (sourcesUsed.length === 1) {
    accountId = sourcesUsed[0].accountId;
    accountName = sourcesUsed[0].accountName;
  } else if (sourcesUsed.length > 1) {
    accountId = 'multiple';
    accountName = 'Efectivo / Deuda';
  }

  recordFinancialMovement({
    detail: 'Pago mensual de servicios',
    amount: total,
    direction: 'expense',
    accountId,
    accountName,
    date: closingDate
  });

  if (servicesItem) servicesItem.real = total;
  syncServicesBudgetRealUI();
  return total;
}

function getTransportHousingFactor() {
  const primaryHome = getPrimaryResidenceRecord();
  if (!primaryHome) return 1.00;
  const prefIdx = getPropertyPreferenceIndex(primaryHome.record);
  if (prefIdx === 1) return 0.75; // Departamento Céntrico
  if (prefIdx === 2) return 1.00; // Vida de barrio
  if (prefIdx === 0) return 1.35; // Condominio elegante
  if (prefIdx === 3) return 1.75; // Parcela de agrado
  return 1.00;
}

function getTransportWorkFactor() {
  const job = state.work?.currentJob;
  if (!job) return 0.45;
  if (job.isFreelance || job.id === 'job_op5') return 0.70;
  if (job.id === 'job_op1' || job.id === 'job_op4' || job.isCommercial) return 1.25;
  return 1.00;
}

function calculateEstimatedMonthlyFuelTagsBaseExpense() {
  const vehicles = Array.isArray(state.assets?.vehicles) ? state.assets.vehicles : [];
  if (!vehicles.length) return 0;
  const vehicleBaseMap = { 1: 70000, 0: 115000, 3: 155000 };
  const maxVehicleBase = vehicles.reduce((max, vehicle) => {
    const prefIdx = getVehiclePreferenceIndex(vehicle);
    const base = vehicleBaseMap[prefIdx] || 95000;
    return Math.max(max, base);
  }, 0);
  return Math.round(maxVehicleBase * getTransportHousingFactor() * getTransportWorkFactor());
}

function calculateEstimatedMonthlyBipUberBaseExpense() {
  const vehicles = Array.isArray(state.assets?.vehicles) ? state.assets.vehicles : [];
  const primaryHome = getPrimaryResidenceRecord();
  const homePrefIdx = primaryHome ? getPropertyPreferenceIndex(primaryHome.record) : null;
  const baseNoVehicle = Math.round(55000 * getTransportHousingFactor() * getTransportWorkFactor());

  if (vehicles.length > 0) {
    if (homePrefIdx === 3) return 0; // Parcela con vehículo -> $0
    return Math.min(3000, Math.round(baseNoVehicle * 0.25));
  }
  return baseNoVehicle;
}

function syncTransportBudgetRealUI() {
  for (const itemId of ['bencina_tags', 'tarjeta_bip']) {
    const budgetItem = (state.finances.budgetItems || []).find(item => item && item.id === itemId);
    const realCell = document.getElementById(`budget-real-${itemId}`);
    if (budgetItem && realCell) {
      realCell.textContent = `$${(Number(budgetItem.real) || 0).toLocaleString('es-CL')}`;
    }
  }
  syncFoodBudgetRealUI();
}

function chargeMonthlyTransportExpenses(closingDate) {
  const fuelItem = (state.finances.budgetItems || []).find(item => item && item.id === 'bencina_tags');
  const bipItem = (state.finances.budgetItems || []).find(item => item && item.id === 'tarjeta_bip');

  // 1. Bencina + Tags
  const fuelBase = calculateEstimatedMonthlyFuelTagsBaseExpense();
  let fuelTotal = 0;
  if (fuelBase > 0) {
    fuelTotal = fuelBase + Math.floor(Math.random() * 10001);
    const { sourcesUsed } = payObligatoryExpense({
      amount: fuelTotal,
      sourceId: 'cash',
      detail: 'Pago mensual de bencina y tags',
      silent: true
    });
    let accountId = 'cash';
    let accountName = 'Efectivo';
    if (sourcesUsed.length === 1) {
      accountId = sourcesUsed[0].accountId;
      accountName = sourcesUsed[0].accountName;
    } else if (sourcesUsed.length > 1) {
      accountId = 'multiple';
      accountName = 'Efectivo / Deuda';
    }
    recordFinancialMovement({
      detail: 'Pago mensual de bencina y tags',
      amount: fuelTotal,
      direction: 'expense',
      accountId,
      accountName,
      date: closingDate
    });
  }
  if (fuelItem) fuelItem.real = fuelTotal;

  // 2. Tarjeta bip! + Uber
  const hasVehicle = Array.isArray(state.assets?.vehicles) && state.assets.vehicles.length > 0;
  const bipBase = calculateEstimatedMonthlyBipUberBaseExpense();
  let bipTotal = 0;
  if (bipBase > 0) {
    bipTotal = hasVehicle
      ? Math.min(3000, bipBase)
      : bipBase + Math.floor(Math.random() * 5001);
    const { sourcesUsed } = payObligatoryExpense({
      amount: bipTotal,
      sourceId: 'cash',
      detail: 'Pago mensual de Tarjeta bip! y Uber',
      silent: true
    });
    let accountId = 'cash';
    let accountName = 'Efectivo';
    if (sourcesUsed.length === 1) {
      accountId = sourcesUsed[0].accountId;
      accountName = sourcesUsed[0].accountName;
    } else if (sourcesUsed.length > 1) {
      accountId = 'multiple';
      accountName = 'Efectivo / Deuda';
    }
    recordFinancialMovement({
      detail: 'Pago mensual de Tarjeta bip! y Uber',
      amount: bipTotal,
      direction: 'expense',
      accountId,
      accountName,
      date: closingDate
    });
  }
  if (bipItem) bipItem.real = bipTotal;

  syncTransportBudgetRealUI();
  return { fuelTotal, bipTotal };
}

const LEISURE_INTEREST_MODIFIERS = {
  gastronomia: [-0.30, 0.00, 0.25, 0.50],
  conciertos: [-0.15, 0.00, 0.20, 0.40],
  familia: [-0.15, 0.00, 0.15, 0.30],
  viajes: [-0.10, 0.00, 0.15, 0.30],
  moda: [-0.05, 0.00, 0.10, 0.20],
  seguridad: [0.15, 0.00, -0.15, -0.30],
  gaming: [0.05, 0.00, -0.10, -0.20],
  vivienda: [0.05, 0.00, -0.05, -0.15]
};

function calculateEstimatedMonthlyLeisureBaseExpense() {
  const clampedIncome = Math.min(3000000, Math.max(0, getCurrentMonthlyIncomeForExpenses()));
  const base = 20000 + (clampedIncome / 3000000) * 200000;
  let multiplier = 1;
  const categories = Array.isArray(state.persona?.categories) ? state.persona.categories : [];
  for (const cat of categories) {
    const table = LEISURE_INTEREST_MODIFIERS[cat.id];
    if (!table) continue;
    const stars = Math.max(0, Math.min(3, Math.round(Number(cat.dots) || 0)));
    multiplier *= (1 + table[stars]);
  }
  return Math.max(0, Math.round(base * multiplier));
}

function syncLeisureBudgetRealUI() {
  const leisureItem = (state.finances.budgetItems || []).find(item => item && item.id === 'salidas_ocio');
  if (!leisureItem) return;
  const realCell = document.getElementById('budget-real-salidas_ocio');
  if (realCell) {
    realCell.textContent = `$${(Number(leisureItem.real) || 0).toLocaleString('es-CL')}`;
  }
  syncFoodBudgetRealUI();
}

function chargeMonthlyLeisureExpense(closingDate) {
  const leisureItem = (state.finances.budgetItems || []).find(item => item && item.id === 'salidas_ocio');
  const base = calculateEstimatedMonthlyLeisureBaseExpense();
  const total = base + Math.floor(Math.random() * 10001);
  if (total <= 0) {
    if (leisureItem) leisureItem.real = 0;
    syncLeisureBudgetRealUI();
    return 0;
  }

  const { sourcesUsed } = payObligatoryExpense({
    amount: total,
    sourceId: 'cash',
    detail: 'Pago mensual de salidas y ocio',
    silent: true
  });
  let accountId = 'cash';
  let accountName = 'Efectivo';
  if (sourcesUsed.length === 1) {
    accountId = sourcesUsed[0].accountId;
    accountName = sourcesUsed[0].accountName;
  } else if (sourcesUsed.length > 1) {
    accountId = 'multiple';
    accountName = 'Efectivo / Deuda';
  }
  recordFinancialMovement({
    detail: 'Pago mensual de salidas y ocio',
    amount: total,
    direction: 'expense',
    accountId,
    accountName,
    date: closingDate
  });

  if (leisureItem) leisureItem.real = total;
  syncLeisureBudgetRealUI();
  return total;
}

function advanceSimulationDay() {
  if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
  if (state.simulation.year >= state.simulation.maxYears
    && state.simulation.month === 11 && state.simulation.day === 31) {
    setSimulationRunning(false);
    return;
  }
  const previousDate = {
    year: Number(state.simulation.year) || 1,
    month: Number(state.simulation.month) || 0,
    day: Number(state.simulation.day) || 1
  };
  const monthLengths = [31, isSimulationLeapYear(state.simulation.year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  state.simulation.day += 1;
  if (state.simulation.day > monthLengths[state.simulation.month]) {
    state.simulation.day = 1;
    state.simulation.month += 1;
    if (state.simulation.month >= monthLengths.length) {
      state.simulation.month = 0;
      state.simulation.year += 1;
    }
  }
  renderSimulationDate();
  if (state.simulation.day === 1) {
    closeMonthlyFoodExpense(previousDate);
    chargeMonthlyServicesExpense(previousDate);
    chargeMonthlyTransportExpenses(previousDate);
    chargeMonthlyLeisureExpense(previousDate);
  }
  processDailyFoodExpense();
  if (typeof processDailyPetPregnancies === 'function') processDailyPetPregnancies();
  if (typeof processDailyFinancialEvents === 'function') processDailyFinancialEvents();
  if (state.simulation.day === 1 && typeof processMonthlyFinancialEvents === 'function') {
    processMonthlyFinancialEvents();
  }
}

function isSimulationLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function getCurrentJobTenureMonths(job = state.work.currentJob) {
  const start = job && job.tenureStartDate;
  if (!start || !Number.isFinite(Number(start.year)) || !Number.isFinite(Number(start.month)) || !Number.isFinite(Number(start.day))) {
    return Math.max(0, Number(job && job.tenureMonths) || 0);
  }
  const monthDifference = ((Number(state.simulation.year) - Number(start.year)) * 12)
    + Number(state.simulation.month) - Number(start.month);
  return Math.max(0, monthDifference - (Number(state.simulation.day) < Number(start.day) ? 1 : 0));
}

function getSimulationMonthIndex(year = state.simulation.year, month = state.simulation.month) {
  return ((Number(year) || 1) - 1) * 12 + (Number(month) || 0);
}

function getCurrentJobMonthNumber(job = state.work.currentJob, monthIndex = getSimulationMonthIndex()) {
  if (!job) return 0;
  const start = job.tenureStartDate;
  if (!start || !Number.isFinite(Number(start.year)) || !Number.isFinite(Number(start.month))) {
    return Math.max(1, (Number(job.tenureMonths) || 0) + 1);
  }
  return Math.max(1, monthIndex - getSimulationMonthIndex(start.year, start.month) + 1);
}

function depositJobSalary(job, amount) {
  const payment = Math.max(0, Math.round(Number(amount) || 0));
  const account = job && job.salaryAccountId && job.salaryAccountId !== 'cash'
    ? (state.finances.bankAccounts || []).find(item => item.id === job.salaryAccountId && item.type !== 'credit')
    : null;
  if (account) {
    withFinancialMovementDetail('Pago de sueldo', () => creditBankAccount(account.id, payment));
    return;
  }
  if (job && job.salaryAccountId && job.salaryAccountId !== 'cash') job.salaryAccountId = 'cash';
  withFinancialMovementDetail('Pago de sueldo', () => {
    state.finances.cash = (Number(state.finances.cash) || 0) + payment;
  });
}

function recordJobSalaryPayment(job, amount, date) {
  if (!job) return;
  if (!Array.isArray(job.salaryPaymentHistory)) job.salaryPaymentHistory = [];
  const payment = Math.max(0, Math.round(Number(amount) || 0));
  job.salaryPaymentHistory.push({
    amount: payment,
    year: Number(date?.year) || Number(state.simulation.year) || 1,
    month: Number(date?.month) || 0,
    day: Number(date?.day) || Number(state.simulation.day) || 1,
    timestamp: Date.now()
  });
  if (job.salaryPaymentHistory.length > 12) job.salaryPaymentHistory.splice(0, job.salaryPaymentHistory.length - 12);
  job.lastNetSalary = payment;
  job.lastSalaryPaidDate = {
    year: Number(date?.year) || Number(state.simulation.year) || 1,
    month: Number(date?.month) || 0,
    day: Number(date?.day) || Number(state.simulation.day) || 1
  };
}

function debitBankAccountWithCreditLine(accountId, amount) {
  const account = (state.finances.bankAccounts || []).find(item => item.id === accountId && item.type !== 'credit');
  const debit = Math.max(0, Math.round(Number(amount) || 0));
  if (!account || debit <= 0) return false;
  const balance = Number(account.balance) || 0;
  if (balance >= debit) {
    withFinancialMovementDetail(activeFinancialMovementDetail || 'Pago desde cuenta bancaria', () => {
      account.balance = balance - debit;
    });
    return true;
  }

  const isCheckingAccount = account.id === 'acc_corriente' || account.type === 'corriente';
  const line = state.finances.creditLine;
  const shortfall = debit - Math.max(0, balance);
  const availableCredit = Math.max(0, (Number(line?.limit) || 0) - (Number(line?.used) || 0)
    - (Number(line?.accruedInterest) || 0) - (Number(line?.currentDayInterest) || 0));
  if (!isCheckingAccount || !line || shortfall > availableCredit) return false;

  withFinancialMovementDetail(activeFinancialMovementDetail || 'Pago desde cuenta y Línea de Crédito', () => {
    account.balance = 0;
  });
  line.used = (Number(line.used) || 0) + shortfall;
  recordFinancialMovement({
    detail: activeFinancialMovementDetail || 'Uso de Línea de Crédito para completar pago',
    amount: shortfall,
    direction: 'expense',
    accountId: line.id,
    accountName: 'Línea de Crédito'
  });
  return true;
}

function getBankAccountSpendableBalance(accountId) {
  const account = (state.finances.bankAccounts || []).find(item => item.id === accountId && item.type !== 'credit');
  if (!account) return 0;
  const balance = Math.max(0, Number(account.balance) || 0);
  const isCheckingAccount = account.id === 'acc_corriente' || account.type === 'corriente';
  if (!isCheckingAccount || !state.finances.creditLine) return balance;
  return balance + Math.max(0, (Number(state.finances.creditLine.limit) || 0) - (Number(state.finances.creditLine.used) || 0)
    - (Number(state.finances.creditLine.accruedInterest) || 0) - (Number(state.finances.creditLine.currentDayInterest) || 0));
}

function creditBankAccount(accountId, amount) {
  const account = (state.finances.bankAccounts || []).find(item => item.id === accountId && item.type !== 'credit');
  const credit = Math.max(0, Math.round(Number(amount) || 0));
  if (!account || credit <= 0) return false;
  let remainingCredit = credit;
  const isCheckingAccount = account.id === 'acc_corriente' || account.type === 'corriente';
  if (isCheckingAccount && state.finances.creditLine) {
    const accruedInterest = Number(state.finances.creditLine.accruedInterest) || 0;
    const interestPayment = Math.min(remainingCredit, accruedInterest);
    state.finances.creditLine.accruedInterest = accruedInterest - interestPayment;
    remainingCredit -= interestPayment;

    const currentDayInterest = Number(state.finances.creditLine.currentDayInterest) || 0;
    const currentInterestPayment = Math.min(remainingCredit, currentDayInterest);
    state.finances.creditLine.currentDayInterest = currentDayInterest - currentInterestPayment;
    remainingCredit -= currentInterestPayment;

    const repayment = Math.min(remainingCredit, Number(state.finances.creditLine.used) || 0);
    state.finances.creditLine.used -= repayment;
    remainingCredit -= repayment;
    if (repayment > 0) {
      recordFinancialMovement({
        detail: activeFinancialMovementDetail
          ? `${activeFinancialMovementDetail} aplicado a Línea de Crédito`
          : 'Pago de Línea de Crédito',
        amount: repayment,
        direction: 'expense',
        accountId: state.finances.creditLine.id,
        accountName: 'Línea de Crédito'
      });
    }
  }
  if (remainingCredit > 0) {
    withFinancialMovementDetail(activeFinancialMovementDetail || 'Abono a cuenta bancaria', () => {
      account.balance = (Number(account.balance) || 0) + remainingCredit;
    });
  }
  return true;
}

function getImmediateLiquidityForWellbeing() {
  const cash = Math.max(0, Number(state.finances?.cash) || 0);
  const accounts = Array.isArray(state.finances?.bankAccounts) ? state.finances.bankAccounts : [];
  const accountsSum = accounts
    .filter(acc => acc && acc.type !== 'credit')
    .reduce((sum, acc) => sum + Math.max(0, Number(acc.balance) || 0), 0);
  return cash + accountsSum;
}

function calculateWellbeingLiquidityPoints() {
  const totalLiquidity = getImmediateLiquidityForWellbeing();
  const cappedLiquidity = Math.min(2000000, Math.max(0, totalLiquidity));
  return Math.min(20, Math.max(0, Math.round((cappedLiquidity / 100000) * 100) / 100));
}

function getJobPreferenceIndexes(job) {
  if (!job) return [];
  if (Array.isArray(job.preferenceIndexes)) return job.preferenceIndexes;
  if (typeof jobOffersData !== 'undefined' && Array.isArray(jobOffersData)) {
    const match = jobOffersData.find(item =>
      (job.id && item.id === job.id) || (job.name && item.name === job.name)
    );
    if (match && Array.isArray(match.preferenceIndexes)) return match.preferenceIndexes;
  }
  return [];
}

function getPropertyPreferenceIndex(property) {
  if (!property) return null;
  if (Number.isInteger(property.preferenceIndex)) return property.preferenceIndex;
  if (typeof corredoraHousingCatalog !== 'undefined' && Array.isArray(corredoraHousingCatalog)) {
    const match = corredoraHousingCatalog.find(item =>
      (property.catalogId && item.id === property.catalogId) || (property.name && item.name === property.name)
    );
    if (match && Number.isInteger(match.preferenceIndex)) return match.preferenceIndex;
  }
  const text = `${property.name || ''} ${property.sub || ''}`.toLowerCase();
  if (text.includes('condominio')) return 0;
  if (text.includes('céntrico') || text.includes('centrico') || text.includes('centro')) return 1;
  if (text.includes('barrio')) return 2;
  if (text.includes('parcela') || text.includes('terreno')) return 3;
  return null;
}

function getVehiclePreferenceIndex(vehicle) {
  if (!vehicle) return null;
  if (Number.isInteger(vehicle.preferenceIndex)) return vehicle.preferenceIndex;
  const text = (typeof vehicle === 'string'
    ? vehicle
    : `${vehicle.id || ''} ${vehicle.type || ''} ${vehicle.name || ''} ${vehicle.sub || ''} ${vehicle.model || ''}`).toLowerCase();
  if (text.includes('suv') || text.includes('camioneta')) return 0;
  if (text.includes('city') || text.includes('moto') || text.includes('compacto')) return 1;
  if (text.includes('deportivo') || text.includes('lujo')) return 3;
  return null;
}

function isOwnedPropertyRentedOut(propertyId) {
  return (Array.isArray(state.assets?.propertyRentalListings) ? state.assets.propertyRentalListings : [])
    .some(listing => listing && listing.propertyInstanceId === propertyId && listing.status === 'rented');
}

function getEligibleResidences() {
  const owned = (Array.isArray(state.assets?.properties) ? state.assets.properties : [])
    .filter(prop => prop && !isOwnedPropertyRentedOut(prop.id))
    .map(prop => ({
      type: 'owned',
      id: prop.id,
      name: prop.name || 'Propiedad propia',
      icon: prop.icon || '🏠',
      record: prop
    }));
  const rented = (Array.isArray(state.assets?.rentedProperties) ? state.assets.rentedProperties : [])
    .filter(rental => rental && rental.active)
    .map(rental => ({
      type: 'rented',
      id: rental.id,
      name: rental.name || 'Propiedad arrendada',
      icon: '🔑',
      record: rental
    }));
  return [...owned, ...rented];
}

function getPrimaryResidenceRecord() {
  const ref = state.assets?.primaryResidence;
  if (!ref || !ref.type || !ref.id) return null;
  return getEligibleResidences().find(item => item.type === ref.type && item.id === ref.id) || null;
}

function getResidenceMarketRent(residence) {
  if (!residence) return 0;
  if (typeof residence === 'number') return Math.max(0, residence);
  const record = residence.record || residence;
  if (Number(record.monthlyRent) > 0) return Number(record.monthlyRent);
  if (typeof corredoraHousingCatalog !== 'undefined' && Array.isArray(corredoraHousingCatalog)) {
    const match = corredoraHousingCatalog.find(item =>
      (record.catalogId && item.id === record.catalogId) || (record.name && item.name === record.name)
    );
    if (match && Number(match.monthlyRent) > 0) return Number(match.monthlyRent);
  }
  if (Number(record.value) > 0) return Math.round(Number(record.value) * 0.0035 / 10000) * 10000;
  return 0;
}

function calculateMovingExpense(fromResidence, toResidence) {
  const fromRent = getResidenceMarketRent(fromResidence);
  const toRent = getResidenceMarketRent(toResidence);
  return Math.max(0, Math.round(((fromRent + toRent) / 2) / 3));
}

function calculateWellbeingPreferencesBreakdown() {
  const selectedJobs = Array.isArray(state.persona?.selectedJobs) ? state.persona.selectedJobs : [];
  const selectedHomes = Array.isArray(state.persona?.selectedHomes) ? state.persona.selectedHomes : [];
  const selectedTransports = Array.isArray(state.persona?.selectedTransports) ? state.persona.selectedTransports : [];

  // 1. Trabajo: 0 sin trabajo · 10 no preferido · 15 preferido
  let workPoints = 0;
  const currentJob = state.work?.currentJob;
  if (currentJob) {
    const jobPrefs = getJobPreferenceIndexes(currentJob);
    const matchesWork = jobPrefs.some(idx => selectedJobs.includes(idx));
    workPoints = matchesWork ? 15 : 10;
  }

  // 2. Vivienda habitual: 0 sin vivienda · 10 sin coincidencia · 15 si coincide
  let housingPoints = 0;
  const primaryHome = getPrimaryResidenceRecord();
  if (primaryHome) {
    const prefIdx = getPropertyPreferenceIndex(primaryHome.record);
    housingPoints = (prefIdx !== null && selectedHomes.includes(prefIdx)) ? 15 : 10;
  }

  // 3. Transporte: 5 si prefiere locomoción colectiva (idx 2); si no: 0 sin vehículo · 3 sin coincidencia · 5 si al menos 1 coincide
  let transportPoints = 0;
  if (selectedTransports.includes(2)) {
    transportPoints = 5;
  } else {
    const vehicles = Array.isArray(state.assets?.vehicles) ? state.assets.vehicles : [];
    if (vehicles.length > 0) {
      const matchesVehicle = vehicles.some(vehicle => {
        const prefIdx = getVehiclePreferenceIndex(vehicle);
        return prefIdx !== null && selectedTransports.includes(prefIdx);
      });
      transportPoints = matchesVehicle ? 5 : 3;
    }
  }

  return {
    workPoints,
    housingPoints,
    transportPoints,
    total: workPoints + housingPoints + transportPoints
  };
}

function getInterestStars(interestId) {
  const categories = Array.isArray(state.persona?.categories) ? state.persona.categories : [];
  const item = categories.find(c => c && c.id === interestId);
  return Math.max(0, Math.min(3, Math.round(Number(item?.dots) || 0)));
}

function getSimulationDayNumber(dateObj) {
  const year = Math.max(1, Math.round(Number(dateObj?.year) || 1));
  const month = Math.max(0, Math.min(11, Math.round(Number(dateObj?.month) || 0)));
  const day = Math.max(1, Math.round(Number(dateObj?.day) || 1));
  let total = 0;
  for (let y = 1; y < year; y += 1) {
    total += isSimulationLeapYear(y) ? 366 : 365;
  }
  const lengths = [31, isSimulationLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let m = 0; m < month; m += 1) {
    total += lengths[m];
  }
  return total + (day - 1);
}

function getCurrentSimulationDayNumber() {
  return getSimulationDayNumber({
    year: state.simulation?.year || 1,
    month: state.simulation?.month || 0,
    day: state.simulation?.day || 1
  });
}

function getDaysSinceLastActivity(sectionIds) {
  const allowed = Array.isArray(sectionIds) ? sectionIds : [sectionIds];
  const history = Array.isArray(state.finances?.activityHistory) ? state.finances.activityHistory : [];
  const today = getCurrentSimulationDayNumber();
  let bestElapsed = null;

  for (const entry of history) {
    if (!entry || !allowed.includes(entry.sectionId)) continue;
    const rawDate = entry.date || entry.eventDate || entry.travelDate;
    if (!rawDate) continue;
    const entryDay = getSimulationDayNumber(rawDate);
    // Si es una reserva futura (viaje/celebración ya contratada), cuenta como cubierta hoy (0 días)
    const elapsed = Math.max(0, today - entryDay);
    if (bestElapsed === null || elapsed < bestElapsed) {
      bestElapsed = elapsed;
    }
  }
  return bestElapsed;
}

function evaluateCoverableInterestsStatus() {
  const today = getCurrentSimulationDayNumber();
  const primaryHome = getPrimaryResidenceRecord();
  const hasHome = Boolean(primaryHome);
  const hasParcela = Boolean(primaryHome && getPropertyPreferenceIndex(primaryHome.record) === 3);
  const hasVehicle = Array.isArray(state.assets?.vehicles) && state.assets.vehicles.length > 0;
  const hasPet = Array.isArray(state.assets?.pets) && state.assets.pets.length > 0;
  const completedCourses = Array.isArray(state.work?.courses) ? state.work.courses.length : 0;

  // 1. Tech (Muebles y Electrónicos -> categoría electronica)
  const techStars = getInterestStars('tech');
  const electronics = (Array.isArray(state.assets?.homeGoods) ? state.assets.homeGoods : [])
    .filter(item => item && item.category === 'electronica');
  const hasHighTierTech = electronics.some(item => item.tier === 'Intermedio alto' || item.tier === 'Gama alta');
  const techLevel = (electronics.length >= 2 || hasHighTierTech) ? 3 : (electronics.length >= 1 ? 2 : 0);
  const techCovered = techLevel >= techStars;
  const techPoints = techLevel > 0 ? Math.min(techStars, techLevel) : (techStars === 1 ? 1 : 0);

  // 2. Viajes (180d para 3★, 365d para 2★)
  const viajesStars = getInterestStars('viajes');
  const daysSinceViaje = getDaysSinceLastActivity('viajes');
  const viajesWindow = viajesStars >= 3 ? 180 : 365;
  const viajesCovered = daysSinceViaje !== null && daysSinceViaje <= viajesWindow;
  const viajesPoints = viajesCovered ? viajesStars : (viajesStars === 1 ? 1 : 0);

  // 3. Gastronomía (45d para 3★, 90d para 2★)
  const gastroStars = getInterestStars('gastronomia');
  const daysSinceGastro = getDaysSinceLastActivity('restaurant');
  const gastroWindow = gastroStars >= 3 ? 45 : 90;
  const gastroCovered = daysSinceGastro !== null && daysSinceGastro <= gastroWindow;
  const gastroPoints = gastroCovered ? gastroStars : (gastroStars === 1 ? 1 : 0);

  // 4. Conciertos (90d para 3★, 180d para 2★)
  const concStars = getInterestStars('conciertos');
  const daysSinceConc = getDaysSinceLastActivity('conciertos');
  const concWindow = concStars >= 3 ? 90 : 180;
  const concCovered = daysSinceConc !== null && daysSinceConc <= concWindow;
  const concPoints = concCovered ? concStars : (concStars === 1 ? 1 : 0);

  // 5. Deporte (suscripción activa o actividad en 30d para 3★ / 60d para 2★)
  const deporteStars = getInterestStars('deporte');
  const hasActiveSportSub = (Array.isArray(state.finances?.activitySubscriptions) ? state.finances.activitySubscriptions : [])
    .some(sub => sub && sub.active);
  const daysSinceDeporte = hasActiveSportSub ? 0 : getDaysSinceLastActivity('deporte');
  const deporteWindow = deporteStars >= 3 ? 30 : 60;
  const deporteCovered = hasActiveSportSub || (daysSinceDeporte !== null && daysSinceDeporte <= deporteWindow);
  const deportePoints = deporteCovered ? deporteStars : (deporteStars === 1 ? 1 : 0);

  // 6. Seguridad / Paz Financiera y Reservas
  const seguridadStars = getInterestStars('seguridad');
  const cashDebtNow = Math.max(0, Math.round(Number(state.finances?.cashDebt) || 0));
  const hasLoanArrears = (Array.isArray(state.finances?.debts) ? state.finances.debts : [])
    .some(d => d && (Number(d.missedPayments) || 0) > 0);
  const liquidAccountsSum = (Array.isArray(state.finances?.bankAccounts) ? state.finances.bankAccounts : [])
    .filter(acc => acc && acc.type !== 'credit')
    .reduce((sum, acc) => sum + Math.max(0, Number(acc.balance) || 0), 0);
  const totalSafetyBuffer = Math.max(0, Number(state.finances?.cash) || 0) + liquidAccountsSum + Math.max(0, Number(state.finances?.invested) || 0);
  const estMonthlyExpenses = Math.max(250000, calculateEstimatedMonthlyFoodExpense() + 200000);
  const hasGoodBuffer = totalSafetyBuffer >= estMonthlyExpenses * 3;
  const hasAnyInsurance = Array.isArray(state.finances?.insurances) && state.finances.insurances.length > 0;
  const noArrears = cashDebtNow === 0 && !hasLoanArrears;
  const seguridadLevel = !noArrears ? 0 : (hasGoodBuffer && hasAnyInsurance ? 3 : (hasGoodBuffer || hasAnyInsurance ? 2 : 0));
  const seguridadCovered = seguridadLevel >= seguridadStars;
  const seguridadPoints = seguridadLevel > 0 ? Math.min(seguridadStars, seguridadLevel) : (seguridadStars === 1 ? 1 : 0);

  // 7. Familia & Amigos (celebración en 180d o cine/teatro/restaurant en 45d/90d)
  const familiaStars = getInterestStars('familia');
  const daysSinceCelebracion = getDaysSinceLastActivity('celebraciones');
  const daysSinceSocial = getDaysSinceLastActivity(['cine_teatro', 'restaurant']);
  const familiaSocialWindow = familiaStars >= 3 ? 45 : 90;
  const familiaCovered = (daysSinceCelebracion !== null && daysSinceCelebracion <= 180)
    || (daysSinceSocial !== null && daysSinceSocial <= familiaSocialWindow);
  const daysSinceFamilia = daysSinceCelebracion !== null && daysSinceSocial !== null
    ? Math.min(daysSinceCelebracion, daysSinceSocial)
    : (daysSinceCelebracion !== null ? daysSinceCelebracion : daysSinceSocial);
  const familiaPoints = familiaCovered ? familiaStars : (familiaStars === 1 ? 1 : 0);

  const viviendaStars = getInterestStars('vivienda');
  const movilidadStars = getInterestStars('movilidad');
  const mascotasStars = getInterestStars('mascotas');
  const educacionStars = getInterestStars('educacion');
  const naturalezaStars = getInterestStars('naturaleza');

  return {
    vivienda: { stars: viviendaStars, covered: hasHome, points: hasHome ? viviendaStars : (3 - viviendaStars), kind: 'possession', elapsedDays: today },
    movilidad: { stars: movilidadStars, covered: hasVehicle, points: hasVehicle ? movilidadStars : (3 - movilidadStars), kind: 'possession', elapsedDays: today },
    mascotas: { stars: mascotasStars, covered: hasPet, points: hasPet ? mascotasStars : (3 - mascotasStars), kind: 'possession', elapsedDays: today },
    educacion: { stars: educacionStars, covered: completedCourses >= educacionStars, points: Math.min(completedCourses, educacionStars, 3), kind: 'periodic', elapsedDays: today, threshold3: 120, threshold2: 180 },
    naturaleza: { stars: naturalezaStars, covered: hasParcela, points: hasParcela ? naturalezaStars : 0, kind: 'possession', elapsedDays: today },
    tech: { stars: techStars, covered: techCovered, points: techPoints, kind: 'possession', elapsedDays: today },
    viajes: { stars: viajesStars, covered: viajesCovered, points: viajesPoints, kind: 'periodic', elapsedDays: daysSinceViaje !== null ? daysSinceViaje : today, threshold3: 180, threshold2: 365 },
    gastronomia: { stars: gastroStars, covered: gastroCovered, points: gastroPoints, kind: 'periodic', elapsedDays: daysSinceGastro !== null ? daysSinceGastro : today, threshold3: 45, threshold2: 90 },
    conciertos: { stars: concStars, covered: concCovered, points: concPoints, kind: 'periodic', elapsedDays: daysSinceConc !== null ? daysSinceConc : today, threshold3: 90, threshold2: 180 },
    deporte: { stars: deporteStars, covered: deporteCovered, points: deportePoints, kind: 'periodic', elapsedDays: daysSinceDeporte !== null ? daysSinceDeporte : today, threshold3: 30, threshold2: 60 },
    seguridad: { stars: seguridadStars, covered: seguridadCovered, points: seguridadPoints, kind: 'possession', elapsedDays: today },
    familia: { stars: familiaStars, covered: familiaCovered, points: familiaPoints, kind: 'periodic', elapsedDays: daysSinceFamilia !== null ? daysSinceFamilia : today, threshold3: 45, threshold2: 90 }
  };
}

function calculateWellbeingInterestsBreakdown() {
  const details = evaluateCoverableInterestsStatus();
  const byId = {};
  for (const [id, info] of Object.entries(details)) {
    byId[id] = info.points;
  }
  const total = Math.min(45, Math.max(0, Object.values(byId).reduce((sum, pts) => sum + pts, 0)));
  return { byId, total };
}

function calculateWellbeingInterestsPoints() {
  return calculateWellbeingInterestsBreakdown().total;
}

function calculateWellbeingInterestsPreferencesPoints() {
  const preferencesTotal = calculateWellbeingPreferencesBreakdown().total;
  const interestsTotal = calculateWellbeingInterestsPoints();
  return Math.min(80, Math.max(0, Math.round((preferencesTotal + interestsTotal) * 100) / 100));
}

function getActiveHealthPenalty() {
  const list = Array.isArray(state.wellbeing?.healthConditions) ? state.wellbeing.healthConditions : [];
  return list.reduce((sum, item) => sum + Math.max(0, Number(item?.currentPenalty) || 0), 0);
}

function getSickPetPenaltyPerPet() {
  const stars = getInterestStars('mascotas');
  if (stars >= 3) return 14;
  if (stars === 2) return 8;
  return 4;
}

function getActivePetHealthPenalty() {
  const pets = Array.isArray(state.assets?.pets) ? state.assets.pets : [];
  const affectedCount = pets.reduce((count, pet) => {
    if (!pet) return count;
    const sickCount = pet.sick ? 1 : 0;
    const uncheckedPregnancyCount = (pet.pregnancy && !pet.pregnancy.checkedAtVet) ? 1 : 0;
    return count + sickCount + uncheckedPregnancyCount;
  }, 0);
  return affectedCount * getSickPetPenaltyPerPet();
}

function getWellbeingBreakdown() {
  const preferencesDetail = calculateWellbeingPreferencesBreakdown();
  const preferencesPoints = preferencesDetail.total;
  const interestsDetail = calculateWellbeingInterestsBreakdown();
  const interestsPoints = interestsDetail.total;
  const interestsPreferencesPoints = Math.min(80, Math.max(0, Math.round((preferencesPoints + interestsPoints) * 100) / 100));
  const liquidityPoints = calculateWellbeingLiquidityPoints();
  const healthPenalty = getActiveHealthPenalty();
  const petHealthPenalty = getActivePetHealthPenalty();
  const total = Math.min(100, Math.max(0, Math.round((interestsPreferencesPoints + liquidityPoints - healthPenalty - petHealthPenalty) * 100) / 100));
  state.wellbeing.preferencesPoints = preferencesPoints;
  state.wellbeing.interestsPoints = interestsPoints;
  state.wellbeing.interestsPreferencesPoints = interestsPreferencesPoints;
  state.wellbeing.liquidityPoints = liquidityPoints;
  state.wellbeing.healthPenalty = healthPenalty;
  state.wellbeing.petHealthPenalty = petHealthPenalty;
  state.wellbeing.totalPoints = total;
  state.wellbeing.mentalPeace = total;
  return {
    preferencesPoints,
    preferencesDetail,
    interestsPoints,
    interestsDetail,
    interestsPreferencesPoints,
    liquidityPoints,
    healthPenalty,
    petHealthPenalty,
    total
  };
}

function getWorkPerformance(job = state.work.currentJob, monthIndex = getSimulationMonthIndex()) {
  const wellbeingTotal = getWellbeingBreakdown().total;
  const rawScore = Math.round(wellbeingTotal * 0.36);
  const jobMonth = getCurrentJobMonthNumber(job, monthIndex);
  const maximumByTenure = jobMonth <= 2 ? 21 : jobMonth === 3 ? 25 : jobMonth === 4 ? 29 : 36;
  const score = Math.min(rawScore, maximumByTenure);
  const isFreelance = Boolean(job && job.isFreelance);
  const level = score >= 34 ? 'Excepcional'
    : score >= 30 ? 'Destacable'
      : score >= 26 ? 'Bueno'
        : score >= 22 ? 'Satisfactorio'
          : score >= 18 ? 'Regular'
            : score >= 14 ? 'Deficiente'
              : score >= 10 ? 'Paupérrimo'
                : isFreelance ? 'Perjudicial para uno mismo' : 'Perjudicial para la empresa';
  return { score, rawScore, level, jobMonth, isCapped: score < rawScore };
}

function getFreelanceIncomeMultiplier(level) {
  return {
    Excepcional: 3,
    Destacable: 2.5,
    Bueno: 2,
    Satisfactorio: 1.5,
    Regular: 1,
    Deficiente: 0.7,
    Paupérrimo: 0.5,
    'Perjudicial para uno mismo': 0.3
  }[level] || 0.3;
}

function getCommercialCommissionMultiplier(level) {
  return {
    Excepcional: 1.5,
    Destacable: 1.1,
    Bueno: 0.6,
    Satisfactorio: 0.3,
    Regular: 0.2,
    Deficiente: 0.1,
    Paupérrimo: 0,
    'Perjudicial para uno mismo': 0
  }[level] || 0;
}

function getTotalWorkExperienceMonths() {
  return Math.max(0, Number(state.work.workExperienceMonths) || 0) + getCurrentJobTenureMonths();
}

function archiveCurrentJobExperience() {
  const job = state.work.currentJob;
  if (!job) return 0;
  const completedMonths = getCurrentJobTenureMonths(job);
  state.work.workExperienceMonths = (Number(state.work.workExperienceMonths) || 0) + completedMonths;
  return completedMonths;
}

function formatWorkExperience(months = getTotalWorkExperienceMonths()) {
  const totalMonths = Math.max(0, Math.floor(Number(months) || 0));
  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;
  if (!years) return `${remainingMonths} ${remainingMonths === 1 ? 'mes' : 'meses'}`;
  if (!remainingMonths) return `${years} ${years === 1 ? 'año' : 'años'}`;
  return `${years} ${years === 1 ? 'año' : 'años'} y ${remainingMonths} ${remainingMonths === 1 ? 'mes' : 'meses'}`;
}

function startSimulationClock() {
  if (simulationClockInterval) return;
  state.simulation.clockRunning = true;
  renderSimulationDate();
  if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
  const speed = Number(state.config.simulationSpeedMsPerDay) || 5000;
  simulationClockInterval = window.setInterval(advanceSimulationDay, speed);
}

function setSimulationRunning(running) {
  state.simulation.clockRunning = Boolean(running);
  stopSimulationClock();
  if (state.simulation.clockRunning) startSimulationClock();
  renderSimulationDate();
  const settingsView = document.getElementById('view-settings');
  if (settingsView && !settingsView.classList.contains('hidden') && typeof renderSettingsScreen === 'function') {
    renderSettingsScreen();
  }
}

function setSimulationSpeed(millisecondsPerDay) {
  const speed = Number(millisecondsPerDay);
  if (![1000, 2000, 3000, 5000].includes(speed)) return false;
  state.config.simulationSpeedMsPerDay = speed;
  if (simulationClockInterval) {
    window.clearInterval(simulationClockInterval);
    simulationClockInterval = window.setInterval(advanceSimulationDay, speed);
  }
  const settingsView = document.getElementById('view-settings');
  if (settingsView && !settingsView.classList.contains('hidden') && typeof renderSettingsScreen === 'function') {
    renderSettingsScreen();
  }
  return true;
}

window.setSimulationSpeed = setSimulationSpeed;
window.setSimulationRunning = setSimulationRunning;

function stopSimulationClock() {
  if (simulationClockInterval) window.clearInterval(simulationClockInterval);
  simulationClockInterval = null;
}

function syncSimulationClockVisibility() {
  if (document.visibilityState === 'visible' && document.hasFocus()) {
    if (state.simulation.clockRunning && !simulationClockInterval) startSimulationClock();
    return;
  }
  stopSimulationClock();
}

function handleSimulationVisibilityChange() {
  syncSimulationClockVisibility();
}

function resetSimulators() {
  if (!window.confirm('Se reiniciarán la fecha y todas las decisiones de la simulación. ¿Continuar?')) return;
  stopSimulationClock();
  isSessionSavingEnabled = false;
  try {
    window.sessionStorage.removeItem(SIMULATION_SESSION_STORAGE_KEY);
  } catch (error) {
    console.warn('No se pudo borrar la sesión.', error);
  }
  clearLegacySavedProgress();
  window.location.reload();
}

// COMPROBACIÓN DE PERFIL COMPLETO (INTERESES PRIORIZADOS + ESTILO DE VIDA CON 2 OPCIONES C/U)
function checkProfileCompletion() {
  const hasPrioritizedInterests = state.persona.categories && state.persona.categories.some(c => c.dots > 1);
  const hasHome = Boolean(state.persona.selectedHomes && state.persona.selectedHomes.length === 2);
  const hasJob = Boolean(state.persona.selectedJobs && state.persona.selectedJobs.length === 2);
  const hasTransport = Boolean(state.persona.selectedTransports && state.persona.selectedTransports.length === 2);
  const isComplete = Boolean(hasPrioritizedInterests && hasHome && hasJob && hasTransport);
  return {
    isComplete,
    hasPrioritizedInterests,
    hasHome,
    hasJob,
    hasTransport
  };
}

// SINCRONIZAR SELECCIÓN VISUAL DE ESTILO DE VIDA EN EL DOM (2 OPCIONES LIBRES)
function syncDefaultAnchorsUI() {
  const homeOptionsEls = document.querySelectorAll('#anchor-home .anchor-option');
  homeOptionsEls.forEach((el, idx) => {
    el.classList.toggle('selected', Boolean(state.persona.selectedHomes && state.persona.selectedHomes.includes(idx)));
  });

  const jobOptionsEls = document.querySelectorAll('#anchor-job .anchor-option');
  jobOptionsEls.forEach((el, idx) => {
    el.classList.toggle('selected', Boolean(state.persona.selectedJobs && state.persona.selectedJobs.includes(idx)));
  });

  const transOptionsEls = document.querySelectorAll('#anchor-transport .anchor-option');
  transOptionsEls.forEach((el, idx) => {
    el.classList.toggle('selected', Boolean(state.persona.selectedTransports && state.persona.selectedTransports.includes(idx)));
  });

  const btn = document.getElementById('btn-confirm-anchors');
  if (btn) btn.disabled = false;
}

// INICIALIZACIÓN
window.addEventListener('DOMContentLoaded', () => {
  payCashDebtFromCash();
  renderSimulationDate();
  if (typeof initTopMenu === 'function') initTopMenu();
  renderBolitas();
  calculateTotalBolitas();
  syncDefaultAnchorsUI();
  updateHUD();
  updateInterestsValidation();
  if (typeof showWelcomeScreen === 'function') showWelcomeScreen();
  syncSimulationClockVisibility();
  saveSimulationSession();
});

window.addEventListener('focus', syncSimulationClockVisibility);
window.addEventListener('blur', syncSimulationClockVisibility);
window.addEventListener('pageshow', syncSimulationClockVisibility);
document.addEventListener('visibilitychange', () => {
  saveSimulationSession();
  handleSimulationVisibilityChange();
});
window.addEventListener('pagehide', () => {
  stopSimulationClock();
  saveSimulationSession();
});
window.addEventListener('beforeunload', saveSimulationSession);


function getAssetInsurancePricing(insuranceId, assetId, assetObj) {
  if (insuranceId === 'automotriz') {
    if (assetObj && assetObj.price) return assetObj.price;
    const text = ((assetId || '') + ' ' + (assetObj ? (assetObj.name || '') + ' ' + (assetObj.sub || '') : '')).toLowerCase();
    if (text.includes('suv') || text.includes('camioneta')) return 38000;
    if (text.includes('city') || text.includes('compacto')) return 28000;
    if (text.includes('deportivo') || text.includes('lujo')) return 65000;
    return 32000;
  }
  if (insuranceId === 'vivienda') {
    if (assetObj && assetObj.price) return assetObj.price;
    const text = ((assetId || '') + ' ' + (assetObj ? (assetObj.name || '') + ' ' + (assetObj.sub || '') : '')).toLowerCase();
    if (text.includes('condominio')) return 15500;
    if (text.includes('depto') || text.includes('centro') || text.includes('departamento')) return 11000;
    if (text.includes('barrio') || text.includes('casa')) return 13500;
    if (text.includes('parcela')) return 22000;
    return 12000;
  }
  return 0;
}

function getUserInsuranceAssets(insuranceId) {
  if (insuranceId === 'automotriz') {
    const list = [];
    if (Array.isArray(state.assets.vehicles) && state.assets.vehicles.length > 0) {
      state.assets.vehicles.forEach((v, idx) => {
        const id = typeof v === 'object' ? (v.id || `veh_${idx}`) : `veh_${idx}`;
        const name = typeof v === 'object' ? (v.name || 'Vehículo propio') : v;
        const sub = typeof v === 'object' ? (v.sub || v.model || 'Auto registrado') : 'Vehículo registrado';
        const icon = typeof v === 'object' && v.icon ? v.icon : '🚗';
        const price = typeof v === 'object' && v.price ? v.price : getAssetInsurancePricing('automotriz', id, { name, sub });
        list.push({ id, name, sub, icon, price });
      });
    }
    return list;
  }
  if (insuranceId === 'vivienda') {
    const list = [];
    if (Array.isArray(state.assets.properties) && state.assets.properties.length > 0) {
      state.assets.properties.forEach((p, idx) => {
        const id = typeof p === 'object' ? (p.id || `prop_${idx}`) : `prop_${idx}`;
        const name = typeof p === 'object' ? (p.name || 'Inmueble propio') : p;
        const sub = typeof p === 'object' ? (p.sub || p.desc || 'Inmueble propio') : 'Inmueble registrado';
        const icon = typeof p === 'object' && p.icon ? p.icon : '🏠';
        const price = typeof p === 'object' && p.price ? v.price : getAssetInsurancePricing('vivienda', id, { name, sub });
        list.push({ id, name, sub, icon, price });
      });
    }
    return list;
  }
  if (insuranceId === 'incendio_sismo') {
    return (state.finances.debts || [])
      .filter(debt => debt.loanType === 'hipotecario')
      .map(debt => ({
        id: debt.id,
        name: debt.name,
        sub: 'Vivienda financiada con crédito hipotecario',
        price: 11000
      }));
  }
  if (insuranceId === 'fraude') {
    const list = [];
    (state.finances.bankAccounts || []).forEach(a => {
      const isAhorro = a.type === 'ahorro' || (a.id || '').includes('ahorro') || (a.name || '').toLowerCase().includes('ahorro');
      if (!isAhorro) {
        list.push({ id: a.id, name: a.name, sub: 'Cuenta bancaria', price: 1150 });
      }
    });
    if (state.finances.creditCard) list.push({ id: 'tarjeta', name: 'Tarjeta de Crédito', sub: 'Línea de crédito rotativo', price: 1150 });
    return list;
  }
  if (insuranceId === 'desgravamen') {
    const list = [];
    if (state.finances.creditLine) list.push({ id: 'linea', name: 'Línea de Crédito ($500.000)', sub: 'Sobregiro en Cuenta Corriente', price: 1900 });
    if (state.finances.creditCard) list.push({ id: 'tarjeta', name: 'Tarjeta de Crédito ($950.000)', sub: 'Cupo rotativo', price: 1900 });
    (state.finances.debts || []).forEach(d => list.push({ id: d.id, name: d.name || 'Crédito', sub: `Saldo: $${(d.amount || 0).toLocaleString('es-CL')}`, price: 1900 }));
    return list;
  }
  if (insuranceId === 'cesantia') {
    const list = [];
    if (state.finances.creditLine) list.push({ id: 'linea', name: 'Línea de Crédito ($500.000)', sub: 'Sobregiro', price: 4500 });
    (state.finances.debts || []).forEach(d => list.push({ id: d.id, name: d.name || 'Crédito', sub: 'Compromiso de pago', price: 4500 }));
    return list;
  }
  return [];
}


function renderHubCentralStage(tabName) {
  const data = hubsData[tabName];
  if (!data) return;

  const titleElem = document.getElementById('hub-stage-title');
  const subtitleElem = document.getElementById('hub-stage-subtitle');
  const iconBox = document.getElementById('hub-stage-icon-box');
  const container = document.getElementById('hub-stage-sections');

  if (tabName === 'estado') {
    // Cabecera: Ícono idéntico al del dock inferior (Personal)
    if (iconBox) {
      iconBox.className = 'hub-stage-header-icon dock-icon-box icon-estado';
      iconBox.style.cursor = 'pointer';
      iconBox.title = 'Resumen de variables del personaje';
      iconBox.onclick = () => renderPersonalStage('secret_summary');
      iconBox.innerHTML = `
            <svg viewBox="0 0 52 52" style="width: 17px; height: 17px; display: block;" fill="none">
              <circle cx="26" cy="14" r="8" fill="#ffffff" />
              <path d="M10 40C10 31.5 17 25 26 25C35 25 42 31.5 42 40" fill="#ffffff" fill-opacity="0.45" stroke="#ffffff" stroke-width="3" stroke-linecap="round" />
            </svg>
          `;
    }
    if (titleElem) titleElem.innerText = 'Mi perfil';
    if (subtitleElem) subtitleElem.innerText = 'Vida personal, bienestar y finanzas';
    renderPersonalStage('main');
    return;
  }

  if (tabName === 'trabajo') {
    renderTrabajoStage('main');
    return;
  }

  if (tabName === 'banco' || tabName === 'inversiones' || tabName === 'corredora') {
    renderInversionesStage('main');
    return;
  }

  if (tabName === 'asesor') {
    renderAsesorStage('main');
    return;
  }

  // Otros hubs (Banco, Inversiones, Comercio, etc.)
  if (iconBox) {
    iconBox.style.cursor = 'default';
    iconBox.onclick = null;
    iconBox.removeAttribute('title');
    iconBox.className = `hub-stage-header-icon dock-icon-box icon-${tabName}`;
    const iconsMap = { banco: '🏦', inversiones: '📈', corredora: '🏠', comercio: '🛍️', actividades: '🎟️', trabajo: '💼' };
    iconBox.innerHTML = `<span>${iconsMap[tabName] || '📌'}</span>`;
  }
  if (titleElem) titleElem.innerText = data.title;
  if (subtitleElem) subtitleElem.innerText = data.subtitle;

  if (container) {
    container.innerHTML = `
          <div class="hub-grid-2col">
            ${data.sections.map(sec => `
              <div class="hub-option-card ${sec.disabled ? 'hub-option-disabled' : ''}" ${!sec.disabled && sec.action ? `onclick="${sec.action}"` : ''} style="${sec.disabled ? 'opacity:0.72;cursor:not-allowed;' : ''}">
                <div class="hub-option-icon">${sec.icon || '📌'}</div>
                <div class="hub-option-text">
                  <div class="hub-option-name">${sec.name}</div>
                  ${sec.disabled
                    ? '<div class="hub-option-desc" style="color:#b45309;font-weight:700;">No habilitado</div>'
                    : (sec.desc ? `<div class="hub-option-desc">${sec.desc}</div>` : '')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
  }
}

// OBTENER CARITA SEGÚN NIVEL DE BIENESTAR (ESCALA DE 11 NIVELES, DE 2 EN 2 CORAZONES)
function getBienestarFace(peaceValue) {
  const filledCount = Math.min(20, Math.max(0, Math.round(peaceValue / 5)));
  if (filledCount >= 20) return '🤩'; // 1 (20 corazones: plenitud total)
  if (filledCount >= 18) return '😁'; // 5 (18-19 corazones: radiante)
  if (filledCount >= 16) return '😊'; // 7 (16-17 corazones: tranquilo y feliz)
  if (filledCount >= 14) return '😐'; // 12 (14-15 corazones: neutro / estable)
  if (filledCount >= 12) return '🤨'; // 14 (12-13 corazones: duda / ajuste)
  if (filledCount >= 10) return '😟'; // 18 (10-11 corazones: preocupado)
  if (filledCount >= 8) return '🥺'; // 21 (8-9 corazones: apretado / suplicante)
  if (filledCount >= 6) return '😰'; // 24 (6-7 corazones: estrés con sudor frío)
  if (filledCount >= 4) return '😩'; // 27 (4-5 corazones: desesperado)
  if (filledCount >= 2) return '😱'; // 28 (2-3 corazones: pánico financiero)
  return '😵';                        // 29 (0-1 corazones: colapso / quiebra)
}

// GENERAR 20 CORAZONES DE BIENESTAR (2 FILAS DE 10, CADA UNO = 5%)
function renderHeartsMeter(peaceValue) {
  const filledCount = Math.min(20, Math.max(0, Math.round(peaceValue / 5)));

  const makeHeartSvg = (isFilled) => `
        <svg class="heart-svg ${isFilled ? 'filled' : 'empty'}" viewBox="0 0 24 24">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
      `;

  let row1 = '';
  let row2 = '';
  for (let c = 1; c <= 10; c++) {
    const topHeartIndex = (c - 1) * 2 + 1;
    const bottomHeartIndex = (c - 1) * 2 + 2;
    row1 += makeHeartSvg(topHeartIndex <= filledCount);
    row2 += makeHeartSvg(bottomHeartIndex <= filledCount);
  }

  return `
        <div class="hearts-meter-wrap" style="margin-top: 6px;">
          <div class="hearts-row">${row1}</div>
          <div class="hearts-row">${row2}</div>
        </div>
      `;
}


function selectHudTab(tabName) {
  if (tabName !== 'trabajo') {
    initNegChat();
  }
  if (typeof closeTopMenu === 'function') closeTopMenu();
  state.interface.activeHudTab = tabName;
  document.querySelectorAll('.hud-dock-tab').forEach(t => t.classList.toggle('active', t.id === `tab-${tabName}`));

  const mainStage = document.getElementById('main-stage');
  if (mainStage) mainStage.classList.remove('is-welcome-view');

  // Ocultar vistas secundarias en la zona central
  document.querySelectorAll('.step-view').forEach(v => v.classList.add('hidden'));

  // Renderizar y mostrar las secciones del lugar en la zona central
  renderHubCentralStage(tabName);
  const hubView = document.getElementById('view-hub-stage');
  if (hubView) hubView.classList.remove('hidden');
}

// VOLVER A LA PANTALLA DE BIENVENIDA
function returnToSlideView() {
  initNegChat();
  if (typeof showWelcomeScreen === 'function') showWelcomeScreen();
}

function syncHousingAndInvestmentBudgetReal() {
  const budgetItems = Array.isArray(state.finances?.budgetItems) ? state.finances.budgetItems : [];
  const viviendaItem = budgetItems.find(item => item && item.id === 'vivienda');
  const reservaItem = budgetItems.find(item => item && item.id === 'reserva');
  if (!viviendaItem && !reservaItem) return;

  const primary = getPrimaryResidenceRecord();
  const primaryOwnedProperty = primary && primary.type === 'owned' ? primary.record : null;

  // Arriendos activos pagados por el personaje (viva o no en ellos) -> Vivienda
  const activeRentalsCost = (Array.isArray(state.assets?.rentedProperties) ? state.assets.rentedProperties : [])
    .filter(rental => rental && rental.active)
    .reduce((sum, rental) => sum + Math.max(0, Math.round(Number(rental.monthlyRent) || 0)), 0);

  // Dividendos hipotecarios activos: vivienda habitual -> Vivienda; otras compradas -> Inversiones y Fondo de Reserva
  let primaryMortgageDividend = 0;
  let investmentMortgageDividends = 0;
  const activeMortgages = (Array.isArray(state.finances?.debts) ? state.finances.debts : [])
    .filter(debt => debt && debt.loanType === 'hipotecario' && Number(debt.remainingBalance ?? debt.amount ?? 0) > 0);

  for (const debt of activeMortgages) {
    const dividend = Math.max(0, Math.round(Number(debt.monthlyPayment) || 0));
    if (!dividend) continue;
    const isPrimaryOwnedMortgage = Boolean(
      primaryOwnedProperty
      && (
        (primaryOwnedProperty.mortgageDebtId && primaryOwnedProperty.mortgageDebtId === debt.id)
        || (!primaryOwnedProperty.mortgageDebtId && debt.propertyCatalogId && primaryOwnedProperty.catalogId === debt.propertyCatalogId)
      )
    );
    if (isPrimaryOwnedMortgage) primaryMortgageDividend += dividend;
    else investmentMortgageDividends += dividend;
  }

  if (viviendaItem) viviendaItem.real = activeRentalsCost + primaryMortgageDividend;
  if (reservaItem) reservaItem.real = investmentMortgageDividends;
  const serviciosItem = budgetItems.find(item => item && item.id === 'servicios');
  if (serviciosItem && !primary) serviciosItem.real = 0;
  const fuelItem = budgetItems.find(item => item && item.id === 'bencina_tags');
  if (fuelItem && (!Array.isArray(state.assets?.vehicles) || !state.assets.vehicles.length)) fuelItem.real = 0;
  const bipItem = budgetItems.find(item => item && item.id === 'tarjeta_bip');
  if (bipItem && Array.isArray(state.assets?.vehicles) && state.assets.vehicles.length > 0
    && primary && getPropertyPreferenceIndex(primary.record) === 3) {
    bipItem.real = 0;
  }
}

function updateHUD() {
  syncHousingAndInvestmentBudgetReal();
  getWellbeingBreakdown();
}

// COLA DE NOTIFICACIONES / MODALES (EVITA QUE UN AVISO CIERRE UN DIÁLOGO ABIERTO)
const pendingModalNotifications = [];
let flushNotificationScheduled = false;

function isAnyModalOpen() {
  const bancoRoot = document.getElementById('banco-modal-root');
  if (bancoRoot && bancoRoot.innerHTML.trim() !== '') return true;
  const jobRoot = document.getElementById('job-modal-root');
  if (jobRoot && jobRoot.innerHTML.trim() !== '') return true;
  if (typeof document.querySelector === 'function' && document.querySelector('dialog[open]')) return true;
  return false;
}

function enqueueModalNotification(openCallback) {
  if (typeof openCallback !== 'function') return;
  if (!isAnyModalOpen() && pendingModalNotifications.length === 0) {
    openCallback();
    return;
  }
  pendingModalNotifications.push(openCallback);
}

function flushNextModalNotification() {
  if (flushNotificationScheduled || pendingModalNotifications.length === 0) return;
  flushNotificationScheduled = true;
  window.setTimeout(() => {
    flushNotificationScheduled = false;
    if (isAnyModalOpen()) return;
    const next = pendingModalNotifications.shift();
    if (typeof next === 'function') next();
  }, 0);
}
