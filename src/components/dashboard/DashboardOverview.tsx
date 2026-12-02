"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Download,
  FileText,
  Landmark,
  LineChart,
  MoreHorizontal,
  Percent,
  PieChart as PieChartIcon,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useUserProfile } from "@/context/UserProfileContext";
import { useWatchlist } from "@/lib/client/useWatchlist";
import { fetchBudgets, fetchReports, fetchNotifications, type BudgetSummaryResponse, type ReportItem, type NotificationItem } from "@/lib/client/orbistoneApi";
import { ProvenanceBadge } from "@/components/ui/state-primitives";
import {
  formatCurrencyValue,
  formatSignedPercent,
  StatusBadge,
} from "@/components/ui/design-system";

type DashboardMode = "overview" | "investment" | "corporate";

interface WatchlistEntry {
  symbol: string;
  name: string;
  lastPrice: number;
  targetPrice: number;
  dayPct: number;
  currency?: string;
}

interface MarketQuote {
  label: string;
  symbol: string;
  price?: number;
  pct?: number;
  currency: string;
  live: boolean;
}

const MARKET_INSTRUMENTS: Omit<MarketQuote, "live">[] = [
  { label: "S&P 500", symbol: "^GSPC", currency: "USD" },
  { label: "Nasdaq", symbol: "^IXIC", currency: "USD" },
  { label: "KOSPI", symbol: "^KS11", currency: "KRW" },
  { label: "Gold", symbol: "GC=F", currency: "USD" },
  { label: "USD / KRW", symbol: "USDKRW=X", currency: "KRW" },
];

// --- Investment & Trading Data (Screenshot 2) ---
const PORTFOLIO_SERIES: Record<string, { label: string; value: number }[]> = {
  "1D": [
    { label: "09:30", value: 218400 },
    { label: "10:30", value: 219120 },
    { label: "11:30", value: 218890 },
    { label: "12:30", value: 219650 },
    { label: "13:30", value: 220110 },
    { label: "14:30", value: 219840 },
    { label: "15:30", value: 220360 },
  ],
  "1W": [
    { label: "Mon", value: 214900 },
    { label: "Tue", value: 216200 },
    { label: "Wed", value: 215800 },
    { label: "Thu", value: 218400 },
    { label: "Fri", value: 220360 },
  ],
  "1M": [
    { label: "W1", value: 208500 },
    { label: "W2", value: 212400 },
    { label: "W3", value: 216900 },
    { label: "W4", value: 220360 },
  ],
  "1Y": [
    { label: "Jan", value: 168000 },
    { label: "Feb", value: 174500 },
    { label: "Mar", value: 171200 },
    { label: "Apr", value: 183400 },
    { label: "May", value: 189200 },
    { label: "Jun", value: 194800 },
    { label: "Jul", value: 191500 },
    { label: "Aug", value: 202100 },
    { label: "Sep", value: 209600 },
    { label: "Oct", value: 206400 },
    { label: "Nov", value: 215800 },
    { label: "Dec", value: 220360 },
  ],
};

const MY_PORTFOLIOS = [
  { name: "Microsoft", ticker: "MSFT", value: "$1,120.00", delta: "+3.25% ($35.40)", qty: 18, positive: true, color: "#0EA5E9" },
  { name: "Netflix", ticker: "NFLX", value: "$980.00", delta: "-1.12% ($11.00)", qty: 12, positive: false, color: "#EF4444" },
  { name: "Meta", ticker: "META", value: "$740.00", delta: "+3.80% ($28.40)", qty: 9, positive: true, color: "#2563EB" },
  { name: "Google", ticker: "GOOGL", value: "$1,320.00", delta: "+4.12% ($53.40)", qty: 7, positive: true, color: "#16A34A" },
  { name: "Tesla", ticker: "TSLA", value: "$760.00", delta: "-0.80% ($6.10)", qty: 6, positive: false, color: "#F97316" },
  { name: "Shopify", ticker: "SHOP", value: "$610.00", delta: "+6.40% ($36.20)", qty: 10, positive: true, color: "#10B981" },
];

