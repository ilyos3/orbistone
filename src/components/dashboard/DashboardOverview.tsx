"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  Briefcase,
  Calculator,
  FileText,
  Landmark,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";
import {
  formatCurrencyValue,
  formatSignedPercent,
  KpiCard,
  PageHeader,
  StatusBadge,
} from "@/components/ui/design-system";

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
  timestamp?: string;
}

const MARKET_INSTRUMENTS: Omit<MarketQuote, "live">[] = [
  { label: "S&P 500", symbol: "^GSPC", currency: "USD" },
  { label: "Nasdaq Composite", symbol: "^IXIC", currency: "USD" },
  { label: "Dow Jones", symbol: "^DJI", currency: "USD" },
  { label: "FTSE 100", symbol: "^FTSE", currency: "GBP" },
  { label: "KOSPI", symbol: "^KS11", currency: "KRW" },
  { label: "Nikkei 225", symbol: "^N225", currency: "JPY" },
  { label: "Gold", symbol: "GC=F", currency: "USD" },
  { label: "WTI Oil", symbol: "CL=F", currency: "USD" },
  { label: "EUR / USD", symbol: "EURUSD=X", currency: "USD" },
  { label: "USD / KRW", symbol: "USDKRW=X", currency: "KRW" },
];

function formatMarketPrice(value: number | undefined, currency: string) {
  if (typeof value !== "number") return "—";
  if (currency === "KRW") return formatCurrencyValue(value, "KRW", { decimals: 0 });
  if (currency === "JPY") return formatCurrencyValue(value, "JPY", { decimals: 2 });
  if (currency === "GBP") return formatCurrencyValue(value, "GBP", { decimals: 2 });
  return formatCurrencyValue(value, "USD", {
    decimals: currency === "USD" && value < 10 ? 4 : 2,
  });
}

