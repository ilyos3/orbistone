import React from "react";

interface CardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
  noPadding = false,
}: CardProps) {
  return (
    <section
      className={`rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xs ${className}`}
    >
      {title || subtitle || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title ? (
              <h2 className="text-sm font-semibold tracking-tight text-[var(--foreground)]">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </section>
  );
}