const DEFAULT_WATCHLIST: WatchlistEntry[] = [
  { symbol: "NVDA", name: "NVIDIA Corp.", lastPrice: 954.7, targetPrice: 1050, dayPct: 3.12 },
  { symbol: "AAPL", name: "Apple Inc.", lastPrice: 198.32, targetPrice: 215, dayPct: 1.27 },
  { symbol: "AMZN", name: "Amazon.com", lastPrice: 174.88, targetPrice: 195, dayPct: -0.84 },
  { symbol: "UBER", name: "Uber Tech", lastPrice: 78.4, targetPrice: 88, dayPct: 2.15 },
  { symbol: "SONY", name: "Sony Group", lastPrice: 89.2, targetPrice: 98, dayPct: 1.64 },
];

const TOTAL_PROFITS_DONUT = [
  { name: "Stocks", value: 45, color: "#10B981" },
  { name: "Funds", value: 20, color: "#F59E0B" },
  { name: "ETFs", value: 25, color: "#6366F1" },
  { name: "Crypto", value: 10, color: "#EC4899" },
];

const SECTOR_DISTRIBUTION = [
  { name: "Energy", pct: 43, amount: "$58,396.00", color: "#10B981" },
  { name: "Technology", pct: 24, amount: "$33,404.00", color: "#3B82F6" },
  { name: "Telecom", pct: 23, amount: "$30,200.00", color: "#8B5CF6" },
  { name: "Healthcare", pct: 10, amount: "$11,303.00", color: "#EC4899" },
];

const RECENT_TRANSACTIONS = [
  { company: "Meta", date: "08 Dec 2026", amount: "+$954.70", txId: "#764612572", positive: true },
  { company: "Uber", date: "07 Dec 2026", amount: "-$954.70", txId: "#764612571", positive: false },
  { company: "NVDA", date: "06 Dec 2026", amount: "+$954.70", txId: "#764612570", positive: true },
  { company: "Apple", date: "05 Dec 2026", amount: "+$1,240.50", txId: "#764612569", positive: true },
  { company: "MSFT", date: "04 Dec 2026", amount: "+$960.75", txId: "#764612568", positive: true },
];

// --- Financial Services / FP&A Data (Screenshot 1) ---
const FINANCE_KPIS = [
  { label: "Total Revenue", value: "$2.48M", delta: "+12.4%", positive: true, vs: "vs Prior Period", icon: DollarSign, accent: "#2563EB" },
  { label: "Gross Profit", value: "$1.12M", delta: "+13.6%", positive: true, vs: "vs Prior Period", icon: TrendingUp, accent: "#16A34A" },
  { label: "Net Profit", value: "$612K", delta: "+15.2%", positive: true, vs: "vs Prior Period", icon: Briefcase, accent: "#6366F1" },
  { label: "Operating Expenses", value: "$780K", delta: "+5.1%", positive: false, vs: "vs Prior Period", icon: CreditCard, accent: "#F59E0B" },
  { label: "Operating Cash Flow", value: "$842K", delta: "+18.7%", positive: true, vs: "vs Prior Period", icon: Wallet, accent: "#0D9488" },
  { label: "Net Profit Margin", value: "24.7%", delta: "+1.8pp", positive: true, vs: "vs Prior Period", icon: Percent, accent: "#8B5CF6" },
];

const REVENUE_TREND_DATA = [
  { month: "Jun", actual: 1.42, budget: 1.38 },
  { month: "Jul", actual: 1.54, budget: 1.48 },
  { month: "Aug", actual: 1.63, budget: 1.59 },
  { month: "Sep", actual: 1.76, budget: 1.71 },
  { month: "Oct", actual: 1.88, budget: 1.82 },
  { month: "Nov", actual: 2.01, budget: 1.95 },
  { month: "Dec", actual: 2.15, budget: 2.08 },
  { month: "Jan", actual: 2.22, budget: 2.16 },
  { month: "Feb", actual: 2.31, budget: 2.24 },
  { month: "Mar", actual: 2.39, budget: 2.32 },
  { month: "Apr", actual: 2.44, budget: 2.38 },
  { month: "May", actual: 2.48, budget: 2.41 },
];

