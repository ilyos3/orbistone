import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computePersonalPeriodTotals, computeVariance } from "@/lib/finance/budgetEngine";
import { getServerAuthContext } from "@/lib/server/authGuard";

export const dynamic = "force-dynamic";

const BudgetCreateSchema = z.object({
  scope: z.enum(["personal", "corporate"]).default("personal"),
  name: z.string().trim().min(1).max(120),
  currency: z.enum(["USD", "KRW", "EUR"]).default("USD"),
  monthlyIncome: z.number().min(0).optional(),
  plannedMonthly: z.number().min(0),
  spentMonthly: z.number().min(0),
  viewMode: z.enum(["monthly", "annual"]).default("monthly"),
});

export async function GET(req: NextRequest) {
  const scopeParam = req.nextUrl.searchParams.get("scope");
  const scope = scopeParam === "corporate" ? "corporate" : "personal";
  const auth = await getServerAuthContext();

  const personalTotals = computePersonalPeriodTotals({
    monthlyIncome: 4500,
    plannedMonthly: 2950,
    spentMonthly: 2610,
    viewMode: "monthly",
  });

  const corporateVariance = computeVariance(185000, 171200);

  return NextResponse.json({
    ok: true,
    scope,
    authenticated: auth.authenticated,
    dataOrigin: "DEMO",
    personalBudget: {
      currency: "USD",
      ...personalTotals,
    },
    corporateBudget: {
      currency: "USD",
      monthlyBudget: 185000,
      monthlyActual: 171200,
      varianceAmount: corporateVariance.amount,
      variancePct: corporateVariance.pct,
    },
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BudgetCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid budget input.", details: parsed.error.flatten() }, { status: 400 });
  }

  const { scope, name, currency, monthlyIncome, plannedMonthly, spentMonthly, viewMode } = parsed.data;
  const periodTotals = computePersonalPeriodTotals({
    monthlyIncome: monthlyIncome ?? 0,
    plannedMonthly,
    spentMonthly,
    viewMode,
  });
  const variance = computeVariance(periodTotals.planned, periodTotals.spent);

  return NextResponse.json(
    {
      ok: true,
      scope,
      name,
      currency,
      dataOrigin: "DEMO",
      totals: periodTotals,
      variance,
    },
    { status: 201 }
  );
}
