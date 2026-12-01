import { NextRequest, NextResponse } from "next/server";
import { SEED_MACRO_INDICATORS, SEED_MARKET_INSTRUMENTS } from "@/data/seedMarkets";
import {
  filterInstrumentsByQuery,
  getMarketProviderStatus,
  normalizeMacroIndicators,
} from "@/lib/providers/marketDataProvider";

export const dynamic = "force-dynamic";

interface LiveKpiItem {
  id: string;
  label: string;
  value: string;
  change: string;
  up: boolean;
  line: string;
  area: string;
  isLive: boolean;
}

export interface LiveMoverRow {
  symbol: string;
  name: string;
  kind: string;
  market: "US" | "JP";
  pct: number;
  change: string;
  volume: number;
  volumeLabel: string;
}

const KPI_SYMBOLS = [
  { id: "sp500", label: "S&P 500", symbol: "^GSPC", prefix: "", decimals: 2 },
  { id: "nasdaq", label: "NASDAQ", symbol: "^IXIC", prefix: "", decimals: 2 },
  { id: "gold", label: "GOLD", symbol: "GC=F", prefix: "$", decimals: 2 },
  { id: "eurusd", label: "EUR / USD", symbol: "EURUSD=X", prefix: "", decimals: 4 },
];

const SNAPSHOT_SYMBOLS = [
  { key: "global", label: "Global Equity Index", symbol: "URTH", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "us10y", label: "US 10Y Treasury Yield", symbol: "^TNX", prefix: "", decimals: 2, suffix: "%", kind: "bps" as const },
  { key: "vix", label: "VIX Volatility", symbol: "^VIX", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "dxy", label: "DXY Dollar Index", symbol: "DX-Y.NYB", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "spx", label: "S&P 500 (SPX)", symbol: "^GSPC", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "ndx", label: "NASDAQ 100 (NDX)", symbol: "^NDX", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "kospi", label: "KOSPI (South Korea)", symbol: "^KS11", prefix: "", decimals: 2, kind: "pct" as const },
  { key: "xau", label: "Gold Spot (XAU/USD)", symbol: "GC=F", prefix: "$", decimals: 2, kind: "pct" as const },
];

async function fetchSnapshotItem(cfg: (typeof SNAPSHOT_SYMBOLS)[number]) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cfg.symbol)}?range=1d&interval=15m`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const meta = json?.chart?.result?.[0]?.meta;
    const price: number | undefined = meta?.regularMarketPrice;
    const prev: number | undefined = meta?.chartPreviousClose ?? meta?.previousClose;
    if (typeof price !== "number" || !Number.isFinite(price)) return null;

    const pct = typeof prev === "number" && prev > 0 ? ((price - prev) / prev) * 100 : 0;
    const bpsDiff = typeof prev === "number" ? Math.round((price - prev) * 100) : 0;
    const formattedSpot =
      (cfg.prefix ?? "") +
      price.toLocaleString("en-US", { minimumFractionDigits: cfg.decimals, maximumFractionDigits: cfg.decimals }) +
      (cfg.suffix ?? "");

    const deltaText =
      cfg.kind === "bps"
        ? `${bpsDiff >= 0 ? "+" : ""}${bpsDiff} bps (${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%)`
        : `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;

    const estVol = Math.max(8.5, Math.min(42.0, Math.abs(pct) * 6.4 + 11.2)).toFixed(1) + "%";

    return {
      key: cfg.key,
      label: cfg.label,
      spot: formattedSpot,
      delta: deltaText,
      positive: pct >= 0,
      volatility: estVol,
    };
  } catch {
    return null;
  }
}

