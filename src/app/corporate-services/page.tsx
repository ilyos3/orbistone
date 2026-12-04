"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  computeRestaurantKpis,
  projectRestaurantForecast,
  type DeliveryMode,
  type ForecastScenarioKey,
  type IndustrySlug,
  type RestaurantPeriodInput,
} from "@/lib/corporate-services/restaurantEngine";

const INDUSTRY_ITEMS: {
  slug: IndustrySlug;
  title: string;
  status: "Active" | "Upcoming Module";
  description: string;
  challenges: string[];
  href?: string;
}[] = [
  {
    slug: "restaurants",
    title: "Restaurants & Hospitality",
    status: "Active",
    description:
      "Multi-location restaurant financial analytics, food and labor prime cost tracking, budgeting, scenario forecasting, and advisory.",
    challenges: ["Prime & food cost drift", "Menu contribution gaps", "Multi-outlet cash flow"],
    href: "/corporate-services/restaurants",
  },
  {
    slug: "retail",
    title: "Retail & E-commerce",
    status: "Upcoming Module",
    description:
      "Channel margin analytics, inventory turnover, return adjustments, and seasonal cash planning.",
    challenges: ["Channel fee & return drag", "Stock imbalances", "Promo margin erosion"],
  },
  {
    slug: "manufacturing",
    title: "Manufacturing",
    status: "Upcoming Module",
    description:
      "Raw material costing, production overhead allocation, capacity utilization, and working capital models.",
    challenges: ["Raw input price swings", "Overhead absorption", "Working capital cycles"],
  },
  {
    slug: "professional_services",
    title: "Professional Services",
    status: "Upcoming Module",
    description:
      "Project profitability, billable utilization, retainer cash flow, and headcount planning.",
    challenges: ["Scope creep & write-offs", "Utilization variance", "Billing & cash lag"],
  },
];

const SAMPLE_DEMO_PERIOD: RestaurantPeriodInput = {
  id: "demo-period-2026-11",
  organizationId: "demo-org",
  locationId: "demo-loc-1",
  locationName: "Seoul Gangnam Flagship (Demo)",
  periodLabel: "Nov 2026 (Sample Demo Data)",
  isDemoData: true,
  foodRevenue: 82_000_000,
  beverageRevenue: 18_500_000,
  otherRevenue: 2_000_000,
  orderCount: 4_650,
  foodPurchases: 28_900_000,
  openingFoodInventory: 6_200_000,
  closingFoodInventory: 5_800_000,
  foodWasteCost: 1_050_000,
  directPayroll: 23_800_000,
  payrollTaxesAndBenefits: 3_200_000,
  overtimeCost: 1_100_000,
  rent: 9_200_000,
  utilities: 2_700_000,
  marketing: 1_950_000,
  maintenance: 850_000,
  otherOpex: 1_650_000,
  depreciationAndTax: 2_900_000,
  cashInflows: 101_000_000,
  cashOutflows: 89_400_000,
  endingCashBalance: 64_500_000,
};

const PRESETS: Record<
  ForecastScenarioKey,
  { monthlyRevenueGrowthPct: number; foodCostPctTarget: number; laborCostPctTarget: number; fixedOpexGrowthPct: number }
> = {
  base: { monthlyRevenueGrowthPct: 2.0, foodCostPctTarget: 29.2, laborCostPctTarget: 27.4, fixedOpexGrowthPct: 0.4 },
  best: { monthlyRevenueGrowthPct: 4.5, foodCostPctTarget: 27.5, laborCostPctTarget: 25.8, fixedOpexGrowthPct: 0.3 },
  worst: { monthlyRevenueGrowthPct: -1.5, foodCostPctTarget: 32.8, laborCostPctTarget: 30.8, fixedOpexGrowthPct: 1.0 },
};

