"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TradingViewPriceChart, type ChartCandlePoint } from "@/components/charts/TradingViewPriceChart";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";
import { Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { SEED_MARKET_INSTRUMENTS } from "@/data/seedMarkets";
import type { AssetClass, MarketInstrument, TimeframeRange } from "@/types/market";

const ASSET_FILTERS: { label: string; value: "all" | AssetClass }[] = [
  { label: "All Assets", value: "all" },
  { label: "Stocks", value: "stock" },
  { label: "Indices", value: "index" },
  { label: "Forex", value: "forex" },
  { label: "Commodities", value: "commodity" },
  { label: "Crypto", value: "crypto" },
];

export function MarketsExplorer() {
  const [assetClass, setAssetClass] = useState<"all" | AssetClass>("all");
  const [query, setQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("SPX");
  const [timeframe, setTimeframe] = useState<TimeframeRange>("1Y");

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

  const chartPoints = useMemo(() => {
    const series =
      activeInstrument.history?.[timeframe] ??
      activeInstrument.history?.["1Y"] ??
      activeInstrument.history?.["1M"] ??
      [];
    return series.map((pt) => ({
      label: pt.timestamp,
      value: pt.price,
    }));
  }, [activeInstrument, timeframe]);

  const formatMoney = (value: number, currency: string) => {
    if (currency === "KRW") {
      return `₩${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    }
    const decimals = currency === "USD" && value < 10 ? 4 : 2;
    return `$${value.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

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
                isSelected ? "text-blue-700 underline" : "text-white hover:text-blue-700"
              }`}
            >
              {row.symbol}
            </span>
            <span className="block text-xs text-slate-500">{row.name}</span>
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
      render: (row) => (
        <span className="font-semibold text-white">
          {formatMoney(row.price, row.currency)}
        </span>
      ),
    },
    {
      key: "change",
      header: "Change",
      align: "right",
      render: (row) => {
        const positive = row.changePercent >= 0;
        return (
          <span
            className={`font-medium ${
              positive ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {positive ? "+" : ""}
            {row.changePercent.toFixed(2)}%
          </span>
        );
      },
    },
    {
      key: "origin",
      header: "Provenance",
      align: "right",
      render: (row) => <DataSourceTag origin={row.dataOrigin} label="Demo" />,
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
          badge={<DataSourceTag origin="DEMO" label="Demo" />}
        />
        <MetricTile
          label="Benchmark Indices"
          value={String(indexCount)}
          subtext="US & Asia-Pacific indices"
          badge={<DataSourceTag origin="DEMO" label="Demo" />}
        />
        <MetricTile
          label="FX & Commodities"
          value={String(fxCommCount)}
          subtext="Spot pairs, gold & crude"
          badge={<DataSourceTag origin="DEMO" label="Demo" />}
        />
        <MetricTile
          label="Digital Assets"
          value={String(cryptoCount)}
          subtext="Major spot pairs"
          badge={<DataSourceTag origin="DEMO" label="Demo" />}
        />
      </div>

      <Card
        title={`${activeInstrument.name} (${activeInstrument.symbol})`}
        subtitle={`${activeInstrument.exchangeOrVenue} · Currency: ${activeInstrument.currency}`}
        action={
          <div className="flex items-center gap-2">
            {(["1M", "1Y"] as TimeframeRange[]).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  timeframe === tf
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-800/85 bg-[#091227]/95 text-slate-300 hover:bg-[#060e21]"
                }`}
              >
                {tf}
              </button>
            ))}
            <DataSourceTag origin={activeInstrument.dataOrigin} asOf={activeInstrument.asOf} />
          </div>
        }
      >
        <div className="mb-4 flex flex-wrap items-baseline gap-4">
          <span className="tabular-nums text-2xl font-semibold text-white">
            {formatMoney(activeInstrument.price, activeInstrument.currency)}
          </span>
          <span
            className={`tabular-nums text-sm font-medium ${
              activeInstrument.changePercent >= 0
                ? "text-emerald-700"
                : "text-rose-700"
            }`}
          >
            {activeInstrument.changePercent >= 0 ? "+" : ""}
            {activeInstrument.changePercent.toFixed(2)}%
          </span>
          {typeof activeInstrument.previousClose === "number" ? (
            <span className="tabular-nums text-xs text-slate-500">
              Prev Close: {formatMoney(activeInstrument.previousClose, activeInstrument.currency)}
            </span>
          ) : null}
        </div>
        <PerformanceChart
          data={chartPoints}
          valuePrefix={activeInstrument.currency === "KRW" ? "₩" : "$"}
          color={activeInstrument.changePercent >= 0 ? "#047857" : "#be123c"}
          height={260}
        />
      </Card>

      <Card
        title="Global Market Instruments"
        subtitle="Click any row to inspect its price trajectory above"
        noPadding
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex flex-wrap gap-1.5">
            {ASSET_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setAssetClass(f.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  assetClass === f.value
                    ? "bg-slate-900 text-white"
                    : "bg-slate-800/80 text-slate-200 hover:bg-slate-200/80"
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
              className="w-full rounded-lg border border-slate-800/85 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#091227]/95 focus:outline-none"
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
