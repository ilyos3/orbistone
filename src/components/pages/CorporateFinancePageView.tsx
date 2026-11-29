"use client";

import React, { useState } from "react";

const MODULES = [
  {
    id: "fpa",
    title: "FP&A (Financial Planning & Analysis)",
    desc: "Rolling driver-based P&L, cash runway, variance analysis, and headcount modeling.",
    metric: "Gross Margin Target: 64.5%",
    scenarioNote: "Driver variance within ±1.4% of rolling plan.",
  },
  {
    id: "budgeting",
    title: "Budgeting",
    desc: "Departmental operating budgets, capex envelopes, and quarterly budget-vs-actual tracking.",
    metric: "Q4 Budget Utilization: 91.2%",
    scenarioNote: "Capex allocation balanced across R&D and Core Operations.",
  },
  {
    id: "forecasting",
    title: "Forecasting",
    desc: "Scenario stress testing (Base, Bull, Bear) across revenue growth, COGS, and WACC assumptions.",
    metric: "3-Year Revenue CAGR: +14.8%",
    scenarioNote: "Bull case +18.2% CAGR · Bear case +9.1% CAGR.",
  },
  {
    id: "planning",
    title: "Financial Planning",
    desc: "Capital structure optimization, debt maturity schedules, and working capital cycle targets.",
    metric: "Free Cash Flow Conversion: 86%",
    scenarioNote: "Net leverage ratio maintained below 1.6x EBITDA.",
  },
];

export function CorporateFinancePageView() {
  const [caseMode, setCaseMode] = useState<"Base" | "Bull" | "Bear">("Base");
  const multiplier = caseMode === "Bull" ? 1.12 : caseMode === "Bear" ? 0.88 : 1;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-sky-400">08 · CORPORATE FINANCE</span>
            <h1 className="mt-0.5 text-2xl font-bold text-white">Corporate Finance Suite</h1>
            <p className="mt-1 text-sm text-slate-300">
              FP&amp;A · Budgeting · Forecasting · Financial Planning · <span className="text-amber-300">Sample data</span>
            </p>
          </div>
          <div className="flex gap-1 rounded-lg bg-slate-900 p-1 text-xs">
            {(["Base", "Bull", "Bear"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setCaseMode(mode)}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  caseMode === mode ? "bg-sky-500 text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {mode} Case
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {MODULES.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-800 bg-[#060e21] p-4">
              <h2 className="text-sm font-semibold text-white">{m.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.desc}</p>
              <p className="mt-3 text-xs font-semibold text-emerald-400">
                {m.metric} · {caseMode} Index: {(100 * multiplier).toFixed(0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{m.scenarioNote}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
