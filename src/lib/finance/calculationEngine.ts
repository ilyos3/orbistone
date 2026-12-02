// Centralized ORBISTONE Financial Calculation Engine
// Pure, deterministic functions with explicit handling for missing values, zero denominators, and negative numbers.

export interface PriceChangeResult {
  change: number;
  changePct: number;
}

export interface BollingerBandPoint {
  upper: number | null;
  middle: number | null;
  lower: number | null;
}

export interface MacdPoint {
  macd: number | null;
  signal: number | null;
  histogram: number | null;
}

export interface CashFlowEvent {
  date: string; // ISO date string
  amount: number; // negative for outflow/investment, positive for inflow/distribution
}

export interface TwrSubPeriod {
  startValue: number;
  endValue: number;
  netCashFlow: number; // external cash flow occurring at end of sub-period
}

export interface PortfolioAnalyticsInput {
  positions: {
    symbol: string;
    quantity: number;
    avgCost: number;
    currentPrice: number;
    realizedPnl?: number;
    sector?: string;
    currency?: string;
  }[];
  cashBalance: number;
  periodReturns?: number[]; // decimal returns e.g. 0.01 for +1%
  benchmarkReturns?: number[];
  equityCurve?: number[];
  subPeriods?: TwrSubPeriod[];
  cashFlows?: CashFlowEvent[];
  finalValue?: number;
}

export interface ThreeStatementPeriodInput {
  period: string;
  revenue: number;
  cogs: number;
  opex: number;
  depreciation: number;
  interestExpense: number;
  taxRatePct: number;
  capex: number;
  changeInWorkingCapital: number;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  ppe: number;
  otherAssets: number;
  accountsPayable: number;
  debt: number;
  otherLiabilities: number;
  shareholdersEquity: number;
}

