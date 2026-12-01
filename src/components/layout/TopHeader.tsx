"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Check, Bell, LogIn, LogOut, Menu, Search, Sparkles, User, X } from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";
import { LOCALE_OPTIONS, useLanguage } from "@/context/LanguageContext";

export function TopHeader({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const router = useRouter();
  const { profile, isLoading, signInModalOpen, setSignInModalOpen, signIn, signOut } = useUserProfile();
  const { locale, setLocale, tUi } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotice, setShowNotice] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [roleInput, setRoleInput] = useState("Financial Analyst");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/research?q=${encodeURIComponent(q)}`);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    signIn(nameInput, roleInput);
    setNameInput("");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-800/70 bg-[#060d1f]/90 px-4 backdrop-blur-md sm:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
            className="rounded-xl border border-slate-800 bg-[#0d1832] p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <form onSubmit={handleSearch} className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tUi("searchPlaceholder")}
              className="w-full rounded-xl border border-slate-700/70 bg-[#101c38]/90 py-2.5 pr-4 pl-10 text-xs text-slate-100 placeholder:text-slate-400 focus:border-sky-500/70 focus:bg-[#132244] focus:outline-none"
            />
          </form>
        </div>

        <div className="relative flex items-center gap-2 sm:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLangMenu((v) => !v);
                setShowNotice(false);
                setShowProfileMenu(false);
              }}
              aria-label="Select language"
              title="Language"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-[#0d1832] px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-sky-400/60 hover:text-white"
            >
              <Globe className="h-4 w-4 text-sky-400" />
              <span className="uppercase">{locale}</span>
            </button>

            {showLangMenu ? (
              <div className="absolute top-11 right-0 z-50 w-44 rounded-xl border border-slate-700/85 bg-[#0b1630] p-1.5 text-xs shadow-2xl">
                {LOCALE_OPTIONS.map((opt) => {
                  const selected = locale === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLocale(opt.code);
                        setShowLangMenu(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
                        selected
                          ? "bg-sky-500/20 font-semibold text-sky-300"
                          : "text-slate-200 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <span>{opt.nativeLabel}</span>
                      <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                        {opt.label}
                        {selected ? <Check className="h-3.5 w-3.5 text-sky-400" /> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
          <span className="hidden rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-amber-300 uppercase sm:inline-flex">
            {tUi("sampleData")}
          </span>

          <button
            type="button"
            onClick={() => setShowNotice((v) => !v)}
            aria-label="Notifications"
            className="relative rounded-full p-2 text-slate-300 transition hover:bg-slate-800/80 hover:text-white"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-400" />
          </button>

          {isLoading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-800/80" />
          ) : profile.isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#132447] py-1 pr-3 pl-1.5 text-xs font-semibold text-white transition hover:border-sky-400/60"
                title={`${profile.fullName} (${profile.role})`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-300">
                  {profile.initials}
                </span>
                <span className="hidden sm:inline">{profile.firstName}</span>
              </button>
              {showProfileMenu ? (
                <div className="absolute top-12 right-0 z-40 w-56 rounded-xl border border-slate-700/80 bg-[#0b1630] p-3 text-xs shadow-2xl">
                  <p className="font-semibold text-white">{profile.fullName}</p>
                  <p className="text-[11px] text-slate-400">{profile.role}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      setNameInput(profile.fullName);
                      setRoleInput(profile.role);
                      setSignInModalOpen(true);
                    }}
                    className="mt-2.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-slate-200 hover:bg-slate-800"
                  >
                    <User className="h-3.5 w-3.5 text-sky-400" /> Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      signOut();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-rose-300 hover:bg-slate-800"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSignInModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-sky-400"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {showNotice ? (
            <div className="absolute top-12 right-0 z-40 w-72 rounded-xl border border-slate-700/80 bg-[#0b1630] p-3.5 text-xs shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Workspace Status</span>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  SAMPLE DATA
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                Market metrics and portfolio figures reflect labeled sample datasets for interactive demonstration.
              </p>
            </div>
          ) : null}
        </div>
      </header>

      {signInModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#0b1630] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">Sign in to Orbistone</h2>
                  <p className="text-[11px] text-slate-400">Personalize your financial intelligence workspace</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSignInModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSignInSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-300">Your Name</label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g., Alex Morgan"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Role / Title</label>
                <input
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="e.g., Portfolio Manager, Equity Analyst"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Continue as Guest
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Enter Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
