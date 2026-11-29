export type DataOrigin = "LIVE_API" | "DELAYED" | "DEMO";

export type AssetClass =
  | "stock"
  | "index"
  | "forex"
  | "commodity"
  | "crypto";

export type TimeframeRange = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "5Y" | "ALL";

export interface PricePoint {
  timestamp: string;
  price: number;
  volume?: number;
}

export interface MarketInstrument {
  symbol: string;
  name: string;
  assetClass: AssetClass;
  exchangeOrVenue: string;
  currency: string;
  price: number;
  change: number;
  changePercent: number;
  dayHigh?: number;
  dayLow?: number;
  previousClose?: number;
  volume?: number;
  marketCap?: number;
  region?: string;
  dataOrigin: DataOrigin;
  asOf?: string;
  history?: Partial<Record<TimeframeRange, PricePoint[]>>;
}

export interface MacroIndicator {
  id: string;
  code: string;
  label: string;
  value: number;
  unit: string;
  change?: number;
  period: string;
  sourceName: string;
  dataOrigin: DataOrigin;
}
