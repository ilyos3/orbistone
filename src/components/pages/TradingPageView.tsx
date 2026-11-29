"use client";

import React, { useState } from "react";
import { OrbistoneNav } from "@/components/layout/OrbistoneNav";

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
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  return (
    <div className="space-y-5">
<section className="rounded-2xl border border-slate-800/85 bg-[#091227]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-sky-400">05 · TRADING</span>
            <h1 className="text-2xl font-bold text-white mt-0.5">Trading Workbench</h1>
            <p className="text-sm text-slate-400 mt-1">
              Simulator · Trading Journal · Trade Analytics
            </p>
          </div>
          <div className="flex gap-1 rounded-lg bg-slate-900 p-1 text-xs">
            {(["Simulator", "Trading Journal", "Trade Analytics"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  tab === t ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-[#060e21] p-4 lg:col-span-5">
            <h2 className="text-sm font-semibold text-white">Order Ticket (Paper Simulator)</h2>
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Symbol</label>
                <input
                  value={ticker}
                  onChange={(e) => setTicker(e.target.value.toUpperCase())}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSide("BUY")}
                  className={`rounded-lg py-2 font-semibold ${
                    side === "BUY" ? "bg-emerald-600 text-white" : "bg-slate-900 text-slate-400"
                  }`}
                >
                  BUY
                </button>
                <button
                  type="button"
                  onClick={() => setSide("SELL")}
                  className={`rounded-lg py-2 font-semibold ${
                    side === "SELL" ? "bg-rose-600 text-white" : "bg-slate-900 text-slate-400"
                  }`}
                >
                  SELL
                </button>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Quantity</label>
                <input
                  type="number"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setStatusMsg(`Simulated ${side} ${shares} ${ticker} order logged.`)}
                className="w-full rounded-lg bg-sky-600 py-2.5 font-semibold text-white hover:bg-sky-500"
              >
                Execute Simulated Order
              </button>
              {statusMsg && <p className="text-emerald-400 font-medium">{statusMsg}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#060e21] p-4 lg:col-span-7">
            <h2 className="text-sm font-semibold text-white">{tab} — Recent Executions</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2">ID</th>
                    <th className="py-2">Asset</th>
                    <th className="py-2">Side</th>
                    <th className="py-2">Qty</th>
                    <th className="py-2">Entry</th>
                    <th className="py-2">Last</th>
                    <th className="py-2 text-right">Return</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {TRADES.map((tr) => (
                    <tr key={tr.id}>
                      <td className="py-2.5 text-slate-400">{tr.id}</td>
                      <td className="py-2.5 font-semibold text-white">{tr.ticker}</td>
                      <td className="py-2.5 text-sky-300">{tr.side}</td>
                      <td className="py-2.5 tabular-nums text-slate-300">{tr.qty}</td>
                      <td className="py-2.5 tabular-nums text-slate-300">{tr.entry}</td>
                      <td className="py-2.5 tabular-nums text-slate-200">{tr.mark}</td>
                      <td
                        className={`py-2.5 tabular-nums text-right font-semibold ${
                          tr.up ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {tr.pnl}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
