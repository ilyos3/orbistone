"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";

type MainTab = "markets" | "watchlist" | "charts" | "technical" | "news" | "analysis" | "calendar" | "screener" | "tools";
type AssetClass = "stocks" | "crypto" | "commodities" | "indices" | "forex" | "bonds" | "etfs";
type CountryRegion = "All" | "US" | "China" | "Japan" | "South Korea" | "Taiwan" | "India" | "UK" | "Germany" | "France" | "Canada" | "Others";
type ToolSubTab = "currency" | "pip" | "margin" | "profit" | "pivot" | "fibonacci" | "compound" | "position";
type CalendarSubTab = "economic" | "earnings" | "holidays" | "dividends";

interface HeatmapTile {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  assetClass: AssetClass;
  region: CountryRegion;
  price: number;
  changePct: number;
  pe?: number;
  divYield?: number;
  rsi: number;
  weight: number;
}

const CORE_ASSETS: Omit<HeatmapTile, "tvSymbol" | "rsi">[] = [
  { symbol: "NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, pe: 46.2, divYield: 0.03, weight: 20 },
  { symbol: "AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, pe: 34.8, divYield: 0.42, weight: 20 },
  { symbol: "MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, pe: 36.1, divYield: 0.75, weight: 19 },
  { symbol: "005930", name: "Samsung Electronics", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 58400, changePct: 2.45, pe: 11.8, divYield: 2.45, weight: 20 },
  { symbol: "000660", name: "SK Hynix", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 194500, changePct: 4.1, pe: 9.4, divYield: 0.62, weight: 16 },
  { symbol: "7203", name: "Toyota Motor", sector: "Automotive", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, pe: 9.8, divYield: 2.75, weight: 18 },
  { symbol: "2330", name: "TSMC", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1065, changePct: 3.2, pe: 24.6, divYield: 1.35, weight: 20 },
  { symbol: "BTC", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "All", price: 96420, changePct: 3.42, weight: 22 },
  { symbol: "ETH", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "All", price: 3485, changePct: 2.18, weight: 18 },
  { symbol: "USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "All", price: 86.09, changePct: 4.35, weight: 20 },
  { symbol: "XAUUSD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 3635.5, changePct: -0.83, weight: 20 },
  { symbol: "US500", name: "S&P 500", sector: "North America", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, weight: 20 },
  { symbol: "EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Germany", price: 1.0842, changePct: 0.28, weight: 20 },
  { symbol: "US10Y", name: "US 10Y Treasury", sector: "Sovereign", assetClass: "bonds", region: "US", price: 4.24, changePct: -1.16, weight: 20 },
  { symbol: "SPY", name: "SPDR S&P 500 ETF", sector: "Broad Market", assetClass: "etfs", region: "US", price: 738.9, changePct: 0.71, weight: 20 },
];

function buildExpandedUniverse(): HeatmapTile[] {
  const result: HeatmapTile[] = CORE_ASSETS.map((a, idx) => ({
    ...a,
    tvSymbol:
      a.assetClass === "crypto"
        ? `BINANCE:${a.symbol}USDT`
        : a.assetClass === "commodities" || a.assetClass === "bonds"
        ? `TVC:${a.symbol}`
        : a.assetClass === "forex"
        ? `FX:${a.symbol}`
        : `NASDAQ:${a.symbol}`,
    rsi: Math.min(78, Math.max(26, Number((53 + a.changePct * 4.2 + ((idx % 7) - 3)).toFixed(1)))),
  }));

  const stockRegions: Exclude<CountryRegion, "All">[] = [
    "US", "China", "Japan", "South Korea", "Taiwan", "India", "UK", "Germany", "France", "Canada", "Others",
  ];
  const sectors = [
    "Technology", "Financials", "Healthcare", "Consumer Cyclical", "Industrials", "Energy", "Consumer Defensive", "Materials",
  ];

  let seed = 101;
  const nextVal = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (const reg of stockRegions) {
    const prefix = reg.replace(/\s+/g, "").slice(0, 2).toUpperCase();
    for (const sec of sectors) {
      for (let i = 1; i <= 14; i++) {
        const r1 = nextVal();
        const r2 = nextVal();
        result.push({
          symbol: `${prefix}${sec.slice(0, 2).toUpperCase()}${i}`,
          tvSymbol: "NASDAQ:AAPL",
          name: `${reg} ${sec} Corp ${i}`,
          sector: sec,
          assetClass: "stocks",
          region: reg,
          price: Number((18 + r2 * 480).toFixed(2)),
          changePct: Number(((r1 - 0.47) * 8.4).toFixed(2)),
          pe: Number((9 + nextVal() * 42).toFixed(1)),
          divYield: Number((nextVal() * 5.2).toFixed(2)),
          rsi: Number((32 + nextVal() * 44).toFixed(1)),
          weight: i === 1 ? 15 : i <= 4 ? 11 : 7,
        });
      }
    }
  }

  const extras: { ac: AssetClass; secs: string[]; countPerSec: number; tv: string }[] = [
    { ac: "commodities", secs: ["Energy", "Precious Metals", "Industrial Metals", "Agriculture"], countPerSec: 32, tv: "TVC:USOIL" },
    { ac: "crypto", secs: ["Layer 1", "DeFi", "AI & GPU", "Payments"], countPerSec: 22, tv: "BINANCE:BTCUSDT" },
    { ac: "indices", secs: ["Benchmarks"], countPerSec: 60, tv: "AMEX:SPY" },
    { ac: "forex", secs: ["FX Crosses"], countPerSec: 60, tv: "FX:EURUSD" },
    { ac: "bonds", secs: ["Yield Curve"], countPerSec: 48, tv: "TVC:US10Y" },
    { ac: "etfs", secs: ["Sector & Thematic"], countPerSec: 80, tv: "AMEX:SPY" },
  ];

  for (const grp of extras) {
    for (const sec of grp.secs) {
      for (let i = 1; i <= grp.countPerSec; i++) {
        const reg = stockRegions[i % stockRegions.length];
        const r1 = nextVal();
        result.push({
          symbol: `${sec.slice(0, 2).toUpperCase()}${i}`,
          tvSymbol: grp.tv,
          name: `${reg} ${sec} #${i}`,
          sector: sec,
          assetClass: grp.ac,
          region: reg,
          price: Number((15 + nextVal() * 9500).toFixed(2)),
          changePct: Number(((r1 - 0.48) * 6.5).toFixed(2)),
          rsi: Number((34 + nextVal() * 40).toFixed(1)),
          weight: i <= 3 ? 14 : 8,
        });
      }
    }
  }

  return result;
}

const ALL_MARKET_TILES: HeatmapTile[] = buildExpandedUniverse();

const FX_RATES_USD: Record<string, number> = {
  USD: 1, KRW: 1384.5, EUR: 0.9223, JPY: 152.8, GBP: 0.7834, UZS: 12850.0, CNY: 7.241,
};

function getHeatmapColor(changePct: number): string {
  if (changePct >= 3.0) return "bg-[#15803d] hover:bg-[#166534] border-emerald-400/45";
  if (changePct >= 1.5) return "bg-[#16a34a] hover:bg-[#15803d] border-emerald-400/35";
  if (changePct > 0) return "bg-[#1e6f43] hover:bg-[#166534] border-emerald-500/25";
  if (changePct === 0) return "bg-slate-700 hover:bg-slate-600 border-slate-500/30";
  if (changePct > -1.5) return "bg-[#88292f] hover:bg-[#7f1d1d] border-rose-500/25";
  if (changePct > -3.0) return "bg-[#b91c1c] hover:bg-[#991b1b] border-rose-400/35";
  return "bg-[#991b1b] hover:bg-[#7f1d1d] border-rose-400/45";
}

export function MarketsExplorer() {
  const { tText } = useLanguage();
  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [assetClass, setAssetClass] = useState<AssetClass>("stocks");
  const [region, setRegion] = useState<CountryRegion>("All");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>(["NASDAQ:NVDA", "NASDAQ:005930", "BINANCE:BTCUSDT", "TVC:USOIL"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [screenerClass, setScreenerClass] = useState<string>("all");
  const [screenerRegion, setScreenerRegion] = useState<string>("all");
  const [screenerSignal, setScreenerSignal] = useState<string>("all");
  const [calendarSubTab, setCalendarSubTab] = useState<CalendarSubTab>("economic");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");
  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");

  const filteredHeatmapTiles = useMemo(() => {
    return ALL_MARKET_TILES.filter((tile) => {
      if (tile.assetClass !== assetClass) return false;
      if (region !== "All" && tile.region !== region) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return tile.symbol.toLowerCase().includes(q) || tile.name.toLowerCase().includes(q) || tile.sector.toLowerCase().includes(q);
      }
      return true;
    });
  }, [assetClass, region, searchQuery]);

  const sectorGroups = useMemo(() => {
    const groups: Record<string, HeatmapTile[]> = {};
    for (const tile of filteredHeatmapTiles) {
      if (!groups[tile.sector]) groups[tile.sector] = [];
      groups[tile.sector].push(tile);
    }
    return Object.entries(groups);
  }, [filteredHeatmapTiles]);

  const screenerRows = useMemo(() => {
    return ALL_MARKET_TILES.filter((item) => {
      if (screenerClass !== "all" && item.assetClass !== screenerClass) return false;
      if (screenerRegion !== "all" && item.region !== screenerRegion) return false;
      if (screenerSignal === "strong_buy" && item.changePct < 2) return false;
      if (screenerSignal === "buy" && item.changePct <= 0) return false;
      if (screenerSignal === "sell" && item.changePct >= 0) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return item.symbol.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
      }
      return true;
    }).slice(0, 120);
  }, [screenerClass, screenerRegion, screenerSignal, searchQuery]);

  const openBigChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setActiveTab("charts");
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Markets" }, { id: "watchlist", label: "Watchlist" }, { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" }, { id: "news", label: "News" }, { id: "analysis", label: "Analysis" },
    { id: "calendar", label: "Economic Calendar" }, { id: "screener", label: "Stock Screener" }, { id: "tools", label: "Tools" },
  ];

  const assetOptions: { id: AssetClass; label: string }[] = [
    { id: "stocks", label: "Stock Market" }, { id: "crypto", label: "Crypto" }, { id: "commodities", label: "Commodities" },
    { id: "indices", label: "Indices" }, { id: "forex", label: "Forex" }, { id: "bonds", label: "Bonds" }, { id: "etfs", label: "ETFs" },
  ];

  const regionOptions: { id: CountryRegion; label: string }[] = [
    { id: "All", label: "All Regions" }, { id: "US", label: "1. US" }, { id: "China", label: "2. China" },
    { id: "Japan", label: "3. Japan" }, { id: "South Korea", label: "4. South Korea" }, { id: "Taiwan", label: "5. Taiwan" },
    { id: "India", label: "6. India" }, { id: "UK", label: "7. UK" }, { id: "Germany", label: "8. Germany" },
    { id: "France", label: "9. France" }, { id: "Canada", label: "10. Canada" }, { id: "Others", label: "Others" },
  ];

  const convertedFx = ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-2.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === tab.id ? "bg-[#0284c7] text-white" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"}`}
              >
                {tText(tab.label)}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText("Search ticker, name or sector...")}
            className="w-52 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none sm:w-64"
          />
        </div>
      </div>

      {activeTab === "markets" && (
        <div className="space-y-2.5">
          <div className="space-y-2 rounded-xl border border-slate-800/85 bg-[#091227] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{tText("Market")}:</span>
                {assetOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAssetClass(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${assetClass === opt.id ? "bg-emerald-600 text-white" : "border border-slate-800 bg-[#060e21] text-slate-300"}`}
                  >
                    {tText(opt.label)}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-white">
                <span className="rounded bg-[#991b1b] px-1.5 py-0.5">-3%</span>
                <span className="rounded bg-[#b91c1c] px-1.5 py-0.5">-2%</span>
                <span className="rounded bg-[#88292f] px-1.5 py-0.5">-1%</span>
                <span className="rounded bg-slate-700 px-1.5 py-0.5">0%</span>
                <span className="rounded bg-[#1e6f43] px-1.5 py-0.5">+1%</span>
                <span className="rounded bg-[#16a34a] px-1.5 py-0.5">+2%</span>
                <span className="rounded bg-[#15803d] px-1.5 py-0.5">+3%</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1 border-t border-slate-800/70 pt-2">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{tText("Region")}:</span>
              {regionOptions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setRegion(reg.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${region === reg.id ? "bg-sky-600 text-white" : "border border-slate-800 bg-[#060e21] text-slate-300"}`}
                >
                  {tText(reg.label)}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-2.5">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-white">
                {assetOptions.find((a) => a.id === assetClass)?.label} · {regionOptions.find((r) => r.id === region)?.label} ({filteredHeatmapTiles.length})
              </span>
              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-200"
              >
                {groupBySector ? "Grouped by Sector" : "Full Dense Grid"}
              </button>
            </div>
            {groupBySector ? (
              <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
                {sectorGroups.map(([sectorName, tiles]) => (
                  <div key={sectorName} className="rounded-lg border border-slate-800/90 bg-[#081024] p-1.5">
                    <div className="mb-1 flex items-center justify-between px-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-300">{sectorName}</span>
                      <span className="text-[10px] text-slate-500">{tiles.length}</span>
                    </div>
                    <div className="grid auto-rows-[42px] grid-cols-4 gap-0.5 sm:grid-cols-5">
                      {tiles.map((tile, i) => {
                        const isMega = i < 2 && tile.weight >= 18;
                        return (
                          <button
                            key={`${tile.symbol}-${i}`}
                            type="button"
                            onClick={() => openBigChart(tile.tvSymbol)}
                            className={`flex flex-col items-center justify-center rounded-[3px] border px-0.5 text-center leading-none text-white ${isMega ? "col-span-2 row-span-2" : "col-span-1 row-span-1"} ${getHeatmapColor(tile.changePct)}`}
                          >
                            <span className={`max-w-full truncate font-extrabold ${isMega ? "text-sm" : "text-[10px]"}`}>{tile.symbol}</span>
                            <span className={`mt-0.5 font-bold tabular-nums ${isMega ? "text-xs" : "text-[9px]"}`}>{tile.changePct >= 0 ? "+" : ""}{tile.changePct.toFixed(1)}%</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid auto-rows-[44px] grid-cols-4 gap-0.5 sm:grid-cols-8 xl:grid-cols-12">
                {filteredHeatmapTiles.map((tile, i) => (
                  <button
                    key={`${tile.symbol}-${i}`}
                    type="button"
                    onClick={() => openBigChart(tile.tvSymbol)}
                    className={`flex flex-col items-center justify-center rounded-[3px] border px-0.5 text-center leading-none text-white ${getHeatmapColor(tile.changePct)}`}
                  >
                    <span className="max-w-full truncate text-[10px] font-extrabold">{tile.symbol}</span>
                    <span className="mt-0.5 text-[9px] font-bold tabular-nums">{tile.changePct >= 0 ? "+" : ""}{tile.changePct.toFixed(1)}%</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={780} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Saved Watchlist")} ({watchlist.length})</h2>
          <div className="divide-y divide-slate-800 text-xs">
            {watchlist.map((sym) => (
              <div key={sym} className="flex items-center justify-between py-2">
                <button type="button" onClick={() => openBigChart(sym)} className="font-bold text-sky-400 hover:underline">{sym}</button>
                <button
                  type="button"
                  onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))}
                  className="rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "technical" || activeTab === "screener") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">{activeTab === "technical" ? tText("Technical Summary") : tText("Global Screener")}</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <select value={screenerClass} onChange={(e) => setScreenerClass(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200">
                <option value="all">All Classes</option>
                {assetOptions.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
              <select value={screenerRegion} onChange={(e) => setScreenerRegion(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200">
                <option value="all">All Regions</option>
                {regionOptions.filter((r) => r.id !== "All").map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
              <select value={screenerSignal} onChange={(e) => setScreenerSignal(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200">
                <option value="all">All Signals</option>
                <option value="strong_buy">Strong Buy (+2%+)</option>
                <option value="buy">Bullish (&gt;0%)</option>
                <option value="sell">Bearish (&lt;0%)</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr><th className="py-2">Ticker</th><th className="py-2">Name</th><th className="py-2">Region</th><th className="py-2 text-right">Last</th><th className="py-2 text-right">Change %</th><th className="py-2 text-right">RSI (14)</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {screenerRows.map((row, i) => (
                  <tr key={`${row.symbol}-${i}`} onClick={() => openBigChart(row.tvSymbol)} className="cursor-pointer hover:bg-slate-800/50">
                    <td className="py-2 font-bold text-sky-400">{row.symbol}</td>
                    <td className="py-2">{row.name}</td>
                    <td className="py-2 text-slate-400">{row.region}</td>
                    <td className="py-2 text-right font-mono">{row.price.toLocaleString()}</td>
                    <td className={`py-2 text-right font-semibold ${row.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{row.changePct >= 0 ? "+" : ""}{row.changePct.toFixed(2)}%</td>
                    <td className="py-2 text-right font-mono">{row.rsi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {(activeTab === "news" || activeTab === "analysis") && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <h2 className="mb-2 text-sm font-bold text-white">{tText(activeTab === "news" ? "Market News" : "Market Analysis")}</h2>
          <p>Global equities, semiconductors, crude oil, gold, and major FX crosses remain active across US, Asia, and European sessions.</p>
        </Card>
      )}

      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex gap-2">
            {(["economic", "earnings", "dividends", "holidays"] as CalendarSubTab[]).map((c) => (
              <button key={c} type="button" onClick={() => setCalendarSubTab(c)} className={`rounded px-2.5 py-1 font-semibold ${calendarSubTab === c ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300"}`}>{c}</button>
            ))}
          </div>
          <p>Showing {calendarSubTab} schedule for global markets.</p>
        </Card>
      )}

      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(["currency", "pip", "margin", "profit", "pivot", "fibonacci", "compound", "position"] as ToolSubTab[]).map((t) => (
              <button key={t} type="button" onClick={() => setActiveTool(t)} className={`rounded px-2.5 py-1 font-semibold ${activeTool === t ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300"}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={fxAmount} onChange={(e) => setFxAmount(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
            <select value={fxFrom} onChange={(e) => setFxFrom(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <span>→</span>
            <select value={fxTo} onChange={(e) => setFxTo(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <span className="font-bold text-emerald-400">{convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}</span>
          </div>
        </Card>
      )}
    </div>
  );
}
