"use client";

import React, { useState } from "react";
import { TradingViewAdvancedWidget } from "@/components/charts/TradingViewAdvancedWidget";

const PRESET_SYMBOLS: Array<{ label: string; tvSymbol: string }> = [
  { label: "S&P 500", tvSymbol: "FOREXCOM:SPXUSD" },
  { label: "NASDAQ 100", tvSymbol: "FOREXCOM:NSXUSD" },
  { label: "Apple (AAPL)", tvSymbol: "NASDAQ:AAPL" },
  { label: "NVIDIA (NVDA)", tvSymbol: "NASDAQ:NVDA" },
  { label: "AMD", tvSymbol: "NASDAQ:AMD" },
  { label: "Tesla (TSLA)", tvSymbol: "NASDAQ:TSLA" },
  { label: "Bitcoin (BTC)", tvSymbol: "BINANCE:BTCUSDT" },
  { label: "Ethereum (ETH)", tvSymbol: "BINANCE:ETHUSDT" },
  { label: "Gold (XAU/USD)", tvSymbol: "OANDA:XAUUSD" },
  { label: "EUR/USD", tvSymbol: "FX:EURUSD" },
  { label: "USD/KRW", tvSymbol: "FX_IDC:USDKRW" },
];

export function MarketsExplorer() {
  const [activeSymbol, setActiveSymbol] = useState<string>("FOREXCOM:SPXUSD");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/85 bg-[#091227]/95 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_SYMBOLS.map((item) => {
            const active = activeSymbol === item.tvSymbol;
            return (
              <button
                key={item.tvSymbol}
                type="button"
                onClick={() => setActiveSymbol(item.tvSymbol)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-sky-500 text-slate-950"
                    : "border border-slate-700/80 bg-[#060e21] text-slate-300 hover:border-sky-500/50 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-slate-400">
          Use the chart&apos;s top-left search box to load any stock, crypto, index, or FX pair
        </span>
      </div>

      <TradingViewAdvancedWidget symbol={activeSymbol} height={640} />
    </div>
  );
}
