"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Calculator,
  Calendar,
  CandlestickChart,
  Filter,
  Globe2,
  Layers,
  Newspaper,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { useLanguage } from "@/context/LanguageContext";

type MarketDataOrigin = React.ComponentProps<typeof DataSourceTag>["origin"];

export type MarketPrimaryTab =
  | "markets"
  | "watchlist"
  | "news"
  | "analysis"
  | "charts"
  | "technical"
  | "tools"
  | "calendar"
  | "screener";

export interface MarketSubLevelItem {
  key: string;
  label: string;
  filterCategory?: "all" | "indices" | "stocks" | "commodities" | "crypto" | "currencies" | "futures" | "etfs" | "bonds";
  viewMode?: "quotes" | "charts" | "technical" | "news" | "calendar" | "converter";
}

export interface MarketPrimarySection {
  key: MarketPrimaryTab;
  label: string;
  subPages: MarketSubLevelItem[];
}

export const INVESTING_HIERARCHY: MarketPrimarySection[] = [
  {
    key: "markets",
    label: "Markets",
    subPages: [
      { key: "all-markets", label: "All Markets", filterCategory: "all", viewMode: "quotes" },
      { key: "indices", label: "Indices", filterCategory: "indices", viewMode: "quotes" },
      { key: "stocks", label: "Stocks", filterCategory: "stocks", viewMode: "quotes" },
      { key: "commodities", label: "Commodities", filterCategory: "commodities", viewMode: "quotes" },
      { key: "crypto", label: "Cryptocurrency", filterCategory: "crypto", viewMode: "quotes" },
      { key: "currencies", label: "Currencies", filterCategory: "currencies", viewMode: "quotes" },
      { key: "futures", label: "Futures", filterCategory: "futures", viewMode: "quotes" },
      { key: "etfs", label: "ETFs", filterCategory: "etfs", viewMode: "quotes" },
      { key: "bonds", label: "Bonds", filterCategory: "bonds", viewMode: "quotes" },
    ],
  },
  {
    key: "watchlist",
    label: "Watchlist",
    subPages: [
      { key: "my-watchlist", label: "My Watchlist", filterCategory: "all", viewMode: "quotes" },
      { key: "popular-instruments", label: "Popular Instruments", filterCategory: "all", viewMode: "quotes" },
      { key: "top-gainers", label: "Top Gainers", filterCategory: "all", viewMode: "quotes" },
      { key: "top-losers", label: "Top Losers", filterCategory: "all", viewMode: "quotes" },
    ],
  },
  {
    key: "charts",
    label: "Charts",
    subPages: [
      { key: "live-charts", label: "Live Charts", filterCategory: "all", viewMode: "charts" },
      { key: "currency-chart", label: "Currency Chart", filterCategory: "currencies", viewMode: "charts" },
      { key: "futures-chart", label: "Futures Chart", filterCategory: "futures", viewMode: "charts" },
      { key: "stocks-chart", label: "Stocks Chart", filterCategory: "stocks", viewMode: "charts" },
      { key: "indices-chart", label: "Indices Chart", filterCategory: "indices", viewMode: "charts" },
      { key: "crypto-chart", label: "Cryptocurrency Chart", filterCategory: "crypto", viewMode: "charts" },
    ],
  },
  {
    key: "technical",
    label: "Technical",
    subPages: [
      { key: "tech-summary", label: "Technical Summary", filterCategory: "all", viewMode: "technical" },
      { key: "pivot-points", label: "Pivot Points", filterCategory: "all", viewMode: "technical" },
      { key: "moving-averages", label: "Moving Averages", filterCategory: "all", viewMode: "technical" },
      { key: "indicators", label: "Technical Indicators", filterCategory: "all", viewMode: "technical" },
      { key: "candlesticks", label: "Candlestick Patterns", filterCategory: "all", viewMode: "technical" },
    ],
  },
  {
    key: "news",
    label: "News",
    subPages: [
      { key: "breaking-news", label: "Breaking News", filterCategory: "all", viewMode: "news" },
      { key: "stock-news", label: "Stock Market News", filterCategory: "stocks", viewMode: "news" },
      { key: "forex-news", label: "Forex News", filterCategory: "currencies", viewMode: "news" },
      { key: "commodities-news", label: "Commodities News", filterCategory: "commodities", viewMode: "news" },
      { key: "crypto-news", label: "Cryptocurrency News", filterCategory: "crypto", viewMode: "news" },
    ],
  },
  {
    key: "analysis",
    label: "Analysis",
    subPages: [
      { key: "market-overview", label: "Market Overview", filterCategory: "all", viewMode: "news" },
      { key: "macro-strategy", label: "Macro Strategy", filterCategory: "indices", viewMode: "news" },
      { key: "stock-picks", label: "Stock Picks", filterCategory: "stocks", viewMode: "news" },
      { key: "central-banks", label: "Central Banks", filterCategory: "currencies", viewMode: "news" },
    ],
  },
  {
    key: "calendar",
    label: "Economic Calendar",
    subPages: [
      { key: "eco-calendar", label: "Economic Calendar", filterCategory: "all", viewMode: "calendar" },
      { key: "earnings-calendar", label: "Earnings Calendar", filterCategory: "stocks", viewMode: "calendar" },
      { key: "holidays-calendar", label: "Market Holidays", filterCategory: "all", viewMode: "calendar" },
    ],
  },
  {
    key: "screener",
    label: "Stock Screener",
    subPages: [
      { key: "all-screener", label: "All Screened Assets", filterCategory: "all", viewMode: "quotes" },
      { key: "us-equities", label: "US Equities", filterCategory: "stocks", viewMode: "quotes" },
      { key: "global-indices", label: "Global Indices", filterCategory: "indices", viewMode: "quotes" },
      { key: "digital-assets", label: "Digital Assets", filterCategory: "crypto", viewMode: "quotes" },
    ],
  },
  {
    key: "tools",
    label: "Tools",
    subPages: [
      { key: "currency-converter", label: "Currency Converter", filterCategory: "currencies", viewMode: "converter" },
      { key: "fibonacci-calc", label: "Fibonacci Calculator", filterCategory: "all", viewMode: "technical" },
      { key: "pivot-calc", label: "Pivot Point Calculator", filterCategory: "all", viewMode: "technical" },
    ],
  },
];

