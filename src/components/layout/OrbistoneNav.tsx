"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LineChart,
  Search,
  Briefcase,
  CandlestickChart,
  Calculator,
  Newspaper,
  Building2,
  GraduationCap,
} from "lucide-react";

export const SIDEBAR_PAGES = [
  { num: "01", label: "Dashboard", href: "/", icon: LayoutDashboard },
  { num: "02", label: "Markets", href: "/markets", icon: LineChart },
  { num: "03", label: "Research", href: "/research", icon: Search },
  { num: "04", label: "Portfolio", href: "/portfolio", icon: Briefcase },
  { num: "05", label: "Trading", href: "/trading", icon: CandlestickChart },
  { num: "06", label: "Analysis", href: "/analysis", icon: Calculator },
  { num: "07", label: "Insights", href: "/insights", icon: Newspaper },
  { num: "08", label: "Corporate Finance", href: "/corporate-finance", icon: Building2 },
  { num: "09", label: "Corporate Services", href: "/corporate-services", icon: Building2 },
  { num: "10", label: "Academy", href: "/academy", icon: GraduationCap },
];

export function OrbistoneNav() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Primary Vertical Navigation"
      className="w-full shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 md:w-60"
    >
      <div className="mb-2 flex items-center justify-between px-2 py-1">
        <span className="text-[10px] font-bold tracking-widest text-sky-400 uppercase">
          Navigation
        </span>
        <span className="text-[10px] font-semibold text-slate-400">9 Pages</span>
      </div>

      <nav className="flex flex-col gap-1">
        {SIDEBAR_PAGES.map((page) => {
          const Icon = page.icon;
          const active = pathname === page.href;
          return (
            <Link
              key={page.href}
              href={page.href}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                active
                  ? "bg-sky-600/20 text-sky-300 border border-sky-500/40"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] border border-transparent"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? "text-sky-400" : "text-slate-400"}`} />
              <span className="flex-1 truncate">{page.label}</span>
              <span className="text-[10px] text-slate-500">{page.num}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
