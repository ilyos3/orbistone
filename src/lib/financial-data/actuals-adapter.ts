import { classifyAccountName } from "./account-mapping";
import { parsePeriodToken } from "./period-normalization";
import type {
  CanonicalActualRecord,
  CurrencyCode,
  NormalizedPeriodStatement,
  ReconciliationCheck,
  StandardAccountCategory,
  StatementType,
  UnitScale,
} from "./types";

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export interface DbCorporateActualRow {
  id?: string;
  company_id?: string | null;
  import_batch_id?: string | null;
  file_id?: string | null;
  statement_type: string;
  period_label: string;
  line_item: string;
  account_category?: string | null;
  source_amount: number | string;
  scale_multiplier: number | string;
  amount: number | string;
  currency: string;
  unit_scale?: string | null;
  source_row_number?: number | null;
  source_sheet?: string | null;
  source_column?: string | null;
}

function mapDbStatementType(raw: string): StatementType {
  if (raw === "corporate_balance_sheet" || raw === "BS") return "BS";
  if (raw === "corporate_cash_flow" || raw === "CF") return "CF";
  return "IS";
}

function normalizeCurrency(raw: string): CurrencyCode {
  const up = String(raw || "USD").trim().toUpperCase();
  if (up === "KRW" || up === "EUR" || up === "GBP") return up;
  return "USD";
}

function normalizeUnitScale(raw?: string | null, multiplier = 1): UnitScale {
  if (raw === "thousands" || multiplier === 1000) return "thousands";
  if (raw === "millions" || multiplier === 1000000) return "millions";
  return "units";
}

export function adaptDbActualsToCanonical(rows: DbCorporateActualRow[]): CanonicalActualRecord[] {
  return rows.map((row) => {
    const parsedPeriod = parsePeriodToken(row.period_label);
    const classification = classifyAccountName(row.line_item);
    const multiplier = Number(row.scale_multiplier) || 1;
    const category = (row.account_category as StandardAccountCategory) || classification.category;
    const stmtType: StatementType =
      row.account_category
        ? mapDbStatementType(row.statement_type)
        : classification.confidence !== "low"
        ? classification.statementType
        : mapDbStatementType(row.statement_type);

    return {
      id: row.id,
      companyId: row.company_id ?? null,
      importBatchId: row.import_batch_id ?? null,
      fileId: row.file_id ?? null,
      statementType: stmtType,
      periodLabel: parsedPeriod.label,
      periodSortKey: parsedPeriod.sortKey,
      accountName: row.line_item,
      accountCategory: category,
      amount: Number(row.amount) || 0,
      sourceAmount: Number(row.source_amount) || 0,
      scaleMultiplier: multiplier,
      currency: normalizeCurrency(row.currency),
      unitScale: normalizeUnitScale(row.unit_scale, multiplier),
      lineage: {
        sourceFile: row.file_id ?? "uploaded_file",
        sourceSheet: row.source_sheet ?? undefined,
        sourceRow: row.source_row_number ?? undefined,
        sourceColumn: row.source_column ?? row.period_label,
        importBatchId: row.import_batch_id ?? undefined,
        fileId: row.file_id ?? undefined,
        companyId: row.company_id ?? null,
      },
      needsReview: classification.confidence === "low" && !row.account_category,
    };
  });
}

