"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";
import { createReport } from "@/lib/client/orbistoneApi";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";

type ResearchTab =
  | "overview"
  | "financials"
  | "fundamentals"
  | "valuation"
  | "earnings"
  | "competitors"
  | "reports";

interface CompanyProfile {
  ticker: string;
  tvSymbol: string;
  name: string;
  exchange: string;
  sector: string;
  price: number;
  changePct: number;
  marketCap: string;
  revenueTtm: string;
  netIncomeTtm: string;
  peRatio: string;
  evEbitda: string;
  roe: string;
  debtToEquity: string;
  fcfYield: string;
  summary: string;
  statements: {
    metric: string;
    fy22: string;
    fy23: string;
    fy24: string;
    fy25: string;
    yoy: string;
  }[];
  peers: {
    ticker: string;
    name: string;
    marketCap: string;
    pe: string;
    evEbitda: string;
    grossMargin: string;
    revGrowth: string;
  }[];
}

const COMPANIES: CompanyProfile[] = [
  {
    ticker: "NVDA",
    tvSymbol: "NASDAQ:NVDA",
    name: "NVIDIA Corporation",
    exchange: "NASDAQ",
    sector: "Semiconductors",
    price: 157.07,
    changePct: 2.96,
    marketCap: "$3.84T",
    revenueTtm: "$113.3B",
    netIncomeTtm: "$63.1B",
    peRatio: "54.2x",
    evEbitda: "46.8x",
    roe: "118.4%",
    debtToEquity: "0.14x",
    fcfYield: "1.9%",
    summary:
      "Accelerated computing and data-center GPU leader anchored by Hopper/Blackwell architecture demand, CUDA software lock-in, and hyperscaler AI capex cycles.",
    statements: [
      { metric: "Revenue ($B)", fy22: "26.97", fy23: "60.92", fy24: "113.30", fy25: "148.50", yoy: "+31.1%" },
      { metric: "Gross Profit ($B)", fy22: "15.36", fy23: "44.30", fy24: "85.20", fy25: "111.38", yoy: "+30.7%" },
      { metric: "Operating Income ($B)", fy22: "4.22", fy23: "32.97", fy24: "70.40", fy25: "93.55", yoy: "+32.9%" },
      { metric: "Net Income ($B)", fy22: "4.37", fy23: "29.76", fy24: "63.10", fy25: "81.40", yoy: "+29.0%" },
      { metric: "Free Cash Flow ($B)", fy22: "3.81", fy23: "27.02", fy24: "56.80", fy25: "74.20", yoy: "+30.6%" },
    ],
    peers: [
      { ticker: "NVDA", name: "NVIDIA Corp", marketCap: "$3.84T", pe: "54.2x", evEbitda: "46.8x", grossMargin: "75.2%", revGrowth: "+94.0%" },
      { ticker: "AVGO", name: "Broadcom Inc", marketCap: "$1.12T", pe: "39.4x", evEbitda: "29.1x", grossMargin: "63.8%", revGrowth: "+44.0%" },
      { ticker: "AMD", name: "Advanced Micro Devices", marketCap: "$268B", pe: "42.8x", evEbitda: "33.5x", grossMargin: "50.4%", revGrowth: "+18.2%" },
      { ticker: "QCOM", name: "QUALCOMM Inc", marketCap: "$189B", pe: "18.6x", evEbitda: "14.2x", grossMargin: "56.1%", revGrowth: "+11.4%" },
    ],
  },
  {
    ticker: "005930",
    tvSymbol: "KRX:005930",
    name: "Samsung Electronics Co., Ltd.",
    exchange: "KRX",
    sector: "Semiconductors & Consumer Tech",
    price: 193200,
    changePct: 0.78,
    marketCap: "₩1,153T",
    revenueTtm: "₩298.4T",
    netIncomeTtm: "₩34.2T",
    peRatio: "16.8x",
    evEbitda: "7.9x",
    roe: "10.4%",
    debtToEquity: "0.06x",
    fcfYield: "4.1%",
    summary:
      "Global memory semiconductor, foundry, display, and mobile ecosystem leader positioned across HBM3E/HBM4 high-bandwidth memory and enterprise SSD cycles.",
    statements: [
      { metric: "Revenue (₩T)", fy22: "302.2", fy23: "258.9", fy24: "298.4", fy25: "326.0", yoy: "+9.2%" },
      { metric: "Gross Profit (₩T)", fy22: "112.2", fy23: "78.5", fy24: "114.8", fy25: "131.2", yoy: "+14.3%" },
      { metric: "Operating Income (₩T)", fy22: "43.4", fy23: "6.6", fy24: "36.4", fy25: "48.5", yoy: "+33.2%" },
      { metric: "Net Income (₩T)", fy22: "55.7", fy23: "15.5", fy24: "34.2", fy25: "42.8", yoy: "+25.1%" },
      { metric: "Free Cash Flow (₩T)", fy22: "21.4", fy23: "8.9", fy24: "24.6", fy25: "31.5", yoy: "+28.0%" },
    ],
    peers: [
      { ticker: "005930", name: "Samsung Electronics", marketCap: "₩1,153T", pe: "16.8x", evEbitda: "7.9x", grossMargin: "38.5%", revGrowth: "+15.2%" },
      { ticker: "000660", name: "SK Hynix", marketCap: "₩917T", pe: "14.2x", evEbitda: "8.4x", grossMargin: "46.2%", revGrowth: "+68.4%" },
      { ticker: "MU", name: "Micron Technology", marketCap: "$150B", pe: "19.5x", evEbitda: "10.8x", grossMargin: "36.8%", revGrowth: "+58.0%" },
      { ticker: "2330", name: "TSMC", marketCap: "$1.04T", pe: "28.4x", evEbitda: "16.9x", grossMargin: "56.1%", revGrowth: "+32.5%" },
    ],
  },
  {
    ticker: "AAPL",
    tvSymbol: "NASDAQ:AAPL",
    name: "Apple Inc.",
    exchange: "NASDAQ",
    sector: "Consumer Electronics",
    price: 236.4,
    changePct: -0.89,
    marketCap: "$3.58T",
    revenueTtm: "$391.0B",
    netIncomeTtm: "$101.2B",
    peRatio: "35.4x",
    evEbitda: "26.9x",
    roe: "156.2%",
    debtToEquity: "1.48x",
    fcfYield: "3.1%",
    summary:
      "Global consumer hardware and high-margin recurring Services ecosystem generating over $105B in annual free cash flow and sustained share repurchases.",
    statements: [
      { metric: "Revenue ($B)", fy22: "394.3", fy23: "383.3", fy24: "391.0", fy25: "412.5", yoy: "+5.5%" },
      { metric: "Gross Profit ($B)", fy22: "170.8", fy23: "169.1", fy24: "180.7", fy25: "192.6", yoy: "+6.6%" },
      { metric: "Operating Income ($B)", fy22: "119.4", fy23: "114.3", fy24: "123.2", fy25: "131.8", yoy: "+7.0%" },
      { metric: "Net Income ($B)", fy22: "99.8", fy23: "97.0", fy24: "101.2", fy25: "109.4", yoy: "+8.1%" },
      { metric: "Free Cash Flow ($B)", fy22: "111.4", fy23: "99.6", fy24: "108.8", fy25: "116.2", yoy: "+6.8%" },
    ],
    peers: [
      { ticker: "AAPL", name: "Apple Inc", marketCap: "$3.58T", pe: "35.4x", evEbitda: "26.9x", grossMargin: "46.2%", revGrowth: "+5.5%" },
      { ticker: "MSFT", name: "Microsoft Corp", marketCap: "$3.28T", pe: "34.8x", evEbitda: "24.1x", grossMargin: "69.8%", revGrowth: "+15.8%" },
      { ticker: "GOOGL", name: "Alphabet Inc", marketCap: "$2.24T", pe: "23.6x", evEbitda: "16.4x", grossMargin: "58.2%", revGrowth: "+13.9%" },
      { ticker: "META", name: "Meta Platforms", marketCap: "$1.51T", pe: "27.1x", evEbitda: "17.8x", grossMargin: "81.5%", revGrowth: "+21.4%" },
    ],
  },
];


