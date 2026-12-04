"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart2,
  Search,
  Briefcase,
  Building2,
  Sparkles,
  Lightbulb,
  GraduationCap,
  HelpCircle,
  CreditCard,
  Settings,
  UserCircle2,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Check,
} from "lucide-react";
import { useUserProfile } from "@/context/UserProfileContext";
import { useLanguage } from "@/context/LanguageContext";

interface SidebarSubItem {
  label: string;
  href: string;
}

interface SidebarGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  items: SidebarSubItem[];
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    id: "overview",
    label: "OVERVIEW",
    icon: <LayoutDashboard className="h-4 w-4" />,
    defaultOpen: true,
    items: [{ label: "Dashboard", href: "/" }],
  },
  {
    id: "markets",
    label: "MARKETS",
    icon: <BarChart2 className="h-4 w-4" />,
    defaultOpen: true,
    items: [
      { label: "Market Overview", href: "/markets" },
      { label: "Global Markets", href: "/markets?view=global" },
      { label: "Stock Screener", href: "/markets?view=screener" },
      { label: "Heatmap", href: "/markets?view=heatmap" },
      { label: "Market Movers", href: "/trading" },
      { label: "Watchlists", href: "/markets?view=watchlist" },
      { label: "Charts", href: "/markets?view=charts" },
      { label: "Economic Calendar", href: "/markets?view=calendar" },
      { label: "Market News", href: "/markets?view=news" },
    ],
  },
  {
    id: "research",
    label: "RESEARCH",
    icon: <Search className="h-4 w-4" />,
    items: [
      { label: "Research Dashboard", href: "/research" },
      { label: "Company Research", href: "/research/company" },
      { label: "Fundamental Analysis", href: "/research/fundamentals" },
      { label: "Financial Statements", href: "/research/statements" },
      { label: "Earnings Analysis", href: "/research/earnings" },
      { label: "DCF Valuation", href: "/analysis" },
      { label: "Comparable Companies", href: "/research/comps" },
      { label: "Industry Analysis", href: "/research/industry" },
      { label: "Competitor Analysis", href: "/research/competitors" },
      { label: "Research Reports", href: "/research/reports" },
    ],
  },
  {
    id: "portfolio",
    label: "PORTFOLIO",
    icon: <Briefcase className="h-4 w-4" />,
    items: [
      { label: "Portfolio Overview", href: "/portfolio" },
      { label: "My Portfolios", href: "/portfolio?tab=portfolios" },
      { label: "Holdings", href: "/portfolio?tab=holdings" },
      { label: "Performance", href: "/portfolio?tab=performance" },
      { label: "Risk Analysis", href: "/portfolio?tab=risk" },
      { label: "Asset Allocation", href: "/portfolio?tab=allocation" },
      { label: "Transactions", href: "/portfolio?tab=transactions" },
      { label: "Scenario Simulator", href: "/portfolio?tab=simulator" },
      { label: "Dividends", href: "/portfolio?tab=dividends" },
    ],
  },
  {
    id: "corporate-finance",
    label: "CORPORATE FINANCE",
    icon: <Building2 className="h-4 w-4" />,
    items: [
      { label: "Finance Dashboard", href: "/corporate-finance" },
      { label: "Financial Data", href: "/corporate-finance/financial-data" },
      { label: "Financial Statements", href: "/corporate-finance/financial-statements" },
      { label: "Financial Health", href: "/corporate-finance/kpi-management" },
      { label: "Budget Builder", href: "/corporate-finance/budget-builder" },
      { label: "Revenue Forecasting", href: "/corporate-finance/financial-forecasting" },
      { label: "Expense Forecasting", href: "/corporate-finance/forecast-builder" },
      { label: "Cash Flow Planning", href: "/corporate-finance/cash-flow-planning" },
      { label: "Scenario Planning", href: "/corporate-finance/scenario-planning" },
      { label: "Variance Analysis", href: "/corporate-finance/variance-analysis" },
      { label: "Profitability", href: "/corporate-finance/profitability-analysis" },
      { label: "KPI Management", href: "/corporate-finance/kpi-management" },
      { label: "Three-Statement Model", href: "/corporate-finance/financial-planning" },
      { label: "Financial Reports", href: "/corporate-finance/performance-tracker" },
    ],
  },
  {
    id: "corporate-services",
    label: "CORPORATE SERVICES",
    icon: <Building2 className="h-4 w-4" />,
    items: [
      { label: "Services Overview", href: "/corporate-services" },
      { label: "Restaurants & Hospitality", href: "/corporate-services/restaurants" },
    ],
  },
  {
    id: "ai-studio",
    label: "AI STUDIO",
    icon: <Sparkles className="h-4 w-4" />,
    items: [
      { label: "AI Workspace", href: "/analysis?mode=ai-workspace" },
      { label: "Financial Analyst", href: "/analysis?agent=financial" },
      { label: "Investment Researcher", href: "/analysis?agent=researcher" },
      { label: "Valuation Analyst", href: "/analysis?agent=valuation" },
      { label: "Portfolio Analyst", href: "/analysis?agent=portfolio" },
      { label: "FP&A Analyst", href: "/analysis?agent=fpa" },
      { label: "Report Generator", href: "/analysis?mode=reports" },
      { label: "Automation Centre", href: "/analysis?mode=automation" },
    ],
  },
  {
    id: "intelligence",
    label: "INTELLIGENCE",
    icon: <Lightbulb className="h-4 w-4" />,
    items: [
      { label: "Daily Insights", href: "/insights" },
      { label: "Company Insights", href: "/insights?category=company" },
      { label: "Investment Themes", href: "/insights?category=themes" },
      { label: "Industry Trends", href: "/insights?category=trends" },
      { label: "Economic Insights", href: "/insights?category=economic" },
    ],
  },
  {
    id: "learning",
    label: "LEARNING",
    icon: <GraduationCap className="h-4 w-4" />,
    items: [
      { label: "Academy", href: "/academy" },
      { label: "Tutorials", href: "/academy/tutorials" },
    ],
  },
];

