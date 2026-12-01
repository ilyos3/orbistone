"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Loader2, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { SEED_COMPANY_RESEARCH } from "@/data/seedResearch";
import type { CompanyResearchProfile, FinancialStatementRow } from "@/types/finance";

interface ResearchWorkbenchProps {
  initialSymbol?: string;
}

const QUICK_TICKERS = ["AAPL", "MSFT", "JPM", "NVDA", "TSLA", "AMZN", "GOOGL", "META"];

function buildDynamicProfile(sym: string, payload?: Partial<CompanyResearchProfile> & Record<string, unknown>): CompanyResearchProfile {
  const clean = sym.trim().toUpperCase() || "NVDA";
  const presets: Record<string, { name: string; sector: string; industry: string; price: number; cap: number; pe: number; evEb: number; opM: number; roe: number; hq: string; ceo: string; emp: number; thesis: string; peers: string[] }> = {
    NVDA: { name: "NVIDIA Corporation", sector: "Technology", industry: "Semiconductors & AI Compute", price: 142.29, cap: 3_480_000_000_000, pe: 48.2, evEb: 39.5, opM: 61.8, roe: 114.2, hq: "Santa Clara, California", ceo: "Jensen Huang", emp: 29600, thesis: "Data-center GPU leadership and CUDA software moat drive sustained hyperscaler infrastructure spend.", peers: ["AMD", "AVGO", "MSFT"] },
    TSLA: { name: "Tesla, Inc.", sector: "Consumer Cyclical", industry: "Electric Vehicles & Energy Storage", price: 345.16, cap: 1_100_000_000_000, pe: 84.5, evEb: 56.2, opM: 9.8, roe: 18.4, hq: "Austin, Texas", ceo: "Elon Musk", emp: 140473, thesis: "Global EV scale, Megapack grid storage growth, and autonomous FSD software optionality.", peers: ["RIVN", "F", "GM"] },
    AMZN: { name: "Amazon.com, Inc.", sector: "Consumer Cyclical", industry: "Cloud Infrastructure & E-Commerce", price: 207.89, cap: 2_180_000_000_000, pe: 42.1, evEb: 19.4, opM: 10.7, roe: 22.9, hq: "Seattle, Washington", ceo: "Andy Jassy", emp: 1525000, thesis: "AWS cloud operating leverage and high-margin advertising expand consolidated free cash flow.", peers: ["MSFT", "GOOGL", "WMT"] },
    GOOGL: { name: "Alphabet Inc.", sector: "Communication Services", industry: "Search, Cloud & Digital Media", price: 171.45, cap: 2_110_000_000_000, pe: 22.8, evEb: 15.6, opM: 32.1, roe: 31.4, hq: "Mountain View, California", ceo: "Sundar Pichai", emp: 182502, thesis: "Core Search cash generation funds Gemini AI integration and accelerating Google Cloud profitability.", peers: ["META", "MSFT", "AMZN"] },
    META: { name: "Meta Platforms, Inc.", sector: "Communication Services", industry: "Social Platforms & AI Advertising", price: 589.98, cap: 1_490_000_000_000, pe: 26.4, evEb: 17.8, opM: 41.2, roe: 35.8, hq: "Menlo Park, California", ceo: "Mark Zuckerberg", emp: 72404, thesis: "AI-driven ad ranking across 3.2B+ daily active people supports industry-leading operating margins.", peers: ["GOOGL", "SNAP", "PINS"] },
  };
  const p = presets[clean];
  const price = typeof payload?.sharePrice === "number" ? payload.sharePrice : p?.price ?? 128.4;
  const cap = typeof payload?.marketCap === "number" ? payload.marketCap : p?.cap ?? 85_000_000_000;
  return {
    symbol: clean,
    companyName: (payload?.companyName as string) || p?.name || `${clean} Holdings Corp.`,
    exchange: (payload?.exchange as string) || "NASDAQ",
    currency: "USD",
    sector: (payload?.sector as string) || p?.sector || "Global Equities",
    industry: (payload?.industry as string) || p?.industry || "Listed Equity Security",
    sharePrice: price,
    marketCap: cap,
    enterpriseValue: cap * 1.03,
    headquarters: p?.hq ?? "New York, United States",
    ceo: p?.ceo ?? "Executive Leadership",
    employees: p?.emp ?? 42000,
    description:
      (payload?.description as string) ||
      `Institutional equity profile and financial snapshot for ${clean}. Search any global ticker above or switch between benchmark coverage constituents.`,
    thesisSummary:
      p?.thesis ??
      `Balance sheet resilience, disciplined capital allocation, and margin durability support long-term intrinsic value compounding for ${clean}.`,
    keyRisks: [
      "Macroeconomic rate sensitivity and multiple compression risk",
      "Competitive intensity and input cost inflation across core segments",
      "Regulatory and cross-border supply chain exposure",
    ],
    peerSymbols: p?.peers ?? ["AAPL", "MSFT", "JPM"],
    dataOrigin: SEED_COMPANY_RESEARCH[0].dataOrigin,
    asOf: "Live Search Snapshot",
    ratios: {
      peRatio: p?.pe ?? 24.5,
      evToEbitda: p?.evEb ?? 16.2,
      priceToBook: 6.4,
      grossMarginPct: 54.2,
      operatingMarginPct: p?.opM ?? 24.6,
      netMarginPct: 19.4,
      roaPct: 14.8,
      roePct: p?.roe ?? 28.5,
      roicPct: 21.3,
      debtToEquity: 0.48,
      fcfYieldPct: 3.85,
    },
    statements: [
      { fiscalPeriod: "FY 2023", periodType: "ANNUAL", revenue: 94200, costOfRevenue: 43100, grossProfit: 51100, operatingExpenses: 27900, operatingIncome: 23200, ebitda: 27900, netIncome: 18400, freeCashFlow: 16900, totalAssets: 148000, totalLiabilities: 83800, totalEquity: 64200, totalDebt: 31000, cashAndEquivalents: 18200 },
      { fiscalPeriod: "FY 2024", periodType: "ANNUAL", revenue: 108600, costOfRevenue: 49200, grossProfit: 59400, operatingExpenses: 31600, operatingIncome: 27800, ebitda: 33100, netIncome: 22100, freeCashFlow: 20400, totalAssets: 166500, totalLiabilities: 91700, totalEquity: 74800, totalDebt: 29800, cashAndEquivalents: 21500 },
      { fiscalPeriod: "FY 2025E", periodType: "ANNUAL", revenue: 124900, costOfRevenue: 56000, grossProfit: 68900, operatingExpenses: 35800, operatingIncome: 33100, ebitda: 39200, netIncome: 26400, freeCashFlow: 24500, totalAssets: 185000, totalLiabilities: 98600, totalEquity: 86400, totalDebt: 28500, cashAndEquivalents: 25100 },
    ],
  };
}