const MOVER_UNIVERSE: Array<{
  symbol: string;
  name: string;
  kind: string;
  market: "US" | "JP";
}> = [
  { symbol: "NVDA", name: "NVIDIA", kind: "nvda", market: "US" },
  { symbol: "META", name: "Meta Platforms", kind: "meta", market: "US" },
  { symbol: "TSLA", name: "Tesla", kind: "tsla", market: "US" },
  { symbol: "AAPL", name: "Apple", kind: "aapl", market: "US" },
  { symbol: "MSFT", name: "Microsoft", kind: "msft", market: "US" },
  { symbol: "AMZN", name: "Amazon", kind: "amzn", market: "US" },
  { symbol: "GOOGL", name: "Alphabet", kind: "googl", market: "US" },
  { symbol: "AMD", name: "AMD", kind: "amd", market: "US" },
  { symbol: "7203.T", name: "Toyota (JP)", kind: "7203", market: "JP" },
  { symbol: "6758.T", name: "Sony Group (JP)", kind: "6758", market: "JP" },
  { symbol: "9984.T", name: "SoftBank (JP)", kind: "9984", market: "JP" },
];

function formatCompactVolume(vol: number): string {
  if (vol >= 1_000_000_000) return `${(vol / 1_000_000_000).toFixed(2)}B`;
  if (vol >= 1_000_000) return `${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `${(vol / 1_000).toFixed(1)}K`;
  return String(Math.round(vol));
}

function buildSparkPaths(closes: number[]): { line: string; area: string } | null {
  const valid = closes.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
  if (valid.length < 4) return null;
  const sampled = valid.slice(-16);
  const min = Math.min(...sampled);
  const max = Math.max(...sampled);
  const span = max - min || 1;
  const pts = sampled.map((v, i) => {
    const x = Math.round((i / (sampled.length - 1)) * 104);
    const y = Math.round(29 - ((v - min) / span) * 21);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  });
  const line = pts.join(" ");
  return { line, area: `${line} L 104 34 L 0 34 Z` };
}

async function fetchYahooKpi(cfg: (typeof KPI_SYMBOLS)[number]): Promise<LiveKpiItem | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(cfg.symbol)}?range=1d&interval=15m`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    const price: number | undefined = meta?.regularMarketPrice;
    const prevClose: number | undefined = meta?.chartPreviousClose ?? meta?.previousClose;
    if (typeof price !== "number" || !Number.isFinite(price)) return null;

    const pct =
      typeof prevClose === "number" && prevClose > 0
        ? ((price - prevClose) / prevClose) * 100
        : 0;
    const up = pct >= 0;
    const formattedVal =
      cfg.prefix +
      price.toLocaleString("en-US", {
        minimumFractionDigits: cfg.decimals,
        maximumFractionDigits: cfg.decimals,
      });
    const formattedPct = `${up ? "+" : ""}${pct.toFixed(2)}%`;

    const rawCloses: number[] = result?.indicators?.quote?.[0]?.close ?? [];
    const spark = buildSparkPaths(rawCloses) ?? {
      line: up
        ? "M 0 28 L 16 24 L 32 25 L 48 18 L 64 20 L 80 12 L 92 14 L 104 8"
        : "M 0 10 L 16 14 L 32 13 L 48 20 L 64 18 L 80 25 L 92 23 L 104 29",
      area: up
        ? "M 0 28 L 16 24 L 32 25 L 48 18 L 64 20 L 80 12 L 92 14 L 104 8 L 104 34 L 0 34 Z"
        : "M 0 10 L 16 14 L 32 13 L 48 20 L 64 18 L 80 25 L 92 23 L 104 29 L 104 34 L 0 34 Z",
    };

    return {
      id: cfg.id,
      label: cfg.label,
      value: formattedVal,
      change: formattedPct,
      up,
      line: spark.line,
      area: spark.area,
      isLive: true,
    };
  } catch {
    return null;
  }
}

async function fetchYahooMover(item: (typeof MOVER_UNIVERSE)[number]): Promise<LiveMoverRow | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(item.symbol)}?range=1d&interval=15m`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    const price: number | undefined = meta?.regularMarketPrice;
    const prevClose: number | undefined = meta?.chartPreviousClose ?? meta?.previousClose;
    if (typeof price !== "number" || !Number.isFinite(price)) return null;

    const pct =
      typeof prevClose === "number" && prevClose > 0
        ? ((price - prevClose) / prevClose) * 100
        : 0;

    const vols: number[] = result?.indicators?.quote?.[0]?.volume ?? [];
    const summedVol = vols.reduce<number>(
      (acc, v) => acc + (typeof v === "number" && Number.isFinite(v) ? v : 0),
      0
    );
    const metaVol = typeof meta?.regularMarketVolume === "number" ? meta.regularMarketVolume : 0;
    const volume = metaVol > 0 ? metaVol : summedVol;

    return {
      symbol: item.symbol,
      name: item.name,
      kind: item.kind,
      market: item.market,
      pct,
      change: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`,
      volume,
      volumeLabel: volume > 0 ? formatCompactVolume(volume) : "—",
    };
  } catch {
    return null;
  }
}