const PROFIT_MARGIN_DATA = [
  { month: "Jun", profit: 310, margin: 21.8 },
  { month: "Jul", profit: 342, margin: 22.2 },
  { month: "Aug", profit: 368, margin: 22.6 },
  { month: "Sep", profit: 405, margin: 23.0 },
  { month: "Oct", profit: 438, margin: 23.3 },
  { month: "Nov", profit: 472, margin: 23.5 },
  { month: "Dec", profit: 515, margin: 24.0 },
  { month: "Jan", profit: 530, margin: 23.9 },
  { month: "Feb", profit: 558, margin: 24.1 },
  { month: "Mar", profit: 582, margin: 24.4 },
  { month: "Apr", profit: 598, margin: 24.5 },
  { month: "May", profit: 612, margin: 24.7 },
];

const REVENUE_BY_CATEGORY = [
  { name: "Product Sales", pct: "56.1%", amount: "$1.39M", value: 56.1, color: "#1D4ED8" },
  { name: "Service Income", pct: "24.7%", amount: "$0.61M", value: 24.7, color: "#0D9488" },
  { name: "Subscription", pct: "12.6%", amount: "$0.31M", value: 12.6, color: "#22C55E" },
  { name: "Other Income", pct: "6.6%", amount: "$0.16M", value: 6.6, color: "#38BDF8" },
];

const EXPENSES_BREAKDOWN = [
  { name: "Salaries & Benefits", pct: "32.1%", amount: "$250K", value: 32.1, color: "#1D4ED8" },
  { name: "Marketing", pct: "18.4%", amount: "$144K", value: 18.4, color: "#0D9488" },
  { name: "Rent & Utilities", pct: "14.6%", amount: "$114K", value: 14.6, color: "#22C55E" },
  { name: "Software & Tools", pct: "12.7%", amount: "$99K", value: 12.7, color: "#F59E0B" },
  { name: "Other Expenses", pct: "22.2%", amount: "$173K", value: 22.2, color: "#64748B" },
];

const CASH_FLOW_OVERVIEW = [
  { month: "Jul", operating: 680, investing: -210, financing: -90, net: 380 },
  { month: "Sep", operating: 720, investing: -180, financing: -110, net: 430 },
  { month: "Nov", operating: 765, investing: -240, financing: -85, net: 440 },
  { month: "Jan", operating: 790, investing: -160, financing: -120, net: 510 },
  { month: "Mar", operating: 815, investing: -195, financing: -95, net: 525 },
  { month: "May", operating: 842, investing: -175, financing: -105, net: 562 },
];

const TOP_EXPENSE_CATEGORIES = [
  { category: "Salaries & Benefits", amount: "$250K", share: "32.1%", delta: "+4.2%", positive: true },
  { category: "Rent & Utilities", amount: "$114K", share: "14.6%", delta: "+1.2%", positive: true },
  { category: "Software & Tools", amount: "$99K", share: "12.7%", delta: "+2.4%", positive: true },
  { category: "Marketing", amount: "$144K", share: "18.4%", delta: "+3.8%", positive: true },
  { category: "Other Expenses", amount: "$173K", share: "22.2%", delta: "+1.9%", positive: true },
];

const BUDGET_VS_ACTUAL_YTD = [
  { item: "Revenue", budget: 2.41, actual: 2.48 },
  { item: "COGS", budget: 1.38, actual: 1.36 },
  { item: "OpEx", budget: 0.74, actual: 0.78 },
  { item: "Operating Inc", budget: 0.72, actual: 0.76 },
  { item: "Net Profit", budget: 0.56, actual: 0.61 },
];

