"use client";

import React from "react";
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

export function PerformanceChart({
  data,
  valuePrefix = "$",
  valueSuffix = "",
  color = "#2563eb",
  height = 240,
}: PerformanceChartProps) {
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
              backgroundColor: "#0f172a",
              border: "none",
              borderRadius: "8px",
              color: "#f8fafc",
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
