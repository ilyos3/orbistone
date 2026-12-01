"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Calendar,
  CandlestickChart,
  Coins,
  Filter,
  Globe2,
  Layers,
  RefreshCw,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
type MarketDataOrigin = React.ComponentProps<typeof DataSourceTag>["origin"];
import { useLanguage } from "@/context/LanguageContext";

export type MarketSubpageTab =
  | "overview"
  | "indices"
  | "currencies"
  | "commodities"
  | "crypto"
  | "stocks"
  | "futures"
  | "calendar"
  | "screener"
  | "watchlist";

export type TimeframeKey = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "ALL";

export interface MarketInstrument {
  symbol: string;
  name: string;
  category: Exclude<MarketSubpageTab, "overview" | "calendar" | "screener" | "watchlist">;
  region: "US" | "Europe" | "Asia" | "Global";
  price: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  prevClose: number;
  volumeLabel: string;
  currency: string;
  series: number[];
  dataOrigin?: MarketDataOrigin;
}

interface EconomicEventRow {
  id: string;
  time: string;
  country: string;
  event: string;
  impact: "High" | "Medium";
  actual: string;
  forecast: string;
  previous: string;
}

const CACHE_KEY = "orbistone_markets_fast_cache_v1";
const WATCHLIST_KEY = "orbistone_watchlist_v1";

