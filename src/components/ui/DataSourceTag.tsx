import React from "react";
import type { DataOrigin } from "@/types/market";

interface DataSourceTagProps {
  origin: DataOrigin;
  label?: string;
  asOf?: string;
}

export function DataSourceTag({ origin, label, asOf }: DataSourceTagProps) {
  const styles: Record<DataOrigin, string> = {
    LIVE_API: "bg-emerald-50 text-emerald-700 border-emerald-200",
    DELAYED: "bg-amber-50 text-amber-800 border-amber-200",
    DEMO: "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)]",
  };

  const defaultLabel: Record<DataOrigin, string> = {
    LIVE_API: "Live API",
    DELAYED: "Delayed",
    DEMO: "Demo Data",
  };

  return (
    <span
      title={asOf ? `${defaultLabel[origin]} · ${asOf}` : defaultLabel[origin]}
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${styles[origin]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          origin === "LIVE_API"
            ? "bg-emerald-500"
            : origin === "DELAYED"
            ? "bg-amber-500"
            : "bg-slate-400"
        }`}
      />
      {label ?? defaultLabel[origin]}
    </span>
  );
}