export function isFiniteNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function safeDivide(numerator: number, denominator: number): number | undefined {
  if (!isFiniteNum(numerator) || !isFiniteNum(denominator) || denominator === 0) {
    return undefined;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : undefined;
}

// --- 1. MARKET ANALYTICS ---

export function calculatePriceChange(currentPrice: number, previousClose: number): PriceChangeResult | undefined {
  if (!isFiniteNum(currentPrice) || !isFiniteNum(previousClose) || previousClose === 0) {
    return undefined;
  }
  const change = currentPrice - previousClose;
  const changePct = (change / Math.abs(previousClose)) * 100;
  return { change, changePct };
}

export function calculateSimpleReturns(prices: number[]): number[] {
  if (!Array.isArray(prices) || prices.length < 2) return [];
  const returns: number[] = [];
  for (let i = 1; i < prices.length; i += 1) {
    const prev = prices[i - 1];
    const curr = prices[i];
    if (!isFiniteNum(prev) || !isFiniteNum(curr) || prev === 0) {
      returns.push(0);
    } else {
      returns.push((curr - prev) / Math.abs(prev));
    }
  }
  return returns;
}

export function calculateSma(values: number[], period: number): (number | null)[] {
  const n = Math.max(1, Math.floor(period));
  if (!Array.isArray(values) || values.length === 0) return [];
  return values.map((_, idx) => {
    if (idx + 1 < n) return null;
    const window = values.slice(idx + 1 - n, idx + 1);
    if (window.some((v) => !isFiniteNum(v))) return null;
    const sum = window.reduce((a, b) => a + b, 0);
    return sum / n;
  });
}

export function calculateEma(values: number[], period: number): (number | null)[] {
  const n = Math.max(1, Math.floor(period));
  if (!Array.isArray(values) || values.length === 0) return [];
  const k = 2 / (n + 1);
  const out: (number | null)[] = new Array(values.length).fill(null);

  // Seed with first SMA of length n
  if (values.length < n) return out;
  const firstSlice = values.slice(0, n);
  if (firstSlice.some((v) => !isFiniteNum(v))) return out;
  let ema = firstSlice.reduce((a, b) => a + b, 0) / n;
  out[n - 1] = ema;

  for (let i = n; i < values.length; i += 1) {
    if (!isFiniteNum(values[i])) {
      out[i] = null;
      continue;
    }
    ema = values[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

export function calculateRsi(prices: number[], period = 14): (number | null)[] {
  const n = Math.max(1, Math.floor(period));
  if (!Array.isArray(prices) || prices.length <= n) return prices.map(() => null);

  const out: (number | null)[] = new Array(prices.length).fill(null);
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 1; i <= n; i += 1) {
    const diff = prices[i] - prices[i - 1];
    if (diff > 0) avgGain += diff;
    else avgLoss += Math.abs(diff);
  }
  avgGain /= n;
  avgLoss /= n;

  out[n] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = n + 1; i < prices.length; i += 1) {
    const diff = prices[i] - prices[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (n - 1) + gain) / n;
    avgLoss = (avgLoss * (n - 1) + loss) / n;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export function calculateMacd(
  prices: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MacdPoint[] {
  const fastEma = calculateEma(prices, fastPeriod);
  const slowEma = calculateEma(prices, slowPeriod);

  const macdSeries: (number | null)[] = prices.map((_, i) => {
    const f = fastEma[i];
    const s = slowEma[i];
    if (f === null || s === null) return null;
    return f - s;
  });

  const validMacd = macdSeries.filter((v): v is number => v !== null);
  const signalCompact = calculateEma(validMacd, signalPeriod);

  const signalSeries: (number | null)[] = new Array(prices.length).fill(null);
  let compactIdx = 0;
  for (let i = 0; i < prices.length; i += 1) {
    if (macdSeries[i] !== null) {
      signalSeries[i] = signalCompact[compactIdx] ?? null;
      compactIdx += 1;
    }
  }

  return prices.map((_, i) => {
    const m = macdSeries[i];
    const sig = signalSeries[i];
    return {
      macd: m,
      signal: sig,
      histogram: m !== null && sig !== null ? m - sig : null,
    };
  });
}

export function calculateBollingerBands(
  prices: number[],
  period = 20,
  stdDevMultiplier = 2
): BollingerBandPoint[] {
  const n = Math.max(1, Math.floor(period));
  const middle = calculateSma(prices, n);

  return prices.map((_, i) => {
    const mid = middle[i];
    if (mid === null || i + 1 < n) {
      return { upper: null, middle: mid, lower: null };
    }
    const slice = prices.slice(i + 1 - n, i + 1);
    const variance = slice.reduce((acc, v) => acc + Math.pow(v - mid, 2), 0) / n;
    const sd = Math.sqrt(variance);
    return {
      upper: mid + stdDevMultiplier * sd,
      middle: mid,
      lower: mid - stdDevMultiplier * sd,
    };
  });
}

// --- 2. FUNDAMENTAL & RATIO ANALYSIS ---

export interface FundamentalMetricsInput {
  revenue?: number;
  priorRevenue?: number;
  grossProfit?: number;
  operatingIncome?: number;
  netIncome?: number;
  priorNetIncome?: number;
  totalAssets?: number;
  totalEquity?: number;
  totalDebt?: number;
  cashAndEquivalents?: number;
  currentAssets?: number;
  inventory?: number;
  currentLiabilities?: number;
  interestExpense?: number;
  operatingCashFlow?: number;
  capex?: number;
  effectiveTaxRateDecimal?: number; // e.g. 0.21 for 21%
}

export function calculateFundamentalMetrics(input: FundamentalMetricsInput) {
  const grossMarginPct =
    isFiniteNum(input.grossProfit) && isFiniteNum(input.revenue) && input.revenue !== 0
      ? (input.grossProfit / input.revenue) * 100
      : undefined;

  const operatingMarginPct =
    isFiniteNum(input.operatingIncome) && isFiniteNum(input.revenue) && input.revenue !== 0
      ? (input.operatingIncome / input.revenue) * 100
      : undefined;

  const netMarginPct =
    isFiniteNum(input.netIncome) && isFiniteNum(input.revenue) && input.revenue !== 0
      ? (input.netIncome / input.revenue) * 100
      : undefined;

  const revenueGrowthPct =
    isFiniteNum(input.revenue) && isFiniteNum(input.priorRevenue) && input.priorRevenue !== 0
      ? ((input.revenue - input.priorRevenue) / Math.abs(input.priorRevenue)) * 100
      : undefined;

  const earningsGrowthPct =
    isFiniteNum(input.netIncome) && isFiniteNum(input.priorNetIncome) && input.priorNetIncome !== 0
      ? ((input.netIncome - input.priorNetIncome) / Math.abs(input.priorNetIncome)) * 100
      : undefined;

  const roePct =
    isFiniteNum(input.netIncome) && isFiniteNum(input.totalEquity) && input.totalEquity !== 0
      ? (input.netIncome / input.totalEquity) * 100
      : undefined;

  const roaPct =
    isFiniteNum(input.netIncome) && isFiniteNum(input.totalAssets) && input.totalAssets !== 0
      ? (input.netIncome / input.totalAssets) * 100
      : undefined;

  const investedCapital =
    isFiniteNum(input.totalEquity) && isFiniteNum(input.totalDebt)
      ? input.totalEquity + input.totalDebt - (isFiniteNum(input.cashAndEquivalents) ? input.cashAndEquivalents : 0)
      : undefined;

  const taxRate = isFiniteNum(input.effectiveTaxRateDecimal)
    ? Math.min(Math.max(input.effectiveTaxRateDecimal, 0), 0.99)
    : 0.21;

  const roicPct =
    isFiniteNum(input.operatingIncome) && isFiniteNum(investedCapital) && investedCapital !== 0
      ? ((input.operatingIncome * (1 - taxRate)) / investedCapital) * 100
      : undefined;

  const currentRatio =
    isFiniteNum(input.currentAssets) && isFiniteNum(input.currentLiabilities) && input.currentLiabilities !== 0
      ? input.currentAssets / input.currentLiabilities
      : undefined;

  const quickRatio =
    isFiniteNum(input.currentAssets) && isFiniteNum(input.currentLiabilities) && input.currentLiabilities !== 0
      ? (input.currentAssets - (isFiniteNum(input.inventory) ? input.inventory : 0)) / input.currentLiabilities
      : undefined;

  const debtToEquity =
    isFiniteNum(input.totalDebt) && isFiniteNum(input.totalEquity) && input.totalEquity !== 0
      ? input.totalDebt / input.totalEquity
      : undefined;

  const interestCoverage =
    isFiniteNum(input.operatingIncome) && isFiniteNum(input.interestExpense) && input.interestExpense !== 0
      ? input.operatingIncome / Math.abs(input.interestExpense)
      : undefined;

  const freeCashFlow =
    isFiniteNum(input.operatingCashFlow) && isFiniteNum(input.capex)
      ? input.operatingCashFlow - Math.abs(input.capex)
      : undefined;

  return {
    grossMarginPct,
    operatingMarginPct,
    netMarginPct,
    revenueGrowthPct,
    earningsGrowthPct,
    roePct,
    roaPct,
    roicPct,
    currentRatio,
    quickRatio,
    debtToEquity,
    interestCoverage,
    freeCashFlow,
  };
}

// --- 3. PORTFOLIO ANALYTICS ---

export function calculateMaxDrawdownPct(equityCurve: number[]): number | undefined {
  if (!Array.isArray(equityCurve) || equityCurve.length === 0) return undefined;
  let peak = equityCurve[0];
  let maxDd = 0;

  for (const val of equityCurve) {
    if (!isFiniteNum(val)) continue;
    if (val > peak) peak = val;
    if (peak > 0) {
      const dd = ((peak - val) / peak) * 100;
      if (dd > maxDd) maxDd = dd;
    }
  }
  return maxDd;
}

export function calculateTwrDecimal(subPeriods: TwrSubPeriod[]): number | undefined {
  if (!Array.isArray(subPeriods) || subPeriods.length === 0) return undefined;
  let cumulativeFactor = 1;
  for (const sp of subPeriods) {
    const denom = sp.startValue;
    if (!isFiniteNum(denom) || denom <= 0 || !isFiniteNum(sp.endValue) || !isFiniteNum(sp.netCashFlow)) {
      return undefined;
    }
    const subReturn = (sp.endValue - sp.netCashFlow - denom) / denom;
    cumulativeFactor *= 1 + subReturn;
  }
  return cumulativeFactor - 1;
}

export function calculateMwrApproxPct(
  initialValue: number,
  finalValue: number,
  netExternalCashFlows: number,
  years: number
): number | undefined {
  if (!isFiniteNum(initialValue) || !isFiniteNum(finalValue) || !isFiniteNum(years) || years <= 0) {
    return undefined;
  }
  const adjustedStart = initialValue + (isFiniteNum(netExternalCashFlows) ? netExternalCashFlows : 0);
  if (adjustedStart <= 0 || finalValue < 0) return undefined;
  return (Math.pow(finalValue / adjustedStart, 1 / years) - 1) * 100;
}

export function calculatePortfolioAnalytics(input: PortfolioAnalyticsInput) {
  const safeCash = isFiniteNum(input.cashBalance) ? input.cashBalance : 0;

  const enriched = input.positions.map((p) => {
    const qty = isFiniteNum(p.quantity) ? p.quantity : 0;
    const costBasis = isFiniteNum(p.avgCost) ? p.avgCost : 0;
    const price = isFiniteNum(p.currentPrice) ? p.currentPrice : 0;
    const marketValue = qty * price;
    const costTotal = qty * costBasis;
    const unrealizedPnl = marketValue - costTotal;
    const unrealizedPnlPct = costTotal > 0 ? (unrealizedPnl / costTotal) * 100 : undefined;
    const realizedPnl = isFiniteNum(p.realizedPnl) ? p.realizedPnl : 0;
    return {
      ...p,
      marketValue,
      costTotal,
      unrealizedPnl,
      unrealizedPnlPct,
      realizedPnl,
    };
  });

  const positionsMarketValue = enriched.reduce((sum, item) => sum + item.marketValue, 0);
  const totalPortfolioValue = positionsMarketValue + safeCash;
  const totalCostBasis = enriched.reduce((sum, item) => sum + item.costTotal, 0);
  const totalUnrealizedPnl = enriched.reduce((sum, item) => sum + item.unrealizedPnl, 0);
  const totalRealizedPnl = enriched.reduce((sum, item) => sum + item.realizedPnl, 0);

  const weights = enriched.map((item) => ({
    symbol: item.symbol,
    weightPct: totalPortfolioValue > 0 ? (item.marketValue / totalPortfolioValue) * 100 : 0,
  }));

  // Herfindahl-Hirschman Index (0 to 10,000 scale) for concentration
  const hhiConcentration = weights.reduce((acc, w) => acc + Math.pow(w.weightPct, 2), 0);

  // Annualized volatility from periodic returns (assumes daily if 252 trading days)
  let annualizedVolatilityPct: number | undefined;
  if (Array.isArray(input.periodReturns) && input.periodReturns.length >= 2) {
    const mean = input.periodReturns.reduce((a, b) => a + b, 0) / input.periodReturns.length;
    const variance =
      input.periodReturns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) /
      (input.periodReturns.length - 1);
    annualizedVolatilityPct = Math.sqrt(variance) * Math.sqrt(252) * 100;
  }

  // Beta vs benchmark returns
  let beta: number | undefined;
  if (
    Array.isArray(input.periodReturns) &&
    Array.isArray(input.benchmarkReturns) &&
    input.periodReturns.length === input.benchmarkReturns.length &&
    input.periodReturns.length >= 2
  ) {
    const n = input.periodReturns.length;
    const meanP = input.periodReturns.reduce((a, b) => a + b, 0) / n;
    const meanB = input.benchmarkReturns.reduce((a, b) => a + b, 0) / n;
    let cov = 0;
    let varB = 0;
    for (let i = 0; i < n; i += 1) {
      cov += (input.periodReturns[i] - meanP) * (input.benchmarkReturns[i] - meanB);
      varB += Math.pow(input.benchmarkReturns[i] - meanB, 2);
    }
    if (varB > 0) beta = cov / varB;
  }

  const maxDrawdownPct = input.equityCurve ? calculateMaxDrawdownPct(input.equityCurve) : undefined;
  const twrPct = input.subPeriods ? (() => {
    const t = calculateTwrDecimal(input.subPeriods);
    return typeof t === "number" ? t * 100 : undefined;
  })() : undefined;

  return {
    positionsMarketValue,
    cashBalance: safeCash,
    totalPortfolioValue,
    totalCostBasis,
    totalUnrealizedPnl,
    totalRealizedPnl,
    weights,
    hhiConcentration,
    annualizedVolatilityPct,
    beta,
    maxDrawdownPct,
    twrPct,
  };
}

// --- 4. CORPORATE FINANCE & THREE-STATEMENT BALANCE CHECK ---

export function verifyBalanceSheetEquation(period: ThreeStatementPeriodInput, tolerance = 0.01) {
  const totalAssets =
    period.cash + period.accountsReceivable + period.inventory + period.ppe + period.otherAssets;
  const totalLiabilitiesAndEquity =
    period.accountsPayable + period.debt + period.otherLiabilities + period.shareholdersEquity;
  const difference = totalAssets - totalLiabilitiesAndEquity;
  const isBalanced = Math.abs(difference) <= tolerance;

  return {
    period: period.period,
    totalAssets,
    totalLiabilitiesAndEquity,
    difference,
    isBalanced,
  };
}
