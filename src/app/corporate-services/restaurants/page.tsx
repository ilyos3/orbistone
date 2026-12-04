"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  classifyMenuItems,
  computeRestaurantKpis,
  parseRestaurantSalesCsv,
  projectRestaurantForecast,
  type ForecastScenarioKey,
  type MenuItemInput,
  type RestaurantPeriodInput,
} from "@/lib/corporate-services/restaurantEngine";

const WORKSPACE_TABS = [
  "Overview",
  "Revenue & Sales",
  "Food Cost Analysis",
  "Menu Profitability",
  "Labor Cost Analysis",
  "Inventory & Purchasing",
  "Expenses & Cash Flow",
  "Budgeting",
  "Financial Forecasting",
  "Financial Reports",
  "AI Financial Analyst",
  "Professional Advisory",
] as const;

type WorkspaceTab = (typeof WORKSPACE_TABS)[number];

const DEMO_LOCATIONS: RestaurantPeriodInput[] = [
  {
    id: "demo-loc-seongsu",
    organizationId: "demo-org",
    locationId: "demo-loc-seongsu",
    locationName: "Seoul — Seongsu Kitchen (Demo)",
    periodLabel: "Nov 2026 (Sample Demo Data)",
    isDemoData: true,
    foodRevenue: 54_000_000,
    beverageRevenue: 12_500_000,
    otherRevenue: 1_200_000,
    orderCount: 3_120,
    foodPurchases: 19_100_000,
    openingFoodInventory: 4_100_000,
    closingFoodInventory: 3_900_000,
    foodWasteCost: 680_000,
    directPayroll: 15_400_000,
    payrollTaxesAndBenefits: 2_100_000,
    overtimeCost: 750_000,
    rent: 6_200_000,
    utilities: 1_800_000,
    marketing: 1_250_000,
    maintenance: 520_000,
    otherOpex: 1_050_000,
    depreciationAndTax: 1_900_000,
    cashInflows: 66_800_000,
    cashOutflows: 58_900_000,
    endingCashBalance: 41_200_000,
  },
  {
    id: "demo-loc-ansan",
    organizationId: "demo-org",
    locationId: "demo-loc-ansan",
    locationName: "Ansan — ERICA Dining Room (Demo)",
    periodLabel: "Nov 2026 (Sample Demo Data)",
    isDemoData: true,
    foodRevenue: 28_000_000,
    beverageRevenue: 6_000_000,
    otherRevenue: 800_000,
    orderCount: 1_530,
    foodPurchases: 9_800_000,
    openingFoodInventory: 2_100_000,
    closingFoodInventory: 1_900_000,
    foodWasteCost: 370_000,
    directPayroll: 8_400_000,
    payrollTaxesAndBenefits: 1_100_000,
    overtimeCost: 350_000,
    rent: 3_000_000,
    utilities: 900_000,
    marketing: 700_000,
    maintenance: 330_000,
    otherOpex: 600_000,
    depreciationAndTax: 1_000_000,
    cashInflows: 34_200_000,
    cashOutflows: 30_500_000,
    endingCashBalance: 23_300_000,
  },
];

const INITIAL_MENU_ITEMS: MenuItemInput[] = [
  { id: "m1", name: "Charcoal Ribeye Bowl", category: "Mains", sellingPrice: 24_000, recipeCost: 7_200, quantitySold: 980 },
  { id: "m2", name: "Crispy Chicken Bao", category: "Small Plates", sellingPrice: 11_000, recipeCost: 2_800, quantitySold: 1_420 },
  { id: "m3", name: "Truffle Mushroom Risotto", category: "Mains", sellingPrice: 21_000, recipeCost: 8_900, quantitySold: 410 },
  { id: "m4", name: "Yuzu Citrus Spritz", category: "Beverages", sellingPrice: 8_500, recipeCost: 1_600, quantitySold: 1_190 },
  { id: "m5", name: "House Kimchi Fries", category: "Sides", sellingPrice: 9_000, recipeCost: 4_100, quantitySold: 320 },
];

const DEFAULT_CSV_SAMPLE = `date,revenue,orders
2026-11-01,3400000,155
2026-11-02,3120000,142
2026-11-03,2980000,136`;