async function saveResearchReport(symbol: string, title?: string) {
  return createReport({
    title: title || `${symbol.toUpperCase()} Research & Valuation Note`,
    category: "research",
    summary: `Saved from Research Workbench for ${symbol.toUpperCase()}.`,
  });
}

export function ResearchWorkbench({ initialTab = "overview", initialSymbol }: { initialTab?: ResearchTab; initialSymbol?: string }) {
  const matched = initialSymbol ? COMPANIES.find((c) => c.ticker.toUpperCase() === decodeURIComponent(initialSymbol).toUpperCase()) : undefined;
  const [selectedTicker, setSelectedTicker] = useState<string>(matched ? matched.ticker : "NVDA");
  const [activeTab, setActiveTab] = useState<ResearchTab>(initialTab);
  const [periodMode, setPeriodMode] = useState<"annual" | "quarterly">("annual");

  const company = useMemo(
    () => COMPANIES.find((c) => c.ticker === selectedTicker) || COMPANIES[0],
    [selectedTicker]
  );

  const exportStatementsCsv = () => {
    const header = "Metric,FY22,FY23,FY24,FY25E,YoY\n";
    const rows = company.statements
      .map((r) => `"${r.metric}",${r.fy22},${r.fy23},${r.fy24},${r.fy25},${r.yoy}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${company.ticker}-financial-statements.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: ResearchTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "financials", label: "Financials" },
    { id: "fundamentals", label: "Fundamentals" },
    { id: "valuation", label: "Valuation" },
    { id: "earnings", label: "Earnings" },
    { id: "competitors", label: "Competitors" },
    { id: "reports", label: "Reports" },
  ];

  return (
    <div className="space-y-4">
      {/* Company Selector & Institutional Header */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#2563EB]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#2563EB]">
                {company.exchange}:{company.ticker}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">{company.sector}</span>
            </div>
            <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
              {company.name}
            </h1>
          <ProvenanceBadge origin="DELAYED" timestamp="Research & Filings" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {COMPANIES.map((c) => (
              <button
                key={c.ticker}
                type="button"
                onClick={() => setSelectedTicker(c.ticker)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedTicker === c.ticker
                    ? "bg-[#2563EB] text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
                }`}
              >
                {c.ticker}
              </button>
            ))}

            <Link
              href="/analysis"
              className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              Open DCF Model →
            </Link>
          </div>
        </div>

        {/* Horizontal Company Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === t.id
                  ? "bg-[#2563EB] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Market Capitalization</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
            {company.marketCap}
          </div>
          <div
            className={`mt-1 font-mono text-xs font-semibold ${
              company.changePct >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
            }`}
          >
            {company.changePct >= 0 ? "+" : ""}
            {company.changePct.toFixed(2)}% Today
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Revenue (TTM)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
            {company.revenueTtm}
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">Consolidated Top-Line</div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Net Income (TTM)</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)]">
            {company.netIncomeTtm}
          </div>
          <div className="mt-1 text-xs text-[#16A34A]">ROE: {company.roe}</div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-secondary)]">Valuation Multiples</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#2563EB]">
            {company.peRatio} P/E
          </div>
          <div className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
            EV/EBITDA: {company.evEbitda} · FCF Yield: {company.fcfYield}
          </div>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-2">
            <TradingViewAdvancedWidget symbol={company.tvSymbol} height={460} />
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-[#2563EB]">
              AI Fundamental Synthesis
            </h2>
            <p className="leading-relaxed text-[var(--text-primary)]">{company.summary}</p>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono">
              <div className="flex justify-between py-1">
                <span className="font-sans text-[var(--text-secondary)]">Return on Equity</span>
                <span className="font-bold text-[#16A34A]">{company.roe}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-sans text-[var(--text-secondary)]">Debt / Equity</span>
                <span className="font-bold">{company.debtToEquity}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-sans text-[var(--text-secondary)]">Free Cash Flow Yield</span>
                <span className="font-bold">{company.fcfYield}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FINANCIALS TAB */}
      {activeTab === "financials" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Consolidated Income &amp; Cash Flow Summary
              </h2>
              <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPeriodMode("annual")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    periodMode === "annual" ? "bg-[#2563EB] text-white" : ""
                  }`}
                >
                  Annual
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodMode("quarterly")}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    periodMode === "quarterly" ? "bg-[#2563EB] text-white" : ""
                  }`}
                >
                  Quarterly
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={exportStatementsCsv}
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2">Line Item</th>
                  <th className="py-2 text-right">{periodMode === "annual" ? "FY22" : "Q1"}</th>
                  <th className="py-2 text-right">{periodMode === "annual" ? "FY23" : "Q2"}</th>
                  <th className="py-2 text-right">{periodMode === "annual" ? "FY24" : "Q3"}</th>
                  <th className="py-2 text-right">{periodMode === "annual" ? "FY25E" : "Q4E"}</th>
                  <th className="py-2 text-right">YoY Growth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {company.statements.map((row) => (
                  <tr key={row.metric} className="hover:bg-[var(--bg-muted)]">
                    <td className="py-2.5 font-sans font-semibold text-[var(--text-primary)]">
                      {row.metric}
                    </td>
                    <td className="py-2.5 text-right">{row.fy22}</td>
                    <td className="py-2.5 text-right">{row.fy23}</td>
                    <td className="py-2.5 text-right">{row.fy24}</td>
                    <td className="py-2.5 text-right font-bold text-[#2563EB]">{row.fy25}</td>
                    <td className="py-2.5 text-right font-semibold text-[#16A34A]">{row.yoy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMPETITORS / COMPS TAB */}
      {(activeTab === "competitors" ||
        activeTab === "fundamentals" ||
        activeTab === "valuation" ||
        activeTab === "earnings" ||
        activeTab === "reports") && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Comparable Companies &amp; Peer Multiples ({company.sector})
            </h2>
            <Link href="/analysis" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Launch Interactive DCF &amp; Sensitivity Model →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Company</th>
                  <th className="py-2 text-right">Market Cap</th>
                  <th className="py-2 text-right">P/E</th>
                  <th className="py-2 text-right">EV/EBITDA</th>
                  <th className="py-2 text-right">Gross Margin</th>
                  <th className="py-2 text-right">Rev Growth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {company.peers.map((p) => (
                  <tr key={p.ticker} className="hover:bg-[var(--bg-muted)]">
                    <td className="py-2.5 font-sans font-bold text-[#2563EB]">{p.ticker}</td>
                    <td className="py-2.5 font-sans font-medium">{p.name}</td>
                    <td className="py-2.5 text-right">{p.marketCap}</td>
                    <td className="py-2.5 text-right">{p.pe}</td>
                    <td className="py-2.5 text-right">{p.evEbitda}</td>
                    <td className="py-2.5 text-right">{p.grossMargin}</td>
                    <td className="py-2.5 text-right font-semibold text-[#16A34A]">
                      {p.revGrowth}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
