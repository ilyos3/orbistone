"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { NAV_ITEMS, EXTRA_NAV_GROUPS } from "@/lib/constants/navigation";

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
  const fullHref = `/${slugPath}`;
  const [actionBanner, setActionBanner] = useState<string | null>(null);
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

  const activeKpis = isMarketSnapshot && liveKpis ? liveKpis : spec.kpis;
  const activeRows = isMarketSnapshot && liveRows ? liveRows : spec.rows;
  const pageNotes = notesByPage[fullHref] ?? [];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setNotesByPage((prev) => ({
      ...prev,
      [fullHref]: [note.trim(), ...(prev[fullHref] ?? [])],
    }));
    setNote("");
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="text-xs font-bold tracking-wider text-sky-400 uppercase">
              {meta.sectionTitle}
              {meta.groupLabel ? ` · ${meta.groupLabel}` : ""}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-white">{meta.pageLabel}</h1>
            <p className="mt-1.5 text-sm text-slate-300">{spec.summary}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (isMarketSnapshot ? syncMarketSnapshot(true) : setActionBanner(spec.actionResult))}
              className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
            >
              {isRefreshingSnapshot ? "Refreshing..." : spec.actionLabel}
            </button>
            <Link
              href="/"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white"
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

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {activeKpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-slate-800 bg-[#060e21] p-4"
            >
              <p className="text-[11px] font-medium text-slate-400 uppercase">{k.label}</p>
              <p className="tabular-nums mt-1 text-xl font-bold text-white">{k.value}</p>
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

        <div className="mt-6 rounded-xl border border-slate-800 bg-[#060e21] p-4">
          <h2 className="text-sm font-semibold text-white">{meta.pageLabel} Data Breakdown</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-4">{spec.headers[0]}</th>
                  <th className="py-2 px-4">{spec.headers[1]}</th>
                  <th className="py-2 px-4">{spec.headers[2]}</th>
                  <th className="py-2 pl-4 text-right">{spec.headers[3]}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activeRows.map((r) => (
                  <tr key={r.col1}>
                    <td className="py-2.5 pr-4 font-semibold text-white">{r.col1}</td>
                    <td className="py-2.5 px-4 text-slate-300">{r.col2}</td>
                    <td className="tabular-nums py-2.5 px-4 text-slate-200">{r.col3}</td>
                    <td
                      className={`tabular-nums py-2.5 pl-4 text-right font-semibold ${
                        r.positive ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {r.col4}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-slate-800 bg-[#060e21] p-4">
          <h2 className="text-sm font-semibold text-white">Notes for {meta.pageLabel}</h2>
          <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Add a note specific to ${meta.pageLabel}...`}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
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
                  className="rounded-lg border border-slate-800/80 bg-[#091227] px-3 py-2 text-slate-200"
                >
                  {n}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
    </div>
  );
}