export default function CorporateServicesLandingPage() {
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("self_service");
  const [scenario, setScenario] = useState<ForecastScenarioKey>("base");

  const kpis = useMemo(() => computeRestaurantKpis(SAMPLE_DEMO_PERIOD), []);
  const forecast = useMemo(
    () => projectRestaurantForecast(SAMPLE_DEMO_PERIOD, { scenario, ...PRESETS[scenario] }, 6),
    [scenario]
  );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Hero */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                ORBISTONE · Corporate Services
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Industry-specific financial intelligence, planning, and advisory solutions.
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Built on ORBISTONE&apos;s shared financial engine and statement import foundation—supporting
                both self-service SaaS workflows and analyst-reviewed financial advisory.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/corporate-services/restaurants"
                onClick={() => setDeliveryMode("self_service")}
                className="rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Explore Business Solutions
              </Link>
              <Link
                href="/advisory"
                onClick={() => setDeliveryMode("advisory")}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-slate-700"
              >
                Request Financial Advisory
              </Link>
            </div>
          </div>
        </section>

        {/* Industry Selector */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-white">Industry Selector</h2>
            <span className="text-xs text-slate-400">
              Mode: {deliveryMode === "self_service" ? "Self-Service SaaS" : "Professional Financial Advisory"}
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {INDUSTRY_ITEMS.map((item) => {
              const active = item.status === "Active" && item.href;
              return (
                <article
                  key={item.slug}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-white">{item.title}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          active
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">{item.description}</p>
                    <ul className="space-y-1 text-xs text-slate-400">
                      {item.challenges.map((c) => (
                        <li key={c}>· {c}</li>
                      ))}
                    </ul>
                  </div>
                  {active ? (
                    <Link
                      href={item.href!}
                      className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-slate-100 py-2 text-xs font-semibold text-slate-950 transition hover:bg-white"
                    >
                      View Solutions
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="mt-5 w-full cursor-not-allowed rounded-lg bg-slate-800/70 py-2 text-xs font-medium text-slate-500"
                    >
                      Upcoming Module
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Explicitly Labeled Sample/Demo Dashboard Preview */}
        <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="inline-block rounded bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-300">
                SAMPLE / DEMO DATA · {SAMPLE_DEMO_PERIOD.periodLabel}
              </span>
              <h2 className="mt-1 text-xl font-semibold text-white">
                Customer Dashboard Preview — Restaurants &amp; Hospitality
              </h2>
            </div>
            <div className="flex gap-2">
              {(["base", "best", "worst"] as ForecastScenarioKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${
                    scenario === key
                      ? "bg-amber-400 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {key} case
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs text-slate-400">Total Revenue</p>
              <p className="mt-1 text-lg font-bold text-white">
                ₩{kpis.totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs text-slate-400">Food Cost % (Food &amp; Bev)</p>
              <p className="mt-1 text-lg font-bold text-white">{kpis.foodCostPct.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs text-slate-400">Labor Cost %</p>
              <p className="mt-1 text-lg font-bold text-white">{kpis.laborCostPct.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <p className="text-xs text-slate-400">Prime Cost % / Operating Profit</p>
              <p className="mt-1 text-lg font-bold text-emerald-400">
                {kpis.primeCostPct.toFixed(1)}% · ₩{kpis.operatingProfit.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-4">Period</th>
                  <th className="py-2 pr-4">Revenue</th>
                  <th className="py-2 pr-4">Food Cost</th>
                  <th className="py-2 pr-4">Labor Cost</th>
                  <th className="py-2 pr-4">Operating Profit</th>
                  <th className="py-2">Ending Cash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {forecast.map((r) => (
                  <tr key={r.month}>
                    <td className="py-2 pr-4 font-medium">{r.month}</td>
                    <td className="py-2 pr-4">₩{r.revenue.toLocaleString()}</td>
                    <td className="py-2 pr-4">₩{r.foodCost.toLocaleString()}</td>
                    <td className="py-2 pr-4">₩{r.laborCost.toLocaleString()}</td>
                    <td className="py-2 pr-4">₩{r.operatingProfit.toLocaleString()}</td>
                    <td className="py-2">₩{r.endingCash.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
