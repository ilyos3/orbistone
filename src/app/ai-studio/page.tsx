"use client";

import React, { useState } from "react";
import { Sparkles, Calculator, ShieldCheck, AlertCircle } from "lucide-react";
import { runAiAnalysis, type AiQueryResponse } from "@/lib/client/orbistoneApi";

export default function AiStudioPage() {
  const [agent, setAgent] = useState<
    "financial_analyst" | "valuation_analyst" | "portfolio_analyst" | "fpa_analyst"
  >("valuation_analyst");
  const [prompt, setPrompt] = useState(
    "Calculate WACC and fundamental margin quality from the attached financial inputs."
  );
  const [revenue, setRevenue] = useState("1250000");
  const [operatingIncome, setOperatingIncome] = useState("275000");
  const [netIncome, setNetIncome] = useState("210000");
  const [riskFreeRate, setRiskFreeRate] = useState("4.25");
  const [beta, setBeta] = useState("1.15");
  const [erp, setErp] = useState("5.0");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiQueryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await runAiAnalysis({
        agent,
        prompt,
        context: {
          waccInputs: {
            equityValue: 800000,
            debtValue: 200000,
            riskFreeRatePct: Number(riskFreeRate) || 4.25,
            beta: Number(beta) || 1.0,
            equityRiskPremiumPct: Number(erp) || 5.0,
            preTaxCostOfDebtPct: 5.5,
            effectiveTaxRatePct: 21,
          },
          fundamentals: {
            revenue: Number(revenue) || 0,
            operatingIncome: Number(operatingIncome) || 0,
            netIncome: Number(netIncome) || 0,
          },
        },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500">
            <Sparkles className="h-4 w-4" />
            ORBISTONE AI Studio
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            Deterministic Financial Copilot
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Every quantitative metric is computed by verified server-side calculation functions with explicit source attribution.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          Zero Fabricated Metrics
        </div>
      </div>

      <form onSubmit={handleRun} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Specialist Agent
            </label>
            <select
              value={agent}
              onChange={(e) => setAgent(e.target.value as typeof agent)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="valuation_analyst">Valuation Analyst (WACC & DCF)</option>
              <option value="financial_analyst">Financial Statement Analyst</option>
              <option value="portfolio_analyst">Portfolio & Risk Analyst</option>
              <option value="fpa_analyst">Corporate FP&A Analyst</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Analytical Question or Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Calculator className="h-4 w-4" />
            {loading ? "Computing Verified Metrics..." : "Run Verified Analysis"}
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Verified Input Payload
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">Revenue ($)</span>
              <input
                type="number"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">Operating Inc ($)</span>
              <input
                type="number"
                value={operatingIncome}
                onChange={(e) => setOperatingIncome(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">Net Income ($)</span>
              <input
                type="number"
                value={netIncome}
                onChange={(e) => setNetIncome(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">Risk-Free (%)</span>
              <input
                type="number"
                step="0.01"
                value={riskFreeRate}
                onChange={(e) => setRiskFreeRate(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">Beta</span>
              <input
                type="number"
                step="0.01"
                value={beta}
                onChange={(e) => setBeta(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[var(--text-secondary)]">ERP (%)</span>
              <input
                type="number"
                step="0.01"
                value={erp}
                onChange={(e) => setErp(e.target.value)}
                className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-primary)]"
              />
            </label>
          </div>
        </div>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
              Provenance: {result.dataOrigin}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">{result.generatedAt}</span>
          </div>
          <p className="text-sm text-[var(--text-primary)]">{result.answer}</p>
          <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--text-primary)]">
            {JSON.stringify(result.computedMetrics, null, 2)}
          </pre>
          <div className="space-y-1 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            <p>
              <strong>Uncertainty:</strong> {result.uncertaintyNote}
            </p>
            <p>
              <strong>Disclaimer:</strong> {result.disclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
