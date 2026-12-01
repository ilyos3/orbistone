"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CandlestickChart,
  RefreshCw,
  Search,
  Star,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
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
  filterCategory?:
    | "all"
    | "indices"
    | "stocks"
    | "commodities"
    | "currencies"
    | "etfs"
    | "bonds"
    | "crypto"
    | "futures";
  viewMode:
    | "markets-overview"
    | "quotes"
    | "charts"
    | "technical"
    | "news"
    | "calendar"
    | "converter"
    | "calculator"
    | "heatmap"
    | "fed-rate";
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
      { key: "overview", label: "Markets Overview", filterCategory: "all", viewMode: "markets-overview" },
      { key: "indices", label: "Indices", filterCategory: "indices", viewMode: "quotes" },
      { key: "stocks", label: "Stocks", filterCategory: "stocks", viewMode: "quotes" },
      { key: "commodities", label: "Commodities", filterCategory: "commodities", viewMode: "quotes" },
      { key: "currencies", label: "Currencies", filterCategory: "currencies", viewMode: "quotes" },
      { key: "etfs", label: "ETFs", filterCategory: "etfs", viewMode: "quotes" },
      { key: "bonds", label: "Bonds", filterCategory: "bonds", viewMode: "quotes" },
      { key: "crypto", label: "Cryptocurrency", filterCategory: "crypto", viewMode: "quotes" },
      { key: "futures", label: "Futures", filterCategory: "futures", viewMode: "quotes" },
    ],
  },
  {
    key: "watchlist",
    label: "Watchlist",
    subPages: [
      { key: "my-watchlist", label: "My Watchlist", filterCategory: "all", viewMode: "quotes" },
      { key: "popular", label: "Popular Instruments", filterCategory: "all", viewMode: "quotes" },
      { key: "gainers", label: "Top Gainers", filterCategory: "all", viewMode: "quotes" },
      { key: "losers", label: "Top Losers", filterCategory: "all", viewMode: "quotes" },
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
      { key: "market-overview-analysis", label: "Market Overview", filterCategory: "all", viewMode: "news" },
      { key: "macro-strategy", label: "Macro Strategy", filterCategory: "indices", viewMode: "news" },
      { key: "stock-picks", label: "Stock Picks", filterCategory: "stocks", viewMode: "news" },
      { key: "central-banks", label: "Central Banks", filterCategory: "currencies", viewMode: "news" },
    ],
  },
  {
    key: "calendar",
    label: "Economic Calendar",
    subPages: [
      { key: "eco-cal", label: "Economic Calendar", viewMode: "calendar" },
      { key: "holiday-cal", label: "Holiday Calendar", viewMode: "calendar" },
      { key: "earnings-cal", label: "Earnings Calendar", viewMode: "calendar" },
      { key: "dividend-cal", label: "Dividend Calendar", viewMode: "calendar" },
      { key: "splits-cal", label: "Splits Calendar", viewMode: "calendar" },
      { key: "ipo-cal", label: "IPO Calendar", viewMode: "calendar" },
      { key: "futures-cal", label: "Futures Expiry Calendar", viewMode: "calendar" },
    ],
  },
  {
    key: "screener",
    label: "Stock Screener",
    subPages: [
      { key: "screener-all", label: "All Screened Assets", filterCategory: "all", viewMode: "quotes" },
      { key: "screener-stocks", label: "US Equities", filterCategory: "stocks", viewMode: "quotes" },
      { key: "screener-indices", label: "Global Indices", filterCategory: "indices", viewMode: "quotes" },
      { key: "screener-crypto", label: "Digital Assets", filterCategory: "crypto", viewMode: "quotes" },
    ],
  },
  {
    key: "tools",
    label: "Tools",
    subPages: [
      { key: "stock-heatmap", label: "Stock Heatmap", viewMode: "heatmap" },
      { key: "fed-rate-monitor", label: "Fed Rate Monitor Tool", viewMode: "fed-rate" },
      { key: "currency-converter", label: "Currency Converter", viewMode: "converter" },
      { key: "fibonacci-calc", label: "Fibonacci Calculator", viewMode: "calculator" },
      { key: "pivot-calc", label: "Pivot Point Calculator", viewMode: "calculator" },
      { key: "profit-calc", label: "Profit Calculator", viewMode: "calculator" },
      { key: "margin-calc", label: "Margin Calculator", viewMode: "calculator" },
    ],
  },
];

