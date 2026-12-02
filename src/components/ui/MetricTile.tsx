import React from "react";

interface MetricTileProps {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "flat";
  subtext?: string;
  badge?: React.ReactNode;
}

export function MetricTile({
  label,
  value,
  delta,
  trend = "flat",
  subtext,
  badge,
}: MetricTileProps) {
  const trendClass =
    trend === "up"
      ? "text-emerald-700"
      : trend === "down"
      ? "text-rose-700"
      : "text-[var(--muted-foreground)]";

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {badge}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="tabular-nums text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {value}
        </span>
        {delta ? (
          <span className={`tabular-nums text-xs font-semibold ${trendClass}`}>
            {delta}
          </span>
        ) : null}
      </div>
      {subtext ? (
        <p className="mt-1 text-[11px] text-slate-500">{subtext}</p>
      ) : null}
    </div>
  );
}