const ACCOUNT_BALANCES = [
  { label: "Cash & Bank", value: "$2.45M", negative: false },
  { label: "Accounts Receivable", value: "$1.28M", negative: false },
  { label: "Accounts Payable", value: "($0.64M)", negative: true },
  { label: "Total Equity", value: "$4.32M", negative: false },
];

const PROFITABILITY_SUMMARY = [
  { label: "Gross Profit Margin", value: "45.2%", delta: "+1.8pp" },
  { label: "Operating Profit Margin", value: "28.6%", delta: "+1.4pp" },
  { label: "Net Profit Margin", value: "24.7%", delta: "+2.1pp" },
  { label: "ROE", value: "16.3%", delta: "+1.4pp" },
];

const RECENT_ALERTS = [
  { text: "Overdue invoices over 60 days", time: "10:15 AM", tone: "warning" as const },
  { text: "Operating expenses exceeded budget by 5.1%", time: "09:42 AM", tone: "warning" as const },
  { text: "Cash balance healthy above liquidity target", time: "Yesterday", tone: "info" as const },
  { text: "Revenue target achieved for May", time: "Yesterday", tone: "positive" as const },
];

function formatMarketPrice(value: number | undefined, currency: string) {
  if (typeof value !== "number") return "—";
  if (currency === "KRW") return formatCurrencyValue(value, "KRW", { decimals: 0 });
  return formatCurrencyValue(value, "USD", { decimals: 2 });
}

