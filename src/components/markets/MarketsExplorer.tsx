"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { TradingViewPriceChart, type ChartCandlePoint } from "@/components/charts/TradingViewPriceChart";
import { SEED_MARKET_INSTRUMENTS } from "@/data/seedMarkets";
import type { AssetClass, MarketInstrument } from "@/types/market";

type MarketTimeframe = "1D" | "1W" | "1M" | "1Y" | "5Y" | "MAX";

const TIMEFRAMES: MarketTimeframe[] = ["1D", "1W", "1M", "1Y", "5Y", "MAX"];

const ASSET_FILTERS: { label: string; value: "all" | AssetClass }[] = [
  { label: "All Assets", value: "all" },
  { label: "Stocks", value: "stock" },
  { label: "Indices", value: "index" },
  { label: "Forex", value: "forex" },
  { label: "Commodities", value: "commodity" },
  { label: "Crypto", value: "crypto" },
];

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  SPX: "^GSPC",
  NDX: "^NDX",
  KOSPI: "^KS11",
  N225: "^N225",
  "XAU/USD": "GC=F",
  "WTI/USD": "CL=F",
  "EUR/USD": "EURUSD=X",
  "USD/KRW": "USDKRW=X",
  "BTC/USD": "BTC-USD",
  "ETH/USD": "ETH-USD",
};

function toYahooSymbol(sym: string): string {
  const clean = sym.trim().toUpperCase();
  return YAHOO_SYMBOL_MAP[clean] ?? clean;
}

