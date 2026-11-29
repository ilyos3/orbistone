import type { AssetClass, DataOrigin } from "./market";

export type PortfolioLedgerType = "ACTUAL" | "SIMULATED";

export type TransactionSide = "BUY" | "SELL" | "DIVIDEND" | "DEPOSIT" | "WITHDRAWAL";

export interface PortfolioPosition {
  id: string;
  ledgerType: PortfolioLedgerType;
  symbol: string;
  name: string;
  assetClass: AssetClass;
  currency: string;
  quantity: number;
  avgCostBasis: number;
  currentPrice: number;
  marketValue: number;
  costTotal: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
  weightPct: number;
  sectorOrCategory?: string;
  dataOrigin: DataOrigin;
}

export interface PortfolioTransaction {
  id: string;
  ledgerType: PortfolioLedgerType;
  timestamp: string;
  symbol: string;
  side: TransactionSide;
  quantity: number;
  price: number;
  fees?: number;
  notes?: string;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  addedAt: string;
  targetPrice?: number;
  thesisNote?: string;
}

export interface PortfolioSummary {
  ledgerType: PortfolioLedgerType;
  totalValue: number;
  totalCost: number;
  cashBalance: number;
  totalPnl: number;
  totalPnlPct: number;
  positionCount: number;
  topHoldingSymbol?: string;
  topHoldingWeightPct?: number;
  dataOrigin: DataOrigin;
}
