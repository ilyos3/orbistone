"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useState } from "react";

const SERVICES = [
  {
    id: "services",
    title: "Services",
    tag: "Advisory Retainer · Sample data",
    desc: "End-to-end transaction support, strategic finance retainers, and investor-ready reporting.",
    deliverables: ["Board & LP Quarterly Packs", "M&A / Capital Raise Readiness", "KPI & Cash Governance"],
    estTimeline: "2–4 weeks",
  },
  {
    id: "valuation",
    title: "Valuation",
    tag: "DCF & Comps · Sample data",
    desc: "Intrinsic DCF, comparable company multiples (EV/EBITDA, P/E), and precedent transactions.",
    deliverables: ["WACC & Terminal Value Build", "EV/EBITDA & P/E Peer Comps", "Sensitivity & Football Field"],
    estTimeline: "1–2 weeks",
  },
  {
    id: "modelling",
    title: "Financial Modelling",
    tag: "3-Statement · Sample data",
    desc: "Institutional three-statement models, LBO/M&A sensitivity tables, and dynamic dashboards.",
    deliverables: ["Integrated IS / BS / CF Model", "Debt & Covenant Schedules", "Scenario Stress-Test Switch"],
    estTimeline: "2–3 weeks",
  },
  {
    id: "consulting",
    title: "Business Consulting",
    tag: "Strategy · Sample data",
    desc: "Unit economics diagnostics, pricing strategy, market entry analysis, and KPI governance.",
    deliverables: ["Cohort & Margin Diagnostics", "Pricing & Packaging Model", "90-Day Execution Roadmap"],
    estTimeline: "2–6 weeks",
  },
];

export function AdvisoryPageView() {
  const [selectedId, setSelectedId] = useState<string>("services");
  const [briefSent, setBriefSent] = useState(false);
  const active = SERVICES.find((s) => s.id === selectedId) ?? SERVICES[0];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-sky-400">09 · ADVISORY</span>
            <h1 className="mt-0.5 text-2xl font-bold text-[var(--foreground)]">Financial &amp; Strategic Advisory</h1>
              <ProvenanceBadge origin="DEMO" timestamp="Advisory Catalog" />
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Services · Valuation · Financial Modelling · Business Consulting
            </p>
          </div>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-300 uppercase">
            Sample data
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {SERVICES.map((s) => {
            const isSelected = s.id === active.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedId(s.id);
                  setBriefSent(false);
                }}
                className={`rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-[var(--primary)] bg-[var(--card)]"
                    : "border-[var(--border)] bg-[var(--muted)] hover:border-[var(--border)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">{s.title}</h2>
                  <span className="text-[11px] font-medium text-sky-300">{s.estTimeline}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">{s.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--muted)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold text-sky-400">{active.tag}</span>
              <h3 className="text-base font-bold text-[var(--foreground)]">{active.title} — Scope &amp; Deliverables</h3>
            </div>
            <button
              type="button"
              onClick={() => setBriefSent(true)}
              className="rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Request Scope Brief
            </button>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 text-xs text-[var(--foreground)] sm:grid-cols-3">
            {active.deliverables.map((d) => (
              <li key={d} className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2">
                ✓ {d}
              </li>
            ))}
          </ul>
          {briefSent ? (
            <p className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              Scope brief prepared for {active.title} ({active.estTimeline}).
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
