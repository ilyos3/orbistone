export type StatementType = "IS" | "BS" | "CF";
export type CurrencyCode = "USD" | "KRW" | "EUR" | "GBP";
export type UnitScale = "units" | "thousands" | "millions";

export type StandardAccountCategory =
  | "Revenue"
  | "Cost of Goods Sold"
  | "Gross Profit"
  | "Operating Expenses"
  | "Payroll"
  | "Rent"
  | "Marketing"
  | "Depreciation and Amortization"
  | "EBITDA"
  | "EBIT"
  | "Interest Expense"
  | "Taxes"
  | "Net Income"
  | "Cash"
  | "Accounts Receivable"
  | "Inventory"
  | "Current Assets"
  | "Non-current Assets"
  | "Total Assets"
  | "Accounts Payable"
  | "Short-term Debt"
  | "Long-term Debt"
  | "Total Liabilities"
  | "Equity"
  | "Operating Cash Flow"
  | "Investing Cash Flow"
  | "Financing Cash Flow"
  | "Capital Expenditure"
  | "Net Change in Cash"
  | "Beginning Cash"
  | "Ending Cash"
  | "Custom";

export interface SourceLineage {
  sourceFile: string;
  sourceSheet?: string;
  sourceRow?: number;
  sourceColumn?: string;
  importBatchId?: string;
  fileId?: string;
  companyId?: string | null;
}

export interface CanonicalActualRecord {
  id?: string;
  companyId?: string | null;
  companyName?: string;
  importBatchId?: string | null;
  fileId?: string | null;
  statementType: StatementType;
  periodLabel: string;
  periodSortKey: number;
  accountName: string;
  accountCategory: StandardAccountCategory;
  amount: number;
  sourceAmount: number;
  scaleMultiplier: number;
  currency: CurrencyCode;
  unitScale: UnitScale;
  lineage: SourceLineage;
  needsReview?: boolean;
}

export interface NormalizedPeriodStatement {
  period: string;
  sortKey: number;
  currency: CurrencyCode;
  revenue: number;
  cogs: number;
  grossProfit: number;
  grossMarginPct: number | null;
  payroll: number;
  rent: number;
  marketing: number;
  otherOpex: number;
  operatingExpenses: number;
  depreciationAndAmortization: number;
  ebitda: number;
  operatingProfit: number;
  operatingMarginPct: number | null;
  interestExpense: number;
  taxes: number;
  netIncome: number;
  netMarginPct: number | null;
  cash: number;
  accountsReceivable: number;
  inventory: number;
  currentAssets: number;
  nonCurrentAssets: number;
  totalAssets: number;
  accountsPayable: number;
  shortTermDebt: number;
  longTermDebt: number;
  totalDebt: number;
  totalLiabilities: number;
  equity: number;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  capex: number;
  netChangeInCash: number;
  beginningCash: number;
  endingCash: number;
  records: CanonicalActualRecord[];
  warnings: string[];
}

export interface ReconciliationCheck {
  code: string;
  label: string;
  passed: boolean;
  severity: "info" | "warning" | "error";
  message: string;
  expected?: number;
  actual?: number;
  delta?: number;
}