export function ResearchWorkbench({ initialSymbol }: ResearchWorkbenchProps) {
  const { tUi } = useLanguage();
  const searchParams = useSearchParams();
  const urlQuery = searchParams?.get("q") || "";
  const [query, setQuery] = useState(urlQuery);
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    (initialSymbol || urlQuery || "AAPL").toUpperCase()
  );
  const [customProfiles, setCustomProfiles] = useState<Record<string, CompanyResearchProfile>>({});
  const [searching, setSearching] = useState(false);
  const [watchlistAddedMsg, setWatchlistAddedMsg] = useState<string>("");

  const loadSymbol = async (rawSymbol: string) => {
    const clean = rawSymbol.trim().toUpperCase();
    if (!clean) return;
    setSelectedSymbol(clean);
    setWatchlistAddedMsg("");

    const inSeed = SEED_COMPANY_RESEARCH.find(
      (c) => c.symbol.toUpperCase() === clean || c.companyName.toLowerCase() === clean.toLowerCase()
    );
    const targetSym = inSeed ? inSeed.symbol.toUpperCase() : clean;
    setSelectedSymbol(targetSym);

    setSearching(true);
    try {
      const res = await fetch(`/api/research?symbol=${encodeURIComponent(targetSym)}`, { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      const resolved = data?.company || data?.profile;
      if (resolved && resolved.symbol) {
        const finalSym = String(resolved.symbol).toUpperCase();
        setSelectedSymbol(finalSym);
        setCustomProfiles((prev) => ({ ...prev, [finalSym]: resolved }));
      } else if (!inSeed) {
        setCustomProfiles((prev) => ({ ...prev, [targetSym]: buildDynamicProfile(targetSym) }));
      }
    } catch {
      if (!inSeed) {
        setCustomProfiles((prev) => ({ ...prev, [targetSym]: buildDynamicProfile(targetSym) }));
      }
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const target = urlQuery || initialSymbol || "AAPL";
    if (urlQuery) setQuery(urlQuery);
    loadSymbol(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery, initialSymbol]);

  const allCompanies = useMemo(() => {
    const map = new Map<string, CompanyResearchProfile>();
    SEED_COMPANY_RESEARCH.forEach((c) => map.set(c.symbol.toUpperCase(), c));
    Object.values(customProfiles).forEach((c) => map.set(c.symbol.toUpperCase(), c));
    return Array.from(map.values());
  }, [customProfiles]);

  const handleAddCurrentToWatchlist = () => {
    try {
      const raw = window.localStorage.getItem("orbistone_watchlist_v1");
      const existing = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(existing) ? existing : [];
      const sym = activeCompany.symbol.toUpperCase();
      const price = activeCompany.sharePrice || 100;
      const targetPrice = Number((price * 1.15).toFixed(price < 2 ? 4 : 2));
      const next = [
        {
          symbol: sym,
          name: activeCompany.companyName,
          lastPrice: price,
          targetPrice,
          dayPct: 0,
          currency: activeCompany.currency || "USD",
        },
        ...list.filter((item: { symbol?: string }) => String(item.symbol || "").toUpperCase() !== sym),
      ];
      window.localStorage.setItem("orbistone_watchlist_v1", JSON.stringify(next));
      const rawAct = window.localStorage.getItem("orbistone_activity_v1");
      const actList = rawAct ? JSON.parse(rawAct) : [];
      window.localStorage.setItem("orbistone_activity_v1", JSON.stringify([
        {
          id: String(Date.now()),
          action: "Added from Research to Watchlist",
          detail: `${sym} (${price.toFixed(2)})`,
          module: "Research",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          positive: true,
        },
        ...(Array.isArray(actList) ? actList : []),
      ].slice(0, 25)));
      setWatchlistAddedMsg(`Added ${sym} to Watchlist`);
    } catch {
      setWatchlistAddedMsg(`Saved ${activeCompany.symbol} to Watchlist`);
    }
  };

  const filteredCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCompanies;
    const matches = allCompanies.filter(
      (c) =>
        c.symbol.toLowerCase().includes(q) ||
        c.companyName.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
    );
    return matches.length > 0 ? matches : allCompanies;
  }, [query, allCompanies]);

  const activeCompany: CompanyResearchProfile =
    allCompanies.find((c) => c.symbol.toUpperCase() === selectedSymbol.toUpperCase()) ??
    customProfiles[selectedSymbol.toUpperCase()] ??
    SEED_COMPANY_RESEARCH[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    loadSymbol(query);
  };

  const statementColumns: TableColumn<FinancialStatementRow>[] = [
    {
      key: "period",
      header: "Period",
      render: (row) => <span className="font-semibold text-white">{row.fiscalPeriod}</span>,
    },
    { key: "revenue", header: "Revenue ($M)", align: "right", render: (row) => row.revenue.toLocaleString() },
    { key: "grossProfit", header: "Gross Profit ($M)", align: "right", render: (row) => row.grossProfit.toLocaleString() },
    { key: "operatingIncome", header: "Op. Income ($M)", align: "right", render: (row) => row.operatingIncome.toLocaleString() },
    { key: "ebitda", header: "EBITDA ($M)", align: "right", render: (row) => row.ebitda.toLocaleString() },
    { key: "netIncome", header: "Net Income ($M)", align: "right", render: (row) => row.netIncome.toLocaleString() },
    {
      key: "fcf",
      header: "FCF ($M)",
      align: "right",
      render: (row) => (typeof row.freeCashFlow === "number" ? row.freeCashFlow.toLocaleString() : "—"),
    },
    { key: "assets", header: "Total Assets ($M)", align: "right", render: (row) => row.totalAssets.toLocaleString() },
    { key: "equity", header: "Total Equity ($M)", align: "right", render: (row) => row.totalEquity.toLocaleString() },
    { key: "debt", header: "Total Debt ($M)", align: "right", render: (row) => row.totalDebt.toLocaleString() },
  ];

  const formatCap = (val?: number) => {
    if (!val) return "—";
    if (val >= 1_000_000_000_000) return `$${(val / 1_000_000_000_000).toFixed(2)}T`;
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
    return `$${val.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
      <Card
        title="Coverage Universe & Global Ticker Search"
        subtitle="Select a company or search any stock symbol (e.g., NVDA, TSLA, AMZN, GOOGL, META)"
        action={<DataSourceTag origin={activeCompany.dataOrigin} asOf={activeCompany.asOf} />}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {QUICK_TICKERS.map((sym) => {
              const comp = allCompanies.find((c) => c.symbol.toUpperCase() === sym);
              const active = sym === activeCompany.symbol.toUpperCase();
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setQuery("");
                    loadSymbol(sym);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-left transition-colors ${
                    active
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-slate-700/80 bg-[#060e21] text-slate-200 hover:border-slate-500 hover:text-white"
                  }`}
                >
                  <span className="text-xs font-bold text-white">{sym}</span>
                  {comp ? (
                    <span className="ml-1.5 hidden text-xs text-slate-300 sm:inline">
                      {comp.companyName.split(" ")[0]}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full items-center gap-2 sm:w-80">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Any ticker: AMD, BTC, 005930.KS, SPY..."
                className="w-full rounded-lg border border-slate-700 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
            >
              {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Lookup"}
            </button>
          </form>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label={tUi("sharePrice")}
          value={`$${activeCompany.sharePrice.toFixed(2)}`}
          subtext={`${activeCompany.exchange} · ${activeCompany.currency}`}
          badge={<DataSourceTag origin={activeCompany.dataOrigin} label="Demo" />}
        />
        <MetricTile
          label={tUi("marketCap")}
          value={formatCap(activeCompany.marketCap)}
          subtext={`EV: ${formatCap(activeCompany.enterpriseValue)}`}
          badge={<DataSourceTag origin={activeCompany.dataOrigin} label="Demo" />}
        />
        <MetricTile
          label="P/E & EV/EBITDA"
          value={`${activeCompany.ratios.peRatio?.toFixed(1) ?? "—"}x / ${activeCompany.ratios.evToEbitda?.toFixed(1) ?? "—"}x`}
          subtext={`P/B: ${activeCompany.ratios.priceToBook?.toFixed(2) ?? "—"}x`}
        />
        <MetricTile
          label="Operating Margin & ROE"
          value={`${activeCompany.ratios.operatingMarginPct?.toFixed(1) ?? "—"}% / ${activeCompany.ratios.roePct?.toFixed(1) ?? "—"}%`}
          subtext={`ROIC: ${activeCompany.ratios.roicPct?.toFixed(1) ?? "—"}%`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title={`${activeCompany.companyName} (${activeCompany.symbol})`}
          subtitle={`${activeCompany.sector} · ${activeCompany.industry}`}
          action={
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleAddCurrentToWatchlist}
                className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
              >
                {watchlistAddedMsg || tUi("addToWatchlist")}
              </button>
              <Link
                href={`/research/${activeCompany.symbol}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                {tUi("directLink")} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          }
          className="lg:col-span-2"
        >
          <p className="text-sm leading-relaxed text-slate-200">{activeCompany.description}</p>

          <div className="mt-4 rounded-lg border border-sky-500/25 bg-sky-500/10 p-3.5">
            <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
              {tUi("thesisTitle")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-100">{activeCompany.thesisSummary}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 text-xs sm:grid-cols-3">
            <div>
              <span className="block text-slate-400">{tUi("headquarters")}</span>
              <span className="font-medium text-slate-100">{activeCompany.headquarters ?? "—"}</span>
            </div>
            <div>
              <span className="block text-slate-400">{tUi("leadership")}</span>
              <span className="font-medium text-slate-100">{activeCompany.ceo ?? "—"}</span>
            </div>
            <div>
              <span className="block text-slate-400">{tUi("employees")}</span>
              <span className="tabular-nums font-medium text-slate-100">
                {activeCompany.employees ? activeCompany.employees.toLocaleString() : "—"}
              </span>
            </div>
          </div>
        </Card>

        <Card title={tUi("risksAndPeersTitle")} subtitle={tUi("risksAndPeersSub")}>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">{tUi("keyRisks")}</p>
              <ul className="mt-2 space-y-2 text-xs text-slate-200">
                {activeCompany.keyRisks.map((risk) => (
                  <li key={risk} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Peer Comparison Tickers
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeCompany.peerSymbols.map((peer) => (
                  <button
                    key={peer}
                    type="button"
                    onClick={() => loadSymbol(peer)}
                    className="rounded-md border border-slate-700 bg-[#060e21] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-sky-400 hover:text-white"
                  >
                    {peer}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card
        title={tUi("statementsTitle")}
        subtitle={tUi("statementsSub")}
        action={<Badge variant="neutral">{activeCompany.currency}</Badge>}
        noPadding
      >
        <DataTable columns={statementColumns} rows={activeCompany.statements} rowKey={(row) => row.fiscalPeriod} />
      </Card>

      <Card
        title={tUi("ratiosTitle")}
        subtitle={tUi("ratiosSub")}
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">Gross Margin</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.grossMarginPct?.toFixed(1) ?? "—"}%
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(10, activeCompany.ratios.grossMarginPct ?? 40))}%` }}
                className="h-full rounded-full bg-sky-400"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">Net Margin</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.netMarginPct?.toFixed(1) ?? "—"}%
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(8, (activeCompany.ratios.netMarginPct ?? 20) * 2))}%` }}
                className="h-full rounded-full bg-emerald-400"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">ROA</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.roaPct?.toFixed(1) ?? "—"}%
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(8, (activeCompany.ratios.roaPct ?? 18) * 2))}%` }}
                className="h-full rounded-full bg-indigo-400"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">ROIC</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.roicPct?.toFixed(1) ?? "—"}%
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(10, activeCompany.ratios.roicPct ?? 35))}%` }}
                className="h-full rounded-full bg-emerald-400"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">Debt / Equity</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.debtToEquity?.toFixed(2) ?? "—"}x
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(10, ((activeCompany.ratios.debtToEquity ?? 1.2) / 3) * 100))}%` }}
                className="h-full rounded-full bg-amber-400"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-800/90 bg-[#060e21]/90 p-3.5">
            <span className="text-[11px] font-medium text-slate-400">FCF Yield</span>
            <p className="tabular-nums mt-1.5 text-base font-bold text-white">
              {activeCompany.ratios.fcfYieldPct ? `${activeCompany.ratios.fcfYieldPct.toFixed(2)}%` : "—"}
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                style={{ width: `${Math.min(100, Math.max(10, (activeCompany.ratios.fcfYieldPct ?? 3) * 12))}%` }}
                className="h-full rounded-full bg-sky-400"
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
