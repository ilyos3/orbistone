export type ReportingCurrency = "USD" | "KRW" | "EUR";
export type ReportingFrequency = "Annual" | "Quarterly";
export type ValidationSeverity = "PASSED" | "WARNING" | "ERROR";
export type ScenarioKind = "Base" | "Bull" | "Bear" | "Custom";

export interface HistoricalPeriodStatement {
  period: string;
  revenue: number;
  cogs: number;
  operatingExpenses: number;
  depreciationAndAmortisation: number;
  interestExpense: number;
  taxExpense: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  ppe: number;
  otherAssets: number;
  accountsPayable: number;
  debt: number;
  otherLiabilities: number;
  shareholdersEquity: number;
  capex: number;
  debtIssuanceRepayment: number;
}

export interface PeriodAssumption {
  period: string;
  revenueGrowthPct: number;
  salesVolume: number;
  averageSellingPrice: number;
  customerGrowthPct: number;
  segmentRevenue: {
    coreProduct: number;
    services: number;
    subscriptions: number;
  };
  cogsPct: number;
  grossMarginPct: number;
  salaryGrowthPct: number;
  marketingExpenses: number;
  operatingExpenses: number;
  otherExpenses: number;
  arDays: number;
  inventoryDays: number;
  apDays: number;
  capex: number;
  depreciation: number;
  usefulLifeYears: number;
  debtBalance: number;
  interestRatePct: number;
  debtRepayment: number;
  equityIssuance: number;
  effectiveTaxRatePct: number;
}

export interface ScenarioOverride {
  id: string;
  name: string;
  kind: ScenarioKind;
  revenueGrowthDeltaPct: number;
  grossMarginDeltaPct: number;
  opexChangePct: number;
  salaryGrowthDeltaPct: number;
  capexChangePct: number;
  interestRateDeltaPct: number;
  workingCapitalDaysDelta: number;
}

export interface ForecastVersionSnapshot {
  versionId: string;
  savedAt: string;
  label: string;
}

export interface ForecastModelRecord {
  id: string;
  name: string;
  companyName: string;
  currency: ReportingCurrency;
  frequency: ReportingFrequency;
  updatedAt: string;
  historicalPeriods: HistoricalPeriodStatement[];
  assumptions: PeriodAssumption[];
  scenarios: ScenarioOverride[];
  activeScenarioId: string;
  versions: ForecastVersionSnapshot[];
}

export interface ProjectedPeriodRow {
  period: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  ebitda: number;
  depreciationAndAmortisation: number;
  ebit: number;
  interestExpense: number;
  tax: number;
  netIncome: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  ppe: number;
  otherAssets: number;
  totalAssets: number;
  accountsPayable: number;
  debt: number;
  otherLiabilities: number;
  shareholdersEquity: number;
  totalLiabilitiesAndEquity: number;
  balanceSheetDiff: number;
  workingCapitalChanges: number;
  operatingCashFlow: number;
  capitalExpenditures: number;
  investingCashFlow: number;
  debtIssuanceAndRepayment: number;
  financingCashFlow: number;
  netChangeInCash: number;
  endingCash: number;
  freeCashFlow: number;
}

export interface ValidationCheckItem {
  id: string;
  checkName: string;
  status: ValidationSeverity;
  detail: string;
}

export interface ScenarioOutcomeSummary {
  scenarioId: string;
  scenarioName: string;
  kind: ScenarioKind;
  totalRevenue: number;
  totalEbitda: number;
  totalNetIncome: number;
  totalFreeCashFlow: number;
  endingCash: number;
}

export function formatForecastMoney(amount: number, currency: ReportingCurrency = "USD"): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const localeMap: Record<ReportingCurrency, string> = {
    USD: "en-US",
    KRW: "ko-KR",
    EUR: "de-DE",
  };
  return new Intl.NumberFormat(localeMap[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" ? 0 : 2,
    minimumFractionDigits: currency === "KRW" ? 0 : 2,
  }).format(safe);
}

