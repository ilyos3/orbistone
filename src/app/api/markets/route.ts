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

const KPI_SYMBOLS = [
  { id: "sp500", label: "S&P 500", symbol: "^GSPC", prefix: "", decimals: 2 },
  { id: "nasdaq", label: "NASDAQ", symbol: "^IXIC", prefix: "", decimals: 2 },
  { id: "gold", label: "GOLD", symbol: "GC=F", prefix: "$", decimals: 2 },
  { id: "eurusd", label: "EUR / USD", symbol: "EURUSD=X", prefix: "", decimals: 4 },
];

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

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? undefined;
  const assetClass = searchParams.get("assetClass") ?? undefined;

  const providerStatus = getMarketProviderStatus();
  const instruments = filterInstrumentsByQuery(
    SEED_MARKET_INSTRUMENTS,
    query,
    assetClass
  );
  const macroIndicators = normalizeMacroIndicators(SEED_MACRO_INDICATORS);

  const fetched = await Promise.all(KPI_SYMBOLS.map(fetchYahooKpi));
  const liveKpis = fetched.filter((x): x is LiveKpiItem => x !== null);
  const hasLiveData = liveKpis.length > 0;

  return NextResponse.json({
    dataOrigin: hasLiveData ? "LIVE" : "DEMO",
    updatedAt: new Date().toISOString(),
    provider: providerStatus,
    count: instruments.length,
    instruments,
    macroIndicators,
    liveKpis,
  });
}
