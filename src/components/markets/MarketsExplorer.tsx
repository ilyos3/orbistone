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
  rsi: number;
  weight: number;
}

const ALL_MARKET_TILES: HeatmapTile[] = [
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, rsi: 68.4, weight: 20 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, rsi: 55.2, weight: 20 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, rsi: 56.8, weight: 19 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 184.6, changePct: 3.18, rsi: 65.1, weight: 15 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 214.8, changePct: 2.15, rsi: 61.8, weight: 18 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 342.9, changePct: -2.45, rsi: 43.5, weight: 16 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 182.5, changePct: -0.68, rsi: 48.1, weight: 18 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", assetClass: "stocks", region: "US", price: 598.3, changePct: 2.64, rsi: 63.4, weight: 16 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", assetClass: "stocks", region: "US", price: 246.7, changePct: 1.18, rsi: 57.5, weight: 14 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co.", sector: "Healthcare", assetClass: "stocks", region: "US", price: 812.0, changePct: -1.12, rsi: 46.5, weight: 15 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 121.6, changePct: 3.12, rsi: 64.9, weight: 14 },
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent Holdings", sector: "Communication", assetClass: "stocks", region: "China", price: 418.2, changePct: -1.45, rsi: 45.2, weight: 18 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 89.4, changePct: -2.18, rsi: 42.6, weight: 16 },
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Consumer Cyclical", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, rsi: 58.6, weight: 18 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Technology", assetClass: "stocks", region: "Japan", price: 24650, changePct: 3.45, rsi: 66.8, weight: 14 },
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 58400, changePct: 2.45, rsi: 62.1, weight: 20 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 194500, changePct: 4.1, rsi: 68.9, weight: 16 },
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1065, changePct: 3.2, rsi: 65.4, weight: 20 },
  { symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance Industries", sector: "Energy", assetClass: "stocks", region: "India", price: 1292.4, changePct: 1.45, rsi: 58.1, weight: 18 },
  { symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca plc", sector: "Healthcare", assetClass: "stocks", region: "UK", price: 10640, changePct: 0.72, rsi: 54.5, weight: 18 },
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Technology", assetClass: "stocks", region: "Germany", price: 228.9, changePct: 1.74, rsi: 59.3, weight: 18 },
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH Moët Hennessy", sector: "Consumer Cyclical", assetClass: "stocks", region: "France", price: 618.4, changePct: -0.88, rsi: 47.0, weight: 18 },
  { symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank of Canada", sector: "Financials", assetClass: "stocks", region: "Canada", price: 174.2, changePct: 0.85, rsi: 55.4, weight: 18 },
  { symbol: "ASML", tvSymbol: "NASDAQ:ASML", name: "ASML Holding", sector: "Technology", assetClass: "stocks", region: "Others", price: 684.5, changePct: 2.95, rsi: 64.3, weight: 18 },
  { symbol: "BTC", tvSymbol: "BINANCE:BTCUSDT", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "All", price: 96420, changePct: 3.42, rsi: 66.2, weight: 22 },
  { symbol: "ETH", tvSymbol: "BINANCE:ETHUSDT", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "All", price: 3485, changePct: 2.18, rsi: 61.1, weight: 18 },
  { symbol: "SOL", tvSymbol: "BINANCE:SOLUSDT", name: "Solana", sector: "Layer 1", assetClass: "crypto", region: "All", price: 238.4, changePct: 5.64, rsi: 73.4, weight: 15 },
  { symbol: "USOIL", tvSymbol: "TVC:USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "All", price: 86.09, changePct: 4.35, rsi: 69.8, weight: 20 },
  { symbol: "XAUUSD", tvSymbol: "TVC:GOLD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 3635.5, changePct: -0.83, rsi: 47.6, weight: 20 },
  { symbol: "SPX", tvSymbol: "SP:SPX", name: "S&P 500 Index", sector: "North America", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, rsi: 55.1, weight: 20 },
  { symbol: "NI225", tvSymbol: "TVC:NI225", name: "Nikkei 225", sector: "Asia Pacific", assetClass: "indices", region: "Japan", price: 39420.0, changePct: 1.54, rsi: 59.1, weight: 15 },
  { symbol: "KOSPI", tvSymbol: "KRX:KOSPI", name: "KOSPI Composite", sector: "Asia Pacific", assetClass: "indices", region: "South Korea", price: 2684.4, changePct: 0.81, rsi: 55.3, weight: 14 },
  { symbol: "EURUSD", tvSymbol: "FX:EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Germany", price: 1.0842, changePct: 0.28, rsi: 52.4, weight: 20 },
  { symbol: "USDKRW", tvSymbol: "FX_IDC:USDKRW", name: "USD / KRW", sector: "Asia FX", assetClass: "forex", region: "South Korea", price: 1384.5, changePct: -0.45, rsi: 48.9, weight: 18 },
  { symbol: "US10Y", tvSymbol: "TVC:US10Y", name: "US 10-Year Treasury Yield", sector: "North America", assetClass: "bonds", region: "US", price: 4.24, changePct: -1.16, rsi: 46.2, weight: 20 },
  { symbol: "SPY", tvSymbol: "AMEX:SPY", name: "SPDR S&P 500 ETF", sector: "Broad Market", assetClass: "etfs", region: "US", price: 738.9, changePct: 0.71, rsi: 55.0, weight: 20 },
];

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
  const [showRegionBar, setShowRegionBar] = useState<boolean>(false);
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>(["NASDAQ:NVDA", "KRX:005930", "BINANCE:BTCUSDT", "TVC:USOIL"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [screenerClass, setScreenerClass] = useState<string>("all");
  const [screenerRegion, setScreenerRegion] = useState<string>("all");
  const [screenerSignal, setScreenerSignal] = useState<string>("all");
  const [calendarSubTab, setCalendarSubTab] = useState<CalendarSubTab>("economic");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");

  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");
  const [pipLots, setPipLots] = useState("1.0");
  const [pipPair, setPipPair] = useState("EUR/USD");
  const [marginPositionUsd, setMarginPositionUsd] = useState("50000");
  const [marginLeverage, setMarginLeverage] = useState("100");
  const [profitSide, setProfitSide] = useState<"buy" | "sell">("buy");
  const [profitOpen, setProfitOpen] = useState("1.0800");
  const [profitClose, setProfitClose] = useState("1.0865");
  const [profitUnits, setProfitUnits] = useState("100000");
  const [pivotHigh, setPivotHigh] = useState("152.40");
  const [pivotLow, setPivotLow] = useState("146.10");
  const [pivotClose, setPivotClose] = useState("148.20");
  const [fibHigh, setFibHigh] = useState("155.00");
  const [fibLow, setFibLow] = useState("120.00");
  const [fibTrend, setFibTrend] = useState<"up" | "down">("up");
  const [compInitial, setCompInitial] = useState("10000");
  const [compMonthly, setCompMonthly] = useState("500");
  const [compRate, setCompRate] = useState("10");
  const [compYears, setCompYears] = useState("10");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPct, setRiskPct] = useState("1.5");
  const [entryPrice, setEntryPrice] = useState("100");
  const [stopLoss, setStopLoss] = useState("95");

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
    });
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

  const toolItems: { id: ToolSubTab; label: string }[] = [
    { id: "currency", label: "Currency Converter" }, { id: "pip", label: "Pip Calculator" },
    { id: "margin", label: "Margin Calculator" }, { id: "profit", label: "Profit Calculator" },
    { id: "pivot", label: "Pivot Point" }, { id: "fibonacci", label: "Fibonacci" },
    { id: "compound", label: "Compound Interest" }, { id: "position", label: "Position Size & Risk" },
  ];

  const convertedFx = ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);
  const pipValueUsd = (Number(pipLots) || 0) * (pipPair.includes("JPY") ? 6.54 : 10);
  const requiredMargin = (Number(marginLeverage) || 1) > 0 ? (Number(marginPositionUsd) || 0) / (Number(marginLeverage) || 1) : 0;
  const tradeProfit = ((Number(profitClose) || 0) - (Number(profitOpen) || 0)) * (Number(profitUnits) || 0) * (profitSide === "buy" ? 1 : -1);

  const pH = Number(pivotHigh) || 0, pL = Number(pivotLow) || 0, pC = Number(pivotClose) || 0;
  const pp = (pH + pL + pC) / 3;
  const r1 = 2 * pp - pL, s1 = 2 * pp - pH, r2 = pp + (pH - pL), s2 = pp - (pH - pL), r3 = pH + 2 * (pp - pL), s3 = pL - 2 * (pH - pp);

  const fH = Number(fibHigh) || 0, fL = Number(fibLow) || 0, fDiff = fH - fL;
  const fibLevels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0].map((lvl) => ({
    pct: `${(lvl * 100).toFixed(1)}%`,
    price: fibTrend === "up" ? fH - fDiff * lvl : fL + fDiff * lvl,
  }));

  const futureValue = useMemo(() => {
    const P = Number(compInitial) || 0, PMT = Number(compMonthly) || 0, r = (Number(compRate) || 0) / 100 / 12, n = (Number(compYears) || 0) * 12;
    if (r === 0) return P + PMT * n;
    return P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r);
  }, [compInitial, compMonthly, compRate, compYears]);

  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  return (
    <div className="space-y-2.5">
      <div className="overflow-x-auto rounded-xl border border-slate-800/90 bg-[#091227] p-2 shadow-sm">
        <div className="flex min-w-max items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            {navTabs.map((tab) => (
              <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${activeTab === tab.id ? "bg-[#0284c7] text-white" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"}`}>
                {tText(tab.label)}
              </button>
            ))}
          </div>
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={tText("Search ticker or company...")} className="w-52 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none" />
        </div>
      </div>

      {activeTab === "markets" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/85 bg-[#091227] px-3 py-2">
            <div className="flex flex-wrap items-center gap-1">
              {assetOptions.map((opt) => (
                <button key={opt.id} type="button" onClick={() => setAssetClass(opt.id)} className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${assetClass === opt.id ? "bg-emerald-600 text-white" : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"}`}>
                  {tText(opt.label)}
                </button>
              ))}
              <button type="button" onClick={() => setShowRegionBar((prev) => !prev)} className={`ml-1 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-semibold ${showRegionBar || region !== "All" ? "border-sky-500 bg-sky-600/20 text-sky-300" : "border-slate-700 bg-[#060e21] text-slate-200 hover:border-sky-500"}`}>
                {region === "All" ? "Regions ▾" : `${region} ▾`}
              </button>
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

          {(showRegionBar || region !== "All") && (
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/85 bg-[#091227] px-3 py-2">
              {regionOptions.map((reg) => (
                <button key={reg.id} type="button" onClick={() => setRegion(reg.id)} className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold ${region === reg.id ? "bg-sky-600 text-white" : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"}`}>
                  {tText(reg.label)}
                </button>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-2.5">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-white">{assetOptions.find((a) => a.id === assetClass)?.label} · {regionOptions.find((r) => r.id === region)?.label} ({filteredHeatmapTiles.length})</span>
              <button type="button" onClick={() => setGroupBySector(!groupBySector)} className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-200">{groupBySector ? "Grouped Sectors" : "Dense Grid"}</button>
            </div>
            {groupBySector ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {sectorGroups.map(([sectorName, tiles]) => (
                  <div key={sectorName} className="rounded-lg border border-slate-800/90 bg-[#081024] p-1.5">
                    <div className="mb-1 flex items-center justify-between px-1">
                      <span className="text-[10px] font-extrabold uppercase text-slate-300">{sectorName}</span>
                      <span className="text-[10px] text-slate-500">{tiles.length}</span>
                    </div>
                    <div className="grid auto-rows-[42px] grid-cols-4 gap-0.5">
                      {tiles.map((tile, i) => {
                        const isMega = i < 2 && tile.weight >= 16;
                        return (
                          <button key={`${tile.tvSymbol}-${i}`} type="button" onClick={() => openBigChart(tile.tvSymbol)} title={`${tile.symbol} · ${tile.name}`} className={`flex flex-col items-center justify-center rounded-[3px] border px-0.5 text-center leading-none text-white ${isMega ? "col-span-2 row-span-2" : "col-span-1 row-span-1"} ${getHeatmapColor(tile.changePct)}`}>
                            <span className={`max-w-full truncate font-extrabold ${isMega ? "text-xs" : "text-[10px]"}`}>{tile.symbol}</span>
                            <span className={`mt-0.5 font-bold tabular-nums ${isMega ? "text-[11px]" : "text-[9px]"}`}>{tile.changePct >= 0 ? "+" : ""}{tile.changePct.toFixed(1)}%</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid auto-rows-[44px] grid-cols-4 gap-0.5 sm:grid-cols-8 lg:grid-cols-12">
                {filteredHeatmapTiles.map((tile, i) => (
                  <button key={`${tile.tvSymbol}-${i}`} type="button" onClick={() => openBigChart(tile.tvSymbol)} className={`flex flex-col items-center justify-center rounded-[3px] border px-0.5 text-center leading-none text-white ${getHeatmapColor(tile.changePct)}`}>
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
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Saved Watchlist")} ({watchlist.length})</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((sym) => (
              <div key={sym} className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs">
                <button type="button" onClick={() => openBigChart(sym)} className="font-bold text-sky-400 hover:underline">{sym}</button>
                <button type="button" onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))} className="text-[11px] text-slate-400 hover:text-rose-400">Remove</button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "technical" || activeTab === "screener") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">{activeTab === "technical" ? tText("Technical Summary") : tText("Global Screener")} ({screenerRows.length})</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <select value={screenerClass} onChange={(e) => setScreenerClass(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200"><option value="all">All Classes</option>{assetOptions.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select>
              <select value={screenerRegion} onChange={(e) => setScreenerRegion(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200"><option value="all">All Regions</option>{regionOptions.filter((r) => r.id !== "All").map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
              <select value={screenerSignal} onChange={(e) => setScreenerSignal(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2 py-1 text-slate-200"><option value="all">All Signals</option><option value="strong_buy">Strong Buy (+2%+)</option><option value="buy">Bullish (&gt;0%)</option><option value="sell">Bearish (&lt;0%)</option></select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400"><tr><th className="py-2">Ticker</th><th className="py-2">Company</th><th className="py-2">Region</th><th className="py-2 text-right">Last</th><th className="py-2 text-right">Change %</th><th className="py-2 text-right">RSI (14)</th></tr></thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {screenerRows.map((row, i) => (
                  <tr key={`${row.tvSymbol}-${i}`} onClick={() => openBigChart(row.tvSymbol)} className="cursor-pointer hover:bg-slate-800/50">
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
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200"><h3 className="mb-1 font-bold text-white">Equities & Chips</h3><p className="text-slate-400">NVDA, 000660, 005930, 2330, and ASML lead semiconductor momentum.</p></Card>
          <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200"><h3 className="mb-1 font-bold text-white">Commodities & Energy</h3><p className="text-slate-400">USOIL rises +4.35% while XAUUSD trades near $3,635.50.</p></Card>
          <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200"><h3 className="mb-1 font-bold text-white">FX & Rates</h3><p className="text-slate-400">USDKRW, EURUSD, USDJPY, and US10Y track global rate shifts.</p></Card>
        </div>
      )}

      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex flex-wrap gap-2">
            {(["economic", "earnings", "dividends", "holidays"] as CalendarSubTab[]).map((c) => (
              <button key={c} type="button" onClick={() => setCalendarSubTab(c)} className={`rounded px-3 py-1 font-semibold capitalize ${calendarSubTab === c ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300"}`}>{c}</button>
            ))}
          </div>
          <p className="text-slate-400">Showing {calendarSubTab} events across global markets.</p>
        </Card>
      )}

      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {toolItems.map((t) => (
              <button key={t.id} type="button" onClick={() => setActiveTool(t.id)} className={`rounded px-3 py-1.5 font-semibold ${activeTool === t.id ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300 hover:text-white"}`}>{tText(t.label)}</button>
            ))}
          </div>

          {activeTool === "currency" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input type="number" value={fxAmount} onChange={(e) => setFxAmount(e.target.value)} className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <select value={fxFrom} onChange={(e) => setFxFrom(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
                <span>→</span>
                <select value={fxTo} onChange={(e) => setFxTo(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">{convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}</div>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <select value={pipPair} onChange={(e) => setPipPair(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"><option value="EUR/USD">EUR/USD</option><option value="GBP/USD">GBP/USD</option><option value="USD/JPY">USD/JPY</option></select>
                <input type="number" step="0.1" value={pipLots} onChange={(e) => setPipLots(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">${pipValueUsd.toFixed(2)} per pip</div>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <input type="number" value={marginPositionUsd} onChange={(e) => setMarginPositionUsd(e.target.value)} className="w-36 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={marginLeverage} onChange={(e) => setMarginLeverage(e.target.value)} className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-sky-400">Required Margin: ${requiredMargin.toFixed(2)}</div>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <select value={profitSide} onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"><option value="buy">Buy</option><option value="sell">Sell</option></select>
                <input type="number" step="0.0001" value={profitOpen} onChange={(e) => setProfitOpen(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" step="0.0001" value={profitClose} onChange={(e) => setProfitClose(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={profitUnits} onChange={(e) => setProfitUnits(e.target.value)} className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">P&amp;L: {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)}</div>
            </div>
          )}

          {activeTool === "pivot" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input type="number" value={pivotHigh} onChange={(e) => setPivotHigh(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={pivotLow} onChange={(e) => setPivotLow(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={pivotClose} onChange={(e) => setPivotClose(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-3 text-center font-mono">
                <div><span className="text-rose-400">S3 </span>{s3.toFixed(2)}</div>
                <div><span className="text-rose-400">S2 </span>{s2.toFixed(2)}</div>
                <div><span className="text-rose-400">S1 </span>{s1.toFixed(2)}</div>
                <div><span className="text-sky-400">PP </span>{pp.toFixed(2)}</div>
                <div><span className="text-emerald-400">R1 </span>{r1.toFixed(2)}</div>
                <div><span className="text-emerald-400">R2 </span>{r2.toFixed(2)}</div>
                <div><span className="text-emerald-400">R3 </span>{r3.toFixed(2)}</div>
              </div>
            </div>
          )}

          {activeTool === "fibonacci" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input type="number" value={fibHigh} onChange={(e) => setFibHigh(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={fibLow} onChange={(e) => setFibLow(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <select value={fibTrend} onChange={(e) => setFibTrend(e.target.value as "up" | "down")} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"><option value="up">Uptrend</option><option value="down">Downtrend</option></select>
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-3 text-center font-mono">
                {fibLevels.map((f) => <div key={f.pct}><div className="text-slate-400">{f.pct}</div><div className="text-sky-400">{f.price.toFixed(2)}</div></div>)}
              </div>
            </div>
          )}

          {activeTool === "compound" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input type="number" value={compInitial} onChange={(e) => setCompInitial(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={compMonthly} onChange={(e) => setCompMonthly(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={compRate} onChange={(e) => setCompRate(e.target.value)} className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={compYears} onChange={(e) => setCompYears(e.target.value)} className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">Future Value: ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
            </div>
          )}

          {activeTool === "position" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input type="number" value={accountSize} onChange={(e) => setAccountSize(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" step="0.1" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
                <input type="number" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
              </div>
              <div className="rounded border border-slate-800 bg-[#060e21] p-3 font-bold text-emerald-400">Risk: ${riskDollars.toFixed(2)} · Size: {positionShares} shares</div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
