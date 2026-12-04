export type DeliveryMode = "self_service" | "advisory";
export type IndustrySlug = "restaurants" | "retail" | "manufacturing" | "professional_services";
export type ForecastScenarioKey = "base" | "best" | "worst";
export type MenuQuadrant = "star" | "plowhorse" | "puzzle" | "dog";

export interface RestaurantPeriodInput {
  id: string;
  organizationId: string;
  locationId: string;
  locationName: string;
  periodLabel: string;
  isDemoData: boolean;
  foodRevenue: number;
  beverageRevenue: number;
  otherRevenue: number;
  orderCount: number;
  foodPurchases: number;
  openingFoodInventory: number;
  closingFoodInventory: number;
  foodWasteCost: number;
  directPayroll: number;
  payrollTaxesAndBenefits: number;
  overtimeCost: number;
  rent: number;
  utilities: number;
  marketing: number;
  maintenance: number;
  otherOpex: number;
  depreciationAndTax: number;
  cashInflows: number;
  cashOutflows: number;
  endingCashBalance: number;
}

export interface RestaurantKpis {
  totalRevenue: number;
  grossProfit: number;
  grossProfitMarginPct: number;
  foodCost: number;
  foodCostPct: number;
  laborCost: number;
  laborCostPct: number;
  primeCost: number;
  primeCostPct: number;
  operatingExpenses: number;
  operatingProfit: number;
  netProfit: number;
  averageOrderValue: number;
  operatingCashFlow: number;
  breakEvenRevenue: number | null;
}

export interface MenuItemInput {
  id: string;
  name: string;
  category: string;
  sellingPrice: number;
  recipeCost: number;
  quantitySold: number;
}

export interface MenuEngineeringRow extends MenuItemInput {
  contributionPerItem: number;
  foodCostPct: number;
  grossMarginPct: number;
  totalRevenue: number;
  totalProfitContribution: number;
  quadrant: MenuQuadrant;
}

export interface ScenarioAssumptions {
  scenario: ForecastScenarioKey;
  monthlyRevenueGrowthPct: number;
  foodCostPctTarget: number;
  laborCostPctTarget: number;
  fixedOpexGrowthPct: number;
}

export interface ParsedCsvImportResult {
  headers: string[];
  rows: Record<string, string>[];
  validCount: number;
  totalRevenueImported: number;
  errors: { row: number; message: string }[];
}

export function computeRestaurantKpis(input: RestaurantPeriodInput): RestaurantKpis {
  const totalRevenue = Math.max(0, input.foodRevenue + input.beverageRevenue + input.otherRevenue);
  const foodAndBevRev = Math.max(0, input.foodRevenue + input.beverageRevenue);

  const foodCost = Math.max(
    0,
    input.openingFoodInventory + input.foodPurchases - input.closingFoodInventory
  );
  const laborCost = Math.max(
    0,
    input.directPayroll + input.payrollTaxesAndBenefits + input.overtimeCost
  );
  const primeCost = foodCost + laborCost;

  const fixedAndOtherOpex =
    input.rent + input.utilities + input.marketing + input.maintenance + input.otherOpex;

  const grossProfit = totalRevenue - foodCost;
  const operatingExpenses = laborCost + fixedAndOtherOpex;
  const operatingProfit = totalRevenue - primeCost - fixedAndOtherOpex;
  const netProfit = operatingProfit - input.depreciationAndTax;

  const foodCostPct = foodAndBevRev > 0 ? (foodCost / foodAndBevRev) * 100 : 0;
  const laborCostPct = totalRevenue > 0 ? (laborCost / totalRevenue) * 100 : 0;
  const primeCostPct = totalRevenue > 0 ? (primeCost / totalRevenue) * 100 : 0;
  const grossProfitMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const averageOrderValue = input.orderCount > 0 ? totalRevenue / input.orderCount : 0;
  const operatingCashFlow = input.cashInflows - input.cashOutflows;

  const variableRatio = totalRevenue > 0 ? primeCost / totalRevenue : 0;
  const contributionMarginRatio = 1 - variableRatio;
  const breakEvenRevenue =
    contributionMarginRatio > 0.05 ? fixedAndOtherOpex / contributionMarginRatio : null;

  return {
    totalRevenue,
    grossProfit,
    grossProfitMarginPct,
    foodCost,
    foodCostPct,
    laborCost,
    laborCostPct,
    primeCost,
    primeCostPct,
    operatingExpenses,
    operatingProfit,
    netProfit,
    averageOrderValue,
    operatingCashFlow,
    breakEvenRevenue,
  };
}