const INITIAL_INSTRUMENTS: MarketInstrument[] = [
  // Indices
  {
    symbol: "^GSPC",
    name: "S&P 500 (USA 500)",
    category: "indices",
    region: "US",
    price: 7392.8,
    change: 47.74,
    changePct: 0.65,
    high: 7410.2,
    low: 7348.5,
    prevClose: 7345.06,
    volumeLabel: "2.84B",
    currency: "USD",
    series: [7345, 7352, 7349, 7364, 7371, 7368, 7380, 7386, 7392.8],
    dataOrigin: "DEMO",
  },
  {
    symbol: "^IXIC",
    name: "Nasdaq Composite (US Tech 100)",
    category: "indices",
    region: "US",
    price: 24714.86,
    change: 235.12,
    changePct: 0.96,
    high: 24780.0,
    low: 24510.4,
    prevClose: 24479.74,
    volumeLabel: "4.12B",
    currency: "USD",
    series: [24480, 24515, 24540, 24590, 24610, 24655, 24680, 24702, 24714.86],
    dataOrigin: "DEMO",
  },
  {
    symbol: "^DJI",
    name: "Dow Jones Industrial (USA 30)",
    category: "indices",
    region: "US",
    price: 50993.9,
    change: 172.8,
    changePct: 0.34,
    high: 51120.0,
    low: 50790.0,
    prevClose: 50821.1,
    volumeLabel: "418M",
    currency: "USD",
    series: [50821, 50840, 50815, 50880, 50910, 50945, 50960, 50980, 50993.9],
    dataOrigin: "DEMO",
  },
  {
    symbol: "^KS11",
    name: "KOSPI Composite",
    category: "indices",
    region: "Asia",
    price: 2684.4,
    change: 21.65,
    changePct: 0.81,
    high: 2698.0,
    low: 2662.1,
    prevClose: 2662.75,
    volumeLabel: "512M",
    currency: "KRW",
    series: [2662, 2666, 2664, 2671, 2675, 2679, 2681, 2683, 2684.4],
    dataOrigin: "DEMO",
  },
  {
    symbol: "^FTSE",
    name: "FTSE 100",
    category: "indices",
    region: "Europe",
    price: 8425.3,
    change: 39.2,
    changePct: 0.47,
    high: 8442.0,
    low: 8385.0,
    prevClose: 8386.1,
    volumeLabel: "790M",
    currency: "GBP",
    series: [8386, 8390, 8398, 8402, 8410, 8415, 8420, 8422, 8425.3],
    dataOrigin: "DEMO",
  },

  // Currencies
  {
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    category: "currencies",
    region: "Global",
    price: 1.0861,
    change: -0.0026,
    changePct: -0.24,
    high: 1.0895,
    low: 1.0848,
    prevClose: 1.0887,
    volumeLabel: "142K",
    currency: "USD",
    series: [1.0887, 1.0882, 1.0879, 1.0874, 1.0871, 1.0868, 1.0865, 1.0863, 1.0861],
    dataOrigin: "DEMO",
  },
  {
    symbol: "USD/KRW",
    name: "US Dollar / South Korean Won",
    category: "currencies",
    region: "Asia",
    price: 1384.5,
    change: 4.2,
    changePct: 0.3,
    high: 1388.0,
    low: 1379.0,
    prevClose: 1380.3,
    volumeLabel: "98K",
    currency: "KRW",
    series: [1380.3, 1381.0, 1382.2, 1381.8, 1383.1, 1383.7, 1384.0, 1384.2, 1384.5],
    dataOrigin: "DEMO",
  },
  {
    symbol: "USD/UZS",
    name: "US Dollar / Uzbekistani Som",
    category: "currencies",
    region: "Asia",
    price: 12840.0,
    change: 15.0,
    changePct: 0.12,
    high: 12855.0,
    low: 12820.0,
    prevClose: 12825.0,
    volumeLabel: "64K",
    currency: "UZS",
    series: [12825, 12828, 12830, 12832, 12835, 12837, 12838, 12839, 12840],
    dataOrigin: "DEMO",
  },
  {
    symbol: "USD/RUB",
    name: "US Dollar / Russian Ruble",
    category: "currencies",
    region: "Europe",
    price: 96.45,
    change: -0.55,
    changePct: -0.57,
    high: 97.1,
    low: 96.2,
    prevClose: 97.0,
    volumeLabel: "85K",
    currency: "RUB",
    series: [97.0, 96.9, 96.85, 96.75, 96.68, 96.6, 96.52, 96.48, 96.45],
    dataOrigin: "DEMO",
  },

  // Commodities
  {
    symbol: "XAU",
    name: "Gold Spot (XAU/USD)",
    category: "commodities",
    region: "Global",
    price: 3635.5,
    change: -30.4,
    changePct: -0.83,
    high: 3668.0,
    low: 3628.0,
    prevClose: 3665.9,
    volumeLabel: "218K",
    currency: "USD",
    series: [3665.9, 3661, 3655, 3658, 3649, 3644, 3639, 3637, 3635.5],
    dataOrigin: "DEMO",
  },
  {
    symbol: "WTI",
    name: "Crude Oil WTI",
    category: "commodities",
    region: "Global",
    price: 86.2,
    change: 3.79,
    changePct: 4.61,
    high: 86.75,
    low: 82.4,
    prevClose: 82.41,
    volumeLabel: "412K",
    currency: "USD",
    series: [82.4, 83.1, 83.8, 84.2, 84.9, 85.4, 85.8, 86.05, 86.2],
    dataOrigin: "DEMO",
  },
  {
    symbol: "BRENT",
    name: "Brent Oil",
    category: "commodities",
    region: "Global",
    price: 94.43,
    change: 3.99,
    changePct: 4.41,
    high: 94.9,
    low: 90.3,
    prevClose: 90.44,
    volumeLabel: "365K",
    currency: "USD",
    series: [90.4, 91.1, 91.7, 92.3, 92.9, 93.4, 93.9, 94.2, 94.43],
    dataOrigin: "DEMO",
  },

  // Cryptocurrency
  {
    symbol: "BTC",
    name: "Bitcoin / USD",
    category: "crypto",
    region: "Global",
    price: 98420.0,
    change: 2140.0,
    changePct: 2.22,
    high: 99150.0,
    low: 96100.0,
    prevClose: 96280.0,
    volumeLabel: "38.4B",
    currency: "USD",
    series: [96280, 96700, 96550, 97200, 97650, 97900, 98150, 98300, 98420],
    dataOrigin: "DEMO",
  },
  {
    symbol: "ETH",
    name: "Ethereum / USD",
    category: "crypto",
    region: "Global",
    price: 3685.4,
    change: 68.2,
    changePct: 1.89,
    high: 3720.0,
    low: 3605.0,
    prevClose: 3617.2,
    volumeLabel: "17.9B",
    currency: "USD",
    series: [3617, 3630, 3642, 3638, 3655, 3668, 3674, 3680, 3685.4],
    dataOrigin: "DEMO",
  },
  {
    symbol: "SOL",
    name: "Solana / USD",
    category: "crypto",
    region: "Global",
    price: 242.8,
    change: 11.4,
    changePct: 4.93,
    high: 246.5,
    low: 230.2,
    prevClose: 231.4,
    volumeLabel: "6.8B",
    currency: "USD",
    series: [231.4, 233.0, 235.2, 234.8, 237.5, 239.1, 240.8, 241.9, 242.8],
    dataOrigin: "DEMO",
  },

  // Stocks
  {
    symbol: "AAPL",
    name: "Apple Inc.",
    category: "stocks",
    region: "US",
    price: 350.97,
    change: 4.25,
    changePct: 1.23,
    high: 352.4,
    low: 346.1,
    prevClose: 346.72,
    volumeLabel: "54.2M",
    currency: "USD",
    series: [346.7, 347.4, 348.1, 347.9, 349.0, 349.6, 350.1, 350.6, 350.97],
    dataOrigin: "DEMO",
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    category: "stocks",
    region: "US",
    price: 148.65,
    change: 5.12,
    changePct: 3.57,
    high: 150.2,
    low: 143.4,
    prevClose: 143.53,
    volumeLabel: "312.5M",
    currency: "USD",
    series: [143.5, 144.4, 145.1, 146.0, 145.8, 147.2, 147.9, 148.3, 148.65],
    dataOrigin: "DEMO",
  },
  {
    symbol: "005930.KS",
    name: "Samsung Electronics",
    category: "stocks",
    region: "Asia",
    price: 78400,
    change: 900,
    changePct: 1.16,
    high: 78900,
    low: 77300,
    prevClose: 77500,
    volumeLabel: "18.6M",
    currency: "KRW",
    series: [77500, 77700, 77850, 77900, 78100, 78200, 78300, 78350, 78400],
    dataOrigin: "DEMO",
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    category: "stocks",
    region: "US",
    price: 468.2,
    change: -1.85,
    changePct: -0.39,
    high: 471.5,
    low: 466.0,
    prevClose: 470.05,
    volumeLabel: "21.8M",
    currency: "USD",
    series: [470.05, 469.8, 469.1, 469.4, 468.9, 468.5, 468.1, 468.3, 468.2],
    dataOrigin: "DEMO",
  },

  // Futures
  {
    symbol: "US500",
    name: "E-mini S&P 500 Futures",
    category: "futures",
    region: "US",
    price: 7397.4,
    change: 52.9,
    changePct: 0.72,
    high: 7415.0,
    low: 7342.0,
    prevClose: 7344.5,
    volumeLabel: "1.48M",
    currency: "USD",
    series: [7344.5, 7354, 7360, 7368, 7375, 7382, 7389, 7394, 7397.4],
    dataOrigin: "DEMO",
  },
  {
    symbol: "USTECH",
    name: "E-mini Nasdaq-100 Futures",
    category: "futures",
    region: "US",
    price: 27404.1,
    change: 338.6,
    changePct: 1.25,
    high: 27490.0,
    low: 27050.0,
    prevClose: 27065.5,
    volumeLabel: "890K",
    currency: "USD",
    series: [27065, 27110, 27165, 27210, 27260, 27310, 27350, 27380, 27404.1],
    dataOrigin: "DEMO",
  },
  {
    symbol: "US30",
    name: "E-mini Dow Futures",
    category: "futures",
    region: "US",
    price: 51040.0,
    change: 195.0,
    changePct: 0.38,
    high: 51160.0,
    low: 50820.0,
    prevClose: 50845.0,
    volumeLabel: "410K",
    currency: "USD",
    series: [50845, 50870, 50895, 50920, 50960, 50990, 51015, 51030, 51040],
    dataOrigin: "DEMO",
  },
];

