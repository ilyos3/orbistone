"use client";

import React from "react";
import { AlertTriangle, Inbox, Loader2, ShieldAlert } from "lucide-react";

export type ProvenanceTag = "LIVE_API" | "DELAYED" | "DEMO" | "SIMULATED" | "ESTIMATED" | "UNAVAILABLE" | "UPLOADED_FILE";

export function ProvenanceBadge({ origin, timestamp }: { origin: ProvenanceTag | string; timestamp?: string }) {
  const normalized = origin.toUpperCase();
  const styleMap: Record<string, string> = {
    LIVE_API: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    DELAYED: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
    ESTIMATED: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30",
    DEMO: "bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/30",
    SIMULATED: "bg-amber-500/15 text-amber-800 dark:text-amber-400 border-amber-500/30",
    UNAVAILABLE: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
    UPLOADED_FILE: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  };
  const cls = styleMap[normalized] || styleMap.DEMO;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls}`}>
      <span>{normalized}</span>
      {timestamp ? <span className="font-normal opacity-80">• {timestamp}</span> : null}
    </span>
  );
}

export function LoadingPanel({ label = "Loading verified data..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-sm text-[var(--muted-foreground)]"
    >
      <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyPanel({
  title = "No records available",
  description = "No data is currently available for this view or filter.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
      <Inbox className="h-6 w-6 text-[var(--muted-foreground)]" />
      <h3 className="mt-2 text-sm font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[var(--muted-foreground)]">{description}</p>
    </div>
  );
}

export function ErrorPanel({
  title = "Unable to load data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/5 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--negative)]" />
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--secondary-surface)]"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}

export function RestrictedAccessPanel({
  title = "Restricted Access",
  description = "Sign in with an authorized account or upgrade your workspace plan to access this capability.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning)]" />
      <div>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">{description}</p>
      </div>
    </div>
  );
}