async function fetchUniversalQuote(rawSymbol: string) {
  const cleaned = rawSymbol.trim().toUpperCase();
  if (!cleaned) return null;

  const candidates = cleaned.includes("-") || cleaned.includes(".") || cleaned.includes("=") || cleaned.startsWith("^")
    ? [cleaned]
    : [cleaned, `${cleaned}-USD`];

  for (const sym of candidates) {
    try {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=1d&interval=15m`;
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, cache: "no-store" });
      if (!res.ok) continue;
      const json = await res.json();
      const meta = json?.chart?.result?.[0]?.meta;
      const price: number | undefined = meta?.regularMarketPrice;
      const prev: number | undefined = meta?.chartPreviousClose ?? meta?.previousClose;
      if (typeof price !== "number" || !Number.isFinite(price)) continue;

      const pct = typeof prev === "number" && prev > 0 ? ((price - prev) / prev) * 100 : 0;
      return {
        symbol: meta?.symbol || sym,
        name: meta?.longName || meta?.shortName || sym,
        currency: meta?.currency || "USD",
        instrumentType: meta?.instrumentType || "EQUITY",
        price,
        pct,
      };
    } catch {}
  }
  return null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const assetClass = searchParams.get("assetClass") ?? undefined;
  const quoteSymbol = searchParams.get("quote") ?? undefined;

  if (quoteSymbol) {
    const quote = await fetchUniversalQuote(quoteSymbol);
    return NextResponse.json({
      found: Boolean(quote),
      quote,
      dataOrigin: quote ? "DELAYED" : "DEMO",
      updatedAt: new Date().toISOString(),
    });
  }

  const providerStatus = getMarketProviderStatus();
  const instruments = filterInstrumentsByQuery(
    SEED_MARKET_INSTRUMENTS,
    query,
    assetClass
  );
  const macroIndicators = normalizeMacroIndicators(SEED_MACRO_INDICATORS);

  const [fetchedKpis, fetchedMovers, fetchedSnapshot] = await Promise.all([
    Promise.all(KPI_SYMBOLS.map(fetchYahooKpi)),
    Promise.all(MOVER_UNIVERSE.map(fetchYahooMover)),
    Promise.all(SNAPSHOT_SYMBOLS.map(fetchSnapshotItem)),
  ]);
  const liveSnapshot = fetchedSnapshot.filter((x): x is NonNullable<typeof x> => x !== null);

  const liveKpis = fetchedKpis.filter((x): x is LiveKpiItem => x !== null);
  const validMovers = fetchedMovers.filter((x): x is LiveMoverRow => x !== null);

  let liveMovers: {
    Gainers: LiveMoverRow[];
    Losers: LiveMoverRow[];
    "Most Active": LiveMoverRow[];
  } | null = null;

  if (validMovers.length >= 3) {
    const byGain = [...validMovers].sort((a, b) => b.pct - a.pct);
    const byLoss = [...validMovers].sort((a, b) => a.pct - b.pct);
    const byVolume = [...validMovers].sort((a, b) => b.volume - a.volume);

    liveMovers = {
      Gainers: byGain.slice(0, 3),
      Losers: byLoss.slice(0, 3),
      "Most Active": byVolume.slice(0, 3),
    };
  }

  const hasLiveData = liveKpis.length > 0 || liveMovers !== null;

  return NextResponse.json({
    dataOrigin: hasLiveData ? "LIVE" : "DEMO",
    updatedAt: new Date().toISOString(),
    provider: providerStatus,
    count: instruments.length,
    instruments,
    macroIndicators,
    liveKpis,
    liveMovers,
    liveSnapshot,
  });
}
