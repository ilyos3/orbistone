"use client";

import React, { useEffect, useRef, useState } from "react";

interface TradingViewAdvancedWidgetProps {
  symbol?: string;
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

export function TradingViewAdvancedWidget({
  symbol = "FOREXCOM:SPXUSD",
  height = 680,
}: TradingViewAdvancedWidgetProps) {
  const isDark = useIsDarkTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = `${height}px`;
    widgetDiv.style.width = "100%";
    container.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: false,
      width: "100%",
      height,
      symbol,
      interval: "D",
      timezone: "Etc/UTC",
      theme: isDark ? "dark" : "light",
      style: "1",
      locale: "en",
      backgroundColor: isDark ? "#111C2E" : "#FFFFFF",
      gridColor: isDark ? "rgba(38, 52, 73, 0.65)" : "rgba(226, 232, 240, 0.9)",
      allow_symbol_change: true,
      calendar: false,
      details: false,
      hotlist: false,
      hide_side_toolbar: false,
      hide_top_toolbar: false,
      withdateranges: true,
      save_image: true,
      support_host: "https://www.tradingview.com",
    });

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [symbol, height]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--muted)]"
      style={{ height: `${height}px`, minHeight: `${height}px` }}
    />
  );
}
