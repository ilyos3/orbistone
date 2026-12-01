"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BarChart2,
  Search,
  Briefcase,
  CandlestickChart,
  Calculator,
  BookOpen,
  Building2,
  Handshake,
  GraduationCap,
  TrendingUp,
  ChevronDown,
  X,
  Check,
} from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/lib/constants/navigation";
import { useUserProfile } from "@/context/UserProfileContext";
import { useLanguage } from "@/context/LanguageContext";

const ICONS: Record<NavItem["sectionKey"], React.ReactNode> = {
  dashboard: <Home className="h-[17px] w-[17px]" />,
  markets: <BarChart2 className="h-[17px] w-[17px]" />,
  research: <Search className="h-[17px] w-[17px]" />,
  portfolio: <Briefcase className="h-[17px] w-[17px]" />,
  trading: <CandlestickChart className="h-[17px] w-[17px]" />,
  analysis: <Calculator className="h-[17px] w-[17px]" />,
  insights: <BookOpen className="h-[17px] w-[17px]" />,
  "corporate-finance": <Building2 className="h-[17px] w-[17px]" />,
  advisory: <Handshake className="h-[17px] w-[17px]" />,
  academy: <GraduationCap className="h-[17px] w-[17px]" />,
};

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { profile, updateProfile } = useUserProfile();
  const { tNav, tUi } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [roleDraft, setRoleDraft] = useState("");

  const isSectionActive = (item: NavItem) =>
    pathname === item.href ||
    item.subPages.some((s) => s.href === pathname) ||
    (item.href !== "/" && pathname.startsWith(`${item.href}/`));

  const saveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameDraft.trim()) {
      updateProfile(nameDraft.trim(), roleDraft.trim() || "Analyst");
    }
    setEditing(false);
  };

  const navContent = (
    <div className="flex h-full w-64 flex-col border-r border-slate-800/80 bg-[#050b18] text-slate-200 select-none">
      <div className="flex h-[68px] shrink-0 items-center justify-between px-5">
        <Link href="/" onClick={onCloseMobile} className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400/20 via-cyan-500/20 to-blue-600/20 ring-1 ring-emerald-400/40">
            <img src="/images/orbistone-icon.svg" alt="Orbistone Icon" className="h-11 w-11 rounded-xl object-contain" />
          </div>
          <div>
            <span className="block text-[18px] font-bold tracking-[0.14em] text-white">ORBISTONE</span>
            <span className="block text-[8px] leading-tight font-semibold tracking-[0.14em] text-slate-400">
              FINANCIAL INTELLIGENCE & ANALYTICS
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Main Pages" className="mt-1 flex-1 space-y-0.5 overflow-y-auto pr-3">
        {NAV_ITEMS.map((item) => {
          const active = isSectionActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`relative flex items-center justify-between rounded-r-xl py-2 pl-5 pr-3.5 text-[13px] font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-[#1c448e] via-[#153166] to-[#0e1f44] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                  : "text-slate-300/85 hover:bg-slate-900/70 hover:text-white"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                {active ? (
                  <span className="absolute top-0 bottom-0 left-0 w-1 rounded-r bg-sky-400" />
                ) : null}
                <span className={active ? "text-white" : "text-slate-400"}>
                  {ICONS[item.sectionKey]}
                </span>
                <span className="truncate">{tNav(item.label)}</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-500">{item.num}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 px-4 pb-2.5 pt-2">
        <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f1b33] to-[#091224] p-3 shadow-lg">
          <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <TrendingUp className="h-4 w-4" />
          </div>
          <h4 className="text-[13px] font-semibold leading-snug text-white">
            {tUi("upgradeTitle")}
          </h4>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            {tUi("upgradeDesc")}
          </p>
          <Link
            href="/platform/pricing"
            onClick={onCloseMobile}
            className="mt-2.5 block w-full rounded-lg bg-gradient-to-r from-[#e5b54f] to-[#d49b35] py-1.5 text-center text-xs font-semibold text-slate-950 hover:brightness-105"
          >
            {tUi("upgradeCta")}
          </Link>
        </div>
      </div>

      <div className="relative shrink-0 border-t border-slate-800/80 px-4 py-2.5">
        <button
          type="button"
          onClick={() => {
            setNameDraft(profile.fullName);
            setRoleDraft(profile.role);
            setEditing((v) => !v);
          }}
          className="flex w-full items-center justify-between rounded-xl p-1 text-left hover:bg-slate-900/80"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a2c4e] text-xs font-bold text-sky-300 ring-1 ring-sky-400/25">
              {profile.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-white">{profile.fullName}</p>
              <p className="truncate text-[10.5px] text-slate-400">{profile.role}</p>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
        {editing ? (
          <form
            onSubmit={saveUser}
            className="absolute right-4 bottom-16 left-4 z-30 rounded-xl border border-slate-700 bg-[#0c1730] p-3 text-xs shadow-2xl"
          >
            <p className="font-semibold text-white">Active User Profile</p>
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Full Name"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white focus:border-sky-500 focus:outline-none"
            />
            <input
              type="text"
              value={roleDraft}
              onChange={(e) => setRoleDraft(e.target.value)}
              placeholder="Role"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-sky-600 py-1.5 font-semibold text-white hover:bg-sky-500"
            >
              <Check className="h-3.5 w-3.5" /> Apply Profile
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10">{navContent}</div>
        </div>
      ) : null}
    </>
  );
}
