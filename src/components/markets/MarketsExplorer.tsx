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

type IndexId =
  | "US500"
  | "GLOBAL"
  | "NDX100"
  | "US30"
  | "FTSE100"
  | "DAX40"
  | "CAC40"
  | "KOSPI200"
  | "NI225"
  | "HSI"
  | "TAIEX"
  | "NIFTY50"
  | "TSX60";

type Top10Country =
  | "United States"
  | "China"
  | "Japan"
  | "India"
  | "United Kingdom"
  | "France"
  | "Canada"
  | "South Korea"
  | "Germany"
  | "Taiwan";

type ToolSubTab =
  | "currency"
  | "pip"
  | "margin"
  | "profit"
  | "pivot"
  | "fibonacci"
  | "compound"
  | "position";

interface StockItem {
  id: string;
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  indexes: IndexId[];
  price: number;
  change1d: number;
  change1w: number;
  change1m: number;
  rsi: number;
  weight: number;
}

interface TreemapRect {
  item: StockItem;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CalendarRow {
  date: string;
  time: string;
  event: string;
  impact: "High" | "Medium";
  forecast: string;
  previous: string;
}

interface NewsRow {
  id: string;
  country: Top10Country;
  title: string;
  source: string;
  time: string;
  summary: string;
}

const INDEX_OPTIONS: { id: IndexId; label: string; region: string }[] = [
  { id: "US500", label: "US 500", region: "S&P 500" },
  { id: "GLOBAL", label: "Global Index", region: "Worldwide" },
  { id: "NDX100", label: "Nasdaq 100", region: "United States" },
  { id: "US30", label: "US 30", region: "United States" },
  { id: "FTSE100", label: "FTSE 100", region: "United Kingdom" },
  { id: "DAX40", label: "DAX", region: "Germany" },
  { id: "CAC40", label: "CAC 40", region: "France" },
  { id: "KOSPI200", label: "KOSPI 200", region: "South Korea" },
  { id: "NI225", label: "Nikkei 225", region: "Japan" },
  { id: "HSI", label: "Hang Seng", region: "China / HK" },
  { id: "TAIEX", label: "TAIEX", region: "Taiwan" },
  { id: "NIFTY50", label: "Nifty 50", region: "India" },
  { id: "TSX60", label: "S&P/TSX 60", region: "Canada" },
];

const TOP_10_COUNTRIES: Top10Country[] = [
  "United States",
  "China",
  "Japan",
  "India",
  "United Kingdom",
  "France",
  "Canada",
  "South Korea",
  "Germany",
  "Taiwan",
];

const BASE_SP500_LEADERS: {
  symbol: string;
  tvSymbol: string;
  name: string;
  sector: string;
  price: number;
  change1d: number;
  weight: number;
}[] = [
  { symbol: "NVDA", tvSymbol: "NASDAQ:NVDA", name: "NVIDIA Corp.", sector: "Technology", price: 148.2, change1d: 3.16, weight: 140 },
  { symbol: "AAPL", tvSymbol: "NASDAQ:AAPL", name: "Apple Inc.", sector: "Technology", price: 236.4, change1d: -0.95, weight: 135 },
  { symbol: "MSFT", tvSymbol: "NASDAQ:MSFT", name: "Microsoft Corp.", sector: "Technology", price: 442.1, change1d: -2.15, weight: 130 },
  { symbol: "AVGO", tvSymbol: "NASDAQ:AVGO", name: "Broadcom Inc.", sector: "Technology", price: 184.6, change1d: 6.48, weight: 52 },
  { symbol: "MU", tvSymbol: "NASDAQ:MU", name: "Micron Tech", sector: "Technology", price: 108.4, change1d: 6.34, weight: 32 },
  { symbol: "AMD", tvSymbol: "NASDAQ:AMD", name: "AMD Inc.", sector: "Technology", price: 142.8, change1d: 8.78, weight: 34 },
  { symbol: "ORCL", tvSymbol: "NYSE:ORCL", name: "Oracle Corp.", sector: "Technology", price: 188.4, change1d: -0.84, weight: 28 },
  { symbol: "PLTR", tvSymbol: "NASDAQ:PLTR", name: "Palantir Tech", sector: "Technology", price: 66.8, change1d: 8.21, weight: 26 },
  { symbol: "CRM", tvSymbol: "NYSE:CRM", name: "Salesforce Inc.", sector: "Technology", price: 328.5, change1d: 3.57, weight: 24 },
  { symbol: "CSCO", tvSymbol: "NASDAQ:CSCO", name: "Cisco Systems", sector: "Technology", price: 58.9, change1d: 0.64, weight: 20 },
  { symbol: "IBM", tvSymbol: "NYSE:IBM", name: "IBM Corp.", sector: "Technology", price: 224.1, change1d: 0.02, weight: 18 },
  { symbol: "INTC", tvSymbol: "NASDAQ:INTC", name: "Intel Corp.", sector: "Technology", price: 24.6, change1d: 5.87, weight: 16 },
  { symbol: "AMZN", tvSymbol: "NASDAQ:AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", price: 214.8, change1d: 0.77, weight: 120 },
  { symbol: "TSLA", tvSymbol: "NASDAQ:TSLA", name: "Tesla Inc.", sector: "Consumer Cyclical", price: 342.9, change1d: 1.92, weight: 88 },
  { symbol: "HD", tvSymbol: "NYSE:HD", name: "Home Depot", sector: "Consumer Cyclical", price: 416.5, change1d: 0.26, weight: 34 },
  { symbol: "BKNG", tvSymbol: "NASDAQ:BKNG", name: "Booking Holdings", sector: "Consumer Cyclical", price: 5120, change1d: 1.08, weight: 18 },
  { symbol: "JPM", tvSymbol: "NYSE:JPM", name: "JPMorgan Chase", sector: "Financials", price: 246.7, change1d: 0.57, weight: 76 },
  { symbol: "V", tvSymbol: "NYSE:V", name: "Visa Inc.", sector: "Financials", price: 312.4, change1d: -0.66, weight: 64 },
  { symbol: "MA", tvSymbol: "NYSE:MA", name: "Mastercard Inc.", sector: "Financials", price: 528.0, change1d: -0.04, weight: 54 },
  { symbol: "BRK.B", tvSymbol: "NYSE:BRK.B", name: "Berkshire Hathaway", sector: "Financials", price: 478.2, change1d: 0.28, weight: 72 },
  { symbol: "BAC", tvSymbol: "NYSE:BAC", name: "Bank of America", sector: "Financials", price: 46.8, change1d: 0.09, weight: 34 },
  { symbol: "GS", tvSymbol: "NYSE:GS", name: "Goldman Sachs", sector: "Financials", price: 598.0, change1d: 2.18, weight: 22 },
  { symbol: "MS", tvSymbol: "NYSE:MS", name: "Morgan Stanley", sector: "Financials", price: 132.4, change1d: 1.87, weight: 20 },
  { symbol: "LLY", tvSymbol: "NYSE:LLY", name: "Eli Lilly & Co.", sector: "Healthcare", price: 812.0, change1d: -0.72, weight: 86 },
  { symbol: "JNJ", tvSymbol: "NYSE:JNJ", name: "Johnson & Johnson", sector: "Healthcare", price: 156.4, change1d: -1.49, weight: 58 },
  { symbol: "ABBV", tvSymbol: "NYSE:ABBV", name: "AbbVie Inc.", sector: "Healthcare", price: 194.2, change1d: -2.12, weight: 40 },
  { symbol: "MRK", tvSymbol: "NYSE:MRK", name: "Merck & Co.", sector: "Healthcare", price: 104.8, change1d: -0.36, weight: 32 },
  { symbol: "UNH", tvSymbol: "NYSE:UNH", name: "UnitedHealth", sector: "Healthcare", price: 589.1, change1d: -1.04, weight: 46 },
  { symbol: "GOOGL", tvSymbol: "NASDAQ:GOOGL", name: "Alphabet Inc.", sector: "Communication", price: 182.5, change1d: 1.46, weight: 105 },
  { symbol: "META", tvSymbol: "NASDAQ:META", name: "Meta Platforms", sector: "Communication", price: 598.3, change1d: 2.63, weight: 82 },
  { symbol: "NFLX", tvSymbol: "NASDAQ:NFLX", name: "Netflix Inc.", sector: "Communication", price: 892.0, change1d: -0.8, weight: 34 },
  { symbol: "DIS", tvSymbol: "NYSE:DIS", name: "Disney", sector: "Communication", price: 114.6, change1d: 2.23, weight: 24 },
  { symbol: "WMT", tvSymbol: "NYSE:WMT", name: "Walmart Inc.", sector: "Consumer Non-Cyclicals", price: 91.4, change1d: -2.2, weight: 68 },
  { symbol: "COST", tvSymbol: "NASDAQ:COST", name: "Costco Wholesale", sector: "Consumer Non-Cyclicals", price: 948.2, change1d: -0.32, weight: 48 },
  { symbol: "PG", tvSymbol: "NYSE:PG", name: "Procter & Gamble", sector: "Consumer Non-Cyclicals", price: 168.9, change1d: -0.72, weight: 44 },
  { symbol: "KO", tvSymbol: "NYSE:KO", name: "Coca-Cola Co.", sector: "Consumer Non-Cyclicals", price: 64.2, change1d: -1.97, weight: 36 },
  { symbol: "XOM", tvSymbol: "NYSE:XOM", name: "Exxon Mobil", sector: "Energy", price: 121.6, change1d: 0.58, weight: 54 },
  { symbol: "CVX", tvSymbol: "NYSE:CVX", name: "Chevron Corp.", sector: "Energy", price: 162.4, change1d: -0.84, weight: 36 },
  { symbol: "GE", tvSymbol: "NYSE:GE", name: "GE Aerospace", sector: "Industrials", price: 184.2, change1d: 1.5, weight: 32 },
  { symbol: "CAT", tvSymbol: "NYSE:CAT", name: "Caterpillar Inc.", sector: "Industrials", price: 398.7, change1d: 2.34, weight: 28 },
  { symbol: "RTX", tvSymbol: "NYSE:RTX", name: "RTX Corp.", sector: "Industrials", price: 122.4, change1d: 1.27, weight: 24 },
  { symbol: "GEV", tvSymbol: "NYSE:GEV", name: "GE Vernova", sector: "Utilities", price: 334.0, change1d: 3.43, weight: 22 },
  { symbol: "PLD", tvSymbol: "NYSE:PLD", name: "Prologis Inc.", sector: "Real Estate", price: 112.4, change1d: 0.54, weight: 18 },
  { symbol: "LIN", tvSymbol: "NYSE:LIN", name: "Linde plc", sector: "Basic Materials", price: 468.2, change1d: 0.68, weight: 24 },
];

const SECTORS = [
  "Technology",
  "Financials",
  "Healthcare",
  "Consumer Cyclical",
  "Communication",
  "Consumer Non-Cyclicals",
  "Industrials",
  "Energy",
  "Utilities",
  "Real Estate",
  "Basic Materials",
];

// 500 stocks in US 500 with realistic market-cap weights so small stocks render small
const SP500_STOCKS: StockItem[] = Array.from({ length: 500 }, (_, i) => {
  const num = i + 1;
  if (i < BASE_SP500_LEADERS.length) {
    const b = BASE_SP500_LEADERS[i];
    return {
      id: `sp500-${num}`,
      symbol: b.symbol,
      tvSymbol: b.tvSymbol,
      name: b.name,
      sector: b.sector,
      indexes: ["US500", "GLOBAL"],
      price: b.price,
      change1d: b.change1d,
      change1w: Number((b.change1d * 1.9).toFixed(2)),
      change1m: Number((b.change1d * 3.6).toFixed(2)),
      rsi: Number((50 + b.change1d * 2.2).toFixed(1)),
      weight: b.weight,
    };
  }
  const sector = SECTORS[i % SECTORS.length];
  const sym = `S${String(num).padStart(3, "0")}`;
  const rawChg = (((num * 17) % 71) - 33) / 10;
  const chg1d = Number((rawChg === 0 ? 0.45 : rawChg).toFixed(2));
  const price = Number((28 + ((num * 31.4) % 450)).toFixed(2));
  const smallWeight = Number((2.5 + ((num * 7) % 9)).toFixed(1));
  return {
    id: `sp500-${num}`,
    symbol: sym,
    tvSymbol: "NASDAQ:AAPL",
    name: `Constituent ${num}`,
    sector,
    indexes: num % 3 === 0 ? ["US500", "GLOBAL"] : ["US500"],
    price,
    change1d: chg1d,
    change1w: Number((chg1d * 1.8).toFixed(2)),
    change1m: Number((chg1d * 3.4).toFixed(2)),
    rsi: Number((50 + chg1d * 2.1).toFixed(1)),
    weight: smallWeight,
  };
});

const EXTRA_INDEX_STOCKS: StockItem[] = [
  { id: "kr-005930", symbol: "005930", tvSymbol: "KRX:005930", name: "Samsung Electronics", sector: "Technology", indexes: ["KOSPI200", "GLOBAL"], price: 58400, change1d: 2.45, change1w: 4.1, change1m: 3.8, rsi: 62.1, weight: 90 },
  { id: "kr-000660", symbol: "000660", tvSymbol: "KRX:000660", name: "SK Hynix", sector: "Technology", indexes: ["KOSPI200", "GLOBAL"], price: 194500, change1d: 4.1, change1w: 7.8, change1m: 11.4, rsi: 68.9, weight: 64 },
  { id: "tw-2330", symbol: "2330", tvSymbol: "TWSE:2330", name: "TSMC", sector: "Technology", indexes: ["TAIEX", "GLOBAL"], price: 1065, change1d: 3.2, change1w: 5.6, change1m: 10.2, rsi: 65.4, weight: 110 },
  { id: "jp-8035", symbol: "8035", tvSymbol: "TSE:8035", name: "Tokyo Electron", sector: "Technology", indexes: ["NI225", "GLOBAL"], price: 24650, change1d: 3.45, change1w: 6.2, change1m: 9.1, rsi: 66.8, weight: 46 },
  { id: "jp-7203", symbol: "7203", tvSymbol: "TSE:7203", name: "Toyota Motor", sector: "Consumer Cyclical", indexes: ["NI225", "GLOBAL"], price: 2745, change1d: 1.65, change1w: 2.9, change1m: 4.6, rsi: 58.6, weight: 62 },
  { id: "hk-0700", symbol: "0700", tvSymbol: "HKEX:0700", name: "Tencent Holdings", sector: "Communication", indexes: ["HSI", "GLOBAL"], price: 418.2, change1d: -1.45, change1w: -2.2, change1m: 1.4, rsi: 45.2, weight: 74 },
  { id: "hk-9988", symbol: "9988", tvSymbol: "HKEX:9988", name: "Alibaba Group", sector: "Consumer Cyclical", indexes: ["HSI", "GLOBAL"], price: 89.4, change1d: -2.18, change1w: -3.5, change1m: -4.2, rsi: 42.6, weight: 48 },
  { id: "uk-SHEL", symbol: "SHEL", tvSymbol: "LSE:SHEL", name: "Shell plc", sector: "Energy", indexes: ["FTSE100", "GLOBAL"], price: 2610, change1d: 2.15, change1w: 3.8, change1m: 5.2, rsi: 60.9, weight: 52 },
  { id: "uk-AZN", symbol: "AZN", tvSymbol: "LSE:AZN", name: "AstraZeneca", sector: "Healthcare", indexes: ["FTSE100", "GLOBAL"], price: 10640, change1d: 0.72, change1w: 1.6, change1m: 2.9, rsi: 54.5, weight: 56 },
  { id: "de-SAP", symbol: "SAP", tvSymbol: "XETR:SAP", name: "SAP SE", sector: "Technology", indexes: ["DAX40", "GLOBAL"], price: 228.9, change1d: 1.74, change1w: 3.1, change1m: 6.7, rsi: 59.3, weight: 58 },
  { id: "fr-MC", symbol: "MC", tvSymbol: "EURONEXT:MC", name: "LVMH", sector: "Consumer Cyclical", indexes: ["CAC40", "GLOBAL"], price: 618.4, change1d: -0.88, change1w: -1.9, change1m: -3.1, rsi: 47.0, weight: 54 },
  { id: "in-RELIANCE", symbol: "RELIANCE", tvSymbol: "NSE:RELIANCE", name: "Reliance Industries", sector: "Energy", indexes: ["NIFTY50", "GLOBAL"], price: 1292.4, change1d: 1.45, change1w: 2.6, change1m: 4.9, rsi: 58.1, weight: 45 },
  { id: "ca-RY", symbol: "RY", tvSymbol: "TSX:RY", name: "Royal Bank of Canada", sector: "Financials", indexes: ["TSX60", "GLOBAL"], price: 174.2, change1d: 0.85, change1w: 1.9, change1m: 4.6, rsi: 55.4, weight: 42 },
];

const ALL_STOCKS: StockItem[] = [...SP500_STOCKS, ...EXTRA_INDEX_STOCKS];

// Proportional slice treemap layout inside a bounding box
function layoutProportionalTreemap(
  items: StockItem[],
  x: number,
  y: number,
  w: number,
  h: number
): TreemapRect[] {
  if (!items.length || w <= 0 || h <= 0) return [];
  const sorted = [...items].sort((a, b) => b.weight - a.weight);
  const totalWeight = sorted.reduce((s, it) => s + Math.max(it.weight, 0.5), 0);

  const rects: TreemapRect[] = [];
  let cx = x;
  let cy = y;
  let cw = w;
  let ch = h;
  let remWeight = totalWeight;
  let idx = 0;

  while (idx < sorted.length && cw > 1 && ch > 1 && remWeight > 0) {
    const horizontal = cw >= ch;
    const stripCount = Math.min(3, sorted.length - idx);
    const slice = sorted.slice(idx, idx + stripCount);
    const sliceWeight = slice.reduce((s, it) => s + Math.max(it.weight, 0.5), 0);
    const ratio = Math.min(1, sliceWeight / remWeight);

    if (horizontal) {
      const stripW = cw * ratio;
      let yCursor = cy;
      slice.forEach((item, sIdx) => {
        const itemRatio = Math.max(item.weight, 0.5) / sliceWeight;
        const itemH = sIdx === slice.length - 1 ? cy + ch - yCursor : ch * itemRatio;
        rects.push({ item, x: cx, y: yCursor, w: stripW, h: Math.max(itemH, 0) });
        yCursor += itemH;
      });
      cx += stripW;
      cw -= stripW;
    } else {
      const stripH = ch * ratio;
      let xCursor = cx;
      slice.forEach((item, sIdx) => {
        const itemRatio = Math.max(item.weight, 0.5) / sliceWeight;
        const itemW = sIdx === slice.length - 1 ? cx + cw - xCursor : cw * itemRatio;
        rects.push({ item, x: xCursor, y: cy, w: Math.max(itemW, 0), h: stripH });
        xCursor += itemW;
      });
      cy += stripH;
      ch -= stripH;
    }

    remWeight -= sliceWeight;
    idx += stripCount;
  }

  return rects;
}

const COUNTRY_CALENDAR_DATA: Record<Top10Country, CalendarRow[]> = {
  "United States": [
    { date: "Dec 04", time: "22:30 KST", event: "Non-Farm Payrolls (NFP)", impact: "High", forecast: "+185K", previous: "+162K" },
    { date: "Dec 10", time: "22:30 KST", event: "US CPI Inflation (YoY)", impact: "High", forecast: "2.7%", previous: "2.6%" },
    { date: "Dec 11", time: "04:00 KST", event: "FOMC Interest Rate Decision", impact: "High", forecast: "4.50%", previous: "4.75%" },
  ],
  China: [
    { date: "Dec 03", time: "10:45 KST", event: "Caixin Services PMI", impact: "High", forecast: "52.4", previous: "52.0" },
    { date: "Dec 09", time: "10:30 KST", event: "China CPI Inflation (YoY)", impact: "High", forecast: "0.5%", previous: "0.3%" },
  ],
  Japan: [
    { date: "Dec 08", time: "08:50 KST", event: "Japan Q3 GDP (QoQ)", impact: "High", forecast: "0.3%", previous: "0.2%" },
    { date: "Dec 19", time: "12:00 KST", event: "Bank of Japan Rate Decision", impact: "High", forecast: "0.25%", previous: "0.25%" },
  ],
  India: [
    { date: "Dec 06", time: "13:30 KST", event: "RBI Repo Rate Decision", impact: "High", forecast: "6.50%", previous: "6.50%" },
    { date: "Dec 12", time: "21:00 KST", event: "India CPI Inflation (YoY)", impact: "High", forecast: "5.5%", previous: "6.2%" },
  ],
  "United Kingdom": [
    { date: "Dec 13", time: "16:00 KST", event: "Monthly GDP (MoM)", impact: "High", forecast: "0.2%", previous: "-0.1%" },
    { date: "Dec 19", time: "21:00 KST", event: "Bank of England Bank Rate", impact: "High", forecast: "4.75%", previous: "4.75%" },
  ],
  France: [
    { date: "Dec 11", time: "16:45 KST", event: "France CPI (YoY)", impact: "High", forecast: "1.4%", previous: "1.2%" },
    { date: "Dec 12", time: "22:15 KST", event: "ECB Rate Decision", impact: "High", forecast: "3.00%", previous: "3.25%" },
  ],
  Canada: [
    { date: "Dec 06", time: "22:30 KST", event: "Employment & Jobless Rate", impact: "High", forecast: "6.5%", previous: "6.5%" },
    { date: "Dec 11", time: "23:45 KST", event: "Bank of Canada Policy Rate", impact: "High", forecast: "3.25%", previous: "3.75%" },
  ],
  "South Korea": [
    { date: "Dec 03", time: "08:00 KST", event: "South Korea GDP (QoQ)", impact: "High", forecast: "0.2%", previous: "0.1%" },
    { date: "Dec 05", time: "08:00 KST", event: "CPI Inflation (YoY)", impact: "High", forecast: "1.6%", previous: "1.3%" },
  ],
  Germany: [
    { date: "Dec 06", time: "16:00 KST", event: "Industrial Production (MoM)", impact: "High", forecast: "-0.8%", previous: "-2.5%" },
    { date: "Dec 11", time: "16:00 KST", event: "Germany CPI (YoY)", impact: "High", forecast: "2.2%", previous: "2.0%" },
  ],
  Taiwan: [
    { date: "Dec 05", time: "17:00 KST", event: "Export Orders (YoY)", impact: "High", forecast: "+8.5%", previous: "+4.9%" },
    { date: "Dec 19", time: "16:00 KST", event: "CBC Rate Decision", impact: "High", forecast: "2.00%", previous: "2.00%" },
  ],
};

const GLOBAL_NEWS_ITEMS: NewsRow[] = [
  { id: "n1", country: "United States", title: "US 500 tech, financials, and energy react ahead of payrolls and CPI", source: "Global Wire", time: "10m ago", summary: "Large-cap US equities trade across semiconductor, banking, and energy themes." },
  { id: "n2", country: "China", title: "China services PMI and stimulus headlines shape Asia-Pacific trading", source: "Asia Desk", time: "22m ago", summary: "Hong Kong and mainland indices balance domestic demand and policy signals." },
  { id: "n3", country: "Japan", title: "Nikkei 225 exporters and chip equipment stocks watch currency moves", source: "Tokyo Desk", time: "31m ago", summary: "Tokyo Electron and Toyota respond to rate and export outlooks." },
  { id: "n4", country: "India", title: "Nifty 50 large caps track RBI policy and domestic credit growth", source: "Mumbai Desk", time: "40m ago", summary: "Indian banks, IT firms, and energy majors stay in focus." },
  { id: "n5", country: "United Kingdom", title: "FTSE 100 energy and pharma majors adjust to sterling and BoE path", source: "London Desk", time: "49m ago", summary: "Shell and AstraZeneca anchor London benchmark activity." },
  { id: "n6", country: "France", title: "CAC 40 luxury and industrial leaders weigh European demand data", source: "Paris Desk", time: "58m ago", summary: "LVMH and TotalEnergies remain key index drivers." },
  { id: "n7", country: "Canada", title: "S&P/TSX 60 banks and energy producers track rate cuts and commodities", source: "Toronto Desk", time: "1h ago", summary: "Royal Bank and Enbridge lead Canadian large-cap flows." },
  { id: "n8", country: "South Korea", title: "KOSPI 200 memory chipmakers hold attention on global AI server demand", source: "Seoul Desk", time: "1h ago", summary: "SK Hynix and Samsung Electronics move with semiconductor sentiment." },
  { id: "n9", country: "Germany", title: "DAX software and industrial names monitor Eurozone factory output", source: "Frankfurt Desk", time: "2h ago", summary: "SAP and Siemens anchor German blue-chip activity." },
  { id: "n10", country: "Taiwan", title: "TAIEX foundry leaders track global semiconductor order momentum", source: "Taipei Desk", time: "2h ago", summary: "TSMC leads Taiwan benchmark weightings." },
];

const FX_RATES_USD: Record<string, number> = {
  USD: 1,
  KRW: 1384.5,
  EUR: 0.9223,
  JPY: 152.8,
  GBP: 0.7834,
  UZS: 12850.0,
  CNY: 7.241,
};

function getTileStyle(pct: number): React.CSSProperties {
  if (pct >= 3.0) return { backgroundColor: "#15803d" };
  if (pct >= 1.5) return { backgroundColor: "#16a34a" };
  if (pct > 0) return { backgroundColor: "#227a48" };
  if (pct === 0) return { backgroundColor: "#475569" };
  if (pct > -1.2) return { backgroundColor: "#8f2d34" };
  if (pct > -2.5) return { backgroundColor: "#b91c1c" };
  return { backgroundColor: "#991b1b" };
}

export function MarketsExplorer() {
  const { tText } = useLanguage();

  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [selectedIndex, setSelectedIndex] = useState<IndexId>("US500");
  const [indexDropdownOpen, setIndexDropdownOpen] = useState<boolean>(false);
  const [perfHorizon, setPerfHorizon] = useState<"1d" | "1w" | "1m">("1d");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);

