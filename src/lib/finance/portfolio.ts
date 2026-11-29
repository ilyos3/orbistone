import type { DataOrigin } from "@/types/market";
import type {
  PortfolioLedgerType,
  PortfolioPosition,
  PortfolioSummary,
} from "@/types/portfolio";

export function computePortfolioSummary(
  ledgerType: PortfolioLedgerType,
  positions: PortfolioPosition[],
  cashBalance: number,
  dataOrigin: DataOrigin = "DEMO"
): PortfolioSummary {
  const filtered = positions.filter((p) => p.ledgerType === ledgerType);

  const positionsValue = filtered.reduce((acc, p) => acc + p.marketValue, 0);
  const totalCost = filtered.reduce((acc, p) => acc + p.costTotal, 0);
  const totalValue = positionsValue + cashBalance;
  const totalPnl = filtered.reduce((acc, p) => acc + p.unrealizedPnl, 0);
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  let topHolding: PortfolioPosition | undefined;
  for (const pos of filtered) {
    if (!topHolding || pos.marketValue > topHolding.marketValue) {
      topHolding = pos;
    }
  }

  const topHoldingWeightPct =
    topHolding && totalValue > 0
      ? (topHolding.marketValue / totalValue) * 100
      : undefined;

  return {
    ledgerType,
    totalValue,
    totalCost,
    cashBalance,
    totalPnl,
    totalPnlPct,
    positionCount: filtered.length,
    topHoldingSymbol: topHolding?.symbol,
    topHoldingWeightPct,
    dataOrigin,
  };
}