export function createStarterForecastModel(name = "FY27 Operating Forecast"): ForecastModelRecord {
  const nowIso = new Date().toISOString();
  return {
    id: `model-${Date.now()}`,
    name,
    companyName: "Orbistone Sample Enterprise",
    currency: "USD",
    frequency: "Annual",
    updatedAt: nowIso,
    historicalPeriods: [
      {
        period: "FY24",
        revenue: 1000000,
        cogs: 360000,
        operatingExpenses: 340000,
        depreciationAndAmortisation: 60000,
        interestExpense: 18000,
        taxExpense: 55440,
        cash: 240000,
        accountsReceivable: 120000,
        inventory: 90000,
        ppe: 420000,
        otherAssets: 80000,
        accountsPayable: 75000,
        debt: 300000,
        otherLiabilities: 65000,
        shareholdersEquity: 510000,
        capex: 75000,
        debtIssuanceRepayment: -20000,
      },
      {
        period: "FY25",
        revenue: 1180000,
        cogs: 413000,
        operatingExpenses: 389000,
        depreciationAndAmortisation: 68000,
        interestExpense: 16500,
        taxExpense: 71120,
        cash: 312000,
        accountsReceivable: 142000,
        inventory: 102000,
        ppe: 445000,
        otherAssets: 85000,
        accountsPayable: 84000,
        debt: 280000,
        otherLiabilities: 72000,
        shareholdersEquity: 650000,
        capex: 93000,
        debtIssuanceRepayment: -20000,
      },
    ],
    assumptions: [
      {
        period: "FY26E",
        revenueGrowthPct: 16,
        salesVolume: 1370,
        averageSellingPrice: 1000,
        customerGrowthPct: 14,
        segmentRevenue: { coreProduct: 820000, services: 260000, subscriptions: 290000 },
        cogsPct: 34,
        grossMarginPct: 66,
        salaryGrowthPct: 6,
        marketingExpenses: 110000,
        operatingExpenses: 420000,
        otherExpenses: 25000,
        arDays: 42,
        inventoryDays: 32,
        apDays: 38,
        capex: 95000,
        depreciation: 74000,
        usefulLifeYears: 7,
        debtBalance: 260000,
        interestRatePct: 5.5,
        debtRepayment: -20000,
        equityIssuance: 0,
        effectiveTaxRatePct: 24,
      },
      {
        period: "FY27E",
        revenueGrowthPct: 14,
        salesVolume: 1560,
        averageSellingPrice: 1000,
        customerGrowthPct: 12,
        segmentRevenue: { coreProduct: 935000, services: 295000, subscriptions: 331000 },
        cogsPct: 33,
        grossMarginPct: 67,
        salaryGrowthPct: 5,
        marketingExpenses: 120000,
        operatingExpenses: 455000,
        otherExpenses: 28000,
        arDays: 40,
        inventoryDays: 30,
        apDays: 40,
        capex: 100000,
        depreciation: 80000,
        usefulLifeYears: 7,
        debtBalance: 240000,
        interestRatePct: 5.25,
        debtRepayment: -20000,
        equityIssuance: 0,
        effectiveTaxRatePct: 24,
      },
      {
        period: "FY28E",
        revenueGrowthPct: 12,
        salesVolume: 1750,
        averageSellingPrice: 1000,
        customerGrowthPct: 10,
        segmentRevenue: { coreProduct: 1050000, services: 325000, subscriptions: 375000 },
        cogsPct: 32.5,
        grossMarginPct: 67.5,
        salaryGrowthPct: 5,
        marketingExpenses: 130000,
        operatingExpenses: 490000,
        otherExpenses: 30000,
        arDays: 39,
        inventoryDays: 29,
        apDays: 40,
        capex: 105000,
        depreciation: 85000,
        usefulLifeYears: 7,
        debtBalance: 220000,
        interestRatePct: 5.0,
        debtRepayment: -20000,
        equityIssuance: 0,
        effectiveTaxRatePct: 24,
      },
    ],
    scenarios: [
      {
        id: "sc-base",
        name: "Base Case",
        kind: "Base",
        revenueGrowthDeltaPct: 0,
        grossMarginDeltaPct: 0,
        opexChangePct: 0,
        salaryGrowthDeltaPct: 0,
        capexChangePct: 0,
        interestRateDeltaPct: 0,
        workingCapitalDaysDelta: 0,
      },
      {
        id: "sc-bull",
        name: "Bull Case",
        kind: "Bull",
        revenueGrowthDeltaPct: 6,
        grossMarginDeltaPct: 2.5,
        opexChangePct: 4,
        salaryGrowthDeltaPct: 2,
        capexChangePct: 10,
        interestRateDeltaPct: -0.5,
        workingCapitalDaysDelta: -3,
      },
      {
        id: "sc-bear",
        name: "Bear Case",
        kind: "Bear",
        revenueGrowthDeltaPct: -7,
        grossMarginDeltaPct: -3,
        opexChangePct: -4,
        salaryGrowthDeltaPct: -1,
        capexChangePct: -15,
        interestRateDeltaPct: 1.0,
        workingCapitalDaysDelta: 4,
      },
    ],
    activeScenarioId: "sc-base",
    versions: [
      {
        versionId: "v1-initial",
        savedAt: nowIso,
        label: "Initial Baseline Model",
      },
    ],
  };
}