const BOTTOM_ITEMS: { label: string; href: string; icon: React.ReactNode }[] = [
  { label: "Help & Support", href: "/advisory/consultation", icon: <HelpCircle className="h-4 w-4" /> },
  { label: "Subscription", href: "/workspace/billing", icon: <CreditCard className="h-4 w-4" /> },
  { label: "Settings", href: "/admin/team", icon: <Settings className="h-4 w-4" /> },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { profile, updateProfile, setSignInModalOpen } = useUserProfile();
  const { tNav } = useLanguage();

  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    markets: true,
  });
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [roleDraft, setRoleDraft] = useState("");
  const [profileSaveError, setProfileSaveError] = useState<string | null>(null);

  const toggleGroup = (id: string) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenGroups((prev) => ({ ...prev, [id]: true }));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isHrefActive = (href: string) => {
    const baseHref = href.split("?")[0];
    if (baseHref === "/") return pathname === "/";
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.isAuthenticated) {
      setEditing(false);
      setSignInModalOpen(true);
      return;
    }
    if (!nameDraft.trim()) return;

    setProfileSaveError(null);
    const result = await updateProfile(nameDraft.trim(), roleDraft.trim() || "Financial Analyst");
    if (result.error) {
      setProfileSaveError(result.error);
      return;
    }
    setEditing(false);
  };

  const widthClass = collapsed ? "w-[72px]" : "w-[250px]";

  const navContent = (
    <div
      className={`flex h-full ${widthClass} flex-col border-r border-[var(--border)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)] transition-all duration-150 select-none`}
    >
      {/* Brand Logo & Workspace Switcher */}
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--border)]/80 px-3.5">
        <Link
          href="/"
          onClick={onCloseMobile}
          title="ORBISTONE — AI Financial Intelligence"
          className="flex min-w-0 items-center gap-2.5"
        >
          <img
            src="/images/orbistone-icon.svg"
            alt="Orbistone"
            className="h-9 w-9 shrink-0 rounded-lg object-contain ring-1 ring-sky-400/30"
          />
          {!collapsed && (
            <div className="min-w-0">
              <span className="block truncate text-[15px] font-semibold tracking-[0.12em] text-[var(--sidebar-foreground)]">
                ORBISTONE
              </span>
              <span className="block truncate text-[10px] text-[var(--muted-foreground)]">
                Financial Intelligence
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--sidebar-foreground)] lg:inline-flex"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--muted)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Expandable Navigation Groups */}
      <nav aria-label="Platform Navigation" className="flex-1 space-y-1 overflow-y-auto px-2 py-2.5">
        {SIDEBAR_GROUPS.map((group) => {
          const isOpen = !!openGroups[group.id];
          const groupActive = group.items.some((i) => isHrefActive(i.href));

          return (
            <div key={group.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                title={collapsed ? group.label : undefined}
                className={`flex w-full items-center ${
                  collapsed ? "justify-center px-2 py-2" : "justify-between px-2.5 py-1.5"
                } rounded-lg text-[11px] font-semibold tracking-wider transition ${
                  groupActive
                    ? "bg-[var(--primary)]/15 text-[var(--primary)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--sidebar-foreground)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={groupActive ? "text-[#3b82f6]" : "text-[var(--muted-foreground)]"}>
                    {group.icon}
                  </span>
                  {!collapsed && <span className="truncate">{tNav(group.label)}</span>}
                </span>
                {!collapsed &&
                  (isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  ))}
              </button>

              {!collapsed && isOpen && (
                <div className="space-y-0.5 pl-4">
                  {group.items.map((sub) => {
                    const active = pathname === sub.href.split("?")[0] && !sub.href.includes("?");
                    return (
                      <Link
                        key={`${group.id}-${sub.label}`}
                        href={sub.href}
                        onClick={onCloseMobile}
                        className={`block truncate rounded-lg px-2.5 py-1.5 text-[12.5px] transition ${
                          active
                            ? "bg-[#2563EB] font-medium text-white"
                            : "text-[var(--sidebar-foreground)]/85 hover:bg-[var(--muted)] hover:text-[var(--sidebar-foreground)]"
                        }`}
                      >
                        {tNav(sub.label)}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Utility Links & User Profile */}
      <div className="shrink-0 space-y-0.5 border-t border-[var(--border)] px-2 py-2">
        {BOTTOM_ITEMS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            onClick={onCloseMobile}
            title={collapsed ? item.label : undefined}
            className={`flex items-center ${
              collapsed ? "justify-center px-2 py-2" : "gap-2.5 px-2.5 py-1.5"
            } rounded-lg text-xs text-[var(--sidebar-foreground)]/90 hover:bg-[var(--muted)] hover:text-[var(--sidebar-foreground)]`}
          >
            <span className="text-[var(--muted-foreground)]">{item.icon}</span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        ))}

        <div className="relative pt-1">
          <button
            type="button"
            onClick={() => {
              if (!profile.isAuthenticated) {
                setSignInModalOpen(true);
                return;
              }
              setProfileSaveError(null);
              setNameDraft(profile.fullName);
              setRoleDraft(profile.role);
              setEditing((v) => !v);
            }}
            title={collapsed ? `${profile.fullName} — ${profile.role}` : undefined}
            className={`flex w-full items-center ${
              collapsed ? "justify-center p-1.5" : "justify-between px-2 py-1.5"
            } rounded-lg text-left hover:bg-[var(--muted)]`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <UserCircle2 className="h-5 w-5 shrink-0 text-sky-400" />
              {!collapsed && (
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-[var(--sidebar-foreground)]">
                    {profile.fullName}
                  </span>
                  <span className="block truncate text-[10px] text-[var(--muted-foreground)]">
                    {profile.role}
                  </span>
                </span>
              )}
            </span>
          </button>

          {editing && (
            <form
              onSubmit={saveUser}
              className="fixed bottom-20 left-4 z-50 w-60 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-xs shadow-2xl"
            >
              <p className="font-semibold text-[var(--card-foreground)]">User Profile</p>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Full Name"
                className="mt-2 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-2.5 py-1.5 text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
              />
              <input
                type="text"
                value={roleDraft}
                onChange={(e) => setRoleDraft(e.target.value)}
                placeholder="Role"
                className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-2.5 py-1.5 text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
              />
              {profileSaveError && (
                <p role="alert" className="mt-2 text-[11px] text-red-500">
                  {profileSaveError}
                </p>
              )}
              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-[#2563EB] py-1.5 font-semibold text-white hover:bg-blue-500"
              >
                <Check className="h-3.5 w-3.5" /> Save Profile
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className={`${widthClass} shrink-0 transition-all duration-150 lg:block hidden`}>
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[var(--background)]" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
