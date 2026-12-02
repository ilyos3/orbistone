"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";
import { useWatchlist } from "@/lib/client/useWatchlist";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";
import { useLanguage } from "@/context/LanguageContext";
import { INTERNATIONAL_INDEX_STOCKS, type IndexId } from "@/data/globalIndexConstituents";

type MainTab =
  | "markets"
  | "overview"
  | "global"
  | "watchlist"
  | "charts"
  | "technical"
  | "news"
  | "analysis"
  | "calendar"
  | "screener"
  | "tools";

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
  industry: string;
  indexes: IndexId[];
  price: number;
  change1d: number;
  change1w: number;
  change1m: number;
  rsi: number;
  weight: number;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const INDEX_OPTIONS: { id: IndexId; label: string; region: string; level: string; chg: string }[] = [
  { id: "US500", label: "US 500", region: "S&P 500", level: "6,042.15", chg: "+0.68%" },
  { id: "GLOBAL", label: "Global Index", region: "MSCI World", level: "3,814.90", chg: "+0.54%" },
  { id: "NDX100", label: "Nasdaq 100", region: "United States", level: "21,184.40", chg: "+1.12%" },
  { id: "US30", label: "US 30", region: "United States", level: "44,860.20", chg: "+0.34%" },
  { id: "FTSE100", label: "FTSE 100", region: "United Kingdom", level: "8,312.45", chg: "+0.49%" },
  { id: "DAX40", label: "DAX", region: "Germany", level: "19,945.10", chg: "+0.82%" },
  { id: "CAC40", label: "CAC 40", region: "France", level: "7,318.60", chg: "-0.21%" },
  { id: "KOSPI200", label: "KOSPI 200", region: "South Korea", level: "338.45", chg: "+1.18%" },
  { id: "NI225", label: "Nikkei 225", region: "Japan", level: "38,912.00", chg: "+1.42%" },
  { id: "HSI", label: "Hang Seng", region: "China / HK", level: "19,584.30", chg: "-0.76%" },
  { id: "TAIEX", label: "TAIEX", region: "Taiwan", level: "22,945.80", chg: "+1.64%" },
  { id: "NIFTY50", label: "Nifty 50", region: "India", level: "24,276.05", chg: "+0.91%" },
  { id: "TSX60", label: "S&P/TSX 60", region: "Canada", level: "1,534.20", chg: "+0.58%" },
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

const US_CORE_STOCKS: [string, string, string, string, string, number, number, number][] = [
  ["NVDA", "NASDAQ:NVDA", "NVIDIA Corp", "TECHNOLOGY", "SEMICONDUCTORS", 157.07, 2.96, 210],
  ["AAPL", "NASDAQ:AAPL", "Apple Inc", "TECHNOLOGY", "CONSUMER ELECTRONICS", 236.4, -0.89, 195],
  ["MSFT", "NASDAQ:MSFT", "Microsoft Corp", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE", 442.1, -2.15, 185],
  ["AMZN", "NASDAQ:AMZN", "Amazon.com Inc", "CONSUMER CYCLICAL", "INTERNET RETAIL", 214.8, 0.77, 145],
  ["GOOGL", "NASDAQ:GOOGL", "Alphabet Inc", "COMMUNICATION SERVICES", "INTERNET CONTENT", 182.5, 1.49, 135],
  ["META", "NASDAQ:META", "Meta Platforms", "COMMUNICATION SERVICES", "INTERNET CONTENT", 598.3, 2.61, 105],
  ["TSLA", "NASDAQ:TSLA", "Tesla Inc", "CONSUMER CYCLICAL", "AUTO MANUFACTURERS", 342.9, 1.92, 105],
  ["LLY", "NYSE:LLY", "Eli Lilly & Co", "HEALTHCARE", "DRUG MANUFACTURERS", 812.0, -0.82, 92],
  ["BRK-B", "NYSE:BRK.B", "Berkshire Hathaway", "FINANCIAL", "INSURANCE - DIVERSIFIED", 478.2, 0.28, 88],
  ["JPM", "NYSE:JPM", "JPMorgan Chase", "FINANCIAL", "BANKS - DIVERSIFIED", 246.7, 0.57, 86],
  ["AVGO", "NASDAQ:AVGO", "Broadcom Inc", "TECHNOLOGY", "SEMICONDUCTORS", 345.07, 6.41, 78],
  ["WMT", "NYSE:WMT", "Walmart Inc", "CONSUMER DEFENSIVE", "DISCOUNT STORES", 91.4, -2.12, 78],
  ["V", "NYSE:V", "Visa Inc", "FINANCIAL", "CREDIT SERVICES", 312.4, -0.66, 74],
  ["MA", "NYSE:MA", "Mastercard Inc", "FINANCIAL", "CREDIT SERVICES", 528.0, -0.04, 62],
  ["JNJ", "NYSE:JNJ", "Johnson & Johnson", "HEALTHCARE", "DRUG MANUFACTURERS", 156.4, -1.5, 62],
  ["XOM", "NYSE:XOM", "Exxon Mobil", "ENERGY", "OIL & GAS INTEGRATED", 121.6, 0.61, 62],
  ["COST", "NASDAQ:COST", "Costco Wholesale", "CONSUMER DEFENSIVE", "DISCOUNT STORES", 948.2, -0.33, 56],
  ["UNH", "NYSE:UNH", "UnitedHealth Group", "HEALTHCARE", "HEALTHCARE PLANS", 589.1, -1.19, 54],
  ["PG", "NYSE:PG", "Procter & Gamble", "CONSUMER DEFENSIVE", "HOUSEHOLD PRODUCTS", 168.9, -0.73, 52],
  ["AMD", "NASDAQ:AMD", "Advanced Micro Devices", "TECHNOLOGY", "SEMICONDUCTORS", 165.15, 8.74, 48],
  ["MU", "NASDAQ:MU", "Micron Technology", "TECHNOLOGY", "SEMICONDUCTORS", 134.83, 6.43, 46],
  ["ORCL", "NYSE:ORCL", "Oracle Corp", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE", 188.4, -0.84, 46],
  ["BAC", "NYSE:BAC", "Bank of America", "FINANCIAL", "BANKS - DIVERSIFIED", 46.8, 0.09, 46],
  ["ABBV", "NYSE:ABBV", "AbbVie Inc", "HEALTHCARE", "DRUG MANUFACTURERS", 194.2, -2.19, 46],
  ["HD", "NYSE:HD", "Home Depot", "CONSUMER CYCLICAL", "HOME IMPROVEMENT", 416.5, 0.26, 46],
  ["NFLX", "NASDAQ:NFLX", "Netflix Inc", "COMMUNICATION SERVICES", "ENTERTAINMENT", 892.0, -0.89, 42],
  ["KO", "NYSE:KO", "Coca-Cola Co", "CONSUMER DEFENSIVE", "BEVERAGES", 64.2, -1.99, 42],
  ["CVX", "NYSE:CVX", "Chevron Corp", "ENERGY", "OIL & GAS INTEGRATED", 162.4, -0.84, 42],
  ["PLTR", "NASDAQ:PLTR", "Palantir Technologies", "TECHNOLOGY", "SOFTWARE - INFRASTRUCTURE", 66.8, 8.21, 38],
  ["GE", "NYSE:GE", "GE Aerospace", "INDUSTRIALS", "AEROSPACE & DEFENSE", 184.2, 1.5, 38],
  ["MRK", "NYSE:MRK", "Merck & Co", "HEALTHCARE", "DRUG MANUFACTURERS", 104.8, -0.92, 36],
  ["CRM", "NYSE:CRM", "Salesforce Inc", "TECHNOLOGY", "SOFTWARE - APPLICATION", 328.5, 1.45, 34],
  ["CAT", "NYSE:CAT", "Caterpillar Inc", "INDUSTRIALS", "FARM & HEAVY MACHINERY", 398.7, 2.45, 34],
  ["GS", "NYSE:GS", "Goldman Sachs", "FINANCIAL", "CAPITAL MARKETS", 598.0, 2.18, 32],
  ["MS", "NYSE:MS", "Morgan Stanley", "FINANCIAL", "CAPITAL MARKETS", 132.4, 1.87, 32],
  ["TMUS", "NASDAQ:TMUS", "T-Mobile US", "COMMUNICATION SERVICES", "TELECOM SERVICES", 242.8, 0.35, 32],
  ["DIS", "NYSE:DIS", "Walt Disney", "COMMUNICATION SERVICES", "ENTERTAINMENT", 114.6, 2.24, 30],
  ["RTX", "NYSE:RTX", "RTX Corp", "INDUSTRIALS", "AEROSPACE & DEFENSE", 122.4, 1.27, 30],
  ["INTC", "NASDAQ:INTC", "Intel Corp", "TECHNOLOGY", "SEMICONDUCTORS", 62.67, 5.86, 28],
  ["CSCO", "NASDAQ:CSCO", "Cisco Systems", "TECHNOLOGY", "COMMUNICATION EQUIP", 58.9, 3.57, 28],
  ["LIN", "NYSE:LIN", "Linde plc", "BASIC MATERIALS", "SPECIALTY CHEMICALS", 468.2, 0.68, 28],
  ["NEE", "NYSE:NEE", "NextEra Energy", "UTILITIES", "UTILITIES - REGULATED", 78.4, 0.63, 26],
  ["UNP", "NYSE:UNP", "Union Pacific", "INDUSTRIALS", "RAILROADS", 242.6, 1.55, 26],
  ["TXN", "NASDAQ:TXN", "Texas Instruments", "TECHNOLOGY", "SEMICONDUCTORS", 204.77, 3.63, 26],
  ["QCOM", "NASDAQ:QCOM", "QUALCOMM Inc", "TECHNOLOGY", "SEMICONDUCTORS", 170.26, -0.28, 24],
  ["COP", "NYSE:COP", "ConocoPhillips", "ENERGY", "OIL & GAS E&P", 108.4, 1.24, 24],
  ["PLD", "NYSE:PLD", "Prologis Inc", "REAL ESTATE", "REIT - INDUSTRIAL", 112.4, 0.54, 22],
  ["AMT", "NYSE:AMT", "American Tower", "REAL ESTATE", "REIT - SPECIALTY", 204.6, -0.32, 18],
  ["CEG", "NASDAQ:CEG", "Constellation Energy", "UTILITIES", "UTILITIES - INDEPENDENT", 256.4, 2.84, 18],
  ["NEM", "NYSE:NEM", "Newmont Corp", "BASIC MATERIALS", "GOLD", 44.2, 1.45, 14],
];

const NDX_SET = new Set(["NVDA", "AAPL", "MSFT", "AMZN", "GOOGL", "META", "TSLA", "AVGO", "COST", "AMD", "MU", "NFLX", "PLTR", "TMUS", "INTC", "CSCO", "TXN", "QCOM", "CEG"]);
const US30_SET = new Set(["AAPL", "MSFT", "NVDA", "AMZN", "JPM", "V", "UNH", "HD", "PG", "JNJ", "WMT", "MA", "CRM", "CVX", "MRK", "KO", "CSCO", "CAT", "GS", "DIS"]);

const ALL_STOCKS: StockItem[] = [
  ...US_CORE_STOCKS.map(([symbol, tvSymbol, name, sector, industry, price, change1d, weight], i) => {
    const indexes: IndexId[] = ["US500", "GLOBAL"];
    if (NDX_SET.has(symbol)) indexes.push("NDX100");
    if (US30_SET.has(symbol)) indexes.push("US30");
    return {
      id: `us-${i + 1}`,
      symbol,
      tvSymbol,
      name,
      sector,
      industry,
      indexes,
      price,
      change1d,
      change1w: Number((change1d * 1.8).toFixed(2)),
      change1m: Number((change1d * 3.4).toFixed(2)),
      rsi: Number((50 + change1d * 2.1).toFixed(1)),
      weight,
    };
  }),
  ...INTERNATIONAL_INDEX_STOCKS.map((s, i) => ({
    id: `intl-${i + 1}`,
    symbol: s.symbol,
    tvSymbol: s.tvSymbol,
    name: s.name,
    sector: s.sector,
    industry: s.industry,
    indexes: s.indexes,
    price: s.price,
    change1d: s.change1d,
    change1w: Number((s.change1d * 1.8).toFixed(2)),
    change1m: Number((s.change1d * 3.4).toFixed(2)),
    rsi: Number((50 + s.change1d * 2.0).toFixed(1)),
    weight: s.weight,
  })),
];

function packSquarified<T>(
  entries: { item: T; weight: number }[],
  rect: Rect
): { item: T; rect: Rect }[] {
  if (!entries.length || rect.w <= 0 || rect.h <= 0) return [];
  const sorted = [...entries].sort((a, b) => b.weight - a.weight);
  const totalWeight = sorted.reduce((s, e) => s + Math.max(e.weight, 0.2), 0);
  if (totalWeight <= 0) return [];

  const totalArea = rect.w * rect.h;
  const scaled = sorted.map((e) => ({
    item: e.item,
    area: (Math.max(e.weight, 0.2) / totalWeight) * totalArea,
  }));

  const out: { item: T; rect: Rect }[] = [];
  let cx = rect.x;
  let cy = rect.y;
  let cw = rect.w;
  let ch = rect.h;

  const worstAspect = (rowAreas: number[], sideLen: number) => {
    if (!rowAreas.length || sideLen <= 0) return Infinity;
    const sum = rowAreas.reduce((a, b) => a + b, 0);
    const maxA = Math.max(...rowAreas);
    const minA = Math.min(...rowAreas);
    const s2 = sideLen * sideLen;
    return Math.max((s2 * maxA) / (sum * sum), (sum * sum) / (s2 * minA));
  };

  let idx = 0;
  while (idx < scaled.length && cw > 0.05 && ch > 0.05) {
    const shortSide = Math.min(cw, ch);
    const row: typeof scaled = [scaled[idx]];
    let rowAreas = [scaled[idx].area];
    idx++;

    while (idx < scaled.length) {
      const nextAreas = [...rowAreas, scaled[idx].area];
      if (worstAspect(nextAreas, shortSide) <= worstAspect(rowAreas, shortSide)) {
        row.push(scaled[idx]);
        rowAreas = nextAreas;
        idx++;
      } else {
        break;
      }
    }

    const rowSum = rowAreas.reduce((a, b) => a + b, 0);
    if (cw >= ch) {
      const stripW = Math.min(cw, rowSum / ch);
      let yPos = cy;
      row.forEach((entry, rIdx) => {
        const itemH =
          rIdx === row.length - 1 ? cy + ch - yPos : stripW > 0 ? entry.area / stripW : 0;
        out.push({
          item: entry.item,
          rect: { x: cx, y: yPos, w: stripW, h: Math.max(itemH, 0) },
        });
        yPos += itemH;
      });
      cx += stripW;
      cw -= stripW;
    } else {
      const stripH = Math.min(ch, rowSum / cw);
      let xPos = cx;
      row.forEach((entry, rIdx) => {
        const itemW =
          rIdx === row.length - 1 ? cx + cw - xPos : stripH > 0 ? entry.area / stripH : 0;
        out.push({
          item: entry.item,
          rect: { x: xPos, y: cy, w: Math.max(itemW, 0), h: stripH },
        });
        xPos += itemW;
      });
      cy += stripH;
      ch -= stripH;
    }
  }

  return out;
}

function getFinvizColor(pct: number): string {
  if (pct >= 3.0) return "#30cc5a";
  if (pct >= 1.5) return "#2f9e4f";
  if (pct > 0) return "#35764e";
  if (pct === 0) return "#414554";
  if (pct > -1.2) return "#8b444e";
  if (pct > -2.5) return "#bf4045";
  return "#f63538";
}

const COUNTRY_CALENDAR_DATA: Record<
  Top10Country,
  { date: string; time: string; event: string; impact: "High" | "Medium"; forecast: string; previous: string }[]
> = {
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

const GLOBAL_NEWS_ITEMS: {
  id: string;
  country: Top10Country;
  title: string;
  source: string;
  time: string;
  summary: string;
}[] = [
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

export function MarketsExplorer() {
  const { items: syncedWatchlist, addSymbol: addSyncedSymbol, removeSymbol: removeSyncedSymbol } = useWatchlist();
  const { tText } = useLanguage();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<MainTab>("markets");
  const [selectedIndex, setSelectedIndex] = useState<IndexId>("US500");
  const [indexDropdownOpen, setIndexDropdownOpen] = useState<boolean>(false);
  const [perfHorizon, setPerfHorizon] = useState<"1d" | "1w" | "1m">("1d");
  const [groupBySector, setGroupBySector] = useState<boolean>(true);
  const [hoveredStock, setHoveredStock] = useState<StockItem | null>(null);

  // Screener Filters
  const [sectorFilter, setSectorFilter] = useState<string>("ALL");
  const [perfFilter, setPerfFilter] = useState<"ALL" | "GAINERS" | "LOSERS">("ALL");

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

  // Calculators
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

  // Sync sidebar ?view= query parameter with active tab
  useEffect(() => {
    const view = searchParams.get("view");
    if (!view) return;
    if (view === "heatmap") setActiveTab("markets");
    else if (view === "global") {
      setSelectedIndex("GLOBAL");
      setActiveTab("global");
    } else if (view === "screener") setActiveTab("screener");
    else if (view === "watchlist") setActiveTab("watchlist");
    else if (view === "charts") setActiveTab("charts");
    else if (view === "calendar") setActiveTab("calendar");
    else if (view === "news") setActiveTab("news");
  }, [searchParams]);

  const getPct = (s: StockItem) =>
    perfHorizon === "1d" ? s.change1d : perfHorizon === "1w" ? s.change1w : s.change1m;

  const filteredStocks = useMemo(() => {
    const inIndex = ALL_STOCKS.filter((s) => s.indexes.includes(selectedIndex));
    let pool = inIndex.length > 0 ? inIndex : ALL_STOCKS;

    if (sectorFilter !== "ALL") {
      pool = pool.filter((s) => s.sector === sectorFilter);
    }
    if (perfFilter === "GAINERS") {
      pool = pool.filter((s) => getPct(s) > 0);
    } else if (perfFilter === "LOSERS") {
      pool = pool.filter((s) => getPct(s) < 0);
    }

    if (!searchQuery.trim()) return pool;
    const q = searchQuery.toLowerCase();
    return pool.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.industry.toLowerCase().includes(q)
    );
  }, [selectedIndex, sectorFilter, perfFilter, searchQuery, perfHorizon]);

  const availableSectors = useMemo(() => {
    const set = new Set<string>();
    ALL_STOCKS.filter((s) => s.indexes.includes(selectedIndex)).forEach((s) => set.add(s.sector));
    return ["ALL", ...Array.from(set)];
  }, [selectedIndex]);

  const packedSectorTree = useMemo(() => {
    const bySector: Record<string, StockItem[]> = {};
    for (const s of filteredStocks) {
      if (!bySector[s.sector]) bySector[s.sector] = [];
      bySector[s.sector].push(s);
    }

    const sectorEntries = Object.entries(bySector).map(([sector, stocks]) => ({
      item: { sector, stocks },
      weight: stocks.reduce((acc, st) => acc + st.weight, 0),
    }));

    const outerSectors = packSquarified(sectorEntries, { x: 0, y: 0, w: 100, h: 100 });

    return outerSectors.map(({ item: { sector, stocks }, rect: sRect }) => {
      const byInd: Record<string, StockItem[]> = {};
      for (const st of stocks) {
        if (!byInd[st.industry]) byInd[st.industry] = [];
        byInd[st.industry].push(st);
      }

      const indEntries = Object.entries(byInd).map(([industry, indStocks]) => ({
        item: { industry, indStocks },
        weight: indStocks.reduce((acc, st) => acc + st.weight, 0),
      }));

      const packedIndustries = packSquarified(indEntries, { x: 0, y: 0, w: 100, h: 100 }).map(
        ({ item: { industry, indStocks }, rect: iRect }) => {
          const stockEntries = indStocks.map((st) => ({ item: st, weight: st.weight }));
          const packedStocks = packSquarified(stockEntries, { x: 0, y: 0, w: 100, h: 100 });
          return { industry, rect: iRect, stocks: packedStocks };
        }
      );

      return { sector, rect: sRect, industries: packedIndustries };
    });
  }, [filteredStocks]);

  const flatPackedStocks = useMemo(
    () =>
      packSquarified(
        filteredStocks.map((st) => ({ item: st, weight: st.weight })),
        { x: 0, y: 0, w: 100, h: 100 }
      ),
    [filteredStocks]
  );

  const hoveredPeers = useMemo(() => {
    if (!hoveredStock) return [];
    return filteredStocks
      .filter((s) => s.sector === hoveredStock.sector && s.industry === hoveredStock.industry)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 8);
  }, [hoveredStock, filteredStocks]);

  const visibleNews = useMemo(() => {
    if (selectedNewsCountry === "All") return GLOBAL_NEWS_ITEMS;
    return GLOBAL_NEWS_ITEMS.filter((n) => n.country === selectedNewsCountry);
  }, [selectedNewsCountry]);

  const openChart = (tvSymbol: string) => {
    setSelectedTvSymbol(tvSymbol);
    setIndexDropdownOpen(false);
    setActiveTab("charts");
  };

  const exportScreenerCsv = () => {
    const header = "Ticker,Company,Sector,Industry,Last,ChangePct,RSI\n";
    const rows = filteredStocks
      .map(
        (s) =>
          `${s.symbol},"${s.name}",${s.sector},"${s.industry}",${s.price},${getPct(s)},${s.rsi}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbistone-${selectedIndex.toLowerCase()}-screener.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navTabs: { id: MainTab; label: string }[] = [
    { id: "markets", label: "Heat Map" },
    { id: "global", label: "Global Markets" },
    { id: "screener", label: "Stock Screener" },
    { id: "watchlist", label: "My Watchlist" },
    { id: "charts", label: "Charts" },
    { id: "news", label: "News" },
    { id: "calendar", label: "Economic Calendar" },
    { id: "tools", label: "Tools" },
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
    <div className="relative space-y-2.5">
      {/* Horizontal Sub-Navigation Toolbar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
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
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#2563EB] text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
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
            placeholder={tText("Filter ticker, company, or sector...")}
            className="w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {/* HEATMAP VIEW */}
      {activeTab === "markets" && (
        <div className="relative space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
            <div className="relative flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIndexDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1 text-xs font-bold text-[var(--text-primary)] hover:border-[#2563EB]"
              >
                <span>{activeIndexMeta.label}</span>
                <span className="text-[10px] text-[var(--text-secondary)]">
                  {indexDropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {indexDropdownOpen && (
                <div className="absolute left-0 top-9 z-50 max-h-80 w-60 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-2xl">
                  {INDEX_OPTIONS.map((idx) => (
                    <button
                      key={idx.id}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx.id);
                        setSectorFilter("ALL");
                        setIndexDropdownOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition ${
                        selectedIndex === idx.id
                          ? "bg-[#2563EB] font-bold text-white"
                          : "text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      <span>{idx.label}</span>
                      <span className="text-[10px] opacity-75">{idx.region}</span>
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[11px] text-[var(--text-secondary)]">
                {filteredStocks.length} constituents · Market cap weighted
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <select
                value={perfHorizon}
                onChange={(e) => setPerfHorizon(e.target.value as "1d" | "1w" | "1m")}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="1d">1D Performance</option>
                <option value="1w">1W Performance</option>
                <option value="1m">1M Performance</option>
              </select>

              <button
                type="button"
                onClick={() => setGroupBySector(!groupBySector)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[#2563EB]"
              >
                {groupBySector ? "Sectors ✓" : "Flat"}
              </button>
            </div>
          </div>

          <div
            onMouseLeave={() => setHoveredStock(null)}
            className="relative h-[680px] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)] p-1"
          >
            {groupBySector ? (
              <div className="relative h-full w-full">
                {packedSectorTree.map(({ sector, rect: sRect, industries }) => {
                  const isHoveredSector = hoveredStock?.sector === sector;
                  return (
                    <div
                      key={sector}
                      style={{
                        left: `${sRect.x}%`,
                        top: `${sRect.y}%`,
                        width: `${sRect.w}%`,
                        height: `${sRect.h}%`,
                        padding: "2px",
                      }}
                      className="absolute box-border overflow-hidden"
                    >
                      <div className="relative h-full w-full overflow-hidden bg-[var(--muted)]">
                        <div className="flex h-[15px] items-center bg-[var(--muted)] px-1 text-[9.5px] font-extrabold uppercase tracking-wide text-[var(--foreground)]">
                          <span className="truncate">{sector}</span>
                        </div>

                        <div className="relative h-[calc(100%-15px)] w-full">
                          {industries.map(({ industry, rect: iRect, stocks }) => {
                            const isHoveredInd =
                              isHoveredSector && hoveredStock?.industry === industry;
                            const showIndHeader = iRect.w * sRect.w > 110 && iRect.h * sRect.h > 90;

                            return (
                              <div
                                key={industry}
                                style={{
                                  left: `${iRect.x}%`,
                                  top: `${iRect.y}%`,
                                  width: `${iRect.w}%`,
                                  height: `${iRect.h}%`,
                                  padding: "1px",
                                }}
                                className="absolute box-border overflow-hidden"
                              >
                                <div
                                  className={`relative h-full w-full overflow-hidden ${
                                    isHoveredInd ? "z-20 ring-2 ring-inset ring-[#facc15]" : ""
                                  }`}
                                >
                                  {showIndHeader && (
                                    <div
                                      className={`flex h-[12px] items-center px-1 text-[8px] font-bold uppercase tracking-tight ${
                                        isHoveredInd
                                          ? "bg-[#facc15] text-[var(--foreground)]"
                                          : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                                      }`}
                                    >
                                      <span className="truncate">{industry}</span>
                                    </div>
                                  )}

                                  <div
                                    className={`relative w-full ${
                                      showIndHeader ? "h-[calc(100%-12px)]" : "h-full"
                                    }`}
                                  >
                                    {stocks.map(({ item: st, rect: stRect }) => {
                                      const pct = getPct(st);
                                      const globalW = (stRect.w / 100) * (iRect.w / 100) * sRect.w;
                                      const globalH = (stRect.h / 100) * (iRect.h / 100) * sRect.h;
                                      const area = globalW * globalH;
                                      const isLarge = area >= 28;
                                      const isMedium = area >= 7;
                                      const isTiny = area >= 1.8;

                                      return (
                                        <button
                                          key={st.id}
                                          type="button"
                                          onMouseEnter={() => setHoveredStock(st)}
                                          onClick={() => openChart(st.tvSymbol)}
                                          style={{
                                            left: `${stRect.x}%`,
                                            top: `${stRect.y}%`,
                                            width: `${stRect.w}%`,
                                            height: `${stRect.h}%`,
                                            backgroundColor: getFinvizColor(pct),
                                          }}
                                          className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[var(--border)] px-0.5 text-center leading-none text-white transition hover:brightness-110"
                                        >
                                          {isLarge ? (
                                            <>
                                              <span className="max-w-full truncate text-sm font-extrabold tracking-tight sm:text-base">
                                                {st.symbol}
                                              </span>
                                              <span className="mt-0.5 font-mono text-[11px] font-bold tabular-nums">
                                                {pct >= 0 ? "+" : ""}
                                                {pct.toFixed(2)}%
                                              </span>
                                            </>
                                          ) : isMedium ? (
                                            <>
                                              <span className="max-w-full truncate text-[10px] font-extrabold">
                                                {st.symbol}
                                              </span>
                                              <span className="mt-0.5 font-mono text-[8.5px] font-semibold tabular-nums">
                                                {pct >= 0 ? "+" : ""}
                                                {pct.toFixed(2)}%
                                              </span>
                                            </>
                                          ) : isTiny ? (
                                            <span className="max-w-full truncate text-[7.5px] font-bold">
                                              {st.symbol}
                                            </span>
                                          ) : null}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="relative h-full w-full">
                {flatPackedStocks.map(({ item: st, rect: stRect }) => {
                  const pct = getPct(st);
                  const area = stRect.w * stRect.h;
                  const isLarge = area >= 28;
                  const isMedium = area >= 7;
                  const isTiny = area >= 1.8;

                  return (
                    <button
                      key={st.id}
                      type="button"
                      onMouseEnter={() => setHoveredStock(st)}
                      onClick={() => openChart(st.tvSymbol)}
                      style={{
                        left: `${stRect.x}%`,
                        top: `${stRect.y}%`,
                        width: `${stRect.w}%`,
                        height: `${stRect.h}%`,
                        backgroundColor: getFinvizColor(pct),
                      }}
                      className="absolute flex flex-col items-center justify-center overflow-hidden border-[0.5px] border-[var(--border)] px-0.5 text-center leading-none text-white hover:brightness-110"
                    >
                      {isLarge ? (
                        <>
                          <span className="max-w-full truncate text-sm font-extrabold">
                            {st.symbol}
                          </span>
                          <span className="mt-0.5 font-mono text-xs font-bold tabular-nums">
                            {pct >= 0 ? "+" : ""}
                            {pct.toFixed(2)}%
                          </span>
                        </>
                      ) : isMedium ? (
                        <>
                          <span className="max-w-full truncate text-[10px] font-bold">
                            {st.symbol}
                          </span>
                          <span className="font-mono text-[8.5px]">
                            {pct >= 0 ? "+" : ""}
                            {pct.toFixed(2)}%
                          </span>
                        </>
                      ) : isTiny ? (
                        <span className="max-w-full truncate text-[7.5px] font-bold">
                          {st.symbol}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {hoveredStock && (
              <div className="pointer-events-none absolute right-3 top-3 z-40 w-72 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-xs text-[var(--foreground)] shadow-2xl backdrop-blur">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#facc15]">
                  {hoveredStock.sector} · {hoveredStock.industry}
                </div>
                <div className="mb-2 flex items-baseline justify-between border-b border-[var(--border)] pb-2">
                  <div>
                    <div className="text-base font-extrabold text-white">{hoveredStock.symbol}</div>
                    <div className="text-[11px] text-slate-400">{hoveredStock.name}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-sm font-bold text-white">
                      {hoveredStock.price.toLocaleString()}
                    </div>
                    <div
                      className={`text-xs font-bold ${
                        getPct(hoveredStock) >= 0 ? "text-[#30cc5a]" : "text-[#f63538]"
                      }`}
                    >
                      {getPct(hoveredStock) >= 0 ? "+" : ""}
                      {getPct(hoveredStock).toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  {hoveredPeers.map((peer) => {
                    const pPct = getPct(peer);
                    const isSelf = peer.id === hoveredStock.id;
                    return (
                      <div
                        key={peer.id}
                        className={`flex items-center justify-between rounded px-1.5 py-0.5 font-mono text-[11px] ${
                          isSelf ? "bg-[var(--muted)] font-bold text-white" : "text-[var(--muted-foreground)]"
                        }`}
                      >
                        <span>{peer.symbol}</span>
                        <span>{peer.price.toLocaleString()}</span>
                        <span className={pPct >= 0 ? "text-[#30cc5a]" : "text-[#f63538]"}>
                          {pPct >= 0 ? "+" : ""}
                          {pPct.toFixed(2)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-0.5 text-[10px] font-bold text-white">
            <span className="rounded-l bg-[#f63538] px-2 py-0.5">-3%</span>
            <span className="bg-[#bf4045] px-2 py-0.5">-2%</span>
            <span className="bg-[#8b444e] px-2 py-0.5">-1%</span>
            <span className="bg-[var(--muted)] px-2 py-0.5">0%</span>
            <span className="bg-[#35764e] px-2 py-0.5">+1%</span>
            <span className="bg-[#2f9e4f] px-2 py-0.5">+2%</span>
            <span className="rounded-r bg-[#30cc5a] px-2 py-0.5">+3%</span>
          </div>
        </div>
      )}

      {/* GLOBAL MARKETS OVERVIEW */}
      {activeTab === "global" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {INDEX_OPTIONS.map((idx) => {
              const isPos = idx.chg.startsWith("+");
              return (
                <button
                  key={idx.id}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx.id);
                    setActiveTab("markets");
                  }}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition hover:border-[#2563EB]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)]">{idx.label}</span>
                    <span className="text-[11px] text-[var(--text-secondary)]">{idx.region}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between font-mono">
                    <span className="text-lg font-extrabold text-[var(--text-primary)]">
                      {idx.level}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isPos ? "text-[#16A34A]" : "text-[#DC2626]"
                      }`}
                    >
                      {idx.chg}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STOCK SCREENER (Filter Sidebar + Results Table + CSV Export) */}
      {activeTab === "screener" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs lg:col-span-1">
            <h2 className="font-bold uppercase tracking-wider text-[#2563EB]">Screener Filters</h2>
            <div>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Benchmark Index
              </label>
              <select
                value={selectedIndex}
                onChange={(e) => {
                  setSelectedIndex(e.target.value as IndexId);
                  setSectorFilter("ALL");
                }}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-2 text-[var(--text-primary)]"
              >
                {INDEX_OPTIONS.map((idx) => (
                  <option key={idx.id} value={idx.id}>
                    {idx.label} ({idx.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">Sector</label>
              <select
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-2 text-[var(--text-primary)]"
              >
                {availableSectors.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-medium text-[var(--text-secondary)]">
                Performance Direction
              </label>
              <select
                value={perfFilter}
                onChange={(e) => setPerfFilter(e.target.value as "ALL" | "GAINERS" | "LOSERS")}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-2 text-[var(--text-primary)]"
              >
                <option value="ALL">All Movers</option>
                <option value="GAINERS">Advancers (&gt; 0%)</option>
                <option value="LOSERS">Decliners (&lt; 0%)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={exportScreenerCsv}
              className="w-full rounded-lg bg-[#2563EB] py-2 font-semibold text-white hover:bg-blue-500"
            >
              Export CSV ({filteredStocks.length})
            </button>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {activeIndexMeta.label} Screening Results ({filteredStocks.length})
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">
                Click any row to launch interactive chart
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-2">Ticker</th>
                    <th className="py-2">Company</th>
                    <th className="py-2">Sector</th>
                    <th className="py-2">Industry</th>
                    <th className="py-2 text-right">Last</th>
                    <th className="py-2 text-right">Change</th>
                    <th className="py-2 text-right">RSI (14)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
                  {filteredStocks.map((s) => {
                    const pct = getPct(s);
                    return (
                      <tr
                        key={s.id}
                        onClick={() => openChart(s.tvSymbol)}
                        className="cursor-pointer hover:bg-[var(--bg-muted)]"
                      >
                        <td className="py-2.5 font-bold text-[#2563EB]">{s.symbol}</td>
                        <td className="py-2.5 font-medium">{s.name}</td>
                        <td className="py-2.5 text-[var(--text-secondary)]">{s.sector}</td>
                        <td className="py-2.5 text-[var(--text-secondary)]">{s.industry}</td>
                        <td className="py-2.5 text-right font-mono">{s.price.toLocaleString()}</td>
                        <td
                          className={`py-2.5 text-right font-mono font-semibold ${
                            pct >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                          }`}
                        >
                          {pct >= 0 ? "+" : ""}
                          {pct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 text-right font-mono">{s.rsi}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NEWS */}
      {activeTab === "news" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--text-primary)]">
              {selectedNewsCountry === "All"
                ? tText("Global Market News")
                : `${selectedNewsCountry} ${tText("News")}`}
            </span>

            <button
              type="button"
              onClick={() => setCountryFilterOpen((prev) => !prev)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                countryFilterOpen || selectedNewsCountry !== "All"
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
              }`}
            >
              <span>🌐 Top 10 Economies</span>
            </button>
          </div>

          {countryFilterOpen && (
            <div className="mb-4 flex flex-wrap gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2.5">
              <button
                type="button"
                onClick={() => setSelectedNewsCountry("All")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  selectedNewsCountry === "All"
                    ? "bg-[#2563EB] text-white"
                    : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                }`}
              >
                Global All
              </button>
              {TOP_10_COUNTRIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedNewsCountry(c)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    selectedNewsCountry === c
                      ? "bg-[#2563EB] text-white"
                      : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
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
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3.5"
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                  <span className="font-semibold text-[#2563EB]">{n.country}</span>
                  <span>•</span>
                  <span>{n.source}</span>
                  <span>•</span>
                  <span>{n.time}</span>
                </div>
                <div className="mb-1 text-sm font-bold text-[var(--text-primary)]">{n.title}</div>
                <p className="text-[var(--text-secondary)]">{n.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ECONOMIC CALENDAR */}
      {activeTab === "calendar" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="mb-3 text-sm font-bold text-[var(--text-primary)]">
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
                    ? "bg-[#2563EB] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {!calendarCountry ? (
            <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-muted)] p-6 text-center text-[var(--text-secondary)]">
              Choose a country above to inspect scheduled macroeconomic releases.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="py-2">Date</th>
                    <th className="py-2">Time</th>
                    <th className="py-2">Event</th>
                    <th className="py-2">Impact</th>
                    <th className="py-2 text-right">Forecast</th>
                    <th className="py-2 text-right">Previous</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {COUNTRY_CALENDAR_DATA[calendarCountry].map((row, i) => (
                    <tr key={i}>
                      <td className="py-2.5 font-mono">{row.date}</td>
                      <td className="py-2.5 font-mono text-[var(--text-secondary)]">{row.time}</td>
                      <td className="py-2.5 font-semibold text-[var(--text-primary)]">{row.event}</td>
                      <td className="py-2.5">
                        <span className="rounded bg-[#DC2626]/15 px-2 py-0.5 text-[10px] font-bold text-[#DC2626]">
                          {row.impact}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono text-[#2563EB]">{row.forecast}</td>
                      <td className="py-2.5 text-right font-mono text-[var(--text-secondary)]">
                        {row.previous}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TOOLS */}
      {activeTab === "tools" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {toolItems.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold ${
                  activeTool === t.id
                    ? "bg-[#2563EB] text-white"
                    : "bg-[var(--bg-muted)] text-[var(--text-primary)]"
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
                className="w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <select
                value={fxFrom}
                onChange={(e) => setFxFrom(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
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
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              >
                {Object.keys(FX_RATES_USD).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="font-mono font-bold text-[#16A34A]">
                {convertedFx.toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxTo}
              </span>
            </div>
          )}

          {activeTool === "pip" && (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={pipPair}
                onChange={(e) => setPipPair(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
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
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <span className="font-mono font-bold text-[#16A34A]">
                ${pipValueUsd.toFixed(2)} / pip
              </span>
            </div>
          )}

          {activeTool === "margin" && (
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="number"
                value={marginPositionUsd}
                onChange={(e) => setMarginPositionUsd(e.target.value)}
                className="w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={marginLeverage}
                onChange={(e) => setMarginLeverage(e.target.value)}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <span className="font-mono font-bold text-[#2563EB]">
                Required Margin: ${requiredMargin.toFixed(2)}
              </span>
            </div>
          )}

          {activeTool === "profit" && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={profitSide}
                onChange={(e) => setProfitSide(e.target.value as "buy" | "sell")}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
              <input
                type="number"
                step="0.0001"
                value={profitOpen}
                onChange={(e) => setProfitOpen(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                step="0.0001"
                value={profitClose}
                onChange={(e) => setProfitClose(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={profitUnits}
                onChange={(e) => setProfitUnits(e.target.value)}
                className="w-32 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <span className="font-mono font-bold text-[#16A34A]">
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
                  className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                />
                <input
                  type="number"
                  value={pivotLow}
                  onChange={(e) => setPivotLow(e.target.value)}
                  className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                />
                <input
                  type="number"
                  value={pivotClose}
                  onChange={(e) => setPivotClose(e.target.value)}
                  className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                />
              </div>
              <div className="grid grid-cols-7 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2.5 text-center font-mono">
                <div>S3: {s3.toFixed(2)}</div>
                <div>S2: {s2.toFixed(2)}</div>
                <div>S1: {s1.toFixed(2)}</div>
                <div className="text-[#2563EB]">PP: {pp.toFixed(2)}</div>
                <div className="text-[#16A34A]">R1: {r1.toFixed(2)}</div>
                <div className="text-[#16A34A]">R2: {r2.toFixed(2)}</div>
                <div className="text-[#16A34A]">R3: {r3.toFixed(2)}</div>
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
                  className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                />
                <input
                  type="number"
                  value={fibLow}
                  onChange={(e) => setFibLow(e.target.value)}
                  className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                />
                <select
                  value={fibTrend}
                  onChange={(e) => setFibTrend(e.target.value as "up" | "down")}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
                >
                  <option value="up">Uptrend</option>
                  <option value="down">Downtrend</option>
                </select>
              </div>
              <div className="grid grid-cols-7 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2.5 text-center font-mono">
                {fibLevels.map((f) => (
                  <div key={f.pct}>
                    <div className="text-[var(--text-secondary)]">{f.pct}</div>
                    <div className="text-[#2563EB]">{f.price.toFixed(2)}</div>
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
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={compMonthly}
                onChange={(e) => setCompMonthly(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={compRate}
                onChange={(e) => setCompRate(e.target.value)}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={compYears}
                onChange={(e) => setCompYears(e.target.value)}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <span className="font-mono font-bold text-[#16A34A]">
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
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="w-24 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <input
                type="number"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
              />
              <span className="font-mono font-bold text-[#16A34A]">
                Risk: ${riskDollars.toFixed(2)} · Shares: {positionShares}
              </span>
            </div>
          )}
        </div>
      )}

      {/* CHARTS */}
      {activeTab === "charts" && (
        <div className="w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <TradingViewAdvancedWidget symbol={selectedTvSymbol} height={760} />
        </div>
      )}

      {/* WATCHLIST */}
      {activeTab === "watchlist" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="mb-3 text-sm font-bold text-[var(--text-primary)]">
            {tText("My Watchlist")} ({watchlist.length})
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.map((sym) => (
              <div
                key={sym}
                className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() => openChart(sym)}
                  className="font-bold text-[#2563EB] hover:underline"
                >
                  {sym}
                </button>
                <button
                  type="button"
                  onClick={() => setWatchlist((prev) => prev.filter((x) => x !== sym))}
                  className="text-[11px] text-[var(--text-secondary)] hover:text-[#DC2626]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
