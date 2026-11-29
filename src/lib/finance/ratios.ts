import type { FinancialRatios, FinancialStatementRow } from "@/types/finance";

export function deriveRatiosFromStatement(
  row: FinancialStatementRow,
  marketCap?: number,
  enterpriseValue?: number
): FinancialRatios {
  const grossMarginPct =
    row.revenue > 0 ? (row.grossProfit / row.revenue) * 100 : undefined;
  const operatingMarginPct =
    row.revenue > 0 ? (row.operatingIncome / row.revenue) * 100 : undefined;
  const netMarginPct =
    row.revenue > 0 ? (row.netIncome / row.revenue) * 100 : undefined;

  const roePct =
    row.totalEquity > 0 ? (row.netIncome / row.totalEquity) * 100 : undefined;
  const roaPct =
    row.totalAssets > 0 ? (row.netIncome / row.totalAssets) * 100 : undefined;

  const investedCapital =
    row.totalEquity + row.totalDebt - row.cashAndEquivalents;
  const roicPct =
    investedCapital > 0
      ? (row.operatingIncome / investedCapital) * 100
      : undefined;

  const debtToEquity =
    row.totalEquity > 0 ? row.totalDebt / row.totalEquity : undefined;

  const peRatio =
    typeof marketCap === "number" && row.netIncome > 0
      ? marketCap / row.netIncome
      : undefined;

  const evToEbitda =
    typeof enterpriseValue === "number" && row.ebitda > 0
      ? enterpriseValue / row.ebitda
      : undefined;

  const priceToBook =
    typeof marketCap === "number" && row.totalEquity > 0
      ? marketCap / row.totalEquity
      : undefined;

  const fcfYieldPct =
    typeof marketCap === "number" &&
    marketCap > 0 &&
    typeof row.freeCashFlow === "number"
      ? (row.freeCashFlow / marketCap) * 100
      : undefined;

  return {
    grossMarginPct,
    operatingMarginPct,
    netMarginPct,
    roePct,
    roaPct,
    roicPct,
    debtToEquity,
    peRatio,
    evToEbitda,
    priceToBook,
    fcfYieldPct,
  };
}