export function DashboardOverview() {
  const { profile, isLoading } = useUserProfile();
  const { items: sharedWatchlist } = useWatchlist();
  const [mode, setMode] = useState<DashboardMode>("overview");
  const [timeframe, setTimeframe] = useState<"1D" | "1W" | "1M" | "1Y">("1Y");
  const [entityFilter, setEntityFilter] = useState("All Entities");
  const [budgetData, setBudgetData] = useState<BudgetSummaryResponse | null>(null);
  const [reportsList, setReportsList] = useState<ReportItem[]>([]);
  const [notificationsList, setNotificationsList] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("orbistone-dashboard-mode");
    if (saved === "overview" || saved === "investment" || saved === "corporate") {
      setMode(saved);
    } else if (saved === "finance") {
      setMode("corporate");
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchBudgets("corporate"), fetchReports(), fetchNotifications()]).then(
      ([b, r, n]) => {
        if (!active) return;
        setBudgetData(b);
        setReportsList(r);
        setNotificationsList(n);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const switchMode = (next: DashboardMode) => {
    setMode(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("orbistone-dashboard-mode", next);
    }
  };

  const [watchlist] = useState<WatchlistEntry[]>(() => {
    if (typeof window === "undefined") return DEFAULT_WATCHLIST;
    try {
      const saved = window.localStorage.getItem("orbistone_watchlist_v1");
      if (!saved) return DEFAULT_WATCHLIST;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_WATCHLIST;
    } catch {
      return DEFAULT_WATCHLIST;
    }
  });

  const [marketQuotes, setMarketQuotes] = useState<MarketQuote[]>(
    MARKET_INSTRUMENTS.map((item) => ({ ...item, live: false }))
  );

  useEffect(() => {
    let active = true;
    const loadQuotes = async () => {
      const results = await Promise.all(
        MARKET_INSTRUMENTS.map(async (instrument) => {
          try {
            const res = await fetch(`/api/markets?quote=${encodeURIComponent(instrument.symbol)}`, {
              cache: "no-store",
            });
            if (!res.ok) return { ...instrument, live: false };
            const data = await res.json();
            if (data?.found && typeof data.quote?.price === "number") {
              return {
                ...instrument,
                price: data.quote.price,
                pct: typeof data.quote.pct === "number" ? data.quote.pct : undefined,
                live: true,
              };
            }
          } catch {}
          return { ...instrument, live: false };
        })
      );
      if (active) setMarketQuotes(results);
    };
    loadQuotes();
    return () => {
      active = false;
    };
  }, []);

  const currentDate = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(new Date()),
    []
  );

  return (
    <div className="space-y-5 overflow-x-clip">
      {/* Top Overview Bar with Workspace Mode Switcher Icon */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {isLoading
                ? "Good Morning!"
                : profile.isAuthenticated
                  ? `Good Morning, ${profile.firstName}!`
                  : mode === "corporate"
                    ? "Corporate Finance Overview"
                    : mode === "investment"
                      ? "Investment & Markets Overview"
                      : "My Overview"}
            </h1>
            <StatusBadge
              label={
                mode === "overview"
                  ? "My Overview"
                  : mode === "investment"
                    ? "Investment"
                    : "Corporate"
              }
              tone="info"
            />
            <ProvenanceBadge origin="DEMO" timestamp="Workspace Seed" />
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {mode === "overview"
              ? `Workspace summary, active modules, reports, and notifications · ${currentDate}`
              : mode === "investment"
                ? `Portfolio value, returns, allocation, and watchlists · ${currentDate}`
                : "Revenue, EBITDA, net profit, cash flow, and budget-vs-actual variance"}
          </p>
        </div>

        {/* Mode Toggle Pill + Quick Action */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Switch dashboard view"
            className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1"
          >
            {(
              [
                { id: "overview", label: "My Overview" },
                { id: "investment", label: "Investment" },
                { id: "corporate", label: "Corporate" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mode === tab.id
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          VIEW 1: TRADING & INVESTMENT OVERVIEW (Screenshot 2)
         ===================================================================== */}
      {mode === "overview" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Active Watchlist</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{sharedWatchlist.length} Symbols</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Synced via /api/watchlist</p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Corporate Budget Variance</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{budgetData ? formatCurrencyValue(budgetData.corporateBudget.varianceAmount, "USD") : "$13,800.00"}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Favorable vs monthly plan</p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Saved Reports</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{reportsList.length}</p>
            <Link href="/reports" className="mt-1 inline-block text-xs font-semibold text-[#2563EB] hover:underline">Open Reports →</Link>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="text-xs font-semibold uppercase text-[var(--text-secondary)]">Unread Alerts</p>
            <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{notificationsList.filter((n) => !n.isRead).length}</p>
            <Link href="/ai-studio" className="mt-1 inline-block text-xs font-semibold text-[#2563EB] hover:underline">Open AI Studio →</Link>
          </div>
        </div>
      ) : mode === "investment" ? (
        <>
          {/* Hero Portfolio Card */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[var(--text-secondary)]">Current Value</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-bold tracking-tight tabular-nums text-[var(--text-primary)] sm:text-4xl">
                    $220,360
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#16A34A]/10 px-2 py-0.5 text-xs font-semibold text-[#16A34A]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    +8.42% ($17,110)
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-4">
                  <div>
                    <p className="text-[11px] text-[var(--text-secondary)]">Total Companies</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[var(--text-primary)]">26</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-secondary)]">Cash Balance</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[var(--text-primary)]">$10,250</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-secondary)]">Committed Cash</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[var(--text-primary)]">$7,000</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="mb-2 flex items-center justify-end gap-1">
                  {(["1D", "1W", "1M", "1Y"] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        timeframe === tf
                          ? "bg-[#2563EB] text-white"
                          : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={PORTFOLIO_SERIES[timeframe]} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="orbInvGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16A34A" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#16A34A" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 10, fill: "var(--text-secondary)" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "var(--text-primary)",
                        }}
                        formatter={(val: number) => [`$${val.toLocaleString()}`, "Portfolio"]}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#16A34A"
                        strokeWidth={2}
                        fill="url(#orbInvGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

          {/* Live Market Pulse Strip */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {marketQuotes.map((q) => (
              <div
                key={q.symbol}
                className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">{q.label}</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
                    {formatMarketPrice(q.price, q.currency)}
                  </p>
                </div>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    typeof q.pct !== "number"
                      ? "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                      : q.pct >= 0
                        ? "bg-[#16A34A]/10 text-[#16A34A]"
                        : "bg-[#DC2626]/10 text-[#DC2626]"
                  }`}
                >
                  {typeof q.pct === "number" ? formatSignedPercent(q.pct) : "Live"}
                </span>
              </div>
            ))}
          </section>

          {/* Middle Row: My Portfolios (3x2 grid) + Watchlist */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">My Portfolios</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Top core equity positions &amp; position sizing</p>
                </div>
                <Link href="/portfolio" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Manage Holdings →
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {MY_PORTFOLIOS.map((pos) => (
                  <Link
                    key={pos.ticker}
                    href={`/research?q=${pos.ticker}`}
                    className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/45 p-4 transition hover:border-[#2563EB]/50 hover:bg-[var(--bg-surface)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                          style={{ backgroundColor: pos.color }}
                        >
                          {pos.ticker[0]}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[#2563EB]">
                            {pos.name}
                          </p>
                          <p className="text-[10px] text-[var(--text-secondary)]">{pos.ticker}</p>
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-lg font-bold tabular-nums text-[var(--text-primary)]">{pos.value}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px]">
                      <span className={pos.positive ? "font-semibold text-[#16A34A]" : "font-semibold text-[#DC2626]"}>
                        {pos.delta}
                      </span>
                      <span className="text-[var(--text-secondary)]">Qty: {pos.qty}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Watchlist */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Watchlist</h2>
                <Link
                  href="/dashboard/watchlist"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)] hover:border-[#2563EB]"
                  title="Add to Watchlist"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {watchlist.slice(0, 5).map((item) => (
                  <Link
                    key={item.symbol}
                    href={`/research?q=${encodeURIComponent(item.symbol)}`}
                    className="flex items-center justify-between gap-3 py-3 text-xs hover:text-[#2563EB]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-muted)] font-mono text-[11px] font-bold text-[var(--text-primary)]">
                        {item.symbol.slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--text-primary)]">{item.symbol}</p>
                        <p className="truncate text-[11px] text-[var(--text-secondary)]">{item.name}</p>
                      </div>
                    </div>
                    <p className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {formatMarketPrice(item.lastPrice, item.currency || "USD")}
                    </p>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        item.dayPct >= 0
                          ? "bg-[#16A34A]/10 text-[#16A34A]"
                          : "bg-[#DC2626]/10 text-[#DC2626]"
                      }`}
                    >
                      {formatSignedPercent(item.dayPct)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Bottom Row: Total Profits Donut + Sector Distribution + Recent Transactions */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Total Profits */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Total Profits</h2>
                <MoreHorizontal className="h-4 w-4 text-[var(--text-secondary)]" />
              </div>
              <div className="relative mt-2 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={TOTAL_PROFITS_DONUT}
                      dataKey="value"
                      innerRadius={52}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {TOTAL_PROFITS_DONUT.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold tabular-nums text-[var(--text-primary)]">$4,030</span>
                  <span className="text-[10px] font-semibold text-[#16A34A]">+6.34% last mo</span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2 border-t border-[var(--border-subtle)] pt-3 text-center">
                {TOTAL_PROFITS_DONUT.map((item) => (
                  <div key={item.name}>
                    <p className="text-[11px] font-medium text-[var(--text-secondary)]">{item.name}</p>
                    <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--text-primary)]">{item.value}%</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sector Distribution */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Sector Distribution</h2>
                <MoreHorizontal className="h-4 w-4 text-[var(--text-secondary)]" />
              </div>
              {/* Segmented Horizontal Bar */}
              <div className="mt-4 flex h-4 w-full overflow-hidden rounded-md bg-[var(--bg-muted)]">
                {SECTOR_DISTRIBUTION.map((s) => (
                  <div
                    key={s.name}
                    style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                    className="h-full border-r border-[var(--bg-surface)] last:border-r-0"
                    title={`${s.name}: ${s.pct}%`}
                  />
                ))}
              </div>
              <div className="mt-5 space-y-3.5">
                {SECTOR_DISTRIBUTION.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-xs" style={{ backgroundColor: s.color }} />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{s.name}</p>
                        <p className="text-[10px] text-[var(--text-secondary)]">{s.pct}% allocation</p>
                      </div>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {s.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text-primary)]">Recent Transactions</h2>
                <Link href="/trading" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  All Trades
                </Link>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                      <th className="py-2">Companies</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2 text-right">Transaction ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {RECENT_TRANSACTIONS.map((tx) => (
                      <tr key={tx.txId}>
                        <td className="py-2.5">
                          <p className="font-semibold text-[var(--text-primary)]">{tx.company}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">{tx.date}</p>
                        </td>
                        <td
                          className={`py-2.5 font-mono font-semibold tabular-nums ${
                            tx.positive ? "text-[#16A34A]" : "text-[#DC2626]"
                          }`}
                        >
                          {tx.amount}
                        </td>
                        <td className="py-2.5 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                          {tx.txId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* =====================================================================
           VIEW 2: FINANCIAL SERVICES / FP&A OVERVIEW (Screenshot 1)
           ===================================================================== */
        <>
          {/* Filter / Export Sub-bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-medium text-[var(--text-primary)]">
                May 1 – May 26, 2026
              </span>
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-medium text-[var(--text-primary)] outline-none"
              >
                <option>All Entities</option>
                <option>North America HQ</option>
                <option>APAC Operations</option>
                <option>EMEA Subsidiary</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/corporate-finance/budget-builder"
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#2563EB]"
              >
                Budget Builder
              </Link>
              <Link
                href="/corporate-finance"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
              >
                <Download className="h-3.5 w-3.5" />
                Export Report
              </Link>
            </div>
          </div>

          {/* 6 KPI Summary Cards */}
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {FINANCE_KPIS.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${kpi.accent}18`, color: kpi.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-[var(--text-secondary)]">{kpi.label}</p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums text-[var(--text-primary)]">{kpi.value}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[10px]">
                    <span className="text-[var(--text-secondary)]">{kpi.vs}</span>
                    <span className={kpi.positive ? "font-bold text-[#16A34A]" : "font-bold text-[#DC2626]"}>
                      {kpi.delta}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Row 2: Revenue Trend + Profit & Margin Trend + Revenue by Category */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Revenue Trend */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Revenue Trend</h2>
                <span className="text-[11px] text-[var(--text-secondary)]">Last 12 Months</span>
              </div>
              <div className="mt-3 h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_TREND_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-secondary)" }} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--text-secondary)" }} unit="M" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="actual" name="Actual ($M)" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} strokeWidth={2} />
                    <Line type="monotone" dataKey="budget" name="Budget ($M)" stroke="#0D9488" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Profit & Margin Trend */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Profit &amp; Margin Trend</h2>
                <span className="text-[11px] text-[var(--text-secondary)]">Last 12 Months</span>
              </div>
              <div className="mt-3 h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={PROFIT_MARGIN_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-secondary)" }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 10, fill: "var(--text-secondary)" }} unit="K" />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "var(--text-secondary)" }} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar yAxisId="left" dataKey="profit" name="Net Profit ($K)" fill="#2563EB" radius={[3, 3, 0, 0]} barSize={10} />
                    <Line yAxisId="right" type="monotone" dataKey="margin" name="Margin (%)" stroke="#16A34A" strokeWidth={2} dot={{ r: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Revenue by Category */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Revenue by Category</h2>
              <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
                <div className="relative h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={REVENUE_BY_CATEGORY} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={2}>
                        {REVENUE_BY_CATEGORY.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-bold text-[var(--text-primary)]">$2.48M</span>
                    <span className="text-[9px] text-[var(--text-secondary)]">Total Revenue</span>
                  </div>
                </div>
                <div className="space-y-2.5 text-xs">
                  {REVENUE_BY_CATEGORY.map((c) => (
                    <div key={c.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate text-[var(--text-primary)]">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[var(--text-secondary)]">
                        {c.pct}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Row 3: Expenses Breakdown + Cash Flow Overview + Top Expense Categories */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Expenses Breakdown */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Expenses Breakdown</h2>
              <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
                <div className="relative h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={EXPENSES_BREAKDOWN} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={2}>
                        {EXPENSES_BREAKDOWN.map((c) => (
                          <Cell key={c.name} fill={c.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-bold text-[var(--text-primary)]">$780K</span>
                    <span className="text-[9px] text-[var(--text-secondary)]">Total Expenses</span>
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  {EXPENSES_BREAKDOWN.map((c) => (
                    <div key={c.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate text-[var(--text-primary)]">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[var(--text-secondary)]">
                        {c.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cash Flow Overview */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Cash Flow Overview</h2>
                <span className="text-[11px] text-[var(--text-secondary)]">Last 12 Months</span>
              </div>
              <div className="mt-3 h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={CASH_FLOW_OVERVIEW}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-secondary)" }} />
                    <YAxis tick={{ fontSize: 10, fill: "var(--text-secondary)" }} unit="K" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="operating" name="Operating" fill="#2563EB" barSize={10} />
                    <Bar dataKey="investing" name="Investing" fill="#0D9488" barSize={10} />
                    <Bar dataKey="financing" name="Financing" fill="#F59E0B" barSize={10} />
                    <Line type="monotone" dataKey="net" name="Net Cash Flow" stroke="#1E293B" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Expense Categories */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-4">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Top Expense Categories</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[10px] uppercase text-[var(--text-secondary)]">
                      <th className="py-1.5">Category</th>
                      <th className="py-1.5 text-right">Amount</th>
                      <th className="py-1.5 text-right">% Total</th>
                      <th className="py-1.5 text-right">vs Prior</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {TOP_EXPENSE_CATEGORIES.map((row) => (
                      <tr key={row.category}>
                        <td className="py-2 font-medium text-[var(--text-primary)]">{row.category}</td>
                        <td className="py-2 text-right font-mono tabular-nums text-[var(--text-primary)]">{row.amount}</td>
                        <td className="py-2 text-right font-mono tabular-nums text-[var(--text-secondary)]">{row.share}</td>
                        <td className="py-2 text-right font-mono font-semibold text-[#16A34A]">{row.delta}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Row 4: Budget vs Actual + Account Balance Summary + Profitability Summary + Recent Alerts */}
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
            {/* Budget vs Actual (YTD) */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Budget vs Actual (YTD)</h2>
              <div className="mt-3 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={BUDGET_VS_ACTUAL_YTD}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="item" tick={{ fontSize: 9, fill: "var(--text-secondary)" }} />
                    <YAxis tick={{ fontSize: 9, fill: "var(--text-secondary)" }} unit="M" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="budget" name="Budget" fill="#93C5FD" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="actual" name="Actual" fill="#2563EB" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Account Balance Summary */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Account Balance Summary</h2>
              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {ACCOUNT_BALANCES.map((acc) => (
                  <div key={acc.label} className="flex items-center justify-between py-2.5 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">{acc.label}</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        acc.negative ? "text-[#DC2626]" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {acc.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Profitability Summary */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-3">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Profitability Summary</h2>
              <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                {PROFITABILITY_SUMMARY.map((prof) => (
                  <div key={prof.label} className="flex items-center justify-between py-2.5 text-xs">
                    <span className="font-medium text-[var(--text-secondary)]">{prof.label}</span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="font-bold text-[var(--text-primary)]">{prof.value}</span>
                      <span className="font-semibold text-[#16A34A]">{prof.delta}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Alerts */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Recent Alerts</h2>
                <Link href="/dashboard/notifications" className="text-[11px] font-semibold text-[#2563EB] hover:underline">
                  View all
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {RECENT_ALERTS.map((al) => (
                  <div key={al.text} className="flex items-start justify-between gap-2 text-xs">
                    <div className="flex items-start gap-2">
                      {al.tone === "positive" ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                      )}
                      <span className="leading-snug text-[var(--text-primary)]">{al.text}</span>
                    </div>
                    <span className="shrink-0 text-[10px] text-[var(--text-secondary)]">{al.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