export function buildNormalizedPeriodStatements(
  records: CanonicalActualRecord[],
  fallbackCurrency: CurrencyCode = "USD"
): NormalizedPeriodStatement[] {
  const byPeriod = new Map<string, CanonicalActualRecord[]>();

  for (const rec of records) {
    const key = rec.periodLabel || "UNSPECIFIED";
    const list = byPeriod.get(key) ?? [];
    list.push(rec);
    byPeriod.set(key, list);
  }

  const statements: NormalizedPeriodStatement[] = [];

  for (const [period, periodRecords] of byPeriod.entries()) {
    const warnings: string[] = [];
    const currency = periodRecords[0]?.currency ?? fallbackCurrency;
    const sortKey = periodRecords[0]?.periodSortKey ?? 50000000;

    let explicitRevenue: number | null = null;
    let explicitCogs: number | null = null;
    let explicitGrossProfit: number | null = null;
    let payroll = 0;
    let rent = 0;
    let marketing = 0;
    let explicitOpex: number | null = null;
    let da = 0;
    let explicitEbitda: number | null = null;
    let explicitEbit: number | null = null;
    let interestExpense = 0;
    let taxes = 0;
    let explicitNetIncome: number | null = null;

    let cash = 0;
    let accountsReceivable = 0;
    let inventory = 0;
    let explicitCurrentAssets: number | null = null;
    let explicitNonCurrentAssets: number | null = null;
    let explicitTotalAssets: number | null = null;
    let accountsPayable = 0;
    let shortTermDebt = 0;
    let longTermDebt = 0;
    let explicitTotalLiabilities: number | null = null;
    let equity = 0;

    let operatingCashFlow = 0;
    let investingCashFlow = 0;
    let financingCashFlow = 0;
    let capex = 0;
    let explicitNetChangeCash: number | null = null;
    let beginningCash: number | null = null;
    let endingCash: number | null = null;

    for (const r of periodRecords) {
      const amt = Number.isFinite(r.amount) ? r.amount : 0;
      switch (r.accountCategory) {
        case "Revenue":
          explicitRevenue = (explicitRevenue ?? 0) + amt;
          break;
        case "Cost of Goods Sold":
          explicitCogs = (explicitCogs ?? 0) + Math.abs(amt);
          break;
        case "Gross Profit":
          explicitGrossProfit = amt;
          break;
        case "Payroll":
          payroll += Math.abs(amt);
          break;
        case "Rent":
          rent += Math.abs(amt);
          break;
        case "Marketing":
          marketing += Math.abs(amt);
          break;
        case "Operating Expenses":
          explicitOpex = (explicitOpex ?? 0) + Math.abs(amt);
          break;
        case "Depreciation and Amortization":
          da += Math.abs(amt);
          break;
        case "EBITDA":
          explicitEbitda = amt;
          break;
        case "EBIT":
          explicitEbit = amt;
          break;
        case "Interest Expense":
          interestExpense += Math.abs(amt);
          break;
        case "Taxes":
          taxes += Math.abs(amt);
          break;
        case "Net Income":
          explicitNetIncome = amt;
          break;
        case "Cash":
          cash += amt;
          break;
        case "Accounts Receivable":
          accountsReceivable += amt;
          break;
        case "Inventory":
          inventory += amt;
          break;
        case "Current Assets":
          explicitCurrentAssets = amt;
          break;
        case "Non-current Assets":
          explicitNonCurrentAssets = amt;
          break;
        case "Total Assets":
          explicitTotalAssets = amt;
          break;
        case "Accounts Payable":
          accountsPayable += amt;
          break;
        case "Short-term Debt":
          shortTermDebt += amt;
          break;
        case "Long-term Debt":
          longTermDebt += amt;
          break;
        case "Total Liabilities":
          explicitTotalLiabilities = amt;
          break;
        case "Equity":
          equity += amt;
          break;
        case "Operating Cash Flow":
          operatingCashFlow += amt;
          break;
        case "Investing Cash Flow":
          investingCashFlow += amt;
          break;
        case "Financing Cash Flow":
          financingCashFlow += amt;
          break;
        case "Capital Expenditure":
          capex += Math.abs(amt);
          break;
        case "Net Change in Cash":
          explicitNetChangeCash = amt;
          break;
        case "Beginning Cash":
          beginningCash = amt;
          break;
        case "Ending Cash":
          endingCash = amt;
          break;
        default:
          if (r.needsReview) {
            warnings.push(`Account "${r.accountName}" is unmapped/custom in period ${period}.`);
          }
          break;
      }
    }

    const revenue = round2(explicitRevenue ?? 0);
    const cogs = round2(explicitCogs ?? 0);
    const grossProfit = round2(explicitGrossProfit ?? revenue - cogs);
    const itemizedOpex = payroll + rent + marketing;
    const operatingExpenses = round2(
      explicitOpex !== null ? explicitOpex + itemizedOpex : itemizedOpex
    );
    const otherOpex = round2(Math.max(0, operatingExpenses - itemizedOpex));
    const operatingProfit = round2(
      explicitEbit !== null ? explicitEbit : grossProfit - operatingExpenses
    );
    const ebitda = round2(
      explicitEbitda !== null ? explicitEbitda : operatingProfit + da
    );
    const netIncome = round2(
      explicitNetIncome !== null
        ? explicitNetIncome
        : operatingProfit - interestExpense - taxes
    );

    const currentAssets = round2(
      explicitCurrentAssets !== null ? explicitCurrentAssets : cash + accountsReceivable + inventory
    );
    const nonCurrentAssets = round2(explicitNonCurrentAssets ?? 0);
    const totalAssets = round2(
      explicitTotalAssets !== null ? explicitTotalAssets : currentAssets + nonCurrentAssets
    );

    const totalDebt = round2(shortTermDebt + longTermDebt);
    const totalLiabilities = round2(
      explicitTotalLiabilities !== null ? explicitTotalLiabilities : accountsPayable + totalDebt
    );

    const netChangeInCash = round2(
      explicitNetChangeCash !== null
        ? explicitNetChangeCash
        : operatingCashFlow + investingCashFlow + financingCashFlow
    );

    const grossMarginPct =
      revenue > 0 ? round2((grossProfit / revenue) * 100) : null;
    const operatingMarginPct =
      revenue > 0 ? round2((operatingProfit / revenue) * 100) : null;
    const netMarginPct =
      revenue > 0 ? round2((netIncome / revenue) * 100) : null;

    statements.push({
      period,
      sortKey,
      currency,
      revenue,
      cogs,
      grossProfit,
      grossMarginPct,
      payroll: round2(payroll),
      rent: round2(rent),
      marketing: round2(marketing),
      otherOpex,
      operatingExpenses,
      depreciationAndAmortization: round2(da),
      ebitda,
      operatingProfit,
      operatingMarginPct,
      interestExpense: round2(interestExpense),
      taxes: round2(taxes),
      netIncome,
      netMarginPct,
      cash: round2(cash),
      accountsReceivable: round2(accountsReceivable),
      inventory: round2(inventory),
      currentAssets,
      nonCurrentAssets,
      totalAssets,
      accountsPayable: round2(accountsPayable),
      shortTermDebt: round2(shortTermDebt),
      longTermDebt: round2(longTermDebt),
      totalDebt,
      totalLiabilities,
      equity: round2(equity),
      operatingCashFlow: round2(operatingCashFlow),
      investingCashFlow: round2(investingCashFlow),
      financingCashFlow: round2(financingCashFlow),
      capex: round2(capex),
      netChangeInCash,
      beginningCash: beginningCash !== null ? round2(beginningCash) : 0,
      endingCash: endingCash !== null ? round2(endingCash) : round2(cash),
      records: periodRecords,
      warnings,
    });
  }

  return statements.sort((a, b) => a.sortKey - b.sortKey);
}

