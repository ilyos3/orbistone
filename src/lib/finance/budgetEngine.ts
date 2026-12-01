export type CurrencyCode = "USD" | "KRW" | "EUR";

export interface VarianceResult {
  amount: number;
  pct: number;
}

export interface RevenueStreamInput {
  id: string;
  name: string;
  offeringType: "Product" | "Service" | "Subscription";
  salesVolume: number;
  unitPrice: number;
  customerGrowthPct: number;
  revenueGrowthPct: number;
}

export interface ExpenseLineInput {
  id: string;
  name: string;
  category: "Salaries" | "Marketing" | "Rent" | "Software" | "Operations" | "Administration";
  costBehavior: "Fixed" | "Variable";
  monthlyBudget: number;
  monthlyActual: number;
  annualGrowthPct: number;
}

export interface DepartmentInput {
  id: string;
  name: string;
  owner: string;
  budget: number;
  spendingLimit: number;
  actualSpend: number;
  approvalStatus: "Approved" | "Pending Review" | "Draft";
}

export interface ScenarioInput {
  id: string;
  name: string;
  kind: "Base" | "Bull" | "Bear" | "Custom";
  revenueChangePct: number;
  expenseChangePct: number;
  additionalHires: number;
  costPerHireMonthly: number;
}

export function formatMoney(amount: number, currency: CurrencyCode = "USD"): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const localeByCurrency: Record<CurrencyCode, string> = {
    USD: "en-US",
    KRW: "ko-KR",
    EUR: "de-DE",
  };
  return new Intl.NumberFormat(localeByCurrency[currency], {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KRW" ? 0 : 2,
    minimumFractionDigits: currency === "KRW" ? 0 : 2,
  }).format(safe);
}

export function computeVariance(plannedOrBudget: number, actual: number): VarianceResult {
  const base = Number.isFinite(plannedOrBudget) ? plannedOrBudget : 0;
  const act = Number.isFinite(actual) ? actual : 0;
  const amount = base - act;
  const pct = base !== 0 ? (amount / Math.abs(base)) * 100 : 0;
  return { amount, pct };
}

export function computePersonalPeriodTotals(params: {
  monthlyIncome: number;
  plannedMonthly: number;
  spentMonthly: number;
  viewMode: "monthly" | "annual";
}) {
  const multiplier = params.viewMode === "annual" ? 12 : 1;
  const income = Math.max(0, params.monthlyIncome || 0) * multiplier;
  const planned = Math.max(0, params.plannedMonthly || 0) * multiplier;
  const spent = Math.max(0, params.spentMonthly || 0) * multiplier;
  const savings = income - spent;
  const savingsRatePct = income > 0 ? (savings / income) * 100 : 0;
  const utilizationPct = planned > 0 ? (spent / planned) * 100 : 0;
  const variance = computeVariance(planned, spent);

  return {
    income,
    planned,
    spent,
    savings,
    savingsRatePct,
    utilizationPct,
    varianceAmount: variance.amount,
    variancePct: variance.pct,
  };
}

export function projectStreamMonthly(stream: RevenueStreamInput, monthIndex0: number): number {
  const volume = Math.max(0, stream.salesVolume || 0);
  const price = Math.max(0, stream.unitPrice || 0);
  const combinedMonthlyGrowth =
    ((stream.customerGrowthPct || 0) + (stream.revenueGrowthPct || 0)) / 100 / 12;
  const factor = Math.pow(1 + combinedMonthlyGrowth, Math.max(0, monthIndex0));
  return volume * price * factor;
}

export function projectExpenseMonthly(
  expense: ExpenseLineInput,
  monthIndex0: number,
  variableActivityFactor = 1
): { budget: number; actual: number } {
  const annualFactor = Math.pow(1 + (expense.annualGrowthPct || 0) / 100 / 12, Math.max(0, monthIndex0));
  const behaviorFactor = expense.costBehavior === "Variable" ? Math.max(0, variableActivityFactor) : 1;
  return {
    budget: Math.max(0, expense.monthlyBudget || 0) * annualFactor * behaviorFactor,
    actual: Math.max(0, expense.monthlyActual || 0) * annualFactor * behaviorFactor,
  };
}

export function computeCorporateScenario(params: {
  baseBudgetedRevenue: number;
  baseActualRevenue: number;
  baseBudgetedExpenses: number;
  baseActualExpenses: number;
  startingCash: number;
  monthsInPeriod: number;
  scenario: ScenarioInput;
}) {
  const revFactor = 1 + (params.scenario.revenueChangePct || 0) / 100;
  const expFactor = 1 + (params.scenario.expenseChangePct || 0) / 100;
  const hiringPeriodCost =
    Math.max(0, params.scenario.additionalHires || 0) *
    Math.max(0, params.scenario.costPerHireMonthly || 0) *
    Math.max(1, params.monthsInPeriod);

  const budgetedRevenue = params.baseBudgetedRevenue * revFactor;
  const actualRevenue = params.baseActualRevenue * revFactor;
  const budgetedExpenses = params.baseBudgetedExpenses * expFactor + hiringPeriodCost;
  const actualExpenses = params.baseActualExpenses * expFactor + hiringPeriodCost;

  const ebitda = budgetedRevenue - budgetedExpenses;
  const actualEbitda = actualRevenue - actualExpenses;
  const operatingMarginPct = budgetedRevenue > 0 ? (ebitda / budgetedRevenue) * 100 : 0;

  const baseEbitda = params.baseBudgetedRevenue - params.baseBudgetedExpenses;
  const ebitdaImpact = ebitda - baseEbitda;
  const cashFlowImpact = ebitdaImpact * 0.85;
  const projectedCashBalance = params.startingCash + actualEbitda * 0.85;

  return {
    budgetedRevenue,
    actualRevenue,
    budgetedExpenses,
    actualExpenses,
    ebitda,
    operatingMarginPct,
    ebitdaImpact,
    cashFlowImpact,
    projectedCashBalance,
  };
}