export function DashboardOverview() {
  const { profile, isLoading } = useUserProfile();
  const [watchlist] = useState<WatchlistEntry[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem("orbistone_watchlist_v1");
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [marketQuotes, setMarketQuotes] = useState<MarketQuote[]>(
    MARKET_INSTRUMENTS.map((item) => ({ ...item, live: false }))
  );
  const [dataUpdatedAt, setDataUpdatedAt] = useState<string | null>(null);
  const [marketFeedError, setMarketFeedError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadQuotes = async () => {
      const results = await Promise.all(
        MARKET_INSTRUMENTS.map(async (instrument) => {
          try {
            const res = await fetch(
              `/api/markets?quote=${encodeURIComponent(instrument.symbol)}`,
              { cache: "no-store" }
            );
            if (!res.ok) return { ...instrument, live: false };
            const data = await res.json();
            if (data?.found && typeof data.quote?.price === "number") {
              return {
                ...instrument,
                price: data.quote.price,
                pct: typeof data.quote.pct === "number" ? data.quote.pct : undefined,
                live: data.dataOrigin === "LIVE" || data.dataOrigin === "DELAYED",
                timestamp: data.updatedAt,
              };
            }
          } catch {}
          return { ...instrument, live: false };
        })
      );

      if (!active) return;
      setMarketQuotes(results);
      setMarketFeedError(results.every((item) => !item.live));
      setDataUpdatedAt(new Date().toISOString());
    };

    loadQuotes();
    const timer = window.setInterval(loadQuotes, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const currentDate = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date()),
    []
  );

  const activeAlerts = watchlist.filter(
    (item) => item.lastPrice > 0 && item.targetPrice > 0
  ).length;

  const quickActions = [
    { label: "Research a Company", href: "/research", icon: <Search className="h-4 w-4" /> },
    { label: "Create DCF Valuation", href: "/analysis", icon: <Calculator className="h-4 w-4" /> },
    { label: "Add Portfolio Transaction", href: "/portfolio", icon: <Plus className="h-4 w-4" /> },
    { label: "Create Financial Forecast", href: "/corporate-finance/financial-forecasting", icon: <TrendingUp className="h-4 w-4" /> },
    { label: "Create Budget", href: "/dashboard/budget-planner", icon: <WalletCards className="h-4 w-4" /> },
    { label: "Generate Financial Report", href: "/corporate-finance", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-5 overflow-x-clip">
      <PageHeader
        title={
          isLoading
            ? "Financial Workspace"
            : profile.isAuthenticated
              ? `Welcome back, ${profile.firstName}`
              : "Welcome to Orbistone"
        }
        subtitle={currentDate}
        breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Overview" }]}
        meta={
          <StatusBadge
            label={marketFeedError ? "Market feed unavailable" : "Market feed active"}
            tone={marketFeedError ? "warning" : "positive"}
          />
        }
        actions={
          <>
            <Link
              href="/analysis?mode=ai-workspace"
              className="inline-flex items-center gap-2 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB]/15"
            >
              <Sparkles className="h-4 w-4" />
              AI Financial Analyst
            </Link>
            <Link
              href="/dashboard/notifications"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
            >
              <Bell className="h-4 w-4" />
              Notifications
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Portfolio Value"
          value="No portfolio"
          badge={<StatusBadge label="User Data" tone="info" />}
          subtext="Create a portfolio to track market value"
        />
        <KpiCard
          label="Daily Return"
          value="—"
          subtext="Unavailable until portfolio holdings are connected"
        />
        <KpiCard
          label="Total Return"
          value="—"
          subtext="Unavailable until portfolio transactions are recorded"
        />
        <KpiCard
          label="Watchlist"
          value={String(watchlist.length)}
          deltaText={`${activeAlerts} active target alerts`}
          tone="info"
          subtext="Persisted local watchlist assets"
        />
      </section>

      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">Market Summary</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Latest available quote data
            </p>
          </div>
          {dataUpdatedAt ? (
            <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
              Updated {new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          ) : null}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {marketQuotes.map((quote) => {
            const pctTone =
              typeof quote.pct !== "number"
                ? "neutral"
                : quote.pct >= 0
                  ? "positive"
                  : "negative";
            return (
              <div
                key={quote.symbol}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)]/55 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">{quote.label}</span>
                  <StatusBadge
                    label={quote.live ? "Delayed" : "Demo"}
                    tone={quote.live ? "warning" : "neutral"}
                  />
                </div>
                <p className="mt-2 text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                  {formatMarketPrice(quote.price, quote.currency)}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                  <span
                    className={
                      pctTone === "positive"
                        ? "font-semibold text-[#16A34A]"
                        : pctTone === "negative"
                          ? "font-semibold text-[#DC2626]"
                          : "text-[var(--text-secondary)]"
                    }
                  >
                    {typeof quote.pct === "number" ? formatSignedPercent(quote.pct) : "Change unavailable"}
                  </span>
                  <span className="text-[10px] text-[var(--text-secondary)]">
                    {quote.live ? "Yahoo · delayed" : "Sample"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">Portfolio Overview</h2>
            </div>
            <Link href="/portfolio" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Open Portfolio
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-[var(--border-subtle)] px-5 py-8 text-center">
            <Landmark className="mx-auto h-7 w-7 text-[var(--text-secondary)]" />
            <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">No portfolio connected</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Add holdings or transactions to see portfolio value and allocation.
            </p>
            <Link
              href="/portfolio"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Plus className="h-3.5 w-3.5" /> Create Portfolio
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">Watchlist Preview</h2>
            <Link href="/dashboard/watchlist" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View All
            </Link>
          </div>
          {watchlist.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-[var(--border-subtle)] px-4 py-7 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Watchlist is empty</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Add securities to start tracking prices.</p>
              <Link href="/dashboard/watchlist" className="mt-3 inline-flex text-xs font-semibold text-[#2563EB]">
                Open Watchlist <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border-subtle)]">
              {watchlist.slice(0, 5).map((item) => (
                <Link
                  key={item.symbol}
                  href={`/research?q=${encodeURIComponent(item.symbol)}`}
                  className="flex items-center justify-between gap-3 py-3 text-xs hover:text-[#2563EB]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[var(--text-primary)]">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{item.symbol}</p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums font-semibold text-[var(--text-primary)]">
                      {formatMarketPrice(item.lastPrice, item.currency || "USD")}
                    </p>
                    <p className={`tabular-nums ${item.dayPct >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
                      {formatSignedPercent(item.dayPct)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563EB]" />
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">AI Insights</h2>
          </div>
          <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4">
            <StatusBadge label="Unavailable" tone="neutral" />
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              AI interpretation is not connected. Insights will only be generated from verified account and market data.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">Recent Research</h2>
            <Link href="/research" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Open Research
            </Link>
          </div>
          <div className="mt-4 rounded-lg border border-dashed border-[var(--border-subtle)] px-5 py-7 text-center">
            <p className="text-sm font-semibold text-[var(--text-primary)]">No recent research activity</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Viewed companies and saved valuation work will appear here when available.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 xl:col-span-4">
          <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">Quick Actions</h2>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#2563EB]/50 hover:text-[#2563EB]"
              >
                <span className="text-[#2563EB]">{action.icon}</span>
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
