"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useState } from "react";

const TRADES = [
  { id: "TRD-104", ticker: "NVDA", side: "BUY", qty: 25, entry: "$136.40", mark: "$142.29", pnl: "+4.32%", up: true },
  { id: "TRD-103", ticker: "META", side: "BUY", qty: 10, entry: "$568.00", mark: "$589.98", pnl: "+3.87%", up: true },
  { id: "TRD-102", ticker: "EUR/USD", side: "SELL", qty: 50000, entry: "1.0855", mark: "1.0842", pnl: "+0.12%", up: true },
  { id: "TRD-101", ticker: "INTC", side: "BUY", qty: 60, entry: "$24.90", mark: "$24.29", pnl: "-2.45%", up: false },
];

export function TradingPageView() {
  const [tab, setTab] = useState<"Simulator" | "Trading Journal" | "Trade Analytics">("Simulator");
  const [ticker, setTicker] = useState("AAPL");
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [shares, setShares] = useState("15");
  const [note, setNote] = useState("Breakout above 20-day moving average with volume confirmation.");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-sky-400">05 · TRADING</span>
            <h1 className="mt-0.5 text-2xl font-bold text-[var(--foreground)]">Trading Workbench</h1>
              <ProvenanceBadge origin="SIMULATED" timestamp="Paper Simulator" />
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Simulator · Trading Journal · Trade Analytics · <span className="text-amber-300">Sample data</span>
            </p>
          </div>
          <div className="flex gap-1 rounded-lg bg-[var(--muted)] p-1 text-xs">
            {(["Simulator", "Trading Journal", "Trade Analytics"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  tab === t ? "bg-sky-500 text-slate-950" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4 lg:col-span-5">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">Order Ticket (Paper Simulator)</h2>
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[var(--muted-foreground)]">Symbol</label>
                <input
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-[var(--foreground)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSide("BUY")}
                  className={`rounded-lg py-2 font-semibold ${
                    side === "BUY" ? "bg-emerald-500 text-slate-950" : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setSide("SELL")}
                  className={`rounded-lg py-2 font-semibold ${
                    side === "SELL" ? "bg-rose-500 text-white" : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                  }`}
                >
                  SELL
                </button>
              </div>
              <div>
                <label className="mb-1 block text-[var(--muted-foreground)]">Quantity</label>
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-[var(--foreground)]"
                />
              </div>
              <button
                type="button"
                onClick={() => setStatusMsg(`Simulated ${side} ${shares} ${ticker} order logged.`)}
                className="w-full rounded-lg bg-sky-500 py-2.5 font-semibold text-slate-950 hover:bg-sky-400"
              >
                Submit Simulated Order
              </button>
              {statusMsg ? (
                <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-300">
                  {statusMsg}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--muted)] p-4 lg:col-span-7">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">{tab}</h2>
            {tab === "Simulator" ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-slate-400">
                      <th className="py-2">Order</th>
                      <th className="py-2">Ticker</th>
                      <th className="py-2">Side</th>
                      <th className="py-2">Qty</th>
                      <th className="py-2">Entry</th>
                      <th className="py-2">Mark</th>
                      <th className="py-2 text-right">Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TRADES.map((tr) => (
                      <tr key={tr.id} className="border-b border-[var(--border)] text-[var(--foreground)]">
                        <td className="py-2.5 font-mono text-[11px] text-slate-400">{tr.id}</td>
                        <td className="py-2.5 font-semibold text-[var(--foreground)]">{tr.ticker}</td>
                        <td className="py-2.5">{tr.side}</td>
                        <td className="py-2.5">{tr.qty}</td>
                        <td className="py-2.5">{tr.entry}</td>
                        <td className="py-2.5">{tr.mark}</td>
                        <td className={`py-2.5 text-right font-semibold ${tr.up ? "text-emerald-400" : "text-rose-400"}`}>
                          {tr.pnl}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : tab === "Trading Journal" ? (
              <div className="mt-3 space-y-3 text-xs text-[var(--foreground)]">
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--muted)] p-3 text-[var(--foreground)]"
                />
                <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                  <p className="font-semibold text-[var(--foreground)]">Recent Setup Note</p>
                  <p className="mt-1 text-[var(--muted-foreground)]">{note}</p>
                </div>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                  <p className="text-slate-400">Win Rate</p>
                  <p className="mt-1 text-lg font-bold text-emerald-400">68.4%</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                  <p className="text-slate-400">Avg Risk / Reward</p>
                  <p className="mt-1 text-lg font-bold text-[var(--foreground)]">1 : 2.15</p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                  <p className="text-slate-400">Profit Factor</p>
                  <p className="mt-1 text-lg font-bold text-sky-400">1.84</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