const ECONOMIC_CALENDAR_EVENTS: EconomicEventRow[] = [
  {
    id: "ec-1",
    time: "08:30 EST",
    country: "US",
    event: "Non-Farm Payrolls (NFP)",
    impact: "High",
    actual: "214K",
    forecast: "185K",
    previous: "172K",
  },
  {
    id: "ec-2",
    time: "10:00 EST",
    country: "US",
    event: "ISM Services PMI",
    impact: "High",
    actual: "53.8",
    forecast: "52.9",
    previous: "52.4",
  },
  {
    id: "ec-3",
    time: "02:00 EST",
    country: "KR",
    event: "Bank of Korea Base Rate Decision",
    impact: "High",
    actual: "3.00%",
    forecast: "3.00%",
    previous: "3.25%",
  },
  {
    id: "ec-4",
    time: "05:00 EST",
    country: "EU",
    event: "Eurozone Core CPI YoY",
    impact: "Medium",
    actual: "2.4%",
    forecast: "2.5%",
    previous: "2.6%",
  },
];

const TIMEFRAME_MULTIPLIERS: Record<TimeframeKey, number> = {
  "1D": 1,
  "1W": 1.018,
  "1M": 1.045,
  "3M": 1.092,
  "6M": 1.148,
  "1Y": 1.235,
  ALL: 1.41,
};