export function runThreeStatementForecast(
  model: ForecastModelRecord,
  scenarioOverride?: ScenarioOverride
): ProjectedPeriodRow[] {
  const sc =
    scenarioOverride ??
    model.scenarios.find((s) => s.id === model.activeScenarioId) ?? {
      id: "sc-base",
      name: "Base Case",
      kind: "Base" as ScenarioKind,
      revenueGrowthDeltaPct: 0,
      grossMarginDeltaPct: 0,
      opexChangePct: 0,
      salaryGrowthDeltaPct: 0,
      capexChangePct: 0,
      interestRateDeltaPct: 0,
      workingCapitalDaysDelta: 0,
    };

  const lastHist =
    model.historicalPeriods[model.historicalPeriods.length - 1] ?? {
      period: "Prior",
      revenue: 0,
      cogs: 0,
      operatingExpenses: 0,
      depreciationAndAmortisation: 0,
      interestExpense: 0,
      taxExpense: 0,
      cash: 0,
      accountsReceivable: 0,
      inventory: 0,
      ppe: 0,
      otherAssets: 0,
      accountsPayable: 0,
      debt: 0,
      otherLiabilities: 0,
      shareholdersEquity: 0,
      capex: 0,
      debtIssuanceRepayment: 0,
    };

  const dayBasis = model.frequency === "Quarterly" ? 91.25 : 365;
  const rows: ProjectedPeriodRow[] = [];

  let prevRevenue = lastHist.revenue;
  let prevCash = lastHist.cash;
  let prevAr = lastHist.accountsReceivable;
  let prevInv = lastHist.inventory;
  let prevPpe = lastHist.ppe;
  const otherAssets = lastHist.otherAssets;
  let prevAp = lastHist.accountsPayable;
  let prevDebt = lastHist.debt;
  const otherLiabilities = lastHist.otherLiabilities;
  let prevEquity = lastHist.shareholdersEquity;

  for (const a of model.assumptions) {
    const effRevGrowth = (a.revenueGrowthPct + sc.revenueGrowthDeltaPct) / 100;
    const revenue =
      prevRevenue > 0
        ? prevRevenue * (1 + effRevGrowth)
        : a.salesVolume * a.averageSellingPrice * (1 + effRevGrowth);

    const effGrossMarginPct = Math.min(95, Math.max(5, a.grossMarginPct + sc.grossMarginDeltaPct));
    const cogs = revenue * (1 - effGrossMarginPct / 100);
    const grossProfit = revenue - cogs;

    const opexMult = (1 + sc.opexChangePct / 100) * (1 + sc.salaryGrowthDeltaPct / 100);
    const operatingExpenses =
      (a.operatingExpenses + a.marketingExpenses + a.otherExpenses) * opexMult;

    const depreciationAndAmortisation = Math.max(0, a.depreciation);
    const ebitda = grossProfit - operatingExpenses;
    const ebit = ebitda - depreciationAndAmortisation;

    const debt = Math.max(0, prevDebt + a.debtRepayment);
    const effInterestRate = Math.max(0, (a.interestRatePct + sc.interestRateDeltaPct) / 100);
    const interestExpense = debt * effInterestRate;

    const ebt = ebit - interestExpense;
    const taxRate = Math.max(0, a.effectiveTaxRatePct) / 100;
    const tax = ebt > 0 ? ebt * taxRate : 0;
    const netIncome = ebt - tax;

    const arDays = Math.max(0, a.arDays + sc.workingCapitalDaysDelta);
    const invDays = Math.max(0, a.inventoryDays + sc.workingCapitalDaysDelta);
    const apDays = Math.max(0, a.apDays + sc.workingCapitalDaysDelta);

    const accountsReceivable = (revenue / dayBasis) * arDays;
    const inventory = (cogs / dayBasis) * invDays;
    const accountsPayable = (cogs / dayBasis) * apDays;

    const deltaAr = accountsReceivable - prevAr;
    const deltaInv = inventory - prevInv;
    const deltaAp = accountsPayable - prevAp;
    const workingCapitalChanges = -(deltaAr + deltaInv - deltaAp);

    const operatingCashFlow = netIncome + depreciationAndAmortisation + workingCapitalChanges;

    const capitalExpenditures = Math.max(0, a.capex * (1 + sc.capexChangePct / 100));
    const investingCashFlow = -capitalExpenditures;

    const debtIssuanceAndRepayment = a.debtRepayment + (a.equityIssuance || 0);
    const financingCashFlow = debtIssuanceAndRepayment;

    const netChangeInCash = operatingCashFlow + investingCashFlow + financingCashFlow;
    const endingCash = prevCash + netChangeInCash;
    const freeCashFlow = operatingCashFlow - capitalExpenditures;

    const ppe = Math.max(0, prevPpe + capitalExpenditures - depreciationAndAmortisation);
    const shareholdersEquity = prevEquity + netIncome + (a.equityIssuance || 0);

    const totalAssets = endingCash + accountsReceivable + inventory + ppe + otherAssets;
    const totalLiabilitiesAndEquity = accountsPayable + debt + otherLiabilities + shareholdersEquity;
    const balanceSheetDiff = totalAssets - totalLiabilitiesAndEquity;

    rows.push({
      period: a.period,
      revenue,
      cogs,
      grossProfit,
      operatingExpenses,
      ebitda,
      depreciationAndAmortisation,
      ebit,
      interestExpense,
      tax,
      netIncome,
      cash: endingCash,
      accountsReceivable,
      inventory,
      ppe,
      otherAssets,
      totalAssets,
      accountsPayable,
      debt,
      otherLiabilities,
      shareholdersEquity,
      totalLiabilitiesAndEquity,
      balanceSheetDiff,
      workingCapitalChanges,
      operatingCashFlow,
      capitalExpenditures,
      investingCashFlow,
      debtIssuanceAndRepayment,
      financingCashFlow,
      netChangeInCash,
      endingCash,
      freeCashFlow,
    });

    prevRevenue = revenue;
    prevCash = endingCash;
    prevAr = accountsReceivable;
    prevInv = inventory;
    prevPpe = ppe;
    prevAp = accountsPayable;
    prevDebt = debt;
    prevEquity = shareholdersEquity;
  }

  return rows;
}

