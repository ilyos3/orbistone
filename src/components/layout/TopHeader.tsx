"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Menu, Search, Sun } from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";

export function TopHeader({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const router = useRouter();
  const { profile } = useUserProfile();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotice, setShowNotice] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/research?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-800/70 bg-[#060d1f]/90 px-4 backdrop-blur-md sm:px-8">
      <div className="flex flex-1 items-center gap-3">
        <button type="button" onClick={onOpenMobileMenu} aria-label="Open navigation" className="rounded-xl border border-slate-800 bg-[#0d1832] p-2 text-slate-300 hover:bg-slate-800 lg:hidden"><Menu className="h-4 w-4" /></button>
        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search stocks, companies, or topics..." className="w-full rounded-xl border border-slate-700/70 bg-[#101c38]/90 py-2.5 pr-4 pl-10 text-xs text-slate-100 placeholder:text-slate-400 focus:border-sky-500/70 focus:bg-[#132244] focus:outline-none" />
        </form>
      </div>
      <div className="relative flex items-center gap-3">
        <button type="button" onClick={() => setShowNotice((v) => !v)} aria-label="Notifications" className="relative rounded-full p-2 text-slate-300 transition hover:bg-slate-800/80 hover:text-white"><Bell className="h-[18px] w-[18px]" /><span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-400" /></button>
        <button type="button" aria-label="Display mode" className="rounded-full p-2 text-slate-300 transition hover:bg-slate-800/80 hover:text-white" title="Executive Dark Theme Active"><Sun className="h-[18px] w-[18px]" /></button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1a2c4e] text-xs font-bold text-sky-300 ring-1 ring-sky-400/30" title={`${profile.fullName} (${profile.role})`}>{profile.initials}</div>
        {showNotice ? (<div className="absolute top-12 right-0 z-40 w-72 rounded-xl border border-slate-700/80 bg-[#0b1630] p-3.5 text-xs shadow-2xl"><div className="flex items-center justify-between"><span className="font-semibold text-white">Workspace Status</span><span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">DEMO DATA</span></div><p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">Market feeds and ledgers are running on explicitly labeled Demo Seed snapshots.</p></div>) : null}
      </div>
    </header>
  );
}
