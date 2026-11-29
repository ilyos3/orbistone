import type { DataOrigin } from "./market";

export type PeriodType = "ANNUAL" | "QUARTERLY";

export interface FinancialStatementRow {
  fiscalPeriod: string;
  periodType: PeriodType;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  ebitda: number;
  interestExpense?: number;
  netIncome: number;
  freeCashFlow?: number;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
  cashAndEquivalents: number;
  totalDebt: number;
}

export interface FinancialRatios {
  grossMarginPct?: number;
  operatingMarginPct?: number;
  netMarginPct?: number;
  roePct?: number;
  roaPct?: number;
  roicPct?: number;
  debtToEquity?: number;
  currentRatio?: number;
  peRatio?: number;
  evToEbitda?: number;
  priceToBook?: number;
  fcfYieldPct?: number;
}

export interface CompanyResearchProfile {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  exchange: string;
  currency: string;
  headquarters?: string;
  ceo?: string;
  employees?: number;
  description: string;
  thesisSummary: string;
  keyRisks: string[];
  marketCap?: number;
  enterpriseValue?: number;
  sharePrice: number;
  statements: FinancialStatementRow[];
  ratios: FinancialRatios;
  peerSymbols: string[];
  dataOrigin: DataOrigin;
  asOf?: string;
}

export interface WaccInputs {
  riskFreeRatePct: number;
  beta: number;
  equityRiskPremiumPct: number;
  sizeOrCountryRiskPremiumPct?: number;
  preTaxCostOfDebtPct: number;
  effectiveTaxRatePct: number;
  equityValue: number;
  debtValue: number;
}

export interface WaccResult {
  costOfEquityPct: number;
  afterTaxCostOfDebtPct: number;
  equityWeightPct: number;
  debtWeightPct: number;
  waccPct: number;
}

export interface DcfInputs {
  baseFreeCashFlow: number;
  projectionYears: number;
  growthRatesPct: number[];
  discountRateWaccPct: number;
  terminalMethod: "PERPETUITY" | "EXIT_MULTIPLE";
  terminalGrowthRatePct: number;
  exitEvToEbitdaMultiple: number;
  terminalEbitda?: number;
  netDebt: number;
  cashAndEquivalents: number;
  sharesOutstanding: number;
  currentSharePrice?: number;
}

export interface DcfProjectionYear {
  year: number;
  growthRatePct: number;
  projectedFcf: number;
  discountFactor: number;
  presentValueFcf: number;
}

export interface DcfResult {
  projections: DcfProjectionYear[];
  pvOfExplicitFcf: number;
  pvOfTerminalValue: number;
  enterpriseValue: number;
  equityValue: number;
  impliedSharePrice: number;
  upsideDownsidePct?: number;
}