export default function RestaurantWorkspacePage() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("Overview");
  const [selectedLocationId, setSelectedLocationId] = useState<string>("all");
  const [liveActuals, setLiveActuals] = useState<{ id: string; period_label: string; line_item: string; amount: number; currency: string }[]>([]);
  const [liveStatus, setLiveStatus] = useState<string>("");
  const [scenario, setScenario] = useState<ForecastScenarioKey>("base");

  const [menuItems, setMenuItems] = useState<MenuItemInput[]>(INITIAL_MENU_ITEMS);
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("15000");
  const [newItemCost, setNewItemCost] = useState("4500");
  const [newItemQty, setNewItemQty] = useState("300");

  const [csvText, setCsvText] = useState(DEFAULT_CSV_SAMPLE);
  const [dateCol, setDateCol] = useState("date");
  const [amountCol, setAmountCol] = useState("revenue");

  const [aiQuestion, setAiQuestion] = useState(
    "What is our prime cost percentage and break-even revenue for the selected view?"
  );

  const [advisoryService, setAdvisoryService] = useState("Restaurant Financial Health Assessment");
  const [advisoryNotes, setAdvisoryNotes] = useState("");
  const [submittedAdvisory, setSubmittedAdvisory] = useState<{
    id: string;
    service: string;
    status: string;
  } | null>(null);

  const activePeriod = useMemo<RestaurantPeriodInput>(() => {
    if (selectedLocationId !== "all") {
      return DEMO_LOCATIONS.find((l) => l.locationId === selectedLocationId) ?? DEMO_LOCATIONS[0];
    }
    return {
      id: "demo-loc-all",
      organizationId: "demo-org",
      locationId: "all",
      locationName: "All Locations Combined (Demo)",
      periodLabel: "Nov 2026 (Sample Demo Data)",
      isDemoData: true,
      foodRevenue: DEMO_LOCATIONS.reduce((s, x) => s + x.foodRevenue, 0),
      beverageRevenue: DEMO_LOCATIONS.reduce((s, x) => s + x.beverageRevenue, 0),
      otherRevenue: DEMO_LOCATIONS.reduce((s, x) => s + x.otherRevenue, 0),
      orderCount: DEMO_LOCATIONS.reduce((s, x) => s + x.orderCount, 0),
      foodPurchases: DEMO_LOCATIONS.reduce((s, x) => s + x.foodPurchases, 0),
      openingFoodInventory: DEMO_LOCATIONS.reduce((s, x) => s + x.openingFoodInventory, 0),
      closingFoodInventory: DEMO_LOCATIONS.reduce((s, x) => s + x.closingFoodInventory, 0),
      foodWasteCost: DEMO_LOCATIONS.reduce((s, x) => s + x.foodWasteCost, 0),
      directPayroll: DEMO_LOCATIONS.reduce((s, x) => s + x.directPayroll, 0),
      payrollTaxesAndBenefits: DEMO_LOCATIONS.reduce((s, x) => s + x.payrollTaxesAndBenefits, 0),
      overtimeCost: DEMO_LOCATIONS.reduce((s, x) => s + x.overtimeCost, 0),
      rent: DEMO_LOCATIONS.reduce((s, x) => s + x.rent, 0),
      utilities: DEMO_LOCATIONS.reduce((s, x) => s + x.utilities, 0),
      marketing: DEMO_LOCATIONS.reduce((s, x) => s + x.marketing, 0),
      maintenance: DEMO_LOCATIONS.reduce((s, x) => s + x.maintenance, 0),
      otherOpex: DEMO_LOCATIONS.reduce((s, x) => s + x.otherOpex, 0),
      depreciationAndTax: DEMO_LOCATIONS.reduce((s, x) => s + x.depreciationAndTax, 0),
      cashInflows: DEMO_LOCATIONS.reduce((s, x) => s + x.cashInflows, 0),
      cashOutflows: DEMO_LOCATIONS.reduce((s, x) => s + x.cashOutflows, 0),
      endingCashBalance: DEMO_LOCATIONS.reduce((s, x) => s + x.endingCashBalance, 0),
    };
  }, [selectedLocationId]);

  const kpis = useMemo(() => computeRestaurantKpis(activePeriod), [activePeriod]);
  const menuRows = useMemo(() => classifyMenuItems(menuItems), [menuItems]);
  const csvResult = useMemo(
    () => parseRestaurantSalesCsv(csvText, dateCol, amountCol),
    [csvText, dateCol, amountCol]
  );

  const growth = scenario === "best" ? 4.5 : scenario === "worst" ? -1.5 : 2.0;
  const foodTarget = scenario === "best" ? 27.5 : scenario === "worst" ? 32.8 : 29.2;
  const laborTarget = scenario === "best" ? 25.8 : scenario === "worst" ? 30.8 : 27.4;

  const forecastRows = useMemo(
    () =>
      projectRestaurantForecast(
        activePeriod,
        {
          scenario,
          monthlyRevenueGrowthPct: growth,
          foodCostPctTarget: foodTarget,
          laborCostPctTarget: laborTarget,
          fixedOpexGrowthPct: 0.4,
        },
        6
      ),
    [activePeriod, scenario, growth, foodTarget, laborTarget]
  );

  const handleAddMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(newItemPrice);
    const cost = Number(newItemCost);
    const qty = Number(newItemQty);
    if (!newItemName.trim() || !Number.isFinite(price) || !Number.isFinite(cost) || !Number.isFinite(qty)) {
      return;
    }
    setMenuItems((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: newItemName.trim(),
        category: "Custom",
        sellingPrice: Math.max(0, price),
        recipeCost: Math.max(0, cost),
        quantitySold: Math.max(0, qty),
      },
    ]);
    setNewItemName("");
  };

  const handleLoadLiveActuals = async () => {
    setLiveStatus("Loading...");
    try {
      const res = await fetch("/api/corporate-actuals", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setLiveStatus(data.error || "Could not load live actuals.");
        return;
      }
      const rows = Array.isArray(data.actuals) ? data.actuals : [];
      setLiveActuals(rows);
      setLiveStatus(rows.length > 0 ? `Loaded ${rows.length} uploaded actual lines.` : "Connected — no uploaded actual rows found yet.");
    } catch {
      setLiveStatus("Network error while contacting /api/corporate-actuals.");
    }
  };

  const handleSubmitAdvisory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisoryNotes.trim()) return;
    setSubmittedAdvisory({
      id: `ADV-${Math.floor(1000 + Math.random() * 9000)}`,
      service: advisoryService,
      status: "Submitted (Demo Session Queue)",
    });
    setAdvisoryNotes("");
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/corporate-services" className="hover:text-amber-300">
                Corporate Services
              </Link>
              <span>/</span>
              <span className="text-slate-200">Restaurants &amp; Hospitality</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Restaurant Financial Workspace — {activePeriod.locationName}
            </h1>
            <p className="text-xs text-amber-300">
              {liveActuals.length > 0 ? "LIVE UPLOADED DATA (UPLOADED_FILE)" : "SAMPLE / DEMO DATA"} · {activePeriod.periodLabel}{liveStatus ? ` · ${liveStatus}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Select restaurant location"
              value={selectedLocationId}
              onChange={(e) => setSelectedLocationId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100"
            >
              <option value="all">All Locations Combined</option>
              {DEMO_LOCATIONS.map((loc) => (
                <option key={loc.locationId} value={loc.locationId}>
                  {loc.locationName}
                </option>
              ))}
            </select>
            <Link
              href="/corporate-finance/budget-builder"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Budget Builder
            </Link>
            <button
              type="button"
              onClick={handleLoadLiveActuals}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
            >
              Load Live Actuals
            </button>
            <Link
              href="/corporate-finance/forecast-builder"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Forecast Builder
            </Link>
          </div>
        </div>

        <nav aria-label="Restaurant workspace modules" className="flex flex-wrap gap-2">
          {WORKSPACE_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === tab
                  ? "bg-amber-400 text-slate-950"
                  : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Total Revenue</p>
            <p className="mt-1 text-lg font-bold text-white">₩{kpis.totalRevenue.toLocaleString()}</p>
            <p className="mt-1 text-xs text-slate-400">
              AOV: ₩{Math.round(kpis.averageOrderValue).toLocaleString()} ({activePeriod.orderCount} orders)
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Food Cost % (Food &amp; Bev)</p>
            <p className="mt-1 text-lg font-bold text-white">{kpis.foodCostPct.toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-400">Food COGS: ₩{kpis.foodCost.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Labor Cost %</p>
            <p className="mt-1 text-lg font-bold text-white">{kpis.laborCostPct.toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-400">Labor Total: ₩{kpis.laborCost.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <p className="text-xs text-slate-400">Prime Cost % &amp; Operating Profit</p>
            <p className="mt-1 text-lg font-bold text-emerald-400">
              {kpis.primeCostPct.toFixed(1)}% · ₩{kpis.operatingProfit.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Break-even:{" "}
              {kpis.breakEvenRevenue !== null
                ? `₩${Math.round(kpis.breakEvenRevenue).toLocaleString()}`
                : "Check contribution margin"}
            </p>
          </div>
        </section>

        {activeTab === "Menu Profitability" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-white">Menu Engineering &amp; Item Contribution</h2>
            <form onSubmit={handleAddMenuItem} className="grid gap-3 sm:grid-cols-5">
              <input
                type="text"
                placeholder="Menu item name"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Selling price"
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Recipe cost"
                value={newItemCost}
                onChange={(e) => setNewItemCost(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Qty sold"
                value={newItemQty}
                onChange={(e) => setNewItemQty(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
              >
                Add Menu Item
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Item</th>
                    <th className="py-2 pr-4">Price</th>
                    <th className="py-2 pr-4">Recipe Cost</th>
                    <th className="py-2 pr-4">Contribution/Item</th>
                    <th className="py-2 pr-4">Qty Sold</th>
                    <th className="py-2 pr-4">Total Profit</th>
                    <th className="py-2">Quadrant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {menuRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2 pr-4 font-medium">{row.name}</td>
                      <td className="py-2 pr-4">₩{row.sellingPrice.toLocaleString()}</td>
                      <td className="py-2 pr-4">₩{row.recipeCost.toLocaleString()}</td>
                      <td className="py-2 pr-4">₩{row.contributionPerItem.toLocaleString()}</td>
                      <td className="py-2 pr-4">{row.quantitySold.toLocaleString()}</td>
                      <td className="py-2 pr-4">₩{row.totalProfitContribution.toLocaleString()}</td>
                      <td className="py-2 uppercase font-semibold text-amber-300">{row.quadrant}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "Revenue & Sales" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">POS / Sales CSV Validation &amp; Mapping</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs text-slate-300">
                Date Column
                <input
                  value={dateCol}
                  onChange={(e) => setDateCol(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </label>
              <label className="text-xs text-slate-300">
                Revenue Column
                <input
                  value={amountCol}
                  onChange={(e) => setAmountCol(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </label>
            </div>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200"
            />
            <div className="flex flex-wrap gap-6 text-xs text-slate-300">
              <span>Valid rows: <strong className="text-emerald-400">{csvResult.validCount}</strong></span>
              <span>
                Validated CSV Revenue:{" "}
                <strong className="text-white">₩{csvResult.totalRevenueImported.toLocaleString()}</strong>
              </span>
              <span>Warnings / Skipped: <strong className="text-amber-300">{csvResult.errors.length}</strong></span>
            </div>
          </section>
        )}

        {activeTab === "AI Financial Analyst" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">Grounded Restaurant Financial Analyst</h2>
            <input
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs leading-relaxed text-slate-200 space-y-2">
              <p className="font-semibold text-amber-300">
                Verified Facts ({activePeriod.periodLabel} · {activePeriod.locationName})
              </p>
              <p>
                Total Revenue is ₩{kpis.totalRevenue.toLocaleString()}, Food Cost % is{" "}
                {kpis.foodCostPct.toFixed(1)}%, Labor Cost % is {kpis.laborCostPct.toFixed(1)}%,
                Prime Cost % is {kpis.primeCostPct.toFixed(1)}%, and Operating Profit is ₩
                {kpis.operatingProfit.toLocaleString()}.
              </p>
              <p className="text-slate-400">
                Assumptions &amp; Scope: Figures derive strictly from the active dataset and
                deterministic formulas; no missing transactions are invented.
              </p>
            </div>
          </section>
        )}

        {activeTab === "Professional Advisory" && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white">Professional Advisory Request</h2>
            <form onSubmit={handleSubmitAdvisory} className="space-y-3">
              <select
                value={advisoryService}
                onChange={(e) => setAdvisoryService(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option>Restaurant Financial Health Assessment</option>
                <option>Prime Cost &amp; Profitability Analysis</option>
                <option>Multi-Location Expansion Financial Analysis</option>
                <option>Budget &amp; Rolling Forecast Modeling</option>
              </select>
              <textarea
                rows={3}
                placeholder="Describe goals, locations, or review scope..."
                value={advisoryNotes}
                onChange={(e) => setAdvisoryNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300"
              >
                Submit Advisory Request
              </button>
            </form>
            {submittedAdvisory && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                Request {submittedAdvisory.id} logged for <strong>{submittedAdvisory.service}</strong> —{" "}
                {submittedAdvisory.status}.
              </div>
            )}
          </section>
        )}

        {activeTab !== "Menu Profitability" &&
          activeTab !== "Revenue & Sales" &&
          activeTab !== "AI Financial Analyst" &&
          activeTab !== "Professional Advisory" && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">{activeTab} — Deterministic Scenario Projection</h2>
                <div className="flex gap-2">
                  {(["base", "best", "worst"] as ForecastScenarioKey[]).map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setScenario(sc)}
                      className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${
                        scenario === sc
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {sc}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2 pr-4">Horizon</th>
                      <th className="py-2 pr-4">Projected Revenue</th>
                      <th className="py-2 pr-4">Food Cost</th>
                      <th className="py-2 pr-4">Labor Cost</th>
                      <th className="py-2 pr-4">Fixed OpEx</th>
                      <th className="py-2 pr-4">Operating Profit</th>
                      <th className="py-2">Ending Cash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {forecastRows.map((row) => (
                      <tr key={row.month}>
                        <td className="py-2 pr-4 font-medium">{row.month}</td>
                        <td className="py-2 pr-4">₩{row.revenue.toLocaleString()}</td>
                        <td className="py-2 pr-4">₩{row.foodCost.toLocaleString()}</td>
                        <td className="py-2 pr-4">₩{row.laborCost.toLocaleString()}</td>
                        <td className="py-2 pr-4">₩{row.fixedOpex.toLocaleString()}</td>
                        <td className="py-2 pr-4">₩{row.operatingProfit.toLocaleString()}</td>
                        <td className="py-2">₩{row.endingCash.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
      </div>
    </main>
  );
}