export type TimeframeKey = "5m" | "15m" | "1H" | "1D" | "1W" | "1M" | "1Y";

export interface MarketInstrument {
  symbol: string;
  name: string;
  category: "indices" | "stocks" | "commodities" | "crypto" | "currencies" | "futures" | "etfs" | "bonds";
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
  rsi14: number;
  ma50: number;
  ma200: number;
  signal: "Strong Buy" | "Buy" | "Neutral" | "Sell";
  dataOrigin?: MarketDataOrigin;
}

const CACHE_KEY = "orbistone_markets_investing_v2";
const WATCHLIST_KEY = "orbistone_watchlist_v1";

const INITIAL_INSTRUMENTS: MarketInstrument[] = [
  // Indices
  {
    symbol: "^GSPC",
    name: "USA 500 (S&P 500)",
    category: "indices",
    region: "US",
    price: 7397.4,
    change: 52.9,
    changePct: 0.72,
    high: 7415.0,
    low: 7342.0,
    prevClose: 7344.5,
    volumeLabel: "2.84B",
    currency: "USD",
    series: [7344.5, 7352, 7359, 7368, 7374, 7381, 7388, 7393, 7397.4],
    rsi14: 61.4,
    ma50: 7210.5,
    ma200: 6890.2,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "^DJI",
    name: "USA 30 (Dow Jones)",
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
    series: [50821, 50840, 50855, 50880, 50910, 50945, 50960, 50980, 50993.9],
    rsi14: 56.8,
    ma50: 50120.0,
    ma200: 48450.0,
    signal: "Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "^IXIC",
    name: "US Tech 100 (Nasdaq)",
    category: "indices",
    region: "US",
    price: 27404.1,
    change: 338.6,
    changePct: 1.25,
    high: 27490.0,
    low: 27050.0,
    prevClose: 27065.5,
    volumeLabel: "4.12B",
    currency: "USD",
    series: [27065, 27110, 27165, 27210, 27260, 27310, 27350, 27380, 27404.1],
    rsi14: 65.2,
    ma50: 26420.0,
    ma200: 24910.0,
    signal: "Strong Buy",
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
    rsi14: 58.1,
    ma50: 2615.0,
    ma200: 2540.0,
    signal: "Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "^FTSE",
    name: "UK 100 (FTSE 100)",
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
    rsi14: 54.9,
    ma50: 8310.0,
    ma200: 8140.0,
    signal: "Buy",
    dataOrigin: "DEMO",
  },

  // Commodities
  {
    symbol: "CL",
    name: "Crude Oil WTI Futures",
    category: "commodities",
    region: "Global",
    price: 86.2,
    change: 3.8,
    changePct: 4.61,
    high: 86.75,
    low: 82.4,
    prevClose: 82.4,
    volumeLabel: "412K",
    currency: "USD",
    series: [82.4, 82.9, 83.4, 83.9, 84.5, 85.1, 85.6, 85.95, 86.2],
    rsi14: 68.4,
    ma50: 79.8,
    ma200: 76.4,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "LCO",
    name: "Brent Oil Futures",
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
    rsi14: 67.1,
    ma50: 87.2,
    ma200: 83.5,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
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
    rsi14: 48.2,
    ma50: 3580.0,
    ma200: 3390.0,
    signal: "Neutral",
    dataOrigin: "DEMO",
  },
  {
    symbol: "NG",
    name: "Natural Gas Futures",
    category: "commodities",
    region: "Global",
    price: 3.54,
    change: 0.08,
    changePct: 2.31,
    high: 3.59,
    low: 3.44,
    prevClose: 3.46,
    volumeLabel: "194K",
    currency: "USD",
    series: [3.46, 3.47, 3.48, 3.49, 3.5, 3.51, 3.52, 3.53, 3.54],
    rsi14: 59.0,
    ma50: 3.32,
    ma200: 3.05,
    signal: "Buy",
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
    rsi14: 44.5,
    ma50: 1.091,
    ma200: 1.088,
    signal: "Sell",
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
    rsi14: 55.4,
    ma50: 1372.0,
    ma200: 1358.0,
    signal: "Buy",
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
    rsi14: 53.2,
    ma50: 12790.0,
    ma200: 12680.0,
    signal: "Buy",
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
    rsi14: 46.8,
    ma50: 96.9,
    ma200: 94.5,
    signal: "Neutral",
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
    rsi14: 64.8,
    ma50: 91200.0,
    ma200: 78500.0,
    signal: "Strong Buy",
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
    rsi14: 60.1,
    ma50: 3420.0,
    ma200: 3110.0,
    signal: "Buy",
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
    rsi14: 69.2,
    ma50: 210.0,
    ma200: 175.0,
    signal: "Strong Buy",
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
    rsi14: 59.5,
    ma50: 338.4,
    ma200: 314.2,
    signal: "Strong Buy",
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
    rsi14: 66.0,
    ma50: 136.8,
    ma200: 118.5,
    signal: "Strong Buy",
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
    rsi14: 57.3,
    ma50: 76100,
    ma200: 73800,
    signal: "Buy",
    dataOrigin: "DEMO",
  },

  // Futures, ETFs & Bonds
  {
    symbol: "US500",
    name: "E-mini S&P 500 Futures",
    category: "futures",
    region: "US",
    price: 7408.25,
    change: 54.5,
    changePct: 0.74,
    high: 7424.0,
    low: 7350.0,
    prevClose: 7353.75,
    volumeLabel: "1.48M",
    currency: "USD",
    series: [7353.75, 7360, 7368, 7375, 7384, 7391, 7398, 7404, 7408.25],
    rsi14: 61.9,
    ma50: 7225.0,
    ma200: 6905.0,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "SPY",
    name: "SPDR S&P 500 ETF Trust",
    category: "etfs",
    region: "US",
    price: 738.9,
    change: 5.15,
    changePct: 0.7,
    high: 740.5,
    low: 733.4,
    prevClose: 733.75,
    volumeLabel: "62.4M",
    currency: "USD",
    series: [733.75, 734.4, 735.1, 735.9, 736.5, 737.2, 737.8, 738.4, 738.9],
    rsi14: 60.8,
    ma50: 720.0,
    ma200: 688.0,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "US10Y",
    name: "US 10-Year Treasury Yield",
    category: "bonds",
    region: "US",
    price: 4.18,
    change: -0.04,
    changePct: -0.95,
    high: 4.24,
    low: 4.16,
    prevClose: 4.22,
    volumeLabel: "820K",
    currency: "%",
    series: [4.22, 4.21, 4.21, 4.2, 4.19, 4.19, 4.18, 4.18, 4.18],
    rsi14: 43.2,
    ma50: 4.26,
    ma200: 4.31,
    signal: "Sell",
    dataOrigin: "DEMO",
  },
];

