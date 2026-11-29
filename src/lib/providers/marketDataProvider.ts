import type { DataOrigin, MacroIndicator, MarketInstrument } from "@/types/market";

export interface MarketProviderStatus {
  provider: string;
  mode: "DEMO" | "LIVE_CONFIGURED";
  defaultOrigin: DataOrigin;
  note: string;
}

export function getMarketProviderStatus(): MarketProviderStatus {
  const configuredProvider = (process.env.MARKET_DATA_PROVIDER ?? "demo").toLowerCase();
  const hasMarketKey = Boolean(process.env.MARKET_DATA_API_KEY && process.env.MARKET_DATA_API_KEY !== "your-market-data-api-key");
  const hasFredKey = Boolean(process.env.FRED_API_KEY && process.env.FRED_API_KEY !== "your-fred-api-key");

  if (configuredProvider !== "demo" && (hasMarketKey || hasFredKey)) {
    return {
      provider: configuredProvider,
      mode: "LIVE_CONFIGURED",
      defaultOrigin: "LIVE_API",
      note: "Server-side provider credentials detected; fallback to DEMO seed remains active for unconfigured symbols.",
    };
  }

  return {
    provider: "demo-seed",
    mode: "DEMO",
    defaultOrigin: "DEMO",
    note: "Using explicitly labeled DEMO market and macroeconomic seed datasets.",
  };
}

export function attachProvenance<T extends { dataOrigin?: DataOrigin }>(
  item: T,
  origin: DataOrigin = "DEMO"
): T & { dataOrigin: DataOrigin } {
  return {
    ...item,
    dataOrigin: item.dataOrigin ?? origin,
  };
}

export function filterInstrumentsByQuery(
  instruments: MarketInstrument[],
  query?: string,
  assetClass?: string
): MarketInstrument[] {
  const q = (query ?? "").trim().toLowerCase();
  return instruments.filter((inst) => {
    const matchesClass =
      !assetClass || assetClass === "all" || inst.assetClass === assetClass;
    const matchesQuery =
      !q ||
      inst.symbol.toLowerCase().includes(q) ||
      inst.name.toLowerCase().includes(q) ||
      inst.exchangeOrVenue.toLowerCase().includes(q);
    return matchesClass && matchesQuery;
  });
}

export function normalizeMacroIndicators(indicators: MacroIndicator[]): MacroIndicator[] {
  return indicators.map((ind) => ({
    ...ind,
    dataOrigin: ind.dataOrigin ?? "DEMO",
  }));
}
