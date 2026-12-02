"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Download,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const DESIGN_TOKENS = {
  brandNavy: "#101827",
  secondaryNavy: "#1E293B",
  primaryBlue: "#2563EB",
  hoverBlue: "#1D4ED8",
  workspaceBg: "#F5F7FA",
  cardBg: "#FFFFFF",
  borderSubtle: "#E2E8F0",
  textPrimary: "#111827",
  textSecondary: "#64748B",
  positive: "#16A34A",
  negative: "#DC2626",
  warning: "#D97706",
  info: "#2563EB",
  neutral: "#64748B",
} as const;

export type FinancialTone = "positive" | "negative" | "warning" | "info" | "neutral";

export function formatCurrencyValue(
  value: number,
  currency: string = "USD",
  options?: { compact?: boolean; decimals?: number; parenthesesNegative?: boolean; locale?: string }
): string {
  const num = Number.isFinite(value) ? value : 0;
  const absVal = Math.abs(num);
  const isNeg = num < 0;
  const locale = options?.locale || "en-US";

  let formattedCore: string;
  if (options?.compact && absVal >= 1_000_000_000) {
    formattedCore = `${(absVal / 1_000_000_000).toFixed(2)}B`;
  } else if (options?.compact && absVal >= 1_000_000) {
    formattedCore = `${(absVal / 1_000_000).toFixed(2)}M`;
  } else if (options?.compact && absVal >= 1_000) {
    formattedCore = `${(absVal / 1_000).toFixed(1)}K`;
  } else {
    const decimals = options?.decimals ?? (currency === "KRW" ? 0 : 2);
    formattedCore = absVal.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  const symbolMap: Record<string, string> = {
    USD: "$",
    KRW: "₩",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
  };
  const symbol = symbolMap[currency] ?? `${currency} `;
  const body = `${symbol}${formattedCore}`;

  if (!isNeg) return body;
  if (options?.parenthesesNegative) return `(${body})`;
  return `-${body}`;
}

export function formatSignedPercent(value: number, decimals: number = 2): string {
  const num = Number.isFinite(value) ? value : 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toFixed(decimals)}%`;
}

export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Section breadcrumbs" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {item.href && !isLast ? (
              <Link href={item.href} className="hover:text-[#2563EB]">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-medium text-[var(--text-primary)]" : ""}>
                {item.label}
              </span>
            )}
            {!isLast && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  meta,
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 space-y-1.5">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-[var(--text-primary)] sm:text-[28px]">
            {title}
          </h1>
          {meta}
        </div>
        {subtitle && (
          <p className="max-w-3xl text-sm text-[var(--text-secondary)]">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: FinancialTone;
}) {
  const toneClasses: Record<FinancialTone, string> = {
    positive: "border-[#16A34A]/30 bg-[#16A34A]/10 text-[#16A34A]",
    negative: "border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626]",
    warning: "border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706]",
    info: "border-[#2563EB]/30 bg-[#2563EB]/10 text-[#2563EB]",
    neutral: "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]",
  };
  const prefix =
    tone === "positive" ? "▲ " : tone === "negative" ? "▼ " : tone === "warning" ? "! " : "";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums ${toneClasses[tone]}`}
    >
      {prefix}
      {label}
    </span>
  );
}

export function DataSourceLabel({
  kind,
  label,
  timestamp,
}: {
  kind: "live" | "demo" | "user" | "delayed";
  label?: string;
  timestamp?: string;
}) {
  const config: Record<
    "live" | "demo" | "user" | "delayed",
    { text: string; tone: FinancialTone }
  > = {
    live: { text: label || "Live Data", tone: "positive" },
    user: { text: label || "User Data", tone: "info" },
    delayed: { text: label || "Delayed Data", tone: "warning" },
    demo: { text: label || "Demonstration / Sample Data", tone: "neutral" },
  };
  const active = config[kind];

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      <StatusBadge label={active.text} tone={active.tone} />
      {timestamp && <span className="tabular-nums text-[11px]">{timestamp}</span>}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  deltaText,
  tone = "neutral",
  subtext,
  badge,
}: {
  label: string;
  value: string;
  deltaText?: string;
  tone?: FinancialTone;
  subtext?: string;
  badge?: React.ReactNode;
}) {
  const deltaColor: Record<FinancialTone, string> = {
    positive: "text-[#16A34A]",
    negative: "text-[#DC2626]",
    warning: "text-[#D97706]",
    info: "text-[#2563EB]",
    neutral: "text-[var(--text-secondary)]",
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-wide text-[var(--text-secondary)]">
          {label}
        </span>
        {badge}
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[28px] leading-none font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          {value}
        </span>
        {deltaText && (
          <span className={`text-xs font-semibold tabular-nums ${deltaColor[tone]}`}>
            {deltaText}
          </span>
        )}
      </div>
      {subtext && (
        <p className="mt-2 text-xs text-[var(--text-secondary)] tabular-nums">{subtext}</p>
      )}
    </div>
  );
}