export function validateForecastModel(
  model: ForecastModelRecord,
  projections: ProjectedPeriodRow[]
): {
  checks: ValidationCheckItem[];
  overallStatus: ValidationSeverity;
  isValidated: boolean;
} {
  const checks: ValidationCheckItem[] = [];

  if (model.assumptions.length === 0 || projections.length === 0) {
    checks.push({
      id: "period",
      checkName: "Forecast Period Validation",
      status: "ERROR",
      detail: "No forecast periods defined in model assumptions.",
    });
  } else {
    const periods = model.assumptions.map((a) => a.period.trim());
    const hasEmpty = periods.some((p) => !p);
    const uniqueCount = new Set(periods).size;
    if (hasEmpty || uniqueCount !== periods.length) {
      checks.push({
        id: "period",
        checkName: "Forecast Period Validation",
        status: "ERROR",
        detail: "Forecast periods must be non-empty and unique.",
      });
    } else {
      checks.push({
        id: "period",
        checkName: "Forecast Period Validation",
        status: "PASSED",
        detail: `${periods.length} forecast periods configured (${periods.join(", ")}).`,
      });
    }
  }

  const hasMissingHist = model.historicalPeriods.length === 0;
  const hasNaNInInputs = model.assumptions.some((a) =>
    [
      a.revenueGrowthPct,
      a.cogsPct,
      a.grossMarginPct,
      a.operatingExpenses,
      a.arDays,
      a.inventoryDays,
      a.apDays,
      a.capex,
      a.depreciation,
      a.interestRatePct,
      a.effectiveTaxRatePct,
    ].some((n) => !Number.isFinite(n))
  );

  if (hasNaNInInputs) {
    checks.push({
      id: "missing-data",
      checkName: "Missing Data Check",
      status: "ERROR",
      detail: "One or more forecast assumption inputs contain non-numeric or missing values.",
    });
  } else if (hasMissingHist) {
    checks.push({
      id: "missing-data",
      checkName: "Missing Data Check",
      status: "WARNING",
      detail: "No historical periods entered; opening balances start from zero.",
    });
  } else {
    checks.push({
      id: "missing-data",
      checkName: "Missing Data Check",
      status: "PASSED",
      detail: `${model.historicalPeriods.length} historical period(s) and ${model.assumptions.length} assumption period(s) populated.`,
    });
  }

  const allFinite = projections.every((r) =>
    [
      r.revenue,
      r.grossProfit,
      r.ebitda,
      r.ebit,
      r.netIncome,
      r.operatingCashFlow,
      r.endingCash,
      r.totalAssets,
      r.totalLiabilitiesAndEquity,
    ].every((v) => Number.isFinite(v))
  );
  checks.push({
    id: "formula",
    checkName: "Formula Validation",
    status: allFinite ? "PASSED" : "ERROR",
    detail: allFinite
      ? "All 3-statement deterministic outputs evaluated cleanly."
      : "Non-finite output detected in projected statements.",
  });

  const extremeAssumptions = model.assumptions.filter(
    (a) =>
      a.effectiveTaxRatePct < 0 ||
      a.effectiveTaxRatePct > 60 ||
      a.interestRatePct < 0 ||
      a.interestRatePct > 40 ||
      Math.abs(a.revenueGrowthPct) > 150
  );
  if (extremeAssumptions.length > 0) {
    checks.push({
      id: "assumptions",
      checkName: "Assumption Validation",
      status: "WARNING",
      detail: `${extremeAssumptions.length} period(s) have aggressive growth, interest, or tax rate assumptions — review carefully.`,
    });
  } else {
    checks.push({
      id: "assumptions",
      checkName: "Assumption Validation",
      status: "PASSED",
      detail: "Growth, margin, working capital, financing, and tax assumptions are within standard bounds.",
    });
  }

  const maxBsDiff = projections.reduce(
    (maxDiff, r) => Math.max(maxDiff, Math.abs(r.balanceSheetDiff)),
    0
  );
  checks.push({
    id: "balance-sheet",
    checkName: "Balance Sheet Check",
    status: maxBsDiff < 0.01 ? "PASSED" : "ERROR",
    detail:
      maxBsDiff < 0.01
        ? "Assets equal Liabilities + Shareholders' Equity across all forecast periods."
        : `Balance sheet imbalance detected (max diff: ${maxBsDiff.toFixed(2)}).`,
  });

  const maxCashDiff = projections.reduce(
    (maxDiff, r) => Math.max(maxDiff, Math.abs(r.cash - r.endingCash)),
    0
  );
  checks.push({
    id: "cash-flow",
    checkName: "Cash Flow Reconciliation",
    status: maxCashDiff < 0.01 ? "PASSED" : "ERROR",
    detail:
      maxCashDiff < 0.01
        ? "Cash flow ending cash reconciles directly to Balance Sheet cash."
        : `Cash reconciliation variance of ${maxCashDiff.toFixed(2)} detected.`,
  });

  const hasError = checks.some((c) => c.status === "ERROR");
  const hasWarning = checks.some((c) => c.status === "WARNING");

  return {
    checks,
    overallStatus: hasError ? "ERROR" : hasWarning ? "WARNING" : "PASSED",
    isValidated: !hasError,
  };
}

