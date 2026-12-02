"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
  type IChartApi,
  type UTCTimestamp,
} from "lightweight-charts";

export interface ChartCandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface TradingViewPriceChartProps {
  candles: ChartCandlePoint[];
  mode?: "area" | "candles";
  positive?: boolean;
  height?: number;
}


function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(true);
  useEffect(() => {
    const read = () => {
      const root = document.documentElement;
      const attr = root.getAttribute("data-theme");
      if (attr === "light") return false;
      if (attr === "dark") return true;
      return root.classList.contains("dark");
    };
    setIsDark(read());
    const observer = new MutationObserver(() => setIsDark(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

export function TradingViewPriceChart({
  candles,
  mode = "area",
  positive = true,
  height = 290,
}: TradingViewPriceChartProps) {
  const isDark = useIsDarkTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const initialWidth = Math.max(el.clientWidth || 640, 280);
    const chart = createChart(el, {
      width: initialWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: isDark ? "#111C2E" : "#FFFFFF" },
        textColor: "#94a3b8",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: isDark ? "rgba(38, 52, 73, 0.65)" : "rgba(226, 232, 240, 0.9)" },
        horzLines: { color: isDark ? "rgba(38, 52, 73, 0.65)" : "rgba(226, 232, 240, 0.9)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "#38bdf8",
          width: 1,
          style: 2,
          labelBackgroundColor: "#0f172a",
        },
        horzLine: {
          color: "#38bdf8",
          width: 1,
          style: 2,
          labelBackgroundColor: "#0f172a",
        },
      },
      rightPriceScale: {
        borderColor: "#1e293b",
        textColor: "#cbd5e1",
      },
      timeScale: {
        borderColor: "#1e293b",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    chartRef.current = chart;

    if (candles.length > 0) {
      if (mode === "candles") {
        const series = chart.addSeries(CandlestickSeries, {
          upColor: "#34d399",
          downColor: "#fb7185",
          borderUpColor: "#34d399",
          borderDownColor: "#fb7185",
          wickUpColor: "#34d399",
          wickDownColor: "#fb7185",
        });
        series.setData(
          candles.map((c) => ({
            time: c.time as UTCTimestamp,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }))
        );
      } else {
        const lineColor = positive ? "#38bdf8" : "#fb7185";
        const topColor = positive ? "rgba(56, 189, 248, 0.34)" : "rgba(251, 113, 133, 0.32)";
        const bottomColor = positive ? "rgba(56, 189, 248, 0.01)" : "rgba(251, 113, 133, 0.01)";
        const series = chart.addSeries(AreaSeries, {
          lineColor,
          topColor,
          bottomColor,
          lineWidth: 2,
          priceLineVisible: true,
          priceLineColor: lineColor,
        });
        series.setData(
          candles.map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.close,
          }))
        );
      }
      chart.timeScale().fitContent();
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 0 && chartRef.current) {
          chartRef.current.applyOptions({ width: w });
        }
      }
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [candles, mode, positive, height]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--muted)]"
      style={{ minHeight: `${height}px` }}
    />
  );
}
