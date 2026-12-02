"use client";

import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export interface ChartSeriesPoint {
  label: string;
  value: number;
}

interface PerformanceChartProps {
  data: ChartSeriesPoint[];
  valuePrefix?: string;
  valueSuffix?: string;
  color?: string;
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

export function PerformanceChart({

  data,
  valuePrefix = "$",
  valueSuffix = "",
  color = "#2563eb",
  height = 240,
}: PerformanceChartProps) {
  const isDark = useIsDarkTheme();
  const gradientId = React.useId().replace(/:/g, "");

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.22} />
              <stop offset="95%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#64748b" }}
            axisLine={{ stroke: "#e2e8f0" }}
            tickLine={false}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fontSize: 11, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
            width={64}
            tickFormatter={(v: number) =>
              `${valuePrefix}${v.toLocaleString(undefined, {
                maximumFractionDigits: 2,
              })}${valueSuffix}`
            }
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? "#111C2E" : "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              color: isDark ? "#F8FAFC" : "#172B4D",
              fontSize: "12px",
            }}
            formatter={(value) => {
              const raw = Array.isArray(value) ? value[0] : value;
              const num = typeof raw === "number" ? raw : Number(raw ?? 0);
              return [
                `${valuePrefix}${num.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}${valueSuffix}`,
                "Value",
              ];
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fillOpacity={1}
            fill={`url(#${gradientId})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