const ECONOMIC_CALENDAR_ROWS = [
  { id: "ec-1", time: "08:30 EST", country: "US", event: "Non-Farm Payrolls (NFP)", impact: "High", actual: "214K", forecast: "185K", previous: "172K" },
  { id: "ec-2", time: "10:00 EST", country: "US", event: "ISM Services PMI", impact: "High", actual: "53.8", forecast: "52.9", previous: "52.4" },
  { id: "ec-3", time: "02:00 EST", country: "KR", event: "Bank of Korea Base Rate Decision", impact: "High", actual: "3.00%", forecast: "3.00%", previous: "3.25%" },
  { id: "ec-4", time: "05:00 EST", country: "EU", event: "Eurozone Core CPI YoY", impact: "Medium", actual: "2.4%", forecast: "2.5%", previous: "2.6%" },
  { id: "ec-5", time: "14:00 EST", country: "US", event: "FOMC Rate Statement & Projections", impact: "High", actual: "4.50%", forecast: "4.50%", previous: "4.75%" },
];

const NEWS_ANALYSIS_ITEMS = [
  {
    id: "n-1",
    category: "commodities",
    time: "12m ago",
    ticker: "CL",
    title: "Crude Oil WTI rallies +4.61% toward $86.20 as refinery demand accelerates",
    summary: "Stronger industrial throughput and tightening inventory draws lift front-month WTI and Brent futures.",
  },
  {
    id: "n-2",
    category: "indices",
    time: "28m ago",
    ticker: "^IXIC",
    title: "US Tech 100 and S&P 500 extend gains led by semiconductor and cloud leaders",
    summary: "Institutional inflows continue favoring AI infrastructure and high-margin software names.",
  },
  {
    id: "n-3",
    category: "crypto",
    time: "45m ago",
    ticker: "BTC",
    title: "Bitcoin holds above $98,400 as spot ETF net inflows remain positive",
    summary: "Momentum indicators point to sustained accumulation across BTC, ETH, and SOL.",
  },
  {
    id: "n-4",
    category: "currencies",
    time: "1h ago",
    ticker: "EUR/USD",
    title: "US Dollar firms against Euro and Asian pairs ahead of Treasury auction",
    summary: "Yield differentials keep EUR/USD near 1.0861 while USD/KRW trades around 1,384.50.",
  },
];

