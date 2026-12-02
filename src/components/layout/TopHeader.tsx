"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";
import { LOCALE_OPTIONS, useLanguage } from "@/context/LanguageContext";

export function TopHeader({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, isLoading, signInModalOpen, setSignInModalOpen, signIn, signOut } = useUserProfile();
  const { locale, setLocale, tUi } = useLanguage();

  const [darkTheme, setDarkTheme] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotice, setShowNotice] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [roleInput, setRoleInput] = useState("Financial Analyst");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("orbistone-theme");
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    const isDark = saved === "dark" || (saved !== "light" && prefersDark);
    setDarkTheme(isDark);
    const theme = isDark ? "dark" : "light";
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, []);

  const toggleTheme = () => {
    const next = !darkTheme;
    setDarkTheme(next);
    const theme = next ? "dark" : "light";
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
    document.documentElement.setAttribute("data-theme", theme);
    if (typeof window !== "undefined") {
      localStorage.setItem("orbistone-theme", theme);
    }
  };

  const segments = pathname.split("/").filter(Boolean);
  const sectionLabel =
    segments.length === 0
      ? "Dashboard"
      : segments[0].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const pageLabel =
    segments.length > 1
      ? segments[segments.length - 1].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : sectionLabel;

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
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-md sm:px-6">
        {/* Left: Mobile Drawer + Breadcrumb & Page Indicator */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-1.5 text-xs">
            <Link href="/" className="font-medium text-[var(--text-secondary)] hover:text-[#2563EB]">
              ORBISTONE
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
            <span className="truncate font-semibold text-[var(--text-primary)]">{pageLabel}</span>
          </div>
        </div>

        {/* Center: Global Search */}
        <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tUi("searchPlaceholder")}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-1.5 pr-3 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[#2563EB] focus:outline-none"
          />
        </form>

        {/* Right: AI Shortcut, Theme Toggle, Language, Notifications, Profile */}
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/analysis?mode=ai-workspace"
            title="AI Workspace"
            className="inline-flex items-center gap-1 rounded-lg border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-[#2563EB] hover:text-[var(--foreground)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            title={darkTheme ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {darkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLangMenu((v) => !v);
                setShowNotice(false);
                setShowProfileMenu(false);
              }}
              aria-label="Select language"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <Globe className="h-3.5 w-3.5 text-[#2563EB]" />
              <span className="uppercase">{locale}</span>
            </button>

            {showLangMenu && (
              <div className="absolute top-11 right-0 z-50 w-40 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs shadow-xl">
                {LOCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLocale(opt.code);
                      setShowLangMenu(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left ${
                      locale === opt.code
                        ? "bg-[#2563EB] font-semibold text-white"
                        : "text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                    }`}
                  >
                    <span>{opt.nativeLabel}</span>
                    <span className="text-[10px] opacity-75">{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/advisory/consultation"
            title="Help & Support"
            className="hidden rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            <HelpCircle className="h-4 w-4" />
          </Link>

          <Link
            href="/dashboard/notifications"
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#2563EB]" />
          </Link>

          {isLoading ? (
            <div className="h-8 w-20 animate-pulse rounded-lg bg-[var(--bg-muted)]" />
          ) : profile.isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu((v) => !v)}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-[11px] font-bold text-white">
                  {profile.initials}
                </span>
                <span className="hidden sm:inline">{profile.firstName}</span>
              </button>
              {showProfileMenu && (
                <div className="absolute top-11 right-0 z-50 w-52 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs shadow-xl">
                  <p className="font-semibold text-[var(--text-primary)]">{profile.fullName}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{profile.role}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      setNameInput(profile.fullName);
                      setRoleInput(profile.role);
                      setSignInModalOpen(true);
                    }}
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[var(--text-primary)] hover:bg-[var(--bg-muted)]"
                  >
                    <User className="h-3.5 w-3.5 text-[#2563EB]" /> Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      signOut();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[#DC2626] hover:bg-[var(--bg-muted)]"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSignInModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {showNotice && (
            <div className="absolute top-11 right-0 z-50 w-72 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs shadow-xl">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--text-primary)]">Notifications</span>
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                  {tUi("sampleData")}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                Market quotes, valuation assumptions, and workspace models use labeled sample and demonstration data unless imported.
              </p>
            </div>
          )}
        </div>
      </header>

      {signInModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)] p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Sign in to ORBISTONE</h2>
              <button
                type="button"
                onClick={() => setSignInModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSignInSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g., Ilyosbek Musaboev"
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">Role</label>
                <input
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="Financial Analyst"
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSignInModalOpen(false)}
                  className="rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