  const [calendarCountry, setCalendarCountry] = useState<Top10Country | null>(null);
  const [countryFilterOpen, setCountryFilterOpen] = useState<boolean>(false);
  const [selectedNewsCountry, setSelectedNewsCountry] = useState<Top10Country | "All">("All");

  const [selectedTvSymbol, setSelectedTvSymbol] = useState<string>("NASDAQ:NVDA");
  const [watchlist, setWatchlist] = useState<string[]>([
    "NASDAQ:NVDA",
    "KRX:005930",
    "TWSE:2330",
    "NASDAQ:AAPL",
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTool, setActiveTool] = useState<ToolSubTab>("currency");

  // Calculator states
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

  const getPct = (s: StockItem) =>
    perfHorizon === "1d" ? s.change1d : perfHorizon === "1w" ? s.change1w : s.change1m;

  const filteredStocks = useMemo(() => {
    const inIndex = ALL_STOCKS.filter((s) => s.indexes.includes(selectedIndex));
    const basePool = inIndex.length > 0 ? inIndex : SP500_STOCKS;

    if (!searchQuery.trim()) return basePool;
    const q = searchQuery.toLowerCase();
    return basePool.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q)
    );
  }, [selectedIndex, searchQuery]);

  const sectorBuckets = useMemo(() => {
    const map: Record<string, StockItem[]> = {};
    for (const s of filteredStocks) {
      if (!map[s.sector]) map[s.sector] = [];
      map[s.sector].push(s);
    }
    return Object.entries(map).sort((a, b) => {
      const wA = a[1].reduce((acc, x) => acc + x.weight, 0);
      const wB = b[1].reduce((acc, x) => acc + x.weight, 0);
      return wB - wA;
    });
  }, [filteredStocks]);

  const flatTreemapRects = useMemo(
    () => layoutProportionalTreemap(filteredStocks, 0, 0, 100, 100),
    [filteredStocks]
  );

  const visibleNews = useMemo(() => {
    if (selectedNewsCountry === "All") return GLOBAL_NEWS_ITEMS;
    return GLOBAL_NEWS_ITEMS.filter((n) => n.country === selectedNewsCountry);
  }, [selectedNewsCountry]);

  const openChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setIndexDropdownOpen(false);
    setActiveTab("charts");
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Heat Map" },
    { id: "watchlist", label: "My Watchlist" },
    { id: "news", label: "News" },
    { id: "analysis", label: "Analysis" },
    { id: "charts", label: "Charts" },
    { id: "technical", label: "Technical" },
    { id: "tools", label: "Tools" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "screener", label: "Stock Screener" },
  ];

  const toolItems: { id: ToolSubTab; label: string }[] = [
    { id: "currency", label: "Currency Converter" },
    { id: "pip", label: "Pip Calculator" },
    { id: "margin", label: "Margin Calculator" },
    { id: "profit", label: "Profit Calculator" },
    { id: "pivot", label: "Pivot Point" },
    { id: "fibonacci", label: "Fibonacci" },
    { id: "compound", label: "Compound Interest" },
    { id: "position", label: "Position Size & Risk" },
  ];

  const convertedFx =
    ((Number(fxAmount) || 0) / (FX_RATES_USD[fxFrom] || 1)) * (FX_RATES_USD[fxTo] || 1);
  const pipValueUsd = (Number(pipLots) || 0) * (pipPair.includes("JPY") ? 6.54 : 10);
  const requiredMargin =
    (Number(marginLeverage) || 1) > 0
      ? (Number(marginPositionUsd) || 0) / (Number(marginLeverage) || 1)
      : 0;
  const tradeProfit =
    ((Number(profitClose) || 0) - (Number(profitOpen) || 0)) *
    (Number(profitUnits) || 0) *
    (profitSide === "buy" ? 1 : -1);

  const pH = Number(pivotHigh) || 0,
    pL = Number(pivotLow) || 0,
    pC = Number(pivotClose) || 0;
  const pp = (pH + pL + pC) / 3;
  const r1 = 2 * pp - pL,
    s1 = 2 * pp - pH,
    r2 = pp + (pH - pL),
    s2 = pp - (pH - pL),
    r3 = pH + 2 * (pp - pL),
    s3 = pL - 2 * (pH - pp);

  const fH = Number(fibHigh) || 0,
    fL = Number(fibLow) || 0,
    fDiff = fH - fL;
  const fibLevels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0].map((lvl) => ({
    pct: `${(lvl * 100).toFixed(1)}%`,
    price: fibTrend === "up" ? fH - fDiff * lvl : fL + fDiff * lvl,
  }));

  const futureValue = useMemo(() => {
    const P = Number(compInitial) || 0,
      PMT = Number(compMonthly) || 0,
      r = (Number(compRate) || 0) / 100 / 12,
      n = (Number(compYears) || 0) * 12;
    if (r === 0) return P + PMT * n;
    return P * Math.pow(1 + r, n) + PMT * ((Math.pow(1 + r, n) - 1) / r);
  }, [compInitial, compMonthly, compRate, compYears]);

  const riskDollars = (Number(accountSize) || 0) * ((Number(riskPct) || 0) / 100);
  const perShareRisk = Math.abs((Number(entryPrice) || 0) - (Number(stopLoss) || 0));
  const positionShares = perShareRisk > 0 ? Math.floor(riskDollars / perShareRisk) : 0;

  const activeIndexMeta = INDEX_OPTIONS.find((x) => x.id === selectedIndex)!;

  return (
    <div className="relative space-y-1.5">
      {/* Top Tab Bar */}
      <div className="rounded-lg border border-slate-800/90 bg-[#091227] px-2 py-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setIndexDropdownOpen(false);
                  setActiveTab(tab.id);
                }}
                className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#0284c7] text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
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
            placeholder={tText("Search ticker...")}
            className="w-44 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Pure Proportional Treemap Canvas */}
      {activeTab === "markets" && (
        <div className="relative space-y-1.5">
          {/* Minimal Index & View Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#091227] px-2.5 py-1.5">
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndexDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded border border-slate-700 bg-[#060e21] px-3 py-1 text-xs font-bold text-white hover:border-sky-500"
              >
                <span>{activeIndexMeta.label}</span>
                <span className="text-[10px] text-slate-400">
                  {indexDropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {indexDropdownOpen && (
                <div className="absolute left-0 top-9 z-50 max-h-80 w-56 overflow-y-auto rounded-lg border border-slate-700 bg-[#0b152e] py-1 shadow-2xl">
                  {INDEX_OPTIONS.map((idx) => (
                    <button
                      key={idx.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx.id);
                        setIndexDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition ${
                        selectedIndex === idx.id
                          ? "bg-sky-600/25 font-bold text-sky-300"
                          : "text-slate-200 hover:bg-slate-800"
                      }`}
                    >
                      <span>{idx.label}</span>
                      <span className="text-[10px] text-slate-400">{idx.region}</span>
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[11px] text-slate-400">
                {filteredStocks.length} stocks
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <select
                value={perfHorizon}
                onChange={(e) => setPerfHorizon(e.target.value as "1d" | "1w" | "1m")}
                className="rounded border border-slate-700 bg-[#060e21] px-2 py-1 text-xs font-semibold text-slate-200"
              >
                <option value="1d">1D</option>
                <option value="1w">1W</option>
                <option value="1m">1M</option>
              </select>

              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded border border-slate-700 bg-[#060e21] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-sky-500"
              >
                {groupBySector ? "Sectors ✓" : "Flat"}
              </button>
            </div>
          </div>

          {/* Treemap Area */}
          <div className="rounded-lg border border-slate-800 bg-[#040814] p-1.5">
            {groupBySector ? (
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                {sectorBuckets.map(([sectorName, items]) => {
                  const rects = layoutProportionalTreemap(items, 0, 0, 100, 100);
                  return (
                    <div
                      key={sectorName}
                      className="flex flex-col overflow-hidden border border-slate-700/90 bg-[#060d1f]"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 bg-[#0b152d] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-200">
                        <span className="truncate">{sectorName}</span>
                        <span className="text-slate-400">{items.length}</span>
                      </div>

                      <div className="relative h-64 w-full bg-[#040814]">
                        {rects.map(({ item, x, y, w, h }) => {
                          const pct = getPct(item);
                          const isLarge = w >= 32 && h >= 26;
                          const isMedium = w >= 16 && h >= 14;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => openChart(item.tvSymbol)}
                              title={`${item.symbol} (${item.name}) ${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`}
                              style={{
                                left: `${x}%`,
                                top: `${y}%`,
                                width: `${w}%`,
                                height: `${h}%`,
                                ...getTileStyle(pct),
                              }}
                              className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[#040814] px-0.5 text-center leading-none text-white transition hover:brightness-110"
                            >
                              {isLarge ? (
                                <>
                                  <span className="max-w-full truncate text-sm font-extrabold tracking-tight">
                                    {item.symbol}
                                  </span>
                                  <span className="mt-0.5 font-mono text-xs font-bold tabular-nums">
                                    {pct >= 0 ? "+" : ""}
                                    {pct.toFixed(2)}%
                                  </span>
                                </>
                              ) : isMedium ? (
                                <>
                                  <span className="max-w-full truncate text-[10px] font-bold">
                                    {item.symbol}
                                  </span>
                                  <span className="mt-0.5 font-mono text-[9px] font-semibold tabular-nums">
                                    {pct >= 0 ? "+" : ""}
                                    {pct.toFixed(1)}%
                                  </span>
                                </>
                              ) : w >= 10 && h >= 9 ? (
                                <span className="max-w-full truncate text-[8px] font-semibold">
                                  {item.symbol}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="relative h-[620px] w-full overflow-hidden border border-slate-800 bg-[#040814]">
                {flatTreemapRects.map(({ item, x, y, w, h }) => {
                  const pct = getPct(item);
                  const isLarge = w >= 14 && h >= 14;
                  const isMedium = w >= 7 && h >= 7;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openChart(item.tvSymbol)}
                      title={`${item.symbol} (${item.name}) ${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`}
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${w}%`,
                        height: `${h}%`,
                        ...getTileStyle(pct),
                      }}
                      className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[#040814] px-0.5 text-center leading-none text-white transition hover:brightness-110"
                    >
                      {isLarge ? (
                        <>
                          <span className="max-w-full truncate text-xs font-extrabold">
                            {item.symbol}
                          </span>
                          <span className="mt-0.5 font-mono text-[10px] font-bold tabular-nums">
                            {pct >= 0 ? "+" : ""}
                            {pct.toFixed(2)}%
                          </span>
                        </>
                      ) : isMedium ? (
                        <span className="max-w-full truncate text-[9px] font-bold">
                          {item.symbol}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Compact Legend */}
            <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] font-bold text-white">
              <span className="rounded bg-[#991b1b] px-1.5 py-0.5">-3%</span>
              <span className="rounded bg-[#b91c1c] px-1.5 py-0.5">-2%</span>
              <span className="rounded bg-[#8f2d34] px-1.5 py-0.5">-1%</span>
              <span className="rounded bg-[#475569] px-1.5 py-0.5">0%</span>
              <span className="rounded bg-[#227a48] px-1.5 py-0.5">+1%</span>
              <span className="rounded bg-[#16a34a] px-1.5 py-0.5">+2%</span>
              <span className="rounded bg-[#15803d] px-1.5 py-0.5">+3%</span>
            </div>
          </div>
        </div>
      )}

      {/* News Tab */}
      {activeTab === "news" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">
                {selectedNewsCountry === "All"
                  ? tText("Global Market News")
                  : `${selectedNewsCountry} ${tText("News")}`}
              </span>
              {selectedNewsCountry !== "All" && (
                <button
                  type="button"
                  onClick={() => setSelectedNewsCountry("All")}
                  className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300 hover:text-white"
                >
                  All Global
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setCountryFilterOpen((prev) => !prev)}
              title="Filter by Top 10 Countries"
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                countryFilterOpen || selectedNewsCountry !== "All"
                  ? "border-sky-500 bg-sky-600 text-white"
                  : "border-slate-700 bg-[#060e21] text-slate-200 hover:border-sky-500"
              }`}
            >
              <span>🌐</span>
              <span>Top 10</span>
            </button>
          </div>

          {countryFilterOpen && (
            <div className="mb-4 flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-[#060e21] p-2.5">
              <button
                type="button"
                onClick={() => setSelectedNewsCountry("All")}
                className={`rounded px-2.5 py-1 text-xs font-semibold ${
                  selectedNewsCountry === "All"
                    ? "bg-sky-600 text-white"
                    : "bg-[#091227] text-slate-300 hover:text-white"
                }`}
              >
                Global All
              </button>
              {TOP_10_COUNTRIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedNewsCountry(c)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    selectedNewsCountry === c
                      ? "bg-sky-600 text-white"
                      : "bg-[#091227] text-slate-300 hover:text-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2.5">
            {visibleNews.map((n) => (
              <div
                key={n.id}
                className="rounded-lg border border-slate-800 bg-[#060e21] p-3.5"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-sky-400">{n.country}</span>
                  <span>•</span>
                  <span>{n.source}</span>
                  <span>•</span>
                  <span>{n.time}</span>
                </div>
                <div className="mb-1 text-sm font-bold text-white">{n.title}</div>
                <p className="text-slate-400">{n.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Economic Calendar */}
      {activeTab === "calendar" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-3 text-xs font-bold text-white">
            {tText("Select a country to view economic calendar")}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {TOP_10_COUNTRIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCalendarCountry(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  calendarCountry === c
                    ? "bg-sky-600 text-white"
                    : "border border-slate-800 bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {!calendarCountry ? (
            <div className="rounded-lg border border-dashed border-slate-800 bg-[#060e21] p-6 text-center text-slate-400">
              Choose a country above to see its upcoming economic calendar data.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">Date</th>
                    <th className="py-2">Time</th>
                    <th className="py-2">Event</th>
                    <th className="py-2">Impact</th>
                    <th className="py-2 text-right">Forecast</th>
                    <th className="py-2 text-right">Previous</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {COUNTRY_CALENDAR_DATA[calendarCountry].map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono text-slate-300">{row.date}</td>
                      <td className="py-2.5 font-mono text-slate-400">{row.time}</td>
                      <td className="py-2.5 font-semibold text-white">{row.event}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            row.impact === "High"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {row.impact}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono text-sky-300">{row.forecast}</td>
                      <td className="py-2.5 text-right font-mono text-slate-400">{row.previous}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Tools Tab */}
      {activeTab === "tools" && (
        <Card className="border-slate-800 bg-[#091227] p-4 text-xs text-slate-200">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {toolItems.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`rounded px-3 py-1.5 font-semibold ${
                  activeTool === t.id
                    ? "bg-sky-600 text-white"
                    : "bg-[#060e21] text-slate-300 hover:text-white"
                }`}
              >
                {tText(t.label)}
              </button>
            ))}
          </div>

          {activeTool === "currency" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={fxAmount}
                onChange={(e) => setFxAmount(e.target.value)}
                className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <select
                value={fxFrom}
                onChange={(e) => setFxFrom(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                {Object.keys(FX_RATES_USD).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span>→</span>
              <select
                value={fxTo}
                onChange={(e) => setFxTo(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                {Object.keys(FX_RATES_USD).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="font-bold text-emerald-400">
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
              </span>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={pipPair}
                onChange={(e) => setPipPair(e.target.value)}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                <option value="EUR/USD">EUR/USD</option>
                <option value="GBP/USD">GBP/USD</option>
                <option value="USD/JPY">USD/JPY</option>
              </select>
              <input
                type="number"
                step="0.1"
                value={pipLots}
                onChange={(e) => setPipLots(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">${pipValueUsd.toFixed(2)} / pip</span>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                value={marginPositionUsd}
                onChange={(e) => setMarginPositionUsd(e.target.value)}
                className="w-36 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={marginLeverage}
                onChange={(e) => setMarginLeverage(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-sky-400">
                Margin: ${requiredMargin.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={profitSide}
                onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")}
                className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
              <input
                type="number"
                step="0.0001"
                value={profitOpen}
                onChange={(e) => setProfitOpen(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                step="0.0001"
                value={profitClose}
                onChange={(e) => setProfitClose(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={profitUnits}
                onChange={(e) => setProfitUnits(e.target.value)}
                className="w-32 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                P&amp;L: {tradeProfit >= 0 ? "+" : ""}${tradeProfit.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "pivot" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={pivotHigh}
                  onChange={(e) => setPivotHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotLow}
                  onChange={(e) => setPivotLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={pivotClose}
                  onChange={(e) => setPivotClose(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
                <div>S3: {s3.toFixed(2)}</div>
                <div>S2: {s2.toFixed(2)}</div>
                <div>S1: {s1.toFixed(2)}</div>
                <div className="text-sky-400">PP: {pp.toFixed(2)}</div>
                <div className="text-emerald-400">R1: {r1.toFixed(2)}</div>
                <div className="text-emerald-400">R2: {r2.toFixed(2)}</div>
                <div className="text-emerald-400">R3: {r3.toFixed(2)}</div>
              </div>
            </div>
          )}

          {activeTool === "fibonacci" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  value={fibHigh}
                  onChange={(e) => setFibHigh(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <input
                  type="number"
                  value={fibLow}
                  onChange={(e) => setFibLow(e.target.value)}
                  className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                />
                <select
                  value={fibTrend}
                  onChange={(e) => setFibTrend(e.target.value as "up" | "down")}
                  className="rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
                >
                  <option value="up">Uptrend</option>
                  <option value="down">Downtrend</option>
                </select>
              </div>
              <div className="grid grid-cols-7 gap-2 rounded border border-slate-800 bg-[#060e21] p-2.5 text-center font-mono">
                {fibLevels.map((f) => (
                  <div key={f.pct}>
                    <div className="text-slate-400">{f.pct}</div>
                    <div className="text-sky-400">{f.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === "compound" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={compInitial}
                onChange={(e) => setCompInitial(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compMonthly}
                onChange={(e) => setCompMonthly(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compRate}
                onChange={(e) => setCompRate(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={compYears}
                onChange={(e) => setCompYears(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                FV: ${futureValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
          )}

          {activeTool === "position" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="w-24 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <input
                type="number"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-28 rounded border border-slate-800 bg-[#060e21] px-2.5 py-1.5 text-white"
              />
              <span className="font-bold text-emerald-400">
                Risk: ${riskDollars.toFixed(2)} · Shares: {positionShares}
              </span>
            </div>
          )}
        </Card>
      )}

      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060d1f]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {activeTab === "watchlist" && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {tText("My Watchlist")} ({watchlist.length})
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((sym) => (
              <div
                key={sym}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#060e21] px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => openChart(sym)}
                  className="font-bold text-sky-400 hover:underline"
                >
                  {sym}
                </button>
                <button
                  type="button"
                  onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))}
                  className="text-[11px] text-slate-400 hover:text-rose-400"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === "technical" || activeTab === "screener" || activeTab === "analysis") && (
        <Card className="border-slate-800 bg-[#091227] p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            {activeIndexMeta.label} ({filteredStocks.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Company</th>
                  <th className="py-2">Sector</th>
                  <th className="py-2 text-right">Last</th>
                  <th className="py-2 text-right">Change</th>
                  <th className="py-2 text-right">RSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {filteredStocks.slice(0, 100).map((s) => {
                  const pct = getPct(s);
                  return (
                    <tr
                      key={s.id}
                      onClick={() => openChart(s.tvSymbol)}
                      className="cursor-pointer hover:bg-slate-800/50"
                    >
                      <td className="py-2 font-bold text-sky-400">{s.symbol}</td>
                      <td className="py-2">{s.name}</td>
                      <td className="py-2 text-slate-400">{s.sector}</td>
                      <td className="py-2 text-right font-mono">{s.price.toLocaleString()}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          pct >= 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {pct >= 0 ? "+" : ""}
                        {pct.toFixed(2)}%
                      </td>
                      <td className="py-2 text-right font-mono">{s.rsi}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
