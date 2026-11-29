"use client";

import React, { useMemo, useState } from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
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

export function ResearchWorkbench({ initialSymbol }: ResearchWorkbenchProps) {
  const [query, setQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    initialSymbol?.toUpperCase() || "AAPL"
  );

  const filteredCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_COMPANY_RESEARCH;
    return SEED_COMPANY_RESEARCH.filter(
      (c) =>
        c.symbol.toLowerCase().includes(q) ||
        c.companyName.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q)
    );
  }, [query]);

  const activeCompany: CompanyResearchProfile =
    SEED_COMPANY_RESEARCH.find(
      (c) => c.symbol.toUpperCase() === selectedSymbol.toUpperCase()
    ) ??
    filteredCompanies[0] ??
    SEED_COMPANY_RESEARCH[0];

  const statementColumns: TableColumn<FinancialStatementRow>[] = [
    {
      key: "period",
      header: "Period",
      render: (row) => (
        <span className="font-semibold text-white">{row.fiscalPeriod}</span>
      ),
    },
    {
      key: "revenue",
      header: "Revenue ($M)",
      align: "right",
      render: (row) => row.revenue.toLocaleString(),
    },
    {
      key: "grossProfit",
      header: "Gross Profit ($M)",
      align: "right",
      render: (row) => row.grossProfit.toLocaleString(),
    },
    {
      key: "operatingIncome",
      header: "Op. Income ($M)",
      align: "right",
      render: (row) => row.operatingIncome.toLocaleString(),
    },
    {
      key: "ebitda",
      header: "EBITDA ($M)",
      align: "right",
      render: (row) => row.ebitda.toLocaleString(),
    },
    {
      key: "netIncome",
      header: "Net Income ($M)",
      align: "right",
      render: (row) => row.netIncome.toLocaleString(),
    },
    {
      key: "fcf",
      header: "FCF ($M)",
      align: "right",
      render: (row) =>
        typeof row.freeCashFlow === "number"
          ? row.freeCashFlow.toLocaleString()
          : "—",
    },
    {
      key: "assets",
      header: "Total Assets ($M)",
      align: "right",
      render: (row) => row.totalAssets.toLocaleString(),
    },
    {
      key: "equity",
      header: "Total Equity ($M)",
      align: "right",
      render: (row) => row.totalEquity.toLocaleString(),
    },
    {
      key: "debt",
      header: "Total Debt ($M)",
      align: "right",
      render: (row) => row.totalDebt.toLocaleString(),
    },
  ];

  const formatCap = (val?: number) => {
    if (!val) return "—";
    if (val >= 1_000_000_000_000) return `$${(val / 1_000_000_000_000).toFixed(2)}T`;
    if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(1)}B`;
    return `$${val.toLocaleString()}`;
  };

  return (
    <div className="space-y-6">
{/* Company Selector Strip */}
      <Card
        title="Coverage Universe"
        subtitle="Select a company to inspect fundamentals, financial statements, ratios, and peers"
        action={<DataSourceTag origin={activeCompany.dataOrigin} asOf={activeCompany.asOf} />}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {filteredCompanies.map((comp) => {
              const active = comp.symbol === activeCompany.symbol;
              return (
                <button
                  key={comp.symbol}
                  type="button"
                  onClick={() => setSelectedSymbol(comp.symbol)}
                  className={`rounded-lg border px-3.5 py-2 text-left transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-50/80 text-blue-950"
                      : "border-slate-800/85 bg-[#091227]/95 text-slate-800 hover:bg-[#060e21]"
                  }`}
                >
                  <span className="text-xs font-bold">{comp.symbol}</span>
                  <span className="ml-2 text-xs text-slate-300">
                    {comp.companyName}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ticker, sector, industry..."
              className="w-full rounded-lg border border-slate-800/85 bg-[#060e21] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-[#091227]/95 focus:outline-none"
            />
          </div>
        </div>
      </Card>

      {/* Company Overview & Key Valuation Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Share Price"
          value={`$${activeCompany.sharePrice.toFixed(2)}`}
          subtext={`${activeCompany.exchange} · ${activeCompany.currency}`}
          badge={<DataSourceTag origin={activeCompany.dataOrigin} label="Demo" />}
        />
        <MetricTile
          label="Market Cap"
          value={formatCap(activeCompany.marketCap)}
          subtext={`EV: ${formatCap(activeCompany.enterpriseValue)}`}
          badge={<DataSourceTag origin={activeCompany.dataOrigin} label="Demo" />}
        />
        <MetricTile
          label="P/E & EV/EBITDA"
          value={`${activeCompany.ratios.peRatio?.toFixed(1) ?? "—"}x / ${
            activeCompany.ratios.evToEbitda?.toFixed(1) ?? "—"
          }x`}
          subtext={`P/B: ${activeCompany.ratios.priceToBook?.toFixed(2) ?? "—"}x`}
        />
        <MetricTile
          label="Operating Margin & ROE"
          value={`${activeCompany.ratios.operatingMarginPct?.toFixed(1) ?? "—"}% / ${
            activeCompany.ratios.roePct?.toFixed(1) ?? "—"
          }%`}
          subtext={`ROIC: ${activeCompany.ratios.roicPct?.toFixed(1) ?? "—"}%`}
        />
      </div>

      {/* Business Overview, Thesis, Risks & Peers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title={`${activeCompany.companyName} (${activeCompany.symbol})`}
          subtitle={`${activeCompany.sector} · ${activeCompany.industry}`}
          action={
            <Link
              href={`/research/${activeCompany.symbol}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              Direct Link <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
          className="lg:col-span-2"
        >
          <p className="text-sm leading-relaxed text-slate-200">
            {activeCompany.description}
          </p>

          <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/50 p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-900">
              Analytical Thesis Summary
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {activeCompany.thesisSummary}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
            <div>
              <span className="block text-slate-400">Headquarters</span>
              <span className="font-medium text-slate-800">
                {activeCompany.headquarters ?? "—"}
              </span>
            </div>
            <div>
              <span className="block text-slate-400">Leadership</span>
              <span className="font-medium text-slate-800">
                {activeCompany.ceo ?? "—"}
              </span>
            </div>
            <div>
              <span className="block text-slate-400">Employees</span>
              <span className="tabular-nums font-medium text-slate-800">
                {activeCompany.employees
                  ? activeCompany.employees.toLocaleString()
                  : "—"}
              </span>
            </div>
          </div>
        </Card>

        <Card title="Key Risk Factors & Peer Set" subtitle="Qualitative & comparative context">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Key Risks
              </p>
              <ul className="mt-2 space-y-2 text-xs text-slate-200">
                {activeCompany.keyRisks.map((risk) => (
                  <li key={risk} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Peer Comparison Tickers
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeCompany.peerSymbols.map((peer) => (
                  <button
                    key={peer}
                    type="button"
                    onClick={() => setSelectedSymbol(peer)}
                    className="rounded-md border border-slate-800/85 bg-[#060e21] px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {peer}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Financial Statements Table */}
      <Card
        title="Financial Statements ($ Millions)"
        subtitle="Income statement, cash flow & balance sheet line items"
        action={<Badge variant="neutral">{activeCompany.currency}</Badge>}
        noPadding
      >
        <DataTable
          columns={statementColumns}
          rows={activeCompany.statements}
          rowKey={(row) => row.fiscalPeriod}
        />
      </Card>

      {/* Financial Ratios & Profitability Breakdown */}
      <Card
        title="Financial Ratios & Return Metrics"
        subtitle="Margins, capital returns, leverage & valuation multiples"
      >
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">Gross Margin</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.grossMarginPct?.toFixed(1) ?? "—"}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">Net Margin</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.netMarginPct?.toFixed(1) ?? "—"}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">ROA</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.roaPct?.toFixed(1) ?? "—"}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">ROIC</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.roicPct?.toFixed(1) ?? "—"}%
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">Debt / Equity</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.debtToEquity?.toFixed(2) ?? "—"}x
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-[#060e21]/70 p-3">
            <span className="text-[11px] text-slate-500">FCF Yield</span>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {activeCompany.ratios.fcfYieldPct
                ? `${activeCompany.ratios.fcfYieldPct.toFixed(2)}%`
                : "—"}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
