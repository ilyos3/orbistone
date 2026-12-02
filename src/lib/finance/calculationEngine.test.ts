import assert from "node:assert/strict";
import {
  calculateBollingerBands,
  calculateEma,
  calculateFundamentalMetrics,
  calculateMacd,
  calculatePortfolioAnalytics,
  calculatePriceChange,
  calculateRsi,
  calculateSma,
  calculateTwrDecimal,
  verifyBalanceSheetEquation,
} from "./calculationEngine";
import { runDcfValuation } from "./dcf";
import { calculateWacc } from "./wacc";

// 1. Price change & zero previous close guard
const pc = calculatePriceChange(110, 100);
assert.ok(pc && Math.abs(pc.change - 10) < 1e-9 && Math.abs(pc.changePct - 10) < 1e-9);
assert.equal(calculatePriceChange(110, 0), undefined);

// 2. SMA, EMA, RSI, MACD, Bollinger
const series = [10, 11, 12, 13, 14, 15, 14, 16, 17, 18];
const sma3 = calculateSma(series, 3);
assert.equal(sma3[0], null);
assert.equal(sma3[2], 11);

const ema3 = calculateEma(series, 3);
assert.ok(typeof ema3[9] === "number" && Number.isFinite(ema3[9]));

const rsi2 = calculateRsi([100, 102, 101, 104], 2);
assert.ok(typeof rsi2[3] === "number" && rsi2[3] >= 0 && rsi2[3] <= 100);

const macd = calculateMacd([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 2, 4, 2);
assert.equal(macd.length, 10);

const bb = calculateBollingerBands([10, 10, 10, 10], 2, 2);
assert.equal(bb[1].upper, 10);
assert.equal(bb[1].lower, 10);

// 3. Fundamental ratios & zero equity guard
const ratios = calculateFundamentalMetrics({
  revenue: 1000,
  priorRevenue: 800,
  grossProfit: 450,
  operatingIncome: 200,
  netIncome: 150,
  priorNetIncome: 120,
  totalAssets: 2000,
  totalEquity: 0,
  totalDebt: 500,
  cashAndEquivalents: 100,
  currentAssets: 600,
  inventory: 100,
  currentLiabilities: 300,
  interestExpense: 25,
  operatingCashFlow: 220,
  capex: 70,
});
assert.equal(ratios.grossMarginPct, 45);
assert.equal(ratios.roePct, undefined); // zero equity guarded
assert.equal(ratios.quickRatio, 500 / 300);
assert.equal(ratios.freeCashFlow, 150);

// 4. Portfolio analytics & TWR
const twr = calculateTwrDecimal([
  { startValue: 100, endValue: 110, netCashFlow: 0 },
  { startValue: 110, endValue: 121, netCashFlow: 0 },
]);
assert.ok(typeof twr === "number" && Math.abs(twr - 0.21) < 1e-9);

const pa = calculatePortfolioAnalytics({
  positions: [
    { symbol: "AAPL", quantity: 10, avgCost: 100, currentPrice: 120, realizedPnl: 50 },
    { symbol: "MSFT", quantity: 10, avgCost: 200, currentPrice: 200, realizedPnl: 0 },
  ],
  cashBalance: 1000,
});
assert.equal(pa.totalPortfolioValue, 4200);
assert.equal(pa.totalUnrealizedPnl, 200);
assert.equal(pa.totalRealizedPnl, 50);

// 5. Three-statement balance check
const bal = verifyBalanceSheetEquation({
  period: "FY2025",
  revenue: 1000,
  cogs: 500,
  opex: 200,
  depreciation: 50,
  interestExpense: 10,
  taxRatePct: 20,
  capex: 60,
  changeInWorkingCapital: 20,
  cash: 300,
  accountsReceivable: 150,
  inventory: 50,
  ppe: 500,
  otherAssets: 0,
  accountsPayable: 100,
  debt: 200,
  otherLiabilities: 100,
  shareholdersEquity: 600,
});
assert.equal(bal.isBalanced, true);

// 6. WACC & DCF
const wacc = calculateWacc({
  equityValue: 800,
  debtValue: 200,
  riskFreeRatePct: 4,
  beta: 1.1,
  equityRiskPremiumPct: 5,
  preTaxCostOfDebtPct: 5,
  effectiveTaxRatePct: 20,
});
assert.ok(wacc.waccPct > 0);

const dcf = runDcfValuation({
  baseFreeCashFlow: 100,
  growthRatesPct: [10, 10, 10],
  projectionYears: 3,
  discountRateWaccPct: wacc.waccPct,
  terminalMethod: "PERPETUITY",
  terminalGrowthRatePct: 2.5,
  exitEvToEbitdaMultiple: 12,
  netDebt: 100,
  cashAndEquivalents: 50,
  sharesOutstanding: 100,
  currentSharePrice: 15,
});
assert.ok(dcf.impliedSharePrice > 0);

console.log("All Stage 3 financial calculation engine tests passed.");
