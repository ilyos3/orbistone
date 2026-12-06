import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeVariance } from "@/lib/finance/budgetEngine";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adaptDbActualsToCanonical,
  buildNormalizedPeriodStatements,
  type DbCorporateActualRow,
} from "@/lib/financial-data";

export const dynamic = "force-dynamic";

const BudgetCreateSchema = z.object({
  companyId: z.string().uuid().optional().nullable(),
  department: z.string().trim().min(1).max(120).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  fiscalYear: z.number().int().min(2000).max(2100).default(2026),
  q1Budget: z.number().default(0),
  q2Budget: z.number().default(0),
  q3Budget: z.number().default(0),
  q4Budget: z.number().default(0),
  actualYtd: z.number().default(0),
  plannedMonthly: z.number().min(0).optional(),
  spentMonthly: z.number().min(0).optional(),
});

export async function GET(req: NextRequest) {
  const scopeParam = req.nextUrl.searchParams.get("scope");
  const scope = scopeParam === "personal" ? "personal" : "corporate";
  const auth = await getServerAuthContext();

  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json({
      ok: true,
      scope,
      authenticated: false,
      dataOrigin: "EMPTY",
      budgets: [],
      historicalBaseline: [],
      corporateBudget: {
        currency: "USD",
        monthlyBudget: 0,
        monthlyActual: 0,
        varianceAmount: 0,
        variancePct: 0,
      },
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const [{ data: savedBudgets, error: budgetErr }, { data: actualRows }] = await Promise.all([
    supabase
      .from("corporate_budgets")
      .select("id, owner_user_id, company_id, department, fiscal_year, q1_budget, q2_budget, q3_budget, q4_budget, actual_ytd, updated_at")
      .eq("owner_user_id", auth.userId)
      .order("updated_at", { ascending: false })
      .limit(100),
    supabase
      .from("corporate_actuals")
      .select(
        "id, import_batch_id, file_id, statement_type, period_label, line_item, source_amount, scale_multiplier, amount, currency, source_row_number"
      )
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);

  if (budgetErr) {
    return NextResponse.json({ error: `Failed to load budgets: ${budgetErr.message}` }, { status: 500 });
  }

  const canonical = adaptDbActualsToCanonical((actualRows ?? []) as DbCorporateActualRow[]);
  const historicalBaseline = buildNormalizedPeriodStatements(canonical);
  const latest = historicalBaseline[historicalBaseline.length - 1];

  const totalAnnualBudget = (savedBudgets ?? []).reduce(
    (sum, b) =>
      sum +
      Number(b.q1_budget ?? 0) +
      Number(b.q2_budget ?? 0) +
      Number(b.q3_budget ?? 0) +
      Number(b.q4_budget ?? 0),
    0
  );
  const monthlyBudget =
    totalAnnualBudget > 0 ? totalAnnualBudget / 12 : latest?.operatingExpenses ?? 0;
  const monthlyActual = latest?.operatingExpenses ?? 0;
  const variance = computeVariance(monthlyBudget, monthlyActual);

  return NextResponse.json(
    {
      ok: true,
      scope,
      authenticated: true,
      dataOrigin: (savedBudgets && savedBudgets.length > 0) || latest ? "UPLOADED_FILE" : "EMPTY",
      budgets: savedBudgets ?? [],
      historicalBaseline,
      corporateBudget: {
        currency: latest?.currency ?? "USD",
        monthlyBudget,
        monthlyActual,
        varianceAmount: variance.amount,
        variancePct: variance.pct,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await getServerAuthContext();
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      { error: "Sign in to save corporate budgets.", code: "AUTHENTICATION_REQUIRED" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BudgetCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid budget input.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const d = parsed.data;
  const deptName = d.department ?? d.name ?? "General Operations";
  const qBudget = d.plannedMonthly !== undefined ? d.plannedMonthly * 3 : 0;

  const { data: inserted, error } = await supabase
    .from("corporate_budgets")
    .insert({
      owner_user_id: auth.userId,
      company_id: d.companyId ?? null,
      department: deptName,
      fiscal_year: d.fiscalYear,
      q1_budget: d.q1Budget || qBudget,
      q2_budget: d.q2Budget || qBudget,
      q3_budget: d.q3Budget || qBudget,
      q4_budget: d.q4Budget || qBudget,
      actual_ytd: d.actualYtd || (d.spentMonthly !== undefined ? d.spentMonthly * 3 : 0),
    })
    .select("id, owner_user_id, company_id, department, fiscal_year, q1_budget, q2_budget, q3_budget, q4_budget, actual_ytd, updated_at")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { error: `Failed to save budget: ${error?.message ?? "Unknown error"}` },
      { status: 500 }
    );
  }

  await supabase.from("financial_audit_log").insert({
    owner_user_id: auth.userId,
    company_id: inserted.company_id,
    action: "CREATE_BUDGET",
    entity_type: "corporate_budgets",
    entity_id: inserted.id,
    details: { department: inserted.department, fiscal_year: inserted.fiscal_year },
  });

  return NextResponse.json(
    {
      ok: true,
      dataOrigin: "SAVED_MODEL",
      budget: inserted,
    },
    { status: 201 }
  );
}