function formatPrice(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val >= 10000) return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (val >= 100) return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (val >= 10) return val.toFixed(2);
  return val.toFixed(4);
}

export function MarketsExplorer() {
  const { locale, tText } = useLanguage();

  // Instant cache read for sub-millisecond initial render
  const [instruments, setInstruments] = useState<MarketInstrument[]>(() => {
    if (typeof window === "undefined") return INITIAL_INSTRUMENTS;
    try {
      const cached = window.sessionStorage.getItem(CACHE_KEY) || window.localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_INSTRUMENTS;
  });

  const [activeSubpage, setActiveSubpage] = useState<MarketSubpageTab>("overview");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("WTI");
  const [timeframe, setTimeframe] = useState<TimeframeKey>("1D");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "US" | "Europe" | "Asia" | "Global">("ALL");
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>("LIVE");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["AAPL", "NVDA", "BTC", "WTI"];
    try {
      const raw = window.localStorage.getItem(WATCHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map((item: { symbol?: string } | string) =>
            typeof item === "string" ? item.toUpperCase() : String(item?.symbol || "").toUpperCase()
          ).filter(Boolean);
        }
      }
    } catch {}
    return ["AAPL", "NVDA", "BTC", "WTI"];
  });

  const persistCache = useCallback((items: MarketInstrument[]) => {
    try {
      const serialized = JSON.stringify(items);
      window.sessionStorage.setItem(CACHE_KEY, serialized);
      window.localStorage.setItem(CACHE_KEY, serialized);
    } catch {}
  }, []);

  const fetchFastMarketQuotes = useCallback(async () => {
    setRefreshing(true);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch("/api/markets", {
        cache: "no-store",
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const remoteQuotes: Array<Record<string, unknown>> = Array.isArray(data?.quotes)
          ? data.quotes
          : Array.isArray(data?.items)
          ? data.items
          : [];

        if (remoteQuotes.length > 0) {
          const quoteMap = new Map<string, Record<string, unknown>>();
          for (const q of remoteQuotes) {
            const sym = String(q.symbol || "").toUpperCase();
            if (sym) quoteMap.set(sym, q);
          }

          setInstruments((prev) => {
            const merged = prev.map((inst) => {
              const live = quoteMap.get(inst.symbol.toUpperCase());
              if (!live) return inst;
              const nextPrice = Number(live.price ?? live.regularMarketPrice ?? inst.price);
              const nextChgPct = Number(live.changePct ?? live.regularMarketChangePercent ?? inst.changePct);
              const nextChg = Number(live.change ?? live.regularMarketChange ?? inst.change);
              if (!Number.isFinite(nextPrice) || nextPrice <= 0) return inst;
              const nextSeries = [...inst.series.slice(1), nextPrice];
              return {
                ...inst,
                price: nextPrice,
                change: Number.isFinite(nextChg) ? nextChg : inst.change,
                changePct: Number.isFinite(nextChgPct) ? nextChgPct : inst.changePct,
                series: nextSeries,
                dataOrigin: "DEMO" as MarketDataOrigin,
              };
            });
            persistCache(merged);
            return merged;
          });
        }
      }
      setLastUpdatedLabel(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    } catch {
      // Keep cached/initial quotes immediately without blocking UI
    } finally {
      setRefreshing(false);
    }
  }, [persistCache]);

  useEffect(() => {
    fetchFastMarketQuotes();
    const timer = window.setInterval(fetchFastMarketQuotes, 15000);
    return () => window.clearInterval(timer);
  }, [fetchFastMarketQuotes]);

  const toggleWatchlist = (sym: string) => {
    const upper = sym.toUpperCase();
    setWatchlistSymbols((prev) => {
      const next = prev.includes(upper) ? prev.filter((s) => s !== upper) : [upper, ...prev];
      try {
        window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const subpageTabs: Array<{ key: MarketSubpageTab; label: string }> = [
    { key: "overview", label: tText("Overview & Live Charts") },
    { key: "indices", label: tText("Indices") },
    { key: "currencies", label: tText("Currencies") },
    { key: "commodities", label: tText("Commodities") },
    { key: "crypto", label: tText("Cryptocurrency") },
    { key: "stocks", label: tText("Stocks") },
    { key: "futures", label: tText("Futures") },
    { key: "calendar", label: tText("Economic Calendar") },
    { key: "screener", label: tText("Screener") },
    { key: "watchlist", label: tText("Watchlist") },
  ];

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return instruments.filter((item) => {
      if (activeSubpage === "indices" && item.category !== "indices") return false;
      if (activeSubpage === "currencies" && item.category !== "currencies") return false;
      if (activeSubpage === "commodities" && item.category !== "commodities") return false;
      if (activeSubpage === "crypto" && item.category !== "crypto") return false;
      if (activeSubpage === "stocks" && item.category !== "stocks") return false;
      if (activeSubpage === "futures" && item.category !== "futures") return false;
      if (activeSubpage === "watchlist" && !watchlistSymbols.includes(item.symbol.toUpperCase())) return false;

      if (regionFilter !== "ALL" && item.region !== regionFilter) return false;
      if (!q) return true;
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [instruments, activeSubpage, regionFilter, searchQuery, watchlistSymbols]);

  const activeInstrument =
    instruments.find((i) => i.symbol.toUpperCase() === selectedSymbol.toUpperCase()) ??
    filteredInstruments[0] ??
    instruments[0];

  const scaledSeries = useMemo(() => {
    const mult = TIMEFRAME_MULTIPLIERS[timeframe] ?? 1;
    return activeInstrument.series.map((pt, idx, arr) => {
      const ratio = arr.length > 1 ? idx / (arr.length - 1) : 1;
      return pt * (1 + (mult - 1) * ratio);
    });
  }, [activeInstrument, timeframe]);

  const chartSvg = useMemo(() => {
    const minVal = Math.min(...scaledSeries);
    const maxVal = Math.max(...scaledSeries);
    const span = maxVal - minVal || 1;
    const width = 760;
    const height = 240;
    const padX = 16;
    const padY = 20;

    const coords = scaledSeries.map((val, i) => {
      const x =
        scaledSeries.length > 1
          ? padX + (i / (scaledSeries.length - 1)) * (width - padX * 2)
          : width / 2;
      const y = height - padY - ((val - minVal) / span) * (height - padY * 2);
      return [x, y] as const;
    });

    const linePoints = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const areaPath =
      coords.length > 0
        ? `M ${coords[0][0].toFixed(1)},${(height - padY).toFixed(1)} ` +
          coords.map(([x, y]) => `L ${x.toFixed(1)},${y.toFixed(1)}`).join(" ") +
          ` L ${coords[coords.length - 1][0].toFixed(1)},${(height - padY).toFixed(1)} Z`
        : "";

    const isPositive = scaledSeries[scaledSeries.length - 1] >= scaledSeries[0];
    return { linePoints, areaPath, isPositive, minVal, maxVal, width, height };
  }, [scaledSeries]);

  const stats = useMemo(() => {
    const total = instruments.length;
    const gainers = [...instruments].sort((a, b) => b.changePct - a.changePct);
    const decliners = [...instruments].sort((a, b) => a.changePct - b.changePct);
    const advancingCount = instruments.filter((i) => i.changePct >= 0).length;
    return {
      total,
      topGainer: gainers[0],
      weakest: decliners[0],
      advancingCount,
      gainers,
      decliners,
    };
  }, [instruments]);

  const isPositiveActive = activeInstrument.changePct >= 0;

  return (
    <div key={locale} className="space-y-5">
      {/* Investing.com-style Subpage Switcher & Fast Controls */}
      <Card className="border-slate-800/90 bg-[#091227]/95">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {subpageTabs.map((tab) => {
              const active = activeSubpage === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveSubpage(tab.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-sky-500 text-slate-950 shadow-xs"
                      : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-sky-500/40 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[190px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tText("Search ticker or name...")}
                className="w-full rounded-lg border border-slate-700/80 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Region filter"
              value={regionFilter}
              onChange={(e) =>
                setRegionFilter(e.target.value as "ALL" | "US" | "Europe" | "Asia" | "Global")
              }
              className="rounded-lg border border-slate-700/80 bg-[#060e21] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="ALL">ALL</option>
              <option value="US">US</option>
              <option value="Europe">Europe</option>
              <option value="Asia">Asia</option>
              <option value="Global">Global</option>
            </select>

            <button
              type="button"
              onClick={fetchFastMarketQuotes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{tText("Refresh Now")}</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
              <Activity className="h-3 w-3" /> {tText("Auto-Sync Active")} · {lastUpdatedLabel}
            </span>
            <DataSourceTag origin={activeInstrument.dataOrigin ?? "DEMO"} label="Demo" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-sky-400" />
            <span>
              {subpageTabs.find((t) => t.key === activeSubpage)?.label} ({filteredInstruments.length})
            </span>
          </div>
        </div>
      </Card>

      {/* Top Market Breadth KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#091227]/95 p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {tText("TRACKED INSTRUMENTS")}
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-bold text-white">{stats.total}</p>
          <p className="mt-1 text-xs text-slate-400">{tText("Live Yahoo Finance feed")}</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#091227]/95 p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {tText("TOP PERFORMER")}
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-bold text-emerald-400">
            {stats.topGainer?.symbol} +{stats.topGainer?.changePct.toFixed(2)}%
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">{stats.topGainer?.name}</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#091227]/95 p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {tText("SESSION BREADTH")}
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-bold text-sky-300">
            {stats.advancingCount}/{stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-400">{tText("Advancing vs. total")}</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#091227]/95 p-4">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {tText("WEAKEST MOVER")}
          </p>
          <p className="tabular-nums mt-1.5 text-2xl font-bold text-rose-400">
            {stats.weakest?.symbol} {stats.weakest?.changePct.toFixed(2)}%
          </p>
          <p className="mt-1 truncate text-xs text-slate-400">{stats.weakest?.name}</p>
        </div>
      </div>

      {/* Economic Calendar Subpage View */}
      {activeSubpage === "calendar" ? (
        <Card
          title={tText("Economic Calendar")}
          subtitle={tText("Global macroeconomic releases, central bank decisions & forecasts")}
          action={<Badge>{tText("Economic Calendar")}</Badge>}
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#060e21] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">{tText("Country")}</th>
                  <th className="px-4 py-3">{tText("Event")}</th>
                  <th className="px-4 py-3">{tText("Impact")}</th>
                  <th className="px-4 py-3 text-right">{tText("Actual")}</th>
                  <th className="px-4 py-3 text-right">{tText("Forecast")}</th>
                  <th className="px-4 py-3 text-right">{tText("Previous")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {ECONOMIC_CALENDAR_EVENTS.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-900/50">
                    <td className="tabular-nums px-4 py-3 font-medium text-slate-200">{ev.time}</td>
                    <td className="px-4 py-3 font-bold text-sky-300">{ev.country}</td>
                    <td className="px-4 py-3 font-medium text-white">{ev.event}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          ev.impact === "High"
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {ev.impact === "High" ? tText("High Impact") : tText("Medium Impact")}
                      </span>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-emerald-300">
                      {ev.actual}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">{ev.forecast}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-400">{ev.previous}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Main Investing.com-style Chart + Popular Instruments Panel */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card
            title={`${activeInstrument.name} (${activeInstrument.symbol})`}
            subtitle={`${activeInstrument.region} · ${activeInstrument.currency}`}
            className="lg:col-span-2"
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWatchlist(activeInstrument.symbol)}
                  aria-label="Toggle Watchlist"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:border-amber-400/60"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      watchlistSymbols.includes(activeInstrument.symbol.toUpperCase())
                        ? "fill-amber-300 text-amber-300"
                        : "text-slate-400"
                    }`}
                  />
                  <span>{tText("Watchlist")}</span>
                </button>
                <Link
                  href={`/research?q=${encodeURIComponent(activeInstrument.symbol)}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-2.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                >
                  <span>{tText("Research")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            }
          >
            {/* Price & Timeframe Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div className="flex items-baseline gap-3">
                <span className="tabular-nums text-2xl font-bold text-white">
                  {formatPrice(activeInstrument.price)}
                </span>
                <span
                  className={`tabular-nums inline-flex items-center gap-1 text-xs font-semibold ${
                    isPositiveActive ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isPositiveActive ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {activeInstrument.change >= 0 ? "+" : ""}
                  {formatPrice(activeInstrument.change)} ({activeInstrument.changePct >= 0 ? "+" : ""}
                  {activeInstrument.changePct.toFixed(2)}%)
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#060e21] p-1">
                {(["1D", "1W", "1M", "3M", "6M", "1Y", "ALL"] as TimeframeKey[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      timeframe === tf
                        ? "bg-sky-500 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Price Chart */}
            <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#060e21]/90 p-3">
              <svg
                viewBox={`0 0 ${chartSvg.width} ${chartSvg.height}`}
                className="h-56 w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="orbistoneMarketAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={chartSvg.isPositive ? "#34d399" : "#fb7185"}
                      stopOpacity="0.28"
                    />
                    <stop
                      offset="100%"
                      stopColor={chartSvg.isPositive ? "#34d399" : "#fb7185"}
                      stopOpacity="0.0"
                    />
                  </linearGradient>
                </defs>
                <path d={chartSvg.areaPath} fill="url(#orbistoneMarketAreaGrad)" />
                <polyline
                  fill="none"
                  stroke={chartSvg.isPositive ? "#34d399" : "#fb7185"}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartSvg.linePoints}
                />
              </svg>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  {tText("Low")}: <strong className="tabular-nums text-slate-200">{formatPrice(chartSvg.minVal)}</strong>
                </span>
                <span>
                  {tText("Prev. Close")}:{" "}
                  <strong className="tabular-nums text-slate-200">
                    {formatPrice(activeInstrument.prevClose)}
                  </strong>
                </span>
                <span>
                  {tText("High")}: <strong className="tabular-nums text-slate-200">{formatPrice(chartSvg.maxVal)}</strong>
                </span>
              </div>
            </div>
          </Card>

          {/* Investing.com-style Popular / Filtered Instruments Side List */}
          <Card
            title={tText("Popular Instruments")}
            subtitle={`${filteredInstruments.length} ${tText("Instrument")}`}
          >
            <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
              {filteredInstruments.map((inst) => {
                const isSelected = inst.symbol.toUpperCase() === activeInstrument.symbol.toUpperCase();
                const up = inst.changePct >= 0;
                const starred = watchlistSymbols.includes(inst.symbol.toUpperCase());
                return (
                  <div
                    key={inst.symbol}
                    onClick={() => setSelectedSymbol(inst.symbol)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                      isSelected
                        ? "border-sky-500/50 bg-sky-500/15 text-white"
                        : "border-slate-800/80 bg-[#060e21]/85 text-slate-200 hover:border-slate-700 hover:bg-slate-900/70"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(inst.symbol);
                        }}
                        aria-label={`Star ${inst.symbol}`}
                        className="shrink-0"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            starred ? "fill-amber-300 text-amber-300" : "text-slate-500 hover:text-amber-300"
                          }`}
                        />
                      </button>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{inst.symbol}</p>
                        <p className="truncate text-[11px] text-slate-400">{inst.name}</p>
                      </div>
                    </div>

                    <div className="ml-2 text-right">
                      <p className="tabular-nums font-semibold text-white">{formatPrice(inst.price)}</p>
                      <p
                        className={`tabular-nums text-[11px] font-semibold ${
                          up ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {up ? "+" : ""}
                        {inst.changePct.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Full Market Quotes & Screener Table */}
      <Card
        title={tText("All Screened Assets")}
        subtitle={tText("Live Yahoo Finance feed")}
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#060e21] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">{tText("Instrument")}</th>
                <th className="px-4 py-3 text-right">{tText("Last")}</th>
                <th className="px-4 py-3 text-right">{tText("Chg.")}</th>
                <th className="px-4 py-3 text-right">{tText("Chg. %")}</th>
                <th className="px-4 py-3 text-right">{tText("High")}</th>
                <th className="px-4 py-3 text-right">{tText("Low")}</th>
                <th className="px-4 py-3 text-right">{tText("Volume")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredInstruments.map((row) => {
                const up = row.changePct >= 0;
                return (
                  <tr
                    key={row.symbol}
                    onClick={() => {
                      setSelectedSymbol(row.symbol);
                      if (activeSubpage === "calendar") setActiveSubpage("overview");
                    }}
                    className="cursor-pointer transition hover:bg-slate-900/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{row.symbol}</span>
                        <span className="text-slate-400">{row.name}</span>
                      </div>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-white">
                      {formatPrice(row.price)}
                    </td>
                    <td
                      className={`tabular-nums px-4 py-3 text-right font-medium ${
                        up ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {row.change >= 0 ? "+" : ""}
                      {formatPrice(row.change)}
                    </td>
                    <td
                      className={`tabular-nums px-4 py-3 text-right font-semibold ${
                        up ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {row.changePct >= 0 ? "+" : ""}
                      {row.changePct.toFixed(2)}%
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">
                      {formatPrice(row.high)}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">
                      {formatPrice(row.low)}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-300">
                      {row.volumeLabel}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Gainers & Decliners Row */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card title={tText("Session Gainers")}>
          <div className="space-y-2">
            {stats.gainers.slice(0, 4).map((g) => (
              <div
                key={g.symbol}
                onClick={() => setSelectedSymbol(g.symbol)}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800/80 bg-[#060e21]/80 px-3 py-2 text-xs hover:border-emerald-500/40"
              >
                <div>
                  <span className="font-bold text-white">{g.symbol}</span>
                  <span className="ml-2 text-slate-400">{g.name}</span>
                </div>
                <span className="tabular-nums font-semibold text-emerald-400">
                  +{g.changePct.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card title={tText("Session Decliners")}>
          <div className="space-y-2">
            {stats.decliners.slice(0, 4).map((d) => (
              <div
                key={d.symbol}
                onClick={() => setSelectedSymbol(d.symbol)}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800/80 bg-[#060e21]/80 px-3 py-2 text-xs hover:border-rose-500/40"
              >
                <div>
                  <span className="font-bold text-white">{d.symbol}</span>
                  <span className="ml-2 text-slate-400">{d.name}</span>
                </div>
                <span className="tabular-nums font-semibold text-rose-400">
                  {d.changePct.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