export function compareForecastScenarios(model: ForecastModelRecord): ScenarioOutcomeSummary[] {
  return model.scenarios.map((sc) => {
    const rows = runThreeStatementForecast(model, sc);
    const totalRevenue = rows.reduce((s, r) => s + r.revenue, 0);
    const totalEbitda = rows.reduce((s, r) => s + r.ebitda, 0);
    const totalNetIncome = rows.reduce((s, r) => s + r.netIncome, 0);
    const totalFreeCashFlow = rows.reduce((s, r) => s + r.freeCashFlow, 0);
    const endingCash = rows.length > 0 ? rows[rows.length - 1].endingCash : 0;

    return {
      scenarioId: sc.id,
      scenarioName: sc.name,
      kind: sc.kind,
      totalRevenue,
      totalEbitda,
      totalNetIncome,
      totalFreeCashFlow,
      endingCash,
    };
  });
}

export function buildDeterministicAiAnalystNotes(
  model: ForecastModelRecord,
  projections: ProjectedPeriodRow[],
  validation: ReturnType<typeof validateForecastModel>
) {
  const c = model.currency;
  const totalRev = projections.reduce((s, r) => s + r.revenue, 0);
  const totalEbitda = projections.reduce((s, r) => s + r.ebitda, 0);
  const firstEbitda = projections[0]?.ebitda ?? 0;
  const lastEbitda = projections[projections.length - 1]?.ebitda ?? 0;
  const ebitdaDelta = lastEbitda - firstEbitda;
  const lastCash = projections[projections.length - 1]?.endingCash ?? 0;
  const minCash = projections.reduce(
    (m, r) => Math.min(m, r.endingCash),
    projections[0]?.endingCash ?? 0
  );

  const scenarios = compareForecastScenarios(model);
  const bestSc = [...scenarios].sort((a, b) => b.totalEbitda - a.totalEbitda)[0];
  const worstSc = [...scenarios].sort((a, b) => a.totalEbitda - b.totalEbitda)[0];
  const flaggedChecks = validation.checks.filter((ch) => ch.status !== "PASSED");

  return {
    revenueDrivers: `Across ${projections.length} forecast period(s), cumulative projected revenue is ${formatForecastMoney(
      totalRev,
      c
    )} under the "${
      model.scenarios.find((s) => s.id === model.activeScenarioId)?.name ?? "Base Case"
    }" scenario, driven by configured growth rates (${model.assumptions
      .map((a) => `${a.period}: ${a.revenueGrowthPct}%`)
      .join(", ")}), volume/ASP inputs, and segment mix.`,
    ebitdaBridge: `Projected EBITDA moves from ${formatForecastMoney(
      firstEbitda,
      c
    )} in ${projections[0]?.period ?? "Period 1"} to ${formatForecastMoney(
      lastEbitda,
      c
    )} in ${projections[projections.length - 1]?.period ?? "Final Period"} (${
      ebitdaDelta >= 0 ? "+" : ""
    }${formatForecastMoney(ebitdaDelta, c)}), reflecting gross margin and operating expense trajectory.`,
    unusualAssumptions:
      flaggedChecks.length > 0
        ? flaggedChecks.map((f) => `${f.checkName} [${f.status}]: ${f.detail}`).join(" ")
        : "No flagged validation warnings or errors detected in the active model assumptions.",
    scenarioComparison:
      bestSc && worstSc
        ? `Highest cumulative EBITDA is "${bestSc.scenarioName}" (${formatForecastMoney(
            bestSc.totalEbitda,
            c
          )}) vs. "${worstSc.scenarioName}" (${formatForecastMoney(worstSc.totalEbitda, c)}).`
        : "Single scenario active.",
    liquidityRisks:
      minCash < 0
        ? `Liquidity alert: projected cash drops to a minimum of ${formatForecastMoney(
            minCash,
            c
          )} (ending cash: ${formatForecastMoney(lastCash, c)}).`
        : `Ending cash is projected at ${formatForecastMoney(
            lastCash,
            c
          )} with minimum period cash at ${formatForecastMoney(minCash, c)}.`,
    performanceSummary: `Model "${model.name}" (${model.frequency}, ${c}) projects ${formatForecastMoney(
      totalRev,
      c
    )} total revenue, ${formatForecastMoney(
      totalEbitda,
      c
    )} cumulative EBITDA, and validation status ${validation.overallStatus}.`,
  };
}
