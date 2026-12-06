"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { NAV_ITEMS, EXTRA_NAV_GROUPS } from "@/lib/constants/navigation";
import { CorporateFileWorkspace } from "@/components/corporate-finance/CorporateFileWorkspace";
import { FinancialDataWorkspace } from "@/components/corporate-finance/FinancialDataWorkspace";
import {
  ACTIVE_DATASET_STORAGE_KEY,
  analyzeDatasetIntelligence,
  type FinancialRow,
  type SavedDatasetRecord,
} from "@/lib/corporate-finance/financialDataEngine";

interface SubpageWorkbenchProps {
  slugPath: string;
}

interface SubpageSpec {
  summary: string;
  kpis: { label: string; value: string; delta: string; positive?: boolean }[];
  rows: { col1: string; col2: string; col3: string; col4: string; positive?: boolean }[];
  headers: [string, string, string, string];
  actionLabel: string;
  actionResult: string;
}

function buildSpec(fullHref: string, pageLabel: string, sectionTitle: string): SubpageSpec {
  const hash = fullHref.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const baseNum = ((hash % 85) + 12).toFixed(2);
  const altNum = (((hash * 3) % 40) + 4.2).toFixed(2);

  const custom: Record<string, SubpageSpec> = {
    "/dashboard/market-snapshot": {
      summary: "Real-time cross-asset snapshot across equities, rates, commodities, and major currency pairs.",
      headers: ["Asset / Index", "Spot Level", "Session Change", "Volatility"],
      kpis: [
        { label: "Global Equity Index", value: "2,148.60", delta: "+0.89%", positive: true },
        { label: "US 10Y Treasury Yield", value: "4.24%", delta: "-3 bps", positive: true },
        { label: "VIX Volatility", value: "13.82", delta: "-4.15%", positive: true },
        { label: "DXY Dollar Index", value: "104.38", delta: "+0.19%", positive: false },
      ],
      rows: [
        { col1: "S&P 500 (SPX)", col2: "5,842.10", col3: "+0.82%", col4: "12.4%", positive: true },
        { col1: "NASDAQ 100 (NDX)", col2: "20,415.80", col3: "+1.14%", col4: "16.8%", positive: true },
        { col1: "KOSPI (South Korea)", col2: "2,612.45", col3: "+0.76%", col4: "14.1%", positive: true },
        { col1: "Gold Spot (XAU/USD)", col2: "$2,650.20", col3: "+0.34%", col4: "11.2%", positive: true },
      ],
      actionLabel: "Refresh Cross-Asset Snapshot",
      actionResult: "Snapshot synced with latest closing ticks.",
    },
    "/dashboard/watchlist": {
      summary: "Tracked tickers, target valuation zones, and alert triggers across your core equity watchlist.",
      headers: ["Ticker", "Last Price", "Target Price", "Upside"],
      kpis: [
        { label: "Tracked Tickers", value: "14", delta: "3 alerts active", positive: true },
        { label: "Avg Target Upside", value: "+16.4%", delta: "DCF & Comps", positive: true },
        { label: "Best Performer", value: "NVDA", delta: "+4.32%", positive: true },
        { label: "Watchlist Yield", value: "1.85%", delta: "Weighted avg", positive: true },
      ],
      rows: [
        { col1: "AAPL — Apple Inc.", col2: "$234.80", col3: "$262.00", col4: "+11.58%", positive: true },
        { col1: "MSFT — Microsoft Corp.", col2: "$428.50", col3: "$485.00", col4: "+13.19%", positive: true },
        { col1: "JPM — JPMorgan Chase", col2: "$241.10", col3: "$268.00", col4: "+11.16%", positive: true },
        { col1: "TSLA — Tesla Inc.", col2: "$345.20", col3: "$360.00", col4: "+4.29%", positive: true },
      ],
      actionLabel: "Run Watchlist Valuation Check",
      actionResult: "All 14 watchlist targets evaluated against current spot prices.",
    },
    "/markets/economic-calendar": {
      summary: "Upcoming central bank decisions, inflation prints, PMI releases, and labor market catalysts.",
      headers: ["Event / Release", "Region", "Forecast", "Prior"],
      kpis: [
        { label: "High-Impact Releases", value: "6", delta: "This week", positive: true },
        { label: "Core CPI Forecast", value: "2.8% YoY", delta: "-0.1% vs prior", positive: true },
        { label: "Policy Rate Stance", value: "Hold / Easing", delta: "FOMC & BoK", positive: true },
        { label: "Global PMI Composite", value: "52.6", delta: "Expansion", positive: true },
      ],
      rows: [
        { col1: "Nonfarm Payrolls & Unemployment", col2: "United States", col3: "+185K / 4.1%", col4: "+171K / 4.1%", positive: true },
        { col1: "Consumer Price Index (CPI)", col2: "United States", col3: "+2.8% YoY", col4: "+2.9% YoY", positive: true },
        { col1: "Manufacturing PMI", col2: "Eurozone", col3: "48.9", col4: "48.3", positive: true },
        { col1: "Export & Trade Balance", col2: "South Korea", col3: "+$6.4B", col4: "+$6.6B", positive: false },
      ],
      actionLabel: "Filter High-Impact Events",
      actionResult: "Showing high-impact macro releases for the current cycle.",
    },
    "/markets/market-screener": {
      summary: "Filter equities by valuation multiples, return on invested capital (ROIC), margins, and growth.",
      headers: ["Company", "P/E (TTM)", "ROIC", "FCF Margin"],
      kpis: [
        { label: "Screened Universe", value: "1,240", delta: "Global equities", positive: true },
        { label: "Qualifying Names", value: "38", delta: "ROIC > 15%", positive: true },
        { label: "Median Forward P/E", value: "21.4x", delta: "Quality screen", positive: true },
        { label: "Avg Revenue Growth", value: "+12.7%", delta: "3Y CAGR", positive: true },
      ],
      rows: [
        { col1: "AAPL", col2: "35.4x", col3: "54.8%", col4: "26.9%", positive: true },
        { col1: "MSFT", col2: "34.1x", col3: "28.6%", col4: "31.2%", positive: true },
        { col1: "NVDA", col2: "46.2x", col3: "61.4%", col4: "44.0%", positive: true },
        { col1: "JPM", col2: "12.8x", col3: "17.9%", col4: "N/A (Bank)", positive: true },
      ],
      actionLabel: "Apply Quality + Value Preset",
      actionResult: "Applied ROIC > 15% and positive FCF screen.",
    },
    "/corporate-finance/budget-builder": {
      summary: "Build monthly operating budgets across revenue drivers, payroll, cloud/opex, and capital expenditures.",
      headers: ["Budget Line Item", "Monthly Plan", "Annualized", "Variance Cap"],
      kpis: [
        { label: "Annual Operating Budget", value: "$4.80M", delta: "FY2026 Plan", positive: true },
        { label: "Personnel & Benefits", value: "52.0%", delta: "Core opex", positive: true },
        { label: "Target EBITDA Margin", value: "24.5%", delta: "+310 bps", positive: true },
        { label: "CapEx Allocation", value: "$620K", delta: "Tech & tooling", positive: true },
      ],
      rows: [
        { col1: "Recurring Subscription / Advisory Rev", col2: "$400,000", col3: "$4,800,000", col4: "±5.0%", positive: true },
        { col1: "Engineering & Analytics Team", col2: "$145,000", col3: "$1,740,000", col4: "±2.5%", positive: true },
        { col1: "Data Feeds, Cloud & Infrastructure", col2: "$48,000", col3: "$576,000", col4: "±4.0%", positive: true },
        { col1: "Marketing & Client Acquisition", col2: "$62,000", col3: "$744,000", col4: "±5.0%", positive: true },
      ],
      actionLabel: "Recalculate Budget Rollup",
      actionResult: "Annual budget totals balanced across all 12 months.",
    },
    "/advisory/client-dashboard": {
      summary: "Client engagement overview tracking active valuation, financial modeling, and advisory deliverables.",
      headers: ["Engagement", "Lead Workstream", "Completion", "Status"],
      kpis: [
        { label: "Active Mandates", value: "3", delta: "On schedule", positive: true },
        { label: "Deliverables Ready", value: "9 / 11", delta: "81.8% complete", positive: true },
        { label: "Next Review Session", value: "Thu 14:00", delta: "Model walkthrough", positive: true },
        { label: "Client Satisfaction", value: "4.9 / 5.0", delta: "Advisory rating", positive: true },
      ],
      rows: [
        { col1: "Three-Statement & DCF Model", col2: "Financial Modelling", col3: "90%", col4: "In Review", positive: true },
        { col1: "Peer Multiples & Comps Deck", col2: "Business Valuation", col3: "100%", col4: "Delivered", positive: true },
        { col1: "13-Week Cash Flow Forecast", col2: "FP&A Services", col3: "75%", col4: "Active", positive: true },
        { col1: "Board Sensitivity Appendix", col2: "Business Consulting", col3: "80%", col4: "Active", positive: true },
      ],
      actionLabel: "Generate Client Status Brief",
      actionResult: "Client engagement summary compiled for review.",
    },
    "/academy/financial-glossary": {
      summary: "Institutional definitions and formulas for corporate finance, valuation, accounting, and markets.",
      headers: ["Term", "Category", "Core Formula / Concept", "Key Takeaway"],
      kpis: [
        { label: "Glossary Terms", value: "120+", delta: "Finance & modeling", positive: true },
        { label: "Valuation Metrics", value: "28", delta: "DCF & multiples", positive: true },
        { label: "Accounting Ratios", value: "34", delta: "Liquidity & ROE/ROIC", positive: true },
        { label: "Macro Indicators", value: "22", delta: "Rates, CPI & FX", positive: true },
      ],
      rows: [
        { col1: "WACC", col2: "Valuation", col3: "(E/V)·Ke + (D/V)·Kd·(1 - t)", col4: "Discount rate for unlevered FCF", positive: true },
        { col1: "Enterprise Value (EV)", col2: "Valuation", col3: "Market Cap + Debt - Cash", col4: "Total claim value before debt payoff", positive: true },
        { col1: "Free Cash Flow (FCF)", col2: "Corporate Finance", col3: "Operating Cash Flow - CapEx", col4: "Cash available to capital providers", positive: true },
        { col1: "Return on Invested Capital", col2: "Profitability", col3: "NOPAT / Invested Capital", col4: "Measures economic moat & capital efficiency", positive: true },
      ],
      actionLabel: "Bookmark Key Terms",
      actionResult: "Core valuation and corporate finance terms pinned to study list.",
    },
  };

  if (custom[fullHref]) return custom[fullHref];

  return {
    summary: `Dedicated ${pageLabel} workspace inside ${sectionTitle}, structured for financial analysis, tracking, and decision support.`,
    headers: ["Workstream / Item", "Benchmark / Metric", "Current Reading", "Trend"],
    kpis: [
      { label: `${pageLabel} Index`, value: `${baseNum}`, delta: "+1.42%", positive: true },
      { label: "Target Spread", value: `${altNum}%`, delta: "vs baseline", positive: true },
      { label: "Active Models", value: "4", delta: "Base / Bull / Bear", positive: true },
      { label: "Confidence Score", value: "92/100", delta: "Updated today", positive: true },
    ],
    rows: [
      {
        col1: `${pageLabel} — Primary Driver`,
        col2: "Core Benchmark",
        col3: `${baseNum}`,
        col4: "+1.24%",
        positive: true,
      },
      {
        col1: `${pageLabel} — Secondary Driver`,
        col2: "Peer Median",
        col3: `${altNum}%`,
        col4: "+0.68%",
        positive: true,
      },
      {
        col1: `${pageLabel} — Risk & Sensitivity`,
        col2: "Stress Case",
        col3: "-1.15%",
        col4: "Contained",
        positive: false,
      },
      {
        col1: `${pageLabel} — Execution Checklist`,
        col2: "Data & Assumptions",
        col3: "Verified",
        col4: "Ready",
        positive: true,
      },
    ],
    actionLabel: `Run ${pageLabel} Analysis`,
    actionResult: `${pageLabel} calculations and benchmarks refreshed.`,
  };
}

