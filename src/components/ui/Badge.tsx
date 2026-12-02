import React from "react";

type BadgeVariant = "neutral" | "primary" | "positive" | "negative" | "warning" | "simulated";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  neutral: "bg-[var(--muted)] text-[var(--foreground)] border-[var(--border)]",
  primary: "bg-blue-50 text-blue-700 border-blue-200",
  positive: "bg-emerald-50 text-emerald-700 border-emerald-200",
  negative: "bg-rose-50 text-rose-700 border-rose-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  simulated: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export function Badge({ children, variant = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide ${VARIANT_STYLES[variant]}`}
    >
      {children}
    </span>
  );
}