const TIMEFRAME_FACTORS: Record<TimeframeKey, number> = {
  "5m": 0.999,
  "15m": 1.0,
  "1H": 1.004,
  "1D": 1.012,
  "1W": 1.028,
  "1M": 1.064,
  "1Y": 1.24,
};

function formatPrice(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val >= 100) return val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (val >= 10) return val.toFixed(2);
  return val.toFixed(4);
}

export function MarketsExplorer() {
  const { locale, tText } = useLanguage();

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

  // Level 1 (Investing.com main subpage) & Level 2 (sub-subpage inside it)
  const [primaryTab, setPrimaryTab] = useState<MarketPrimaryTab>("markets");
  const [subTabKey, setSubTabKey] = useState<string>("all-markets");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("CL");
  const [timeframe, setTimeframe] = useState<TimeframeKey>("15m");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "US" | "Europe" | "Asia" | "Global">("ALL");
  const [lastSyncTime, setLastSyncTime] = useState<string>("LIVE");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Currency Converter state for Tools -> Currency Converter
  const [fxAmount, setFxAmount] = useState<string>("1000");
  const [fxTarget, setFxTarget] = useState<"EUR/USD" | "USD/KRW" | "USD/UZS" | "USD/RUB">("USD/KRW");

  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["CL", "AAPL", "NVDA", "BTC"];
    try {
      const raw = window.localStorage.getItem(WATCHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item: { symbol?: string } | string) =>
              typeof item === "string" ? item.toUpperCase() : String(item?.symbol || "").toUpperCase()
            )
            .filter(Boolean);
        }
      }
    } catch {}
    return ["CL", "AAPL", "NVDA", "BTC"];
  });

  const activePrimarySection =
    INVESTING_HIERARCHY.find((sec) => sec.key === primaryTab) ?? INVESTING_HIERARCHY[0];

  const activeSubPageItem =
    activePrimarySection.subPages.find((sp) => sp.key === subTabKey) ??
    activePrimarySection.subPages[0];

  const handleSelectPrimaryTab = (tab: MarketPrimaryTab) => {
    setPrimaryTab(tab);
    const section = INVESTING_HIERARCHY.find((s) => s.key === tab);
    if (section && section.subPages.length > 0) {
      setSubTabKey(section.subPages[0].key);
    }
  };

  const persistCache = useCallback((items: MarketInstrument[]) => {
    try {
      const serialized = JSON.stringify(items);
      window.sessionStorage.setItem(CACHE_KEY, serialized);
      window.localStorage.setItem(CACHE_KEY, serialized);
    } catch {}
  }, []);

  const fetchFastQuotes = useCallback(async () => {
    setRefreshing(true);
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);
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
              return {
                ...inst,
                price: nextPrice,
                change: Number.isFinite(nextChg) ? nextChg : inst.change,
                changePct: Number.isFinite(nextChgPct) ? nextChgPct : inst.changePct,
                series: [...inst.series.slice(1), nextPrice],
              };
            });
            persistCache(merged);
            return merged;
          });
        }
      }
      setLastSyncTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    } catch {
      // Non-blocking fallback to instant cached quotes
    } finally {
      setRefreshing(false);
    }
  }, [persistCache]);

  useEffect(() => {
    fetchFastQuotes();
    const timer = window.setInterval(fetchFastQuotes, 15000);
    return () => window.clearInterval(timer);
  }, [fetchFastQuotes]);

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

  const filteredInstruments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cat = activeSubPageItem.filterCategory ?? "all";

    let list = instruments.filter((item) => {
      if (subTabKey === "my-watchlist" && !watchlistSymbols.includes(item.symbol.toUpperCase())) {
        return false;
      }
      if (cat !== "all" && item.category !== cat) return false;
      if (regionFilter !== "ALL" && item.region !== regionFilter) return false;
      if (!q) return true;
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    if (subTabKey === "top-gainers") {
      list = [...list].sort((a, b) => b.changePct - a.changePct);
    } else if (subTabKey === "top-losers") {
      list = [...list].sort((a, b) => a.changePct - b.changePct);
    }
    return list;
  }, [instruments, activeSubPageItem, subTabKey, watchlistSymbols, regionFilter, searchQuery]);

  const activeInstrument =
    instruments.find((i) => i.symbol.toUpperCase() === selectedSymbol.toUpperCase()) ??
    filteredInstruments[0] ??
    instruments[0];

  const scaledSeries = useMemo(() => {
    const mult = TIMEFRAME_FACTORS[timeframe] ?? 1;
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
    const height = 230;
    const padX = 16;
    const padY = 18;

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

  const viewMode = activeSubPageItem.viewMode ?? "quotes";
  const isPositiveActive = activeInstrument.changePct >= 0;

  const selectedFxPair =
    instruments.find((i) => i.symbol === fxTarget) ??
    instruments.find((i) => i.symbol === "USD/KRW")!;
  const convertedFxResult = (Number(fxAmount) || 0) * selectedFxPair.price;

  return (
    <div key={locale} className="space-y-5">
      {/* TWO-LEVEL INVESTING.COM NAVIGATION BAR */}
      <Card className="border-slate-800/90 bg-[#091227]/95">
        {/* LEVEL 1: Investing.com Main Market Pages */}
        <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {INVESTING_HIERARCHY.map((sec) => {
              const active = sec.key === primaryTab;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => handleSelectPrimaryTab(sec.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-sky-500 text-slate-950 shadow-xs"
                      : "border border-slate-800 bg-[#060e21] text-slate-200 hover:border-sky-500/40 hover:text-white"
                  }`}
                >
                  {tText(sec.label)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[185px] flex-1 sm:flex-initial">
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
              onClick={fetchFastQuotes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{tText("Refresh Now")}</span>
            </button>
          </div>
        </div>

        {/* LEVEL 2: Sub-subpages inside the selected Investing.com page */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] font-bold text-sky-300">
              {tText(activePrimarySection.label)} ›
            </span>
            {activePrimarySection.subPages.map((sub) => {
              const active = sub.key === activeSubPageItem.key;
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => setSubTabKey(sub.key)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-sky-600/30 text-sky-200 border border-sky-400/50"
                      : "border border-slate-800/80 bg-[#060e21]/90 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {tText(sub.label)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
              <Activity className="h-3 w-3" /> {tText("Auto-Sync Active")} · {lastSyncTime}
            </span>
            <DataSourceTag origin={activeInstrument.dataOrigin ?? "DEMO"} label="Demo" />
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

      {/* CONDITIONAL SUB-SUBPAGE CONTENT */}
      {viewMode === "calendar" ? (
        <Card
          title={tText(activeSubPageItem.label)}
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
                {ECONOMIC_CALENDAR_ROWS.map((ev) => (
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
      ) : viewMode === "news" ? (
        <Card
          title={`${tText(activePrimarySection.label)} · ${tText(activeSubPageItem.label)}`}
          subtitle={tText("Real-time market headlines, macro commentary & sector dispatches")}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {NEWS_ANALYSIS_ITEMS.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedSymbol(item.ticker);
                  handleSelectPrimaryTab("charts");
                }}
                className="cursor-pointer rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-4 transition hover:border-sky-500/50"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-bold text-sky-300">
                    {item.ticker}
                  </span>
                  <span>{item.time}</span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-white">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : viewMode === "converter" ? (
        <Card
          title={tText("Currency Converter")}
          subtitle="USD · EUR · KRW · UZS · RUB"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-400">USD Amount</label>
              <input
                type="number"
                value={fxAmount}
                onChange={(e) => setFxAmount(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#060e21] px-3 py-2 text-sm font-semibold text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400">Currency Pair</label>
              <select
                value={fxTarget}
                onChange={(e) =>
                  setFxTarget(e.target.value as "EUR/USD" | "USD/KRW" | "USD/UZS" | "USD/RUB")
                }
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#060e21] px-3 py-2 text-sm font-semibold text-white focus:border-sky-500 focus:outline-none"
              >
                <option value="USD/KRW">USD/KRW</option>
                <option value="USD/UZS">USD/UZS</option>
                <option value="USD/RUB">USD/RUB</option>
                <option value="EUR/USD">EUR/USD</option>
              </select>
            </div>
            <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3">
              <p className="text-[11px] font-semibold text-sky-300 uppercase">{fxTarget}</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-white">
                {formatPrice(convertedFxResult)}
              </p>
              <p className="tabular-nums text-[11px] text-slate-400">
                1 = {formatPrice(selectedFxPair.price)}
              </p>
            </div>
          </div>
        </Card>
      ) : viewMode === "technical" ? (
        <Card
          title={`${tText(activeSubPageItem.label)} — ${activeInstrument.name} (${activeInstrument.symbol})`}
          subtitle="RSI (14) · MA (50) · MA (200) · Pivot Signals"
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#060e21] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">{tText("Instrument")}</th>
                  <th className="px-4 py-3 text-right">{tText("Last")}</th>
                  <th className="px-4 py-3 text-right">RSI (14)</th>
                  <th className="px-4 py-3 text-right">MA (50)</th>
                  <th className="px-4 py-3 text-right">MA (200)</th>
                  <th className="px-4 py-3 text-right">Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredInstruments.map((row) => (
                  <tr
                    key={row.symbol}
                    onClick={() => setSelectedSymbol(row.symbol)}
                    className="cursor-pointer hover:bg-slate-900/60"
                  >
                    <td className="px-4 py-3 font-bold text-white">
                      {row.symbol} <span className="font-normal text-slate-400">{row.name}</span>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-white">
                      {formatPrice(row.price)}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">
                      {row.rsi14.toFixed(1)}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">
                      {formatPrice(row.ma50)}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">
                      {formatPrice(row.ma200)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          row.signal.includes("Buy")
                            ? "bg-emerald-500/15 text-emerald-300"
                            : row.signal === "Sell"
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-slate-700/60 text-slate-200"
                        }`}
                      >
                        {row.signal}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Investing.com Interactive Live Chart + Popular Instruments Panel */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card
            title={`${activeInstrument.name} (${activeInstrument.symbol})`}
            subtitle={`${tText(activeSubPageItem.label)} · ${activeInstrument.region} · ${activeInstrument.currency}`}
            className="lg:col-span-2"
            action={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWatchlist(activeInstrument.symbol)}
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
                {(["5m", "15m", "1H", "1D", "1W", "1M", "1Y"] as TimeframeKey[]).map((tf) => (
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
                  {tText("Low")}:{" "}
                  <strong className="tabular-nums text-slate-200">{formatPrice(chartSvg.minVal)}</strong>
                </span>
                <span>
                  {tText("Prev. Close")}:{" "}
                  <strong className="tabular-nums text-slate-200">
                    {formatPrice(activeInstrument.prevClose)}
                  </strong>
                </span>
                <span>
                  {tText("High")}:{" "}
                  <strong className="tabular-nums text-slate-200">{formatPrice(chartSvg.maxVal)}</strong>
                </span>
              </div>
            </div>
          </Card>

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

      {/* Full Market Quotes Table (Always Visible Below Sub-Subpages) */}
      <Card
        title={`${tText(activeSubPageItem.label)} — ${tText("All Screened Assets")}`}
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
                    onClick={() => setSelectedSymbol(row.symbol)}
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
    </div>
  );
}