export function reconcilePeriodStatement(stmt: NormalizedPeriodStatement): ReconciliationCheck[] {
  const checks: ReconciliationCheck[] = [];

  if (stmt.totalAssets > 0 || stmt.totalLiabilities > 0 || stmt.equity > 0) {
    const rhs = round2(stmt.totalLiabilities + stmt.equity);
    const delta = round2(stmt.totalAssets - rhs);
    checks.push({
      code: "BS_EQUATION",
      label: "Assets = Liabilities + Equity",
      passed: Math.abs(delta) <= 0.01,
      severity: Math.abs(delta) <= 0.01 ? "info" : "error",
      message:
        Math.abs(delta) <= 0.01
          ? `Balance sheet balanced for ${stmt.period}.`
          : `Balance sheet out of balance by ${delta} in ${stmt.period} (Assets ${stmt.totalAssets} vs L+E ${rhs}).`,
      expected: rhs,
      actual: stmt.totalAssets,
      delta,
    });
  }

  if (stmt.revenue > 0 && stmt.cogs > 0) {
    const expectedGp = round2(stmt.revenue - stmt.cogs);
    const delta = round2(stmt.grossProfit - expectedGp);
    checks.push({
      code: "GROSS_PROFIT_CHECK",
      label: "Gross Profit = Revenue - COGS",
      passed: Math.abs(delta) <= 0.01,
      severity: Math.abs(delta) <= 0.01 ? "info" : "warning",
      message:
        Math.abs(delta) <= 0.01
          ? `Gross profit verified (${stmt.grossProfit}).`
          : `Gross profit (${stmt.grossProfit}) differs from Revenue - COGS (${expectedGp}) by ${delta}.`,
      expected: expectedGp,
      actual: stmt.grossProfit,
      delta,
    });
  }

  return checks;
}
