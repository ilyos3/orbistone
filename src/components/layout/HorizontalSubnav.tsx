"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, EXTRA_NAV_GROUPS } from "@/lib/constants/navigation";

export function HorizontalSubnav() {
  const pathname = usePathname();
  if (pathname === "/markets" || pathname.startsWith("/markets/")) return null;

  const activeMain =
    NAV_ITEMS.find(
      (item) =>
        pathname === item.href ||
        item.subPages.some((sub) => sub.href === pathname) ||
        (item.href !== "/" && pathname.startsWith(`${item.href}/`))
    ) ?? NAV_ITEMS[0];

  const activeExtra = EXTRA_NAV_GROUPS.find((grp) =>
    grp.items.some((i) => i.href === pathname)
  );

  const items = activeExtra ? activeExtra.items : activeMain.subPages;
  const headerTitle = activeExtra
    ? activeExtra.title
    : `${activeMain.num} · ${activeMain.label}`;

  return (
    <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 shrink-0 rounded-md border border-sky-500/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-bold tracking-wide text-sky-300">
          {headerTitle}
        </span>
        {items.map((sub) => {
          const active = pathname === sub.href;
          return (
            <Link
              key={sub.href}
              href={sub.href}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                active
                  ? "bg-sky-600 text-white shadow-xs"
                  : "border border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)] hover:border-sky-500/50 hover:text-[var(--foreground)]"
              }`}
            >
              {sub.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