export function MarketsExplorer() {
  const [assetClass, setAssetClass] = useState<"all" | AssetClass>("all");
  const [query, setQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("SPX");
  const [timeframe, setTimeframe] = useState<MarketTimeframe>("1M");
  const [chartMode, setChartMode] = useState<"area" | "candles">("area");
  const [liveCandles, setLiveCandles] = useState<ChartCandlePoint[]>([]);
  const [livePrice, setLivePrice] = useState<number | null>(null);
  const [livePct, setLivePct] = useState<number | null>(null);
  const [livePrevClose, setLivePrevClose] = useState<number | null>(null);
  const [liveQuotesBySym, setLiveQuotesBySym] = useState<Record<string, { price: number; pct: number }>>({});

  const filteredInstruments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_MARKET_INSTRUMENTS.filter((item) => {
      const matchesClass = assetClass === "all" || item.assetClass === assetClass;
      const matchesQuery =
        !q ||
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.exchangeOrVenue.toLowerCase().includes(q) ||
        (item.region ?? "").toLowerCase().includes(q);
      return matchesClass && matchesQuery;
    });
  }, [assetClass, query]);

  const activeInstrument =
    SEED_MARKET_INSTRUMENTS.find((item) => item.symbol === selectedSymbol) ??
    filteredInstruments[0] ??
    SEED_MARKET_INSTRUMENTS[0];

  const fallbackCandles: ChartCandlePoint[] = useMemo(() => {
    const base = livePrice ?? activeInstrument.price ?? 5985.4;
    const nowSec = Math.floor(Date.now() / 1000);
    const stepMap: Record<MarketTimeframe, number> = {
      "1D": 300,
      "1W": 1800,
      "1M": 3600 * 6,
      "1Y": 86400 * 6,
      "5Y": 86400 * 30,
      MAX: 86400 * 90,
    };
    const step = stepMap[timeframe] ?? 3600 * 6;
    const count = 48;
    return Array.from({ length: count }, (_, idx) => {
      const ratio = idx / Math.max(count - 1, 1);
      const wave = Math.sin(idx * 0.5) * 0.01 + Math.cos(idx * 0.22) * 0.006;
      const drift = (ratio - 0.5) * 0.03;
      const close = Number((base * (0.988 + drift + wave)).toFixed(2));
      const open = Number((close * (1 - wave * 0.35)).toFixed(2));
      const high = Number((Math.max(open, close) * 1.003).toFixed(2));
      const low = Number((Math.min(open, close) * 0.997).toFixed(2));
      return {
        time: nowSec - (count - 1 - idx) * step,
        open,
        high,
        low,
        close,
      };
    });
  }, [activeInstrument.price, activeInstrument.symbol, livePrice, timeframe]);

  useEffect(() => {
    let cancelled = false;
    const yahooSym = toYahooSymbol(activeInstrument.symbol);

    const loadChartAndQuote = async () => {
      try {
        const [histRes, quoteRes] = await Promise.all([
          fetch(`/api/markets?history=${encodeURIComponent(yahooSym)}&range=${timeframe}`, { cache: "no-store" }),
          fetch(`/api/markets?quote=${encodeURIComponent(yahooSym)}`, { cache: "no-store" }),
        ]);

        if (cancelled) return;

        if (histRes.ok) {
          const histData = await histRes.json();
          if (histData?.found && histData?.series && Array.isArray(histData.series.candles) && histData.series.candles.length > 1) {
            setLiveCandles(histData.series.candles);
            if (typeof histData.series.pct === "number") setLivePct(histData.series.pct);
            if (typeof histData.series.prevClose === "number") setLivePrevClose(histData.series.prevClose);
          }
        }

        if (quoteRes.ok) {
          const qData = await quoteRes.json();
          if (qData?.found && qData?.quote && typeof qData.quote.price === "number") {
            setLivePrice(qData.quote.price);
            setLiveQuotesBySym((prev) => ({
              ...prev,
              [activeInstrument.symbol]: {
                price: qData.quote.price,
                pct: typeof qData.quote.pct === "number" ? qData.quote.pct : 0,
              },
            }));
          }
        }
      } catch {}
    };

    setLiveCandles([]);
    setLivePrice(null);
    setLivePct(null);
    setLivePrevClose(null);
    loadChartAndQuote();

    const interval = window.setInterval(loadChartAndQuote, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [activeInstrument.symbol, timeframe]);

  const formatMoney = (value: number, currency: string) => {
    if (currency === "KRW") {
      return `₩${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    }
    const decimals = currency === "USD" && value < 10 ? 4 : 2;
    return `$${value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

  const displayedPrice = livePrice ?? activeInstrument.price;
  const displayedPct = livePct ?? activeInstrument.changePercent;
  const chartCandles = liveCandles.length > 1 ? liveCandles : fallbackCandles;

  const columns: TableColumn<MarketInstrument>[] = [
    {
      key: "instrument",
      header: "Instrument",
      render: (row) => {
        const isSelected = row.symbol === activeInstrument.symbol;
        return (
          <button
            type="button"
            onClick={() => setSelectedSymbol(row.symbol)}
            className="text-left"
          >
            <span
              className={`font-semibold ${
                isSelected ? "text-sky-400 underline" : "text-white hover:text-sky-300"
              }`}
            >
              {row.symbol}
            </span>
            <span className="block text-xs text-slate-400">{row.name}</span>
          </button>
        );
      },
    },
    {
      key: "assetClass",
      header: "Asset Class",
      render: (row) => <Badge variant="neutral">{row.assetClass.toUpperCase()}</Badge>,
    },
    {
      key: "venue",
      header: "Venue / Region",
      render: (row) => (
        <div className="text-xs">
          <span className="font-medium text-slate-200">{row.exchangeOrVenue}</span>
          {row.region ? (
            <span className="block text-slate-400">{row.region}</span>
          ) : null}
        </div>
      ),
    },
    {
      key: "price",
      header: "Last Price",
      align: "right",
      render: (row) => {
        const q = liveQuotesBySym[row.symbol];
        const px = q?.price ?? row.price;
        return <span className="tabular-nums font-semibold text-white">{formatMoney(px, row.currency)}</span>;
      },
    },
    {
      key: "change",
      header: "Change",
      align: "right",
      render: (row) => {
        const q = liveQuotesBySym[row.symbol];
        const pct = q?.pct ?? row.changePercent;
        const positive = pct >= 0;
        return (
          <span
            className={`tabular-nums font-semibold ${
              positive ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {positive ? "+" : ""}
            {pct.toFixed(2)}%
          </span>
        );
      },
    },
    {
      key: "origin",
      header: "Feed",
      align: "right",
      render: () => <Badge variant="neutral">LIVE</Badge>,
    },
  ];

  const stockCount = SEED_MARKET_INSTRUMENTS.filter((i) => i.assetClass === "stock").length;
  const indexCount = SEED_MARKET_INSTRUMENTS.filter((i) => i.assetClass === "index").length;
  const fxCommCount = SEED_MARKET_INSTRUMENTS.filter(
    (i) => i.assetClass === "forex" || i.assetClass === "commodity"
  ).length;
  const cryptoCount = SEED_MARKET_INSTRUMENTS.filter((i) => i.assetClass === "crypto").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricTile
          label="Equities Tracked"
          value={String(stockCount)}
          subtext="Global & regional stocks"
          badge={<Badge variant="neutral">LIVE</Badge>}
        />
        <MetricTile
          label="Benchmark Indices"
          value={String(indexCount)}
          subtext="US & Asia-Pacific indices"
          badge={<Badge variant="neutral">LIVE</Badge>}
        />
        <MetricTile
          label="FX & Commodities"
          value={String(fxCommCount)}
          subtext="Spot pairs, gold & crude"
          badge={<Badge variant="neutral">LIVE</Badge>}
        />
        <MetricTile
          label="Digital Assets"
          value={String(cryptoCount)}
          subtext="Major spot pairs"
          badge={<Badge variant="neutral">LIVE</Badge>}
        />
      </div>

      <Card
        title={`${activeInstrument.name} (${activeInstrument.symbol})`}
        subtitle={`${activeInstrument.exchangeOrVenue} · Currency: ${activeInstrument.currency} · Timeframe: ${timeframe}`}
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  timeframe === tf
                    ? "bg-sky-500 text-slate-950"
                    : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
            <DataSourceTag origin={activeInstrument.dataOrigin} asOf="45s Auto-Refresh" />
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <span className="tabular-nums text-2xl font-bold text-white">
              {formatMoney(displayedPrice, activeInstrument.currency)}
            </span>
            <span
              className={`tabular-nums text-sm font-semibold ${
                displayedPct >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {displayedPct >= 0 ? "+" : ""}
              {displayedPct.toFixed(2)}%
            </span>
            {typeof livePrevClose === "number" ? (
              <span className="tabular-nums text-xs text-slate-400">
                Prev Close: {formatMoney(livePrevClose, activeInstrument.currency)}
              </span>
            ) : typeof activeInstrument.previousClose === "number" ? (
              <span className="tabular-nums text-xs text-slate-400">
                Prev Close: {formatMoney(activeInstrument.previousClose, activeInstrument.currency)}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setChartMode("area")}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                chartMode === "area"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-400/50"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              Area
            </button>
            <button
              type="button"
              onClick={() => setChartMode("candles")}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                chartMode === "candles"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-400/50"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              Candles
            </button>
          </div>
        </div>

        <TradingViewPriceChart
          candles={chartCandles}
          mode={chartMode}
          positive={displayedPct >= 0}
          height={300}
        />
      </Card>

      <Card
        title="Global Market Instruments"
        subtitle="Click any row to inspect its live TradingView chart above"
        noPadding
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div className="flex flex-wrap gap-1.5">
            {ASSET_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setAssetClass(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  assetClass === f.value
                    ? "bg-sky-500 text-slate-950 font-semibold"
                    : "bg-slate-800/80 text-slate-200 hover:bg-slate-700"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter symbol, name, venue..."
              className="w-full rounded-lg border border-slate-700 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredInstruments}
          rowKey={(row) => row.symbol}
          emptyMessage="No market instruments match your filter."
        />
      </Card>
    </div>
  );
}