export function SubpageWorkbench({ slugPath }: SubpageWorkbenchProps) {
  React.useEffect(() => {
    const endpoint = slugPath.includes("billing")
      ? "/api/billing"
      : slugPath.includes("notifications")
        ? "/api/notifications"
        : slugPath.includes("reports")
          ? "/api/reports"
          : "/api/markets";
    fetch(endpoint, { cache: "no-store" }).catch(() => {});
  }, [slugPath]);

  const fullHref = `/${slugPath}`;
  const isCorporateFinancePage = slugPath.startsWith("corporate-finance/");
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [activeFinancialDatasetName, setActiveFinancialDatasetName] = useState<string | null>(null);
  const [activeFinancialRows, setActiveFinancialRows] = useState<FinancialRow[]>([]);

  useEffect(() => {
    if (!isCorporateFinancePage) return;
    try {
      const raw = window.localStorage.getItem("orbistone_active_financial_dataset_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        const rec = parsed as SavedDatasetRecord;
        if (rec && Array.isArray(rec.rows) && rec.rows.length > 0 && rec.sourceKind !== "none") {
          setActiveFinancialDatasetName(rec.name || "Active Financial Dataset");
          setActiveFinancialRows(rec.rows);
        } else {
          setActiveFinancialDatasetName(null);
          setActiveFinancialRows([]);
        }
      }
    } catch {}
  }, [isCorporateFinancePage, fullHref]);
  const [note, setNote] = useState("");
  const [notesByPage, setNotesByPage] = useState<Record<string, string[]>>({});

  const meta = useMemo(() => {
    let sectionTitle = "Platform Section";
    let pageLabel = slugPath
      .split("/")
      .pop()!
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    let groupLabel: string | undefined;
    let siblings: { label: string; href: string; group?: string }[] = [];

    for (const nav of NAV_ITEMS) {
      const match = nav.subPages.find((s) => s.href === fullHref);
      if (match) {
        sectionTitle = `${nav.num} · ${nav.label}`;
        pageLabel = match.label;
        groupLabel = match.group;
        siblings = nav.subPages;
        break;
      }
    }

    if (siblings.length === 0) {
      for (const grp of EXTRA_NAV_GROUPS) {
        const match = grp.items.find((i) => i.href === fullHref);
        if (match) {
          sectionTitle = grp.title;
          pageLabel = match.label;
          siblings = grp.items;
          break;
        }
      }
    }

    return { sectionTitle, pageLabel, groupLabel, siblings };
  }, [fullHref, slugPath]);

  const spec = useMemo(
    () => buildSpec(fullHref, meta.pageLabel, meta.sectionTitle),
    [fullHref, meta.pageLabel, meta.sectionTitle]
  );

  const isMarketSnapshot = fullHref === "/market-snapshot" || meta.pageLabel === "Market Snapshot";
  const isWatchlist = fullHref === "/watchlist" || meta.pageLabel === "Watchlist";

  const MARKET_TAB_CONFIG: Record<
    string,
    {
      tvSymbol: string;
      headers: [string, string, string, string];
      items: Array<{ symbol: string; label: string; venue: string; currency: string; fallback: number }>;
    }
  > = {
    "Market Indices": {
      tvSymbol: "FOREXCOM:SPXUSD",
      headers: ["Benchmark Index", "Exchange / Region", "Last Level", "Session Move"],
      items: [
        { symbol: "^GSPC", label: "S&P 500 Index", venue: "NYSE / US Large-Cap", currency: "USD", fallback: 5985.4 },
        { symbol: "^NDX", label: "NASDAQ 100", venue: "NASDAQ / US Tech", currency: "USD", fallback: 21120.8 },
        { symbol: "^DJI", label: "Dow Jones Industrial", venue: "NYSE / US Blue-Chip", currency: "USD", fallback: 44290.1 },
        { symbol: "^KS11", label: "KOSPI Composite", venue: "KRX / South Korea", currency: "KRW", fallback: 2518.6 },
        { symbol: "^N225", label: "Nikkei 225", venue: "TSE / Japan", currency: "JPY", fallback: 38640.0 },
        { symbol: "^FTSE", label: "FTSE 100", venue: "LSE / United Kingdom", currency: "GBP", fallback: 8262.4 },
      ],
    },
    "Forex Markets": {
      tvSymbol: "FX:EURUSD",
      headers: ["Currency Pair", "Market / Session", "Spot Rate", "24h Change"],
      items: [
        { symbol: "EURUSD=X", label: "EUR / USD", venue: "G10 Spot FX", currency: "USD", fallback: 1.0842 },
        { symbol: "USDJPY=X", label: "USD / JPY", venue: "G10 Spot FX", currency: "JPY", fallback: 153.85 },
        { symbol: "GBPUSD=X", label: "GBP / USD", venue: "G10 Spot FX", currency: "USD", fallback: 1.2695 },
        { symbol: "USDKRW=X", label: "USD / KRW", venue: "Asia Spot FX", currency: "KRW", fallback: 1396.5 },
        { symbol: "AUDUSD=X", label: "AUD / USD", venue: "G10 Commodity FX", currency: "USD", fallback: 0.6542 },
        { symbol: "USDCHF=X", label: "USD / CHF", venue: "G10 Safe-Haven FX", currency: "CHF", fallback: 0.8814 },
      ],
    },
    Commodities: {
      tvSymbol: "OANDA:XAUUSD",
      headers: ["Commodity Contract", "Benchmark / Unit", "Spot Price", "Session Move"],
      items: [
        { symbol: "GC=F", label: "Gold Futures", venue: "COMEX · USD / oz", currency: "USD", fallback: 2674.8 },
        { symbol: "SI=F", label: "Silver Futures", venue: "COMEX · USD / oz", currency: "USD", fallback: 31.42 },
        { symbol: "CL=F", label: "WTI Crude Oil", venue: "NYMEX · USD / bbl", currency: "USD", fallback: 69.85 },
        { symbol: "BZ=F", label: "Brent Crude Oil", venue: "ICE · USD / bbl", currency: "USD", fallback: 73.6 },
        { symbol: "NG=F", label: "Natural Gas", venue: "NYMEX · USD / MMBtu", currency: "USD", fallback: 2.94 },
        { symbol: "HG=F", label: "High-Grade Copper", venue: "COMEX · USD / lb", currency: "USD", fallback: 4.18 },
      ],
    },
    Cryptocurrency: {
      tvSymbol: "BINANCE:BTCUSDT",
      headers: ["Digital Asset", "Network / Pair", "Spot Price", "24h Change"],
      items: [
        { symbol: "BTC-USD", label: "Bitcoin (BTC)", venue: "Layer-1 · BTC/USD", currency: "USD", fallback: 96450.0 },
        { symbol: "ETH-USD", label: "Ethereum (ETH)", venue: "Smart Contracts · ETH/USD", currency: "USD", fallback: 3340.5 },
        { symbol: "SOL-USD", label: "Solana (SOL)", venue: "High-Throughput L1 · SOL/USD", currency: "USD", fallback: 238.2 },
        { symbol: "XRP-USD", label: "XRP", venue: "Payments · XRP/USD", currency: "USD", fallback: 1.46 },
        { symbol: "BNB-USD", label: "BNB", venue: "Exchange Chain · BNB/USD", currency: "USD", fallback: 648.0 },
        { symbol: "ADA-USD", label: "Cardano (ADA)", venue: "Layer-1 · ADA/USD", currency: "USD", fallback: 0.98 },
      ],
    },
    "Market Screener": {
      tvSymbol: "NASDAQ:NVDA",
      headers: ["Ticker & Company", "Sector / Exchange", "Last Price", "Session Move"],
      items: [
        { symbol: "NVDA", label: "NVIDIA Corporation", venue: "Semiconductors · NASDAQ", currency: "USD", fallback: 142.3 },
        { symbol: "AAPL", label: "Apple Inc.", venue: "Consumer Tech · NASDAQ", currency: "USD", fallback: 234.8 },
        { symbol: "MSFT", label: "Microsoft Corp.", venue: "Enterprise Cloud · NASDAQ", currency: "USD", fallback: 428.5 },
        { symbol: "AMD", label: "Advanced Micro Devices", venue: "Semiconductors · NASDAQ", currency: "USD", fallback: 144.2 },
        { symbol: "TSLA", label: "Tesla, Inc.", venue: "EV & Energy · NASDAQ", currency: "USD", fallback: 345.1 },
        { symbol: "005930.KS", label: "Samsung Electronics", venue: "Memory & Foundry · KRX", currency: "KRW", fallback: 58400 },
      ],
    },
  };

  const marketTabConfig = MARKET_TAB_CONFIG[meta.pageLabel] ?? null;
  const isGlobalExchanges = meta.pageLabel === "Global Exchanges";
  const isEconomicCalendar = meta.pageLabel === "Economic Calendar";
  const isMarketScreener = meta.pageLabel === "Market Screener";
  const [screenerFilter, setScreenerFilter] = useState<"ALL" | "GAINERS" | "DECLINERS">("ALL");

  const [marketSubQuotes, setMarketSubQuotes] = useState<
    Array<{ symbol: string; label: string; venue: string; currency: string; price: number; pct: number }>
  >([]);

  useEffect(() => {
    if (!marketTabConfig) return;
    let cancelled = false;
    const loadMarketTab = async () => {
      const results = await Promise.all(
        marketTabConfig.items.map(async (item) => {
          try {
            const res = await fetch(`/api/markets?quote=${encodeURIComponent(item.symbol)}`, { cache: "no-store" });
            if (res.ok) {
              const data = await res.json();
              if (data?.found && data?.quote && typeof data.quote.price === "number") {
                return {
                  ...item,
                  price: data.quote.price,
                  pct: typeof data.quote.pct === "number" ? data.quote.pct : 0,
                };
              }
            }
          } catch {}
          return { ...item, price: item.fallback, pct: 0 };
        })
      );
      if (!cancelled) setMarketSubQuotes(results);
    };
    loadMarketTab();
    const timer = window.setInterval(loadMarketTab, 45000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [meta.pageLabel]);

  const isMyActivity = fullHref === "/my-activity" || meta.pageLabel === "My Activity";
  const isNotifications = fullHref === "/notifications" || meta.pageLabel === "Notifications";

  interface ActivityLogItem {
    id: string;
    action: string;
    detail: string;
    module: string;
    timestamp: string;
    positive: boolean;
  }

  const logWorkspaceActivity = (action: string, detail: string, moduleName: string, positive = true) => {
    try {
      const raw = window.localStorage.getItem("orbistone_activity_v1");
      const existing: ActivityLogItem[] = raw ? JSON.parse(raw) : [];
      const entry: ActivityLogItem = {
        id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
        action,
        detail,
        module: moduleName,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        positive,
      };
      const updated = [entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 25);
      window.localStorage.setItem("orbistone_activity_v1", JSON.stringify(updated));
      setActivityLog(updated);
    } catch {}
  };

  const [activityLog, setActivityLog] = useState<ActivityLogItem[]>([]);

  interface WatchlistEntry {
    symbol: string;
    name: string;
    lastPrice: number;
    targetPrice: number;
    dayPct: number;
    currency?: string;
  }

  const DEFAULT_WATCHLIST: WatchlistEntry[] = [
    { symbol: "AAPL", name: "Apple Inc.", lastPrice: 234.80, targetPrice: 262.00, dayPct: 1.12, currency: "USD" },
    { symbol: "NVDA", name: "NVIDIA Corp.", lastPrice: 142.30, targetPrice: 168.00, dayPct: 4.32, currency: "USD" },
    { symbol: "BTC-USD", name: "Bitcoin USD", lastPrice: 96450.00, targetPrice: 115000.00, dayPct: 2.85, currency: "USD" },
    { symbol: "005930.KS", name: "Samsung Electronics", lastPrice: 58400, targetPrice: 72000, dayPct: 0.86, currency: "KRW" },
  ];

  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>(DEFAULT_WATCHLIST);
  const [watchlistHydrated, setWatchlistHydrated] = useState(false);
  const [watchTickerInput, setWatchTickerInput] = useState("");
  const [watchTargetInput, setWatchTargetInput] = useState("");
  const [addingAsset, setAddingAsset] = useState(false);

  const fmtAssetPrice = (val: number, curr = "USD") => {
    const prefix = curr === "KRW" ? "₩" : curr === "JPY" ? "¥" : curr === "EUR" ? "€" : "$";
    const decimals = val >= 1000 && (curr === "KRW" || curr === "JPY") ? 0 : val < 2 ? 4 : 2;
    return prefix + val.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };

  const refreshWatchlistPrices = async (listToRefresh: WatchlistEntry[]) => {
    if (!isWatchlist || listToRefresh.length === 0) return;
    const updated = await Promise.all(
      listToRefresh.map(async (item) => {
        try {
          const res = await fetch(`/api/markets?quote=${encodeURIComponent(item.symbol)}`, { cache: "no-store" });
          if (!res.ok) return item;
          const data = await res.json();
          if (data?.found && data?.quote) {
            return {
              ...item,
              symbol: data.quote.symbol || item.symbol,
              name: data.quote.name || item.name,
              lastPrice: data.quote.price,
              dayPct: data.quote.pct ?? item.dayPct,
              currency: data.quote.currency || item.currency,
            };
          }
        } catch {}
        return item;
      })
    );
    setWatchlist(updated);
    try {
      window.localStorage.setItem("orbistone_watchlist_v1", JSON.stringify(updated));
    } catch {}
  };

  useEffect(() => {
    try {
      const rawAct = window.localStorage.getItem("orbistone_activity_v1");
      if (rawAct) {
        const parsedAct = JSON.parse(rawAct);
        if (Array.isArray(parsedAct) && parsedAct.length > 0) {
          setActivityLog(parsedAct);
        } else {
          const seedAct: ActivityLogItem[] = [
            { id: "init-1", action: "Live Market Feed Connected", detail: "S&P 500, NASDAQ, Gold & EUR/USD streaming", module: "Dashboard", timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), positive: true },
            { id: "init-2", action: "Cross-Asset Watchlist Active", detail: "Global equities, crypto & FX synced", module: "Watchlist", timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), positive: true },
          ];
          setActivityLog(seedAct);
        }
      } else {
        const seedAct: ActivityLogItem[] = [
          { id: "init-1", action: "Live Market Feed Connected", detail: "S&P 500, NASDAQ, Gold & EUR/USD streaming", module: "Dashboard", timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), positive: true },
          { id: "init-2", action: "Cross-Asset Watchlist Active", detail: "Global equities, crypto & FX synced", module: "Watchlist", timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), positive: true },
        ];
        setActivityLog(seedAct);
      }
      if (isNotifications || isMyActivity) {
        const savedWl = window.localStorage.getItem("orbistone_watchlist_v1");
        if (savedWl) {
          const parsedWl = JSON.parse(savedWl);
          if (Array.isArray(parsedWl) && parsedWl.length > 0) setWatchlist(parsedWl);
        }
      }
    } catch {}
  }, [fullHref, isNotifications, isMyActivity]);

  useEffect(() => {
    if (!isWatchlist) {
      setWatchlistHydrated(false);
      return;
    }
    let initialList = DEFAULT_WATCHLIST;
    try {
      const saved = window.localStorage.getItem("orbistone_watchlist_v1");
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          initialList = parsed;
        }
      }
    } catch {}
    setWatchlist(initialList);
    setWatchlistHydrated(true);
    if (initialList.length > 0) {
      refreshWatchlistPrices(initialList);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWatchlist]);

  useEffect(() => {
    if (!isWatchlist || !watchlistHydrated || watchlist.length === 0) return;
    const timer = window.setInterval(() => refreshWatchlistPrices(watchlist), 45000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWatchlist, watchlistHydrated, watchlist]);

  const handleAddWatchlistAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = watchTickerInput.trim().toUpperCase();
    if (!raw) return;
    setAddingAsset(true);
    try {
      const res = await fetch(`/api/markets?quote=${encodeURIComponent(raw)}`, { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      const livePrice: number = data?.found && data?.quote?.price ? data.quote.price : 100;
      const resolvedSymbol: string = data?.found && data?.quote?.symbol ? data.quote.symbol : raw;
      const resolvedName: string = data?.found && data?.quote?.name ? data.quote.name : `${raw} Asset`;
      const resolvedCurrency: string = data?.found && data?.quote?.currency ? data.quote.currency : "USD";
      const dayPct: number = data?.found && typeof data?.quote?.pct === "number" ? data.quote.pct : 0;

      const parsedTarget = parseFloat(watchTargetInput);
      const targetPrice = Number.isFinite(parsedTarget) && parsedTarget > 0
        ? parsedTarget
        : Number((livePrice * 1.15).toFixed(livePrice < 2 ? 4 : 2));

      const nextList = [
        { symbol: resolvedSymbol, name: resolvedName, lastPrice: livePrice, targetPrice, dayPct, currency: resolvedCurrency },
        ...watchlist.filter((w) => w.symbol.toUpperCase() !== resolvedSymbol.toUpperCase()),
      ];
      setWatchlist(nextList);
      try {
        window.localStorage.setItem("orbistone_watchlist_v1", JSON.stringify(nextList));
      } catch {}
      logWorkspaceActivity("Added Asset to Watchlist", `${resolvedSymbol} (${fmtAssetPrice(livePrice, resolvedCurrency)})`, "Watchlist", true);
      setWatchTickerInput("");
      setWatchTargetInput("");
      setActionBanner(
        data?.found
          ? `Added ${resolvedSymbol} (${resolvedName}) at live price ${fmtAssetPrice(livePrice, resolvedCurrency)}.`
          : `Added ${resolvedSymbol} to watchlist.`
      );
    } finally {
      setAddingAsset(false);
    }
  };

  const handleRemoveWatchlistAsset = (sym: string) => {
    logWorkspaceActivity("Removed Asset from Watchlist", sym, "Watchlist", false);
    const nextList = watchlist.filter((w) => w.symbol !== sym);
    setWatchlist(nextList);
    try {
      window.localStorage.setItem("orbistone_watchlist_v1", JSON.stringify(nextList));
    } catch {}
  };
  const [liveKpis, setLiveKpis] = useState<Array<{ label: string; value: string; delta: string; positive: boolean }> | null>(null);
  const [liveRows, setLiveRows] = useState<Array<{ col1: string; col2: string; col3: string; col4: string; positive: boolean }> | null>(null);
  const [isRefreshingSnapshot, setIsRefreshingSnapshot] = useState(false);

  const syncMarketSnapshot = async (showBannerOnClick = false) => {
    if (!isMarketSnapshot) return;
    setIsRefreshingSnapshot(true);
    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const items: Array<{ key: string; label: string; spot: string; delta: string; positive: boolean; volatility: string }> =
          Array.isArray(data?.liveSnapshot) ? data.liveSnapshot : [];
        if (items.length > 0) {
          const byKey = new Map(items.map((i) => [i.key, i]));
          const topKeys = ["global", "us10y", "vix", "dxy"];
          const mappedKpis = topKeys
            .map((k) => byKey.get(k))
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .map((x) => ({
              label: x.label,
              value: x.spot,
              delta: x.delta,
              positive: x.positive,
            }));
          if (mappedKpis.length === 4) setLiveKpis(mappedKpis);

          const rowKeys = ["spx", "ndx", "kospi", "xau"];
          const mappedRows = rowKeys
            .map((k) => byKey.get(k))
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .map((x) => ({
              col1: x.label,
              col2: x.spot,
              col3: x.delta,
              col4: x.volatility,
              positive: x.positive,
            }));
          if (mappedRows.length > 0) setLiveRows(mappedRows);
        }
      }
      if (showBannerOnClick) {
        const stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        logWorkspaceActivity("Synced Cross-Asset Snapshot", "SPX, NDX, KOSPI, Gold, US10Y, VIX, DXY", "Market Snapshot", true);
        setActionBanner(`Cross-asset snapshot synced live at ${stamp}.`);
      }
    } catch {
      if (showBannerOnClick) {
        setActionBanner(spec.actionResult);
      }
    } finally {
      setIsRefreshingSnapshot(false);
    }
  };

  useEffect(() => {
    if (!isMarketSnapshot) return;
    syncMarketSnapshot(false);
    const timer = window.setInterval(() => {
      syncMarketSnapshot(false);
    }, 45000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMarketSnapshot]);

  const watchlistKpis = useMemo(() => {
    if (!isWatchlist || watchlist.length === 0) return spec.kpis;
    const upsides = watchlist.map((w) => (w.lastPrice > 0 ? ((w.targetPrice - w.lastPrice) / w.lastPrice) * 100 : 0));
    const avgUpside = upsides.reduce((a, b) => a + b, 0) / upsides.length;
    const best = [...watchlist].sort((a, b) => b.dayPct - a.dayPct)[0];
    return [
      { label: "TRACKED ASSETS", value: String(watchlist.length), delta: "Live cross-asset feed", positive: true },
      { label: "AVG TARGET UPSIDE", value: `${avgUpside >= 0 ? "+" : ""}${avgUpside.toFixed(1)}%`, delta: "Live vs. Target", positive: avgUpside >= 0 },
      { label: "TOP DAILY MOVER", value: best?.symbol || "—", delta: `${(best?.dayPct ?? 0) >= 0 ? "+" : ""}${(best?.dayPct ?? 0).toFixed(2)}%`, positive: (best?.dayPct ?? 0) >= 0 },
      { label: "ASSET COVERAGE", value: "Global", delta: "Stocks · Crypto · ETFs · FX", positive: true },
    ];
  }, [isWatchlist, watchlist, spec.kpis]);

  const watchlistRows = useMemo(() => {
    if (!isWatchlist) return spec.rows;
    return watchlist.map((w) => {
      const upsidePct = w.lastPrice > 0 ? ((w.targetPrice - w.lastPrice) / w.lastPrice) * 100 : 0;
      return {
        col1: `${w.symbol} — ${w.name}`,
        col2: fmtAssetPrice(w.lastPrice, w.currency),
        col3: fmtAssetPrice(w.targetPrice, w.currency),
        col4: `${upsidePct >= 0 ? "+" : ""}${upsidePct.toFixed(2)}%`,
        positive: upsidePct >= 0,
        symbol: w.symbol,
      };
    });
  }, [isWatchlist, watchlist, spec.rows]);

  const activityKpis = useMemo(() => {
    const latest = activityLog[0];
    return [
      { label: "SESSION ACTIONS", value: String(activityLog.length), delta: "Live workspace audit log", positive: true },
      { label: "TRACKED ASSETS", value: String(watchlist.length), delta: "Persisted in Watchlist", positive: true },
      { label: "LAST ACTIVE MODULE", value: latest?.module || "Dashboard", delta: latest?.timestamp || "Active now", positive: true },
      { label: "DATA STREAM", value: "LIVE", delta: "45s auto-refresh active", positive: true },
    ];
  }, [activityLog, watchlist.length]);

  const activityRows = useMemo(() => {
    return activityLog.slice(0, 8).map((item) => ({
      col1: item.action,
      col2: item.detail,
      col3: `${item.module} · ${item.timestamp}`,
      col4: item.positive ? "Recorded" : "Removed",
      positive: item.positive,
    }));
  }, [activityLog]);

  const notificationKpis = useMemo(() => {
    const upsideAlerts = watchlist.filter((w) => w.lastPrice > 0 && ((w.targetPrice - w.lastPrice) / w.lastPrice) * 100 >= 10).length;
    return [
      { label: "ACTIVE ALERTS", value: String(watchlist.length), delta: "Real-time price monitors", positive: true },
      { label: "TARGET UPSIDE (>10%)", value: String(upsideAlerts), delta: "Watchlist opportunities", positive: true },
      { label: "FEED LATENCY", value: "45s", delta: "Live Yahoo Finance API", positive: true },
      { label: "ALERT STATUS", value: "Armed", delta: "Cross-asset coverage", positive: true },
    ];
  }, [watchlist]);

  const notificationRows = useMemo(() => {
    return watchlist.map((w) => {
      const upside = w.lastPrice > 0 ? ((w.targetPrice - w.lastPrice) / w.lastPrice) * 100 : 0;
      const triggered = upside <= 0;
      return {
        col1: `${w.symbol} — ${w.name}`,
        col2: `Spot ${fmtAssetPrice(w.lastPrice, w.currency)} vs Target ${fmtAssetPrice(w.targetPrice, w.currency)}`,
        col3: `Day ${w.dayPct >= 0 ? "+" : ""}${w.dayPct.toFixed(2)}%`,
        col4: triggered ? "Target Reached" : `+${upside.toFixed(1)}% to Target`,
        positive: !triggered,
      };
    });
  }, [watchlist]);

  const marketSubKpis = useMemo(() => {
    if (!marketTabConfig) return null;
    const list = marketSubQuotes.length > 0 ? marketSubQuotes : marketTabConfig.items.map((i) => ({ ...i, price: i.fallback, pct: 0 }));
    const sorted = [...list].sort((a, b) => b.pct - a.pct);
    const leader = sorted[0];
    const laggard = sorted[sorted.length - 1];
    const advancers = list.filter((i) => i.pct >= 0).length;
    return [
      { label: "TRACKED INSTRUMENTS", value: String(list.length), delta: "Live Yahoo Finance feed", positive: true },
      { label: "TOP PERFORMER", value: leader ? leader.symbol : "—", delta: leader ? `${leader.pct >= 0 ? "+" : ""}${leader.pct.toFixed(2)}%` : "0.00%", positive: (leader?.pct ?? 0) >= 0 },
      { label: "SESSION BREADTH", value: `${advancers} / ${list.length}`, delta: "Advancing vs. total", positive: advancers >= list.length / 2 },
      { label: "WEAKEST MOVER", value: laggard ? laggard.symbol : "—", delta: laggard ? `${laggard.pct >= 0 ? "+" : ""}${laggard.pct.toFixed(2)}%` : "0.00%", positive: (laggard?.pct ?? 0) >= 0 },
    ];
  }, [marketTabConfig, marketSubQuotes, isMarketScreener, screenerFilter]);

  const marketSubRows = useMemo(() => {
    if (!marketTabConfig) return null;
    let list = marketSubQuotes.length > 0 ? marketSubQuotes : marketTabConfig.items.map((i) => ({ ...i, price: i.fallback, pct: 0 }));
    if (isMarketScreener) {
      if (screenerFilter === "GAINERS") list = list.filter((i) => i.pct >= 0);
      if (screenerFilter === "DECLINERS") list = list.filter((i) => i.pct < 0);
    }
    return list.map((item) => ({
      col1: `${item.symbol} — ${item.label}`,
      col2: item.venue,
      col3: fmtAssetPrice(item.price, item.currency),
      col4: `${item.pct >= 0 ? "+" : ""}${item.pct.toFixed(2)}%`,
      positive: item.pct >= 0,
    }));
  }, [marketTabConfig, marketSubQuotes]);

  const exchangeKpis = isGlobalExchanges
    ? [
        { label: "COVERED VENUES", value: "6", delta: "Americas · EMEA · APAC", positive: true },
        { label: "PRIMARY BENCHMARKS", value: "LIVE", delta: "NYSE · NASDAQ · KRX · TSE · LSE", positive: true },
        { label: "SETTLEMENT CYCLE", value: "T+1", delta: "US & major electronic venues", positive: true },
        { label: "FEED STATUS", value: "ACTIVE", delta: "Real-time index routing", positive: true },
      ]
    : null;

  const exchangeRows = isGlobalExchanges
    ? [
        { col1: "New York Stock Exchange (NYSE)", col2: "Americas · EST (UTC-5)", col3: "09:30 – 16:00 Local", col4: "T+1 Settlement", positive: true },
        { col1: "NASDAQ Global Select Market", col2: "Americas · EST (UTC-5)", col3: "09:30 – 16:00 Local", col4: "T+1 Settlement", positive: true },
        { col1: "Korea Exchange (KRX)", col2: "Asia-Pacific · KST (UTC+9)", col3: "09:00 – 15:30 Local", col4: "KRW Clearing", positive: true },
        { col1: "Tokyo Stock Exchange (TSE)", col2: "Asia-Pacific · JST (UTC+9)", col3: "09:00 – 15:00 Local", col4: "JPY Clearing", positive: true },
        { col1: "London Stock Exchange (LSE)", col2: "EMEA · GMT (UTC+0)", col3: "08:00 – 16:30 Local", col4: "SETS Electronic", positive: true },
        { col1: "Euronext (Paris / Amsterdam)", col2: "EMEA · CET (UTC+1)", col3: "09:00 – 17:30 Local", col4: "Optiq Matching", positive: true },
      ]
    : null;

  const calendarKpis = isEconomicCalendar
    ? [
        { label: "HIGH-IMPACT EVENTS", value: "6", delta: "G10 & Korea macro releases", positive: true },
        { label: "US FED FUNDS TARGET", value: "4.50%", delta: "FOMC policy rate corridor", positive: true },
        { label: "BOK BASE RATE", value: "3.00%", delta: "Bank of Korea Monetary Policy", positive: true },
        { label: "MACRO REGIME", value: "Disinflation", delta: "Rate path & yield curve focus", positive: true },
      ]
    : null;

  const calendarRows = isEconomicCalendar
    ? [
        { col1: "US Core CPI (YoY)", col2: "United States · High Impact", col3: "Cons: 3.2% · Prev: 3.3%", col4: "Inflation", positive: true },
        { col1: "FOMC Interest Rate Decision", col2: "Federal Reserve · High Impact", col3: "Cons: 4.50% · Prev: 4.75%", col4: "Central Bank", positive: true },
        { col1: "US Non-Farm Payrolls (NFP)", col2: "United States · High Impact", col3: "Cons: +185K · Prev: +227K", col4: "Labor Market", positive: true },
        { col1: "Bank of Korea Base Rate", col2: "South Korea · High Impact", col3: "Cons: 3.00% · Prev: 3.25%", col4: "BOK Policy", positive: true },
        { col1: "Eurozone Flash GDP (QoQ)", col2: "Euro Area · Medium Impact", col3: "Cons: +0.3% · Prev: +0.4%", col4: "Growth", positive: true },
        { col1: "ISM Manufacturing PMI", col2: "United States · Medium Impact", col3: "Cons: 48.8 · Prev: 48.4", col4: "Activity", positive: true },
      ]
    : null;

  const cfLiveSpec = useMemo(() => {
    if (!isCorporateFinancePage || activeFinancialRows.length === 0) return null;
    const intel = analyzeDatasetIntelligence(activeFinancialRows, activeFinancialDatasetName ?? "");
    const fmt = (n: number) =>
      Math.abs(n) >= 1_000_000
        ? `${(n / 1_000_000).toFixed(2)}M`
        : Math.abs(n) >= 1_000
          ? `${(n / 1_000).toFixed(1)}K`
          : `${n.toFixed(0)}`;

    return {
      summary: `${intel.industry} analysis for "${activeFinancialDatasetName ?? "Uploaded Dataset"}" (${activeFinancialRows.length} rows).`,
      kpis: [
        {
          label: "Revenue (Latest)",
          value: fmt(intel.totalRevenue),
          delta: intel.industry,
          positive: intel.totalRevenue >= 0,
        },
        {
          label: "Operating Costs",
          value: fmt(intel.totalExpenses),
          delta: intel.topCostDriver ? `Top: ${intel.topCostDriver.pctOfRevenue.toFixed(1)}% of rev` : "Expenses",
          positive: false,
        },
        {
          label: "Net Operating Income",
          value: fmt(intel.netOperatingIncome),
          delta: `${intel.operatingMarginPct.toFixed(1)}% margin`,
          positive: intel.netOperatingIncome >= 0,
        },
        {
          label: "Top Cost Driver",
          value: intel.topCostDriver ? intel.topCostDriver.lineItem : "None",
          delta: intel.topCostDriver ? intel.topCostDriver.recommendation : "Ready",
          positive: intel.topCostDriver?.recommendation === "Reinvest / Scale",
        },
      ],
      rows: intel.costInsights.map((c) => ({
        col1: c.lineItem,
        col2: c.recommendation,
        col3: fmt(c.totalAmount),
        col4: `${c.pctOfRevenue.toFixed(1)}% rev`,
        positive: c.recommendation === "Reinvest / Scale",
      })),
    };
  }, [isCorporateFinancePage, activeFinancialRows, activeFinancialDatasetName]);

  const activeKpis = cfLiveSpec
    ? cfLiveSpec.kpis
    : isMarketSnapshot && liveKpis
    ? liveKpis
    : isWatchlist
    ? watchlistKpis
    : isMyActivity
    ? activityKpis
    : isNotifications
    ? notificationKpis
    : marketSubKpis
    ? marketSubKpis
    : exchangeKpis
    ? exchangeKpis
    : calendarKpis
    ? calendarKpis
    : spec.kpis;

  const activeRows = cfLiveSpec
    ? cfLiveSpec.rows
    : isMarketSnapshot && liveRows
    ? liveRows
    : isWatchlist
    ? watchlistRows
    : isMyActivity
    ? activityRows
    : isNotifications
    ? notificationRows
    : marketSubRows
    ? marketSubRows
    : exchangeRows
    ? exchangeRows
    : calendarRows
    ? calendarRows
    : spec.rows;
  const pageNotes = notesByPage[fullHref] ?? [];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    logWorkspaceActivity("Saved Analyst Note", note.trim().slice(0, 48), meta.pageLabel, true);
    setNotesByPage((prev) => ({
      ...prev,
      [fullHref]: [note.trim(), ...(prev[fullHref] ?? [])],
    }));
    setNote("");
  };

  if (fullHref === "/corporate-finance/financial-data" || fullHref === "/corporate-finance/financial-statements") {
    return (
      <div className="space-y-5">
        <FinancialDataWorkspace subpageSlug={slugPath} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-wider text-[#2563EB] uppercase">
              {meta.sectionTitle}
              {meta.groupLabel ? ` · ${meta.groupLabel}` : ""}
            </span>
            <h1 className="mt-1 text-[26px] font-semibold tracking-tight text-[var(--text-primary)] sm:text-[28px]">{meta.pageLabel}</h1>
              <ProvenanceBadge origin="DEMO" timestamp="Reference metrics" />
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{spec.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isMarketSnapshot) syncMarketSnapshot(true);
                else if (isWatchlist) {
                  refreshWatchlistPrices(watchlist);
                  setActionBanner(`Synced live prices across ${watchlist.length} watchlist assets.`);
                } else setActionBanner(spec.actionResult);
              }}
              className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
            >
              {isRefreshingSnapshot ? "Refreshing..." : spec.actionLabel}
            </button>
            <Link
              href="/"
              className="rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-xs font-medium text-[var(--foreground)] hover:border-sky-500/60 hover:text-[var(--foreground)]"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {actionBanner ? (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            {actionBanner}
          </div>
        ) : null}

        {isCorporateFinancePage && activeFinancialDatasetName ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-200">
            <div>
              <span className="font-semibold">Active Financial Dataset:</span> {activeFinancialDatasetName}
            </div>
            <Link href="/corporate-finance/financial-statements" className="font-semibold text-sky-400 hover:underline">
              Manage in Financial Statements →
            </Link>
          </div>
        ) : null}

        {isCorporateFinancePage && fullHref !== "/corporate-finance/financial-data" && fullHref !== "/corporate-finance/financial-statements" ? <div className="mt-5"><CorporateFileWorkspace /></div> : null}

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {activeKpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4"
            >
              <p className="text-[11px] font-medium text-slate-400 uppercase">{k.label}</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-[var(--foreground)]">{k.value}</p>
              <p
                className={`tabular-nums mt-1 text-xs font-semibold ${
                  k.positive ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {k.delta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">{meta.pageLabel} Data Breakdown</h2>
            {isMarketScreener ? (
        <div className="mb-4 flex items-center gap-2">
          {(["ALL", "GAINERS", "DECLINERS"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setScreenerFilter(mode)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                screenerFilter === mode
                  ? "bg-sky-500 text-slate-950"
                  : "border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              }`}
            >
              {mode === "ALL" ? "All Screened Assets" : mode === "GAINERS" ? "Session Gainers" : "Session Decliners"}
            </button>
          ))}
        </div>
      ) : null}

      {isWatchlist ? (
              <form onSubmit={handleAddWatchlistAsset} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={watchTickerInput}
                  onChange={(e) => setWatchTickerInput(e.target.value)}
                  placeholder="Any ticker: NVDA, BTC-USD, ETH, 005930.KS, GC=F..."
                  className="w-64 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-sky-500 focus:outline-none sm:w-72"
                />
                <input
                  type="number"
                  step="any"
                  value={watchTargetInput}
                  onChange={(e) => setWatchTargetInput(e.target.value)}
                  placeholder="Target (opt.)"
                  className="w-28 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-1.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={addingAsset}
                  className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                >
                  {addingAsset ? "Adding..." : "+ Add Asset"}
                </button>
              </form>
            ) : null}
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] text-slate-400">
                <tr>
                  <th className="py-2 pr-4">{isMyActivity ? "Activity Event" : isNotifications ? "Monitored Asset" : marketTabConfig ? marketTabConfig.headers[0] : isGlobalExchanges ? "Exchange Venue" : isEconomicCalendar ? "Macro Release" : spec.headers[0]}</th>
                  <th className="py-2 px-4">{isMyActivity ? "Details / Ticker" : isNotifications ? "Price vs. Target Trigger" : marketTabConfig ? marketTabConfig.headers[1] : isGlobalExchanges ? "Region & Timezone" : isEconomicCalendar ? "Country & Impact" : spec.headers[1]}</th>
                  <th className="py-2 px-4">{isMyActivity ? "Module & Time" : isNotifications ? "Session Move" : marketTabConfig ? marketTabConfig.headers[2] : isGlobalExchanges ? "Trading Hours" : isEconomicCalendar ? "Consensus vs. Prior" : spec.headers[2]}</th>
                  <th className="py-2 pl-4 text-right">{isMyActivity ? "Status" : isNotifications ? "Alert State" : marketTabConfig ? marketTabConfig.headers[3] : isGlobalExchanges ? "Market Structure" : isEconomicCalendar ? "Category" : spec.headers[3]}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activeRows.map((r) => (
                  <tr key={r.col1}>
                    <td className="py-2.5 pr-4 font-semibold text-[var(--foreground)]">{r.col1}</td>
                    <td className="py-2.5 px-4 text-[var(--muted-foreground)]">{r.col2}</td>
                    <td className="tabular-nums py-2.5 px-4 text-[var(--foreground)]">{r.col3}</td>
                    <td
                      className={`tabular-nums py-2.5 pl-4 text-right font-semibold ${
                        r.positive ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      <span>{r.col4}</span>
                      {isWatchlist && "symbol" in r && r.symbol ? (
                        <button
                          type="button"
                          onClick={() => handleRemoveWatchlistAsset(String(r.symbol))}
                          title="Remove from watchlist"
                          className="ml-3 rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {fullHref !== "/corporate-finance/financial-data" && fullHref !== "/corporate-finance/financial-statements" ? (
        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4">
          <h2 className="text-sm font-semibold text-[var(--foreground)]">Notes for {meta.pageLabel}</h2>
          <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Add a note specific to ${meta.pageLabel}...`}
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Save Note
            </button>
          </form>
          {pageNotes.length > 0 ? (
            <ul className="mt-3 space-y-2 text-xs">
              {pageNotes.map((n, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-[var(--foreground)]"
                >
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        ) : null}
      </section>
    </div>
  );
}
