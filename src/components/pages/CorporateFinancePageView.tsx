"use client";

import React from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";

const MODULES = [
  {
    title: "FP&A (Financial Planning & Analysis)",
    desc: "Rolling driver-based P&L, cash runway, variance analysis, and headcount modeling.",
    metric: "Gross Margin Target: 64.5%",
  },
  {
    title: "Budgeting",
    desc: "Departmental operating budgets, capex envelopes, and quarterly budget-vs-actual tracking.",
    metric: "Q4 Budget Utilization: 91.2%",
  },
  {
    title: "Forecasting",
    desc: "Scenario stress testing (Base, Bull, Bear) across revenue growth, COGS, and WACC assumptions.",
    metric: "3-Year Revenue CAGR: +14.8%",
  },
  {
    title: "Financial Planning",
    desc: "Capital structure optimization, debt maturity schedules, and working capital cycle targets.",
    metric: "Free Cash Flow Conversion: 86%",
  },
];

export function CorporateFinancePageView() {
  return (
    <div className="space-y-5">
<section className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-6">
        <span className="text-xs font-semibold text-sky-400">08 · CORPORATE FINANCE</span>
        <h1 className="text-2xl font-bold text-white mt-0.5">Corporate Finance Suite</h1>
        <p className="text-sm text-slate-400 mt-1">
          FP&amp;A · Budgeting · Forecasting · Financial Planning
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {MODULES.map((m) => (
            <div key={m.title} className="rounded-xl border border-slate-800 bg-[#060e21] p-4">
              <h2 className="text-sm font-semibold text-white">{m.title}</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{m.desc}</p>
              <p className="text-xs font-semibold text-emerald-400 mt-3">{m.metric}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