export function classifyMenuItems(items: MenuItemInput[]): MenuEngineeringRow[] {
  if (items.length === 0) return [];

  const avgQty = items.reduce((sum, item) => sum + item.quantitySold, 0) / items.length;
  const contributions = items.map((item) => item.sellingPrice - item.recipeCost);
  const avgContribution = contributions.reduce((sum, c) => sum + c, 0) / items.length;

  return items.map((item) => {
    const contributionPerItem = item.sellingPrice - item.recipeCost;
    const foodCostPct = item.sellingPrice > 0 ? (item.recipeCost / item.sellingPrice) * 100 : 0;
    const grossMarginPct =
      item.sellingPrice > 0 ? (contributionPerItem / item.sellingPrice) * 100 : 0;
    const totalRevenue = item.sellingPrice * item.quantitySold;
    const totalProfitContribution = contributionPerItem * item.quantitySold;

    const highProfit = contributionPerItem >= avgContribution;
    const highPop = item.quantitySold >= avgQty;

    let quadrant: MenuQuadrant = "dog";
    if (highProfit && highPop) quadrant = "star";
    else if (!highProfit && highPop) quadrant = "plowhorse";
    else if (highProfit && !highPop) quadrant = "puzzle";

    return {
      ...item,
      contributionPerItem,
      foodCostPct,
      grossMarginPct,
      totalRevenue,
      totalProfitContribution,
      quadrant,
    };
  });
}

export function projectRestaurantForecast(
  base: RestaurantPeriodInput,
  assumptions: ScenarioAssumptions,
  months = 6
) {
  const startKpis = computeRestaurantKpis(base);
  const fixedBase =
    base.rent + base.utilities + base.marketing + base.maintenance + base.otherOpex;

  let rev = startKpis.totalRevenue;
  let fixed = fixedBase;
  let cash = base.endingCashBalance;

  return Array.from({ length: months }, (_, idx) => {
    const m = idx + 1;
    rev = rev * (1 + assumptions.monthlyRevenueGrowthPct / 100);
    fixed = fixed * (1 + assumptions.fixedOpexGrowthPct / 100);
    const food = rev * (assumptions.foodCostPctTarget / 100);
    const labor = rev * (assumptions.laborCostPctTarget / 100);
    const opProfit = rev - food - labor - fixed;
    cash = cash + opProfit;

    return {
      month: `M+${m}`,
      revenue: Math.round(rev),
      foodCost: Math.round(food),
      laborCost: Math.round(labor),
      fixedOpex: Math.round(fixed),
      operatingProfit: Math.round(opProfit),
      endingCash: Math.round(cash),
    };
  });
}

export function parseRestaurantSalesCsv(
  csvText: string,
  dateCol: string,
  amountCol: string
): ParsedCsvImportResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      headers: [],
      rows: [],
      validCount: 0,
      totalRevenueImported: 0,
      errors: [{ row: 1, message: "CSV must include a header row and at least one data row." }],
    };
  }

  const headers = lines[0].split(",").map((h) => h.trim());
  const rows: Record<string, string>[] = [];
  const errors: { row: number; message: string }[] = [];
  const seenKeys = new Set<string>();
  let validCount = 0;
  let totalRevenueImported = 0;

  lines.slice(1).forEach((line, idx) => {
    const rowNum = idx + 2;
    const parts = line.split(",").map((p) => p.trim());
    const record: Record<string, string> = {};
    headers.forEach((h, i) => {
      record[h] = parts[i] ?? "";
    });
    rows.push(record);

    const rawDate = record[dateCol] ?? "";
    const rawAmount = (record[amountCol] ?? "").replace(/[,₩$€£\s]/g, "");
    const parsedDate = rawDate ? new Date(rawDate) : null;
    const amount = rawAmount ? Number(rawAmount) : NaN;

    if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
      errors.push({ row: rowNum, message: `Invalid date in column "${dateCol}".` });
      return;
    }
    if (!Number.isFinite(amount)) {
      errors.push({ row: rowNum, message: `Invalid numeric amount in column "${amountCol}".` });
      return;
    }

    const key = `${parsedDate.toISOString().slice(0, 10)}|${amount}`;
    if (seenKeys.has(key)) {
      errors.push({ row: rowNum, message: "Duplicate row in import batch skipped." });
      return;
    }

    seenKeys.add(key);
    validCount += 1;
    totalRevenueImported += amount;
  });

  return { headers, rows, validCount, totalRevenueImported, errors };
}
