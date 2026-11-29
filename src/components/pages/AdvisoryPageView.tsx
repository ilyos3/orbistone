"use client";

import React from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";

const SERVICES = [
  {
    title: "Services",
    desc: "End-to-end transaction support, strategic finance retainers, and investor-ready reporting.",
  },
  {
    title: "Valuation",
    desc: "Intrinsic DCF, comparable company multiples (EV/EBITDA, P/E), and precedent transactions.",
  },
  {
    title: "Financial Modelling",
    desc: "Institutional three-statement models, LBO/M&A sensitivity tables, and dynamic dashboards.",
  },
  {
    title: "Business Consulting",
    desc: "Unit economics diagnostics, pricing strategy, market entry analysis, and KPI governance.",
  },
];

export function AdvisoryPageView() {
  return (
    <div className="space-y-5">
<section className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-6">
        <span className="text-xs font-semibold text-sky-400">09 · ADVISORY</span>
        <h1 className="text-2xl font-bold text-white mt-0.5">Financial &amp; Strategic Advisory</h1>
        <p className="text-sm text-slate-400 mt-1">
          Services · Valuation · Financial Modelling · Business Consulting
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {SERVICES.map((s) => (
            <div key={s.title} className="rounded-xl border border-slate-800 bg-[#060e21] p-4">
              <h2 className="text-sm font-semibold text-white">{s.title}</h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
