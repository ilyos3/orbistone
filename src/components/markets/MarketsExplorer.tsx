"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";

type MainTab = "markets" | "watchlist" | "charts" | "technical" | "news" | "analysis" | "calendar" | "screener" | "tools";
type AssetClass = "stocks" | "indices" | "commodities" | "crypto" | "forex" | "etfs" | "bonds";
type CountryRegion = "All" | "US" | "China" | "Japan" | "South Korea" | "Taiwan" | "India" | "UK" | "Germany" | "France" | "Canada" | "Others";
type ToolSubTab = "currency" | "pip" | "margin" | "profit" | "pivot" | "fibonacci" | "compound" | "position";
type CalendarSubTab = "economic" | "earnings" | "holidays" | "dividends";

interface MarketTile {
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

const MARKET_DATA: MarketTile[] = [
  // 1. US
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 148.2, changePct: 3.85, rsi: 68.4, weight: 20 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 236.4, changePct: 1.42, rsi: 55.2, weight: 20 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 442.1, changePct: 0.95, rsi: 56.8, weight: 19 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc.", sector: "Technology", assetClass: "stocks", region: "US", price: 184.6, changePct: 3.18, rsi: 65.1, weight: 15 },
  { symbol: "ORCL", tvSymbol: "NYSE:ORCL", name: "Oracle Corp.", sector: "Technology", assetClass: "stocks", region: "US", price: 188.4, changePct: 2.12, rsi: 61.3, weight: 13 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "Advanced Micro Devices", sector: "Technology", assetClass: "stocks", region: "US", price: 142.8, changePct: -1.88, rsi: 44.2, weight: 12 },
  { symbol: "PLTR", tvSymbol: "NASDAQ:PLTR", name: "Palantir Technologies", sector: "Technology", assetClass: "stocks", region: "US", price: 66.8, changePct: 4.92, rsi: 72.1, weight: 11 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 214.8, changePct: 2.15, rsi: 61.8, weight: 18 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 342.9, changePct: -2.45, rsi: 43.5, weight: 16 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot Inc.", sector: "Consumer Cyclical", assetClass: "stocks", region: "US", price: 416.5, changePct: -0.94, rsi: 48.2, weight: 12 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 182.5, changePct: -0.68, rsi: 48.1, weight: 18 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", assetClass: "stocks", region: "US", price: 598.3, changePct: 2.64, rsi: 63.4, weight: 16 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix Inc.", sector: "Communication", assetClass: "stocks", region: "US", price: 892.0, changePct: 2.34, rsi: 62.0, weight: 12 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", assetClass: "stocks", region: "US", price: 246.7, changePct: 1.18, rsi: 57.5, weight: 15 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc.", sector: "Financials", assetClass: "stocks", region: "US", price: 312.4, changePct: 0.44, rsi: 53.9, weight: 13 },
  { symbol: "GS", tvSymbol: "NYSE:GS", name: "Goldman Sachs", sector: "Financials", assetClass: "stocks", region: "US", price: 598.0, changePct: 2.28, rsi: 61.7, weight: 12 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co.", sector: "Healthcare", assetClass: "stocks", region: "US", price: 812.0, changePct: -1.12, rsi: 46.5, weight: 15 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth Group", sector: "Healthcare", assetClass: "stocks", region: "US", price: 589.1, changePct: -1.65, rsi: 44.1, weight: 14 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 121.6, changePct: 3.12, rsi: 64.9, weight: 15 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron Corp.", sector: "Energy", assetClass: "stocks", region: "US", price: 162.4, changePct: 1.38, rsi: 58.2, weight: 12 },
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart Inc.", sector: "Consumer Defensive", assetClass: "stocks", region: "US", price: 91.4, changePct: 1.05, rsi: 56.5, weight: 14 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar Inc.", sector: "Industrials", assetClass: "stocks", region: "US", price: 398.7, changePct: 1.29, rsi: 57.6, weight: 12 },

  // 2. China
  { symbol: "0700", tvSymbol: "HKEX:700", name: "Tencent Holdings", sector: "Communication", assetClass: "stocks", region: "China", price: 418.2, changePct: -1.45, rsi: 45.2, weight: 18 },
  { symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 89.4, changePct: -2.18, rsi: 42.6, weight: 16 },
  { symbol: "1211", tvSymbol: "HKEX:1211", name: "BYD Co. Ltd", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 276.8, changePct: 1.92, rsi: 59.8, weight: 14 },
  { symbol: "1810", tvSymbol: "HKEX:1810", name: "Xiaomi Corp.", sector: "Technology", assetClass: "stocks", region: "China", price: 28.4, changePct: 3.45, rsi: 66.4, weight: 13 },
  { symbol: "PDD", tvSymbol: "NASDAQ:PDD", name: "PDD Holdings", sector: "Consumer Cyclical", assetClass: "stocks", region: "China", price: 114.2, changePct: 1.28, rsi: 56.7, weight: 12 },
  { symbol: "300750", tvSymbol: "SZSE:300750", name: "CATL", sector: "Industrials", assetClass: "stocks", region: "China", price: 264.5, changePct: 2.35, rsi: 61.5, weight: 13 },

  // 3. Japan
  { symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Consumer Cyclical", assetClass: "stocks", region: "Japan", price: 2745, changePct: 1.65, rsi: 58.6, weight: 18 },
  { symbol: "6758", tvSymbol: "TSE:6758", name: "Sony Group", sector: "Technology", assetClass: "stocks", region: "Japan", price: 3120, changePct: 2.38, rsi: 61.9, weight: 15 },
  { symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Technology", assetClass: "stocks", region: "Japan", price: 24650, changePct: 3.45, rsi: 66.8, weight: 15 },
  { symbol: "8306", tvSymbol: "TSE:8306", name: "Mitsubishi UFJ", sector: "Financials", assetClass: "stocks", region: "Japan", price: 1842, changePct: 1.12, rsi: 56.9, weight: 13 },
  { symbol: "6501", tvSymbol: "TSE:6501", name: "Hitachi Ltd.", sector: "Industrials", assetClass: "stocks", region: "Japan", price: 3890, changePct: 2.84, rsi: 63.7, weight: 13 },

  // 4. South Korea
  { symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 58400, changePct: 2.45, rsi: 62.1, weight: 20 },
  { symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Technology", assetClass: "stocks", region: "South Korea", price: 194500, changePct: 4.1, rsi: 68.9, weight: 17 },
  { symbol: "005380", tvSymbol: "KRX:005380", name: "Hyundai Motor", sector: "Consumer Cyclical", assetClass: "stocks", region: "South Korea", price: 218500, changePct: 1.35, rsi: 57.6, weight: 13 },
  { symbol: "373220", tvSymbol: "KRX:373220", name: "LG Energy Solution", sector: "Industrials", assetClass: "stocks", region: "South Korea", price: 412000, changePct: -0.92, rsi: 47.4, weight: 12 },
  { symbol: "105560", tvSymbol: "KRX:105560", name: "KB Financial Group", sector: "Financials", assetClass: "stocks", region: "South Korea", price: 89400, changePct: 2.12, rsi: 60.8, weight: 11 },

  // 5. Taiwan
  { symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1065, changePct: 3.2, rsi: 65.4, weight: 20 },
  { symbol: "2317", tvSymbol: "TWSE:2317", name: "Hon Hai (Foxconn)", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 212.5, changePct: 1.68, rsi: 58.9, weight: 14 },
  { symbol: "2454", tvSymbol: "TWSE:2454", name: "MediaTek Inc.", sector: "Technology", assetClass: "stocks", region: "Taiwan", price: 1310, changePct: 2.12, rsi: 60.6, weight: 13 },

  // 6. India
  { symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance Industries", sector: "Energy", assetClass: "stocks", region: "India", price: 1292.4, changePct: 1.45, rsi: 58.1, weight: 18 },
  { symbol: "TCS", tvSymbol: "NSE:TCS", name: "Tata Consultancy", sector: "Technology", assetClass: "stocks", region: "India", price: 4268.0, changePct: 1.82, rsi: 59.6, weight: 16 },
  { symbol: "HDFCBANK", tvSymbol: "NSE:HDFCBANK", name: "HDFC Bank Ltd.", sector: "Financials", assetClass: "stocks", region: "India", price: 1794.5, changePct: 0.94, rsi: 55.8, weight: 14 },

  // 7. UK
  { symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca plc", sector: "Healthcare", assetClass: "stocks", region: "UK", price: 10640, changePct: 0.72, rsi: 54.5, weight: 18 },
  { symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "Energy", assetClass: "stocks", region: "UK", price: 2610, changePct: 2.15, rsi: 60.9, weight: 16 },
  { symbol: "HSBA", tvSymbol: "LSE:HSBA", name: "HSBC Holdings", sector: "Financials", assetClass: "stocks", region: "UK", price: 742, changePct: 0.65, rsi: 54.1, weight: 14 },

  // 8. Germany
  { symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Technology", assetClass: "stocks", region: "Germany", price: 228.9, changePct: 1.74, rsi: 59.3, weight: 18 },
  { symbol: "SIE", tvSymbol: "XETR:SIE", name: "Siemens AG", sector: "Industrials", assetClass: "stocks", region: "Germany", price: 189.2, changePct: 0.92, rsi: 55.6, weight: 15 },
  { symbol: "ALV", tvSymbol: "XETR:ALV", name: "Allianz SE", sector: "Financials", assetClass: "stocks", region: "Germany", price: 296.5, changePct: 0.84, rsi: 55.1, weight: 13 },

  // 9. France
  { symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH Moët Hennessy", sector: "Consumer Cyclical", assetClass: "stocks", region: "France", price: 618.4, changePct: -0.88, rsi: 47.0, weight: 18 },
  { symbol: "OR", tvSymbol: "EURONEXT:OR", name: "L'Oréal S.A.", sector: "Consumer Defensive", assetClass: "stocks", region: "France", price: 342.6, changePct: -1.18, rsi: 45.8, weight: 14 },
  { symbol: "TTE", tvSymbol: "EURONEXT:TTE", name: "TotalEnergies SE", sector: "Energy", assetClass: "stocks", region: "France", price: 56.8, changePct: 1.95, rsi: 59.9, weight: 13 },

  // 10. Canada
  { symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank of Canada", sector: "Financials", assetClass: "stocks", region: "Canada", price: 174.2, changePct: 0.85, rsi: 55.4, weight: 18 },
  { symbol: "SHOP", tvSymbol: "NASDAQ:SHOP", name: "Shopify Inc.", sector: "Technology", assetClass: "stocks", region: "Canada", price: 140.89, changePct: 2.94, rsi: 64.2, weight: 15 },
  { symbol: "ENB", tvSymbol: "TSX:ENB", name: "Enbridge Inc.", sector: "Energy", assetClass: "stocks", region: "Canada", price: 59.8, changePct: 1.45, rsi: 58.0, weight: 13 },

  // 11. Others
  { symbol: "ASML", tvSymbol: "NASDAQ:ASML", name: "ASML Holding (NL)", sector: "Technology", assetClass: "stocks", region: "Others", price: 684.5, changePct: 2.95, rsi: 64.3, weight: 18 },
  { symbol: "NOVO-B", tvSymbol: "OMXCOP:NOVO_B", name: "Novo Nordisk (DK)", sector: "Healthcare", assetClass: "stocks", region: "Others", price: 762.0, changePct: -1.64, rsi: 44.5, weight: 17 },
  { symbol: "NESN", tvSymbol: "SIX:NESN", name: "Nestlé S.A. (CH)", sector: "Consumer Defensive", assetClass: "stocks", region: "Others", price: 78.4, changePct: -0.52, rsi: 48.3, weight: 14 },
  { symbol: "BHP", tvSymbol: "ASX:BHP", name: "BHP Group (AU)", sector: "Materials", assetClass: "stocks", region: "Others", price: 41.2, changePct: 1.18, rsi: 56.5, weight: 14 },

  // Other Asset Classes
  { symbol: "SPX", tvSymbol: "SP:SPX", name: "S&P 500 Index", sector: "North America", assetClass: "indices", region: "US", price: 7397.4, changePct: 0.72, rsi: 55.1, weight: 20 },
  { symbol: "NDX", tvSymbol: "NASDAQ:NDX", name: "Nasdaq 100", sector: "North America", assetClass: "indices", region: "US", price: 27404.1, changePct: 1.25, rsi: 58.2, weight: 18 },
  { symbol: "NI225", tvSymbol: "TVC:NI225", name: "Nikkei 225", sector: "Asia Pacific", assetClass: "indices", region: "Japan", price: 39420.0, changePct: 1.54, rsi: 59.1, weight: 16 },
  { symbol: "KOSPI", tvSymbol: "KRX:KOSPI", name: "KOSPI Composite", sector: "Asia Pacific", assetClass: "indices", region: "South Korea", price: 2684.4, changePct: 0.81, rsi: 55.3, weight: 15 },
  { symbol: "DAX", tvSymbol: "XETR:DAX", name: "DAX 40", sector: "Europe", assetClass: "indices", region: "Germany", price: 20185.5, changePct: -0.42, rsi: 49.4, weight: 14 },
  { symbol: "USOIL", tvSymbol: "TVC:USOIL", name: "Crude Oil WTI", sector: "Energy", assetClass: "commodities", region: "All", price: 86.09, changePct: 4.35, rsi: 69.8, weight: 20 },
  { symbol: "UKOIL", tvSymbol: "TVC:UKOIL", name: "Brent Crude Oil", sector: "Energy", assetClass: "commodities", region: "All", price: 94.43, changePct: 4.41, rsi: 70.1, weight: 18 },
  { symbol: "XAUUSD", tvSymbol: "TVC:GOLD", name: "Gold Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 3635.5, changePct: -0.83, rsi: 47.6, weight: 20 },
  { symbol: "XAGUSD", tvSymbol: "TVC:SILVER", name: "Silver Spot", sector: "Precious Metals", assetClass: "commodities", region: "All", price: 41.25, changePct: -1.15, rsi: 46.1, weight: 14 },
  { symbol: "BTC", tvSymbol: "BINANCE:BTCUSDT", name: "Bitcoin", sector: "Layer 1", assetClass: "crypto", region: "All", price: 96420, changePct: 3.42, rsi: 66.2, weight: 22 },
  { symbol: "ETH", tvSymbol: "BINANCE:ETHUSDT", name: "Ethereum", sector: "Smart Contracts", assetClass: "crypto", region: "All", price: 3485, changePct: 2.18, rsi: 61.1, weight: 18 },
  { symbol: "SOL", tvSymbol: "BINANCE:SOLUSDT", name: "Solana", sector: "Layer 1", assetClass: "crypto", region: "All", price: 238.4, changePct: 5.64, rsi: 73.4, weight: 15 },
  { symbol: "EURUSD", tvSymbol: "FX:EURUSD", name: "EUR / USD", sector: "Majors", assetClass: "forex", region: "Germany", price: 1.0842, changePct: 0.28, rsi: 52.4, weight: 20 },
  { symbol: "USDKRW", tvSymbol: "FX_IDC:USDKRW", name: "USD / KRW", sector: "Asia FX", assetClass: "forex", region: "South Korea", price: 1384.5, changePct: -0.45, rsi: 48.9, weight: 18 },
  { symbol: "USDJPY", tvSymbol: "FX:USDJPY", name: "USD / JPY", sector: "Asia FX", assetClass: "forex", region: "Japan", price: 152.8, changePct: 0.62, rsi: 54.6, weight: 18 },
  { symbol: "SPY", tvSymbol: "AMEX:SPY", name: "SPDR S&P 500 ETF", sector: "Broad Market", assetClass: "etfs", region: "US", price: 738.9, changePct: 0.71, rsi: 55.0, weight: 20 },
  { symbol: "QQQ", tvSymbol: "NASDAQ:QQQ", name: "Invesco QQQ Trust", sector: "Technology", assetClass: "etfs", region: "US", price: 518.4, changePct: 1.24, rsi: 58.1, weight: 18 },
  { symbol: "EWY", tvSymbol: "AMEX:EWY", name: "iShares MSCI South Korea", sector: "Country ETFs", assetClass: "etfs", region: "South Korea", price: 62.4, changePct: 1.84, rsi: 59.4, weight: 14 },
  { symbol: "US10Y", tvSymbol: "TVC:US10Y", name: "US 10-Year Treasury", sector: "Sovereign", assetClass: "bonds", region: "US", price: 4.24, changePct: -1.16, rsi: 46.2, weight: 20 },
  { symbol: "KR10Y", tvSymbol: "TVC:KR10Y", name: "Korea 10-Year Bond", sector: "Sovereign", assetClass: "bonds", region: "South Korea", price: 2.98, changePct: -0.67, rsi: 48.2, weight: 15 },
];

const FX_RATES_USD: Record<string, number> = { USD: 1, KRW: 1384.5, EUR: 0.9223, JPY: 152.8, GBP: 0.7834, UZS: 12850.0, CNY: 7.241 };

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
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [hoverClass, setHoverClass] = useState<AssetClass>("stocks");
  const [hoverRegion, setHoverRegion] = useState<CountryRegion>("All");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>(["NASDAQ:NVDA", "KRX:005930", "BINANCE:BTCUSDT", "TVC:USOIL"]);
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarSubTab, setCalendarSubTab] = useState<CalendarSubTab>("economic");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");
  const [fxAmount, setFxAmount] = useState("1000");
  const [fxFrom, setFxFrom] = useState("USD");
  const [fxTo, setFxTo] = useState("KRW");

  const assetOptions: { id: AssetClass; label: string }[] = [
    { id: "stocks", label: "Stocks" },
    { id: "indices", label: "Indices" },
    { id: "commodities", label: "Commodities" },
    { id: "crypto", label: "Cryptocurrency" },
    { id: "forex", label: "Currencies" },
    { id: "etfs", label: "ETFs" },
    { id: "bonds", label: "Bonds" },
  ];

  const regionOptions: { id: CountryRegion; label: string }[] = [
    { id: "All", label: "All Regions" },
    { id: "US", label: "1. United States" },
    { id: "China", label: "2. China" },
    { id: "Japan", label: "3. Japan" },
    { id: "South Korea", label: "4. South Korea" },
    { id: "Taiwan", label: "5. Taiwan" },
    { id: "India", label: "6. India" },
    { id: "UK", label: "7. United Kingdom" },
    { id: "Germany", label: "8. Germany" },
    { id: "France", label: "9. France" },
    { id: "Canada", label: "10. Canada" },
    { id: "Others", label: "Others (Global)" },
  ];

  const menuPreviewItems = useMemo(() => {
    return MARKET_DATA.filter((m) => m.assetClass === hoverClass && (hoverRegion === "All" || m.region === hoverRegion));
  }, [hoverClass, hoverRegion]);

  const filteredHeatmapTiles = useMemo(() => {
    return MARKET_DATA.filter((tile) => {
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
    const groups: Record<string, MarketTile[]> = {};
    for (const tile of filteredHeatmapTiles) {
      if (!groups[tile.sector]) groups[tile.sector] = [];
      groups[tile.sector].push(tile);
    }
    return Object.entries(groups);
  }, [filteredHeatmapTiles]);

  const openBigChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setMenuOpen(false);
    setActiveTab("charts");
  };

  const applyCategoryAndRegion = (ac: AssetClass, reg: CountryRegion) => {
    setAssetClass(ac);
    setRegion(reg);
    setActiveTab("markets");
    setMenuOpen(false);
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "watchlist", label: "My Watchlist" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "tools", label: "Tools" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
  ];

  const convertedFx = ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);

  return (
    <div className="relative space-y-2.5">
      {/* Investing.com Style Top Bar with Cascading Vertical 3-Column Markets Menu */}
      <div className="rounded-xl border border-slate-800/90 bg-[#091227] p-2 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setHoverClass(assetClass);
                setHoverRegion(region);
                setMenuOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                menuOpen || activeTab === "markets" ? "bg-[#0284c7] text-white" : "text-slate-200 hover:bg-slate-800"
              }`}
            >
              <span>{tText("Markets")}</span>
              <span className="text-[10px]">{menuOpen ? "▲" : "▼"}</span>
            </button>

            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.id ? "bg-slate-800 text-sky-400" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                }`}
              >
                {tText(tab.label)}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tText("Search ticker or company...")}
            className="w-52 rounded-lg border border-slate-800 bg-[#060e21] px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* 3-Column Vertical Cascading Mega-Dropdown (Exact Investing.com Structure) */}
      {menuOpen && (
        <div className="absolute left-0 top-12 z-50 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-slate-700 bg-[#0b152e] shadow-2xl md:grid-cols-3">
          {/* Column 1: Vertical Asset Classes */}
          <div className="border-b border-slate-800 bg-[#081024] py-2 md:border-b-0 md:border-r">
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Asset Classes</div>
            {assetOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onMouseEnter={() => setHoverClass(opt.id)}
                onClick={() => applyCategoryAndRegion(opt.id, hoverRegion)}
                className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-semibold transition ${
                  hoverClass === opt.id ? "bg-sky-600/20 text-sky-300" : "text-slate-200 hover:bg-slate-800/70"
                }`}
              >
                <span>{tText(opt.label)}</span>
                <span className="text-[10px] text-slate-400">›</span>
              </button>
            ))}
          </div>

          {/* Column 2: Vertical 10 Countries / Regions */}
          <div className="max-h-80 overflow-y-auto border-b border-slate-800 bg-[#0b152e] py-2 md:border-b-0 md:border-r">
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">10 Regions + Global</div>
            {regionOptions.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onMouseEnter={() => setHoverRegion(reg.id)}
                onClick={() => applyCategoryAndRegion(hoverClass, reg.id)}
                className={`flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs font-medium transition ${
                  hoverRegion === reg.id ? "bg-emerald-600/20 font-bold text-emerald-300" : "text-slate-300 hover:bg-slate-800/70"
                }`}
              >
                <span>{tText(reg.label)}</span>
                <span className="text-[10px] text-slate-400">›</span>
              </button>
            ))}
          </div>

          {/* Column 3: Vertical Real Company Tickers */}
          <div className="max-h-80 overflow-y-auto bg-[#0e1a38] py-2">
            <div className="flex items-center justify-between px-3 pb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Real Tickers ({menuPreviewItems.length})</span>
              <button
                type="button"
                onClick={() => applyCategoryAndRegion(hoverClass, hoverRegion)}
                className="text-[10px] font-bold text-sky-400 hover:underline"
              >
                Open Map →
              </button>
            </div>
            {menuPreviewItems.length === 0 ? (
              <div className="px-3.5 py-4 text-xs text-slate-400">No tickers in this filter.</div>
            ) : (
              menuPreviewItems.map((item) => (
                <button
                  key={item.tvSymbol}
                  type="button"
                  onClick={() => openBigChart(item.tvSymbol)}
                  className="flex w-full items-center justify-between px-3.5 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800"
                >
                  <span className="truncate pr-2">
                    <strong className="text-white">{item.symbol}</strong> · {item.name}
                  </span>
                  <span className={`shrink-0 font-mono text-[11px] font-semibold ${item.changePct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {item.changePct >= 0 ? "+" : ""}{item.changePct.toFixed(2)}%
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Finviz-Style Map View */}
      {activeTab === "markets" && (
        <div className="rounded-xl border border-slate-800 bg-[#050b1a] p-2.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">
                {assetOptions.find((a) => a.id === assetClass)?.label} · {regionOptions.find((r) => r.id === region)?.label} ({filteredHeatmapTiles.length})
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="rounded border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:bg-sky-500/20"
              >
                Change Region / Market ▾
              </button>
              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-200"
              >
                {groupBySector ? "Grouped Sectors" : "Dense Grid"}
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
                        <button
                          key={`${tile.tvSymbol}-${i}`}
                          type="button"
                          onClick={() => openBigChart(tile.tvSymbol)}
                          title={`${tile.symbol} · ${tile.name}`}
                          className={`flex flex-col items-center justify-center rounded-[3px] border px-0.5 text-center leading-none text-white transition hover:brightness-110 ${isMega ? "col-span-2 row-span-2" : "col-span-1 row-span-1"} ${getHeatmapColor(tile.changePct)}`}
                        >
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
                <button
                  key={`${tile.tvSymbol}-${i}`}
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
      )}

      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">{tText("My Watchlist")} ({watchlist.length})</h2>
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
          <h2 className="mb-3 text-sm font-bold text-white">{activeTab === "technical" ? tText("Technical Summary") : tText("Stock Screener")} ({MARKET_DATA.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr><th className="py-2">Ticker</th><th className="py-2">Company</th><th className="py-2">Region</th><th className="py-2 text-right">Last</th><th className="py-2 text-right">Change %</th><th className="py-2 text-right">RSI</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {MARKET_DATA.map((row, i) => (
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
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(["currency", "pip", "margin", "profit", "pivot", "fibonacci", "compound", "position"] as ToolSubTab[]).map((t) => (
              <button key={t} type="button" onClick={() => setActiveTool(t)} className={`rounded px-3 py-1 font-semibold capitalize ${activeTool === t ? "bg-sky-600 text-white" : "bg-[#060e21] text-slate-300"}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input type="number" value={fxAmount} onChange={(e) => setFxAmount(e.target.value)} className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white" />
            <select value={fxFrom} onChange={(e) => setFxFrom(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <span>→</span>
            <select value={fxTo} onChange={(e) => setFxTo(e.target.value)} className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white">{Object.keys(FX_RATES_USD).map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <span className="font-bold text-emerald-400">{convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}</span>
          </div>
        </Card>
      )}
    </div>
  );
}
