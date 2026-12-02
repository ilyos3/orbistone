"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useState } from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";

const TRACKS = {
  "Finance Learning": [
    "Three-Statement Accounting & Cash Flow Bridges",
    "WACC, Terminal Value & Intrinsic DCF Valuation",
    "Macroeconomics, Yield Curves & FX Mechanics",
  ],
  Tutorials: [
    "Building a Dynamic DCF Model in Excel",
    "SQL & Tableau Workflows for Equity & Retail Analytics",
    "Screening Equities by ROIC, FCF Yield & Leverage",
  ],
  "Case Studies": [
    "Apple Inc. — Free Cash Flow & Capital Return Analysis",
    "JPMorgan Chase — Net Interest Margin & Credit Cycle Review",
    "Tesla — Valuation Multiples & Margin Sensitivity",
  ],
  Glossary: [
    "EBITDA — Earnings Before Interest, Taxes, Depreciation & Amortization",
    "WACC — Weighted Average Cost of Capital",
    "ROIC — Return on Invested Capital",
  ],
};

export function AcademyPageView() {
  const [section, setSection] = useState<keyof typeof TRACKS>("Finance Learning");

  return (
    <div className="space-y-5">
<section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <span className="text-xs font-semibold text-sky-400">10 · ACADEMY</span>
        <h1 className="text-2xl font-bold text-[var(--foreground)] mt-0.5">Orbistone Finance Academy</h1>
              <ProvenanceBadge origin="DEMO" timestamp="Curriculum Catalog" />
        <p className="text-sm text-slate-400 mt-1">
          Finance Learning · Tutorials · Case Studies · Glossary
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {(Object.keys(TRACKS) as Array<keyof typeof TRACKS>).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSection(k)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                section === k
                  ? "bg-sky-600 text-white"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)] hover:text-[var(--foreground)]"
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-2.5">
          {TRACKS[section].map((item, idx) => (
            <div
              key={item}
              className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3 text-xs"
            >
              <span className="font-medium text-[var(--foreground)]">
                <span className="text-sky-400 font-bold mr-2">0{idx + 1}</span>
                {item}
              </span>
              <span className="text-sky-400 font-semibold">{section}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