export interface MarketInstrument {
  symbol: string;
  tvSymbol: string;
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

const CACHE_KEY = "orbistone_markets_investing_v3";
const WATCHLIST_KEY = "orbistone_watchlist_v1";

const INITIAL_INSTRUMENTS: MarketInstrument[] = [
  {
    symbol: "US500",
    tvSymbol: "FOREXCOM:SPXUSD",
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
    symbol: "US30",
    tvSymbol: "FOREXCOM:DJI",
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
    symbol: "USTECH",
    tvSymbol: "FOREXCOM:NSXUSD",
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
    symbol: "KOSPI",
    tvSymbol: "KRX:KOSPI",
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
    symbol: "CL",
    tvSymbol: "TVC:USOIL",
    name: "Crude Oil WTI",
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
    tvSymbol: "TVC:UKOIL",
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
    rsi14: 67.1,
    ma50: 87.2,
    ma200: 83.5,
    signal: "Strong Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "XAU",
    tvSymbol: "OANDA:XAUUSD",
    name: "Gold Spot",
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
    symbol: "EUR/USD",
    tvSymbol: "FX:EURUSD",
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
    tvSymbol: "FX_IDC:USDKRW",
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
    tvSymbol: "FX_IDC:USDUZS",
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
    tvSymbol: "FX_IDC:USDRUB",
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
  {
    symbol: "AAPL",
    tvSymbol: "NASDAQ:AAPL",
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
    tvSymbol: "NASDAQ:NVDA",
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
    symbol: "MSFT",
    tvSymbol: "NASDAQ:MSFT",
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
    rsi14: 51.2,
    ma50: 461.0,
    ma200: 442.0,
    signal: "Buy",
    dataOrigin: "DEMO",
  },
  {
    symbol: "BTC",
    tvSymbol: "BINANCE:BTCUSDT",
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
    tvSymbol: "BINANCE:ETHUSDT",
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
    symbol: "ES1!",
    tvSymbol: "CME_MINI:ES1!",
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
    tvSymbol: "AMEX:SPY",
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
    tvSymbol: "TVC:US10Y",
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

const CALENDAR_EVENTS = [
  { id: "c1", sub: "eco-cal", time: "08:30 EST", country: "US", title: "Non-Farm Payrolls (NFP)", impact: "High", actual: "214K", forecast: "185K", prev: "172K" },
  { id: "c2", sub: "eco-cal", time: "10:00 EST", country: "US", title: "ISM Services PMI", impact: "High", actual: "53.8", forecast: "52.9", prev: "52.4" },
  { id: "c3", sub: "eco-cal", time: "02:00 EST", country: "KR", title: "Bank of Korea Base Rate Decision", impact: "High", actual: "3.00%", forecast: "3.00%", prev: "3.25%" },
  { id: "c4", sub: "earnings-cal", time: "After Close", country: "US", title: "NVIDIA (NVDA) Quarterly Earnings", impact: "High", actual: "$0.89", forecast: "$0.84", prev: "$0.78" },
  { id: "c5", sub: "dividend-cal", time: "Ex-Div", country: "US", title: "Apple Inc. (AAPL) Quarterly Dividend", impact: "Medium", actual: "$0.26", forecast: "$0.26", prev: "$0.25" },
  { id: "c6", sub: "ipo-cal", time: "Listing", country: "US", title: "Enterprise AI Cloud Systems IPO", impact: "Medium", actual: "$28.00", forecast: "$24-$26", prev: "-" },
  { id: "c7", sub: "futures-cal", time: "17:00 EST", country: "US", title: "WTI Crude Oil Front-Month Rollover", impact: "High", actual: "$86.20", forecast: "-", prev: "$82.40" },
];

const MARKET_NEWS_FEED = [
  {
    id: "news-1",
    time: "11 mins ago",
    source: "Orbistone Markets Desk",
    ticker: "CL",
    headline: "Crude Oil WTI surges +4.61% to $86.20 as refinery runs hit seasonal highs",
    summary: "Front-month WTI and Brent crude futures extend gains following steeper-than-expected inventory draws and firm Asian import demand.",
  },
  {
    id: "news-2",
    time: "24 mins ago",
    source: "Wall Street Wire",
    ticker: "US500",
    headline: "S&P 500 and US Tech 100 climb as semiconductor and AI infrastructure stocks lead",
    summary: "Institutional flows rotate back into large-cap growth and cloud computing names while Treasury yields ease to 4.18%.",
  },
  {
    id: "news-3",
    time: "42 mins ago",
    source: "FX Global Briefing",
    ticker: "EUR/USD",
    headline: "EUR/USD holds near 1.0861 ahead of FOMC rate projections; USD/KRW trades at 1,384.50",
    summary: "Currency desks monitor central bank rate differentials across the Federal Reserve, ECB, and Bank of Korea.",
  },
  {
    id: "news-4",
    time: "1 hour ago",
    source: "Digital Assets Desk",
    ticker: "BTC",
    headline: "Bitcoin trades firmly above $98,420 as spot ETF inflows top $620M on the session",
    summary: "BTC, ETH, and SOL show positive momentum across major spot and perpetual venues.",
  },
];

function formatPrice(val: number): string {
  if (!Number.isFinite(val)) return "-";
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

  const [primaryTab, setPrimaryTab] = useState<MarketPrimaryTab>("markets");
  const [subTabKey, setSubTabKey] = useState<string>("overview");
  const [selectedSymbol, setSelectedSymbol] = useState<string>("CL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [lastSyncTime, setLastSyncTime] = useState<string>("LIVE");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const [fxAmount, setFxAmount] = useState<string>("1000");
  const [fxPair, setFxPair] = useState<"EUR/USD" | "USD/KRW" | "USD/UZS" | "USD/RUB">("USD/KRW");
  const [calcHigh, setCalcHigh] = useState<string>("86.75");
  const [calcLow, setCalcLow] = useState<string>("82.40");
  const [calcClose, setCalcClose] = useState<string>("86.20");

  const [watchlistSymbols, setWatchlistSymbols] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["US30", "US500", "USTECH", "CL", "LCO", "AAPL"];
    try {
      const raw = window.localStorage.getItem(WATCHLIST_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .map((item: { symbol?: string } | string) =>
              typeof item === "string" ? item.toUpperCase() : String(item?.symbol || "").toUpperCase()
            )
            .filter(Boolean);
        }
      }
    } catch {}
    return ["US30", "US500", "USTECH", "CL", "LCO", "AAPL"];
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
      const res = await fetch("/api/markets", { cache: "no-store", signal: controller.signal });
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
      // Fallback to instant cached data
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
      if (!q) return true;
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    if (subTabKey === "gainers") {
      list = [...list].sort((a, b) => b.changePct - a.changePct);
    } else if (subTabKey === "losers") {
      list = [...list].sort((a, b) => a.changePct - b.changePct);
    }
    return list;
  }, [instruments, activeSubPageItem, subTabKey, watchlistSymbols, searchQuery]);

  const activeInstrument =
    instruments.find((i) => i.symbol.toUpperCase() === selectedSymbol.toUpperCase()) ??
    filteredInstruments[0] ??
    instruments[0];

  const isPositiveActive = activeInstrument.changePct >= 0;

  const hiNum = Number(calcHigh) || activeInstrument.high;
  const loNum = Number(calcLow) || activeInstrument.low;
  const clNum = Number(calcClose) || activeInstrument.price;
  const pivotPoint = (hiNum + loNum + clNum) / 3;
  const r1 = 2 * pivotPoint - loNum;
  const s1 = 2 * pivotPoint - hiNum;
  const fib382 = hiNum - (hiNum - loNum) * 0.382;
  const fib500 = hiNum - (hiNum - loNum) * 0.5;
  const fib618 = hiNum - (hiNum - loNum) * 0.618;

  const selectedFxObj = instruments.find((i) => i.symbol === fxPair) ?? instruments[0];
  const convertedFx = (Number(fxAmount) || 0) * selectedFxObj.price;

  return (
    <div key={locale} className="space-y-4">
      <Card className="border-slate-800/90 bg-[#091227]/95">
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
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tText("Search ticker or name...")}
                className="w-full rounded-lg border border-slate-700/80 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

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

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] font-bold text-sky-300">
              {tText(activePrimarySection.label)}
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
                      ? "border border-sky-400/50 bg-sky-600/25 text-sky-200"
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => handleSelectPrimaryTab("watchlist")}
          className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-[#091227]/95 px-4 py-3 text-left text-xs font-semibold text-slate-100 transition hover:border-sky-500/50"
        >
          <span className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-300" />
            <span>{tText("Watchlist")}</span>
          </span>
          <span className="text-slate-500">-&gt;</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectPrimaryTab("charts")}
          className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-[#091227]/95 px-4 py-3 text-left text-xs font-semibold text-slate-100 transition hover:border-sky-500/50"
        >
          <span className="flex items-center gap-2">
            <CandlestickChart className="h-4 w-4 text-sky-400" />
            <span>{tText("Live Charts")}</span>
          </span>
          <span className="text-slate-500">-&gt;</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectPrimaryTab("calendar")}
          className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-[#091227]/95 px-4 py-3 text-left text-xs font-semibold text-slate-100 transition hover:border-sky-500/50"
        >
          <span className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-400" />
            <span>{tText("Economic Calendar")}</span>
          </span>
          <span className="text-slate-500">-&gt;</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectPrimaryTab("screener")}
          className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-[#091227]/95 px-4 py-3 text-left text-xs font-semibold text-slate-100 transition hover:border-sky-500/50"
        >
          <span className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-400" />
            <span>{tText("Stock Screener")}</span>
          </span>
          <span className="text-slate-500">-&gt;</span>
        </button>
      </div>

      {activeSubPageItem.viewMode === "charts" ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-4">
          <div className="space-y-4 xl:col-span-3">
            <Card
              title={`${activeInstrument.name} (${activeInstrument.symbol})`}
              subtitle={`${tText(activeSubPageItem.label)} · ${activeInstrument.currency}`}
              action={
                <div className="flex items-center gap-2">
                  <span className="tabular-nums text-sm font-bold text-white">
                    {formatPrice(activeInstrument.price)}
                  </span>
                  <span
                    className={`tabular-nums rounded px-2 py-0.5 text-xs font-bold ${
                      isPositiveActive
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {activeInstrument.change >= 0 ? "+" : ""}
                    {formatPrice(activeInstrument.change)} ({activeInstrument.changePct >= 0 ? "+" : ""}
                    {activeInstrument.changePct.toFixed(2)}%)
                  </span>
                </div>
              }
            >
              <TradingViewAdvancedWidget symbol={activeInstrument.tvSymbol} height={500} />
            </Card>
          </div>

          <div className="space-y-4">
            <Card title={tText("Watchlist")} subtitle={`${watchlistSymbols.length} ${tText("Instrument")}`}>
              <div className="space-y-1.5">
                {instruments
                  .filter((i) => watchlistSymbols.includes(i.symbol.toUpperCase()))
                  .map((item) => {
                    const up = item.changePct >= 0;
                    return (
                      <div
                        key={item.symbol}
                        onClick={() => setSelectedSymbol(item.symbol)}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                          item.symbol === activeInstrument.symbol
                            ? "border-sky-500/50 bg-sky-500/15"
                            : "border-slate-800 bg-[#060e21]/90 hover:border-slate-700"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-white">{item.name}</p>
                          <p className="text-[10px] text-slate-400">{item.symbol}</p>
                        </div>
                        <div className="text-right">
                          <p className="tabular-nums font-bold text-white">{formatPrice(item.price)}</p>
                          <p className={`tabular-nums text-[11px] font-semibold ${up ? "text-emerald-400" : "text-rose-400"}`}>
                            {up ? "+" : ""}
                            {item.changePct.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>

            <Card title={tText("Popular Instruments")} subtitle={`${filteredInstruments.length} ${tText("Instrument")}`}>
              <div className="max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
                {filteredInstruments.map((inst) => {
                  const up = inst.changePct >= 0;
                  const starred = watchlistSymbols.includes(inst.symbol.toUpperCase());
                  return (
                    <div
                      key={inst.symbol}
                      onClick={() => setSelectedSymbol(inst.symbol)}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800/80 bg-[#060e21]/85 px-3 py-2 text-xs hover:border-slate-700"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{inst.name}</p>
                        <p className="text-[10px] text-slate-400">{inst.symbol}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="tabular-nums font-semibold text-white">{formatPrice(inst.price)}</p>
                          <p className={`tabular-nums text-[10px] font-semibold ${up ? "text-emerald-400" : "text-rose-400"}`}>
                            {up ? "+" : ""}
                            {inst.changePct.toFixed(2)}%
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(inst.symbol);
                          }}
                          aria-label={`Star ${inst.symbol}`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              starred ? "fill-amber-300 text-amber-300" : "text-slate-500 hover:text-amber-300"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      ) : activeSubPageItem.viewMode === "news" ? (
        <Card
          title={`${tText(activePrimarySection.label)} - ${tText(activeSubPageItem.label)}`}
          subtitle="English Headlines & Market Dispatches"
        >
          <div data-no-translate="true" className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MARKET_NEWS_FEED.map((article) => (
              <div
                key={article.id}
                onClick={() => {
                  setSelectedSymbol(article.ticker);
                  handleSelectPrimaryTab("charts");
                }}
                className="cursor-pointer rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-4 transition hover:border-sky-500/50"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-bold text-sky-300">
                    {article.ticker}
                  </span>
                  <span>
                    {article.source} · {article.time}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-white">{article.headline}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{article.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : activeSubPageItem.viewMode === "calendar" ? (
        <Card title={tText(activeSubPageItem.label)} subtitle="Schedule & Releases" noPadding>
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
                {CALENDAR_EVENTS.filter(
                  (e) => activeSubPageItem.key === "eco-cal" || e.sub === activeSubPageItem.key
                ).map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-900/50">
                    <td className="tabular-nums px-4 py-3 font-medium text-slate-200">{ev.time}</td>
                    <td className="px-4 py-3 font-bold text-sky-300">{ev.country}</td>
                    <td className="px-4 py-3 font-medium text-white">{ev.title}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          ev.impact === "High"
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {ev.impact}
                      </span>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-emerald-300">
                      {ev.actual}
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">{ev.forecast}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-400">{ev.prev}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : activeSubPageItem.viewMode === "heatmap" ? (
        <Card title={tText("Stock Heatmap")} subtitle="Live Session Performance Matrix">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {instruments.map((item) => {
              const up = item.changePct >= 0;
              return (
                <div
                  key={item.symbol}
                  onClick={() => {
                    setSelectedSymbol(item.symbol);
                    handleSelectPrimaryTab("charts");
                  }}
                  className={`cursor-pointer rounded-xl border p-3.5 transition ${
                    up
                      ? "border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25"
                      : "border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{item.symbol}</span>
                    <span className={`tabular-nums text-xs font-bold ${up ? "text-emerald-300" : "text-rose-300"}`}>
                      {up ? "+" : ""}
                      {item.changePct.toFixed(2)}%
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-slate-300">{item.name}</p>
                  <p className="tabular-nums mt-2 text-sm font-bold text-white">{formatPrice(item.price)}</p>
                </div>
              );
            })}
          </div>
        </Card>
      ) : activeSubPageItem.viewMode === "converter" ? (
        <Card title={tText("Currency Converter")} subtitle="Real-Time FX Cross Rates">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-400">Amount</label>
              <input
                type="number"
                value={fxAmount}
                onChange={(e) => setFxAmount(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#060e21] px-3 py-2 text-sm font-semibold text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400">Pair</label>
              <select
                value={fxPair}
                onChange={(e) =>
                  setFxPair(e.target.value as "EUR/USD" | "USD/KRW" | "USD/UZS" | "USD/RUB")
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
              <p className="text-[11px] font-semibold text-sky-300">{fxPair}</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-white">{formatPrice(convertedFx)}</p>
              <p className="tabular-nums text-[11px] text-slate-400">1 = {formatPrice(selectedFxObj.price)}</p>
            </div>
          </div>
        </Card>
      ) : activeSubPageItem.viewMode === "calculator" || activeSubPageItem.viewMode === "fed-rate" ? (
        <Card title={tText(activeSubPageItem.label)} subtitle="Pivot, Fibonacci & Rate Levels">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-slate-400">{tText("High")}</label>
              <input
                type="number"
                value={calcHigh}
                onChange={(e) => setCalcHigh(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400">{tText("Low")}</label>
              <input
                type="number"
                value={calcLow}
                onChange={(e) => setCalcLow(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400">{tText("Last")}</label>
              <input
                type="number"
                value={calcClose}
                onChange={(e) => setCalcClose(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060e21] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-lg border border-slate-800 bg-[#060e21] p-3">
              <p className="text-[10px] text-slate-400">Pivot (P)</p>
              <p className="tabular-nums mt-1 text-sm font-bold text-white">{formatPrice(pivotPoint)}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#060e21] p-3">
              <p className="text-[10px] text-emerald-400">Resistance R1</p>
              <p className="tabular-nums mt-1 text-sm font-bold text-emerald-300">{formatPrice(r1)}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#060e21] p-3">
              <p className="text-[10px] text-rose-400">Support S1</p>
              <p className="tabular-nums mt-1 text-sm font-bold text-rose-300">{formatPrice(s1)}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#060e21] p-3">
              <p className="text-[10px] text-sky-400">Fib 38.2%</p>
              <p className="tabular-nums mt-1 text-sm font-bold text-sky-300">{formatPrice(fib382)}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#060e21] p-3">
              <p className="text-[10px] text-sky-400">Fib 61.8% (50%: {formatPrice(fib500)})</p>
              <p className="tabular-nums mt-1 text-sm font-bold text-sky-300">{formatPrice(fib618)}</p>
            </div>
          </div>
        </Card>
      ) : activeSubPageItem.viewMode === "technical" ? (
        <Card title={tText(activeSubPageItem.label)} subtitle="RSI (14) · MA (50) · MA (200)" noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#060e21] text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">{tText("Instrument")}</th>
                  <th className="px-4 py-3 text-right">{tText("Last")}</th>
                  <th className="px-4 py-3 text-right">RSI (14)</th>
                  <th className="px-4 py-3 text-right">MA (50)</th>
                  <th className="px-4 py-3 text-right">MA (200)</th>
                  <th className="px-4 py-3 text-right">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredInstruments.map((row) => (
                  <tr key={row.symbol} onClick={() => setSelectedSymbol(row.symbol)} className="cursor-pointer hover:bg-slate-900/60">
                    <td className="px-4 py-3 font-bold text-white">
                      {row.symbol} <span className="font-normal text-slate-400">{row.name}</span>
                    </td>
                    <td className="tabular-nums px-4 py-3 text-right font-semibold text-white">{formatPrice(row.price)}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">{row.rsi14.toFixed(1)}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">{formatPrice(row.ma50)}</td>
                    <td className="tabular-nums px-4 py-3 text-right text-slate-200">{formatPrice(row.ma200)}</td>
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
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <Card
              title={`${activeInstrument.name} (${activeInstrument.symbol})`}
              subtitle={`${tText(activeSubPageItem.label)} · ${activeInstrument.currency}`}
              className="xl:col-span-2"
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectPrimaryTab("charts")}
                    className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    {tText("Live Charts")}
                  </button>
                  <Link
                    href={`/research?q=${encodeURIComponent(activeInstrument.symbol)}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060e21] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white"
                  >
                    <span>{tText("Research")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              }
            >
              <TradingViewAdvancedWidget symbol={activeInstrument.tvSymbol} height={380} />
            </Card>

            <Card title={tText("Popular Instruments")} subtitle={`${filteredInstruments.length} ${tText("Instrument")}`}>
              <div className="max-h-[410px] space-y-1.5 overflow-y-auto pr-1">
                {filteredInstruments.map((inst) => {
                  const up = inst.changePct >= 0;
                  const starred = watchlistSymbols.includes(inst.symbol.toUpperCase());
                  return (
                    <div
                      key={inst.symbol}
                      onClick={() => setSelectedSymbol(inst.symbol)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                        inst.symbol === activeInstrument.symbol
                          ? "border-sky-500/50 bg-sky-500/15"
                          : "border-slate-800/80 bg-[#060e21]/85 hover:border-slate-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-white">{inst.name}</p>
                        <p className="text-[11px] text-slate-400">{inst.symbol}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="tabular-nums font-bold text-white">{formatPrice(inst.price)}</p>
                          <p className={`tabular-nums text-[11px] font-semibold ${up ? "text-emerald-400" : "text-rose-400"}`}>
                            {up ? "+" : ""}
                            {inst.changePct.toFixed(2)}%
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(inst.symbol);
                          }}
                          aria-label={`Star ${inst.symbol}`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              starred ? "fill-amber-300 text-amber-300" : "text-slate-500 hover:text-amber-300"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <Card title={`${tText(activeSubPageItem.label)} - ${tText("All Screened Assets")}`} subtitle="Live Quotes" noPadding>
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
                          <span className="font-bold text-white">{row.symbol}</span>
                          <span className="ml-2 text-slate-400">{row.name}</span>
                        </td>
                        <td className="tabular-nums px-4 py-3 text-right font-semibold text-white">
                          {formatPrice(row.price)}
                        </td>
                        <td className={`tabular-nums px-4 py-3 text-right font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>
                          {row.change >= 0 ? "+" : ""}
                          {formatPrice(row.change)}
                        </td>
                        <td className={`tabular-nums px-4 py-3 text-right font-semibold ${up ? "text-emerald-400" : "text-rose-400"}`}>
                          {row.changePct >= 0 ? "+" : ""}
                          {row.changePct.toFixed(2)}%
                        </td>
                        <td className="tabular-nums px-4 py-3 text-right text-slate-200">{formatPrice(row.high)}</td>
                        <td className="tabular-nums px-4 py-3 text-right text-slate-200">{formatPrice(row.low)}</td>
                        <td className="tabular-nums px-4 py-3 text-right text-slate-300">{row.volumeLabel}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
