"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";

type MainTab =
  | "markets"
  | "watchlist"
  | "charts"
  | "technical"
  | "news"
  | "analysis"
  | "calendar"
  | "screener"
  | "tools";

type AssetClass = "stocks" | "crypto" | "commodities" | "indices" | "forex";
type MarketRegion = "US" | "Asia" | "Europe" | "Japan" | "Global";

interface HeatmapTile {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  assetClass: AssetClass;
  region: MarketRegion;
  price: number;
  changePct: number;
  weight: number; // relative market cap / size weight
}

const MARKET_TILES: HeatmapTile[] = [
  // US Stocks
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, weight: 18 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, weight: 18 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, weight: 16 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer", assetClass: "stocks", region: "US", price: 214.8, changePct: 2.15, weight: 13 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 182.5, changePct: -0.68, weight: 12 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", assetClass: "stocks", region: "US", price: 598.3, changePct: 2.64, weight: 11 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer", assetClass: "stocks", region: "US", price: 342.9, changePct: -2.45, weight: 10 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", assetClass: "stocks", region: "US", price: 246.7, changePct: 1.18, weight: 9 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc.", sector: "Financials", assetClass: "stocks", region: "US", price: 312.4, changePct: 0.44, weight: 8 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth", sector: "Healthcare", assetClass: "stocks", region: "US", price: 589.1, changePct: -1.32, weight: 8 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil", sector: "Energy", assetClass: "stocks", region: "US", price: 121.6, changePct: 3.12, weight: 8 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly", sector: "Healthcare", assetClass: "stocks", region: "US", price: 812.0, changePct: -0.35, weight: 9 },

  // Asia Stocks (Korea, China, Taiwan, India)
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 58400, changePct: 2.45, weight: 18 },
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 1065, changePct: 3.2, weight: 18 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Semiconductors", assetClass: "stocks", region: "Asia", price: 194500, changePct: 4.1, weight: 14 },
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent Holdings", sector: "Tech & Gaming", assetClass: "stocks", region: "Asia", price: 418.2, changePct: -1.45, weight: 15 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "E-Commerce", assetClass: "stocks", region: "Asia", price: 89.4, changePct: -2.18, weight: 13 },
  { symbol: "035420", tvSymbol: "KRX:035420", name: "NAVER Corp.", sector: "Internet", assetClass: "stocks", region: "Asia", price: 204500, changePct: 0.85, weight: 9 },
  { symbol: "373220", tvSymbol: "KRX:373220", name: "LG Energy Solution", sector: "Batteries", assetClass: "stocks", region: "Asia", price: 412000, changePct: -0.92, weight: 10 },
  { symbol: "1211", tvSymbol: "HKEX:1211", name: "BYD Co. Ltd", sector: "EV & Auto", assetClass: "stocks", region: "Asia", price: 276.8, changePct: 1.92, weight: 11 },

  // Japan Stocks
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Automotive", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, weight: 18 },
  { symbol: "6758", tvSymbol: "TSE:6758", name: "Sony Group", sector: "Electronics", assetClass: "stocks", region: "Japan", price: 3120, changePct: 2.38, weight: 15 },
  { symbol: "8306", tvSymbol: "TSE:8306", name: "Mitsubishi UFJ", sector: "Financials", assetClass: "stocks", region: "Japan", price: 1842, changePct: 1.12, weight: 14 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Semiconductors", assetClass: "stocks", region: "Japan", price: 24650, changePct: 3.45, weight: 14 },
  { symbol: "9984", tvSymbol: "TSE:9984", name: "SoftBank Group", sector: "Tech Investing", assetClass: "stocks", region: "Japan", price: 9480, changePct: -1.78, weight: 13 },
  { symbol: "6861", tvSymbol: "TSE:6861", name: "Keyence Corp.", sector: "Automation", assetClass: "stocks", region: "Japan", price: 66800, changePct: 0.52, weight: 12 },
  { symbol: "7974", tvSymbol: "TSE:7974", name: "Nintendo Co.", sector: "Gaming", assetClass: "stocks", region: "Japan", price: 8640, changePct: -0.45, weight: 10 },

  // Europe Stocks
  { symbol: "ASML", tvSymbol: "EURONEXT:ASML", name: "ASML Holding", sector: "Semiconductors", assetClass: "stocks", region: "Europe", price: 684.5, changePct: 2.95, weight: 18 },
  { symbol: "NOVO-B", tvSymbol: "OMXCOP:NOVO_B", name: "Novo Nordisk", sector: "Healthcare", assetClass: "stocks", region: "Europe", price: 762.0, changePct: -1.64, weight: 17 },
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH Moët Hennessy", sector: "Luxury", assetClass: "stocks", region: "Europe", price: 618.4, changePct: -0.88, weight: 15 },
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Software", assetClass: "stocks", region: "Europe", price: 228.9, changePct: 1.74, weight: 15 },
  { symbol: "SIE", tvSymbol: "XETR:SIE", name: "Siemens AG", sector: "Industrials", assetClass: "stocks", region: "Europe", price: 189.2, changePct: 0.92, weight: 12 },
  { symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "Energy", assetClass: "stocks", region: "Europe", price: 2610, changePct: 2.15, weight: 12 },
  { symbol: "HSBA", tvSymbol: "LSE:HSBA", name: "HSBC Holdings", sector: "Financials", assetClass: "stocks", region: "Europe", price: 742, changePct: 0.65, weight: 11 },

  // Crypto
  { symbol: "BTC", tvSymbol: "BINANCE:BTCUSDT", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 96420, changePct: 3.42, weight: 28 },
  { symbol: "ETH", tvSymbol: "BINANCE:ETHUSDT", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "Global", price: 3485, changePct: 2.18, weight: 18 },
  { symbol: "SOL", tvSymbol: "BINANCE:SOLUSDT", name: "Solana", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 238.4, changePct: 5.64, weight: 14 },
  { symbol: "XRP", tvSymbol: "BINANCE:XRPUSDT", name: "Ripple XRP", sector: "Payments", assetClass: "crypto", region: "Global", price: 1.48, changePct: -1.85, weight: 12 },
  { symbol: "BNB", tvSymbol: "BINANCE:BNBUSDT", name: "BNB Chain", sector: "Exchange", assetClass: "crypto", region: "Global", price: 654.2, changePct: 0.78, weight: 11 },
  { symbol: "ADA", tvSymbol: "BINANCE:ADAUSDT", name: "Cardano", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 1.04, changePct: -2.4, weight: 9 },
  { symbol: "AVAX", tvSymbol: "BINANCE:AVAXUSDT", name: "Avalanche", sector: "Layer 1", assetClass: "crypto", region: "Global", price: 44.8, changePct: 1.95, weight: 8 },

  // Commodities
  { symbol: "USOIL", tvSymbol: "TVC:USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "Global", price: 86.09, changePct: 4.35, weight: 22 },
  { symbol: "UKOIL", tvSymbol: "TVC:UKOIL", name: "Brent Crude Oil", sector: "Energy", assetClass: "commodities", region: "Global", price: 94.43, changePct: 4.41, weight: 20 },
  { symbol: "XAUUSD", tvSymbol: "OANDA:XAUUSD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "Global", price: 3635.5, changePct: -0.83, weight: 22 },
  { symbol: "XAGUSD", tvSymbol: "OANDA:XAGUSD", name: "Silver Spot", sector: "Precious Metals", assetClass: "commodities", region: "Global", price: 41.25, changePct: -1.15, weight: 12 },
  { symbol: "NATGAS", tvSymbol: "TVC:NATGAS", name: "Natural Gas", sector: "Energy", assetClass: "commodities", region: "Global", price: 3.18, changePct: 2.65, weight: 12 },
  { symbol: "HG1!", tvSymbol: "COMEX:HG1!", name: "Copper Futures", sector: "Industrial Metals", assetClass: "commodities", region: "Global", price: 4.48, changePct: 1.12, weight: 12 },

  // Indices
  { symbol: "US500", tvSymbol: "FOREXCOM:SPXUSD", name: "S&P 500", sector: "US Benchmark", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, weight: 22 },
  { symbol: "USTECH", tvSymbol: "FOREXCOM:NSXUSD", name: "Nasdaq 100", sector: "US Tech", assetClass: "indices", region: "US", price: 27404.1, changePct: 1.25, weight: 20 },
  { symbol: "US30", tvSymbol: "FOREXCOM:DJI", name: "Dow Jones 30", sector: "US Blue Chip", assetClass: "indices", region: "US", price: 50993.9, changePct: 0.34, weight: 16 },
  { symbol: "KOSPI", tvSymbol: "KRX:KOSPI", name: "KOSPI Composite", sector: "South Korea", assetClass: "indices", region: "Asia", price: 2684.4, changePct: 0.81, weight: 14 },
  { symbol: "NI225", tvSymbol: "TVC:NI225", name: "Nikkei 225", sector: "Japan", assetClass: "indices", region: "Japan", price: 39420.0, changePct: 1.54, weight: 15 },
  { symbol: "DEU40", tvSymbol: "XETR:DAX", name: "DAX 40", sector: "Europe", assetClass: "indices", region: "Europe", price: 20185.5, changePct: -0.42, weight: 13 },

  // Forex
  { symbol: "EURUSD", tvSymbol: "FX:EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Europe", price: 1.0842, changePct: 0.28, weight: 24 },
  { symbol: "USDKRW", tvSymbol: "FX_IDC:USDKRW", name: "USD / KRW", sector: "Asia FX", assetClass: "forex", region: "Asia", price: 1384.5, changePct: -0.45, weight: 22 },
  { symbol: "USDJPY", tvSymbol: "FX:USDJPY", name: "USD / JPY", sector: "Asia FX", assetClass: "forex", region: "Japan", price: 152.8, changePct: 0.62, weight: 22 },
  { symbol: "GBPUSD", tvSymbol: "FX:GBPUSD", name: "GBP / USD", sector: "Majors", assetClass: "forex", region: "Europe", price: 1.2765, changePct: 0.19, weight: 16 },
  { symbol: "DXY", tvSymbol: "TVC:DXY", name: "US Dollar Index", sector: "Index", assetClass: "forex", region: "US", price: 105.4, changePct: -0.31, weight: 16 },
];

const NEWS_ITEMS = [
  { id: 1, title: "Crude Oil WTI surges over 4% as supply tightens across key shipping corridors", source: "Orbistone Wire", time: "14m ago", tag: "Commodities" },
  { id: 2, title: "Semiconductor rally lifts Nasdaq, KOSPI, and Nikkei 225 on strong AI chip demand", source: "Global Markets Desk", time: "38m ago", tag: "Equities" },
  { id: 3, title: "Bitcoin holds above $96,000 as institutional ETF inflows remain steady", source: "Digital Assets", time: "1h ago", tag: "Crypto" },
  { id: 4, title: "European equities trade mixed ahead of ECB rate commentary and PMI prints", source: "Frankfurt Bureau", time: "2h ago", tag: "Europe" },
];

const CALENDAR_EVENTS = [
  { time: "09:30 EST", country: "US", event: "Initial Jobless Claims", actual: "214K", forecast: "220K", impact: "High" },
  { time: "10:30 EST", country: "US", event: "EIA Crude Oil Inventories", actual: "-3.1M", forecast: "-1.2M", impact: "High" },
  { time: "19:50 EST", country: "JP", event: "Japan GDP Quarterly Final", actual: "0.3%", forecast: "0.3%", impact: "Medium" },
  { time: "20:00 EST", country: "KR", event: "South Korea Trade Balance", actual: "$4.8B", forecast: "$4.2B", impact: "Medium" },
];

function getHeatmapColor(changePct: number): string {
  if (changePct >= 3.0) return "bg-[#15803d] hover:bg-[#166534] border-emerald-400/40";
  if (changePct >= 1.5) return "bg-[#16a34a] hover:bg-[#15803d] border-emerald-400/30";
  if (changePct > 0) return "bg-[#1e6f43] hover:bg-[#166534] border-emerald-500/25";
  if (changePct === 0) return "bg-slate-700 hover:bg-slate-600 border-slate-500/30";
  if (changePct > -1.5) return "bg-[#88292f] hover:bg-[#7f1d1d] border-rose-500/25";
  if (changePct > -3.0) return "bg-[#b91c1c] hover:bg-[#991b1b] border-rose-400/30";
  return "bg-[#991b1b] hover:bg-[#7f1d1d] border-rose-400/40";
}

export function MarketsExplorer() {
  const { tText } = useLanguage();

  // Single unified sub-navigation state
  const [activeTab, setActiveTab] = useState<MainTab>("markets");

  // Finviz heatmap filters
  const [assetClass, setAssetClass] = useState<AssetClass>("stocks");
  const [region, setRegion] = useState<MarketRegion>("US");

  // Selected chart symbol
  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "NASDAQ:AAPL",
    "KRX:005930",
    "BINANCE:BTCUSDT",
    "TVC:USOIL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");

  // Tools calculator state
  const [entryPrice, setEntryPrice] = useState("100");
  const [stopLoss, setStopLoss] = useState("95");
  const [accountSize, setAccountSize] = useState("10000");
  const [riskPct, setRiskPct] = useState("1.5");

  const filteredHeatmapTiles = useMemo(() => {
    return MARKET_TILES.filter((tile) => {
      if (tile.assetClass !== assetClass) return false;
      if (assetClass === "stocks" || assetClass === "indices" || assetClass === "forex") {
        if (region !== "Global" && tile.region !== region) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tile.symbol.toLowerCase().includes(q) ||
          tile.name.toLowerCase().includes(q) ||
          tile.sector.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [assetClass, region, searchQuery]);

  const openBigChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setActiveTab("charts");
  };

  const toggleWatchlist = (tvSymbol: string) => {
    setWatchlist((prev) =>
      prev.includes(tvSymbol) ? prev.filter((s) => s !== tvSymbol) : [...prev, tvSymbol]
    );
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Markets" },
    { id: "watchlist", label: "Watchlist" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
    { id: "tools", label: "Tools" },
  ];

  const assetOptions: { id: AssetClass; label: string }[] = [
    { id: "stocks", label: "Stock Market" },
    { id: "crypto", label: "Crypto" },
    { id: "commodities", label: "Commodities" },
    { id: "indices", label: "Indices" },
    { id: "forex", label: "Forex" },
  ];

  const regionOptions: { id: MarketRegion; label: string }[] = [
    { id: "US", label: "US Market" },
    { id: "Asia", label: "Asia" },
    { id: "Europe", label: "Europe" },
    { id: "Japan", label: "Japan" },
    { id: "Global", label: "All Regions" },
  ];

  // Position size calculation for Tools tab
  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  return (
    <div className="space-y-4">
      {/* SINGLE MAIN SUB-PAGE BAR (with Tools & News) */}
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#0284c7] text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  {tText(tab.label)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tText("Search ticker or name...")}
              className="w-48 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* 1. MARKETS TAB -> FINVIZ GREEN & RED MARKET HEATMAP */}
      {activeTab === "markets" && (
        <div className="space-y-3">
          {/* Asset Class & Regional Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/85 bg-[#091227] p-3">
            {/* Asset Class Switcher */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {tText("Market")}:
              </span>
              {assetOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setAssetClass(opt.id);
                    if (opt.id === "crypto" || opt.id === "commodities") {
                      setRegion("Global");
                    } else if (region === "Global") {
                      setRegion("US");
                    }
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    assetClass === opt.id
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tText(opt.label)}
                </button>
              ))}
            </div>

            {/* Region Switcher (US, Asia, Europe, Japan, Global) */}
            {(assetClass === "stocks" || assetClass === "indices" || assetClass === "forex") && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {tText("Region")}:
                </span>
                {regionOptions.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setRegion(reg.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      region === reg.id
                        ? "bg-sky-600 text-white"
                        : "border border-slate-800 bg-[#060e21] text-slate-300 hover:border-slate-700 hover:text-white"
                    }`}
                  >
                    {tText(reg.label)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Finviz-Style Green & Red Market Map */}
          <div className="rounded-xl border border-slate-800 bg-[#060d1f] p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  {assetOptions.find((a) => a.id === assetClass)?.label} —{" "}
                  {regionOptions.find((r) => r.id === region)?.label} {tText("Heatmap")}
                </span>
                <span className="text-xs text-slate-400">
                  ({tText("Click any block to open full-screen chart")})
                </span>
              </div>

              {/* Finviz Color Legend */}
              <div className="flex items-center gap-1 text-[10px] font-bold text-white">
                <span className="rounded bg-[#991b1b] px-2 py-0.5">-3%</span>
                <span className="rounded bg-[#b91c1c] px-2 py-0.5">-2%</span>
                <span className="rounded bg-[#88292f] px-2 py-0.5">-1%</span>
                <span className="rounded bg-slate-700 px-2 py-0.5">0%</span>
                <span className="rounded bg-[#1e6f43] px-2 py-0.5">+1%</span>
                <span className="rounded bg-[#16a34a] px-2 py-0.5">+2%</span>
                <span className="rounded bg-[#15803d] px-2 py-0.5">+3%</span>
              </div>
            </div>

            {filteredHeatmapTiles.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400">
                {tText("No instruments match the selected filter.")}
              </div>
            ) : (
              <div className="grid auto-rows-[96px] grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-6">
                {filteredHeatmapTiles.map((tile) => {
                  const isLarge = tile.weight >= 17;
                  const isMedium = tile.weight >= 13 && tile.weight < 17;
                  const spanClass = isLarge
                    ? "col-span-2 row-span-2"
                    : isMedium
                    ? "col-span-2 row-span-1"
                    : "col-span-1 row-span-1";

                  return (
                    <button
                      key={tile.tvSymbol}
                      type="button"
                      onClick={() => openBigChart(tile.tvSymbol)}
                      className={`group relative flex flex-col items-center justify-center rounded-md border p-2 text-center text-white transition-transform duration-150 hover:z-10 hover:scale-[1.015] ${spanClass} ${getHeatmapColor(
                        tile.changePct
                      )}`}
                    >
                      <span className="text-[10px] font-medium uppercase tracking-wider text-white/75">
                        {tile.sector}
                      </span>
                      <span
                        className={`font-extrabold tracking-tight ${
                          isLarge ? "text-xl sm:text-2xl" : "text-sm sm:text-base"
                        }`}
                      >
                        {tile.symbol}
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          isLarge ? "text-base" : "text-xs"
                        }`}
                      >
                        {tile.changePct >= 0 ? "+" : ""}
                        {tile.changePct.toFixed(2)}%
                      </span>
                      <span className="mt-0.5 truncate text-[10px] text-white/80 max-w-full">
                        {tile.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CHARTS TAB -> ONLY ONE BIG CLEAN CHART (NO SIDEBAR, NO EXTRA CLUTTER) */}
      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {/* 3. WATCHLIST TAB */}
      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">{tText("Saved Watchlist")}</h2>
            <span className="text-xs text-slate-400">
              {watchlist.length} {tText("Instruments")}
            </span>
          </div>
          <div className="divide-y divide-slate-800">
            {MARKET_TILES.map((item) => {
              const saved = watchlist.includes(item.tvSymbol);
              return (
                <div
                  key={item.tvSymbol}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => openBigChart(item.tvSymbol)}
                    className="flex items-center gap-3 text-left hover:text-sky-400"
                  >
                    <span className="font-bold text-white">{item.symbol}</span>
                    <span className="text-slate-400">{item.name}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {item.region}
                    </span>
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-slate-200">{item.price.toLocaleString()}</span>
                    <span
                      className={`w-16 text-right font-semibold ${
                        item.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {item.changePct >= 0 ? "+" : ""}
                      {item.changePct.toFixed(2)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(item.tvSymbol)}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                        saved
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {saved ? "★ Saved" : "☆ Watch"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* 4. TECHNICAL TAB */}
      {activeTab === "technical" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("Technical Summary Signals")}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MARKET_TILES.slice(0, 12).map((t) => {
              const signal =
                t.changePct >= 2
                  ? "Strong Buy"
                  : t.changePct > 0
                  ? "Buy"
                  : t.changePct <= -2
                  ? "Strong Sell"
                  : "Sell";
              const isBull = t.changePct > 0;
              return (
                <button
                  key={t.tvSymbol}
                  type="button"
                  onClick={() => openBigChart(t.tvSymbol)}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#060e21] p-3 text-left hover:border-sky-500/50"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{t.symbol}</div>
                    <div className="text-[11px] text-slate-400">{t.name}</div>
                  </div>
                  <span
                    className={`rounded px-2 py-1 text-[11px] font-bold ${
                      isBull
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-rose-500/15 text-rose-400"
                    }`}
                  >
                    {signal}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* 5. NEWS TAB */}
      {activeTab === "news" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Market News Feed")}</h2>
          <div className="space-y-3">
            {NEWS_ITEMS.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-slate-800 bg-[#060e21] p-3.5"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-semibold text-sky-300">
                    {n.tag}
                  </span>
                  <span>{n.source}</span>
                  <span>•</span>
                  <span>{n.time}</span>
                </div>
                <p className="text-sm font-medium text-slate-100">{n.title}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. ANALYSIS TAB */}
      {activeTab === "analysis" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-2 text-sm font-bold text-white">{tText("Cross-Asset Market Analysis")}</h2>
          <p className="text-xs leading-relaxed text-slate-300">
            Semiconductor and AI infrastructure equities continue to lead global equity breadth across US, Korean, and Taiwanese benchmarks, while crude oil momentum reflects tightening physical balances. Use the Markets heatmap to spot sector rotation and click any ticker to launch the full-screen chart.
          </p>
        </Card>
      )}

      {/* 7. ECONOMIC CALENDAR TAB */}
      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Economic Calendar")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Time</th>
                  <th className="py-2">Region</th>
                  <th className="py-2">Event</th>
                  <th className="py-2">Actual</th>
                  <th className="py-2">Forecast</th>
                  <th className="py-2">Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {CALENDAR_EVENTS.map((ev, i) => (
                  <tr key={i}>
                    <td className="py-2.5 font-mono text-slate-400">{ev.time}</td>
                    <td className="py-2.5 font-bold">{ev.country}</td>
                    <td className="py-2.5">{ev.event}</td>
                    <td className="py-2.5 font-semibold text-emerald-400">{ev.actual}</td>
                    <td className="py-2.5 text-slate-400">{ev.forecast}</td>
                    <td className="py-2.5">
                      <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {ev.impact}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 8. STOCK SCREENER TAB */}
      {activeTab === "screener" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("Global Multi-Asset Screener")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Name</th>
                  <th className="py-2">Class</th>
                  <th className="py-2">Region</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {MARKET_TILES.map((row) => (
                  <tr
                    key={row.tvSymbol}
                    onClick={() => openBigChart(row.tvSymbol)}
                    className="cursor-pointer hover:bg-slate-800/50"
                  >
                    <td className="py-2.5 font-bold text-sky-400">{row.symbol}</td>
                    <td className="py-2.5">{row.name}</td>
                    <td className="py-2.5 capitalize text-slate-400">{row.assetClass}</td>
                    <td className="py-2.5 text-slate-400">{row.region}</td>
                    <td className="py-2.5 text-right font-mono">{row.price.toLocaleString()}</td>
                    <td
                      className={`py-2.5 text-right font-semibold ${
                        row.changePct >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {row.changePct >= 0 ? "+" : ""}
                      {row.changePct.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* 9. TOOLS TAB */}
      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("Position Size & Risk Calculator")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Account Balance ($)</label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Risk per Trade (%)</label>
              <input
                type="number"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Entry Price ($)</label>
              <input
                type="number"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Stop Loss ($)</label>
              <input
                type="number"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-6 rounded-lg border border-slate-800 bg-[#060e21] p-3 text-xs">
            <div>
              <span className="text-slate-400">Max Dollar Risk: </span>
              <span className="font-bold text-rose-400">${riskDollars.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-slate-400">Recommended Position Size: </span>
              <span className="font-bold text-emerald-400">{positionShares} shares/units</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