export interface SortableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyTitle = "No records found",
  emptyDescription = "Adjust your active filters or add records to view table data.",
}: {
  columns: SortableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return rows;
    const getter = col.sortValue;
    return [...rows].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [columns, rows, sortDir, sortKey]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <table className="w-full border-collapse text-left text-[13.5px]">
        <thead>
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-secondary)]">
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              return (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1 hover:text-[var(--text-primary)] ${
                        col.align === "right" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="h-3.5 w-3.5 text-[#2563EB]" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-[#2563EB]" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-50" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)]">
          {sortedRows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-[var(--bg-muted)]/60">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap tabular-nums ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface PerformancePoint {
  period: string;
  actual?: number;
  forecast?: number;
}

export function PerformanceChart({
  title,
  subtitle,
  rangeLabel,
  currency = "USD",
  data,
  emptyMessage = "No chart series available for the selected range.",
}: {
  title: string;
  subtitle?: string;
  rangeLabel?: string;
  currency?: string;
  data: PerformancePoint[];
  emptyMessage?: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-semibold text-[var(--text-primary)]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3 text-xs tabular-nums">
          {rangeLabel && (
            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-0.5 text-[var(--text-secondary)]">
              Range: {rangeLabel}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> Actual
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#2563EB]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Forecast
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <EmptyState title="Chart Unavailable" description={emptyMessage} />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: "var(--text-secondary)" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-secondary)" }}
                tickFormatter={(v) => formatCurrencyValue(Number(v) || 0, currency, { compact: true })}
              />
              <Tooltip
                formatter={(val, name) => [
                  formatCurrencyValue(Number(val) || 0, currency),
                  String(name),
                ]}
                contentStyle={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "10px",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="actual"
                name="Actual"
                stroke="#16A34A"
                fill="#16A34A"
                fillOpacity={0.14}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="forecast"
                name="Forecast"
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.14}
                strokeWidth={2}
                strokeDasharray="4 3"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function FilterBar({
  children,
  onReset,
}: {
  children: React.ReactNode;
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          Reset Filters
        </button>
      )}
    </div>
  );
}

export function DateRangeSelector({
  value,
  options = ["1D", "1W", "1M", "3M", "YTD", "1Y"],
  onChange,
}: {
  value: string;
  options?: string[];
  onChange: (next: string) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 text-xs">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-md px-2.5 py-1 font-medium tabular-nums transition ${
            value === opt
              ? "bg-[#2563EB] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export function ExportMenu({
  onExportCsv,
  filenameBase = "orbistone-export",
  rows,
}: {
  onExportCsv?: () => void;
  filenameBase?: string;
  rows?: Record<string, string | number>[];
}) {
  const handleDefaultCsv = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    if (!rows || rows.length === 0) return;
    const keys = Object.keys(rows[0]);
    const csv = [
      keys.join(","),
      ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replaceAll('"', '""')}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filenameBase}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleDefaultCsv}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
    >
      <Download className="h-3.5 w-3.5 text-[#2563EB]" />
      <span>Export CSV</span>
    </button>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-10 text-center">
      <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading financial data..." }: { label?: string }) {
  return (
    <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="h-4 w-48 animate-pulse rounded bg-[var(--bg-muted)]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-24 animate-pulse rounded-xl bg-[var(--bg-muted)]" />
        ))}
      </div>
      <p className="text-xs text-[var(--text-secondary)]">{label}</p>
    </div>
  );
}
